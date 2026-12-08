import { residencyArchive } from "../src/lib/residency-archive";
import { describe, expect, test } from 'vitest';
import { gradeOfficialSheet } from '../src/lib/official-sheet';
import { findOfficialSheet, publicOfficialSheets } from '../src/lib/official-sheets-data';
import { POST } from '../src/app/api/residencia/oficial/route';
import { compareResmedCeRegularSurgery, compareSesRjSurgery, compareUerjSurgery, compareUnescEsSurgery, compareSesPbSurgery, compareFmuspSurgery, compareAmpSurgery, compareUnicampShortOpening, compareHcpaOpening, compareHmtjSurgery, compareSesGoOpening, compareSusSpClinical, compareSusPeClinical, compareUepaOpening, residencySamples } from '../src/lib/residency-analysis';
import { editionMatchesState, examsFor } from '../src/lib/residency';

describe('folhas oficiais AMB/AMRIGS',()=>{
 test('as quatro edições têm 100 posições, alternativas válidas e anulações verificadas',()=>{
  const answerVoids = [[39,75,96],[5,66,74],[98],[14,19,92]];
  for(const [index,exam] of publicOfficialSheets('amrigs').entries()) {
   expect(exam).not.toHaveProperty('answers');
   expect(exam.questions).toBe(100);
   const key=findOfficialSheet(exam.id)!.answers;
   expect(key.every(x=>x===null||(typeof x==='string'&&['A','B','C','D'].includes(x)))).toBe(true);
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
 test('quatro cadernos FMUSP: 120 itens e retificações do grupo correto',()=>{
  const metadata=publicOfficialSheets('fmusp');
  expect(metadata.map(x=>[x.edition,x.questions,x.alternatives,x.minutes])).toEqual(
   [['2025',120,4,360],['2024',120,4,360],['2023',120,4,360],['2022',120,4,300]]);
  const key=metadata.map(x=>findOfficialSheet(x.id)!.answers);
  expect(key.map(k=>k.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[54,120],[],[55,79,110],[23,35,92]]);
  expect([key[0][108],key[0][109],key[0][113]]).toEqual(['B','C','A']);
  expect(key[3][59]).toEqual(['A','D']);
  for(const [letter,hits] of [['A',1],['D',1],['B',0]] as const) {
   const sheet:Array<null|'A'|'B'|'D'>=Array(120).fill(null);sheet[59]=letter;
   expect(gradeOfficialSheet(key[3],sheet)).toMatchObject({hits,wrong:1-hits,blank:116,annulled:3,valid:117});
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
test('UEPA: cinco edições válidas de acesso direto e retificação 2026',()=>{
 const exams=publicOfficialSheets('uepa');
 expect(exams.map(x=>x.edition)).toEqual(['2026','2025','2024','2023','2022']);
 for(const p of exams) expect(p).toMatchObject({minutes:240,alternatives:5,questions:100});
 expect(findOfficialSheet('uepa-2026-grupo-a')?.answers[72]).toBe('D');
 expect(compareUepaOpening().topics[0]).toEqual(['SUS, políticas e organização da atenção primária',23]);
 expect(compareUepaOpening().total).toBe(100);
 const openings=residencySamples.filter(x=>x.exam==='uepa');
 expect(openings.map(x=>x.year)).toEqual([2022,2023,2024,2025,2026]);
 for(const sample of openings) expect(sample.groups.flatMap(([,q])=>q).sort((a,b)=>a-b)).toEqual(Array.from({length:20},(_,i)=>i+1));
});

test('UEPA suplementar é uma seleção distinta, com 50 questões e a anulação definitiva',()=>{
 const exams=publicOfficialSheets('uepa-supl');
 expect(exams).toHaveLength(1);
 expect(exams[0]).toMatchObject({questions:50,minutes:240,alternatives:5,officialTime:true});
 const answers=findOfficialSheet(exams[0].id)!.answers;
 expect(answers.flatMap((a,i)=>a===null?[i+1]:[])).toEqual([3]);
 expect(compareUepaOpening().total).toBe(100);
});
test('SUS-PE identifica cinco provas e um recorte de 100 itens de Clínica',()=>{
 const exams=publicOfficialSheets('sus-pe');
 expect(exams).toHaveLength(5);
 for(const p of exams) expect(p).toMatchObject({officialTime:false,alternatives:5,questions:100});
 expect(findOfficialSheet('suspe-2026-grupo1')?.answers[11]).toBeNull();
 expect(compareSusPeClinical().total).toBe(100);
 expect(compareSusPeClinical().topics[0]).toEqual(['Endocrinologia e metabolismo',15]);
});

test('SUS-SP separa Quadrix de Vunesp e aplica as anulações oficiais',()=>{
 const metadata=publicOfficialSheets('sus-sp');
 expect(metadata.map(x=>x.edition)).toEqual(['2026','2025','2024','2023','2022']);
 expect(metadata.every(x=>x.questions===100&&x.alternatives===5)).toBe(true);
 expect(metadata.slice(1).every(x=>x.paper.endsWith('.zip')&&x.paperFile?.endsWith('.pdf'))).toBe(true);
 expect(metadata[0]).toMatchObject({officialTime:true,minutes:300,answerSourceLabel:'Gabarito inicialmente publicado'});
 expect(metadata[0].rectification).toContain('vunesp.com.br');
 const keys=metadata.map(x=>findOfficialSheet(x.id)!.answers);
 expect(keys.map(k=>k.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[4,21,23,36],[78],[12,24,28,42,54,81],[5,9,15,24,33,34,46,95,98],[94,97]]);
 expect(keys[2][76]).toBe('D');
 expect(keys[3][91]).toBe('C');
 expect(compareSusSpClinical()).toMatchObject({total:80,years:[2022,2023,2024,2025]});
 expect(compareSusSpClinical().topics[0]).toEqual(['Cardiologia, vascular e ressuscitação',21]);
 expect(compareSusSpClinical().topics[1]).toEqual(['Infecções e antimicrobianos',12]);
 for(const s of residencySamples.filter(s=>s.exam==='sus-sp')) {
  const start=s.year===2023?61:1;
  expect(s.groups.flatMap(([,ids])=>ids).sort((a,b)=>a-b)).toEqual(
   Array.from({length:s.year===2026?5:20},(_,i)=>start+i)
  );
 }
});

test('Goiás separa duas seleções e retificações de acesso direto',()=>{
 const ses=publicOfficialSheets('ses-go');
 expect(ses.map(e=>e.edition)).toEqual(['2026','2025','2024','2023','2022']);
 for(const s of ses)expect(s).toMatchObject({questions:100,alternatives:4,minutes:240,officialTime:true});
 expect(ses.map(e=>findOfficialSheet(e.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[10,16,49,71,80],[5,14],[14,69,70],[53,90,97],[10,21,27,32,59,89]]);
 const psu=publicOfficialSheets('psu-go');
 expect(psu).toHaveLength(1);
 expect(findOfficialSheet(psu[0].id)!.answers.flatMap((a,i)=>a===null?[i+1]:[])).toEqual([18,55,58,81,86,100]);
 expect(examsFor('GO','','').map(e=>e.id)).toEqual(['psu-go','ses-go','prmmt']);
 expect(compareSesGoOpening()).toMatchObject({total:50,years:[2023,2024,2025,2026,2027]});
 expect(compareSesGoOpening().topics[0]).toEqual(['Cirurgia digestiva, hepatobiliar e parede abdominal',18]);
 const sesGo2027=residencySamples.filter(s=>s.exam==='ses-go'&&s.year===2027);
 expect(sesGo2027).toHaveLength(7);
 expect(sesGo2027.flatMap(s=>s.groups.flatMap(([,items])=>items)).sort((a,b)=>a-b)).toEqual(Array.from({length:100},(_,i)=>i+1));
 const variants=residencyArchive.filter(r=>r.exam==='ses-go'&&r.year===2027&&r.kind==='prova');
 expect(variants.map(v=>v.link.match(/Tipo_([ABC])\.pdf$/)?.[1])).toEqual(['A','B','C']);
});

test('SES-DF separa seleção regular e vagas remanescentes de 2024',()=>{
 const sheets=publicOfficialSheets('ses-df');
 expect(sheets.map(s=>[s.edition,s.questions,s.alternatives,s.minutes])).toEqual([['2024',100,4,240],['2024',100,4,240]]);
 const keys=sheets.map(s=>findOfficialSheet(s.id)!.answers);
 expect(keys.map(k=>k.flatMap((x,i)=>x===null?[i+1]:[]))).toEqual([[13,34,38,72,76,80,99],[6]]);
 expect(keys[0][23]).toBe('A');
 expect(sheets[0].rectification).toContain('2024010981958595');
 expect(examsFor('AC','','').map(e=>e.id)).toContain('fundhacre');
 expect(publicOfficialSheets('fundhacre')).toHaveLength(0);
});

test('os cinco Enare de acesso direto têm 100 posições sem liberar folha AOCP preliminar',()=>{
 for(const year of [2022,2023,2024,2025,2026]){
  const samples=residencySamples.filter(s=>s.exam==='enare' && s.year===year);
  expect(samples.flatMap(block=>block.groups.flatMap(([,xs])=>xs)).sort((a,b)=>a-b)).toEqual(Array.from({length:100},(_,i)=>i+1));
  if(year<=2023)expect(samples.map(s=>s.groups.flatMap(([,xs])=>xs).length)).toEqual([20,20,20,20,20]);
 }
 expect(publicOfficialSheets('enare').map(s=>s.edition).sort()).toEqual(['2024','2025','2026']);
});

test('Enare FGV Tipo 2 classifica as cem posições sem somar Enamed ou outras versões',()=>{
 const fgv=residencySamples.filter(s=>s.exam==='enare' && s.year===2024);
 expect(fgv.map(block=>block.groups.flatMap(([,xs])=>xs).length)).toEqual([20,20,20,20,20]);
 expect(fgv.flatMap(block=>block.groups.flatMap(([,xs])=>xs)).sort((a,b)=>a-b)).toEqual(Array.from({length:100},(_,i)=>i+1));
 expect(publicOfficialSheets('enare').filter(p=>p.id.startsWith('enare-')).map(p=>p.id)).toEqual(['enare-2024-tipo-2']);
 expect(findOfficialSheet('enare-2024-tipo-2')?.answers.flatMap((x,i)=>x===null?[i+1]:[])).toEqual([17,53,55,87]);
});

test('Enamed classifica todas as posições de cada aplicação regular sem duplicar cadernos',()=>{
 const sessions=residencySamples.filter(s=>s.exam==='enare' && s.year>=2025);
 expect(sessions.map(x=>x.year)).toEqual([2025,2026]);
 expect(sessions[0].groups.map(([name])=>name).sort()).toEqual(sessions[1].groups.map(([name])=>name).sort());
 for(const session of sessions)expect(session.groups.flatMap(([,xs])=>xs).sort((a,b)=>a-b)).toEqual(Array.from({length:100},(_,i)=>i+1));
});

test('Enamed distingue anulação de exclusão do cálculo, respeita ano e caderno',()=>{
 const enamed=publicOfficialSheets('enare').filter(p=>p.id.startsWith('enamed-'));
 expect(enamed.map(e=>[e.edition,e.questions,e.minutes,e.alternatives])).toEqual([['2026',100,300,4],['2025',100,300,4]]);
 const p26=findOfficialSheet('enamed-2026-caderno-1');
 const p25=findOfficialSheet('enamed-2025-caderno-1');
 if(!p26||!p25||!('excluded' in p26)||!Array.isArray(p26.excluded)||!('excluded' in p25)||!Array.isArray(p25.excluded))throw Error('Dados do Inep não encontrados.');
 const s:Array<'A'|null>=Array(100).fill(null);
 s[11]='A';s[25]='A';
 const r26=gradeOfficialSheet(p26.answers,s,p26.excluded);
 expect(r26).toMatchObject({hits:0,wrong:0,blank:94,valid:94,excluded:4,annulled:2});
 expect(r26.rows[11]).toMatchObject({verdict:'desconsiderada',answer:'A',selected:'A'});
 expect(r26.rows[25]).toMatchObject({verdict:'anulada',answer:null,selected:'A'});
 const r25=gradeOfficialSheet(p25.answers,Array(100).fill(null),p25.excluded);
 expect(r25).toMatchObject({valid:90,blank:90,excluded:3,annulled:7});
 expect(r25.rows[1]).toMatchObject({verdict:'desconsiderada',answer:null});
});

test('Ceará habilita apenas o caderno suplementar verificado e classifica os 20 itens uma vez',()=>{
 const sheets=publicOfficialSheets('resmed-ce');
 expect(sheets).toHaveLength(1);
 const sheet=sheets[0];
 expect(sheet).toMatchObject({id:'resmed-ce-2024-2-acesso-direto',questions:20,minutes:120,alternatives:4,officialTime:true});
 expect(sheet.note).toContain('Não use o caderno da aplicação regular');
 expect(sheet.answerSource).toContain('FINAL-POS-RECURSO-ACESSO-DIRETO-2024.2');
 const key=findOfficialSheet(sheet.id)!.answers;
 expect(key).toEqual('B A D C D C B A D B C A D C B A A D C B'.split(' '));
 expect(gradeOfficialSheet(key,Array(20).fill(null))).toMatchObject({valid:20,blank:20,annulled:0});
 const sample=residencySamples.find(s=>s.exam==='resmed-ce')!;
 expect(sample.source).toBe(sheet.paper);
 expect(sample.groups.flatMap(([,nums])=>nums).sort((a,b)=>a-b)).toEqual(Array.from({length:20},(_,i)=>i+1));
});

test('HMTJ separa editais próprios regulares do caderno de Dermatologia e do PSU-MG',()=>{
 const sheets=publicOfficialSheets('hmtj');
 expect(sheets.map(s=>s.id)).toEqual(['hmtj-2025-acesso-direto-regular','hmtj-2024-acesso-direto-regular','hmtj-2024-acesso-direto-dermatologia']);
 for(const sheet of sheets)expect(sheet).toMatchObject({questions:100,minutes:270,officialTime:true,alternatives:4});
 expect(sheets.map(s=>findOfficialSheet(s.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[26,72,74],[13,50,57],[17,21,68]]);
 expect(publicOfficialSheets('psu-mg')).toHaveLength(0);
 expect(compareHmtjSurgery()).toMatchObject({total:40,years:[2024,2025]});
 for(const row of residencySamples.filter(s=>s.exam==='hmtj'))expect(row.groups.flatMap(([,positions])=>positions).sort((a,b)=>a-b)).toEqual(Array.from({length:20},(_,i)=>i+1));
});

test('HCPA liga cada caderno regular ao definitivo e separa o recorte histórico',()=>{
 const sheets=publicOfficialSheets('hcpa');
 expect(sheets.map(s=>s.edition)).toEqual(['2027','2026','2025','2024','2023','2022']);
 for(const sheet of sheets)expect(sheet).toMatchObject({questions:100,minutes:300,officialTime:true,alternatives:4});
 expect(sheets.map(s=>findOfficialSheet(s.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[11,40,55,58,78,99,100],[19,25,91,95,96],[39,50],[44,59],[44,60,63,70],[11,15,94]]);
 const changed=findOfficialSheet('hcpa-2024-acesso-direto-regular')!.answers;
 expect([changed[20],changed[39]]).toEqual(['A','A']);
 expect(compareHcpaOpening()).toMatchObject({total:25,years:[2023,2024,2025,2026,2027]});
});

test('Unicamp corrige apenas os cadernos W de múltipla escolha',()=>{
 const sheets=publicOfficialSheets('unicamp');
 expect(sheets.map(s=>s.edition)).toEqual(['2023','2022']);
 for(const sheet of sheets)expect(sheet).toMatchObject({questions:80,minutes:240,officialTime:true,alternatives:4});
 expect(sheets.map(s=>findOfficialSheet(s.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[27],[27,63]]);
 expect(compareUnicampShortOpening()).toMatchObject({total:20,years:[2024,2025,2026,2027]});
});

test('USP Ribeirão Preto confirma duas chaves pós-recursos sem criar folhas sem caderno',()=>{
 const sheets=publicOfficialSheets('hcfmrp');
 expect(sheets.map(s=>s.edition)).toEqual(['2027','2026']);
 for(const sheet of sheets){
  expect(sheet).toMatchObject({questions:100,minutes:240,officialTime:true,alternatives:4,rectificationLabel:'Resultado de recursos: gabarito mantido integralmente'});
  expect(findOfficialSheet(sheet.id)!.answers.every(a=>a!==null)).toBe(true);
 }
 expect(residencyArchive.filter(r=>r.exam==='hcfmrp'&&r.kind==='gabarito').map(r=>r.year).sort()).toEqual([2022,2023,2024,2025,2026,2027]);
});

test('FMUSP compara apenas os blocos cirúrgicos dos cinco cadernos de acesso direto',()=>{
 expect(compareFmuspSurgery()).toMatchObject({total:112,years:[2022,2023,2024,2025,2026]});
 const bounds=[[1,20],[25,48],[49,72],[25,48],[1,20]];
 for(const [i,row] of residencySamples.filter(s=>s.exam==='fmusp' && !s.area).entries()) {
  const [start,end]=bounds[i];
  expect(row.groups.flatMap(([,numbers])=>numbers).sort((a,b)=>a-b)).toEqual(Array.from({length:end-start+1},(_,pos)=>start+pos));
 }
 expect(publicOfficialSheets('fmusp').map(s=>s.edition).sort()).toEqual(['2022','2023','2024','2025']);
});

test('Unitins de Augustinópolis usa uma só prova e não é o processo de Palmas',()=>{
 const sheets=publicOfficialSheets('unitins');
 expect(sheets).toHaveLength(1);
 expect(sheets[0]).toMatchObject({edition:'2026',questions:80,alternatives:5,minutes:240,officialTime:true});
 const sheet=findOfficialSheet(sheets[0].id)!;
 expect(sheet.answers[12]).toBe('B');
 expect(sheet.answers.flatMap((a,i)=>a===null?[i+1]:[])).toEqual([73,75]);
 const blocks=residencySamples.filter(s=>s.exam==='unitins');
 expect(blocks.map(b=>b.groups.flatMap(([,xs])=>xs).length)).toEqual([20,15,15,15,15]);
 expect(blocks.flatMap(b=>b.groups.flatMap(([,xs])=>xs)).sort((a,b)=>a-b)).toEqual(Array.from({length:80},(_,i)=>i+1));
 expect(examsFor('TO','','').some(e=>e.id==='palmas')).toBe(true);
});

test('ABAEM regular e suplementar têm folhas e denominadores próprios',()=>{
 for(const [id,number,answer] of [['abaem',8,'B'],['abaem-supl',34,'A']] as const){
  const sheets=publicOfficialSheets(id);
  expect(sheets).toHaveLength(1);
  const [sheet]=sheets;
  expect(sheet).toMatchObject({questions:45,alternatives:4,officialTime:false});
  expect(sheet.note).toContain('não é a nota oficial');
  const key=findOfficialSheet(sheet.id)!.answers;
  expect(key.every(x=>x==='A'||x==='B'||x==='C'||x==='D')).toBe(true);
  expect(key[number-1]).toBe(answer);
  const blocks=residencySamples.filter(x=>x.exam===id);
  expect(blocks.map(x=>x.groups.flatMap(([,items])=>items).length)).toEqual([9,9,9,9,9]);
  expect(blocks.flatMap(x=>x.groups.flatMap(([,items])=>items)).sort((a,b)=>a-b)).toEqual(Array.from({length:45},(_,i)=>i+1));
 }
 expect(examsFor('BA','','').map(x=>x.id)).toEqual(['abaem','abaem-supl']);
 expect(residencyArchive.find(x=>x.exam==='abaem'&&x.year===2027&&x.kind==='gabarito')?.notes).toContain('Preliminar');
});

test('Paraíba preserva quatro pares de acesso direto e separa remanescentes e Enare',()=>{
 const regular=publicOfficialSheets('ses-pb');
 const rem=publicOfficialSheets('ses-pb-rem');
 expect(regular.map(x=>x.edition)).toEqual(['2022','2023','2024']);
 expect(rem.map(x=>x.edition)).toEqual(['2025']);
 for(const [i,sheet] of [...regular,...rem].entries()){
  const alt=i<2?5:4;
  expect(sheet).toMatchObject({questions:i===3?20:50,alternatives:alt,minutes:180,officialTime:true});
  expect(sheet).not.toHaveProperty('answers');
  const key=findOfficialSheet(sheet.id)!.answers;
  expect(key.length).toBe(sheet.questions);
  expect(key.every(x=>x===null||(typeof x==='string'&&'ABCDE'.slice(0,alt).includes(x)))).toBe(true);
  expect(key.flatMap((x,j)=>x===null?[j+1]:[])).toEqual([[9],[49],[8,16],[]][i]);
 }
 expect(regular[1].answerSourceLabel).toContain('republicado');
 const nums=(exam:string,year:number)=>residencySamples.filter(x=>x.exam===exam&&x.year===year).flatMap(x=>x.groups.flatMap(([,items])=>items)).sort((a,b)=>a-b);
 expect(nums('ses-pb',2024)).toEqual(Array.from({length:50},(_,i)=>i+1));
 expect(nums('ses-pb-rem',2025)).toEqual(Array.from({length:20},(_,i)=>i+1));
 for(const y of [2022,2023])expect(nums('ses-pb',y)).toEqual(Array.from({length:10},(_,i)=>i+21));
 expect(compareSesPbSurgery()).toMatchObject({total:30,years:[2022,2023,2024]});
 expect(examsFor('PB','','').map(x=>x.id)).toEqual(['ses-pb','ses-pb-rem','sms-jp','unimed-jp','famene-pb']);
 const national=residencyArchive.filter(x=>x.exam==='ses-pb'&&x.year>=2025);
 expect(national.map(x=>x.kind)).toEqual(['acervo','acervo']);
 expect(national[1].notes).toContain('Medicina de Família');
});

test('Piauí separa cinco regulares, suplementar e edital 2027 ainda sem prova',()=>{
 const regular=publicOfficialSheets('uespi');
 const sup=publicOfficialSheets('uespi-supl');
 expect(regular.map(x=>x.edition)).toEqual(['2022','2023','2024','2025','2026']);
 expect(sup.map(x=>x.edition)).toEqual(['2026']);
 const voids=[[16,17,18,20,56,87],[5,40],[34,69,97],[5,15,69,99],[14,18,42,56,58],[1,2,4]];
 for(const [i,sh] of [...regular,...sup].entries()){
  expect(sh).toMatchObject({questions:100,minutes:240,officialTime:true,alternatives:5});
  expect(sh).not.toHaveProperty('answers');
  const key=findOfficialSheet(sh.id)!.answers;
  expect(key.flatMap((v,j)=>v===null?[j+1]:[])).toEqual(voids[i]);
  expect(key.every(v=>v===null||(typeof v==='string'&&/^[A-E]$/.test(v)))).toBe(true);
  const [sample]=residencySamples.filter(s=>s.exam===sh.exam&&s.year===Number(sh.edition));
  expect(sample.groups.flatMap(([,items])=>items).sort((a,b)=>a-b)).toEqual([1,2,3,4,5]);
  expect(sample.label).toContain(i===2?'Clínica Médica':'Cirurgia');
 }
 const key=findOfficialSheet(sup[0].id)!.answers;
 expect([key[16],key[27],key[40]]).toEqual(['D','C','E']);
 expect(examsFor('PI','','').map(x=>x.id)).toEqual(['uespi','uespi-supl']);
 expect(residencyArchive.filter(x=>x.exam==='uespi'&&x.year===2027).map(x=>x.kind)).toEqual(['edital']);
});

test('Palmas só corrige pares confirmados e classifica as 100 posições da prova de 2026',()=>{
 const sheets=publicOfficialSheets('palmas');
 expect(sheets.map(s=>s.edition)).toEqual(['2023','2025','2026']);
 for(const [i,s] of sheets.entries()){
  expect(s).toMatchObject({questions:[60,60,100][i],minutes:[240,180,240][i],officialTime:true,alternatives:4});
  expect(s.paper).toMatch(/^https:\/\/esp\.palmas\.to\.gov\.br\//);
  const key=findOfficialSheet(s.id)!.answers;
  expect(key.flatMap((a,j)=>a===null?[j+1]:[])).toEqual([[6,13,44,47,54],[7,17,32,53],[35,50,61,63]][i]);
  expect(s).not.toHaveProperty('answers');
 }
 expect(sheets[0].answerSourceLabel).toContain('retificado');
 const full=residencySamples.filter(r=>r.exam==='palmas'&&r.year===2026);
 expect(full.map(r=>r.groups.flatMap(([,items])=>items).length)).toEqual([20,20,20,20,20]);
 expect(full.flatMap(r=>r.groups.flatMap(([,items])=>items)).sort((a,b)=>a-b)).toEqual(Array.from({length:100},(_,i)=>i+1));
 for(const y of [2022,2024])expect(residencyArchive.filter(r=>r.exam==='palmas'&&r.year===y).map(r=>r.kind)).toEqual(['edital','gabarito']);
 expect(residencyArchive.filter(r=>r.exam==='palmas'&&r.year===2027).map(r=>r.kind)).toEqual(['edital','retificacao']);
});

test('UERN e Liga Mossoroense têm pares e recortes próprios no RN',()=>{
 expect(examsFor('RN','','FUNCITERN').map(e=>e.id)).toEqual(['uern','lmecc']);
 const sheets=publicOfficialSheets('uern');
 expect(sheets.map(s=>[s.edition,s.questions,s.minutes,s.alternatives])).toEqual([['2026',100,240,4],['2023',90,240,4],['2022',90,240,4],['2021',90,240,4]]);
 expect(sheets.map(s=>findOfficialSheet(s.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[2,13,24,30,85,87],[25,69,89],[83,89],[41]]);
 expect(sheets[1].answerSource).toMatch(/#page=2$/);
 const uern2026=findOfficialSheet(sheets[0].id)!.answers;
 expect([41,48,49,61].map(n=>uern2026[n-1])).toEqual(['C','C','C','B']);
 const league=publicOfficialSheets('lmecc');
 expect(league).toHaveLength(1);
 expect(league[0]).toMatchObject({edition:'2026',questions:100,minutes:240,alternatives:5});
 expect(league[0].paper).not.toBe(sheets[0].paper);
 expect(findOfficialSheet(league[0].id)!.answers).not.toContain(null);
 for (const year of [2024,2025,2027]) {
  expect(residencyArchive.filter(r=>r.exam==='uern'&&r.year===year).some(r=>r.kind==='prova')).toBe(false);
 }
 const cuts=residencySamples.filter(s=>s.exam==='uern'||s.exam==='lmecc');
 expect(cuts).toHaveLength(5);
 for(const cut of cuts)expect(cut.groups.flatMap(([,xs])=>xs).sort()).toEqual([1,2,3,4,5]);
});

test('Espírito Santo cataloga UNESC e EMESCAM sem simular caderno com resposta aparente ou ausente',()=>{
 expect(examsFor('ES','','').map(e=>e.id)).toEqual(['amrigs','unesc-es','emescam','prmmt']);
 const comparison=compareUnescEsSurgery();
 expect(comparison.years).toEqual([2022,2023,2024,2025,2026]);
 expect(comparison.total).toBe(50);
 expect(comparison.topics[0]).toEqual(['Abdome agudo e cirurgia digestiva',13]);
 expect(residencyArchive.filter(r=>r.exam==='unesc-es').map(r=>r.kind)).toEqual(Array(5).fill('gabarito'));
 expect(residencyArchive.filter(r=>r.exam==='emescam'&&r.year===2027).map(r=>r.kind)).toEqual(['edital','retificacao','gabarito']);
 expect(publicOfficialSheets('unesc-es')).toEqual([]);
 expect(publicOfficialSheets('emescam')).toEqual([]);
});

test('UERJ tem cinco folhas pós-recurso e separa blocos de Cirurgia das provas R+',()=>{
 const u=publicOfficialSheets('uerj');
 expect(u.map(s=>s.edition)).toEqual(['2027','2026','2025','2024','2023']);
 expect(u.map(s=>findOfficialSheet(s.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[10,18],[21,33,36,43,69,82,92],[36,66,96],[46,84],[43,72,73,84]]);
 for(const s of u) expect(s).toMatchObject({minutes:300,questions:100,alternatives:4,officialTime:true});
 const c=compareUerjSurgery();
 expect(c.years).toEqual([2023,2024,2025,2026,2027]);
 expect(c.total).toBe(100);
 expect(c.topics[0]).toEqual(['Cuidados perioperatórios, nutrição e complicações',23]);
 for(const entry of residencySamples.filter(s=>s.exam==='uerj')){
  const start=entry.year===2027?41:21;
  expect(entry.groups.flatMap(([,nums])=>nums).sort((a,b)=>a-b)).toEqual(Array.from({length:20},(_,i)=>start+i));
 }
});

test('SES-RJ separa a matriz Fundatec do caderno histórico CEPUERJ',()=>{
 const u=publicOfficialSheets('ses-rj');
 expect(u.map(s=>[s.edition,s.questions,s.minutes,s.alternatives])).toEqual([['2026',60,210,5],['2025',60,210,5],['2022',60,180,4]]);
 expect(u.map(s=>findOfficialSheet(s.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[30,35,44],[12,13,24,31,46,53],[]]);
 const c=compareSesRjSurgery();
 expect(c.years).toEqual([2025,2026]);
 expect(c.total).toBe(24);
 expect(c.topics[0]).toEqual(['Cuidados perioperatórios, nutrição e complicações',6]);
 for(const sample of residencySamples.filter(s=>s.exam==='ses-rj'))
  expect(sample.groups.flatMap(([,n])=>n).sort((a,b)=>a-b)).toEqual(Array.from({length:12},(_,i)=>13+i));
});

test('SURCE mantém cinco provas regulares separadas da suplementar de 2024.2',()=>{
 const u=publicOfficialSheets('resmed-ce-regular');
 expect(u.map(s=>[s.edition,s.questions,s.minutes,s.alternatives])).toEqual([['2024',100,240,4],['2023',100,240,4],['2022',100,240,4],['2021',100,240,4],['2020',100,240,4]]);
 expect(u.map(s=>findOfficialSheet(s.id)!.answers.flatMap((a,i)=>a===null?[i+1]:[]))).toEqual([[33,36],[10,26,36,52,56,57,72,73,86],[1,14,17,25,34,37,50,53],[1,13,26,29,82],[19,39]]);
 expect(publicOfficialSheets('resmed-ce').map(s=>s.questions)).toEqual([20]);
 const c=compareResmedCeRegularSurgery();
 expect(c.years).toEqual([2020,2021,2022,2023,2024]);
 expect(c.total).toBe(100);
 expect(c.topics[0]).toEqual(['Cuidados perioperatórios, nutrição e complicações',26]);
 for(const s of residencySamples.filter(s=>s.exam==='resmed-ce-regular'))
  expect(s.groups.flatMap(([,ids])=>ids).sort((a,b)=>a-b)).toEqual(Array.from({length:20},(_,i)=>i+1));
});

test('PRMMT mantém uma seleção, vínculos regionais só em 2027 e gabaritos apenas em consulta',()=>{
 for(const uf of ['MT','TO','DF','GO','ES']) expect(examsFor(uf,'unificado','','2027').filter(e=>e.id==='prmmt')).toHaveLength(1);
 for(const uf of ['TO','DF','GO','ES']) expect(examsFor(uf,'','','2026').some(e=>e.id==='prmmt')).toBe(false);
 expect(examsFor('MT','','','2026').some(e=>e.id==='prmmt')).toBe(true);
 expect(examsFor('MA','','','2027').some(e=>e.id==='prmmt')).toBe(false);
 const rows=residencyArchive.filter(r=>r.exam==='prmmt');
 expect(rows.filter(r=>editionMatchesState(r.exam,'TO',String(r.year))).map(r=>r.year)).toEqual([2027,2027,2027,2027]);
 expect(rows.filter(r=>r.kind==='prova')).toHaveLength(0);
 expect(rows.find(r=>r.year===2025&&r.kind==='gabarito')?.notes).toMatch(/não confirmam status pós-recurso/);
 expect(publicOfficialSheets('prmmt')).toHaveLength(0);
});

test('Maranhão separa as cinco edições de Caxias do processo estadual em São Luís',()=>{
 expect(examsFor('MA','','UEMA').map(e=>e.id)).toEqual(['uema-caxias','ses-ma-uema']);
 const caxias=residencyArchive.filter(r=>r.exam==='uema-caxias');
 expect(caxias.filter(r=>r.kind==='gabarito').map(r=>r.year)).toEqual([2026,2025,2024,2023,2022]);
 const ses=residencyArchive.filter(r=>r.exam==='ses-ma-uema');
 expect(ses.map(r=>r.kind)).toEqual(['edital','gabarito']);
 expect(ses.every(r=>r.year===2023&&r.notes.includes('67/2022'))).toBe(true);
 expect(publicOfficialSheets('uema-caxias')).toHaveLength(0);
 expect(publicOfficialSheets('ses-ma-uema')).toHaveLength(0);
});

test('separa os processos de João Pessoa e mantém cadernos sem definitivo apenas em consulta',()=>{
 for(const exam of ['sms-jp','unimed-jp','famene-pb']) expect(publicOfficialSheets(exam)).toHaveLength(0);
 expect(examsFor('PB','','').map(e=>e.id)).toEqual(['ses-pb','ses-pb-rem','sms-jp','unimed-jp','famene-pb']);
 const blocks=residencySamples.filter(s=>s.exam==='unimed-jp');
 expect(blocks).toHaveLength(5);
 expect(blocks.map(s=>s.groups.flatMap(([,qs])=>qs).length)).toEqual([12,12,12,12,12]);
 expect(blocks.flatMap(s=>s.groups.flatMap(([,qs])=>qs)).sort((a,b)=>a-b)).toEqual(Array.from({length:60},(_,i)=>i+1));
 const rows=residencyArchive.filter(r=>r.exam==='unimed-jp');
 expect(rows.filter(r=>r.kind==='prova').map(r=>r.year)).toEqual([2027,2022]);
 expect(rows.find(r=>r.year===2027&&r.kind==='gabarito')?.notes).toMatch(/pré-recurso/);
 expect(residencyArchive.some(r=>r.exam==='famene-pb'&&r.year===2027&&r.notes.includes('declarou definitivo'))).toBe(true);
});

test('FMUSP ingresso 2027 classifica as cinco áreas uma vez e mantém as variantes apenas para consulta',()=>{
 const rows=residencySamples.filter(s=>s.exam==='fmusp'&&s.year===2026);
 expect(rows).toHaveLength(5);
 const numbers=rows.flatMap(s=>{
   const items=s.groups.flatMap(([,ns])=>ns);
   expect(items).toHaveLength(20);
   return items;
 });
 expect(numbers.sort((a,b)=>a-b)).toEqual(Array.from({length:100},(_,i)=>i+1));
 const docs=residencyArchive.filter(r=>r.exam==='fmusp'&&r.year===2026);
 expect(docs.filter(d=>d.kind==='prova').map(d=>d.link.match(/prova-(AD[123])/u)?.[1])).toEqual(['AD1','AD2','AD3']);
 expect(docs.find(d=>d.kind==='gabarito')?.notes).toContain('preliminar');
 expect(publicOfficialSheets('fmusp').some(s=>s.edition==='2026')).toBe(false);
});
