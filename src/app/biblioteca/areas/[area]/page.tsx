import Link from 'next/link';
import { notFound } from 'next/navigation';
import { specialtiesForArea, topicsForSelection } from '@/lib/content';
import { specialtyId, specialtyPath, studyAreas } from '@/lib/areas';

type Props = { params: Promise<{ area: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return studyAreas.map(area => ({ area: area.id })); }

export default async function AreaPage({ params }: Props) {
  const { area: id } = await params;
  const area = studyAreas.find(entry => entry.id === id);
  if (!area) notFound();
  const specialties = specialtiesForArea(id);
  return <>
    <Link href="/biblioteca" className="back-link">Todas as áreas de estudo</Link>
    <h1>{area.name}</h1>
    <p className="lede">{area.description}</p>
    <section className="area-section">
      <h2>Especialidades</h2>
      <ul className="area-grid">
        {specialties.map(name => {
          const count = topicsForSelection({ area: id, specialty: specialtyId(name) }).length;
          return <li className="area-card" key={name}>
            <h3><Link href={specialtyPath(id, name)}>{name}</Link></h3>
            <small>{count ? `${count} ${count === 1 ? 'capítulo publicado' : 'capítulos publicados'}` : 'Materiais de referência catalogados'}</small>
          </li>;
        })}
      </ul>
    </section>
  </>;
}
