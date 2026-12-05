const originalFeedback31=feedback3;
feedback3=function(x,a){const e=editorial31[x.key];if(!e)return originalFeedback31(x,a)+`<p class="small">Comentário legado: a análise individual dos distratores ainda aguarda revisão editorial.</p>`;return `<div class="section"><div class="call ${a.correct?'good':'danger'}"><b>${a.correct?'Resposta correta':'Resposta incorreta · Gabarito: '+ 'ABCD'[e.answer]}</b><p>Sua resposta: ${'ABCD'[a.choice]}</p></div><div class="call"><b>Conceito-chave</b><p>${esc(e.key)}</p></div><h4>Análise científica das alternativas</h4>${e.options.map((o,j)=>`<div class="review-verdict" data-verdict="${j===e.answer?'correct':'incorrect'}"><b>${'ABCD'[j]}) ${esc(o)} — ${j===e.answer?'Correta':'Incorreta'}${j===a.choice?' · sua resposta':''}</b><p>${esc(e.why[j])}</p></div>`).join('')}<p class="small">Fonte: <a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.ref)}</a> ${e.checkedOn?' · conferência documental em '+esc(e.checkedOn.split('-').reverse().join('/')):''} · revisão clínica independente pendente.</p><button class="action" onclick="show(${x.i})">Revisar capítulo</button></div>`};
const oldGrade31=grade;grade=function(key,answer){oldGrade31(key,answer);const x=pool3().find(x=>x.key===key),a=quizState[key];if(x&&a){markAnswerOptions(document.getElementById('q'+key),{choice:a.choice,answer});document.getElementById('fb'+key).innerHTML=feedback3(x,a)}};
const oldShow31=show;show=function(i){oldShow31(i);for(const x of pool3().filter(x=>x.i===i)){const a=quizState[x.key],el=document.getElementById('fb'+x.key);if(a&&el){markAnswerOptions(document.getElementById('q'+x.key),{choice:a.choice,answer:x.q[2].indexOf(x.q[1])});el.innerHTML=feedback3(x,a)}}};
const oldBank31=bank;bank=function(preset='all'){oldBank31(preset);const subtitle=content.querySelector('.subtitle');if(subtitle)subtitle.textContent=pool3().length+' questões · '+Object.keys(editorial31).length+' com análise individual e fonte específica. Dificuldade das questões legadas estimada; novas questões classificadas editorialmente.';const paragraphs=content.querySelectorAll('p.small');paragraphs.forEach(p=>{if(p.textContent.includes('distratores'))p.textContent='Todas as questões incluem análise de cada alternativa após a correção.'});const filters=content.querySelector('.filters3');filters.insertAdjacentHTML('beforeend','<label>Revisão científica<select id="bReview" class="field" onchange="bankCount()"><option value="all">Todas</option><option value="vignette">Casos reformulados</option></select></label>');bankCount()};
const oldFiltered31=filtered3;filtered3=function(){let p=oldFiltered31(),v=document.getElementById('bReview')?.value||'all';return p.filter(x=>v==='all'||(v==='vignette'&&editorial31[x.key]?.format==='clinical-vignette'))};
totalQuestions=topics.reduce((n,t)=>n+t[3].length,0);
const normalized32=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let libraryArea32='',librarySpec32='',reviewReturn32=false;
function listTopics32(area='',spec='',query=''){
 const q=normalized32(query);
 return topics.map((t,i)=>({t,i,...meta3(i)})).filter(x=>(!area||x.area===area)&&(!spec||x.spec===spec)&&(!q||normalized32([x.t[0],x.t[1],x.spec,x.area].join(' ')).includes(q)));
}
function library(area='',spec=''){
 current=-1;reviewReturn32=false;libraryArea32=area;librarySpec32=spec;
 const published=listTopics32(area,spec),allSpecs=[...new Set(listTopics32(area).map(x=>x.spec))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const planned=areaCatalog.find(a=>a[0]===area)?.[1]||'';
 content.innerHTML=`<div class="kicker">Acervo médico / Biblioteca</div><h2>${area?esc(area):'Biblioteca médica'}</h2><p class="subtitle">Estude primeiro a teoria, consulte as condutas e pratique com questões do mesmo assunto. Conteúdos planejados não são capítulos publicados.</p><div class="bread32"><button class="action" onclick="library()">Todas as áreas</button>${area?`<span> / ${esc(area)}</span>`:''}${spec?`<span> / ${esc(spec)}</span>`:''}</div>${area?`<div class="study-summary32"><b>${published.length} capítulos disponíveis</b><span>${published.reduce((n,x)=>n+x.t[3].length,0)} questões relacionadas</span></div><div class="filter32"><label for="librarySpec32">Especialidade</label><select class="field" id="librarySpec32" onchange="library(libraryArea32,this.value)"><option value="">Todas as especialidades</option>${allSpecs.map(s=>`<option value="${esc(s)}" ${s===spec?'selected':''}>${esc(s)}</option>`).join('')}</select></div>`:''}<label class="label32" for="librarySearch32">Buscar área, especialidade ou tema</label><input class="field" id="librarySearch32" type="search" placeholder="Ex.: nefrologia, asma, diabetes…" oninput="renderLibrary32(this.value)"><div id="libraryResults32"></div>${area?`<section class="section planned32"><div class="kicker">Roteiro de expansão · ainda sem publicação</div><h3>Temas planejados</h3><p>${esc(planned)}</p><button class="action" onclick="showTopicManager()">Solicitar ou importar capítulo</button></section>`:''}`;
 renderLibrary32('');renderNav();goTop3();
}
function renderLibrary32(query=''){
 const area=libraryArea32,spec=librarySpec32,root=document.getElementById('libraryResults32');if(!root)return;
 const rows=listTopics32(area,spec,query);
 if(!area&&!query.trim()){
 root.innerHTML=areaCatalog.map((a,i)=>{const r=listTopics32(a[0]),n=r.reduce((s,x)=>s+x.t[3].length,0);return `<div class="library-row area32"><div><div class="bankmeta">ÁREA ${String(i+1).padStart(2,'0')} · ${r.length?r.length+' capítulos · '+n+' questões':'Expansão planejada'}</div><h3>${esc(a[0])}</h3><p class="small">${r.length?esc([...new Set(r.map(x=>x.spec))].join(' · ')):esc(a[1])}</p></div><button class="action ${r.length?'primary':''}" onclick="library(areaCatalog[${i}][0])">${r.length?'Estudar área':'Ver planejamento'} →</button></div>`}).join('');return;
 }
 const groups=[...new Set(rows.map(x=>area?x.spec:x.area+' / '+x.spec))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 root.innerHTML=groups.map(g=>`<section class="specialty32"><h3 class="spec32">${esc(g)}</h3>${rows.filter(x=>(area?x.spec:x.area+' / '+x.spec)===g).map(({t,i})=>`<article class="library-row topic32"><div><div class="bankmeta">${readState[i]?'Estudado':'Conteúdo disponível'} · ${chapters[i].sections.length} blocos · ${t[3].length} questões</div><h3>${esc(t[0])}</h3><p class="small">${esc(t[1])}</p></div><div class="topic-actions32"><button class="action primary" onclick="openStudy32(${i})">Estudar teoria</button>${t[3].length?`<button class="action" onclick="bankForTopic32(${i})">Resolver questões</button>`:''}</div></article>`).join('')}</section>`).join('')||'<div class="section"><p>Nenhum capítulo disponível para esta seleção. Os temas planejados serão adicionados após produção e revisão científica.</p></div>';
}
// Sidebar is grouped by area and specialty, using exactly the same metadata as the library and bank.
renderNav=function(filter=''){
 const rows=listTopics32('','',filter);nav.innerHTML='';
 for(const area of [...new Set(rows.map(x=>x.area))]){
  const group=document.createElement('div');group.className='navgroup32';const title=document.createElement('button');title.className='nav-area32';title.textContent=area;title.onclick=()=>library(area);group.appendChild(title);
  for(const spec of [...new Set(rows.filter(x=>x.area===area).map(x=>x.spec))].sort((a,b)=>a.localeCompare(b,'pt-BR'))){
   const wrap=document.createElement('details');wrap.className='navspec32';const items=rows.filter(x=>x.area===area&&x.spec===spec);wrap.open=!!filter||items.some(x=>x.i===current);const summary=document.createElement('summary');summary.textContent=spec+' ('+items.length+')';wrap.appendChild(summary);
   for(const {t,i} of items){const b=document.createElement('button');b.className=i===current?'active':'';b.innerHTML=`${esc(t[0])}<small>${readState[i]?'✓ Estudado':'Estudar capítulo'}</small>`;b.onclick=()=>openStudy32(i);wrap.appendChild(b);}group.appendChild(wrap);
  }nav.appendChild(group);
 }
 if(!rows.length)nav.textContent='Nenhum capítulo encontrado.';
};
function openStudy32(i){reviewReturn32=false;show(i);goTop3();}
const baseShow32=show;
show=function(i){
 if(!topics[i]||!chapters[i])return; baseShow32(i);
 const meta=meta3(i),t=topics[i],k=content.querySelector('.kicker');if(k)k.textContent=meta.area+' / '+meta.spec+' / Estudo teórico';
 const head=content.querySelector('.chapter-head');
 if(head){head.insertAdjacentHTML('beforebegin',`<div class="bread32 noprint"><button class="action" onclick="library()">Biblioteca</button><button class="action" onclick="library(meta3(${i}).area,meta3(${i}).spec)">${esc(meta.spec)}</button>${reviewReturn32?'<button class="action primary" onclick="resumeSession32()">← Voltar à sessão de questões</button>':''}</div>`);
 head.insertAdjacentHTML('afterend',`<nav aria-label="Percurso do tema" class="study-nav32 noprint"><a href="#sec${i}_0">Teoria</a><a href="#drugs${i}">Tratamento</a><a href="#case${i}">Casos clínicos</a><a href="#cards${i}">Flashcards</a><a href="#refs${i}">Evidências</a><button class="action" onclick="showScienceRegistry(${i})">Revisão científica</button>${t[3].length?`<button class="action primary" onclick="bankForTopic32(${i})">Praticar ${t[3].length} questões</button>`:''}</nav>`);}
 const quiz=content.querySelector('#quiz'+i);if(quiz&&t[3].length)quiz.insertAdjacentHTML('afterbegin',`<div class="study-summary32 noprint"><div><b>Prática vinculada a este tema</b><p class="small">Monte uma sessão por dificuldade, modo de resolução e nível de comentário científico.</p></div><button class="action" onclick="bankForTopic32(${i})">Abrir banco deste tema →</button></div>`);
};
function bankForTopic32(i){reviewReturn32=false;bank();const m=meta3(i);document.getElementById('bArea').value=m.area;bankSpecs();document.getElementById('bSpec').value=m.spec;bankTopics();document.getElementById('bTopic').value=topics[i][0];bankCount();content.querySelector('.kicker').textContent='Prática vinculada / '+m.area+' / '+m.spec;content.querySelector('.subtitle').insertAdjacentHTML('afterend',`<div class="study-summary32"><div><b>${esc(topics[i][0])}</b><p class="small">Questões do mesmo capítulo teórico. Você pode mudar os filtros.</p></div><button class="action" onclick="openStudy32(${i})">Voltar à teoria</button></div>`);}
const baseFeedback32=feedback3;
feedback3=function(x,a){
 let h=baseFeedback32(x,a);
 // Add a two-way connection to theory, including legacy questions. Keep the original scientific text untouched.
 h=h.replace(/<button class="action" onclick="show\(\d+\)">Revisar capítulo<\/button>/g,'');
 return h+`<div class="action-row noprint"><button class="action" onclick="reviewTheory32(${x.i})">Revisar teoria do tema</button><button class="action" onclick="reviewTheory32(${x.i},true)">Consultar tratamento e doses</button></div>`;
};
function reviewTheory32(i,drugs=false){reviewReturn32=!!document.getElementById('result3')&&!!choices3[pos3];show(i);goTop3();if(drugs)document.getElementById('drugs'+i)?.scrollIntoView();}
function resumeSession32(){reviewReturn32=false;const a=choices3[pos3],x=session3[pos3];if(!a||!x){bank();return;}question3();const sel=document.querySelector(`input[name=bankAnswer][value="${a.choice}"]`);if(sel){sel.checked=true;markAnswerOptions(sel.closest('fieldset'),{choice:a.choice,answer:x.q[2].indexOf(x.q[1])});}document.querySelectorAll('input[name=bankAnswer]').forEach(e=>e.disabled=true);document.getElementById('submit3').disabled=true;document.getElementById('result3').innerHTML=feedback3(x,a)+`<button class="action primary" onclick="pos3++;question3()">${pos3+1===session3.length?'Ver resultado':'Próxima questão →'}</button>`;}

const dash4=showPage;showPage=function(page){reviewReturn32=false;dash4(page);const k=content.querySelector('.kicker');if(k)k.textContent='MedStudy Hub / edição 4.4.0';const intro=content.querySelector('.reading-intro');if(intro)intro.innerHTML=`<p>Biblioteca modular: ${topics.length} capítulos, ${totalQuestions} questões. Estudo por áreas e especialidades, com teoria e prática integradas.</p><div class="action-row"><button class="action primary" onclick="library()">Estudar conteúdos</button><button class="action" onclick="bank()">Banco de questões</button><button class="action" onclick="stats3()">Meu desempenho</button></div><p class="small">Derrame pleural tem 50 questões comentadas. Consulte a central científica para acompanhar as fontes e a revisão de cada capítulo.</p>`;};
const manager4=showTopicManager;showTopicManager=function(){manager4();const boxes=content.querySelectorAll('.toolbox');if(boxes.length){boxes[boxes.length-1].innerHTML=`<h3>Pipeline editorial</h3><p>Os novos capítulos são publicados por arquivos JSON validados, com identificadores estáveis. No pacote de desenvolvimento, use <code>src/content/topics</code> e o manifesto de conteúdo. Esta edição não importa HTML arbitrário diretamente no navegador.</p><button class="action" onclick="downloadModuleTemplate()">Baixar modelo de capítulo JSON</button>`;}};
downloadModuleTemplate=function(){downloadJSON('modelo-capitulo-v4.json',MSHCore.topicTemplate());};
renderNav();updateProgress();showPage('dashboard');
