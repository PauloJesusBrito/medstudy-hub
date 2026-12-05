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
  if(row&&!specialty&&chaptersHere.length){
    const areaMaterials=offlineCatalog.filter(group=>group.area===row.id).reduce((sum,group)=>sum+group.files.length,0);
    content.querySelector('h2')?.insertAdjacentHTML('afterend', '<p class="subtitle">'+chaptersHere.length+' capítulos publicados'+(areaMaterials?' · '+areaMaterials.toLocaleString('pt-BR')+' materiais de referência no Drive':'')+'</p><p><a href="#capitulos-da-area">Ir direto aos capítulos</a></p>');
    content.insertAdjacentHTML('beforeend','<section class="section" id="capitulos-da-area"><h3>Capítulos da área</h3>'+
      chaptersHere.map(({t,i})=>'<article class="library-row"><div><h4>'+esc(t[0])+'</h4><p class="small">'+esc(t[1])+'</p></div><button class="action primary" data-area-chapter="'+i+'">Estudar teoria</button></article>').join('')+'</section>');
    content.querySelectorAll('[data-area-chapter]').forEach(button=>button.addEventListener('click',()=>openStudy32(Number(button.dataset.areaChapter))));
  }
  renderNav(); goTop3();
}
library=function(area='',specialty=''){offlineAreaPath(area,specialty)};
const offlineChapter=show;
show=function(i){
  setPortableView('library');
  offlineChapter(i);
  if(!topicRecords[i])return;
  const base=topicRecords[i].provenance?.sourceCoverage;
  const sources=Array.isArray(base) ? base.filter(item=>item&&typeof item.title==='string'&&typeof item.scope==='string'&&/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view(?:[?#].*)?$/.test(item.url)) : [];
  if(sources.length){
    document.getElementById('refs'+i)?.insertAdjacentHTML('beforebegin','<section class="section" id="base-do-drive"><h3>Base consultada no Drive</h3><p>O capítulo é uma síntese original. O material de origem abre separadamente e exige sua permissão.</p><ul class="sources">'+sources.map(item=>'<li><a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">'+esc(item.title)+'</a><p>'+esc(item.scope)+'</p></li>').join('')+'</ul></section>');
  }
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

const portableTools = [
  ['simulados','Simulados','Faça uma sessão com a correção só no final.'],
  ['flashcards','Flashcards','Revise com repetição espaçada.'],
  ['erros','Caderno de erros','Repratique questões que você errou.'],
  ['favoritos','Favoritos','Volte aos capítulos e questões que salvou.'],
  ['notas','Anotações','Releia as notas dos seus capítulos.'],
  ['desempenho','Desempenho','Veja seus acertos por tema e especialidade.'],
];
function savedPortableRun() {
  const run=safeGet('msh_study_run',null);
  return run && run.choices.length<run.ids.length ? run : null;
}
function savePortableRun(){
  if(mode3!=='study'||!session3.length)return;
  const ids=session3.map(x=>topicRecords[x.i].questions[x.j].id);
  const choices=Object.values(choices3).map(({choice,correct})=>({choice,correct}));
  save('msh_study_run',{source:'caderno',ids,choices});
}
const homeBegin=begin3;
begin3=function(){homeBegin();savePortableRun();};
const homeAnswer=answer3;
answer3=function(){homeAnswer();savePortableRun();};
const homeEnd=end3;
end3=function(){
  if(mode3==='study'&&safeGet('msh_study_run',null)?.source==='caderno')save('msh_study_run',null);
  homeEnd();
};
function resumePortableRun(){
  const run=savedPortableRun();
  if(!run){bank();return;}
  const lookup=new Map(pool3().map(x=>[topicRecords[x.i].questions[x.j].id,x]));
  const items=run.ids.map(id=>lookup.get(id));
  if(items.some(x=>!x)){bank();return;}
  session3=items;mode3='study';pos3=run.choices.length;
  choices3=Object.fromEntries(run.choices.map((a,i)=>[i,a]));
  setPortableView('bank');question3();
}
function showRecentCorrection(key){
  const item=/^\d+_\d+$/.test(key||'') ? pool3().find(x=>x.key===key) : null;
  const answer=item && [...attempts3].reverse().find(a=>a.key===key&&a.mode!=='exam');
  if(!answer){bank();return;}
  current=-1;setPortableView('bank');
  content.innerHTML='<button class="action" onclick="showPage(\'dashboard\')">Voltar ao painel</button><h2>Última correção</h2><p>'+esc(topics[item.i][0])+'</p><p class="question-stem">'+esc(item.q[0])+'</p>'+feedback3(item,answer);
  goTop3();
}
function showSavedChapters(kind){
  current=-1;setPortableView('');
  const notes=kind==='notas';
  const entries=topicRecords.flatMap((t,i)=>((notes ? noteState[i]?.trim() : favoriteState[i]) ? [{t,i}] : []));
  content.innerHTML='<button class="action" onclick="showPage(\'dashboard\')">Voltar ao painel</button><h2>'+(notes?'Anotações':'Favoritos')+'</h2>'+
    (!notes?'<p><button class="action" onclick="bank();document.getElementById(\'bStatus\').value=\'Favoritas\';bankCount()">Questões favoritas</button></p>':'')+
    (entries.length?entries.map(({t,i})=>'<article class="toolbox"><h3>'+esc(t.title)+'</h3>'+
      (notes?'<p style="white-space:pre-wrap">'+esc(noteState[i])+'</p>':'')+
      '<button class="action" data-chapter="'+i+'">'+(notes?'Editar anotação':'Abrir capítulo')+'</button></article>').join(''):
      '<p>'+(notes?'As anotações que você fizer nos capítulos aparecem aqui.':'Os capítulos que você marcar como favoritos aparecem aqui.')+'</p>');
  content.querySelectorAll('[data-chapter]').forEach(button=>button.addEventListener('click',()=>{
    const i=Number(button.dataset.chapter);openStudy32(i);if(notes)document.getElementById('note'+i)?.focus();
  }));
  goTop3();
}
function openDashboardTool(key, params=new URLSearchParams()){
  switch(key){
    case 'simulados':startExam();break;
    case 'flashcards':showCards();break;
    case 'erros':bank('erros');break;
    case 'favoritos':case 'notas':showSavedChapters(key);break;
    case 'desempenho':stats3();break;
    case 'casos':showCases();break;
    case 'acervo':showOfflineCatalog();break;
    case 'temas':showTopicManager();break;
    case 'retomar':resumePortableRun();break;
    case 'correcao':showRecentCorrection(params.get('questao'));break;
    default:return false;
  }
  return true;
}
function showPortableDashboard() {
  current=-1;
  setPortableView('dashboard');
  const fallback=topicRecords.findIndex(topic=>topic.id==='derrame-pleural');
  const last=safeGet('msh_last_chapter',null);
  const hasLast=Number.isInteger(last) && !!topicRecords[last];
  const index=hasLast?last:fallback, featured=topicRecords[index];
  const studied=Object.values(readState).filter(Boolean).length;
  const answered=Object.values(quizState);
  const score=answered.length ? Math.round(100*answered.filter(answer=>answer.correct).length/answered.length)+'%' : '—';
  const recent=MSHCore.recentPractice(attempts3), run=savedPortableRun();
  const topicIds=run ? [...new Set(run.ids.map(id=>id.split(':')[0]))] : [];
  const recentTitle=run ? (topicIds.length===1 ? topicRecords.find(t=>t.id===topicIds[0])?.title : 'Treino com vários temas')
    : recent ? topicRecords[recent.topic]?.title : null;
  const runHits=run?.choices.filter(a=>a.correct).length??0;
  const recentMeta=run ? run.choices.length+' de '+run.ids.length+' respondidas · '+runHits+' '+(runHits===1?'acerto':'acertos')
    : recentTitle && recent ? recent.total+' '+(recent.total===1?'questão respondida':'questões respondidas')+' · '+recent.correct+' '+(recent.correct===1?'acerto':'acertos')+' neste tema'
    : 'O seu treino mais recente vai aparecer aqui depois da primeira resposta.';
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
        <p class="eyebrow">${hasLast?'Continuar leitura':'Capítulo em destaque'} · ${esc(featured.specialty)}</p>
        <h2>${esc(featured.title)}</h2>
        <p>${hasLast?'Volte ao último capítulo aberto.':'Interpretação do líquido pleural, investigação etiológica e raciocínio clínico.'}</p>
        <div class="featured-stats"><span><strong>${featured.questions.length}</strong> questões</span><span><strong>${Number(!!featured.case)+(featured.additionalCases?.length??0)}</strong> casos</span></div>
        <a href="#capitulo" onclick="openStudy32(${index});return false">${hasLast?'Retomar capítulo':'Abrir capítulo'}</a>
      </aside>
    </section>
    <section class="home-recent section" aria-labelledby="portable-recent-title">
      <div class="home-recent-copy"><p class="eyebrow">Prática</p><h2 id="portable-recent-title">Últimos exercícios</h2>${recentTitle?`<h3>${esc(recentTitle)}</h3>`:''}<p>${esc(recentMeta)}</p></div>
      <div class="home-recent-actions">${run?'<button class="button" onclick="resumePortableRun()">Continuar treino</button>':recentTitle?'<button class="button" data-recent-correction>Ver última correção</button>':'<button class="button" onclick="bank()">Começar um treino</button>'}
      <button class="button secondary" onclick="bank('erros')">Revisar erros</button></div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>Ferramentas de estudo</h2></div>
      <ul class="home-tools">${portableTools.map(([key,label,info])=>`<li><button type="button" data-home-tool="${key}"><strong>${label}</strong><span>${info}</span></button></li>`).join('')}</ul>
      <details class="more-study"><summary>Mais ferramentas</summary><div class="actions">
        <button class="button secondary" data-home-tool="casos">Casos clínicos</button>
        <button class="button secondary" data-home-tool="acervo">Acervo do Drive</button>
        <button class="button secondary" data-home-tool="temas">Novo tema</button>
      </div></details>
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
        <label class="button secondary file-label">Selecionar backup<input type="file" accept=".json,application/json" onchange="if(this.files[0]&&confirm('Substituir o progresso salvo neste navegador pelo backup selecionado?'))importBackup(this.files[0]);this.value=''"/></label>
      </div>
    </section>
  </div>`;
  content.querySelectorAll('[data-home-tool]').forEach(button=>button.addEventListener('click',()=>openDashboardTool(button.dataset.homeTool)));
  content.querySelector('[data-recent-correction]')?.addEventListener('click',()=>showRecentCorrection(recent.latest.key));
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
  const review=portableReport.ownerReportedReview;
  if (selectedIndex===null && review) {
    const entry=document.createElement('p');
    entry.textContent='Revisão clínica informada pelo responsável em '+review.date.split('-').reverse().join('/')+': edição de '+review.chapterCount+' capítulos ('+review.commit.slice(0,12)+'). O relato não comprova revisão independente por capítulo nem abrange alterações posteriores.';
    content.querySelector('h2')?.after(entry);
  }
  content.querySelector('h2')?.insertAdjacentHTML('afterend','<p><button class="action" onclick="showOfflineCatalog()">Consultar acervo do Drive</button></p>');
};
function openPortableRoute(){
  const parts=location.pathname.split('/').filter(Boolean);
  const params=new URLSearchParams(location.search);
  const slug=value=>normalized32(value).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const idx=id=>topicRecords.findIndex(topic=>topic.id===id);
  if(openDashboardTool(params.get('painel'),params))return;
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
