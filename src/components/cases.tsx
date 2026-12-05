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
        {item.options.map((option, id) => <label key={option} data-verdict={result !== null ? id === item.answer ? 'correct' : id === result ? 'incorrect' : undefined : undefined}>
          <input type="radio" name={`case-${index}`} checked={choice === id} onChange={() => { setChoice(id); setResult(null); }} />
          <span>{option}{result !== null && (id === item.answer || id === result) && <span className="answer-verdict">{id === item.answer ? 'Correta' : 'Incorreta'}{id === result && ' · sua resposta'}</span>}</span>
        </label>)}
      </fieldset>
      <button className="button secondary" disabled={choice === null}>Analisar decisão</button>
    </form>
    {result !== null && <div className="feedback" role="status" data-verdict={result === item.answer ? 'correct' : 'incorrect'}>
      <strong>{result === item.answer ? 'Decisão adequada' : 'Decisão incorreta'}</strong>
      {result !== item.answer && <p>Gabarito: <strong>{'ABCD'[item.answer]}</strong></p>}
      <p>{item.explanation}</p>
      {item.reference && <a href={item.reference.url} target="_blank" rel="noopener noreferrer">{item.reference.title}</a>}
    </div>}
  </article>;
}
