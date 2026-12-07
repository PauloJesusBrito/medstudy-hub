'use client';

import { useEffect, useState } from 'react';
import { officialResultFromStorage, summarizeOfficialScores, type PaperSummary, type CompletedPaper } from '@/lib/official-dashboard';

export function OfficialDashboard({papers}:{papers:PaperSummary[]}) {
 const [results,setResults]=useState<CompletedPaper[]|null>(null);
 const [bank,setBank]=useState('');
 const [unavailable,setUnavailable]=useState(false);
 useEffect(()=>{
   try{
    setResults(papers.flatMap(paper=>{
     const r=officialResultFromStorage(localStorage.getItem('msh_official_sheet:'+paper.id),paper);
     return r?[r]:[];
    }));
   }catch{setUnavailable(true);setResults([]);}
 },[papers]);
 if(!results)return <p role="status">Carregando as folhas deste navegador…</p>;
 if(unavailable)return <p role="alert">O navegador não permitiu acessar as tentativas salvas.</p>;
 if(!results.length)return <p>Nenhuma folha oficial entregue neste navegador. <a href="/residencia/oficial">Escolher um caderno oficial</a>.</p>;
 const filtered=results.filter(r=>!bank||bank===r.exam);
 const stats=summarizeOfficialScores(filtered);
 return <section className="area-section">
  <label htmlFor="oficial-filtro-banca">Banca ou seleção</label>
  <select id="oficial-filtro-banca" value={bank} onChange={e=>setBank(e.target.value)}>
    <option value="">Todas com resultados</option>
    {[...new Set(results.map(r=>r.exam))].map(exam=><option key={exam} value={exam}>{({amrigs:'AMB/AMRIGS',amp:'AMP',fmusp:'FMUSP/FUVEST',enare:'ENARE',uepa:'UEPA/PSU Pará','uepa-supl':'UEPA suplementar','sus-pe':'SUS Pernambuco','sus-sp':'SUS-SP','ses-go':'SES-GO (UFG)','psu-go':'PSU Goiás (AGRM)','ses-df':'SES-DF','resmed-ce':'PSU-RESMED/CE',hmtj:'HMTJ — Juiz de Fora',hcpa:'HCPA — Porto Alegre',unicamp:'Unicamp / FCM',hcfmrp:'USP Ribeirão Preto'} as Record<string,string>)[exam]??exam}</option>)}
  </select>
  <p>{filtered.length} folhas concluídas · {stats.hits} acertos · {stats.wrong} erros · {stats.blank} em branco · {stats.annulled} anuladas{stats.excluded ? ` · ${stats.excluded} desconsideradas` : ''}</p>
  <p>O percentual é de estudo e usa apenas as questões válidas. Dificuldade, formato e nota de classificação variam entre bancas. Cada caderno mostra somente a tentativa salva neste navegador.</p>
  {stats.rate!==null && <p><strong>{stats.rate}% de acerto no recorte</strong><br/><progress max="100" value={stats.rate} aria-label="Percentual agregado de acertos nas questões válidas"/></p>}
  <ul className="area-grid">{filtered.map(paper=><li key={paper.id} className="area-card">
    <a href={'/residencia/oficial?banca='+paper.exam+'&prova='+paper.id+'#folha'}>{paper.title}</a>
    <small>{paper.hits}/{paper.valid} acertos · {paper.wrong} erros · {paper.blank} em branco</small>
    {paper.rate!==null && <progress max="100" value={paper.rate} aria-label={'Acertos: '+paper.title} />}
  </li>)}</ul>
 </section>;
}
