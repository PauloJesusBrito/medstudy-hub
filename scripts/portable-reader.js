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
    const specs=Array.from(new Set(chaptersHere.map(entry=>entry.spec))).sort((a,b)=>a.localeCompare(b,'pt-BR'));
    content.innerHTML='<button class="action" onclick="library()">Áreas de Estudo</button><h2>'+esc(area)+'</h2><p class="subtitle">'+esc(row.description)+'</p><section class="section"><h3>Especialidades</h3><div class="offline-tiles">'+specs.map((spec,index)=>
      '<article class="offline-tile"><h4>'+esc(spec)+'</h4><p class="small">'+listTopics32(area,spec).length+' capítulos</p><button class="action primary" data-specialty="'+index+'">Ver capítulos</button></article>').join('')+'</div></section>';
    content.querySelectorAll('[data-specialty]').forEach(button=>button.addEventListener('click',()=>library(area,specs[Number(button.dataset.specialty)])));
  } else {
    content.innerHTML='<div class="bread32"><button class="action" onclick="library()">Áreas de Estudo</button><button class="action" id="offlineAreaBack">'+esc(area)+'</button></div><h2>'+esc(specialty)+'</h2><section class="section"><h3>Capítulos publicados</h3>'+chaptersHere.map(({t,i})=>
      '<article class="library-row topic32"><div><h4>'+esc(t[0])+'</h4><p class="small">'+esc(t[1])+'</p></div><button class="action primary" onclick="openStudy32('+i+')">Estudar teoria</button></article>').join('')+'</section>';
    document.getElementById('offlineAreaBack').addEventListener('click',()=>library(area));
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
function showOfflineCatalog(){
  current=-1;
  const count=offlineCatalog.reduce((sum,group)=>sum+group.files.length,0);
  content.innerHTML='<h2>Acervo de referência</h2><p class="subtitle">'+offlineCatalog.length+' coleções · '+count.toLocaleString('pt-BR')+' arquivos catalogados. Os materiais originais abrem no Google Drive.</p><form id="offlineCatalogForm" class="toolbox"><label for="offlineCollection">Coleção</label><select class="field" id="offlineCollection"><option value="">Todas as coleções</option>'+offlineCatalog.map((group,index)=>'<option value="'+index+'">'+esc(group.title)+'</option>').join('')+'</select><label for="offlineTerm">Título ou subpasta</label><input id="offlineTerm" class="field" type="search"><button class="action primary">Buscar materiais</button></form><div id="offlineCatalogResults"></div>';
  const results=document.getElementById('offlineCatalogResults');
  const collection=document.getElementById('offlineCollection');
  const query=document.getElementById('offlineTerm');
  let matched=[];
  function renderPage(page){
    const length=40,pages=Math.max(1,Math.ceil(matched.length/length));
    results.innerHTML='<p role="status">'+matched.length+' materiais encontrados</p>'+matched.slice((page-1)*length,page*length).map(({file,group})=>
      '<article class="topic-list offline-source"><a href="'+esc(file.url)+'" target="_blank" rel="noopener noreferrer">'+esc(file.title)+'</a><p class="small">'+esc([group,...file.path].join(' / '))+'</p></article>').join('')+
      (pages>1?'<div class="action-row">'+(page>1?'<button class="action" data-page="'+(page-1)+'">Página anterior</button>':'')+'<span>Página '+page+' de '+pages+'</span>'+(page<pages?'<button class="action" data-page="'+(page+1)+'">Próxima página</button>':'')+'</div>':'');
    results.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>{renderPage(Number(button.dataset.page));results.scrollIntoView()}));
  }
  document.getElementById('offlineCatalogForm').addEventListener('submit',event=>{
    event.preventDefault();
    const term=normalized32(query.value.trim());
    const groups=collection.value===''?offlineCatalog:[offlineCatalog[Number(collection.value)]];
    matched=groups.flatMap(group=>group.files.filter(file=>normalized32([group.title,file.title,...file.path].join(' ')).includes(term)).map(file=>({file,group:group.title})));
    renderPage(1);
  });
  results.innerHTML='<div class="offline-tiles">'+offlineCatalog.map((group,index)=>
    '<article class="offline-tile"><h4>'+esc(group.title)+'</h4><p class="small">'+group.files.length+' materiais</p><button class="action" data-collection="'+index+'">Ver materiais</button></article>').join('')+'</div>';
  results.querySelectorAll('[data-collection]').forEach(button=>button.addEventListener('click',()=>{collection.value=button.dataset.collection;document.getElementById('offlineCatalogForm').requestSubmit()}));
  const params=new URLSearchParams(location.search);
  const collectionIndex=offlineCatalog.findIndex(group=>group.id===params.get('colecao'));
  if(collectionIndex>=0)collection.value=String(collectionIndex);
  if(params.get('busca'))query.value=params.get('busca');
  if(collectionIndex>=0||query.value)document.getElementById('offlineCatalogForm').requestSubmit();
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
      const specialty=listTopics32(area.name).find(item=>slug(item.spec)===parts[3])?.spec;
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
