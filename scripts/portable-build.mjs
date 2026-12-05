import { readFile, writeFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const input = await read('../public/caderno.html');
const { studyGroups, normalize } = await import('../src/lib/areas.ts');
const { placements } = await import('../src/lib/acervo-placements.ts');
const { collections: originalCollections } = JSON.parse(await read('../legacy/src/content/drive-inventory.json'));
const collections = originalCollections.map(collection => {
  const placement = placements.find(entry => normalize(collection.title).startsWith(entry.startsWith));
  return { ...collection, area: placement?.area ?? null, specialty: placement?.specialty ?? 'Classificação pendente' };
});
const files = collections.flatMap(group => group.files);
if (!files.every(file => /^https:\/\/(?:drive|docs)\.google\.com\//.test(file.url))) {
  throw new Error('URL de origem inesperada no acervo');
}
const safe = value => JSON.stringify(value).replace(/</g, '\\u003c');
const script = '<script>const offlineGroups='+safe(studyGroups)+';const offlineCatalog='+safe(collections)+';'+await read('./portable-reader.js')+'</script>';
const css = '<style>.offline-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}.offline-tile{border:1px solid var(--line);padding:12px;border-radius:8px;min-width:0;background:var(--panel)}.offline-tile h4{margin:0 0 7px}.offline-tile p{margin:0 0 8px}.drive-preview{width:100%;height:70vh;min-height:320px;border:1px solid currentColor}.offline-source{overflow-wrap:anywhere}#content section[hidden]{display:none!important}.offline-access{padding:8px 12px;background:#e5ede5;color:#173b33;font-size:.9rem}.offline-access button{margin-left:.4rem}</style>';
const body = '<p id="offlineStartup" class="offline-access" role="status">Aguardando a inicialização do MedStudy Hub. Se esta mensagem permanecer, extraia o ZIP e abra ABRIR_MEDSTUDY.cmd ou abra o arquivo HTML diretamente no Chrome ou Edge.</p><div class="offline-access"><button class="action" onclick="showPage(\'dashboard\');goTop3()">Painel e backup</button><button class="action" onclick="library()">Áreas de Estudo</button><button class="action" onclick="bank()">Banco de Questões</button><button class="action" onclick="showOfflineCatalog()">Materiais do Drive</button><button class="action" onclick="showOfflineCatalog(-1,true)">Provas do Drive</button></div>';
const output = input.replace('<title>MedStudy Hub 4.4.0 | Biblioteca médica</title>','<title>MedStudy Hub | Áreas de Estudo</title>')
  .replace('</head>',css+'</head>').replace('</header>','</header>'+body)
  .replace('Biblioteca / Teoria','Áreas de Estudo').replace('</body>',script+'</body>');
await writeFile(new URL('../src/generated/portable.html',import.meta.url),output);
