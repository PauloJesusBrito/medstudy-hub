'use client';

import { useEffect, useState } from 'react';
import { gradeOfficialSheet, type OfficialMark, type OfficialLetter } from '@/lib/official-sheet';

type Exam = {id:string; title:string; paper:string; answerSource:string; alternatives:4|5; questions:number; minutes:number; officialTime:boolean; rectification?:string|null; paperFile?:string|null; answerSourceLabel?:string; rectificationLabel?:string; paperMirror?:string|null; note?:string|null};
type Result=ReturnType<typeof gradeOfficialSheet>;
type Stored={marks:OfficialMark[]; starts:number; submitted?:Result;};
const letters=['A','B','C','D','E'] as const;
const ten=10;
export function OfficialSheetView({exam}:{exam:Exam}) {
  const key='msh_official_sheet:'+exam.id;
  const [saved,setSaved]=useState<Stored|null>(null);
  const [ready,setReady]=useState(false);
  const [page,setPage]=useState(0);
  const [remaining,setRemaining]=useState(0);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [filter,setFilter]=useState('');
  const [confirm,setConfirm]=useState(false);
  const [resetConfirm,setResetConfirm]=useState(false);
  const allowed=letters.slice(0,exam.alternatives);
  useEffect(()=>{
    try {
      const value:Stored=JSON.parse(localStorage.getItem(key)??'null');
      if(value && value.marks?.length===exam.questions && Number.isFinite(value.starts) &&
        value.marks.every(m=>m===null||allowed.includes(m)))setSaved(value);
    }catch{/* Empty state works when storage is unavailable. */}
    setReady(true);
  },[key,exam.questions,exam.alternatives]);
  useEffect(()=>{
    if(!saved?.starts||saved.submitted)return;
    const update=()=>setRemaining(Math.max(0,Math.ceil((saved.starts+exam.minutes*60000-Date.now())/1000)));
    update();let t=window.setInterval(update,1000);return()=>window.clearInterval(t);
  },[saved?.starts,saved?.submitted,exam.minutes]);
  function persist(next:Stored){
    setSaved(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{setError('A folha está aberta, mas o navegador não conseguiu salvá-la para retomar.');}
  }
  function mark(index:number, value:OfficialMark){
    if(!saved||saved.submitted||busy||Date.now()>=saved.starts+expoMinutes())return;
    const marks=[...saved.marks];marks[index]=value;persist({...saved,marks});
  }
  const expoMinutes=()=>exam.minutes*60000;
  const officialAnswer=(value:Result['rows'][number]['answer']) => value===null ? 'anulada' :
    typeof value==='string' ? value : value.join(' ou ');
  async function submit(){
    if(!saved||saved.submitted||busy)return;setBusy(true);setConfirm(false);setError('');
    try{
      const r=await fetch('/api/residencia/oficial',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:exam.id,marks:saved.marks})});
      if(!r.ok)throw Error('A correção falhou. Suas marcações continuam na folha.');
      const submitted:Result=await r.json();
      persist({...saved,submitted});
    }catch(e){setError(e instanceof Error?e.message:'A correção falhou.');}finally{setBusy(false);}
  }
  return <section className="practice-panel">
    <h2>Folha de respostas: {exam.title}</h2>
    <p>Abra o caderno oficial em outra aba. Aqui você marca as letras e vê a correção ao entregar. {exam.officialTime ? "O cronômetro segue o tempo total indicado na capa da prova." : "O cronômetro de estudo não representa necessariamente o tempo do edital."} Esta folha não reproduz enunciados e não calcula a nota oficial do processo seletivo.</p>
    <a href={exam.paper} target="_blank" rel="noreferrer">{exam.paperFile ? 'Baixar ZIP oficial da banca' : 'Abrir caderno oficial'}</a>
    {exam.note&&<p>{exam.note}</p>}
    {exam.paperMirror&&<p><a href={exam.paperMirror} target="_blank" rel="noreferrer">Abrir cópia do caderno se o portal do Inep estiver indisponível</a></p>}
    {exam.paperFile && <p>No ZIP, abra <code>{exam.paperFile}</code>.</p>}
    {error && <p role="alert">{error}</p>}
    {saved && (resetConfirm ? <p><button className="button secondary" disabled={busy} onClick={()=>{
      try{localStorage.removeItem(key);}catch{/* State still resets. */}
      setSaved(null);setPage(0);setFilter('');setResetConfirm(false);setConfirm(false);setError('');
    }}>Apagar tentativa e reiniciar</button>{' '}<button className="button secondary" onClick={()=>setResetConfirm(false)}>Manter tentativa</button></p> :
    <p><button className="button secondary" disabled={busy} onClick={()=>setResetConfirm(true)}>Reiniciar folha</button></p>)}
    {!saved ? <p><button className="button" disabled={!ready} onClick={()=>{setRemaining(exam.minutes*60);persist({marks:Array(exam.questions).fill(null),starts:Date.now()});}}>Iniciar folha</button></p> :
      saved.submitted ? <>
        <h3>Resultado da folha</h3>
        <p>{saved.submitted.hits} corretas · {saved.submitted.wrong} erradas · {saved.submitted.blank} em branco · {saved.submitted.annulled} anuladas{saved.submitted.excluded ? ` · ${saved.submitted.excluded} desconsideradas pelo Inep` : ''}</p>
        <p>{saved.submitted.rate === null ? 'Sem percentual calculável.' : `${saved.submitted.rate}% de acerto nas ${saved.submitted.valid} questões válidas.`}</p>
        <p><a href={exam.answerSource} target="_blank" rel="noreferrer">{exam.answerSourceLabel ?? 'Gabarito definitivo oficial'}</a>{exam.rectification && <> · <a href={exam.rectification} target="_blank" rel="noreferrer">{exam.rectificationLabel ?? 'Retificação posterior aplicada à correção'}</a></>}</p>
        <label>Filtrar resultado <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">Todos</option><option value="correta">Corretas</option><option value="errada">Erradas</option><option value="em-branco">Em branco</option><option value="anulada">Anuladas</option>{!!saved.submitted.excluded&&<option value="desconsiderada">Desconsideradas pelo Inep</option>}</select></label>
        <ul className="file-list">{saved.submitted.rows.filter(row=>!filter||row.verdict===filter).map(row=><li key={row.number}>
          <strong>{row.number}. {row.verdict.replaceAll('-',' ')}</strong><span>Sua resposta: {row.selected ?? '—'} · Gabarito: {row.verdict==='desconsiderada'?(row.answer===null?'não publicado':officialAnswer(row.answer)):officialAnswer(row.answer)}</span>
        </li>)}</ul>
      </> : <>
        <p>Tempo restante: <span role="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</span> · {saved.marks.filter(Boolean).length}/{exam.questions} marcadas</p>
        {remaining===0&&<p>O tempo terminou. Entregue para corrigir o que ficou registrado.</p>}
        {saved.marks.slice(page*ten,(page+1)*ten).map((value,i)=><label key={page*ten+i} className="single-filter">
          Questão {page*ten+i+1}<select aria-label={`Questão ${page*ten+i+1}`} value={value??''} disabled={!remaining||busy} onChange={e=>mark(page*ten+i,e.target.value?e.target.value as OfficialLetter:null)}>
            <option value="">Em branco</option>{allowed.map(letter=><option key={letter}>{letter}</option>)}
          </select>
        </label>)}
        <nav aria-label="Páginas da folha" className="pagination">
          <button className="button secondary" disabled={!page} onClick={()=>setPage(p=>p-1)}>Anterior</button>
          <span>Página {page+1} de {Math.ceil(exam.questions/ten)}</span>
          <button className="button secondary" disabled={(page+1)*ten>=exam.questions} onClick={()=>setPage(p=>p+1)}>Próxima</button>
        </nav>
        {confirm ? <p><button className="button" disabled={busy} onClick={()=>void submit()}>Confirmar entrega</button>{' '}<button className="button secondary" onClick={()=>setConfirm(false)}>Voltar à folha</button></p> :
          <p><button className="button" disabled={busy} onClick={()=>setConfirm(true)}>{busy?'Corrigindo…':'Entregar folha'}</button></p>}
      </>}
  </section>;
}
