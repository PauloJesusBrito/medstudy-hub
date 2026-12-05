import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync('build/core.js','utf8'),ctx);const core=ctx.MSHCore;
const catalog=JSON.parse(fs.readFileSync('src/content/catalog.json'));const topics=catalog.order.map(id=>JSON.parse(fs.readFileSync('src/content/topics/'+id+'.json')));
const baseline=topics.filter(t=>Number.isInteger(t.legacyIndex)&&t.legacyIndex<25).sort((a,b)=>a.legacyIndex-b.legacyIndex);
const plain=x=>JSON.parse(JSON.stringify(x));
const memory=(initial={})=>{const m=new Map(Object.entries(initial));return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),m}};
const sample={choice:2,correct:true},date='2026-12-03T12:00:00.000Z';
test('conteúdo original: 25 capítulos, 167 questões, 47 comentários completos, 168 seções, 115 tratamentos, 99 cartões, 25 casos',()=>{assert.equal(baseline.length,25);assert(baseline.flatMap(t=>t.questions).length>=167);assert(baseline.flatMap(t=>t.questions).filter(q=>q.editorial).length>=47);assert(baseline.flatMap(t=>t.sections).length>=168);assert(baseline.flatMap(t=>t.drugs).length>=115);assert(baseline.flatMap(t=>t.flashcards).length>=99);assert.equal(baseline.filter(t=>t.case).length,25);assert.equal(new Set(baseline.map(t=>t.area)).size,10)});
test('todos os gabaritos têm 4 opções, resposta e IDs únicos',()=>{const ids=new Set();for(const t of topics){for(const x of [t,...t.questions,...t.flashcards]){assert(!ids.has(x.id));ids.add(x.id)}for(const q of t.questions){assert.equal(q.options.length,4);assert(q.answer>=0&&q.answer<=3);if(q.editorial)assert.equal(q.editorial.why.length,4)}}});
test('adaptador reconstrói biblioteca e gabaritos originais',()=>{const x=core.toLegacy({topics,areas:catalog.areas,evidenceUpdates:catalog.evidenceUpdates});assert.equal(x.topics.length,topics.length);assert.equal(Object.keys(x.editorial31).length,topics.flatMap(t=>t.questions).filter(q=>q.editorial).length);for(let i=0;i<topics.length;i++){assert.equal(x.topics[i][0],topics[i].title);assert.deepEqual(plain(x.topics[i][3].map(question=>question[1])),topics[i].questions.map(question=>question.options[question.answer]))}});
test('salvamento usa ID estável e preserva progresso após inversão da ordem de capítulos',()=>{const m=memory();const s=core.createStorage(m,topics);s.set('cmA_quiz_v2',{'0_0':sample});s.set('cmA_notes_v1',{'0':'minha nota'});s.set('msh_attempts_3',[{key:'0_0',...sample,date,seconds:15,mode:'study'}]);s.set('cmA_card_progress_v1',{'0_0':{next:date,interval:1}});const stable=s.exportBackup().state;assert.equal(stable.cmA_quiz_v2[topics[0].questions[0].id].choice,2);const rev=core.createStorage(m,[...topics].reverse()),newIndex=topics.length-1;assert.deepEqual(plain(rev.get('cmA_quiz_v2',{})),{[newIndex+'_0']:sample});assert.equal(rev.get('cmA_notes_v1',{})[newIndex],'minha nota');assert.equal(rev.get('msh_attempts_3',[])[0].key,newIndex+'_0');assert.equal(rev.get('cmA_card_progress_v1',{})[newIndex+'_0'].interval,1)});
test('migração de backup v3 utiliza índice histórico, não a ordem atual',()=>{const s=core.createStorage(memory(),[...baseline].reverse());s.importBackup({version:1,mshVersion:3,quizState:{'0_0':sample},readState:{'0':true},attempts3:[{key:'0_0',...sample,date,seconds:0,mode:'chapter'}]});assert.deepEqual(plain(s.get('cmA_quiz_v2',{})),{'24_0':sample});assert.equal(s.get('cmA_read_v2',{})['24'],true);assert.equal(s.get('msh_attempts_3',[]).length,1)});
test('restauração v4 é portátil entre instâncias',()=>{const a=core.createStorage(memory(),topics);a.set('msh_flags_3',{'12_0':true});a.set('cmA_read_v2',{'2':true});const b=core.createStorage(memory(),topics);b.importBackup(plain(a.exportBackup()));assert.deepEqual(plain(a.exportBackup().state),plain(b.exportBackup().state))});
test('backup inválido é recusado sem apagar progresso',()=>{const s=core.createStorage(memory(),topics);s.set('cmA_notes_v1',{'0':'preservar'});assert.throws(()=>s.importBackup({version:4,format:'medstudy-stable-ids',state:{cmA_quiz_v2:{foo:null}}}),/Estado inválido/);assert.equal(s.get('cmA_notes_v1',{})['0'],'preservar');assert.throws(()=>s.importBackup({version:1,mshVersion:3,customModules:[{}]}),/módulos adicionais/)});
test('armazenamento indisponível permite exportar progresso da sessão',()=>{const s=core.createStorage({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}},topics);s.set('cmA_quiz_v2',{'0_0':sample});assert(s.failed());assert.equal(s.exportBackup().state.cmA_quiz_v2[topics[0].questions[0].id].choice,2)});
test('painel vazio não produz percentuais fictícios',()=>{const a=core.learningAnalytics(topics,{},[]);assert.equal(a.answered,0);assert.equal(a.accuracy,null);assert.equal(a.priority,null);assert.equal(a.areas.length,new Set(topics.map(t=>t.area)).size)});
test('painel separa tentativas de questões distintas e calcula acerto inicial e final',()=>{const attempts=[{key:'0_0',choice:0,correct:false,date,seconds:20,mode:'study'},{key:'0_0',choice:2,correct:true,date,seconds:10,mode:'study'},{key:'1_0',choice:0,correct:false,date,seconds:null,mode:'chapter'}];const a=core.learningAnalytics(topics,{},attempts);assert.equal(a.totalAttempts,3);assert.equal(a.answered,2);assert.equal(a.correct,1);assert.equal(a.incorrect,1);assert.equal(a.accuracy,50);assert.equal(a.firstAttemptAccuracy,0);assert.equal(a.averageSeconds,15);assert.equal(a.weekly[0].attempts,3);assert.equal(a.priority,null)});
test('prioridade de revisão exige amostra mínima',()=>{const answers={};for(let i=0;i<5;i++)answers['0_'+i]={choice:0,correct:false};const a=core.learningAnalytics(topics,answers,[]);assert.equal(a.priority.name,'Clínica Médica / Pneumologia');assert.equal(a.priority.answered,5);assert.equal(a.priority.accuracy,0)});

