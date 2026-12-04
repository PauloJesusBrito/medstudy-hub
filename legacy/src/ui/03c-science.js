const scienceReviewLabels=new Map([
 ['independent-review-pending','Revisão clínica independente pendente'],
 ['draft','Rascunho'],
 ['independently-reviewed','Revisão clínica independente registrada']
]);
const sourceCoverageLabels=new Map([
 ['textual-partial','Leitura textual parcial'],
 ['partial','Leitura parcial'],
 ['full','Leitura integral']
]);

function showScienceRegistry(selectedIndex=null){
 current=-1;
 const statuses=[...new Set(topicRecords.map(t=>t.provenance.reviewStatus))].sort();
 const areas=[...new Set(topicRecords.map(t=>t.area))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const pending=topicRecords.filter(t=>t.provenance.reviewStatus==='independent-review-pending').length;
 const consulted=topicRecords.filter(t=>t.provenance.acervoConsultado===true).length;
 const selected=topicRecords[selectedIndex];
 content.innerHTML=`
  <h2>Central científica</h2>
  <p class="subtitle">Consulte a origem do conteúdo, as fontes e as pendências de revisão de cada capítulo.</p>
  <div class="module-summary">
   <div class="metric"><b>${topicRecords.length}</b><span>capítulos publicados</span></div>
   <div class="metric"><b>${pending}</b><span>com revisão clínica independente pendente</span></div>
   <div class="metric"><b>${consulted}</b><span>com consulta ao acervo registrada</span></div>
  </div>
  <div class="action-row"><button class="action" onclick="showEvidence()">Buscar novas evidências</button></div>
  <div class="filters3">
   <label>Capítulo ou especialidade<input type="search" id="scienceQuery" class="field" value="${esc(selected?.title??'')}" oninput="renderScienceRegistry()"></label>
   <label>Área<select id="scienceArea" class="field" onchange="renderScienceRegistry()"><option value="">Todas</option>${areas.map(a=>`<option>${esc(a)}</option>`).join('')}</select></label>
   <label>Estado editorial<select id="scienceStatus" class="field" onchange="renderScienceRegistry()"><option value="">Todos</option>${statuses.map(s=>`<option value="${esc(s??'')}">${esc(scienceReviewLabels.get(s)??'Estado não informado')}</option>`).join('')}</select></label>
   <label>Consulta ao acervo<select id="scienceCoverage" class="field" onchange="renderScienceRegistry()"><option value="">Todos</option><option value="yes">Consulta registrada</option><option value="no">Sem registro de consulta</option></select></label>
  </div>
  <p id="scienceCount" class="small" role="status"></p><div id="scienceResults"></div>`;
 renderScienceRegistry(selectedIndex);
 renderNav();goTop3();
}

function renderScienceRegistry(selectedIndex=null){
 const query=normalized32(document.getElementById('scienceQuery').value.trim());
 const area=document.getElementById('scienceArea').value;
 const status=document.getElementById('scienceStatus').value;
 const coverage=document.getElementById('scienceCoverage').value;
 const records=topicRecords.map((topic,index)=>({topic,index})).filter(({topic:t})=>
  (!area||t.area===area)&&(!status||t.provenance.reviewStatus===status)&&
  (!coverage||(coverage==='yes')===(t.provenance.acervoConsultado===true))&&
  normalized32([t.title,t.specialty].join(' ')).includes(query));
 document.getElementById('scienceCount').textContent=records.length+' de '+topicRecords.length+' capítulos';
 document.getElementById('scienceResults').innerHTML=records.map(({topic,index})=>renderScienceRecord(topic,index,index===selectedIndex)).join('')||
  '<p>Nenhum capítulo encontrado para os filtros selecionados.</p>';
}

function renderScienceRecord(topic,index,expanded){
 const p=topic.provenance;
 const dated=/^\d{4}-\d{2}-\d{2}$/.test(p.reviewDate??'');
 const label=scienceReviewLabels.get(p.reviewStatus)??'Estado editorial não informado';
 const sourceList=entries=>`<ul>${entries.map(s=>`<li>${typeof s.url==='string'&&/^https:\/\/[^\s]+$/.test(s.url)?`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`:esc(s.title)}${s.scope?`<br><span class="small">${esc(s.scope)}</span>`:''}${sourceCoverageLabels.has(s.status)?` <span class="small">· ${sourceCoverageLabels.get(s.status)}</span>`:''}</li>`).join('')}</ul>`;
 return `<details class="toolbox science-record" ${expanded?'open':''}>
  <summary><strong>${esc(topic.title)}</strong><span class="small">${esc(topic.area)} / ${esc(topic.specialty)} · ${esc(label)}</span></summary>
  ${typeof p.origin==='string'?`<p>${esc(p.origin)}</p>`:''}
  <p class="small">${dated?'Data editorial registrada em '+esc(p.reviewDate.split('-').reverse().join('/')):'Data editorial não informada'} · ${p.acervoConsultado===true?'Consulta ao acervo registrada':'Sem registro de consulta ao acervo'}</p>
  ${Array.isArray(p.sourceCoverage)&&p.sourceCoverage.length?`<h4>Trechos consultados do acervo</h4>${sourceList(p.sourceCoverage)}`:''}
  ${Array.isArray(p.externalReview)&&p.externalReview.length?`<h4>Fontes de confronto editorial registradas</h4>${sourceList(p.externalReview)}`:''}
  <h4>Referências do capítulo</h4>${sourceList(topic.references)}
  <button class="action" onclick="openStudy32(${index})">Abrir capítulo</button>
 </details>`;
}
