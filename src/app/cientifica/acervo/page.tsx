import { notFound } from 'next/navigation';
import { collections, inventoryAudit, inventoryCounts, inventoryDate, materialPreview, practiceCollections, studyCollections } from '@/lib/acervo';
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
  const requestedScope = tipo === 'questoes' || tipo === 'estudo' ? tipo : '';
  const scope = collection && requestedScope && requestedScope !== (collection.specialty === 'Questões e provas' ? 'questoes' : 'estudo')
    ? '' : requestedScope;
  const practice = scope === 'questoes' || collection?.specialty === 'Questões e provas';
  const available = scope === 'questoes' ? practiceCollections : scope === 'estudo' ? studyCollections : collections;
  const term = busca?.trim() ?? '';
  const rows = (collection ? [collection] : available).flatMap(group =>
    group.files.filter(file => normalize([file.title, ...file.path, group.title].join(' ')).includes(normalize(term)))
      .map(file => ({ ...file, collection: group.title })));
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const materialIndex = material ? rows.findIndex(row => row.id === material) : -1;
  const page = /^\d+$/.test(pagina ?? '') ? Math.min(pages, Math.max(1, Number(pagina)))
    : materialIndex >= 0 ? Math.floor(materialIndex / perPage) + 1 : 1;
  const showFiles = !!collection || !!term || pagina !== undefined || !!material;
  const area = collection && studyAreas.find(entry => entry.id === collection.area);
  const selected = material && rows.find(file => file.id === material);
  const preview = selected ? materialPreview(selected) : undefined;
  const linkFor = (index: number, file?: string) => '/cientifica/acervo?' + new URLSearchParams({
    ...(colecao ? { colecao } : {}), ...(term ? { busca: term } : {}),
    ...(scope ? { tipo: scope } : {}), ...(file ? { material: file } : {}), pagina: String(index),
  });
  const consultedSources = new Map<string, { id: string; title: string }[]>();
  for (const topic of topics) {
    for (const source of Array.isArray(topic.provenance.sourceCoverage) ? topic.provenance.sourceCoverage : []) {
      const id = typeof source?.driveFileId === 'string' ? source.driveFileId
        : typeof source?.url === 'string' ? source.url.match(/drive\.google\.com\/file\/d\/([^/?]+)/)?.[1] : undefined;
      if (!id) continue;
      const previous = consultedSources.get(id) ?? [];
      if (!previous.some(entry => entry.id === topic.id)) consultedSources.set(id, [...previous, { id: topic.id, title: topic.title }]);
    }
  }
  const links = [
    { id: '', title: 'Todo o acervo', count: inventoryCounts.files },
    { id: 'estudo', title: 'Materiais de estudo', count: studyCollections.reduce((total, group) => total + group.files.length, 0) },
    { id: 'questoes', title: 'Provas e questões', count: practiceCollections.reduce((total, group) => total + group.files.length, 0) },
  ] as const;
  const scopeHref = (id: string) => {
    const query = new URLSearchParams({ ...(id ? { tipo: id } : {}), ...(term ? { busca: term } : {}) }).toString();
    return '/cientifica/acervo' + (query ? '?' + query : '');
  };
  return <>
    <a href={collection ? (practice ? '/cientifica/acervo?tipo=questoes' : '/cientifica/acervo') : (practice ? '/pratica' : '/biblioteca')} className="back-link">{collection ? 'Todas as coleções' : (practice ? 'Banco de Questões' : 'Áreas de Estudo')}</a>
    <h1>{collection?.title ?? (scope === 'questoes' ? 'Provas e questões do Drive' : 'Acervo de referência')}</h1>
    <p className="lede">{collection
      ? `${collection.files.length} materiais catalogados · ${area ? `${area.name} / ${collection.specialty}` : collection.specialty}`
      : `${available.length} coleções · ${available.reduce((total, group) => total + group.files.length, 0).toLocaleString('pt-BR')} arquivos catalogados em ${date}`}</p>
    <p className="muted">O catálogo aponta para os arquivos originais no Drive. Abrir ou pré-visualizar requer internet e as permissões da sua conta. Um material só aparece como consultado quando há registro de leitura em algum capítulo.</p>
    {!collection && !scope && inventoryAudit.complete && <p className="muted">
      Conferido em {date} na pasta <a href={inventoryAudit.root} target="_blank" rel="noopener noreferrer">Estratégia Med</a> do Drive.
      {' '}Os {inventoryAudit.files.toLocaleString('pt-BR')} arquivos listados correspondem ao catálogo, sem itens faltantes no escopo conferido.
    </p>}
    {!practice && <p><a href="/cientifica/acervo/cobertura" className="button secondary">Ver cobertura do acervo</a></p>}
    <nav className="pagination" aria-label="Tipo de material">
      {links.map(link => <a key={link.id || 'todos'} href={scopeHref(link.id)} aria-current={scope === link.id && !collection ? 'page' : undefined}>
        {link.title} ({link.count.toLocaleString('pt-BR')})
      </a>)}
      {!showFiles && <a href={linkFor(1)}>Listar arquivos</a>}
    </nav>
    <form action="/cientifica/acervo" className="bank-filters">
      {scope && <input type="hidden" name="tipo" value={scope} />}
      <label>Coleção<select name="colecao" defaultValue={colecao ?? ''}>
        <option value="">Todas as coleções</option>
        {available.map(group => <option value={group.id} key={group.id}>{group.title}</option>)}
      </select></label>
      <label>Título ou subpasta<input type="search" name="busca" defaultValue={term} placeholder="Ex.: derrame pleural" /></label>
      <button type="submit" className="button secondary">Buscar materiais</button>
    </form>
    {!showFiles && <ul className="area-grid">
      {available.map(group => <li className="area-card" key={group.id}>
        <h2><a href={`/cientifica/acervo?${new URLSearchParams({ colecao: group.id, ...(scope ? { tipo: scope } : {}) })}`}>{group.title}</a></h2>
        <small>{group.files.length} materiais · {group.specialty}</small>
      </li>)}
    </ul>}
    {selected && preview && <section id="material" className="area-section" aria-label="Prévia do material">
      <h2>{selected.title}</h2>
      <p><a href={selected.url} target="_blank" rel="noopener noreferrer">Abrir no Drive</a> · <a href={linkFor(page)}>Fechar prévia</a></p>
      <iframe className="drive-preview" src={preview} title={selected.title} allowFullScreen />
    </section>}
    {showFiles && <>
      <p role="status" className="result-count">{rows.length} materiais encontrados</p>
      {!rows.length && <p>Nenhum material encontrado.</p>}
      {!!rows.length && <ul className="file-list">
        {rows.slice((page - 1) * perPage, page * perPage).map((file, index) => <li key={file.id + index}>
          <a href={file.url} target="_blank" rel="noopener noreferrer">{file.title}</a>
          {materialPreview(file) && <a href={linkFor(page, file.id) + '#material'}>Prévia no Hub</a>}
          <small>{[collection ? '' : file.collection, ...file.path].filter(Boolean).join(' / ')}</small>
          {consultedSources.get(file.id)?.map(topic =>
            <a className="muted" key={topic.id} href={`/cientifica?tema=${topic.id}`}>Consulta registrada em {topic.title}</a>)}
        </li>)}
      </ul>}
      {pages > 1 && <nav className="pagination" aria-label="Páginas do acervo">
        {page > 1 && <a href={linkFor(page - 1)}>Página anterior</a>}
        <span>Página {page} de {pages}</span>
        {page < pages && <a href={linkFor(page + 1)}>Próxima página</a>}
      </nav>}
    </>}
    {!!(collection ? collection.issues.length : inventoryCounts.issues) && <p className="muted">Há subpastas cuja listagem ficou parcial.</p>}
  </>;
}
