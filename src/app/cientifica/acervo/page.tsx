import Link from 'next/link';
import { notFound } from 'next/navigation';
import { collections, inventoryCounts, inventoryDate, materialPreview, practiceCollections, studyCollections } from '@/lib/acervo';
import { topics } from '@/lib/content';
import { normalize, studyAreas } from '@/lib/areas';

export const metadata = { title: 'Acervo de referência' };
const perPage = 40;
const date = inventoryDate.split('-').reverse().join('/');
type Params = Promise<{ colecao?: string | string[]; busca?: string | string[]; pagina?: string | string[]; material?: string | string[]; tipo?: string | string[] }>;

export default async function InventoryPage({ searchParams }: { searchParams: Params }) {
  const { colecao, busca, pagina, material, tipo } = await searchParams;
  if (Array.isArray(colecao) || Array.isArray(busca) || Array.isArray(pagina) || Array.isArray(material) || Array.isArray(tipo)) notFound();
  const collection = colecao ? collections.find(group => group.id === colecao) : undefined;
  if (colecao && !collection) notFound();
  const practice = tipo === 'questoes' || practiceCollections.some(group => group.id === collection?.id);
  const available = practice ? practiceCollections : studyCollections;
  const term = busca?.trim() ?? '';
  const rows = (collection ? [collection] : available).flatMap(group =>
    group.files.filter(file => normalize([file.title, ...file.path, group.title].join(' ')).includes(normalize(term)))
      .map(file => ({ ...file, collection: group.title })));
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const page = /^\d+$/.test(pagina ?? '') ? Math.min(pages, Math.max(1, Number(pagina))) : 1;
  const showFiles = !!collection || !!term;
  const area = collection && studyAreas.find(entry => entry.id === collection.area);
  const selected = material && rows.find(file => file.id === material);
  const preview = selected ? materialPreview(selected) : undefined;
  const linkFor = (index: number, file?: string) => '/cientifica/acervo?' + new URLSearchParams({
    ...(colecao ? { colecao } : {}), ...(term ? { busca: term } : {}),
    ...(practice ? { tipo: 'questoes' } : {}), ...(file ? { material: file } : {}), pagina: String(index),
  });
  const consultedSources = new Map(topics.flatMap(topic =>
    Array.isArray(topic.provenance.sourceCoverage) ? topic.provenance.sourceCoverage.flatMap(source => {
      const id = typeof source?.url === 'string' ? source.url.match(/drive\.google\.com\/file\/d\/([^/]+)/)?.[1] : undefined;
      return id ? [[id, topic.title] as const] : [];
    }) : []));
  return <>
    <Link href={collection ? (practice ? '/cientifica/acervo?tipo=questoes' : '/cientifica/acervo') : (practice ? '/pratica' : '/biblioteca')} className="back-link">{collection ? 'Todas as coleções' : (practice ? 'Banco de Questões' : 'Áreas de Estudo')}</Link>
    <h1>{collection?.title ?? (practice ? 'Provas e questões do Drive' : 'Acervo de referência')}</h1>
    <p className="lede">{collection
      ? `${collection.files.length} materiais catalogados · ${area ? `${area.name} / ${collection.specialty}` : collection.specialty}`
      : `${available.length} coleções · ${available.reduce((total, group) => total + group.files.length, 0).toLocaleString('pt-BR')} arquivos catalogados em ${date}`}</p>
    <p className="muted">A prévia usa o arquivo original do Drive e depende de conexão e das permissões da sua conta.</p>
    <form action="/cientifica/acervo" className="bank-filters">
      {practice && <input type="hidden" name="tipo" value="questoes" />}
      <label>Coleção<select name="colecao" defaultValue={colecao ?? ''}>
        <option value="">Todas as coleções</option>
        {available.map(group => <option value={group.id} key={group.id}>{group.title}</option>)}
      </select></label>
      <label>Título ou subpasta<input type="search" name="busca" defaultValue={term} placeholder="Ex.: derrame pleural" /></label>
      <button type="submit" className="button secondary">Buscar materiais</button>
    </form>
    {!showFiles && <ul className="area-grid">
      {available.map(group => <li className="area-card" key={group.id}>
        <h2><Link href={`/cientifica/acervo?colecao=${group.id}`}>{group.title}</Link></h2>
        <small>{group.files.length} materiais · {group.specialty}</small>
      </li>)}
    </ul>}
    {selected && preview && <section id="material" className="area-section" aria-label="Prévia do material">
      <h2>{selected.title}</h2>
      <p><a href={selected.url} target="_blank" rel="noopener noreferrer">Abrir no Drive</a> · <Link href={linkFor(page)}>Fechar prévia</Link></p>
      <iframe className="drive-preview" src={preview} title={selected.title} allowFullScreen />
    </section>}
    {showFiles && <>
      <p role="status" className="result-count">{rows.length} materiais encontrados</p>
      {!rows.length && <p>Nenhum material encontrado.</p>}
      {!!rows.length && <ul className="file-list">
        {rows.slice((page - 1) * perPage, page * perPage).map((file, index) => <li key={file.id + index}>
          <a href={file.url} target="_blank" rel="noopener noreferrer">{file.title}</a>
          {materialPreview(file) && <Link prefetch={false} href={linkFor(page, file.id) + '#material'}>Prévia no Hub</Link>}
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
