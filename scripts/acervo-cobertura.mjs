import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const fromRoot = (path) => new URL('../' + path, import.meta.url);
const read = (path) => JSON.parse(readFileSync(fromRoot('legacy/src/content/' + path), 'utf8'));
const manifest = read('drive-inventory.json');
const catalog = read('catalog.json');
const topics = catalog.order.map(id => read('topics/' + id + '.json'));
const lookup = new Map(manifest.collections.flatMap(c => c.files.map(f => [f.id, f])));
const referenced = new Map();
for (const chapter of topics) {
  for (const row of chapter.provenance?.sourceCoverage ?? []) {
    if (!chapter.provenance.acervoConsultado || !lookup.has(row.driveFileId)) continue;
    if (!row.scope?.trim() || !/^textual-(partial|full)$/.test(row.status)) continue;
    if (!referenced.has(row.driveFileId)) referenced.set(row.driveFileId, []);
    referenced.get(row.driveFileId).push(chapter.id);
  }
}
const folders = new Map();
const all = new Map();
for (const c of manifest.collections) {
  const isPractice = /^(banco|cadernos de quest)/i.test(c.title);
  for (const f of c.files) {
    const folder = f.path[0] || '(raiz da coleção)';
    const key = JSON.stringify([c.id,folder]);
    if (!folders.has(key)) folders.set(key,{ title: c.title, folder, isPractice, files: new Map() });
    folders.get(key).files.set(f.id,f);
    all.set(f.id,{ file:f, isPractice });
  }
}
// Os seis PDFs deste grupo foram comparados pelo texto extraído com os
// correspondentes do grupo de referência. Não atribuir nova leitura ao espelho.
const verifiedTextMirrors = new Map([
  [JSON.stringify(['Pneumologia 🫁', '1 Derrame Pleural']), 'Duplicata textual conferida; ver Pneumologia-extensivo / 9. Derrame pleural'],
]);
const getMirrorStatus = (title, folder) => verifiedTextMirrors.get(JSON.stringify([title,folder]));
const rows=[...folders.values()].sort((a,b)=>a.title.localeCompare(b.title,'pt-BR')||a.folder.localeCompare(b.folder,'pt-BR')).map(({title,folder,isPractice,files})=>{
  const covered=[...files.keys()].filter(id=>referenced.has(id));
  return [title,folder,isPractice?'Prática':'Estudo',files.size,covered.length,[...new Set(covered.flatMap(id=>referenced.get(id)))].sort().join(' '),isPractice?'Provas vinculadas':(getMirrorStatus(title,folder)??'Estudo por conferir ou ampliar')];
});
const totals={
  collections:manifest.collections.length,files:all.size,study:[...all.values()].filter(x=>!x.isPractice).length,
  practice:[...all.values()].filter(x=>x.isPractice).length,groupsStudy:rows.filter(r=>r[2]==='Estudo').length,
  groupsPractice:rows.filter(r=>r[2]==='Prática').length, groupsWithReading:rows.filter(r=>r[2]==='Estudo'&&r[4]>0).length,
  groupsTextMirrors:rows.filter(r=>getMirrorStatus(r[0],r[1])).length,
  directReadingDocuments:referenced.size,chapters:topics.length,questions:topics.reduce((acc,x)=>acc+x.questions.length,0),
};
const output = process.argv[2];
if (output) {
  mkdirSync(output,{recursive:true});
  const headers=['Coleção','Grupo de trabalho','Tipo','Arquivos','Fontes com leitura registrada','Capítulos vinculados à leitura','Situação'];
  const field=v=>'"'+String(v).replaceAll('"','""')+'"';
  writeFileSync(join(output,'Fila_de_integracao_do_acervo.csv'),'\ufeff'+[headers,...rows].map(row=>row.map(field).join(';')).join('\r\n')+'\r\n');
}
console.log(JSON.stringify(totals,null,2));
