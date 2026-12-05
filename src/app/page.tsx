import { BackupControl, ProgressSummary } from '@/components/progress';
import { topics } from '@/lib/content';
import { ContinueReading, RecentExercises, StudyTools } from '@/components/home-study';

export default function Dashboard() {
  const cards = topics.map(topic => ({
    id: topic.id, title: topic.title, specialty: topic.specialty,
    questions: topic.questions.length, cases: Number(!!topic.case) + (topic.additionalCases?.length ?? 0),
  }));
  const featured = cards.find(topic => topic.id === 'derrame-pleural')!;
  const questions = topics.reduce((count, topic) => count + topic.questions.length, 0);
  const cases = topics.reduce((count, topic) => count + Number(!!topic.case) + (topic.additionalCases?.length ?? 0), 0);
  return <>
    <section className="home-intro">
      <div>
        <p className="eyebrow">Biblioteca médica digital</p>
        <h1>O seu caderno de medicina.</h1>
        <p className="lede">Estude por especialidade, pratique com questões comentadas e confira as fontes de cada capítulo.</p>
        <div className="actions"><a className="button" href="/biblioteca">Explorar áreas de estudo</a>
          <a className="button secondary" href="/pratica">Abrir banco de questões</a></div>
      </div>
      <ContinueReading topics={cards} featured={featured} />
    </section>
    <RecentExercises topics={cards} />
    <StudyTools />
    <dl className="catalog-summary"><div><dt>Capítulos</dt><dd>{topics.length}</dd></div><div><dt>Questões</dt><dd>{questions}</dd></div><div><dt>Casos clínicos</dt><dd>{cases}</dd></div></dl>
    <section className="section">
      <div className="section-heading"><h2>Seu progresso</h2><span>Salvo neste navegador</span></div>
      <ProgressSummary total={topics.length} />
    </section>
    <BackupControl />
    <p className="muted"><a href="/cientifica/acervo">Consultar acervo do Drive</a></p>
  </>;
}
