'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { MSHCore } from '@/generated/study-core';

type Attempt = { key: string; choice: number; correct: boolean; date: string; seconds: number | null; mode: 'study' | 'residency-exam' };
const Identities = createContext<MSHCore.StudyIdentity[]>([]);
const progressEvent = 'medstudy:progress';

export function ProgressProvider({ records, children }: { records: MSHCore.StudyIdentity[]; children: ReactNode }) {
  return <Identities.Provider value={records}>{children}</Identities.Provider>;
}

function repository(records: MSHCore.StudyIdentity[]) {
  return MSHCore.createStorage(window.localStorage, records);
}

export function useStudy() {
  const records = useContext(Identities);
  const open = () => repository(records);
  const transact = (fn: (repo: ReturnType<typeof open>) => void) => {
    const repo = open();
    fn(repo);
    if (repo.failed()) throw new Error('O navegador impediu a gravação do progresso.');
    window.dispatchEvent(new Event(progressEvent));
  };
  return {
    open,
    markVisited(index: number) {
      const repo = open();
      if (repo.get('msh_last_chapter', null) !== index) transact(next => next.set('msh_last_chapter', index));
    },
    saveRun(run: MSHCore.StudyRun) {
      transact(repo => repo.set('msh_study_run', run));
    },
    toggle(index: number, value: boolean) {
      transact(repo => repo.set('cmA_read_v2', { ...repo.get('cmA_read_v2', {}), [index]: value }));
    },
    markQuestion(id: string, kind: "doubt" | "guess", value: boolean) {
      const topic = records.findIndex(row=>row.questions.some(q=>q.id===id));
      if (topic < 0) throw new Error("Questão não encontrada no histórico.");
      const index = records[topic].questions.findIndex(q=>q.id===id);
      const store = kind === "doubt" ? "msh_doubts" : "msh_guesses";
      transact(repo => repo.set(store, {...repo.get(store, {}), [`${topic}_${index}`]: value}));
    },
    questionKey(id: string) {
      const topic = records.findIndex(row=>row.questions.some(q=>q.id===id));
      return topic < 0 ? null : `${topic}_${records[topic].questions.findIndex(q=>q.id===id)}`;
    },
    record(id: string, choice: number, correct: boolean, seconds: number, mode: "study" | "residency-exam"="study") {
      const topicIndex = records.findIndex(topic => topic.questions.some(question => question.id === id));
      if (topicIndex < 0) throw new Error('Questão sem identificador de progresso.');
      const questionIndex = records[topicIndex].questions.findIndex(question => question.id === id);
      const key = `${topicIndex}_${questionIndex}`;
      transact(repo => repo.recordAttempt({ key, choice, correct, date: new Date().toISOString(), seconds, mode } satisfies Attempt));
    },
  };
}

export function useStudySnapshot() {
  const records = useContext(Identities);
  const [snapshot, setSnapshot] = useState<{
    read: Record<string, boolean>;
    answers: Record<string, { correct: boolean }>;
    doubts: Record<string, boolean>;
    guesses: Record<string, boolean>;
    attempts: Attempt[];
    available: boolean;
    lastChapter: number | null;
    run: MSHCore.StudyRun | null;
    recent: ReturnType<typeof MSHCore.recentPractice>;
  } | null>(null);
  useEffect(() => {
    function refresh() {
      try {
        const repo = repository(records);
        setSnapshot({
          read: repo.get('cmA_read_v2', {}), answers: repo.get('cmA_quiz_v2', {}), available: !repo.failed(),
          doubts: repo.get('msh_doubts', {}), guesses: repo.get('msh_guesses', {}), attempts: repo.get('msh_attempts_3', []),
          lastChapter: repo.get('msh_last_chapter', null), run: repo.get('msh_study_run', null),
          recent: MSHCore.recentPractice(repo.get('msh_attempts_3', [])),
        });
      } catch {
        setSnapshot({ read: {}, answers: {}, doubts: {}, guesses: {}, attempts: [], available: false, lastChapter: null, run: null, recent: null });
      }
    }
    refresh();
    window.addEventListener(progressEvent, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener(progressEvent, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [records]);
  return snapshot;
}

export function StudyMark({ index }: { index: number }) {
  const snapshot = useStudySnapshot();
  const study = useStudy();
  const [error, setError] = useState('');
  const { markVisited } = study;
  useEffect(() => {
    try { markVisited(index); } catch { /* A blocked local store must not prevent reading. */ }
  }, [index, markVisited]);
  return <>
    <label className="study-mark">
      <input type="checkbox" checked={!!snapshot?.read[index]} disabled={!snapshot?.available} onChange={event => {
        try {
          study.toggle(index, event.target.checked);
          setError('');
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : 'Progresso indisponível.');
        }
      }} />
      Marcar como estudado
    </label>
    {error && <p role="alert" className="form-error">{error}</p>}
  </>;
}

export function ProgressSummary({ total }: { total: number }) {
  const snapshot = useStudySnapshot();
  const studied = Object.values(snapshot?.read ?? {}).filter(Boolean).length;
  const answers = Object.values(snapshot?.answers ?? {});
  return <section className="progress-summary" aria-label="Seu progresso neste navegador">
    <div><strong>{snapshot ? `${studied}/${total}` : '—'}</strong><span>capítulos estudados</span></div>
    <div><strong>{snapshot ? answers.length : '—'}</strong><span>questões respondidas</span></div>
    <div><strong>{snapshot && answers.length ? `${Math.round(100 * answers.filter(answer => answer.correct).length / answers.length)}%` : '—'}</strong><span>acertos na última resposta</span></div>
    {snapshot && !snapshot.available && <p role="status">O progresso local está indisponível neste navegador.</p>}
  </section>;
}

export function BackupControl() {
  const study = useStudy();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<File | null>(null);

  function exportBackup() {
    try {
      const json = JSON.stringify(study.open().exportBackup(), null, 2);
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'medstudy_backup_v4.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('Backup gerado.');
    } catch {
      setMessage('O navegador impediu a leitura do progresso.');
    }
  }

  async function importBackup() {
    if (!pending) return;
    const file = pending;
    setPending(null);
    try {
      const data: unknown = JSON.parse(await file.text());
      study.open().importBackup(data);
      window.dispatchEvent(new Event(progressEvent));
      setMessage('Progresso importado.');
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'Não foi possível importar o arquivo.');
    }
  }

  return <section className="backup-panel">
    <div><h2>Backup do progresso</h2><p>Transfira seu progresso da edição anterior ou entre navegadores.</p></div>
    <div className="actions">
      <button type="button" className="button secondary" onClick={exportBackup}>Exportar JSON</button>
      <label className="button secondary file-label">Selecionar backup
        <input type="file" accept=".json,application/json" onChange={event => {
          setPending(event.target.files?.[0] ?? null);
          setMessage('');
          event.target.value = '';
        }} />
      </label>
    </div>
    {pending && <div className="confirm-panel">
      <p>Importar <strong>{pending.name}</strong> substituirá o progresso salvo neste navegador.</p>
      <div className="actions">
        <button type="button" className="button" onClick={importBackup}>Confirmar importação</button>
        <button type="button" className="button secondary" onClick={() => setPending(null)}>Cancelar</button>
      </div>
    </div>}
    <p role="status">{message}</p>
  </section>;
}