test('reordenar questões dentro do capítulo preserva a resposta por ID',()=>{const t=topics[0],m=memory(),s=core.createStorage(m,topics);s.set('cmA_quiz_v2',{'0_0':sample});const changed=[{...t,questions:[...t.questions].reverse()},...topics.slice(1)];const b=core.createStorage(m,changed);assert.deepEqual(plain(b.get('cmA_quiz_v2',{})),{['0_'+(t.questions.length-1)]:sample})});

test('sessão salva acompanha IDs estáveis e sai no backup sem revelar gabaritos novos',()=>{
  const m=memory(),repo=core.createStorage(m,topics),q=topics.flatMap(t=>t.questions).slice(0,2);
  const run={source:'web',ids:q.map(x=>x.id),choices:[{choice:1,correct:false}]};
  repo.set('msh_study_run',run);
  assert.deepEqual(plain(core.createStorage(m,[...topics].reverse()).get('msh_study_run',null)),run);
  assert.deepEqual(plain(repo.exportBackup().state.msh_study_run),run);
  assert.throws(()=>repo.importBackup({version:4,format:'medstudy-stable-ids',state:{msh_study_run:{...run,ids:['unknown']}}}),/Estado inválido/);
});

test('atividade recente não exibe correção de simulado em andamento',()=>{
  const entries=[
    {key:'0_0',date:'2026-12-05',choice:0,correct:false,mode:'study'},
    {key:'0_0',date:'2026-12-06',choice:1,correct:true,mode:'study'},
    {key:'0_1',date:'2026-12-07',choice:1,correct:false,mode:'study'},
    {key:'1_0',date:'2026-12-08',choice:1,correct:true,mode:'exam'},
  ];
  const info=core.recentPractice(entries);
  assert.equal(info.topic,0);assert.equal(info.latest.key,'0_1');assert.equal(info.total,2);assert.equal(info.correct,1);
});
