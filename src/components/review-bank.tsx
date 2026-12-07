'use client';
import { useState } from 'react';
import { Practice } from '@/components/practice';
import { useStudy, useStudySnapshot } from '@/components/progress';
import type { PracticeQuestion } from '@/lib/content';

export function ReviewBank({ questions }: {questions: PracticeQuestion[]}) {
  const [mode,setMode]=useState('todas');
  const snapshot=useStudySnapshot(),study=useStudy();
  if (!snapshot) return <p role="status">Carregando seu histórico…</p>;
  if (!snapshot.available) return <p>O histórico está indisponível neste navegador. Você ainda pode usar o treino comentado.</p>;
  const candidates=questions.map(q=>({q,key:study.questionKey(q.id) ?? ''}));
  const mistakes=(key:string)=>snapshot.answers[key]?.correct===false;
  const marked=(key:string)=>!!snapshot.doubts[key]||!!snapshot.guesses[key];
  const ids=new Set(candidates.map(x=>x.key));
  const first=new Map<string,boolean>();
  for(const a of snapshot.attempts) if(ids.has(a.key)&&!first.has(a.key)) first.set(a.key,a.correct);
  const recovered=Array.from(first).filter(([id,correct])=>!correct && snapshot.answers[id]?.correct===true).length;
  const list=candidates.filter(({key})=>mode==='erros'?mistakes(key):mode==='duvidas'?marked(key):mistakes(key)||marked(key)).map(x=>x.q);
  return <section className="area-section">
    <h2>Revisar erros e dúvidas</h2>
    <p>{first.size ? `${Array.from(first.values()).filter(Boolean).length} de ${first.size} corretas na primeira tentativa registrada · ${recovered} questões recuperadas` : 'Seu desempenho aparece após as primeiras tentativas registradas.'}</p>
    <div className="single-filter"><label htmlFor="recorte-de-revisao">Filtrar revisão</label><select id="recorte-de-revisao" value={mode} onChange={event=>setMode(event.target.value)}><option value="todas">Erros e marcações</option><option value="erros">Erros na última tentativa</option><option value="duvidas">Dúvidas e acertos no chute</option></select></div>
    {list.length?<Practice key={mode} questions={list} allowSize />:<p>Nenhuma questão nesta fila. Erre uma questão ou marque uma para rever durante o treino.</p>}
  </section>;
}
