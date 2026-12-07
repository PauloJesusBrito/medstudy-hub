'use client';
import { useState } from 'react';
import {useStudy,useStudySnapshot} from '@/components/progress';
import {specialties} from '@/lib/residency';
import type {PracticeQuestion} from '@/lib/content';

type Question = Pick<PracticeQuestion,'id'|'area'|'topic'|'chapter'>;
export function ResidencyPerformance({questions}:{questions:Question[]}) {
  const [scope,setScope]=useState('all');
  const [view,setView]=useState('all');
  const snapshot=useStudySnapshot(),study=useStudy();
  if(!snapshot)return <p role="status">Carregando seu histórico…</p>;
  if(!snapshot.available)return <p>Histórico indisponível neste navegador.</p>;
  const byKey=new Map(questions.map(q=>[study.questionKey(q.id),q]));
  const first=new Map<string,boolean>(),last=new Map<string,boolean>();
  for(const a of snapshot.attempts){if(scope==='residency-exam'&&a.mode!=='residency-exam')continue;if(byKey.has(a.key)){if(!first.has(a.key))first.set(a.key,a.correct);last.set(a.key,a.correct);}}
  const rows=specialties.map(a=>{
    const ids=Array.from(first.keys()).filter(k=>byKey.get(k)?.area===a);
    const right=ids.filter(k=>first.get(k)).length;
    return {area:a,total:ids.length,right,improved:ids.filter(k=>!first.get(k)&&last.get(k)).length,rate:ids.length?Math.round(100*right/ids.length):null};
  });
  const prioritize=rows.filter(r=>r.total>=5).sort((a,b)=>a.rate!-b.rate! || b.total-a.total).slice(0,2);
  const answerRows=Array.from(last.entries()).reverse().filter(([,ok])=>view==='all'||(view==='right')===ok);
  return <section>
    <label className="single-filter">Histórico<select value={scope} onChange={e=>setScope(e.target.value)}><option value="all">Treino e simulados</option><option value="residency-exam">Somente simulados web</option></select></label>
    <p>Contamos questões distintas. As barras representam a primeira tentativa do recorte; refazer a mesma questão não melhora esse indicador. Os dados ficam neste navegador.</p>
    <h2>Acertos iniciais por área</h2><ul className="area-grid">
      {rows.map(r=><li className="area-card" key={r.area}><strong>{r.area}</strong>
        {r.rate===null?<span>Sem tentativas registradas</span>:<><progress value={r.rate} max={100} aria-label={r.area+': acertos iniciais'} /> <span>{r.rate}% ({r.right}/{r.total}) · {r.improved} recuperadas</span></>}
      </li>)}
    </ul>
    <h2>Onde concentrar o próximo treino</h2>
    {prioritize.length?<ul>{prioritize.map(r=><li key={r.area}>{r.area}: {r.rate}% de acerto inicial em {r.total} questões</li>)}</ul>:<p>Responda pelo menos 5 questões diferentes numa área para ela entrar na recomendação.</p>}
    <h2>Certas e erradas na última resposta</h2>
    <label className="single-filter">Mostrar<select value={view} onChange={e=>setView(e.target.value)}><option value="all">Todas</option><option value="right">Certas</option><option value="wrong">Erradas</option></select></label>
    <p role="status">{answerRows.length} questões no recorte</p><ul className="file-list">{answerRows.slice(0,50).map(([k,ok])=>{const q=byKey.get(k)!;return <li key={k}><strong>{ok?'Correta':'Incorreta'} · {q.topic}</strong><small>{q.area}</small><a href={'/biblioteca/'+q.chapter}>Rever teoria</a> · <a href="/pratica?retomar=revisar">Abrir revisão</a></li>})}</ul>
    {answerRows.length>50&&<p>Exibindo as 50 primeiras deste recorte.</p>}
  </section>;
}
