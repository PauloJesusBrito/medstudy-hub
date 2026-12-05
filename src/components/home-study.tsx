'use client';

import { useStudySnapshot } from './progress';

export type HomeTopic = { id: string; title: string; specialty: string; questions: number; cases: number };
const caderno = '/caderno.html';

export function ContinueReading({ topics, featured }: { topics: HomeTopic[]; featured: HomeTopic }) {
  const snapshot = useStudySnapshot();
  const last = snapshot?.lastChapter == null ? null : topics[snapshot.lastChapter];
  const topic = last || featured;
  return <aside className="featured" aria-label={last ? 'Último capítulo aberto' : 'Capítulo em destaque'}>
    <p className="eyebrow">{last ? 'Continuar leitura' : 'Capítulo em destaque'} · {topic.specialty}</p>
    <h2>{topic.title}</h2>
    <p>{last ? 'Volte ao último capítulo aberto.' : 'Interpretação do líquido pleural, investigação etiológica e raciocínio clínico.'}</p>
    <div className="featured-stats"><span><strong>{topic.questions}</strong> questões</span><span><strong>{topic.cases}</strong> casos</span></div>
    <a href={`/biblioteca/${topic.id}`}>{last ? 'Retomar capítulo' : 'Abrir capítulo'}</a>
  </aside>;
}

export function RecentExercises({ topics }: { topics: HomeTopic[] }) {
  const snapshot = useStudySnapshot();
  const run = snapshot?.run;
  const recent = snapshot?.recent;
  const topic = recent ? topics[recent.topic] : undefined;
  const active = run && run.choices.length < run.ids.length;
  const runTopics = active ? [...new Set(run.ids.map(id => id.split(':')[0]))] : [];
  const hits = run?.choices.filter(a => a.correct).length ?? 0;
  const runName = runTopics.length === 1 ? topics.find(t => t.id === runTopics[0])?.title : null;
  return <section className="home-recent section" aria-labelledby="recent-title">
    <div className="home-recent-copy">
      <p className="eyebrow">Prática</p>
      <h2 id="recent-title">Últimos exercícios</h2>
      {active ? <><h3>{runName || 'Treino com vários temas'}</h3><p>{run.choices.length} de {run.ids.length} respondidas · {hits} {hits === 1 ? 'acerto' : 'acertos'}</p></>
        : recent && topic ? <><h3>{topic.title}</h3><p>{recent.total} {recent.total === 1 ? 'questão respondida' : 'questões respondidas'} · {recent.correct} {recent.correct === 1 ? 'acerto' : 'acertos'} neste tema</p></>
          : <p>{snapshot ? 'O seu treino mais recente vai aparecer aqui depois da primeira resposta.' : 'Carregando atividade neste navegador…'}</p>}
    </div>
    <div className="home-recent-actions">
      {active ? <a className="button" href={run.source === 'web' ? '/pratica?retomar=1' : caderno+'?painel=retomar'}>Continuar treino</a>
        : recent && topic ? <a className="button" href={`${caderno}?painel=correcao&questao=${encodeURIComponent(recent.latest.key)}`}>Ver última correção</a>
          : <a className="button" href="/pratica">Começar um treino</a>}
      <a className="button secondary" href={caderno+'?painel=erros'}>Revisar erros</a>
    </div>
  </section>;
}

const tools = [
  ['simulados', 'Simulados', 'Faça uma sessão com a correção só no final.'],
  ['flashcards', 'Flashcards', 'Revise com repetição espaçada.'],
  ['erros', 'Caderno de erros', 'Repratique questões que você errou.'],
  ['favoritos', 'Favoritos', 'Volte aos capítulos e questões que salvou.'],
  ['notas', 'Anotações', 'Releia as notas dos seus capítulos.'],
  ['desempenho', 'Desempenho', 'Veja seus acertos por tema e especialidade.'],
] as const;

export function StudyTools() {
  return <section className="section" aria-labelledby="tools-title">
    <div className="section-heading"><h2 id="tools-title">Ferramentas de estudo</h2><a href={caderno}>Abrir caderno completo</a></div>
    <ul className="home-tools">{tools.map(([key, label, info]) =>
      <li key={key}><a href={`${caderno}?painel=${key}`}><strong>{label}</strong><span>{info}</span></a></li>)}</ul>
  </section>;
}
