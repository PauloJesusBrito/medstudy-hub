'use client';
import {useEffect,useState} from 'react';
import {parseResidencyHistory,residencyTrainingEvent,residencyTrainingKey,residencyTrainingStats,type ResidencyHistory,type ResidencyPrompt} from '@/lib/residency-training';
const percentage=(hits:number,answered:number)=>answered?Math.round(100*hits/answered):null;
export function ResidencyTrainingDashboard({questions}:{questions:Pick<ResidencyPrompt,'id'|'area'|'theme'>[]}){
 const [data,setData]=useState<ResidencyHistory|null>(null),[warning,setWarning]=useState('');
 useEffect(()=>{
  function load(){
   try{setData(parseResidencyHistory(localStorage.getItem(residencyTrainingKey)));}
   catch{setWarning('O navegador não permitiu carregar o progresso.');setData({attempts:[],doubts:[]});}
  }
  load();window.addEventListener('storage',load);window.addEventListener(residencyTrainingEvent,load);
  return ()=>{window.removeEventListener('storage',load);window.removeEventListener(residencyTrainingEvent,load);};
 },[]);
 if(!data)return <p role="status">Carregando seu treino de Residência…</p>;
 const {overall,distinct,areas,themes,days}=residencyTrainingStats(questions,data);
 const byMostErrors=areas.filter(([,a])=>a.answered>0&&a.errors>0).sort((a,b)=>b[1].errors-a[1].errors);
 return <section>
  {warning&&<p role="status">{warning}</p>}
  {!overall.answered&&<p>Ainda não há respostas corrigidas neste banco. <a href="/residencia/treino">Começar um bloco</a>.</p>}
  <ul className="area-grid">
   <li className="area-card"><strong>{distinct}/{questions.length}</strong><small>Questões distintas respondidas</small></li>
   <li className="area-card"><strong>{overall.hits}</strong><small>Acertos</small></li>
   <li className="area-card"><strong>{overall.errors}</strong><small>Erros</small></li>
   <li className="area-card"><strong>{overall.blank}</strong><small>Em branco nas entregas</small></li>
   <li className="area-card"><strong>{percentage(overall.hits,overall.answered)===null?'Sem dados':percentage(overall.hits,overall.answered)+'%'}</strong><small>Acerto entre as questões respondidas</small></li>
  </ul>
  <p><a className="button secondary" href="/residencia/treino?modo=erros">Revisar erros</a>{' '}<a className="button secondary" href="/residencia/treino?modo=duvidas">Revisar dúvidas</a></p>
  {areas.length>0&&<section className="area-section"><h2>Acertos e erros por área</h2>
   <p>{byMostErrors.length? 'Mais erros registrados em '+byMostErrors[0][0]+'. Compare o volume de tentativas antes de decidir o foco.':'Acertos são calculados sobre respostas marcadas; omissões aparecem à parte.'}</p>
   <ul className="area-grid">{areas.map(([name,a])=><li className="area-card" key={name}>
    <strong>{name}</strong><small>{a.hits} acertos · {a.errors} erros · {a.blank} em branco</small>
    {!!a.answered&&<><progress aria-label={`Acertos em ${name}`} value={a.hits} max={a.answered}/><small>{percentage(a.hits,a.answered)}% entre {a.answered} respostas</small></>}
   </li>)}</ul>
  </section>}
  {themes.length>0&&<section className="area-section"><h2>Temas para revisar</h2>
   <p>Ordenados por quantidade de erros. Acompanhe o total de tentativas de cada tema.</p>
   <ul className="area-grid">{themes.map(([theme,a])=><li key={theme} className="area-card"><strong>{theme}</strong>
    {!!a.answered&&<progress aria-label={`Acertos em ${theme}`} value={a.hits} max={a.answered}/>}
    <small>{a.hits} acertos · {a.errors} erros · {a.blank} em branco</small>
   </li>)}</ul>
  </section>}
  {days.length>0&&<section className="area-section"><h2>Evolução por dia com atividade</h2>
   <p>Até 14 dias com atividade, separados por data. Dia sem resposta não é tratado como 0%.</p>
   <ul className="area-grid">{days.map(([day,a])=><li key={day} className="area-card"><strong>{day.split('-').reverse().join('/')}</strong>
    {a.answered?<><progress aria-label={`Acertos em ${day}`} value={a.hits} max={a.answered}/><small>{a.hits}/{a.answered} acertos ({percentage(a.hits,a.answered)}%)</small></>:<small>Sem respostas marcadas</small>}
   </li>)}</ul>
  </section>}
 </section>;
}
