import Link from 'next/link';
import { topics } from '@/lib/content';
import { notFound } from 'next/navigation';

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

export default async function Science({ searchParams }: { searchParams: Promise<{ tema?: string | string[] }> }) {
  const { tema } = await searchParams;
  const records = tema ? topics.filter(topic => topic.id === tema) : topics;
  if (!records.length) notFound();
  const statuses = new Map([
    ['independent-review-pending', 'Revisão clínica independente pendente'],
    ['independently-reviewed', 'Revisão clínica independente registrada'],
    ['draft', 'Rascunho'],
  ]);
  return <>
    <p className="eyebrow">Fontes e revisão editorial</p><h1>Central científica</h1>
    <p className="lede">Consulte as referências, os trechos do acervo avaliados e o estado editorial dos capítulos.</p>
    <Link className="button secondary" href="/cientifica/acervo">Consultar acervo do Drive</Link>
    {tema && <Link className="back-link" href="/cientifica">← Ver todos os capítulos</Link>}
    <div className="science-list">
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
          <Link href={`/biblioteca/${topic.id}`}>Abrir capítulo →</Link>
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
