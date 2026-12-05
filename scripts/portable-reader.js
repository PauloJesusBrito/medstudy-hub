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
  offlineChapter(i);
  if(!topicRecords[i])return;
  const quiz=document.getElementById('quiz'+i);
  if(quiz)quiz.hidden=true;
  content.querySelector('.chapter-toc a[href="#quiz'+i+'"]')?.remove();
};
const offlineDashboard=showPage;
showPage=function(page){
  offlineDashboard(page);
  const label=content.querySelector('.kicker');
  if(label)label.textContent='MedStudy Hub · edição offline';
};
function showOfflineCatalog(index=-1, practice=false){
  const params=new URLSearchParams(location.search);
  const directCatalog=location.pathname.startsWith('/cientifica/acervo');
  if (index < 0 && directCatalog) index=offlineCatalog.findIndex(group=>group.id===params.get('colecao'));
  practice=practice || (directCatalog && params.get('tipo')==='questoes') || offlineCatalog[index]?.specialty==='Questões e provas';
  const available=offlineCatalog.filter(group=>(group.specialty==='Questões e provas')===practice);
  current=-1;
  const count=available.reduce((sum,group)=>sum+group.files.length,0);
  content.innerHTML='<h2>'+(practice?'Provas e questões do Drive':'Acervo de referência')+'</h2><p class="subtitle">'+available.length+' coleções · '+count.toLocaleString('pt-BR')+' arquivos catalogados. A prévia usa o arquivo original do Drive e depende de conexão e das permissões da sua conta.</p><form id="offlineCatalogForm" class="toolbox"><label for="offlineCollection">Coleção</label><select class="field" id="offlineCollection"><option value="">Todas as coleções</option>'+available.map(group=>'<option value="'+offlineCatalog.indexOf(group)+'">'+esc(group.title)+'</option>').join('')+'</select><label for="offlineTerm">Título ou subpasta</label><input id="offlineTerm" class="field" type="search"><button class="action primary">Buscar materiais</button></form><div id="offlineMaterialPreview"></div><div id="offlineCatalogResults"></div>';
  const results=document.getElementById('offlineCatalogResults');
  const collection=document.getElementById('offlineCollection');
  const query=document.getElementById('offlineTerm');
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
  if(directCatalog && params.get('busca'))query.value=params.get('busca');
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
    showScienceRegistry(index<0?null:index);return;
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
  library();
}
openPortableRoute();
document.getElementById('offlineStartup')?.remove();
