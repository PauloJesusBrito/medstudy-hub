export type ResidencyOrigin={exam:string;year:number;question:number;url?:string};
export type ResidencyEvidence={title:string;url:string;year:number;section:string};
export type ResidencyPrompt={id:string;area:string;theme:string;stem:string;options:string[];origins:ResidencyOrigin[]};
export type ResidencyTrainingMode='treino'|'simulado'|'erros'|'duvidas';
export type ResidencyGrade={id:string;choice:number|null;answer:number;correct:boolean|null;explanations:string[];evidence:ResidencyEvidence;reviewedOn?:string};
export type ResidencyAttempt={id:string;at:string;choice:number|null;correct:boolean|null;mode:ResidencyTrainingMode};
export type ResidencyHistory={attempts:ResidencyAttempt[];doubts:string[]};
export const residencyTrainingKey='medstudy:residencia:treino:v1';
export const residencyTrainingEvent='medstudy:residencia:treino:update';
const modes=['treino','simulado','erros','duvidas'];
const maxJson=1_800_000;
export function parseResidencyHistory(raw:string|null):ResidencyHistory {
 const empty={attempts:[],doubts:[]};
 if(!raw||raw.length>maxJson)return empty;
 try {
  const data=JSON.parse(raw);
  if(!data||!Array.isArray(data.attempts)||!Array.isArray(data.doubts))return empty;
  return {
   attempts:data.attempts.filter((r:ResidencyAttempt)=>r&&typeof r.id==='string'&&r.id.startsWith('res-')&&typeof r.at==='string'&&r.at.length<=28&&Number.isFinite(Date.parse(r.at))&&modes.includes(r.mode)
    && ((r.choice===null&&r.correct===null)||(Number.isInteger(r.choice)&&r.choice!==null&&r.choice>=0&&r.choice<=3&&typeof r.correct==='boolean'))).slice(-8000),
   doubts:[...new Set<string>(data.doubts.filter((r:unknown):r is string=>typeof r==='string'&&r.startsWith('res-')))].slice(-2000),
  };
 } catch {return empty;}
}
export function lastResidencyChoices(hist:ResidencyHistory) {
 const last=new Map<string,ResidencyAttempt>();
 for(const a of hist.attempts)if(a.choice!==null)last.set(a.id,a);
 return last;
}
export function selectResidencyBlock<T extends {id:string}>(source:readonly T[], history:ResidencyHistory, count:number, random:()=>number=Math.random) {
 const last=new Map<string,number>();
 history.attempts.forEach((a,i)=>last.set(a.id,i));
 // Fresh questions precede previously seen; randomize within the fresh group,
 // and rotate the oldest corrected questions before recent ones.
 return source.map(q=>({q,position:last.get(q.id)??-1,tie:random()}))
   .sort((a,b)=>a.position-b.position||a.tie-b.tie).slice(0,count).map(a=>a.q);
}
export function residencyTrainingStats(prompts:readonly Pick<ResidencyPrompt,'id'|'area'|'theme'>[],history:ResidencyHistory) {
 const meta=new Map(prompts.map(q=>[q.id,q]));
 type Score={hits:number;errors:number;blank:number;answered:number};
 const init=():Score=>({hits:0,errors:0,blank:0,answered:0});
 const aggregate=new Map<string,Score>();
 const daily=new Map<string,Score>();
 const themes=new Map<string,Score>();
 const overall=init();
 const distinct=new Set<string>();
 for(const item of history.attempts) {
  const prompt=meta.get(item.id);
  if(!prompt)continue;
  const date=item.at.slice(0,10);
  const a=aggregate.get(prompt.area)??init(), d=daily.get(date)??init(), t=themes.get(prompt.theme)??init();
  for(const row of [overall,a,d,t]){
   if(item.correct===null)row.blank++;
   else { row.answered++; if(item.correct)row.hits++; else row.errors++; }
  }
  if(item.choice!==null)distinct.add(item.id);
  aggregate.set(prompt.area,a);daily.set(date,d);themes.set(prompt.theme,t);
 }
 return {overall,distinct:distinct.size,areas:[...aggregate],themes:[...themes].sort(([,a],[,b])=>b.errors-a.errors||b.answered-a.answered),days:[...daily].sort(([a],[b])=>a.localeCompare(b)).slice(-14)};
}
