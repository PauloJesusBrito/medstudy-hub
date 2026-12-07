import { normalize } from '@/lib/areas';
import snapshot from '@/lib/acervo-reconciliacao.json';

const states = {
  'leitura': 'Com leitura registrada',
  'espelho': 'Espelho textual verificado',
  'excluido': 'Candidatos não utilizados',
  'sem-texto': 'Sem candidato textual',
  'sem-acesso': 'Sem texto utilizável',
} as const;
type State = keyof typeof states;
type Group = { collection: string; group: string; status: State; reading: number;
  chapters: { id: string; title: string }[]; note?: string };
type Params = Promise<{ situacao?: string | string[]; busca?: string | string[]; pagina?: string | string[] }>;
const all: readonly Group[] = snapshot.groups as Group[];
const perPage = 25;

export const metadata = { title: 'Cobertura do acervo' };
export default async function CoveragePage({ searchParams }: { searchParams: Params }) {
  const { situacao, busca, pagina } = await searchParams;
  const term = typeof busca === 'string' ? busca.trim().slice(0, 150) : '';
  const status = typeof situacao === 'string' && (Object.hasOwn(states, situacao) || situacao === 'sem-vinculo')
    ? situacao : '';
  const selected = all.filter(row =>
    (!status || (status === 'sem-vinculo' ? !!row.note && !row.chapters.length : row.status === status)) &&
    normalize([row.collection, row.group, ...row.chapters.map(x => x.title)].join(' ')).includes(normalize(term)));
  const totalPages = Math.max(1, Math.ceil(selected.length / perPage));
  const current = typeof pagina === 'string' && /^\d+$/.test(pagina)
    ? Math.min(totalPages, Math.max(1, Number(pagina))) : 1;
  const count = (s: State) => all.filter(row => row.status === s).length;
  const alternative = all.filter(row => row.status !== 'leitura' && row.status !== 'espelho' && row.chapters.length).length;
  const unidentified = all.filter(row => !!row.note && !row.chapters.length).length;
  const href = (p: number) => '/cientifica/acervo/cobertura?' + new URLSearchParams({
    ...(status ? { situacao: status } : {}), ...(term ? { busca: term } : {}), pagina: String(p),
  });
  const date = snapshot.date.split('-').reverse().join('/');
  return <>
    <a href="/cientifica/acervo" className="back-link">Acervo de referência</a>
    <h1>Cobertura do acervo</h1>
    <p className="lede">Veja o que teve leitura registrada, o que tem um capítulo independente e o que não pôde ser usado.</p>
    <p>Retrato de {date}: <strong>{all.length} grupos de estudo</strong>. O banco de provas não entra nesta contagem.</p>
    <section className="area-section" aria-label="Resumo da cobertura">
      <ul className="area-grid">
        <li className="area-card"><strong>{count('leitura')}</strong><br />Grupos com alguma leitura registrada</li>
        <li className="area-card"><strong>{count('espelho')}</strong><br />Espelho textual, sem nova leitura</li>
        <li className="area-card"><strong>{alternative}</strong><br />Grupos sem leitura com alternativa temática parcial</li>
        <li className="area-card"><strong>{unidentified}</strong><br />Grupos sem equivalente temático confirmado</li>
      </ul>
      <p className="muted">Dentro dos grupos sem leitura: {count('excluido')} com candidatos não utilizados por marcas de republicação, {count('sem-texto')} sem arquivos de texto e {count('sem-acesso')} sem texto utilizável nas fontes examinadas.</p>
      <p className="muted">Leitura parcial não significa ler todos os arquivos da pasta. Uma alternativa cobre um tema relacionado, sem substituir a fonte nem contar como leitura do Drive.</p>
    </section>
    <form action="/cientifica/acervo/cobertura" className="bank-filters">
      <label>Situação<select name="situacao" defaultValue={status}>
        <option value="">Todas</option>
        {Object.entries(states).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        <option value="sem-vinculo">Sem equivalente temático confirmado</option>
      </select></label>
      <label>Buscar grupo ou tema<input type="search" name="busca" maxLength={150} defaultValue={term} placeholder="Ex.: cardiopatias congênitas" /></label>
      <button type="submit" className="button secondary">Filtrar grupos</button>
    </form>
    <p role="status" className="result-count">{selected.length} {selected.length === 1 ? 'grupo encontrado' : 'grupos encontrados'}</p>
    {selected.length === 0 && <p>Nenhum grupo encontrou correspondência com os filtros.</p>}
    {!!selected.length && <ul className="file-list">
      {selected.slice((current - 1) * perPage, current * perPage).map(row => <li key={JSON.stringify([row.collection, row.group])}>
        <strong>{row.group === '(raiz da coleção)' ? 'Raiz da coleção' : row.group}</strong>
        <small>{row.collection} · {states[row.status]}</small>
        {row.reading > 0 && <span>{row.reading} {row.reading === 1 ? 'arquivo com leitura registrada' : 'arquivos com leitura registrada'}</span>}
        {row.note && <p>{row.note}</p>}
        {!!row.chapters.length && <details>
          <summary>{row.status === 'leitura' ? 'Capítulos com registro de leitura' : 'Capítulos temáticos parciais'}</summary>
          <ul>{row.chapters.map(x => <li key={x.id}><a href={'/biblioteca/' + x.id}>{x.title}</a></li>)}</ul>
        </details>}
      </li>)}
    </ul>}
    {totalPages > 1 && <nav className="pagination" aria-label="Páginas da cobertura">
      {current > 1 && <a href={href(current - 1)}>Página anterior</a>}
      <span>Página {current} de {totalPages}</span>
      {current < totalPages && <a href={href(current + 1)}>Próxima página</a>}
    </nav>}
  </>;
}
