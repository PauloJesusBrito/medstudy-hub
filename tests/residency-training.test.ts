import {expect,test} from 'vitest';
import {authorialSeriesId,countExtendedResidencyReviews,gradeResidencyTraining,publicResidencyTraining,residencyTrainingHistoryCatalog,secondAuthorialSeriesId,thirdAuthorialSeriesId} from '../src/lib/residency-training-content';
import {parseResidencyHistory,residencyTrainingStats,selectResidencyBlock} from '../src/lib/residency-training';
import {practiceQuestions} from '../src/lib/content';
import verifiedOrigins from '../src/lib/official-data/residency-verified-extra-origins.json';
import {residencySamples} from '../src/lib/residency-analysis';

test('questões de residência são novas e não expõem o gabarito antes de responder',()=>{
 const qs=publicResidencyTraining();
 expect(qs.length).toBeGreaterThanOrEqual(5);
 const general=practiceQuestions();
 const ids=new Set(general.map(q=>q.id));
 const stems=new Set(general.map(q=>q.stem.trim().toLowerCase()));
 expect(new Set(qs.map(q=>q.id)).size).toBe(qs.length);
 for(const q of qs){
  expect(q.id).toMatch(/^res-/);
  expect(ids.has(q.id)).toBe(false);
  expect(stems.has(q.stem.trim().toLowerCase())).toBe(false);
  expect(q.options).toHaveLength(4);
  expect(new Set(q.options).size).toBe(4);
  expect(q).not.toHaveProperty('answer');
  expect(q).not.toHaveProperty('explanations');
  expect(q.origins.length).toBeGreaterThan(0);
  for(const o of q.origins)expect(residencySamples.some(a=>a.exam===o.exam&&a.year===o.year&&a.groups.some(([,positions])=>positions.includes(o.question))) || verifiedOrigins.some(x=>x.exam===o.exam&&x.year===o.year&&x.question===o.question&&o.url===x.url)).toBe(true);
 }
 expect(gradeResidencyTraining([general[0].id],[0])).toBeNull();
 const q=qs[0];
 expect(gradeResidencyTraining([q.id,q.id],[0,0])).toBeNull();
 expect(gradeResidencyTraining([q.id],[5])).toBeNull();
 const g=gradeResidencyTraining([q.id],[null])![0];
 expect(g).toMatchObject({correct:null,choice:null});
 expect(g.explanations).toHaveLength(4);
 expect(g.evidence.url).toMatch(/^https:\/\//);
 expect(gradeResidencyTraining([q.id],[g.answer])?.[0].correct).toBe(true);
});

test('sorteia inéditas primeiro e separa omissões da taxa entre respostas válidas',()=>{
 const qs=publicResidencyTraining();
 const h=parseResidencyHistory(JSON.stringify({attempts:[
  {id:qs[0].id,at:'2026-12-07T13:00:00.000Z',choice:0,correct:false,mode:'treino'},
  {id:qs[1].id,at:'2026-12-07T13:00:00.000Z',choice:null,correct:null,mode:'simulado'},
  {id:'general-0',at:'2026-12-07T13:00:00.000Z',choice:0,correct:true,mode:'treino'},
 ],doubts:[qs[0].id]}));
 expect(selectResidencyBlock(qs.slice(0,3),h,1,()=>0.5).map(p=>p.id)).toEqual([qs[2].id]);
 expect(residencyTrainingStats(qs,h)).toMatchObject({distinct:1,overall:{hits:0,errors:1,blank:1,answered:1}});
});

test('o lote SES-GO preserva o treino histórico e identifica as questões de 2027',()=>{
 const qs=publicResidencyTraining().filter(q=>!q.id.startsWith('res-autoral-') && q.origins.some(o=>o.exam==='ses-go'));
 expect(qs.filter(q=>q.origins.some(o=>o.exam==='ses-go'&&o.year<2027))).toHaveLength(13);
 expect(qs.filter(q=>q.origins.some(o=>o.exam==='ses-go'&&o.year===2027))).toHaveLength(2);
 expect([...new Set(qs.flatMap(q=>q.origins.filter(o=>o.exam==='ses-go').map(o=>o.year)))].sort()).toEqual([2022,2023,2024,2025,2026,2027]);
});

test('todos os itens justificam cada alternativa; revisões ampliadas ficam restritas à correção',async()=>{
 const {countExtendedResidencyReviews}=await import('../src/lib/residency-training-content');
 const qs=publicResidencyTraining();
 const grades=gradeResidencyTraining(qs.map(q=>q.id),qs.map(()=>null))!;
 expect(grades.every(g=>g.explanations.length===4&&g.explanations.every(reason=>reason.trim().length>0))).toBe(true);
 const expanded=grades.filter(g=>g.reviewedOn);
 expect(expanded).toHaveLength(countExtendedResidencyReviews());
 expect(expanded.length).toBeGreaterThanOrEqual(8);
 expect(expanded.every(g=>g.explanations.every(s=>s.split(/\s+/).length>=25))).toBe(true);
 for(const q of qs)expect(q).not.toHaveProperty('reviewedOn');
 const sample=expanded.find(g=>g.id==='res-enamed-2025-mra-hipercalemia')!;
 expect(sample.answer).toBe(1);
 expect(sample.explanations[1]).toContain('o potássio confirmado excede');
});


test('primeira série autoral tem cinco áreas, origens independentes e quatro justificativas por caso',()=>{
 const qs=publicResidencyTraining(authorialSeriesId);
 expect(qs).toHaveLength(5);
 expect(new Set(qs.map(q=>q.area)).size).toBe(5);
 for(const q of qs) {
  expect(q.id).toMatch(/^res-autoral-01-/);
  expect(new Set(q.origins.map(o=>o.exam)).size).toBeGreaterThanOrEqual(2);
  expect(q).not.toHaveProperty('reviewedOn');
  expect(q).not.toHaveProperty('explanations');
  const [g]=gradeResidencyTraining([q.id],[null])!;
  expect(g.reviewedOn).toBe('2026-12-08');
  expect(g.explanations.every(x=>x.trim().split(/\s+/).length>=25)).toBe(true);
  expect(gradeResidencyTraining([q.id],[g.answer])?.[0].correct).toBe(true);
 }
});


test('segunda série contém cinco casos explicados de áreas diferentes, sem repetir a primeira',()=>{
 const qs=publicResidencyTraining(secondAuthorialSeriesId);
 const previous=new Set(publicResidencyTraining(authorialSeriesId).map(q=>q.id));
 expect(qs).toHaveLength(5);
 expect(new Set(qs.map(q=>q.area)).size).toBe(5);
 expect(qs.every(q=>!previous.has(q.id)&&new Set(q.origins.map(o=>o.exam)).size>=2)).toBe(true);
 expect(gradeResidencyTraining(qs.map(q=>q.id),qs.map(()=>null))?.every(g=>g.explanations.length===4&&!!g.reviewedOn)).toBe(true);
});

test('reformulação de calor sai do sorteio sem perder tentativas e notas antigas',()=>{
 const old='res-enamed-2026-calor-vigilancia-territorio', replacement='res-autoral-02-aps-calor-prioridade-visita';
 const active=publicResidencyTraining(), history=residencyTrainingHistoryCatalog();
 expect(active.some(q=>q.id===old)).toBe(false);
 expect(active.some(q=>q.id===replacement)).toBe(true);
 expect(history.some(q=>q.id===old)).toBe(true);
 expect(gradeResidencyTraining([old],[1])?.[0].correct).toBe(true);
 expect(gradeResidencyTraining([replacement],[2])?.[0].correct).toBe(true);
 const prior=parseResidencyHistory(JSON.stringify({attempts:[{id:old,at:'2026-12-08T12:00:00Z',choice:1,correct:true,mode:'treino'}],doubts:[old]}));
 expect(residencyTrainingStats(history,prior)).toMatchObject({distinct:1,overall:{hits:1,errors:0,blank:0,answered:1}});
});


test('novos casos substituem apenas as versões sorteadas, e cada série segue com cinco',()=>{
 const pairs=[
  ['res-enamed-2026-ferida-posoperatoria-drenagem','res-autoral-revisao-isc-resposta-sistemica',0,1],
  ['res-suspe-ferro-drc-sem-dialise','res-autoral-revisao-drc-ferro-via',2,0],
  ['res-autoral-01-cirurgia-via-biliar-risco-intermediario','res-autoral-01-cirurgia-ecoendoscopia-apos-rm',0,1],
  ['res-ses-rj-2025-jejum-bebida-clara-carboidrato','res-autoral-revisao-jejum-gastroparesia',1,3],
 ] as const;
 const active=new Set(publicResidencyTraining().map(q=>q.id));
 const historical=new Set(residencyTrainingHistoryCatalog().map(q=>q.id));
 for(const [old,next,oldAnswer,newAnswer] of pairs){
  expect(active.has(old)).toBe(false);
  expect(active.has(next)).toBe(true);
  expect(historical.has(old)).toBe(true);
  expect(gradeResidencyTraining([old,next],[oldAnswer,newAnswer])?.every(g=>g.correct)).toBe(true);
 }
 const first=publicResidencyTraining(authorialSeriesId);
 expect(first.map(q=>q.id)).toContain(pairs[2][1]);
 expect(first).toHaveLength(5);
 expect(publicResidencyTraining(secondAuthorialSeriesId)).toHaveLength(5);
 expect(active.size).toBe(125);
 expect(countExtendedResidencyReviews()).toBe(71);
});


test('terceira série tem cinco casos distintos com rastreabilidade e correção completa',()=>{
 const qs=publicResidencyTraining(thirdAuthorialSeriesId);
 const previous=new Set([authorialSeriesId,secondAuthorialSeriesId].flatMap(id=>publicResidencyTraining(id)).map(q=>q.id));
 expect(qs).toHaveLength(5);
 expect(new Set(qs.map(q=>q.area)).size).toBe(5);
 expect(qs.every(q=>!previous.has(q.id)&&new Set(q.origins.map(o=>o.exam)).size>=2)).toBe(true);
 for(const q of qs) {
  expect(q).not.toHaveProperty('answer');
  expect(q).not.toHaveProperty('explanations');
  const [g]=gradeResidencyTraining([q.id],[null])!;
  expect(g.reviewedOn).toBe('2026-12-08');
  expect(g.explanations).toHaveLength(4);
  expect(g.explanations.every(x=>x.trim().split(/\s+/).length>=25)).toBe(true);
  expect(gradeResidencyTraining([q.id],[g.answer])?.[0].correct).toBe(true);
 }
});
