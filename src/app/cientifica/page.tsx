import reviewBaseline from '@/lib/review-baseline.json';
import { topics } from '@/lib/content';
import { notFound } from 'next/navigation';
import { normalize, studyAreas } from '@/lib/areas';
import { MSHCore } from '@/generated/study-core';

export const metadata = { title: 'Central científica' };

type Source = { title: string; url: string; scope?: string; status?: string };
function sources(value: unknown): Source[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Source => item && typeof item.title === 'string' &&
    typeof item.url === 'string' && /^https:\/\//.test(item.url));
}

function date(value: unknown) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.split('-').reverse().join('/') : null;
}

const statuses = new Map([
  ['independent-review-pending', 'Revisão clínica independente pendente'],
  ['independently-reviewed', 'Revisão clínica independente registrada'],
  ['draft', 'Rascunho'],
]);

type Query = Partial<Record<'tema' | 'area' | 'consulta' | 'revisao' | 'busca', string | string[]>>;

export default async function Science({ searchParams }: { searchParams: Promise<Query> }) {
  const { tema, area, consulta, revisao, busca } = await searchParams;
  if (Array.isArray(tema) || Array.isArray(area) || Array.isArray(consulta) || Array.isArray(revisao) || Array.isArray(busca)) notFound();
  const areaName = studyAreas.find(entry => entry.id === area)?.name;
  if ((tema && !topics.some(topic => topic.id === tema)) || (area && !areaName)) notFound();

  const query = normalize(busca?.trim() ?? '');
  const records = topics.filter(topic =>
    (!tema || topic.id === tema) &&
    (!areaName || topic.area === areaName) &&
    (!revisao || topic.provenance.reviewStatus === revisao) &&
    (!consulta || (topic.provenance.acervoConsultado === true ? 'sim' : 'nao') === consulta) &&
    normalize([topic.title, topic.specialty].join(' ')).includes(query));
  const totals = MSHCore.editorialCounts(topics);
  return <>
    <p className="eyebrow">Fontes e revisão editorial</p><h1>Central científica</h1>
    <p className="lede">Consulte as referências, os trechos do acervo avaliados e o estado editorial dos capítulos.</p>
    <a className="button secondary" href="/cientifica/acervo">Consultar acervo do Drive</a>
    {tema && <a className="back-link" href="/cientifica">← Ver todos os capítulos</a>}
    {!tema && <>
      <section className="area-section" aria-labelledby="editorial-title">
        <h2 id="editorial-title">Acompanhamento editorial</h2>
        <p><strong>Revisão clínica informada pelo responsável em {date(reviewBaseline.date)}:</strong> edição de {reviewBaseline.chapterCount} capítulos (<code>{reviewBaseline.commit.slice(0, 12)}</code>). Esse relato não comprova revisão independente de cada capítulo e não abrange conteúdos ou alterações posteriores.</p>
        <dl className="catalog-summary">
          <div><dt>Capítulos publicados</dt><dd>{totals.total}</dd></div>
          <div><dt>Com consulta ao Drive registrada</dt><dd>{totals.consulted}</dd></div>
          <div><dt>Revisão clínica independente pendente</dt><dd>{totals.pending}</dd></div>
        </dl>
        <p className="editorial-explainer muted">A consulta registrada pode cobrir trechos específicos. A revisão clínica independente tem um status próprio.</p>
        <details className="disclosure editorial-area">
          <summary>Ver acompanhamento por área</summary>
          <div className="table-scroll" role="region" tabIndex={0} aria-label="Acompanhamento editorial por área">
            <table>
              <thead><tr><th scope="col">Área</th><th scope="col">Capítulos</th><th scope="col">Drive registrado</th><th scope="col">Sem registro</th><th scope="col">Revisão pendente</th><th scope="col">Revisão registrada</th></tr></thead>
              <tbody>{studyAreas.map(entry => {
                const counts = MSHCore.editorialCounts(topics.filter(topic => topic.area === entry.name));
                return <tr key={entry.id}>
                  <th scope="row"><a href={`/cientifica?area=${entry.id}#capitulos-editoriais`}>{entry.name}</a></th>
                  <td>{counts.total}</td>
                  <td>{counts.consulted}</td>
                  <td>{counts.withoutConsultation > 0 ? <a href={`/cientifica?area=${entry.id}&consulta=nao#capitulos-editoriais`} aria-label={`${counts.withoutConsultation} capítulos sem registro em ${entry.name}`}>{counts.withoutConsultation}</a> : 0}</td>
                  <td>{counts.pending}</td>
                  <td>{counts.reviewed}</td>
                </tr>;
              })}</tbody>
            </table>
          </div>
        </details>
      </section>
      <form action="/cientifica" className="bank-filters" aria-label="Filtrar capítulos na Central científica">
        <label>Capítulo ou especialidade<input type="search" name="busca" defaultValue={busca ?? ''} /></label>
        <label>Área<select name="area" defaultValue={area ?? ''}><option value="">Todas</option>{studyAreas.map(entry => <option value={entry.id} key={entry.id}>{entry.name}</option>)}</select></label>
        <label>Consulta ao Drive<select name="consulta" defaultValue={consulta ?? ''}><option value="">Todos</option><option value="sim">Registrada</option><option value="nao">Sem registro</option></select></label>
        <label>Estado editorial<select name="revisao" defaultValue={revisao ?? ''}><option value="">Todos</option>{[...statuses].map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
        <button className="button secondary" type="submit">Filtrar</button>
        {(busca || area || consulta || revisao) && <a href="/cientifica">Limpar filtros</a>}
      </form>
    </>}
    <div className="science-list" id="capitulos-editoriais">
      {!tema && <p className="result-count" role="status">{records.length} de {topics.length} capítulos</p>}
      {records.length === 0 && <p>Nenhum capítulo encontrado para os filtros selecionados.</p>}
      {records.map(topic => {
        const provenance = topic.provenance;
        const coverage = sources(provenance.sourceCoverage);
        const reviewed = sources(provenance.externalReview);
        const reviewDate = date(provenance.reviewDate);
        const label = statuses.get(String(provenance.reviewStatus)) ?? 'Estado editorial não informado';
        return <details className="disclosure" open={tema ? true : undefined} key={topic.id}>
          <summary><strong>{topic.title}</strong><span>{topic.specialty} · {label}</span></summary>
          {typeof provenance.origin === 'string' && <p>{provenance.origin}</p>}
          <p className="muted">{reviewDate ? `Data editorial registrada: ${reviewDate}` : 'Data editorial não informada'} · {provenance.acervoConsultado ? 'Consulta ao acervo registrada' : 'Sem registro de consulta ao acervo'}</p>
          {coverage.length > 0 && <SourceList title="Trechos consultados do acervo" items={coverage} />}
          {reviewed.length > 0 && <SourceList title="Fontes de confronto editorial" items={reviewed} />}
          <SourceList title="Referências do capítulo" items={topic.references} />
          <a href={`/biblioteca/${topic.id}`}>Abrir capítulo →</a>
        </details>;
      })}
    </div>
  </>;
}

function SourceList({ title, items }: { title: string; items: Source[] }) {
  return <><h2>{title}</h2><ul className="reference-list">{items.map(item => <li key={item.title + item.url}>
    <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a>
    {item.scope && <><br /><span className="muted">{item.scope}</span></>}
  </li>)}</ul></>;
}
