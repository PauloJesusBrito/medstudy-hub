'use client';

import { useEffect, useRef, useState } from 'react';
import { MSHCore } from '@/generated/study-core';
import type { Grade, PracticeQuestion } from '@/lib/content';
import { useStudy, useStudySnapshot } from '@/components/progress';

const levels = ['Fácil', 'Médio', 'Difícil', 'Avançado'];

export function Practice({ questions, resume = false, allowSize = false, randomScope }: { questions: PracticeQuestion[]; resume?: boolean; allowSize?: boolean; randomScope?: string }) {
  const [ready, setReady] = useState(false);
  const [limit, setLimit] = useState(10);
  const [level, setLevel] = useState('');
  const [session, setSession] = useState<PracticeQuestion[]>([]);
  const [position, setPosition] = useState(0);
  const [choices, setChoices] = useState<MSHCore.StudyRun['choices']>([]);
  const restored = useRef(false);
  const hits = choices.filter(answer => answer.correct).length;
  const question = session[position];
  const study = useStudy();
  const filtered = questions.filter(question => !level || question.difficulty === level);

  // Keep the server-rendered controls inert until their client handlers are attached.
  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!resume || restored.current) return;
    restored.current = true;
    try {
      const run: MSHCore.StudyRun | null = study.open().get('msh_study_run', null);
      if (!run || run.source !== 'web' || run.choices.length >= run.ids.length) return;
      const byId = new Map(questions.map(q => [q.id, q]));
      const restoredQuestions = run.ids.map(id => byId.get(id));
      if (restoredQuestions.some(q => !q)) return;
      setSession(restoredQuestions.filter((q): q is PracticeQuestion => !!q));
      setChoices(run.choices);
      setPosition(run.choices.length);
    } catch { /* An unavailable store leaves the normal start screen available. */ }
  }, [questions, resume, study]);

  function start(block: PracticeQuestion[]) {
    if (!block.length) return;
    setSession(block);
    setPosition(0);
    setChoices([]);
    try { study.saveRun({ source: 'web', ids: block.map(q => q.id), choices: [] }); } catch { /* The current tab can still study. */ }
  }

  function startRandom(scope: string) {
    const block = MSHCore.drawGeneralPractice(filtered, limit, JSON.stringify(['web', scope, level]), {
      getItem: key => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
    });
    start(block);
  }

  if (!session.length) return <section className="practice-panel">
    <label className="single-filter">Dificuldade<select disabled={!ready} value={level} onChange={event => setLevel(event.target.value)}><option value="">Todas</option>
      {levels.map(item => <option key={item}>{item}</option>)}</select></label>
    {(allowSize || randomScope !== undefined) && <label className="single-filter">Tamanho do bloco<select disabled={!ready} value={limit} onChange={e=>setLimit(Number(e.target.value))}>
      {(randomScope === undefined ? [10,20,50] : [10,20,30,50,100]).map(n => <option key={n} value={n}>{n}</option>)}
    </select></label>}
    <p className="result-count" role="status">{filtered.length} {filtered.length===1 ? "questão disponível" : "questões disponíveis"}</p>
    {randomScope !== undefined && <>
      <p className="muted">No sorteio, as questões ainda não sorteadas neste recorte vêm primeiro. Se o recorte tiver menos questões que o bloco, todas entram.</p>
      <button type="button" className="button" disabled={!ready || !filtered.length} onClick={() => startRandom(randomScope)}>Sortear questões</button>{' '}
    </>}
    <button type="button" className={randomScope !== undefined ? 'button secondary' : 'button'} disabled={!ready || !filtered.length}
      onClick={() => start(allowSize ? filtered.slice(0,limit) : filtered)}>{randomScope === undefined ? 'Iniciar treino' : 'Iniciar treino em ordem'}</button>
  </section>;

  if (!question) return <section className="practice-panel" aria-live="polite"><h2>Treino concluído</h2>
    <p>{hits} de {session.length} questões corretas.</p>
    <button className="button" onClick={() => setSession([])}>Voltar aos filtros</button></section>;

  return <QuestionForm key={question.id} question={question} position={position} count={session.length}
    onAnswer={(choice, correct, seconds) => {
      const next = [...choices, { choice, correct }];
      setChoices(next);
      study.record(question.id, choice, correct, seconds);
      study.saveRun({ source: 'web', ids: session.map(q => q.id), choices: next });
    }}
    onAdvance={() => setPosition(value => value + 1)} />;
}

