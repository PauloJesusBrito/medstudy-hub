import { describe, expect, test } from 'vitest';
import { gradeOfficialSheet } from '../src/lib/official-sheet';
import { findOfficialSheet, publicOfficialSheets } from '../src/lib/official-sheets-data';
import { POST } from '../src/app/api/residencia/oficial/route';
import { examsFor } from '../src/lib/residency';

describe('folhas oficiais AMB/AMRIGS',()=>{
 test('as quatro edições têm 100 posições, alternativas válidas e anulações verificadas',()=>{
  const answerVoids = [[39,75,96],[5,66,74],[98],[14,19,92]];
  for(const [index,exam] of publicOfficialSheets().entries()) {
   expect(exam).not.toHaveProperty('answers');
   expect(exam.questions).toBe(100);
   const key=findOfficialSheet(exam.id)!.answers;
   expect(key.filter(x=>x!==null).every(x=>['A','B','C','D'].includes(x))).toBe(true);
   expect(key.flatMap((x,i)=>x===null?[i+1]:[])).toEqual(answerVoids[index]);
  }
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
