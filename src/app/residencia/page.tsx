import fmusp2027 from '@/lib/official-data/fmusp-2027-ad-meta.json';
import { prmmt2027Annex, prmmtPalmas2027Edict, prmmt2027Participants, sesPb2024Cirurgia, sesPb2024CirurgiaAnnex, abaem20261CirurgiaAnnex, abaem20261Cirurgia, resmedCe20242Annex, resmedCe20242Participant, amrigsAnnex, amrigsParticipants, ampCoremes, ampParticipants, susSp2024Annex, susSp2024Participants, sesGo2022Annex, sesGo2022Participants, sesGo2027Annex, sesGo2027Participants } from '@/lib/residency-participants';
import ceRegularInstitutions from '@/lib/official-data/resmed-ce-regular-2024-instituicoes.json';
import unicampOpen from '@/lib/official-data/unicamp-2022-2027-respostas-abertas.json';
import { compareResmedCeRegularSurgery, compareSesRjSurgery, compareUerjSurgery, compareUnescEsSurgery, compareSesPbSurgery, compareFmuspSurgery, compareUnicampShortOpening, compareHcpaOpening, compareHmtjSurgery, compareAmpSurgery, compareSesGoOpening, compareSusSpClinical, compareSusPeClinical, compareUepaOpening, residencySamples, historicalNotes } from '@/lib/residency-analysis';
import { residencyArchive, archiveLabels } from '@/lib/residency-archive';
import { normalize } from '@/lib/areas';
import { editionMatchesState, exams, examsFor, regions, specialties } from '@/lib/residency';
import { publicResidencyTraining } from '@/lib/residency-training-content';

export const metadata = { title: 'Residência Médica' };
type Params = Promise<{ uf?: string|string[]; selecao?: string|string[]; modo?: string|string[]; tipo?: string|string[]; banca?: string|string[]; busca?: string|string[]; ano?: string|string[] }>;
const boards = Array.from(new Set(exams.map(e=>e.board)));
const stateName = (uf: string) => uf === 'BR' ? 'Âmbito nacional' : (regions.find(([id])=>id===uf)?.[1] ?? uf);
const queryValue = (value: string|string[]|undefined) => typeof value==='string' ? value : '';

