import Link from 'next/link';
import { BackupControl, ProgressSummary } from '@/components/progress';
import { topics, topicById } from '@/lib/content';

export default function Dashboard() {
  const featured = topicById.get('derrame-pleural')!;
  const questions = topics.reduce((count, topic) => count + topic.questions.length, 0);
  const cases = topics.reduce((count, topic) => count + Number(!!topic.case) + (topic.additionalCases?.length ?? 0), 0);
  return <>
    <section className="home-intro">
      <div>
        <p className="eyebrow">Biblioteca médica digital</p>
        <h1>O seu caderno de medicina.</h1>
        <p className="lede">Estude por especialidade, pratique com questões comentadas e confira as fontes de cada capítulo.</p>
        <div className="actions"><Link className="button" href="/biblioteca">Explorar áreas de estudo</Link>
          <Link className="button secondary" href="/pratica">Abrir banco de questões</Link></div>
      </div>
      <aside className="featured">
        <p className="eyebrow">{featured.specialty} · Capítulo em destaque</p>
        <h2>{featured.title}</h2>
        <p>Interpretação do líquido pleural, investigação etiológica e raciocínio clínico.</p>
        <div className="featured-stats"><span><strong>{featured.questions.length}</strong> questões</span><span><strong>{1 + (featured.additionalCases?.length ?? 0)}</strong> casos</span></div>
        <Link href={`/biblioteca/${featured.id}`}>Abrir capítulo <span aria-hidden="true">→</span></Link>
      </aside>
    </section>
    <dl className="catalog-summary"><div><dt>Capítulos</dt><dd>{topics.length}</dd></div><div><dt>Questões</dt><dd>{questions}</dd></div><div><dt>Casos clínicos</dt><dd>{cases}</dd></div></dl>
    <section className="section">
      <div className="section-heading"><h2>Seu progresso</h2><span>Salvo neste navegador</span></div>
      <ProgressSummary total={topics.length} />
    </section>
    <BackupControl />
    <p className="muted"><a href="/caderno.html">Abrir caderno anterior</a></p>
  </>;
}
