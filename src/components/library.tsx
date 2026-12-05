'use client';

import { useState } from 'react';
import type { LibraryCard } from '@/lib/content';
import { normalize } from '@/lib/areas';
import { useStudySnapshot } from '@/components/progress';

export function ChapterCards({ chapters, headingLevel = 2 }: { chapters: LibraryCard[]; headingLevel?: 2 | 3 }) {
  const snapshot = useStudySnapshot();
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  return <ul className="chapter-grid">{chapters.map(chapter =>
    <li key={chapter.id} className="chapter-card">
      <p className="eyebrow">{chapter.area} · {chapter.specialty}</p>
      <Heading><a href={`/biblioteca/${chapter.id}`}>{chapter.title}</a></Heading>
      <p>{chapter.subtitle}</p>
      <div className="chapter-meta">
        <span>{chapter.sections} seções</span>
        {snapshot?.read[chapter.index] && <strong>✓ Estudado</strong>}
      </div>
    </li>
  )}</ul>;
}

export function LibrarySearch({ chapters }: { chapters: LibraryCard[] }) {
  const [query, setQuery] = useState('');
  const term = normalize(query.trim());
  const results = term ? chapters.filter(chapter =>
    normalize([chapter.title, chapter.specialty, chapter.area, chapter.subtitle].join(' ')).includes(term)) : [];
  return <section className="library-search" aria-label="Busca em todas as áreas">
    <label className="single-filter">Buscar na biblioteca
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Ex.: derrame pleural" />
    </label>
    {term && <>
      <p className="result-count" role="status">{results.length} de {chapters.length} capítulos</p>
      {results.length ? <ChapterCards chapters={results} /> : <p>Nenhum capítulo encontrado.</p>}
    </>}
  </section>;
}
