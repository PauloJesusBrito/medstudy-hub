'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useStudy } from '@/components/progress';
import { specialties } from '@/lib/residency';
import type { Grade, PracticeQuestion } from '@/lib/content';

function shuffle<T>(list: readonly T[]): T[] {
  const copy=[...list];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}

export function ResidencyMock({questions,balanced,perQuestion}: {questions:PracticeQuestion[];balanced:boolean;perQuestion:number}) {
  const [mounted,setMounted]=useState(false);
  useEffect(()=>{setMounted(true)},[]);
  const [count,setCount]=useState(10), [block,setBlock]=useState<PracticeQuestion[]>([]);
  const [position,go]=useState(0),[answers,choose]=useState<Record<string,number>>({});
  const [deadline,setDeadline]=useState(0),[remaining,setRemaining]=useState(0),[locked,setLocked]=useState(false);
  const [grades,setGrades]=useState<Record<string,Grade|null>|null>(null),[error,setError]=useState('');
  const busy=useRef(false),saved=useRef(false);
  const {record}=useStudy();
  const correct=Object.values(grades??{}).filter(g=>g?.correct).length;
  const submit=useCallback(async function finish(atExpiry=false) {
    if(busy.current||grades||!block.length)return;
    busy.current=true;setLocked(true);setError('');
    try {
      const results: Record<string,Grade|null>={};
      const duration=Math.max(0,Math.round((block.length*perQuestion*1000-(deadline-Date.now()))/1000));
      for(let i=0;i<block.length;i+=6)await Promise.all(block.slice(i,i+6).map(async q=>{
        const provided=answers[q.id]!==undefined;
        const response=await fetch('/api/respostas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:q.id,choice:provided?answers[q.id]:0})});
        if(!response.ok)throw new Error('A correção não foi concluída. Tente novamente; suas respostas continuam nesta tela.');
        const g:Grade=await response.json();
        results[q.id]=provided?g:{...g,correct:false};
      }));
      setGrades(results);
      if(!saved.current){saved.current=true;try{
        const answered=Object.keys(answers).length;
        for(const q of block)if(answers[q.id]!==undefined)record(q.id,answers[q.id],!!results[q.id]?.correct,Math.round(duration/Math.max(1,answered)),'residency-exam');
      }catch{setError('O espelho foi corrigido, mas o navegador não conseguiu salvar todo o desempenho.');}}
    }catch(e){setError(e instanceof Error?e.message:'Não foi possível corrigir agora.');}
    finally{busy.current=false;if(!atExpiry&&Date.now()<deadline)setLocked(false);}
  },[answers,block,deadline,grades,perQuestion,record]);
  const submitRef=useRef(submit);useEffect(()=>{submitRef.current=submit},[submit]);
  useEffect(()=>{
    if(!block.length||!deadline||grades) return;
    const t=window.setInterval(()=>{
      const left=Math.max(0,Math.ceil((deadline-Date.now())/1000)); setRemaining(left);
      if(!left){window.clearInterval(t);void submitRef.current(true);}
    },250);
    return ()=>window.clearInterval(t);
  },[block.length,deadline,grades]);
  function start(){
    const items=balanced?shuffle(specialties.flatMap(a=>shuffle(questions.filter(q=>q.area===a)).slice(0,count/5))):shuffle(questions).slice(0,count);
    setBlock(items);go(0);choose({});setGrades(null);setLocked(false);saved.current=false;
    const seconds=items.length*perQuestion;setRemaining(seconds);setDeadline(Date.now()+seconds*1000);
  }
  const q=block[position];
  if(!block.length)return <section className="practice-panel"><h2>Simulado cronometrado</h2>
    <p>Bloco autoral. O gabarito fica fechado até entregar ou acabar o tempo. Não é a nota oficial da seleção. Mantenha esta aba aberta.</p>
    <label className="single-filter">Tamanho do simulado<select value={count} onChange={e=>setCount(Number(e.target.value))}>{[10,20,50,100].filter(n=>n<=questions.length).map(n=><option key={n}>{n}</option>)}</select></label>
    <p>{Math.round(count*perQuestion/60)} minutos para o bloco.</p><button className="button" type="button" disabled={!mounted||questions.length<count} onClick={start}>Iniciar simulado</button>
  </section>;
  if(grades)return <section className="practice-panel">
    <h2>Resultado do simulado</h2><p><strong>{correct} de {block.length}</strong> corretas · {Object.keys(answers).length} respondidas · {block.length-Object.keys(answers).length} em branco</p>
    <a href="/residencia/desempenho">Ver painel de desempenho</a>
    {error&&<p role="alert">{error}</p>}
    {block.map((item,i)=>{const g=grades[item.id];return g&&<details key={item.id}><summary>Questão {i+1} · {answers[item.id]===undefined?'Em branco':g.correct?'Correta':'Incorreta'} · {item.area}</summary>
      <p>{item.stem}</p><p>Gabarito: {'ABCD'[g.answer]}{answers[item.id]!==undefined&&` · Sua resposta: ${'ABCD'[answers[item.id]]}`}</p>
      <ol type="A" className="option-review">{item.options.map((option,j)=><li key={j}><strong>{option}</strong><p>{g.editorial?.why[j] ?? (j===g.answer?g.explanation:'')}</p></li>)}</ol>
      {g.editorial&&<p><a href={g.editorial.url}>Fonte: {g.editorial.ref}</a></p>}<a href={'/biblioteca/'+item.chapter}>Rever teoria</a>
    </details>})}
    <button type="button" className="button secondary" onClick={()=>setBlock([])}>Montar outro simulado</button>
  </section>;
  return <section className="practice-panel">
    <h2>Questão {position+1} de {block.length}</h2>
    <p><strong>Tempo: </strong><span role="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span> · {Object.keys(answers).length} respondidas</p>
    <fieldset className="answers" disabled={locked}><legend className="question-stem">{q.stem}</legend>
      {q.options.map((o,i)=><label key={i}><input type="radio" name={q.id} checked={answers[q.id]===i} onChange={()=>choose({...answers,[q.id]:i})}/><span>{'ABCD'[i]}. {o}</span></label>)}
    </fieldset>
    <button type="button" disabled={locked||position===0} onClick={()=>go(position-1)} className="button secondary">Anterior</button>{' '}
    <button type="button" disabled={locked||position===block.length-1} onClick={()=>go(position+1)} className="button secondary">Próxima</button>{' '}
    <button type="button" disabled={locked&&!error} onClick={()=>void submit()} className="button">{error?'Tentar corrigir novamente':'Entregar simulado'}</button>
    {error&&<p role="alert">{error}</p>}
  </section>;
}
