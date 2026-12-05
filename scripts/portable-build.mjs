import { readFile, writeFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const input = await read('../legacy/dist/MedStudy_Hub_4_4_0.html');
const { studyGroups, normalize } = await import('../src/lib/areas.ts');
const { placements } = await import('../src/lib/acervo-placements.ts');
const { collections: originalCollections } = JSON.parse(await read('../legacy/src/content/drive-inventory.json'));
const collections = originalCollections.map(collection => {
  const placement = placements.find(entry => normalize(collection.title).startsWith(entry.startsWith));
  return { ...collection, area: placement?.area ?? null, specialty: placement?.specialty ?? 'Classificação pendente' };
});
const files = collections.flatMap(group => group.files);
const driveAudit = JSON.parse(await read('../legacy/src/content/drive-audit.json'));
if (!files.every(file => /^https:\/\/(?:drive|docs)\.google\.com\//.test(file.url))) {
  throw new Error('URL de origem inesperada no acervo');
}
const safe = value => JSON.stringify(value).replace(/</g, '\\u003c');
const report = JSON.parse(await read('../legacy/dist/content-report.json'));
report.ownerReportedReview = JSON.parse(await read('../src/lib/review-baseline.json'));
const dashboardCss = (await read('../src/app/globals.css')).split(':root {')[1].split('.filters, .chapter-filter')[0];
const utilityStyles = {
  'mx-auto w-full': 'margin-inline:auto;width:100%',
  'flex flex-wrap items-center justify-between': 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between',
  'inline-flex items-center': 'display:inline-flex;align-items:center',
  'inline-grid place-items-center': 'display:inline-grid;place-items:center',
  'flex flex-wrap': 'display:flex;flex-wrap:wrap',
  'flex flex-wrap items-center': 'display:flex;flex-wrap:wrap;align-items:center',
  'inline-flex items-center justify-center': 'display:inline-flex;align-items:center;justify-content:center',
  'grid items-center': 'display:grid;align-items:center',
  'grid grid-cols-3': 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr))',
  'flex flex-col-reverse': 'display:flex;flex-direction:column-reverse',
  'flex flex-wrap justify-between items-baseline': 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline',
};
const modernCss = (':root {'+dashboardCss).replace(/@apply ([^;]+);/g,(rule,classes)=>{
  if (!utilityStyles[classes]) throw new Error('Regra visual não reconhecida: '+rule);
  return utilityStyles[classes]+';';
});
const script = '<script>const portableReport='+safe(report)+';'  + 'const offlineAudit='+safe(driveAudit)+';const offlineGroups='+safe(studyGroups)+';const offlineCatalog='+safe(collections)+';'+await read('./portable-reader.js')+'</script>';
const css = '<style>.offline-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}.offline-tile{border:1px solid var(--line);padding:12px;border-radius:8px;min-width:0;background:var(--panel)}.offline-tile h4{margin:0 0 7px}.offline-tile p{margin:0 0 8px}.drive-preview{width:100%;height:70vh;min-height:320px;border:1px solid currentColor}.offline-source{overflow-wrap:anywhere}#content section[hidden]{display:none!important}.offline-access{padding:8px 12px;background:#e5ede5;color:#173b33;font-size:.9rem}.offline-access button{margin-left:.4rem}</style>';
const header = `<header class="site-header"><div class="frame header-inner">
  <a class="brand" href="#painel" onclick="showPage('dashboard');goTop3();return false" aria-label="MedStudy Hub, início"><span class="brand-symbol" aria-hidden="true">M</span>MedStudy <i>Hub</i></a>
  <nav class="main-nav" aria-label="Navegação principal">
    <a href="#painel" data-view="dashboard" onclick="showPage('dashboard');goTop3();return false">Painel</a>
    <a href="#biblioteca" data-view="library" onclick="library();return false">Áreas de Estudo</a>
    <a href="#pratica" data-view="bank" onclick="bank();return false">Banco de Questões</a>
    <a href="#cientifica" data-view="science" onclick="showScienceRegistry();return false">Central científica</a>
  </nav>
</div></header><p id="offlineStartup" role="status">Aguardando a inicialização. Se a mensagem permanecer, abra o arquivo extraído diretamente no Chrome ou Edge.</p>`;
const layoutCss = `
body { margin:0; background:var(--paper); }
.site-header { padding:0; position:static; color:var(--ink); }
.site-header a { white-space:nowrap; }
main.portable-main { display:block; margin-inline:auto; padding-block:clamp(2.25rem,6vw,5rem); }
main.portable-main > aside { display:none; }
main.portable-main > .content { margin:0; padding:0; border:0; background:none; box-shadow:none; border-radius:0; overflow:visible; }
.home-intro aside.featured { display:block; position:static; box-shadow:none; margin:0; max-height:none; overflow:visible; }
.portable-dashboard :is(h1,h2,h3,p,dl,dd) { margin-top:0; }
.portable-dashboard h1 { margin-bottom:1rem; }
.portable-dashboard .featured h2 { margin-top:.65rem; color:inherit; }
.portable-dashboard .section-heading h2 { margin:0; }
.portable-dashboard .button { font-family:inherit; }
.portable-dashboard .section:not(.home-recent) { padding:0; border:0; background:none; box-shadow:none; }
.portable-dashboard .catalog-summary,.portable-dashboard .progress-summary,.portable-dashboard .home-tools { padding:0; }
.portable-dashboard .catalog-summary dd { margin-left:0; }
.portable-dashboard .featured .eyebrow { margin-bottom:.6rem; }
#offlineStartup { padding:.7rem 1rem; }
@media (max-width:740px) {
  .home-intro { grid-template-columns:minmax(0,1fr); }
  .main-nav { gap:.15rem; }
  .main-nav a { padding-inline:.36rem; }
}
`;
const output = input.replace('<title>MedStudy Hub 4.4.0 | Biblioteca médica</title>','<title>MedStudy Hub</title>')
  .replace('</head>',css+'<style>'+modernCss+layoutCss+'</style></head>')
  .replace(/<header>[\s\S]*?<\/header>/, header)
  .replace('<main>','<main class="frame portable-main page">')
  .replace('Biblioteca / Teoria','Áreas de Estudo').replace('</body>',script+'</body>');
await writeFile(new URL('../src/generated/portable.html',import.meta.url),output);
await writeFile(new URL('../public/caderno.html',import.meta.url),output);
