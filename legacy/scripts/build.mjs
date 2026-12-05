import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const assert=(ok,message)=>{if(!ok)throw new Error(message)};
const text=v=>typeof v==='string'&&v.trim().length>0;
const url=v=>text(v)&&/^https:\/\/[^\s]+$/.test(v);
const difficulty=['Fácil','Médio','Difícil','Avançado'];
const catalog=json('src/content/catalog.json');
const topics=catalog.order.map(id=>json(`src/content/topics/${id}.json`));
const ids=new Set(),legacy=new Set();
function unique(id){assert(text(id)&&!ids.has(id),`ID duplicado ou inválido: ${id}`);ids.add(id)}
function htmlSafe(h){if(typeof h!=='string'||/<[!?]/.test(h))return false;const tags=h.match(/<\/?[A-Za-z][^>]*>/g)||[];return tags.every(tag=>/^<\/?(?:p|b|i|strong|em|ul|ol|li|h3|h4|h5|blockquote|code|table|thead|tbody|tr|td|th|hr|br|div|span)(?: class=(?:"[a-zA-Z0-9 _-]+"|'[a-zA-Z0-9 _-]+'))?\s*\/?>$/i.test(tag))&&!/<\s*\/?\s*(?:script|iframe|object|embed|svg|math)\b/i.test(h)}
const validCase = c => c && ['title','presentation','question','explanation'].every(k=>text(c[k])) &&
    Array.isArray(c.options) && c.options.length === 4 && c.options.every(text) && new Set(c.options).size === 4 &&
    Number.isInteger(c.answer) && c.answer >= 0 && c.answer < 4 &&
    (c.reference === undefined || (c.reference && text(c.reference.title) && url(c.reference.url)));
