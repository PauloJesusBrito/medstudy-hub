import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChapterCards } from '@/components/library';
import { libraryCards, specialtiesForArea } from '@/lib/content';
import { areaPath, specialtyId, studyAreas } from '@/lib/areas';
import { collections } from '@/lib/acervo';

type Props = { params: Promise<{ area: string; especialidade: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return studyAreas.flatMap(area =>
    specialtiesForArea(area.id).map(name => ({ area: area.id, especialidade: specialtyId(name) })));
}

export default async function SpecialtyPage({ params }: Props) {
  const { area: id, especialidade } = await params;
  const area = studyAreas.find(entry => entry.id === id);
  const name = specialtiesForArea(id).find(value => specialtyId(value) === especialidade);
  if (!area || !name) notFound();
  const chapters = libraryCards().filter(chapter => chapter.area === area.name && chapter.specialty === name);
  const sources = collections.filter(group => group.area === id && group.specialty === name);
  return <>
    <nav className="breadcrumbs" aria-label="Caminho de estudo">
      <Link href="/biblioteca">Áreas de Estudo</Link><span aria-hidden> / </span><Link href={areaPath(id)}>{area.name}</Link>
    </nav>
    <h1>{name}</h1>
    <section className="area-section">
      <h2>Capítulos publicados</h2>
      {chapters.length ? <ChapterCards chapters={chapters} /> : <p>Esta especialidade ainda aguarda a publicação do primeiro capítulo.</p>}
    </section>
    {!!sources.length && <section className="area-section">
      <h2>Acervo de referência</h2>
      <ul className="reference-list">{sources.map(source => <li key={source.id}>
        <Link href={`/cientifica/acervo?colecao=${source.id}`}>{source.title}</Link> · {source.files.length} materiais catalogados
      </li>)}</ul>
    </section>}
  </>;
}
