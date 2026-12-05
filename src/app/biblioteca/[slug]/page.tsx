import { notFound } from 'next/navigation';
import { StudyMark } from '@/components/progress';
import { GuidedCase } from '@/components/cases';
import { areaPath, specialtyPath, studyAreas } from '@/lib/areas';
import { topicById, topics } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return topics.map(topic => ({ slug: topic.id })); }
export async function generateMetadata({ params }: Props) { return { title: topicById.get((await params).slug)?.title }; }

export default async function Chapter({ params }: Props) {
  const topic = topicById.get((await params).slug);
  if (!topic) notFound();
  const index = topics.indexOf(topic);
  const area = studyAreas.find(entry => entry.name === topic.area);
  const cases = [...(topic.case ? [topic.case] : []), ...(topic.additionalCases ?? [])];
  const coverage = Array.isArray(topic.provenance.sourceCoverage)
    ? topic.provenance.sourceCoverage.flatMap((entry: unknown) => {
        if (!entry || typeof entry !== 'object') return [];
        const { title, url, scope } = entry as Record<string, unknown>;
        return typeof title === 'string' && typeof scope === 'string' && typeof url === 'string' &&
          /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:[?#].*)?$/.test(url)
          ? [{ title, url, scope }] : [];
      }) : [];
  const guidelines = topic.references.filter(ref => !coverage.some(item => item.url === ref.url));

  return <>
    <nav className="breadcrumbs" aria-label="Caminho de estudo">
      <a href="/biblioteca">Áreas de Estudo</a>
      {area && <><span aria-hidden> / </span><a href={areaPath(area.id)}>{area.name}</a>
        <span aria-hidden> / </span><a href={specialtyPath(area.id, topic.specialty)}>{topic.specialty}</a></>}
    </nav>
    <header className="chapter-header">
      <h1>{topic.title}</h1><p className="lede">{topic.subtitle}</p>
      <div className="actions">{topic.questions.length > 0 && <a href={`/pratica?tema=${topic.id}`} className="button">Praticar {topic.questions.length} {topic.questions.length === 1 ? 'questão' : 'questões'}</a>}<StudyMark index={index} /></div>
    </header>
    <div className="reading-layout">
      <aside className="reading-index"><nav aria-label="Nesta leitura">
        <h2>Neste capítulo</h2>
        <ul>
          {topic.sections.map((section, id) => <li key={id}><a href={`#secao-${id + 1}`}>{section.title.replace(/^\d+\.\s*/, '')}</a></li>)}
          {!!topic.drugs.length && <li><a href="#tratamento">Registros terapêuticos</a></li>}
          {!!cases.length && <li><a href="#casos">Casos guiados</a></li>}
          {!!topic.flashcards.length && <li><a href="#flashcards">Flashcards</a></li>}
          {coverage.length > 0 && <li><a href="#base-do-drive">Base consultada no Drive</a></li>}
          <li><a href="#referencias">Referências</a></li>
        </ul>
      </nav></aside>
      <article className="reading-column">
        {topic.sections.map((section, id) => <section key={id} id={`secao-${id + 1}`} className="reading-section">
          <h2>{section.title}</h2>
          {/* This markup comes exclusively from repository JSON validated by the content build. */}
          <div className="theory" dangerouslySetInnerHTML={{ __html: section.html }} />
        </section>)}
        {!!topic.drugs.length && <section className="reading-section" id="tratamento"><h2>Registros terapêuticos</h2>
          <div className="table-scroll" role="region" tabIndex={0} aria-label="Tabela de registros terapêuticos">
            <table><thead><tr>{['Fármaco', 'Classe', 'Dose e via', 'Duração', 'Observações'].map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
              <tbody>{topic.drugs.map((row, n) => <tr key={n}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table>
          </div>
          {topic.notes && <p className="muted">{topic.notes}</p>}
        </section>}
        {!!cases.length && <section className="reading-section" id="casos"><h2>Casos guiados</h2>
          {cases.map((item, id) => <GuidedCase key={id} item={item} index={id} />)}</section>}
        {!!topic.flashcards.length && <section className="reading-section" id="flashcards"><h2>Flashcards</h2>
          {topic.flashcards.map(card => <details key={card.id} className="disclosure"><summary>{card.question}</summary><p>{card.answer}</p></details>)}</section>}
        {coverage.length > 0 && <section className="reading-section" id="base-do-drive">
          <h2>Base consultada no Drive</h2>
          <p>O capítulo é uma síntese original. O material de origem abre separadamente e exige a sua permissão no Drive.</p>
          <ul className="reference-list">{coverage.map(item => <li key={item.url + item.scope}>
            <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a><p>{item.scope}</p>
          </li>)}</ul>
        </section>}
        <section className="reading-section" id="referencias"><h2>Referências</h2>
          <ul className="reference-list">{guidelines.map(ref => <li key={ref.title + ref.url}><a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.title}</a></li>)}</ul>
          <a href={`/cientifica?tema=${topic.id}`}>Consultar revisão científica</a>
        </section>
      </article>
    </div>
  </>;
}
