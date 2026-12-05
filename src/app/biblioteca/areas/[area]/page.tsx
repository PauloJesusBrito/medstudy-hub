import { notFound } from 'next/navigation';
import { libraryCards, specialtiesForArea, topicsForSelection } from '@/lib/content';
import { specialtyId, specialtyPath, studyAreas } from '@/lib/areas';
import { ChapterCards } from '@/components/library';
import { studyCollections } from '@/lib/acervo';

type Props = { params: Promise<{ area: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return studyAreas.map(area => ({ area: area.id })); }

export default async function AreaPage({ params }: Props) {
  const { area: id } = await params;
  const area = studyAreas.find(entry => entry.id === id);
  if (!area) notFound();
  const specialties = specialtiesForArea(id);
  const chapters = libraryCards().filter(chapter => chapter.area === area.name);
  const materials = new Set(studyCollections.filter(group => group.area === id).flatMap(group => group.files.map(file => file.id))).size;
  return <>
    <a href="/biblioteca" className="back-link">Todas as áreas de estudo</a>
    <h1>{area.name}</h1>
    <p className="lede">{area.description}</p>
    <p className="result-count">{chapters.length} {chapters.length === 1 ? 'capítulo publicado' : 'capítulos publicados'}{materials > 0 && ` · ${materials.toLocaleString('pt-BR')} materiais de referência no Drive`}</p>
    {chapters.length > 0 && <p><a href="#capitulos-da-area">Ir direto aos capítulos</a></p>}
    <section className="area-section">
      <h2>Especialidades</h2>
      <ul className="area-grid">
        {specialties.map(name => {
          const count = topicsForSelection({ area: id, specialty: specialtyId(name) }).length;
          return <li className="area-card" key={name}>
            <h3><a href={specialtyPath(id, name)}>{name}</a></h3>
            <small>{count ? `${count} ${count === 1 ? 'capítulo publicado' : 'capítulos publicados'}` : 'Materiais de referência catalogados'}</small>
          </li>;
        })}
      </ul>
    </section>
    {chapters.length > 0 && <section className="area-section" id="capitulos-da-area" aria-labelledby="area-capitulos">
      <h2 id="area-capitulos">Capítulos da área</h2>
      <ChapterCards chapters={chapters} headingLevel={3} />
    </section>}
  </>;
}
