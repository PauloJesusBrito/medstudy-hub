'use client';

import { useState } from 'react';
import type { MSHCore } from '@/generated/study-core';

export function GuidedCase({ item, index }: { item: MSHCore.ClinicalCase; index: number }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [result, setResult] = useState<number | null>(null);
  return <article className="case">
    <h3>{item.title}</h3>
    <p>{item.presentation}</p>
    <form onSubmit={event => { event.preventDefault(); setResult(choice); }}>
      <fieldset className="answers">
        <legend>{item.question}</legend>
        {item.options.map((option, id) => <label key={option}>
          <input type="radio" name={`case-${index}`} checked={choice === id} onChange={() => { setChoice(id); setResult(null); }} />
          <span>{option}</span>
        </label>)}
      </fieldset>
      <button className="button secondary" disabled={choice === null}>Analisar decisão</button>
    </form>
    {result !== null && <div className="feedback" role="status">
      <strong>{result === item.answer ? 'Decisão adequada' : `Resposta correta: ${'ABCD'[item.answer]}`}</strong>
      <p>{item.explanation}</p>
      {item.reference && <a href={item.reference.url} target="_blank" rel="noopener noreferrer">{item.reference.title}</a>}
    </div>}
  </article>;
}