for(const [index,t] of topics.entries()){
  assert(t.schemaVersion===1&&t.id===catalog.order[index]&&/^[a-z0-9-]+$/.test(t.id),'ID/versão de capítulo inválidos');unique(t.id);
  assert(text(t.title)&&text(t.subtitle)&&text(t.area)&&text(t.specialty)&&catalog.areas.some(a=>a[0]===t.area),`Metadados inválidos: ${t.id}`);
  if(t.legacyIndex!==null){assert(Number.isInteger(t.legacyIndex)&&t.legacyIndex>=0&&!legacy.has(t.legacyIndex),`Índice legado duplicado: ${t.id}`);legacy.add(t.legacyIndex)}
  assert(Array.isArray(t.sections)&&t.sections.length&&t.sections.every(s=>text(s.title)&&htmlSafe(s.html)),`Seções inválidas/inseguras: ${t.id}`);
  assert(Array.isArray(t.drugs)&&t.drugs.every(d=>Array.isArray(d)&&d.length===5&&d.every(x=>typeof x==='string')),`Tabela farmacológica inválida: ${t.id}`);
  assert(Array.isArray(t.references)&&t.references.length&&t.references.every(r=>text(r.title)&&url(r.url)),`Referências inválidas: ${t.id}`);
  assert(Array.isArray(t.questions),`Lista de questões inválida: ${t.id}`);
  for (const q of t.questions) {
    unique(q.id);
    assert(q.id.startsWith(t.id+':q') && text(q.stem) && q.options?.length === 4 && q.options.every(text) &&
      new Set(q.options).size === 4 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 &&
      text(q.explanation) && difficulty.includes(q.difficulty), `Questão inválida: ${q.id}`);
    assert(['legacy','editorial'].includes(q.review), `Status inválido: ${q.id}`);
    if (q.review === 'editorial') {
      const e = q.editorial;
      assert(e && e.answer === q.answer && JSON.stringify(e.options) === JSON.stringify(q.options) &&
        e.why?.length === 4 && e.why.every(text) && text(e.key) && text(e.ref) && url(e.url), `Justificativa incompleta: ${q.id}`);
      assert(e.format === undefined || e.format === 'clinical-vignette', `Formato editorial inválido: ${q.id}`);
      if (e.format === 'clinical-vignette') {
        const paragraphs = q.stem.trim().split(/\n\s*\n/u);
        const words = value => value.trim().split(/\s+/u).length;
        assert(paragraphs.length >= 2 && words(paragraphs[0]) >= 30 && paragraphs.at(-1).endsWith('?') &&
          e.stem === q.stem && e.level === q.difficulty && q.explanation === e.why[q.answer] &&
          new Set(e.why.map(reason => reason.trim().toLowerCase())).size === 4 &&
          e.why.every(reason => words(reason) >= 17) && /^\d{4}-\d{2}-\d{2}$/.test(e.checkedOn ?? ''),
          `Vinheta ou justificativas abaixo do padrão editorial: ${q.id}`);
      }
    } else assert(!q.editorial, `Status editorial inconsistente: ${q.id}`);
  }
  assert(Array.isArray(t.flashcards),`Flashcards inválidos: ${t.id}`);for(const f of t.flashcards){unique(f.id);assert(f.id.startsWith(t.id+':f')&&text(f.question)&&text(f.answer),`Flashcard inválido: ${f.id}`)}
  assert(t.case === null || validCase(t.case), `Caso clínico inválido: ${t.id}`);
  assert(t.additionalCases === undefined || (Array.isArray(t.additionalCases) && t.additionalCases.every(validCase)),
    `Casos clínicos adicionais inválidos: ${t.id}`);
  assert(t.provenance&&typeof t.provenance==='object',`Proveniência ausente: ${t.id}`);
}
// Unlisted topic files are rejected so content is not silently omitted.
const listed=new Set(catalog.order.map(id=>id+'.json'));for(const f of fs.readdirSync('src/content/topics'))if(f.endsWith('.json'))assert(listed.has(f),`Capítulo fora do manifesto: ${f}`);
const tsc=spawnSync(process.platform==='win32'?'tsc.cmd':'tsc',['-p','tsconfig.json'],{stdio:'inherit',shell:process.platform==='win32'});if(tsc.status!==0)throw new Error('TypeScript não compilado. Instale as dependências de desenvolvimento ou use tsc global.');
const core=read('build/core.js');const data=`const MSH_DATA=${JSON.stringify({topics,areas:catalog.areas,evidenceUpdates:catalog.evidenceUpdates}).replace(/</g,'\\u003c')};\n`;
const ui=fs.readdirSync('src/ui').filter(x=>/^\d.*\.js$/.test(x)).sort().map(x=>'\n// '+x+'\n'+read('src/ui/'+x)).join('\n');
const script=core+'\n'+data+'\n'+ui;
const styles=read('src/ui/styles.css');const shell=read('src/ui/shell.html');
assert(shell.includes('<!--SCRIPTS-->')&&shell.includes('<!--STYLES-->'),'Marcadores ausentes');
const inline=shell.replace('<!--STYLES-->','<style>'+styles+'</style>').replace('<!--SCRIPTS-->','<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>');
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/MedStudy_Hub_4_4_0.html',inline);fs.writeFileSync('dist/app.js',script);fs.writeFileSync('dist/styles.css',styles);
const index=shell.replace('<!--STYLES-->','<link rel="stylesheet" href="styles.css"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#163A35">').replace('<!--SCRIPTS-->','<script src="app.js"></script><script>if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(console.warn);</script>');fs.writeFileSync('dist/index.html',index);
const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#163a35"/><path fill="none" stroke="#f7f8f5" stroke-width="20" stroke-linejoin="round" d="M256 160q-76-43-150-12v200q74-31 150 12 76-43 150-12V148q-74-31-150 12v200"/><path stroke="#c09556" stroke-width="18" d="M306 204h54m-27-27v54"/></svg>';fs.writeFileSync('dist/icon.svg',icon);
fs.writeFileSync('dist/manifest.webmanifest',JSON.stringify({name:'MedStudy Hub',short_name:'MedStudy',start_url:'./index.html',scope:'./',display:'standalone',background_color:'#f7f8f5',theme_color:'#163A35',icons:[{src:'icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'}]},null,2));
const hash=createHash('sha256').update(script+styles+index).digest('hex').slice(0,12);fs.writeFileSync('dist/sw.js',`const NAME='msh-${hash}';\nconst FILES=['./index.html','./app.js','./styles.css','./manifest.webmanifest','./icon.svg'];\nself.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('msh-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));\nself.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./index.html'):Response.error())))});`);
const counts={chapters:topics.length,questions:topics.reduce((n,t)=>n+t.questions.length,0),editorialQuestions:topics.reduce((n,t)=>n+t.questions.filter(q=>q.editorial).length,0),sections:topics.reduce((n,t)=>n+t.sections.length,0),drugs:topics.reduce((n,t)=>n+t.drugs.length,0),flashcards:topics.reduce((n,t)=>n+t.flashcards.length,0),cases:topics.reduce((n,t)=>n+Number(!!t.case)+(t.additionalCases?.length??0),0)};fs.writeFileSync('dist/content-report.json',JSON.stringify(counts,null,2));console.log('Build',hash,counts);
