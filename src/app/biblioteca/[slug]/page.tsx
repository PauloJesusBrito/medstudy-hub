import Link from 'next/link';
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

  return <>
    <nav className="breadcrumbs" aria-label="Caminho de estudo">
      <Link href="/biblioteca">Áreas de Estudo</Link>
      {area && <><span aria-hidden> / </span><Link href={areaPath(area.id)}>{area.name}</Link>
        <span aria-hidden> / </span><Link href={specialtyPath(area.id, topic.specialty)}>{topic.specialty}</Link></>}
    </nav>
    <header className="chapter-header">
      <h1>{topic.title}</h1><p className="lede">{topic.subtitle}</p>
      <div className="actions">{topic.questions.length > 0 && <Link href={`/pratica?tema=${topic.id}`} className="button">Praticar {topic.questions.length} questões</Link>}<StudyMark index={index} /></div>
    </header>
    <div className="reading-layout">
      <aside className="reading-index"><nav aria-label="Nesta leitura">
        <h2>Neste capítulo</h2>
        <ul>
          {topic.sections.map((section, id) => <li key={id}><a href={`#secao-${id + 1}`}>{section.title.replace(/^\d+\.\s*/, '')}</a></li>)}
          {!!topic.drugs.length && <li><a href="#tratamento">Registros terapêuticos</a></li>}
          {!!cases.length && <li><a href="#casos">Casos guiados</a></li>}
          {!!topic.flashcards.length && <li><a href="#flashcards">Flashcards</a></li>}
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
        <section className="reading-section" id="referencias"><h2>Referências</h2>
          <ul className="reference-list">{topic.references.map(ref => <li key={ref.title + ref.url}><a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.title}</a></li>)}</ul>
          <Link href={`/cientifica?tema=${topic.id}`}>Consultar revisão científica</Link>
        </section>
      </article>
    </div>
  </>;
}
