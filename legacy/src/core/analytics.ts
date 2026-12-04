/** Pure, testable learning analytics. Uses latest answers for proficiency, all attempts for activity. */
namespace MSHCore {
  export interface AnswerRecord { choice:number; correct:boolean }
  export interface Attempt extends AnswerRecord {key:string;date:string;seconds:number|null;mode:string}
  export interface GroupStats {name:string;available:number;answered:number;correct:number;incorrect:number;accuracy:number|null}
  export function learningAnalytics(records:Topic[], answers:Record<string,AnswerRecord>, attempts:Attempt[]) {
    const qs=records.flatMap((t,i)=>t.questions.map((q,j)=>({key:`${i}_${j}`,area:t.area,specialty:`${t.area} / ${t.specialty}`,difficulty:q.difficulty})));
    const validKeys=new Set(qs.map(q=>q.key));
    const usable=attempts.filter(a=>validKeys.has(a.key));
    const latest=new Map<string,AnswerRecord>();
    const first=new Map<string,AnswerRecord>();
    for(const [key,a] of Object.entries(answers))if(validKeys.has(key))latest.set(key,a);
    for(const a of usable){latest.set(a.key,a);if(!first.has(a.key))first.set(a.key,a)}
    const groups=(f:(q:(typeof qs)[number])=>string):GroupStats[]=>{
      const m=new Map<string,GroupStats>();
      for(const q of qs){const name=f(q),g=m.get(name)||{name,available:0,answered:0,correct:0,incorrect:0,accuracy:null};g.available++;const a=latest.get(q.key);if(a){g.answered++;if(a.correct)g.correct++;else g.incorrect++}g.accuracy=g.answered?g.correct/g.answered*100:null;m.set(name,g)}return [...m.values()];
    };
    const areas=groups(q=>q.area),specialties=groups(q=>q.specialty),levels=groups(q=>q.difficulty);
    const eligible=specialties.filter(s=>s.answered>=5).sort((a,b)=>(a.accuracy??0)-(b.accuracy??0));
    const timed=usable.filter(a=>typeof a.seconds==='number'&&Number.isFinite(a.seconds)&&a.seconds>0);
    const correct=[...latest.values()].filter(a=>a.correct).length;
    const weekly=new Map<string,{week:string;attempts:number;correct:number;accuracy:number}>();
    for(const a of usable){const d=new Date(a.date);if(Number.isNaN(d.valueOf()))continue;d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));const week=d.toISOString().slice(0,10);const w=weekly.get(week)||{week,attempts:0,correct:0,accuracy:0};w.attempts++;if(a.correct)w.correct++;w.accuracy=w.correct/w.attempts*100;weekly.set(week,w)}
    return {available:qs.length,answered:latest.size,correct,incorrect:latest.size-correct,accuracy:latest.size?correct/latest.size*100:null,totalAttempts:usable.length,firstAttemptCount:first.size,firstAttemptAccuracy:first.size?[...first.values()].filter(a=>a.correct).length/first.size*100:null,averageSeconds:timed.length?timed.reduce((s,a)=>s+(a.seconds as number),0)/timed.length:null,areas,specialties,levels,priority:eligible[0]||null,strongest:eligible.length>=2?eligible[eligible.length-1]:null,weekly:[...weekly.values()].sort((a,b)=>a.week.localeCompare(b.week)).slice(-12)};
  }
}
