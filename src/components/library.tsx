'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { LibraryCard } from '@/lib/content';
import { useStudySnapshot } from '@/components/progress';

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function Library({ chapters }: { chapters: LibraryCard[] }) {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('');
  const snapshot = useStudySnapshot();
  const areas = [...new Set(chapters.map(chapter => chapter.area))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const items = chapters.map((chapter, index) => ({ chapter, index })).filter(({ chapter }) =>
    (!area || chapter.area === area) &&
    normalize([chapter.title, chapter.specialty, chapter.area, chapter.subtitle].join(' ')).includes(normalize(query.trim())));
  return <>
    <div className="filters">
      <label>Buscar capítulo ou especialidade<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Ex.: pneumologia, derrame pleural" /></label>
      <label>Grande área<select value={area} onChange={event => setArea(event.target.value)}><option value="">Todas</option>
        {areas.map(item => <option key={item}>{item}</option>)}</select></label>
    </div>
    <p role="status" className="result-count">{items.length} de {chapters.length} capítulos</p>
    {items.length ? <ul className="chapter-grid">{items.map(({ chapter, index }) =>
      <li key={chapter.id} className="chapter-card">
        <p className="eyebrow">{chapter.specialty}</p>
        <h2><Link href={`/biblioteca/${chapter.id}`}>{chapter.title}</Link></h2>
        <p>{chapter.subtitle}</p>
        <div className="chapter-meta"><span>{chapter.sections} seções · {chapter.questions} questões</span>{snapshot?.read[index] && <strong>✓ Estudado</strong>}</div>
      </li>)}</ul> : <p>Nenhum capítulo encontrado para esses filtros.</p>}
  </>;
}
