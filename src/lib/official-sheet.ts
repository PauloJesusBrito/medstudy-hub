export type OfficialLetter='A'|'B'|'C'|'D'|'E';
export type OfficialMark=OfficialLetter|null;
export type OfficialKeyEntry=OfficialMark|readonly OfficialLetter[];
export type OfficialVerdict='correta'|'errada'|'em-branco'|'anulada'|'desconsiderada';

// Null in the official key means annulled; null in the sheet means unanswered.
// The study percentage excludes annulled questions, not a prediction of ranking.
export function gradeOfficialSheet(key: readonly OfficialKeyEntry[], sheet: readonly OfficialMark[], excludedQuestions:readonly number[]=[]) {
  if(!key.length||key.length!==sheet.length) throw new Error('A folha precisa corresponder ao caderno selecionado.');
  let hits=0,wrong=0,blank=0,annulled=0,excluded=0;
  const exclusions=new Set(excludedQuestions);
  const rows=key.map((answer,i)=>{
    const selected=sheet[i];
    let verdict:OfficialVerdict;
    if(exclusions.has(i+1)){verdict='desconsiderada';excluded++;}
    else if(answer===null){verdict='anulada';annulled++;}
    else if(selected===null){verdict='em-branco';blank++;}
    else if(typeof answer==='string'?selected===answer:answer.includes(selected)){verdict='correta';hits++;}
    else{verdict='errada';wrong++;}
    return {number:i+1,selected,answer,verdict};
  });
  const valid=key.length-annulled-excluded;
  return {rows,hits,wrong,blank,annulled,valid,rate:valid?Math.round(100*hits/valid):null,...(excluded?{excluded}:{})};
}