function QuestionForm({ question, position, count, onAnswer, onAdvance }: {
  question: PracticeQuestion; position: number; count: number;
  onAnswer: (choice: number, correct: boolean, seconds: number) => void; onAdvance: () => void;
}) {
  const study = useStudy();
  const snapshot = useStudySnapshot();
  const [choice, setChoice] = useState<number | null>(null);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [started] = useState(() => performance.now());
  const busy = useRef(false);
  const status = useRef<HTMLDivElement>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (choice === null || busy.current || grade) return;
    busy.current = true;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/respostas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: question.id, choice }),
      });
      if (!response.ok) throw new Error('Correção indisponível. Tente novamente.');
      const result: Grade = await response.json();
      setGrade(result);
      requestAnimationFrame(() => status.current?.focus());
      try {
        onAnswer(choice, result.correct, Math.round((performance.now() - started) / 1000));
      } catch {
        setError('Resposta corrigida. O progresso desta questão não pôde ser gravado.');
      }
    } catch {
      setError('Correção indisponível. Tente novamente.');
    } finally {
      setPending(false);
      busy.current = false;
    }
  }

  return <section className="practice-panel">
    <p className="eyebrow">{question.topic} · {question.difficulty}</p>
    <p className="result-count">Questão {position + 1} de {count}{question.format === 'clinical-vignette' && ' · Caso reformulado'}</p>
    <form onSubmit={submit}>
      <fieldset className="answers" disabled={pending || !!grade}>
        <legend className="question-stem">{question.stem}</legend>
        {question.options.map((option, i) => <label key={option} data-verdict={grade ? i === grade.answer ? 'correct' : i === choice ? 'incorrect' : undefined : undefined}>
          <input type="radio" name="answer" value={i} checked={choice === i} onChange={() => setChoice(i)} />
          <span><b>{'ABCD'[i]}.</b> {option}{grade && (i === grade.answer || i === choice) && <span className="answer-verdict">{i === grade.answer ? 'Correta' : 'Incorreta'}{i === choice && ' · sua resposta'}</span>}</span>
        </label>)}
      </fieldset>
      {!grade && <button className="button" disabled={choice === null || pending}>{pending ? 'Corrigindo…' : 'Conferir resposta'}</button>}
    </form>
    {error && <p role="alert" className="form-error">{error}</p>}
    {grade && <div className="feedback" data-verdict={grade.correct ? 'correct' : 'incorrect'} ref={status} tabIndex={-1} aria-live="polite">
      <div>
        <button type="button" className="button secondary" disabled={!snapshot?.available} aria-pressed={!!snapshot?.doubts[study.questionKey(question.id) ?? '']} onClick={()=>{
          try { study.markQuestion(question.id, 'doubt', !snapshot?.doubts[study.questionKey(question.id) ?? '']); setError(''); } catch { setError('Não foi possível gravar a dúvida.'); }
        }}>Quero rever</button>{' '}
        {grade.correct && <button type="button" className="button secondary" disabled={!snapshot?.available} aria-pressed={!!snapshot?.guesses[study.questionKey(question.id) ?? '']} onClick={()=>{
          try { study.markQuestion(question.id, 'guess', !snapshot?.guesses[study.questionKey(question.id) ?? '']); setError(''); } catch { setError('Não foi possível gravar a marcação.'); }
        }}>Acertei no chute</button>}
        {' '}<a href={'/biblioteca/'+question.chapter}>Rever teoria</a>
      </div>
      <h2>{grade.correct ? 'Resposta correta' : 'Resposta incorreta'}</h2>
      {!grade.correct && <p>Gabarito: <strong>{'ABCD'[grade.answer]}</strong></p>}
      {grade.editorial ? <>
        <p><strong>Conceito-chave:</strong> {grade.editorial.key}</p>
        <h3>Análise das alternativas</h3>
        <ol type="A" className="option-review">{grade.editorial.why.map((reason, id) => <li key={id}>
          <strong>{question.options[id]}</strong>
          <p className="option-verdict" data-verdict={id === grade.answer ? 'correct' : 'incorrect'}>{id === grade.answer ? 'Correta' : 'Incorreta'}{id === choice ? ' · sua resposta' : ''}</p>
          <p>{reason}</p>
        </li>)}</ol>
        <p>Fonte: <a href={grade.editorial.url} target="_blank" rel="noopener noreferrer">{grade.editorial.ref}</a>
          {grade.editorial.checkedOn && ` · conferida em ${grade.editorial.checkedOn.split('-').reverse().join('/')}`}</p>
      </> : <>
        <h3>Comentário original</h3>
        <p>{grade.explanation}</p>
        <p className="muted">Esta questão ainda não tem análise individual de todas as alternativas.</p>
      </>}
      <button type="button" className="button" onClick={onAdvance}>{position + 1 === count ? 'Ver resultado' : 'Próxima questão'}</button>
    </div>}
  </section>;
}
