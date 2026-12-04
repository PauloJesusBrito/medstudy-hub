import Link from 'next/link';
import { notFound } from 'next/navigation';
import { collections, inventoryCounts, inventoryDate } from '@/lib/acervo';
import { topics } from '@/lib/content';
import { normalize, studyAreas } from '@/lib/areas';

export const metadata = { title: 'Acervo de referência' };
const perPage = 40;
const date = inventoryDate.split('-').reverse().join('/');
type Params = Promise<{ colecao?: string | string[]; busca?: string | string[]; pagina?: string | string[] }>;

export default async function InventoryPage({ searchParams }: { searchParams: Params }) {
  const { colecao, busca, pagina } = await searchParams;
  if (Array.isArray(colecao) || Array.isArray(busca) || Array.isArray(pagina)) notFound();
  const collection = colecao ? collections.find(group => group.id === colecao) : undefined;
  if (colecao && !collection) notFound();
  const term = busca?.trim() ?? '';
  const rows = (collection ? [collection] : collections).flatMap(group =>
    group.files.filter(file => normalize([file.title, ...file.path, group.title].join(' ')).includes(normalize(term)))
      .map(file => ({ ...file, collection: group.title })));
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const page = /^\d+$/.test(pagina ?? '') ? Math.min(pages, Math.max(1, Number(pagina))) : 1;
  const showFiles = !!collection || !!term;
  const area = collection && studyAreas.find(entry => entry.id === collection.area);
  const linkFor = (index: number) => '/cientifica/acervo?' + new URLSearchParams({
    ...(colecao ? { colecao } : {}), ...(term ? { busca: term } : {}), pagina: String(index),
  });
  const consultedSources = new Map(topics.flatMap(topic =>
    Array.isArray(topic.provenance.sourceCoverage) ? topic.provenance.sourceCoverage.flatMap(source => {
      const id = typeof source?.url === 'string' ? source.url.match(/drive\.google\.com\/file\/d\/([^/]+)/)?.[1] : undefined;
      return id ? [[id, topic.title] as const] : [];
    }) : []));
  return <>
    <Link href={collection ? '/cientifica/acervo' : '/cientifica'} className="back-link">{collection ? 'Todas as coleções' : 'Central científica'}</Link>
    <h1>{collection?.title ?? 'Acervo de referência'}</h1>
    <p className="lede">{collection
      ? `${collection.files.length} materiais catalogados · ${area ? `${area.name} / ${collection.specialty}` : collection.specialty}`
      : `${collections.length} coleções · ${inventoryCounts.files.toLocaleString('pt-BR')} arquivos catalogados em ${date}`}</p>
    <p className="muted">Os materiais abrem no Drive. A Central científica registra os trechos efetivamente consultados em cada capítulo.</p>
    <form action="/cientifica/acervo" className="bank-filters">
      <label>Coleção<select name="colecao" defaultValue={colecao ?? ''}>
        <option value="">Todas as coleções</option>
        {collections.map(group => <option value={group.id} key={group.id}>{group.title}</option>)}
      </select></label>
      <label>Título ou subpasta<input type="search" name="busca" defaultValue={term} placeholder="Ex.: derrame pleural" /></label>
      <button type="submit" className="button secondary">Buscar materiais</button>
    </form>
    {!showFiles && <ul className="area-grid">
      {collections.map(group => <li className="area-card" key={group.id}>
        <h2><Link href={`/cientifica/acervo?colecao=${group.id}`}>{group.title}</Link></h2>
        <small>{group.files.length} materiais · {group.specialty}</small>
      </li>)}
    </ul>}
    {showFiles && <>
      <p role="status" className="result-count">{rows.length} materiais encontrados</p>
      {!rows.length && <p>Nenhum material encontrado.</p>}
      {!!rows.length && <ul className="file-list">
        {rows.slice((page - 1) * perPage, page * perPage).map((file, index) => <li key={file.id + index}>
          <a href={file.url} target="_blank" rel="noopener noreferrer">{file.title}</a>
          <small>{[collection ? '' : file.collection, ...file.path].filter(Boolean).join(' / ')}</small>
          {consultedSources.has(file.id) && <span className="muted">Consulta registrada em {consultedSources.get(file.id)}</span>}
        </li>)}
      </ul>}
      {pages > 1 && <nav className="pagination" aria-label="Páginas do acervo">
        {page > 1 && <Link href={linkFor(page - 1)}>Página anterior</Link>}
        <span>Página {page} de {pages}</span>
        {page < pages && <Link href={linkFor(page + 1)}>Próxima página</Link>}
      </nav>}
    </>}
    {!!(collection ? collection.issues.length : inventoryCounts.issues) && <p className="muted">Há subpastas cuja listagem ficou parcial.</p>}
  </>;
}
