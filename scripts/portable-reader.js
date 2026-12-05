function offlineSpecialties(area) {
  const id = offlineGroups.flatMap(group => group.areas).find(entry => entry.name === area)?.id;
  return [...new Set([
    ...listTopics32(area).map(entry => entry.spec),
    ...offlineCatalog.filter(group => group.area === id).map(group => group.specialty),
  ])].sort((a,b)=>a.localeCompare(b,'pt-BR'));
}

function offlineCollectionTiles(groups) {
  return '<div class="offline-tiles">'+groups.map(group=>
    '<article class="offline-tile"><h4>'+esc(group.title)+'</h4><p class="small">'+group.files.length+' materiais</p><button class="action" data-collection="'+offlineCatalog.indexOf(group)+'">Ver materiais</button></article>').join('')+'</div>';
}

function offlinePreviewUrl(file) {
  const id = encodeURIComponent(file.id);
  return file.mime === 'application/vnd.google-apps.document'
    ? 'https://docs.google.com/document/d/'+id+'/preview'
    : 'https://drive.google.com/file/d/'+id+'/preview';
}

function offlineAreaPath(area, specialty) {
  setPortableView('library');
  const allAreas = offlineGroups.flatMap(group => group.areas);
  const row = allAreas.find(entry => entry.name === area);
  const chaptersHere = listTopics32(area, specialty);
  current = -1;
  reviewReturn32 = false;
  if (!area) {
    content.innerHTML = '<h2>Áreas de Estudo</h2>' + offlineGroups.map(group =>
      '<section class="section"><h3>'+esc(group.title)+'</h3><div class="offline-tiles">'+group.areas.map(entry=>{
        const index=allAreas.indexOf(entry);
        const total=listTopics32(entry.name).length;
        return '<article class="offline-tile"><h4>'+esc(entry.name)+'</h4><p>'+esc(entry.description)+'</p><p class="small">'+total+' '+(total===1?'capítulo publicado':'capítulos publicados')+'</p><button class="action primary" data-area="'+index+'">Ver especialidades</button></article>';
      }).join('')+'</div></section>').join('');
    content.querySelectorAll('[data-area]').forEach(button=>button.addEventListener('click',()=>library(allAreas[Number(button.dataset.area)].name)));
  } else if (row && !specialty) {
    const specs=offlineSpecialties(area);
    content.innerHTML='<button class="action" onclick="library()">Áreas de Estudo</button><h2>'+esc(area)+'</h2><p class="subtitle">'+esc(row.description)+'</p><section class="section"><h3>Especialidades</h3><div class="offline-tiles">'+specs.map((spec,index)=>
      '<article class="offline-tile"><h4>'+esc(spec)+'</h4><p class="small">'+listTopics32(area,spec).length+' capítulos</p><button class="action primary" data-specialty="'+index+'">Ver capítulos e materiais</button></article>').join('')+'</div></section>';
    content.querySelectorAll('[data-specialty]').forEach(button=>button.addEventListener('click',()=>library(area,specs[Number(button.dataset.specialty)])));
  } else {
    content.innerHTML='<div class="bread32"><button class="action" onclick="library()">Áreas de Estudo</button><button class="action" id="offlineAreaBack">'+esc(area)+'</button></div><h2>'+esc(specialty)+'</h2><section class="section"><h3>Capítulos publicados</h3>'+chaptersHere.map(({t,i})=>
      '<article class="library-row topic32"><div><h4>'+esc(t[0])+'</h4><p class="small">'+esc(t[1])+'</p></div><button class="action primary" onclick="openStudy32('+i+')">Estudar teoria</button></article>').join('')+'</section>';
    document.getElementById('offlineAreaBack').addEventListener('click',()=>library(area));
    const sources = offlineCatalog.filter(group => group.area === row?.id && group.specialty === specialty);
    if (sources.length) {
      content.insertAdjacentHTML('beforeend','<section class="section"><h3>Materiais do Drive</h3>'+offlineCollectionTiles(sources)+'</section>');
      content.querySelectorAll('[data-collection]').forEach(button=>button.addEventListener('click',()=>showOfflineCatalog(Number(button.dataset.collection))));
    }
  }
  renderNav(); goTop3();
}
library=function(area='',specialty=''){offlineAreaPath(area,specialty)};
const offlineChapter=show;
show=function(i){
  setPortableView('library');
  offlineChapter(i);
  if(!topicRecords[i])return;
  const quiz=document.getElementById('quiz'+i);
  if(quiz)quiz.hidden=true;
  content.querySelector('.chapter-toc a[href="#quiz'+i+'"]')?.remove();
};
function setPortableView(view) {
  document.querySelectorAll('.main-nav [data-view]').forEach(link=>{
    if (link.dataset.view === view) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
}

const offlineBank=bank;
bank=function(preset){
  setPortableView('bank');
  const result=offlineBank(preset);
  content.querySelector('h2')?.insertAdjacentHTML('afterend',`<p><button class="action" onclick="showOfflineCatalog(-1,true)">Consultar provas do Drive</button> <button class="action" onclick="bank('erros')">Meus erros</button></p>`);
  return result;
};

function showPortableDashboard() {
  current=-1;
  setPortableView('dashboard');
  const featured=topicRecords.findIndex(topic=>topic.id==='derrame-pleural');
  const studied=Object.values(readState).filter(Boolean).length;
  const answered=Object.values(quizState);
  const score=answered.length ? Math.round(100*answered.filter(answer=>answer.correct).length/answered.length)+'%' : '—';
  content.innerHTML=`<div class="portable-dashboard">
    <section class="home-intro">
      <div>
        <p class="eyebrow">Biblioteca médica digital</p>
        <h1>O seu caderno de medicina.</h1>
        <p class="lede">Estude por especialidade, pratique com questões comentadas e confira as fontes de cada capítulo.</p>
        <div class="actions">
          <button class="button" onclick="library()">Explorar áreas de estudo</button>
          <button class="button secondary" onclick="bank()">Abrir banco de questões</button>
        </div>
      </div>
      <aside class="featured">
        <p class="eyebrow">Pneumologia · Capítulo em destaque</p>
        <h2>Derrame pleural</h2>
        <p>Interpretação do líquido pleural, investigação etiológica e raciocínio clínico.</p>
        <div class="featured-stats"><span><strong>${topics[featured][3].length}</strong> questões</span><span><strong>${1+(topicRecords[featured].additionalCases?.length??0)}</strong> casos</span></div>
        <a href="#derrame-pleural" onclick="openStudy32(${featured});return false">Abrir capítulo <span aria-hidden="true">→</span></a>
      </aside>
    </section>
    <dl class="catalog-summary">
      <div><dt>Capítulos</dt><dd>${portableReport.chapters}</dd></div>
      <div><dt>Questões</dt><dd>${portableReport.questions}</dd></div>
      <div><dt>Casos clínicos</dt><dd>${portableReport.cases}</dd></div>
    </dl>
    <section class="section">
      <div class="section-heading"><h2>Seu progresso</h2><span>${storage4.failed()?'Armazenamento indisponível':'Salvo neste navegador'}</span></div>
      <div class="progress-summary">
        <div><strong>${studied}/${portableReport.chapters}</strong><span>capítulos estudados</span></div>
        <div><strong>${answered.length}</strong><span>questões respondidas</span></div>
        <div><strong>${score}</strong><span>acertos na última resposta</span></div>
      </div>
    </section>
    <section class="backup-panel">
      <h2>Backup do progresso</h2>
      <p>Transfira seu progresso da edição anterior ou entre navegadores.</p>
      <div class="actions">
        <button class="button secondary" onclick="exportBackup()">Exportar backup</button>
        <label class="button secondary file-label">Selecionar backup<input type="file" accept=".json,application/json" onchange="importBackup(this.files[0])"/></label>
      </div>
    </section>
    <section class="section">
      <h2>Ferramentas de estudo</h2>
      <div class="actions">
        <button class="button secondary" onclick="stats3()">Desempenho</button>
        <button class="button secondary" onclick="showCases()">Casos clínicos</button>
        <button class="button secondary" onclick="showCards()">Flashcards</button>
        <button class="button secondary" onclick="showTopicManager()">Novo tema</button>
      </div>
    </section>
  </div>`;
}

const offlineDashboard=showPage;
showPage=function(page){
  if (page==='dashboard') showPortableDashboard();
  else offlineDashboard(page);
};
function showOfflineCatalog(index=-1, requestedScope=null, queryText=''){
  const params=new URLSearchParams(location.search);
  const directCatalog=location.pathname.startsWith('/cientifica/acervo');
  if (index < 0 && directCatalog && requestedScope===null) index=offlineCatalog.findIndex(group=>group.id===params.get('colecao'));
  let scope=requestedScope===true?'questoes':(requestedScope ?? (directCatalog ? params.get('tipo') : '')) || '';
  if(scope!=='estudo' && scope!=='questoes') scope='';
  const isPractice=group=>group.specialty==='Questões e provas';
  const picked=offlineCatalog[index];
  if (picked && scope && isPractice(picked)!==(scope==='questoes')) scope='';
  const available=offlineCatalog.filter(group=>!scope||isPractice(group)===(scope==='questoes'));
  setPortableView(scope==='questoes'?'bank':'science');
  current=-1;
  const count=groups=>groups.reduce((sum,group)=>sum+group.files.length,0);
  const sets=[['','Todo o acervo',offlineCatalog],['estudo','Materiais de estudo',offlineCatalog.filter(group=>!isPractice(group))],['questoes','Provas e questões',offlineCatalog.filter(isPractice)]];
  content.innerHTML='<h2>'+(picked?esc(picked.title):scope==='questoes'?'Provas e questões do Drive':'Acervo de referência')+'</h2><p class="subtitle">'+available.length+' coleções · '+count(available).toLocaleString('pt-BR')+' arquivos catalogados; conferido em '+offlineAudit.date.split('-').reverse().join('/')+'. Os originais ficam no Drive; abrir ou pré-visualizar requer internet e permissão.</p><nav class="action-row" aria-label="Tipo de material">'+sets.map(([key,title,groups])=>'<button type="button" class="action" data-scope="'+key+'" aria-pressed="'+(scope===key)+'">'+title+' ('+count(groups).toLocaleString('pt-BR')+')</button>').join('')+'</nav><form id="offlineCatalogForm" class="toolbox"><label for="offlineCollection">Coleção</label><select class="field" id="offlineCollection"><option value="">Todas as coleções</option>'+available.map(group=>'<option value="'+offlineCatalog.indexOf(group)+'">'+esc(group.title)+'</option>').join('')+'</select><label for="offlineTerm">Título ou subpasta</label><input id="offlineTerm" class="field" type="search"><button class="action primary">Buscar materiais</button></form><div id="offlineMaterialPreview"></div><div id="offlineCatalogResults"></div>';
  const results=document.getElementById('offlineCatalogResults');
  const collection=document.getElementById('offlineCollection');
  const query=document.getElementById('offlineTerm');
  content.querySelectorAll('[data-scope]').forEach(button=>button.addEventListener('click',()=>showOfflineCatalog(-1,button.dataset.scope,query.value)));
  let matched=[];
  function renderPage(page){
    const length=40,pages=Math.max(1,Math.ceil(matched.length/length));
    document.getElementById('offlineMaterialPreview').replaceChildren();
    results.innerHTML='<p role="status">'+matched.length+' materiais encontrados</p>'+matched.slice((page-1)*length,page*length).map(({file,group},index)=>
      '<article class="topic-list offline-source"><a href="'+esc(file.url)+'" target="_blank" rel="noopener noreferrer">'+esc(file.title)+'</a> <button class="action" data-material="'+((page-1)*length+index)+'">Prévia no Hub</button><p class="small">'+esc([group,...file.path].join(' / '))+'</p></article>').join('')+
      (pages>1?'<div class="action-row">'+(page>1?'<button class="action" data-page="'+(page-1)+'">Página anterior</button>':'')+'<span>Página '+page+' de '+pages+'</span>'+(page<pages?'<button class="action" data-page="'+(page+1)+'">Próxima página</button>':'')+'</div>':'');
    results.querySelectorAll('[data-material]').forEach(button=>button.addEventListener('click',()=>{
      const file=matched[Number(button.dataset.material)].file;
      const preview=document.getElementById('offlineMaterialPreview');
      preview.innerHTML='<section class="section"><h3>'+esc(file.title)+'</h3><p><a href="'+esc(file.url)+'" target="_blank" rel="noopener noreferrer">Abrir no Drive</a> · <button class="action" id="closeOfflinePreview">Fechar prévia</button></p><iframe class="drive-preview" src="'+esc(offlinePreviewUrl(file))+'" title="'+esc(file.title)+'" allowfullscreen></iframe></section>';
      document.getElementById('closeOfflinePreview').addEventListener('click',()=>{preview.replaceChildren();button.focus();});
      preview.scrollIntoView();
    }));
    results.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>{renderPage(Number(button.dataset.page));results.scrollIntoView()}));
  }
  document.getElementById('offlineCatalogForm').addEventListener('submit',event=>{
    event.preventDefault();
    const term=normalized32(query.value.trim());
    const groups=collection.value===''?available:[offlineCatalog[Number(collection.value)]];
    matched=groups.flatMap(group=>group.files.filter(file=>normalized32([group.title,file.title,...file.path].join(' ')).includes(term)).map(file=>({file,group:group.title})));
    renderPage(1);
  });
  results.innerHTML=offlineCollectionTiles(available);
  results.querySelectorAll('[data-collection]').forEach(button=>button.addEventListener('click',()=>{collection.value=button.dataset.collection;document.getElementById('offlineCatalogForm').requestSubmit()}));
  if(index>=0)collection.value=String(index);
  query.value=queryText || (directCatalog ? params.get('busca') : '') || '';
  if(index>=0||query.value)document.getElementById('offlineCatalogForm').requestSubmit();
  if(directCatalog && params.get('material')){
    const target=matched.findIndex(({file})=>file.id===params.get('material'));
    if(target>=0){
      renderPage(Math.floor(target/40)+1);
      results.querySelector('[data-material="'+target+'"]')?.click();
    }
  }
  goTop3();
}
const offlineScience=showScienceRegistry;
showScienceRegistry=function(selectedIndex=null){
  setPortableView('science');
  offlineScience(selectedIndex);
  content.querySelector('h2')?.insertAdjacentHTML('afterend','<p><button class="action" onclick="showOfflineCatalog()">Consultar acervo do Drive</button></p>');
};
function openPortableRoute(){
  const parts=location.pathname.split('/').filter(Boolean);
  const params=new URLSearchParams(location.search);
  const slug=value=>normalized32(value).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const idx=id=>topicRecords.findIndex(topic=>topic.id===id);
  if(parts[0]==='pratica'||parts[0]==='questoes'){
    const index=idx(params.get('tema'));
    if(index>=0){bankForTopic32(index);return;}
    bank();
    if (params.get('formato')==='casos') { document.getElementById('bReview').value='vignette'; bankCount(); }
    const area=offlineGroups.flatMap(group=>group.areas).find(item=>item.id===params.get('area'));
    if(area){document.getElementById('bArea').value=area.name;bankSpecs();}
    const specialty=document.getElementById('bSpec');
    const match=[...specialty.options].find(item=>slug(item.value)===params.get('especialidade'));
    if(match){specialty.value=match.value;bankTopics();}
    goTop3();return;
  }
  if(parts[0]==='cientifica'){
    if(parts[1]==='acervo'){showOfflineCatalog();return;}
    const index=idx(params.get('tema'));
    showScienceRegistry(index<0?null:index);
    if (index < 0) {
      const area=offlineGroups.flatMap(group=>group.areas).find(entry=>entry.id===params.get('area'));
      const review=params.get('revisao');
      const consultation=params.get('consulta');
      document.getElementById('scienceArea').value=area?.name??'';
      const reviewField=document.getElementById('scienceStatus');
      if ([...reviewField.options].some(option=>option.value===review)) reviewField.value=review;
      document.getElementById('scienceCoverage').value=consultation==='sim'?'yes':consultation==='nao'?'no':'';
      document.getElementById('scienceQuery').value=params.get('busca')??'';
      renderScienceRegistry();
    }
    return;
  }
  if(parts[0]==='biblioteca'&&parts[1]==='areas'){
    const area=offlineGroups.flatMap(group=>group.areas).find(item=>item.id===parts[2]);
    if(area){
      const specialty=offlineSpecialties(area.name).find(name=>slug(name)===parts[3]);
      library(area.name,specialty??'');return;
    }
  }
  if(parts[0]==='biblioteca'&&parts[1]){
    const index=idx(parts[1]);
    if(index>=0){openStudy32(index);return;}
  }
  if(parts[0]==='biblioteca'){library();return;}
  showPage('dashboard');
}
openPortableRoute();
document.getElementById('offlineStartup')?.remove();
