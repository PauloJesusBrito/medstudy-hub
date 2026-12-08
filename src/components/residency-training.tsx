'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {
 lastResidencyChoices,parseResidencyHistory,residencyTrainingEvent,residencyTrainingKey,selectResidencyBlock,
 type ResidencyGrade,type ResidencyHistory,type ResidencyPrompt,type ResidencyTrainingMode,
} from '@/lib/residency-training';

type Mode=ResidencyTrainingMode;
const names:Record<Mode,string>={treino:'Treino comentado',simulado:'Simulado cronometrado',erros:'Revisar erros',duvidas:'Revisar dúvidas'};
const empty:ResidencyHistory={attempts:[],doubts:[]};
const letters='ABCD';
export function ResidencyTraining({questions,boards,initialBoard='',initialMode='treino'}:{questions:ResidencyPrompt[];boards:Record<string,string>;initialBoard?:string;initialMode?:Mode}) {
 const [history,setHistory]=useState<ResidencyHistory>(empty),[ready,setReady]=useState(false);
 const [mode,setMode]=useState(initialMode),[board,setBoard]=useState(initialBoard),[area,setArea]=useState(''),[year,setYear]=useState(''),[theme,setTheme]=useState(''),[count,setCount]=useState(5);
 const [block,setBlock]=useState<ResidencyPrompt[]>([]),[marks,setMarks]=useState<Record<string,number>>({}),[grades,setGrades]=useState<Record<string,ResidencyGrade>>({});
 const [position,setPosition]=useState(0),[deadline,setDeadline]=useState(0),[elapsed,setElapsed]=useState(0),[done,setDone]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[warning,setWarning]=useState('');
 const correctionInFlight=useRef(false),feedbackRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  try{setHistory(parseResidencyHistory(window.localStorage.getItem(residencyTrainingKey)));}
  catch{setWarning('O navegador não permite carregar o histórico. O treino ainda pode ser feito nesta sessão.');}
  setReady(true);
 },[]);
 function save(next:ResidencyHistory){
  setHistory(next);
  try{window.localStorage.setItem(residencyTrainingKey,JSON.stringify(next)); window.dispatchEvent(new Event(residencyTrainingEvent));}
  catch{setWarning('O navegador não conseguiu salvar o progresso. Você ainda pode revisar o resultado nesta sessão.');}
 }
 const years=useMemo(()=>[...new Set(questions.flatMap(q=>q.origins.filter(o=>!board||o.exam===board).map(o=>o.year)))].sort((a,b)=>b-a),[questions,board]);
 const matchesOrigin=(q:ResidencyPrompt)=>q.origins.some(o=>(!board||o.exam===board)&&(!year||String(o.year)===year));
 const subjects=useMemo(()=>[...new Set(questions.map(q=>q.area))].sort(),[questions]);
 const themes=[...new Set(questions.filter(q=>(!area||q.area===area)&&matchesOrigin(q)).map(q=>q.theme))].sort();
 const wrong=useMemo(()=>new Set([...lastResidencyChoices(history)].filter(([,a])=>a.correct===false).map(([id])=>id)),[history]);
 const pool=questions.filter(q=>matchesOrigin(q)&&(!area||q.area===area)&&(!theme||q.theme===theme)
   &&(mode!=='erros'||wrong.has(q.id))&&(mode!=='duvidas'||history.doubts.includes(q.id)));
 function start(){
  const next=selectResidencyBlock(pool,history,Math.min(count,pool.length));
  if(!next.length)return;
  setBlock(next);setMarks({});setGrades({});setPosition(0);setDone(false);setError('');
  const limit=mode==='simulado'?next.length*180:0;
  setElapsed(limit);setDeadline(limit?Date.now()+limit*1000:0);
 }
 const correct=useCallback(async (questionsToCorrect:ResidencyPrompt[],complete:boolean)=>{
  if(correctionInFlight.current||!questionsToCorrect.length)return;
  correctionInFlight.current=true;setBusy(true);setError('');
  try{
   const resp=await fetch('/api/residencia/treino',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
     ids:questionsToCorrect.map(q=>q.id),choices:questionsToCorrect.map(q=>marks[q.id]??null),
   })});
   if(!resp.ok)throw new Error('Não foi possível corrigir. Tente novamente: suas respostas continuam aqui.');
   const {grades:newGrades}:{grades:ResidencyGrade[]}=await resp.json();
   const at=new Date().toISOString();
   setGrades(old=>({...old,...Object.fromEntries(newGrades.map(g=>[g.id,g]))}));
   save({...history,attempts:[...history.attempts,...newGrades.map(({id,choice,correct})=>({id,choice,correct,at,mode}))].slice(-8000)});
   if(complete)setDone(true);
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível corrigir agora.');}
  finally{correctionInFlight.current=false;setBusy(false);}
 },[history,marks,mode]);
 const submitRef=useRef(correct);
 useEffect(()=>{submitRef.current=correct;},[correct]);
 useEffect(()=>{
  if(!deadline||done)return;
  const tick=()=>{
   const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));setElapsed(seconds);
   if(!seconds){window.clearInterval(timer);void submitRef.current(block,true);}
  };
  const timer=window.setInterval(tick,250);
  return ()=>window.clearInterval(timer);
 },[deadline,done,block]);
 const question=block[position];
 const result=question?grades[question.id]:null;
 useEffect(()=>{if(result&&!done)feedbackRef.current?.focus();},[result,done]);
 const scored=Object.values(grades);
 const score=scored.filter(x=>x.correct===true).length;
 const errors=scored.filter(x=>x.correct===false).length;
 const blank=scored.filter(x=>x.choice===null).length;
 const format=(v:number)=>`${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`;
 function verdict(index:number,g:ResidencyGrade){
  return index===g.answer?'correct':'incorrect';
 }
 function verdictLabel(index:number,g:ResidencyGrade){
  return <><span>{index===g.answer?'Correta':'Incorreta'}</span>{index===g.choice&&<span className="residency-your-answer">Sua resposta</span>}</>;
 }
 function renderExplanation(q:ResidencyPrompt,g:ResidencyGrade,live=false){
  return <div className="feedback residency-feedback" ref={live?feedbackRef:undefined} tabIndex={live?-1:undefined}>
   <h3>{g.correct===null?'Questão em branco':g.correct?'Resposta correta':'Resposta incorreta'}</h3>
   <p><strong>Gabarito: {letters[g.answer]}.</strong>{g.choice!==null&&` Sua resposta: ${letters[g.choice]}.`}</p>
   <h4>Análise das alternativas</h4>
   {!g.reviewedOn && <p className="muted">Este item ainda está com os comentários da versão inicial.</p>}
   <ol type="A" className="option-review residency-option-review" role="list" aria-label="Justificativas por alternativa">
    {q.options.map((option,i)=><li key={i} data-verdict={verdict(i,g)}>
     <strong>{letters[i]}. {option}</strong>
     <p className="option-verdict residency-verdict" data-verdict={verdict(i,g)}>{verdictLabel(i,g)}</p>
     <p>{g.explanations[i]}</p>
    </li>)}
   </ol>
   <p><strong>Evidência:</strong> <a href={g.evidence.url} target="_blank" rel="noopener noreferrer">{g.evidence.title} ({g.evidence.year})</a> · {g.evidence.section}.
   {g.reviewedOn&&` Comentários ampliados em ${g.reviewedOn.split('-').reverse().join('/')}.`}</p>
   <p><strong>Tema observado em:</strong> {q.origins.map((o,i)=>{
    const label=`${boards[o.exam]??o.exam}, ${o.year}, questão ${o.question}`;
    return <span key={label}>{i>0?'; ':''}{o.url?<a href={o.url} target="_blank" rel="noopener noreferrer">{label}</a>:label}</span>;
   })}. O enunciado deste treino é novo.</p>
  </div>;
 }
 return <section className="practice-panel">
  {warning&&<p role="status">{warning}</p>}
  {!block.length?<><h2>Monte seu bloco</h2>
   <div className="bank-filters">
    <label>Modo<select value={mode} onChange={e=>setMode(e.target.value as Mode)}>{Object.entries(names).map(([m,n])=><option key={m} value={m}>{n}</option>)}</select></label>
    <label>Seleção de origem do tema<select value={board} onChange={e=>{setBoard(e.target.value);setYear('');setTheme('');}}><option value="">Todas</option>{Object.entries(boards).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
    <label>Ano da prova de origem<select value={year} onChange={e=>{setYear(e.target.value);setTheme('');}}><option value="">Todos</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
    <label>Área<select value={area} onChange={e=>{setArea(e.target.value);setTheme('');}}><option value="">Todas</option>{subjects.map(a=><option key={a}>{a}</option>)}</select></label>
    <label>Tema<select value={theme} onChange={e=>setTheme(e.target.value)}><option value="">Todos</option>{themes.map(t=><option key={t}>{t}</option>)}</select></label>
    <label>Até quantas questões<select value={count} onChange={e=>setCount(Number(e.target.value))}>{[5,10,20,50].map(n=><option key={n}>{n}</option>)}</select></label>
   </div>
   <p>{pool.length} {pool.length===1?'questão elegível':'questões elegíveis'}. O sorteio prioriza inéditas para você, depois as menos recentes.</p>
   {!pool.length&&<p>{mode==='erros'||mode==='duvidas'?'Não há questões marcadas neste recorte.':'Ainda não há questões inéditas verificadas para estes filtros.'}</p>}
   <button className="button" type="button" disabled={!ready||!pool.length} onClick={start}>{mode==='simulado'?'Iniciar simulado':'Iniciar bloco'}</button></>
   :done?<><h2>Resultado do {mode==='simulado'?'simulado':'treino'}</h2>
    <p>{score} acertos · {errors} erros · {blank} em branco · {block.length} no bloco</p>
    <p><a href="/residencia/desempenho">Ver meu desempenho de Residência</a></p>
    {block.map((q,i)=>grades[q.id]&&<details key={q.id}><summary>Questão {i+1} · {grades[q.id].correct===null?'Em branco':grades[q.id].correct?'Correta':'Incorreta'} · {q.area}</summary>
      <p>{q.stem}</p>{renderExplanation(q,grades[q.id])}
    </details>)}
    <button className="button secondary" type="button" onClick={()=>{setBlock([]);setDeadline(0);}}>Montar outro bloco</button></>
   :<><h2>Questão {position+1} de {block.length} · {question.area}</h2>
    {mode==='simulado'&&<p><strong>Tempo: </strong><span role="timer">{format(elapsed)}</span> · {Object.keys(marks).length} respondidas</p>}
    <fieldset className="answers" disabled={busy||!!result||(mode==='simulado'&&elapsed===0)}>
     <legend className="question-stem">{question.stem}</legend>
     {question.options.map((opt,i)=><label key={i} data-verdict={result?verdict(i,result):undefined}>
      <input type="radio" name={question.id} checked={marks[question.id]===i} onChange={()=>setMarks({...marks,[question.id]:i})}/>
      <span><b>{letters[i]}.</b> {opt}{result&&<span className="answer-verdict residency-verdict">{verdictLabel(i,result)}</span>}</span>
     </label>)}
    </fieldset>
    <label><input type="checkbox" checked={history.doubts.includes(question.id)} onChange={e=>save({...history,doubts:e.target.checked?[...history.doubts,question.id]:history.doubts.filter(id=>id!==question.id)})} disabled={busy}/> Marcar para revisar como dúvida</label>
    <p>
     <button className="button secondary" type="button" disabled={busy||position===0} onClick={()=>setPosition(position-1)}>Anterior</button>{' '}
     {mode!=='simulado'&&!result&&<button className="button" type="button" disabled={busy||marks[question.id]===undefined} onClick={()=>void correct([question],false)}>Conferir resposta</button>}{' '}
     <button className="button secondary" type="button" disabled={busy||position===block.length-1} onClick={()=>setPosition(position+1)}>Próxima</button>{' '}
     <button className="button" type="button" disabled={busy} onClick={()=>{const pending=block.filter(q=>!grades[q.id]); if(pending.length)void correct(pending,true);else setDone(true);}}>{mode==='simulado'?'Entregar simulado':'Concluir bloco'}</button>
    </p>
    {result&&renderExplanation(question,result,true)}
    {error&&<p role="alert">{error}</p>}
   </>}
 </section>;
}