export default async function ResidencyPage({searchParams}:{searchParams:Params}) {
  const q = await searchParams;
  const uf = queryValue(q.uf), type = queryValue(q.tipo), board = queryValue(q.banca);
  const term=queryValue(q.busca).trim().slice(0,150), year=queryValue(q.ano);
  const matchedSesGo = term ? sesGo2027Participants.filter(u=>normalize([u.nome,u.cidade,...u.programas].join(" ")).includes(normalize(term))) : [];
  const filtered = examsFor(uf,type,board,year).filter(e=> normalize([e.name,e.group,e.board,...(e.id==='prmmt' && (!year||year==='2027') ? prmmt2027Participants.filter(p=>!uf||p.uf===uf).flatMap(p=>[p.name,p.note]) : e.id==='amrigs' && (!year||year==='2026') ? amrigsParticipants.filter(([u])=>!uf||uf===u).map(([,i,c])=>i+' '+c) : e.id==='amp' ? ampParticipants : e.id==='sus-sp' && (!year||year==='2024') ? susSp2024Participants : e.id==='ses-go' ? [...((!year||year==='2022') ? sesGo2022Participants : []), ...((!year||year==='2027') ? sesGo2027Participants.flatMap(u=>[u.nome,u.cidade,...u.programas]) : [])] : e.id==='ses-pb' && (!year||year==='2024') ? [...sesPb2024Cirurgia,'Cirurgia Geral'] : e.id==='abaem' && (!year||year==='2026') ? [...abaem20261Cirurgia,'Cirurgia Geral'] : e.id==='ses-rj' && (!year||year==='2027') ? ['Hospital Estadual Azevedo Lima','Hospital Estadual Getúlio Vargas','Hospital Estadual Alberto Torres','Hospital Municipal Dr. Moacyr Rodrigues do Carmo','Hospital Municipalizado Adão Pereira Nunes','Instituto Estadual de Cardiologia Aloysio de Castro','Hospital Orêncio de Freitas','Hospital Estadual Carlos Chagas','Hospital da Mulher Heloneida Studart','Instituto Estadual do Cérebro Paulo Niemeyer','Hospital Estadual de Traumatologia e Ortopedia Dona Lindu','Centro Psiquiátrico do Rio de Janeiro','Hospital Psiquiátrico de Jurujuba'] : e.id==='uern' && (!year||year==='2026') ? ['Mossoró','Pau dos Ferros','Clínica Médica','Ginecologia e Obstetrícia','Medicina de Família e Comunidade'] : e.id==='resmed-ce-regular' && (!year||year==='2024') ? ceRegularInstitutions.entries.map(x=>x.institution) : e.id==='resmed-ce' && (!year||year==='2024') ? [resmedCe20242Participant,'Genética Médica'] : [])].join(" ")).includes(normalize(term)) && (!year || residencyArchive.some(r=>r.exam===e.id && String(r.year)===year)));
  const selected = filtered.find(e=>e.id===queryValue(q.selecao));
  const archives = residencyArchive.filter(r=>filtered.some(e=>e.id===r.exam) && (!selected||selected.id===r.exam) && editionMatchesState(r.exam,uf,String(r.year)) && (!year||String(r.year)===year));
  const trainingBoards=new Set(publicResidencyTraining().flatMap(q=>q.origins.map(o=>o.exam)));
  const sesgoComparison = selected?.id==='ses-go' && !year ? compareSesGoOpening() : null;
  const sesGoFull = selected?.id==='ses-go' && (!year || year==='2027') ? residencySamples.filter(a=>a.exam==='ses-go'&&a.year===2027) : [];
  const susspComparison = selected?.id==='sus-sp' && !year ? compareSusSpClinical() : null;
  const suspeComparison = selected?.id==='sus-pe' && !year ? compareSusPeClinical() : null;
  const uepaComparison = selected?.id==='uepa' && !year ? compareUepaOpening() : null;
  const unicampComparison = selected?.id==='unicamp' && !year ? compareUnicampShortOpening() : null;
  const hcpaComparison = selected?.id==='hcpa' && !year ? compareHcpaOpening() : null;
  const hmtjComparison = selected?.id==='hmtj' && !year ? compareHmtjSurgery() : null;
  const fmuspComparison = selected?.id==='fmusp' && !year ? compareFmuspSurgery() : null;
  const fmusp2027Blocks = selected?.id==='fmusp' && (!year || year===String(fmusp2027.year)) ? residencySamples.filter(a=>a.exam==='fmusp' && a.year===fmusp2027.year && a.source===fmusp2027.types.AD1) : [];
  const ceRegularComparison = selected?.id==='resmed-ce-regular' && !year ? compareResmedCeRegularSurgery() : null;
  const sesRjComparison = selected?.id==='ses-rj' && !year ? compareSesRjSurgery() : null;
  const uerjComparison = selected?.id==='uerj' && !year ? compareUerjSurgery() : null;
  const unescComparison = selected?.id==='unesc-es' && !year ? compareUnescEsSurgery() : null;
  const sesPbComparison = selected?.id==='ses-pb' && !year ? compareSesPbSurgery() : null;
  const ampComparison = selected?.id==='amp' && !year ? compareAmpSurgery() : null;
  const state = {...(uf?{uf}:{}), ...(type?{tipo:type}:{}), ...(board?{banca:board}:{}),...(term?{busca:term}:{}),...(year?{ano:year}:{})};
  const path = (params: Record<string,string>) => '/residencia?' + new URLSearchParams({...state,...params});
  return <>
    <h1>Residência Médica</h1>
    <section className="area-section" aria-labelledby="banco-autoral">
      <h2 id="banco-autoral">Banco autoral de Residência</h2>
      <p>Estude com casos novos sobre temas recorrentes. A correção explica o que decide a resposta e por que cada outra alternativa não se aplica.</p>
      <p><a className="button" href="/residencia/treino">Treinar com questões inéditas</a>{' '}<a className="button secondary" href="/residencia/treino?lote=temas-recorrentes-01">Abrir a primeira série autoral</a>{' '}<a className="button secondary" href="/residencia/treino?lote=temas-recorrentes-02">Abrir a segunda série autoral</a>{' '}<a className="button secondary" href="/residencia/treino?lote=temas-recorrentes-03">Abrir a terceira série autoral</a>{' '}<a href="/residencia/desempenho">Ver meu desempenho</a></p>
    </section>
    <p><a href="/residencia/instituicoes">Buscar instituições do ENARE 2026/27 por estado</a></p>
    <p className="lede">O acervo abaixo é separado do treino. Consulte os documentos oficiais por seleção ou estado; eles não contam como questões próprias do banco.</p>
    <form action="/residencia" className="bank-filters">
      <label>Estado<select name="uf" defaultValue={uf}><option value="">Todos</option><option value="BR">Âmbito nacional</option>{regions.map(([id,name])=><option key={id} value={id}>{name} ({id})</option>)}</select></label>
      <label>Organizadora<select name="banca" defaultValue={board}><option value="">Todas</option>{boards.map(b=><option key={b} value={b}>{b}</option>)}</select></label>
      <label>Tipo de seleção<select name="tipo" defaultValue={type}><option value="">Todos</option><option value="institucional">Institucional</option><option value="unificado">Unificado</option></select></label>
      <label>Instituição, seleção ou programa<input type="search" name="busca" defaultValue={term} maxLength={150} placeholder="Ex.: UF, hospital ou USP" /></label>
      <label>Ano da edição ou da prova<select name="ano" defaultValue={year}><option value="">Todos</option>{[2027,2026,2025,2024,2023,2022,2021,2020].map(n=><option key={n}>{n}</option>)}</select></label>
      <button className="button secondary">Filtrar seleções</button>
    </form>
    {uf==='ES' && <p><a href="/residencia/instituicoes?uf=ES">Ver instituições do Espírito Santo no ENARE</a>. As seleções abaixo não usam o caderno do exame nacional.</p>}
    <p className="result-count" role="status">{filtered.length} {filtered.length===1 ? "seleção cadastrada" : "seleções cadastradas"}</p>
    {!filtered.length && <p>Nenhuma seleção cadastrada para esses filtros. <a href="/residencia">Ver todas</a>.</p>}
    {!!filtered.length && <ul className="area-grid">{filtered.map(e=><li key={e.id} className="area-card">
      <small>{(e.id==='amrigs'||e.id==='prmmt') ? (uf ? stateName(uf) : 'Multiestadual') : stateName(e.uf)} · Edição {e.edition}</small>
      <h2><a href={path({selecao:e.id})+'#modelo'} aria-current={selected?.id===e.id?'page':undefined}>{e.name}</a></h2>
      <p>{e.group} · {e.board}</p><span>{trainingBoards.has(e.id) ? 'Questões inéditas disponíveis' : (e.id==='sms-jp'||e.id==='famene-pb'||e.id==='unimed-jp' ? 'Acervo para consulta' : (e.id==='lmecc'||e.id==='amrigs'||e.id==='amp'||e.id==='uepa'||e.id==='sus-pe'||e.id==='sus-sp'||e.id==='ses-go'||e.id==='psu-go'||e.id==='ses-df'||e.id==='hmtj'||e.id==='hcpa') ? 'Caderno e correção oficial' : 'Consulta ao edital')}</span>
    </li>)}</ul>}
    <details id="consulta-oficial" className="area-section" open={!!selected || !!year}>
      <summary><strong>Editais, provas e gabaritos oficiais ({archives.length} registros)</strong></summary>
      <p>Levantamento das edições recentes, com cobertura indicada por seleção. O ano do documento pode ser diferente do ano de ingresso. Cobertura desigual: uma seleção cadastrada não significa cinco edições encontradas ou analisadas.</p>
      {!archives.length && <p>Nenhum documento confirmado neste recorte.</p>}
      <ul className="file-list">{archives.map(row=><li key={row.link+row.exam+row.year+row.kind}>
        <a href={row.link} target="_blank" rel="noopener noreferrer">{exams.find(e=>e.id===row.exam)?.name} · {row.edition} · {archiveLabels[row.kind]}</a><small>{row.year} · {row.notes}</small>
      </li>)}</ul>
    </details>
    {selected && <section id="modelo" className="area-section">
      <h2>Modelo: {selected.name}</h2><p>{selected.format}</p><p>{selected.coverage}</p>
      <p><a href={selected.source} target="_blank" rel="noopener noreferrer">Fonte oficial da edição</a>{selected.papers && <> · <a href={selected.papers} target="_blank" rel="noopener noreferrer">Publicações de provas e gabaritos</a></>}</p>
      {historicalNotes[selected.id] && <p>{historicalNotes[selected.id]}</p>}
      {(selected.id==='resmed-ce-regular'||selected.id==='ses-rj'||selected.id==='uerj'||selected.id==='uern'||selected.id==='lmecc') && residencyArchive.some(r=>r.exam===selected.id&&r.kind==='prova'&&(!year||String(r.year)===year)) && <p><a className="button" href={'/residencia/oficial?banca='+selected.id}>Abrir cadernos e corrigir minhas respostas</a></p>}
      {selected.id==='uern' && (!year||year==='2026') && <details open={Boolean(term)}>
        <summary>Programas que compartilham o caderno da UERN em 2026</summary>
        <ul className="file-list"><li>Mossoró · Clínica Médica, Ginecologia e Obstetrícia e Medicina de Família e Comunidade.</li><li>Pau dos Ferros · Medicina de Família e Comunidade.</li></ul>
        <p>São dois municípios e um só caderno. A prova da Liga Mossoroense é outra seleção.</p>
      </details>}
      {!(selected.id==='palmas' && year && !['2023','2025','2026'].includes(year)) && !(selected.id==='uespi' && year==='2027') && !(selected.id==='ses-pb' && (year==='2025'||year==='2026')) && !(selected.id==='abaem' && year && year!=='2026') && !(selected.id==='abaem-supl' && year && year!=='2026') && !(selected.id==='enare'&&(year==='2022'||year==='2023')) && (selected.id==='palmas'||selected.id==='uespi'||selected.id==='uespi-supl'||selected.id==='ses-pb'||selected.id==='ses-pb-rem'||selected.id==='abaem'||selected.id==='abaem-supl'||selected.id==='unitins'||selected.id==='amrigs'||selected.id==='amp'||selected.id==='fmusp'||selected.id==='enare'||selected.id==='uepa'||selected.id==='uepa-supl'||selected.id==='sus-pe'||selected.id==='sus-sp'||selected.id==='ses-go'||selected.id==='psu-go'||selected.id==='ses-df'||selected.id==='resmed-ce'||selected.id==='hmtj'||selected.id==='hcpa'||selected.id==='unicamp'||selected.id==='hcfmrp') && <p><a className="button" href={'/residencia/oficial?banca='+selected.id}>{selected.id==='unicamp' ? 'Corrigir os cadernos de múltipla escolha de 2022 e 2023' : 'Abrir cadernos e corrigir minhas respostas'}</a></p>}
      {selected.id==='unimed-jp' && (!year||year==='2027') && <p><strong>Caderno de 2027: 60/60 classificadas.</strong> O painel abaixo descreve os temas de uma única prova. A chave disponível ainda é pré-recurso, sem correção automática no Hub.</p>}
      {selected.id==='palmas' && (!year||year==='2026') && <section className="area-section">
        <h3>Palmas 2026: análise do caderno completo</h3>
        <p>As 100 questões foram classificadas nas cinco áreas previstas no edital. As quatro anuladas aparecem na análise, mas não entram no percentual de estudo da folha de respostas.</p>
        <ul className="area-grid">{residencySamples.filter(a=>a.exam==='palmas'&&a.year===2026).map(a=>{
          const n=a.groups.reduce((sum,[,items])=>sum+items.length,0);
          return <li key={a.label} className="area-card"><strong>{a.area}: {n}/100</strong><progress value={n} max={100} aria-label={a.area}/></li>;
        })}</ul>
      </section>}
      {selected.id==='uespi' && (!year||year==='2027') && <p>O edital de 2027 reúne Hospital Getúlio Vargas, Hospital Infantil Lucídio Portella, Hospital da Polícia Militar e Maternidade Dona Evangelina Rosa. Confira a modalidade de cada programa; o edital não representa quatro cadernos.</p>}
      {selected.id==='ses-pb' && (!year||year==='2025'||year==='2026') && <p><a href={'/residencia?uf=BR&selecao=enare'+(year==='2025'?'&ano=2024':year==='2026'?'&ano=2025':'')+'#modelo'}>Ver o caderno nacional do Enare / Enamed</a> para os programas participantes. O ano do caderno é o de aplicação, anterior ao ingresso.</p>}
      {selected.id==='ses-pb' && (!year||year==='2024') && <details open={Boolean(term)}>
        <summary>Cirurgia Geral: quatro municípios no edital regular de 2024</summary>
        <p>A lista vale para Cirurgia Geral neste edital. Os municípios compartilham o caderno de acesso direto.</p>
        <ul className="file-list">{sesPb2024Cirurgia.map(city=><li key={city}>{city}</li>)}</ul>
        <p><a href={sesPb2024CirurgiaAnnex} target="_blank" rel="noopener noreferrer">Conferir o edital republicado</a></p>
      </details>}
      {selected.id==='resmed-ce-regular' && (!year||year==='2024') && <details open={Boolean(term)}>
        <summary>Instituições do SURCE regular 2024: {ceRegularInstitutions.entries.length} quadros do edital</summary>
        <p>Os quadros do Anexo II não são provas separadas. A lista corresponde à versão de 11/09/2023 e deve ser lida com os aditivos.</p>
        <ul className="file-list">{ceRegularInstitutions.entries.map(row=><li key={row.table}><a href={ceRegularInstitutions.source.replace(/#page=\d+$/, '#page='+row.page)} target="_blank" rel="noopener noreferrer">{row.institution}</a></li>)}</ul>
      </details>}
      {ceRegularComparison && <section className="area-section">
        <h3>SURCE regular: Cirurgia Geral de 2020 a 2024</h3>
        <p>{ceRegularComparison.total} questões (20 de cada caderno). As anuladas aparecem como temas cobrados, mas não reduzem a nota da folha. Os suplementos não entram neste comparativo.</p>
        <ul className="area-grid">{ceRegularComparison.topics.map(([topic,n])=><li key={topic} className="area-card"><strong>{topic}: {n}/{ceRegularComparison.total}</strong><progress value={n} max={ceRegularComparison.total} aria-label={topic}/></li>)}</ul>
      </section>}
      {sesRjComparison && <section className="area-section">
        <h3>SES-RJ: Cirurgia Geral nos cadernos Fundatec de 2025 e 2026</h3>
        <p>{sesRjComparison.total} questões de Cirurgia (12 por edição). O recorte histórico de 2022 foi organizado pelo CEPUERJ e não entra nesta comparação.</p>
        <ul className="area-grid">{sesRjComparison.topics.map(([topic,n])=><li key={topic} className="area-card"><strong>{topic}: {n}/{sesRjComparison.total}</strong><progress value={n} max={sesRjComparison.total} aria-label={topic}/></li>)}</ul>
      </section>}
      {uerjComparison && <section className="area-section">
        <h3>UERJ: Cirurgia Geral nos cinco cadernos de 2023 a 2027</h3>
        <p>{uerjComparison.total} questões de Cirurgia (20 por edição). As demais áreas e as provas de pré-requisito não fazem parte do comparativo.</p>
        <ul className="area-grid">{uerjComparison.topics.map(([topic,n])=><li key={topic} className="area-card"><strong>{topic}: {n}/{uerjComparison.total}</strong><progress value={n} max={uerjComparison.total} aria-label={topic}/></li>)}</ul>
      </section>}
      {unescComparison && <section className="area-section">
        <h3>UNESC: Cirurgia Geral nos cinco cadernos de 2022 a 2026</h3>
        <p>{unescComparison.total} questões de Cirurgia (dez por edição). As outras áreas não fazem parte deste comparativo. Os PDFs oficiais já têm as respostas destacadas.</p>
        <ul className="area-grid">{unescComparison.topics.map(([topic,n])=><li key={topic} className="area-card"><strong>{topic}: {n}/{unescComparison.total}</strong><progress value={n} max={unescComparison.total} aria-label={topic}/></li>)}</ul>
      </section>}
      {selected.id==='emescam' && (!year||year==='2027') && <p>O edital 2027 traz locais por programa. As opções de Ortopedia da Santa Casa e do Centro Médico Hospitalar de Vila Velha não correspondem a duas provas de acesso direto. Confira o quadro e as retificações no portal.</p>}
      {sesPbComparison && <section className="area-section">
        <h3>Cirurgia: comparação dos blocos completos de 2022 a 2024</h3>
        <p>{sesPbComparison.total} questões de Cirurgia em três provas regulares. Não inclui as outras áreas nem a edição de vagas remanescentes.</p>
        <ul className="file-list">{sesPbComparison.topics.map(([topic,n])=><li key={topic}>{topic}: {n}/{sesPbComparison.total}</li>)}</ul>
      </section>}
      {selected.id==='abaem' && (!year||year==='2026') && <details open={Boolean(term)}>
        <summary>Cirurgia Geral: sete instituições no edital regular 2026.1</summary>
        <p>As instituições usam o mesmo caderno de acesso direto. Lista específica de Cirurgia Geral, não de todos os programas nem de todas as edições.</p>
        <ul className="file-list">{abaem20261Cirurgia.map(i=><li key={i}>{i}</li>)}</ul>
        <p><a href={abaem20261CirurgiaAnnex} target="_blank" rel="noopener noreferrer">Conferir Anexo II oficial</a></p>
      </details>}
      {selected.id==='unitins' && <p>Clínica Médica, Cirurgia Geral, Pediatria e Ginecologia e Obstetrícia no Hospital Regional de Augustinópolis. No caderno de 2026, são 20 questões de Medicina Preventiva e Saúde Pública e 15 por área clínica. O gabarito definitivo alterou a questão 13 e anulou 73 e 75. O percentual mostrado no Hub exclui as anuladas; no concurso, o edital prevê pontuação para todos.</p>}
      {selected.id==='fmusp' && <p>Folhas oficiais disponíveis para A (2022), A1 (2023–2024) e AD1 (2025), conforme o ano de aplicação. Não são versões de pré-requisito. A prova de 2026 está no acervo; sem correção no Hub até o gabarito definitivo ser conferido.</p>}
      {selected.id==='amp' && (!year||year==='2026') && <>
        <h3>Instituições com edital no portal UCAMP (amostra, 2026)</h3>
        <p>Consulte cada COREME para modalidade, especialidade, etapas e retificações. Os vínculos valem para esta edição, não para os anos anteriores.</p>
        <ul className="file-list">{ampParticipants.map(i=><li key={i}>PR · {i}</li>)}</ul>
        <p><a href={ampCoremes} target="_blank" rel="noopener noreferrer">Consultar os editais das instituições</a></p>
      </>}
      {selected.id==='prmmt' && (!year||year==='2027') && <details open={Boolean(uf||term)}>
        <summary>Instituições do PRMMT para ingresso em 2027</summary>
        <p>Uma seleção em cinco UFs, com modalidades distintas. As instituições não representam cadernos separados; confira o edital próprio para vagas e etapas. Os vínculos listados não foram verificados para as edições anteriores.</p>
        <ul className="file-list">{prmmt2027Participants.filter(p=>!uf||p.uf===uf).map(p=><li key={p.name}>{p.uf} · {p.name}{p.note && <small>{p.note}</small>}</li>)}</ul>
        <p><a href={prmmt2027Annex} target="_blank" rel="noopener noreferrer">Conferir programas e vagas no PRMMT</a>{(!uf||uf==='TO') && <> · <a href={prmmtPalmas2027Edict} target="_blank" rel="noopener noreferrer">Edital da segunda fase do Palmas Medical</a></>}</p>
      </details>}
      {selected.id==='amrigs' && (!year||year==='2026') && <details open={Boolean(uf||term)}>
        <summary>Instituições com acesso direto (amostra verificada, 2026)</summary>
        <p>Instituições e locais de programa identificados no Anexo VI de primeira oportunidade. Não são provas diferentes, nem confirmação de participação nas edições anteriores.</p>
        <ul className="file-list">{amrigsParticipants.filter(([u])=>!uf||uf===u).map(([u,i,c])=><li key={u+c+i}>{u} · {c} · {i}</li>)}</ul>
        <p><a href={amrigsAnnex} target="_blank" rel="noopener noreferrer">Consultar lista completa no anexo oficial</a></p>
      </details>}
      {selected.id==='uepa' && (!year||year==='2026') && <p>Instituições do edital de ingresso 2026: UEPA, Hospital Ophir Loyola, Fundação Hospital de Clínicas Gaspar Vianna, Fundação Santa Casa de Misericórdia do Pará, Hospital Metropolitano de Urgência e Emergência e Secretaria Municipal de Saúde de Belém. <a href="https://prosel.uepa.br/wp-content/uploads/edital1162025.pdf#page=1" target="_blank" rel="noopener noreferrer">Conferir edital e vagas por instituição</a>.</p>}
      {selected.id==='sus-sp' && (!year||year==='2024') && <details>
        <summary>{susSp2024Participants.length} instituições listadas pela Quadrix para ingresso em 2024</summary>
        <p>Participação na seleção, não confirmação de vagas em cada modalidade ou especialidade. Os cadernos são compartilhados.</p>
        <ul className="file-list">{susSp2024Participants.map(name=><li key={name}>{name}</li>)}</ul>
        <p><a href={susSp2024Annex} target="_blank" rel="noopener noreferrer">Conferir anexo oficial</a></p>
      </details>}
      {selected.id==='ses-go' && (!year||year==='2027') && <details open={Boolean(year||term)}>
        <summary>{sesGo2027Participants.length} unidades com acesso direto na SES-GO 2027</summary>
        <p>Programas de acesso direto nas unidades do Anexo II, compartilhando a mesma prova. O local do programa não é o local da prova.</p>
        <ul className="file-list">{(matchedSesGo.length ? matchedSesGo : sesGo2027Participants).map(u=><li key={u.nome}>
          <strong>{u.cidade} · {u.nome}</strong><small>{u.programas.join(' · ')}</small>
        </li>)}</ul>
        <p><a href={sesGo2027Annex} target="_blank" rel="noopener noreferrer">Conferir o quadro de vagas do edital</a></p>
      </details>}
      {selected.id==='ses-go' && (!year||year==='2022') && <details>
        <summary>Sete unidades da edição SES-GO 2022</summary>
        <ul className="file-list">{sesGo2022Participants.map(name=><li key={name}>{name}</li>)}</ul>
        <p><a href={sesGo2022Annex} target="_blank" rel="noopener noreferrer">Conferir relação oficial da edição</a></p>
      </details>}
      {selected.id==='resmed-ce' && (!year||year==='2024') && <p>Ceará · 2024.2: {resmedCe20242Participant}, para Genética Médica. <a href={resmedCe20242Annex} target="_blank" rel="noopener noreferrer">Conferir Anexo II do edital</a>. Esse vínculo é da edição suplementar, não da prova regular.</p>}
      {selected.id==='enare'  && <p><a href="https://enare2026.conhecimento.fgv.br/instituicoes/medica-acesso-direto/" target="_blank" rel="noopener noreferrer">Conferir o Anexo I oficial</a></p>}
      {selected.id==='unicamp' && <section className="area-section">
        <h3>Cadernos abertos e espelhos da Unicamp</h3>
        <p>Resolva o caderno e confira no espelho da Comvest. O Hub não atribui nota automática a respostas curtas ou dissertativas. Entre 2024 e 2027, manhã e tarde integram a mesma aplicação anual.</p>
        <ul className="file-list">{unicampOpen.filter(s=>!year||String(s.year)===year).map(s=><li key={s.paper}>
          <strong>{s.year} · {s.turn} · {s.format}</strong>
          <small>{s.questions} questões · 4h · {s.note}</small>
          <a href={s.paper} target="_blank" rel="noopener noreferrer">Abrir caderno de {s.year}, {s.turn.toLowerCase()}</a>{' · '}
          <a href={s.key} target="_blank" rel="noopener noreferrer">Conferir respostas de {s.year}, {s.turn.toLowerCase()}</a>
        </li>)}</ul>
      </section>}
      {unicampComparison && <section className="area-section">
        <h3>Temas na abertura das provas de respostas curtas da Unicamp</h3>
        <p>{unicampComparison.total} questões: cinco de cada prova da manhã, de 2024 a 2027. A prova de 2023 usou múltipla escolha e aparece separada. O recorte não representa o restante das provas.</p>
        <ul className="area-grid">{unicampComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{unicampComparison.total}</strong><progress aria-label={name} value={count} max={unicampComparison.total}/></li>)}</ul>
      </section>}
      {hcpaComparison && <section className="area-section">
        <h3>Temas na abertura dos cadernos regulares do HCPA</h3>
        <p>{hcpaComparison.total} questões: cinco de cada edição de ingresso de 2023 a 2027. A prova histórica de 2022 aparece separadamente. A concentração em Neonatologia e Pediatria neste recorte não informa o peso dessas áreas nas provas completas.</p>
        <ul className="area-grid">{hcpaComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{hcpaComparison.total}</strong><progress aria-label={name} value={count} max={hcpaComparison.total}/></li>)}</ul>
      </section>}
      {fmusp2027Blocks.length > 0 && <section className="area-section">
        <h3>FMUSP · Ingresso 2027 · prova de acesso direto</h3>
        <p>{new Set(fmusp2027Blocks.flatMap(a=>a.groups.flatMap(([,numbers])=>numbers))).size}/{fmusp2027.questions} questões classificadas no AD1, em cinco áreas. Aplicação em 2026. AD2 e AD3 são versões da mesma aplicação, disponíveis para consulta.</p>
        <p>O gabarito é preliminar. A correção no Hub aguarda a conferência do definitivo, <a href={fmusp2027.sourceCalendar} target="_blank" rel="noopener noreferrer">previsto no edital para 14/12/2026</a>.</p>
      </section>}
      {fmuspComparison && <section className="area-section">
        <h3>Temas de Cirurgia na FMUSP · cinco edições</h3>
        <p>{fmuspComparison.total} itens classificados nos blocos de Cirurgia de acesso direto, do ingresso de 2023 ao de 2027. São 20 itens em 2023 e 2027, e 24 em cada outra edição. Os números somam as questões do recorte, não as provas inteiras nem os pesos do próximo edital.</p>
        <ul className="area-grid">{fmuspComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{fmuspComparison.total}</strong><progress aria-label={name} value={count} max={fmuspComparison.total}/></li>)}</ul>
      </section>}
      {hmtjComparison && <section className="area-section">
        <h3>Temas de Cirurgia nos cadernos regulares do HMTJ</h3>
        <p>{hmtjComparison.total} questões: 20 por prova regular, em 2024 e 2025. Não inclui o caderno de Dermatologia nem representa outras áreas ou edições.</p>
        <ul className="area-grid">{hmtjComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{hmtjComparison.total}</strong><progress aria-label={name} value={count} max={hmtjComparison.total}/></li>)}</ul>
      </section>}
      {ampComparison && <section className="area-section">
        <h3>O que apareceu mais em Cirurgia na AMP</h3>
        <p>{ampComparison.total} questões classificadas: 20 de 2025 e 20 de 2026 (questões 61–80 de cada prova geral). O recorte não representa outras áreas ou edições.</p>
        <ul className="area-grid">{ampComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{ampComparison.total}</strong><progress aria-label={name} value={count} max={ampComparison.total}/></li>)}</ul>
      </section>}
      {uepaComparison && <section className="area-section">
        <h3>Temas nas primeiras questões da UEPA</h3>
        <p>{uepaComparison.total} questões classificadas: as 20 primeiras de cada prova Grupo A, de 2022 a 2026. Inclui temas de questões anuladas que apareceram nos cadernos; o recorte não representa as provas inteiras.</p>
        <ul className="area-grid">{uepaComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{uepaComparison.total}</strong><progress aria-label={name} value={count} max={uepaComparison.total}/></li>)}</ul>
      </section>}
      {sesGoFull.length > 0 && <section className="area-section">
        <h3>SES-GO · Ingresso 2027 · prova de acesso direto</h3>
        <p>{new Set(sesGoFull.flatMap(a=>a.groups.flatMap(([,numbers])=>numbers))).size}/100 questões classificadas no Tipo A. Os sete blocos abaixo organizam os temas para estudo; não são uma divisão oficial da banca.</p>
        <p>Tipos B e C estão disponíveis para consulta, sem somar novas questões. A folha de 2027 só será liberada depois da conferência do gabarito definitivo.</p>
      </section>}
      {sesgoComparison && <section className="area-section">
        <h3>Temas observados na abertura das provas SES-GO</h3>
        <p>{sesgoComparison.total} questões: as dez primeiras por edição de ingresso, de 2023 a 2027 (Tipo A em 2026 e 2027). O recorte não representa as provas completas nem o PSU-GO. A edição 2022 fica fora do total.</p>
        <ul className="area-grid">{sesgoComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{sesgoComparison.total}</strong><progress aria-label={name} value={count} max={sesgoComparison.total}/></li>)}</ul>
      </section>}
      {susspComparison && <section className="area-section">
        <h3>Temas observados no SUS-SP · Quadrix</h3>
        <p>{susspComparison.total} questões classificadas: 20 de cada bloco de Clínica Médica nos quatro cadernos Quadrix, de 2022 a 2025. O recorte não representa outras áreas. Vunesp 2026 aparece separada, com cinco itens.</p>
        <ul className="area-grid">{susspComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{susspComparison.total}</strong><progress aria-label={name} value={count} max={susspComparison.total}/></li>)}</ul>
      </section>}
      {suspeComparison && <section className="area-section">
        <h3>Temas de Clínica Médica no SUS Pernambuco</h3>
        <p>{suspeComparison.total} questões classificadas: os 20 itens do bloco de Clínica Médica de cada edição, de 2022 a 2026. Inclui temas de questões anuladas que apareceram. Não representa as outras quatro áreas.</p>
        <ul className="area-grid">{suspeComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{suspeComparison.total}</strong><progress aria-label={name} value={count} max={suspeComparison.total}/></li>)}</ul>
      </section>}
      {selected.id==='enare' && (!year||year==='2022'||year==='2023') && <section className="area-section">
        <h3>{year ? 'Enare '+year+'/'+String(Number(year)+1).slice(2)+' (AOCP): 100 questões classificadas' : 'Enare (AOCP): 200 questões dos cadernos de 2022 e 2023'}</h3>
        <p>Um caderno Tipo 1 de acesso direto por edição, com 20 questões em cada uma das cinco áreas. Em 2022, Cirurgia vem antes de Clínica Médica; em 2023, a ordem se inverte. As outras versões não foram somadas.</p>
        <p>Consulta temática somente: os gabaritos públicos localizados para esses cadernos são preliminares. Os links abaixo levam às provas da banca, sem folha automática.</p>
      </section>}
      {selected.id==='enare' && (!year||year==='2024') && <section className="area-section">
        <h3>Enare 2024/25 (FGV): caderno completo analisado</h3>
        <p>100 questões classificadas nas cinco áreas do caderno Tipo 2 de acesso direto. Cada área teve 20 itens. As outras versões da mesma prova não foram somadas e o Enamed aparece à parte. As anuladas entram na contagem de temas, mas não na nota de estudo.</p>
        <ul className="area-grid">{specialties.map(area=><li className="area-card" key={area}><strong>{area}: 20/100</strong><progress value={20} max={100} aria-label={'Enare FGV — '+area}/></li>)}</ul>
        <a href="/residencia/oficial?banca=enare&prova=enare-2024-tipo-2">Abrir a folha oficial do Tipo 2 (FGV)</a>
      </section>}
      {selected.id==='enare' && (!year||year==='2025'||year==='2026') && <section className="area-section">
        <h3>{year ? 'Enamed '+year+' (Inep): 100 questões classificadas' : 'Enamed (Inep): 200 questões em dois cadernos'}</h3>
        <p>Aplicações regulares, Caderno 1 de cada edição. Os temas são classificados pelo conteúdo predominante e usam as mesmas categorias de estudo para 2025 e 2026. Os gráficos abaixo mostram cada edição separadamente, sem somar reaplicações ou a prova FGV.</p>
        <p>{(!year||year==='2025') && <a className="button secondary" href="/residencia/oficial?banca=enare&prova=enamed-2025-caderno-1">Corrigir Enamed 2025</a>}{' '}{(!year||year==='2026') && <a className="button secondary" href="/residencia/oficial?banca=enare&prova=enamed-2026-caderno-1">Corrigir Enamed 2026</a>}</p>
      </section>}
      {selected.id==='unitins' && <section className="area-section">
        <h3>Unitins 2026: análise do caderno completo</h3>
        <p>80 questões classificadas nas cinco áreas. Foi a primeira edição do programa em Augustinópolis, portanto o gráfico descreve o caderno, não uma tendência de cinco anos. Os temas das anuladas aparecem na análise mas não entram no percentual de estudo da folha de respostas.</p>
        <ul className="area-grid">{residencySamples.filter(a=>a.exam==='unitins' && a.year===2026).map(a=>{
          const count=a.groups.reduce((sum,[,items])=>sum+items.length,0);
          const area=a.label.split(' · ')[1];
          return <li key={a.label} className="area-card"><strong>{area}: {count}/80</strong><progress value={count} max={80} aria-label={area}/></li>;
        })}</ul>
      </section>}
      {residencySamples.filter(a=>a.exam===selected.id && (!year || String(a.year)===year)).map(a=>{
        const n=a.groups.reduce((sum,[,items])=>sum+items.length,0);
        return <section className="area-section" key={a.label}>
          <h3>Temas observados: {a.label}</h3><p>{a.scope}</p>
          <ul className="area-grid">{a.groups.map(([name,items])=><li key={name} className="area-card"><strong>{name}: {items.length}/{n}</strong><progress value={items.length} max={n} aria-label={name}/><small>Questões {items.join(', ')}</small></li>)}</ul>
          <a href={a.source} target="_blank" rel="noopener noreferrer">Conferir o caderno usado na análise</a>
        </section>;
      })}
      {trainingBoards.has(selected.id) ? <p><a className="button secondary" href={'/residencia/treino?selecao='+selected.id}>Treinar questões inéditas sobre temas desta seleção</a></p>
       : <p>Este processo ainda não tem questões inéditas verificadas no banco de Residência. <a href="/residencia/treino">Ver as que já estão disponíveis</a>.</p>}
    </section>}
  </>;
}
