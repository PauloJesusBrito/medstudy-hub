import Link from 'next/link';
import { LibrarySearch } from '@/components/library';
import { libraryCards, topicsForSelection } from '@/lib/content';
import { areaPath, studyGroups } from '@/lib/areas';

export const metadata = { title: 'Áreas de Estudo' };

export default function LibraryPage() {
  return <>
    <h1>Áreas de Estudo</h1>
    <p className="lede">Escolha uma área e navegue pelas suas especialidades até chegar ao capítulo.</p>
    <p><Link href="/cientifica/acervo">Consultar materiais de estudo do Drive</Link></p>
    {studyGroups.map(group => <section className="area-section" aria-label={group.title} key={group.title}>
      <h2>{group.title}</h2>
      <ul className="area-grid">
        {group.areas.map(area => {
          const count = topicsForSelection({ area: area.id }).length;
          return <li key={area.id} className="area-card">
            <h3><Link href={areaPath(area.id)}>{area.name}</Link></h3>
            <p>{area.description}</p>
            <small>{count} {count === 1 ? 'capítulo publicado' : 'capítulos publicados'}</small>
          </li>;
        })}
      </ul>
    </section>)}
    <LibrarySearch chapters={libraryCards()} />
  </>;
}
