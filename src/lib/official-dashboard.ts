type Tally = { hits:number; wrong:number; blank:number; annulled:number; excluded?:number; valid:number; rate:number|null };
export type PaperSummary = {id:string; title:string; exam:string; questions:number; edition:string};
export type CompletedPaper = PaperSummary & Tally;

export function officialResultFromStorage(text:string|null|undefined,paper:PaperSummary):CompletedPaper|null {
  if(!text || text.length>50000) return null;
  let decoded:unknown;
  try{decoded=JSON.parse(text);}catch{return null;}
  if(!decoded||typeof decoded!=='object'||!('submitted' in decoded))return null;
  const score=decoded.submitted;
  if(!score||typeof score!=='object')return null;
  function count(key:string) {
    const value=(score as Record<string,unknown>)[key];
    return typeof value==='number' && Number.isInteger(value) && value>=0 && value<=paper.questions ? value : null;
  }
  const hits=count('hits'), wrong=count('wrong'), blank=count('blank'), annulled=count('annulled');
  const excluded='excluded' in score ? count('excluded') : 0;
  if(hits===null||wrong===null||blank===null||annulled===null||excluded===null||hits+wrong+blank+annulled+excluded!==paper.questions)return null;
  const valid=hits+wrong+blank;
  return {...paper,hits,wrong,blank,annulled,valid,...(excluded?{excluded}:{}),rate:valid ? Math.round(hits/valid*100) : null};
}

export function summarizeOfficialScores(results:CompletedPaper[]) {
  const count=(key:'hits'|'wrong'|'blank'|'annulled'|'valid')=>results.reduce((sum,row)=>sum+row[key],0);
  const valid=count('valid');
  const hits=count('hits');
  const excluded=results.reduce((sum,row)=>sum+(row.excluded??0),0);
  return {valid,hits,wrong:count('wrong'),blank:count('blank'),annulled:count('annulled'),...(excluded?{excluded}:{}),rate:valid?Math.round(100*hits/valid):null};
}
