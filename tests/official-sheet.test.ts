import { describe, expect, test } from 'vitest';
import { gradeOfficialSheet } from '../src/lib/official-sheet';
import { findOfficialSheet, publicOfficialSheets } from '../src/lib/official-sheets-data';
import { POST } from '../src/app/api/residencia/oficial/route';
import { compareAmpSurgery } from '../src/lib/residency-analysis';
import { examsFor } from '../src/lib/residency';

describe('folhas oficiais AMB/AMRIGS',()=>{
 test('as quatro edições têm 100 posições, alternativas válidas e anulações verificadas',()=>{
  const answerVoids = [[39,75,96],[5,66,74],[98],[14,19,92]];
  for(const [index,exam] of publicOfficialSheets('amrigs').entries()) {
   expect(exam).not.toHaveProperty('answers');
   expect(exam.questions).toBe(100);
   const key=findOfficialSheet(exam.id)!.answers;
   expect(key.filter(x=>x!==null).every(x=>['A','B','C','D'].includes(x))).toBe(true);
   expect(key.flatMap((x,i)=>x===null?[i+1]:[])).toEqual(answerVoids[index]);
  }
 });
 test('três provas AMP têm cinco alternativas e usam o tempo da capa',()=>{
  const exams=publicOfficialSheets('amp');
  expect(exams).toHaveLength(3);
  for(const exam of exams) expect(exam).toMatchObject({alternatives:5,minutes:255,officialTime:true,questions:100});
  expect(exams.map(e=>findOfficialSheet(e.id)!.answers.flatMap((a,i)=>a===null ? [i+1] : [])))
    .toEqual([[90,92,93,94],[13,14,57,88],[92,95,100]]);
 });
 test('agrega somente os dois blocos completos de cirurgia de 20 itens cada',()=>{
  expect(compareAmpSurgery()).toMatchObject({total:40,years:[2025,2026]});
  expect(compareAmpSurgery().topics[0]).toEqual(['Cirurgia digestiva e parede abdominal não oncológica',15]);
 });
 test('separa acertos, erros, omissões e anuladas',()=>{
  expect(gradeOfficialSheet(['B','A','D',null],['B','B',null,'C'])).toMatchObject({hits:1,wrong:1,blank:1,annulled:1,valid:3,rate:33});
 });
 test('o processo está nos seis estados do Anexo VI sem duplicar a seleção',()=>{
  for(const uf of ['RS','SC','MS','RO','RJ','ES']) expect(examsFor(uf,'','').filter(e=>e.id==='amrigs')).toHaveLength(1);
  expect(examsFor('TO','','').some(e=>e.id==='amrigs')).toBe(false);
 });
 test('a correção rejeita edição não encontrada e letra fora do caderno',async()=>{
  const call=(obj:object)=>POST(new Request('http://local/api/residencia/oficial',{method:'POST',body:JSON.stringify(obj)}));
  expect((await call({id:'amrigs-2026-acesso-direto',marks:[]})).status).toBe(404);
  const marks=Array(100).fill(null);
  marks[0]='E';
  expect((await call({id:'amrigs-2022-acesso-direto',marks})).status).toBe(400);
  marks[0]='B';
  const result=await call({id:'amrigs-2022-acesso-direto',marks});
  expect(result.status).toBe(200);
  expect(await result.json()).toMatchObject({hits:1,wrong:0,blank:96,annulled:3,valid:97});
 });
});
