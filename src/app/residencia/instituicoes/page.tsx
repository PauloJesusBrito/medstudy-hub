import {enareInstitutionAnnex,findEnareInstitutions} from '@/lib/enare-institutions';
import {regions} from '@/lib/residency';
export const metadata={title:'Instituições do ENARE · acesso direto'};
type Terms=Promise<{uf?:string|string[];busca?:string|string[]}>;
export default async function Institutions({searchParams}:{searchParams:Terms}){
 const {uf,busca}=await searchParams;
 const state=typeof uf==='string'&&regions.some(([id])=>id===uf)?uf:'';
 const term=typeof busca==='string'?busca.trim().slice(0,150):'';
 const results=findEnareInstitutions(state,term);
 const groups=new Map<string,typeof results>();
 for(const row of results){ const items=groups.get(row.uf)??[]; items.push(row); groups.set(row.uf,items); }
 const meta=enareInstitutionAnnex;
 return <>
  <p><a href="/residencia">Voltar à Residência Médica</a></p>
  <h1>Instituições do ENARE · acesso direto</h1>
  <p className="lede">{meta.count} instituições de {meta.states} UFs no Anexo I da edição {meta.edition}, atualizado em {meta.updated.split('-').reverse().join('/')}. Use a lista para encontrar instituições que participam do mesmo processo, não para contar provas diferentes.</p>
  <p><a href={meta.source} target="_blank" rel="noreferrer">Conferir o Anexo I oficial</a> · <a href="/residencia?selecao=enare">Consultar as edições e os cadernos do ENARE</a></p>
  <form action="/residencia/instituicoes" className="bank-filters">
   <label>Estado<select name="uf" defaultValue={state}><option value="">Todos</option>{regions.map(([id,name])=><option key={id} value={id}>{name} ({id})</option>)}</select></label>
   <label>Instituição ou cidade<input type="search" name="busca" defaultValue={term} placeholder="Ex.: Araguaína ou UFT" maxLength={150}/></label>
   <button className="button secondary">Filtrar instituições</button>
  </form>
  <p className="result-count" role="status">{results.length} {results.length===1?'instituição encontrada':'instituições encontradas'}</p>
  {!results.length&&<p>Nenhuma instituição neste recorte do Anexo I. Isso não significa que o estado não tenha outros processos de Residência.</p>}
  {[...groups].map(([id,rows])=><section key={id} className="area-section"><h2>{regions.find(([value])=>id===value)?.[1]??id}</h2>
   <ul className="file-list">{rows.map(i=><li key={i.city+i.institution}><strong>{i.institution}</strong><small>{i.city} · {i.uf}</small></li>)}</ul>
  </section>)}
 </>;
}
