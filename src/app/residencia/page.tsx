import { amrigsAnnex, amrigsParticipants, ampCoremes, ampParticipants, susSp2024Annex, susSp2024Participants } from '@/lib/residency-participants';
import { compareAmpSurgery, compareSusSpClinical, compareSusPeClinical, compareUepaOpening, residencySamples, historicalNotes } from '@/lib/residency-analysis';
import { residencyArchive, archiveLabels } from '@/lib/residency-archive';
import { normalize } from '@/lib/areas';
import { exams, examsFor, isModeled, regions, residencyPool } from '@/lib/residency';
import { practiceQuestions } from '@/lib/content';
import { Practice } from '@/components/practice';
import { ResidencyMock } from '@/components/residency-mock';
import { ReviewBank } from '@/components/review-bank';

export const metadata = { title: 'Residência Médica' };
type Params = Promise<{ uf?: string|string[]; selecao?: string|string[]; modo?: string|string[]; tipo?: string|string[]; banca?: string|string[]; busca?: string|string[]; ano?: string|string[] }>;
const boards = Array.from(new Set(exams.map(e=>e.board)));
const stateName = (uf: string) => uf === 'BR' ? 'Âmbito nacional' : (regions.find(([id])=>id===uf)?.[1] ?? uf);
const queryValue = (value: string|string[]|undefined) => typeof value==='string' ? value : '';

export default async function ResidencyPage({searchParams}:{searchParams:Params}) {
  const q = await searchParams;
  const uf = queryValue(q.uf), type = queryValue(q.tipo), board = queryValue(q.banca);
  const term=queryValue(q.busca).trim().slice(0,150), year=queryValue(q.ano);
  const filtered = examsFor(uf,type,board).filter(e=> normalize([e.name,e.group,e.board,...(e.id==='amrigs' ? amrigsParticipants.filter(([u])=>!uf||uf===u).map(([,i])=>i) : e.id==='amp' ? ampParticipants : e.id==='sus-sp' && (!year||year==='2024') ? susSp2024Participants : [])].join(" ")).includes(normalize(term)) && (!year || residencyArchive.some(r=>r.exam===e.id && String(r.year)===year)));
  const selected = filtered.find(e=>e.id===queryValue(q.selecao));
  const archives = residencyArchive.filter(r=>filtered.some(e=>e.id===r.exam) && (!selected||selected.id===r.exam) && (!year||String(r.year)===year));
  const mode = queryValue(q.modo);
  const susspComparison = selected?.id==='sus-sp' && !year ? compareSusSpClinical() : null;
  const suspeComparison = selected?.id==='sus-pe' && !year ? compareSusPeClinical() : null;
  const uepaComparison = selected?.id==='uepa' && !year ? compareUepaOpening() : null;
  const ampComparison = selected?.id==='amp' && !year ? compareAmpSurgery() : null;
  const state = {...(uf?{uf}:{}), ...(type?{tipo:type}:{}), ...(board?{banca:board}:{}),...(term?{busca:term}:{}),...(year?{ano:year}:{})};
  const path = (params: Record<string,string>) => '/residencia?' + new URLSearchParams({...state,...params});
  const all = (selected && isModeled(selected)) ? residencyPool(practiceQuestions(),selected.model) : [];
  return <>
    <h1>Residência Médica</h1>
    <p><a className="button secondary" href="/residencia/desempenho">Ver meu desempenho</a></p>
    <p className="lede">Encontre uma seleção por estado ou organizadora. Consulte o modelo oficial da edição e treine com questões autorais do MedStudy Hub.</p>
    <form action="/residencia" className="bank-filters">
      <label>Estado<select name="uf" defaultValue={uf}><option value="">Todos</option><option value="BR">Âmbito nacional</option>{regions.map(([id,name])=><option key={id} value={id}>{name} ({id})</option>)}</select></label>
      <label>Organizadora<select name="banca" defaultValue={board}><option value="">Todas</option>{boards.map(b=><option key={b} value={b}>{b}</option>)}</select></label>
      <label>Tipo de seleção<select name="tipo" defaultValue={type}><option value="">Todos</option><option value="institucional">Institucional</option><option value="unificado">Unificado</option></select></label>
      <label>Instituição, seleção ou programa<input type="search" name="busca" defaultValue={term} maxLength={150} placeholder="Ex.: UF, hospital ou USP" /></label>
      <label>Ano da edição ou da prova<select name="ano" defaultValue={year}><option value="">Todos</option>{[2026,2025,2024,2023,2022].map(n=><option key={n}>{n}</option>)}</select></label>
      <button className="button secondary">Filtrar seleções</button>
    </form>
    <p className="result-count" role="status">{filtered.length} {filtered.length===1 ? "seleção cadastrada" : "seleções cadastradas"}</p>
    {!filtered.length && <p>Nenhuma seleção cadastrada para esses filtros. <a href="/residencia">Ver todas</a>.</p>}
    {!!filtered.length && <ul className="area-grid">{filtered.map(e=><li key={e.id} className="area-card">
      <small>{e.id==='amrigs' ? (uf ? stateName(uf) : 'Multiestadual') : stateName(e.uf)} · Edição {e.edition}</small>
      <h2><a href={path({selecao:e.id})+'#modelo'} aria-current={selected?.id===e.id?'page':undefined}>{e.name}</a></h2>
      <p>{e.group} · {e.board}</p><span>{e.model ? 'Treino disponível' : (e.id==='amrigs'||e.id==='amp'||e.id==='uepa'||e.id==='sus-pe'||e.id==='sus-sp') ? 'Caderno e correção oficial' : 'Consulta ao edital'}</span>
    </li>)}</ul>}
    <details className="area-section" open={!!selected || !!year}>
      <summary><strong>Editais, provas e gabaritos oficiais ({archives.length} registros)</strong></summary>
      <p>Levantamento inicial de 2022 a 2026. O ano do documento pode ser diferente do ano de ingresso. Cobertura desigual: uma seleção cadastrada não significa cinco edições encontradas ou analisadas.</p>
      {!archives.length && <p>Nenhum documento confirmado neste recorte.</p>}
      <ul className="file-list">{archives.map(row=><li key={row.link+row.exam+row.year+row.kind}>
        <a href={row.link} target="_blank" rel="noopener noreferrer">{exams.find(e=>e.id===row.exam)?.name} · {row.edition} · {archiveLabels[row.kind]}</a><small>{row.year} · {row.notes}</small>
      </li>)}</ul>
    </details>
    {selected && <section id="modelo" className="area-section">
      <h2>Modelo: {selected.name}</h2><p>{selected.format}</p><p>{selected.coverage}</p>
      <p><a href={selected.source} target="_blank" rel="noopener noreferrer">Fonte oficial da edição</a>{selected.papers && <> · <a href={selected.papers} target="_blank" rel="noopener noreferrer">Publicações de provas e gabaritos</a></>}</p>
      {historicalNotes[selected.id] && <p>{historicalNotes[selected.id]}</p>}
      {(selected.id==='amrigs'||selected.id==='amp'||selected.id==='fmusp'||selected.id==='enare'||selected.id==='uepa'||selected.id==='sus-pe'||selected.id==='sus-sp') && <p><a className="button" href={'/residencia/oficial?banca='+selected.id}>Abrir cadernos e corrigir minhas respostas</a></p>}
      {selected.id==='fmusp' && <p>Folhas oficiais disponíveis para A (2022), A1 (2023–2024) e AD1 (2025), conforme o ano de aplicação. Não são versões de pré-requisito. A prova de 2026 está no acervo; sem correção no Hub até o gabarito definitivo ser conferido.</p>}
      {selected.id==='amp' && (!year||year==='2026') && <>
        <h3>Instituições com edital no portal UCAMP (amostra, 2026)</h3>
        <p>Consulte cada COREME para modalidade, especialidade, etapas e retificações. Os vínculos valem para esta edição, não para os anos anteriores.</p>
        <ul className="file-list">{ampParticipants.map(i=><li key={i}>PR · {i}</li>)}</ul>
        <p><a href={ampCoremes} target="_blank" rel="noopener noreferrer">Consultar os editais das instituições</a></p>
      </>}
      {selected.id==='amrigs' && <>
        <h3>Instituições com acesso direto (amostra verificada, 2026)</h3>
        <p>Esses programas aparecem no Anexo VI de primeira oportunidade. Não são provas diferentes, nem confirmação de participação nas edições anteriores.</p>
        <ul className="file-list">{amrigsParticipants.filter(([u])=>!uf||uf===u).map(([u,i])=><li key={u+i}>{u} · {i}</li>)}</ul>
        <p><a href={amrigsAnnex} target="_blank" rel="noopener noreferrer">Consultar lista completa no anexo oficial</a></p>
      </>}
      {selected.id==='uepa' && (!year||year==='2026') && <p>Instituições do edital de ingresso 2026: UEPA, Hospital Ophir Loyola, Fundação Hospital de Clínicas Gaspar Vianna, Fundação Santa Casa de Misericórdia do Pará, Hospital Metropolitano de Urgência e Emergência e Secretaria Municipal de Saúde de Belém. <a href="https://prosel.uepa.br/wp-content/uploads/edital1162025.pdf#page=1" target="_blank" rel="noopener noreferrer">Conferir edital e vagas por instituição</a>.</p>}
      {selected.id==='sus-sp' && (!year||year==='2024') && <details>
        <summary>{susSp2024Participants.length} instituições listadas pela Quadrix para ingresso em 2024</summary>
        <p>Participação na seleção, não confirmação de vagas em cada modalidade ou especialidade. Os cadernos são compartilhados.</p>
        <ul className="file-list">{susSp2024Participants.map(name=><li key={name}>{name}</li>)}</ul>
        <p><a href={susSp2024Annex} target="_blank" rel="noopener noreferrer">Conferir anexo oficial</a></p>
      </details>}
      {selected.id==='enare'  && <p><a href="https://enare2026.conhecimento.fgv.br/instituicoes/medica-acesso-direto/" target="_blank" rel="noopener noreferrer">Instituições participantes — Anexo I oficial</a></p>}
      {ampComparison && <section className="area-section">
        <h3>O que apareceu mais em Cirurgia na AMP</h3>
        <p>{ampComparison.total} questões classificadas: 20 de 2025 e 20 de 2026 (questões 61–80 de cada prova geral). O recorte não representa outras áreas ou edições.</p>
        <ul className="area-grid">{ampComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{ampComparison.total}</strong><progress aria-label={name} value={count} max={ampComparison.total}/></li>)}</ul>
      </section>}
      {uepaComparison && <section className="area-section">
        <h3>Temas nas primeiras questões da UEPA</h3>
        <p>{uepaComparison.total} questões classificadas: as dez primeiras de cada prova Grupo A, de 2022 a 2026. Inclui temas de questões anuladas que apareceram nos cadernos; o recorte não representa as provas inteiras.</p>
        <ul className="area-grid">{uepaComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{uepaComparison.total}</strong><progress aria-label={name} value={count} max={uepaComparison.total}/></li>)}</ul>
      </section>}
      {susspComparison && <section className="area-section">
        <h3>Temas observados no SUS-SP · Quadrix</h3>
        <p>{susspComparison.total} questões dos quatro cadernos Quadrix (2022–2025), cinco primeiras de Clínica Médica por ano. O recorte Vunesp de 2026 aparece separado abaixo.</p>
        <ul className="area-grid">{susspComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{susspComparison.total}</strong><progress aria-label={name} value={count} max={susspComparison.total}/></li>)}</ul>
      </section>}
      {suspeComparison && <section className="area-section">
        <h3>Temas de Clínica Médica no SUS Pernambuco</h3>
        <p>{suspeComparison.total} questões classificadas: os 20 itens do bloco de Clínica Médica de cada edição, de 2022 a 2026. Inclui temas de questões anuladas que apareceram. Não representa as outras quatro áreas.</p>
        <ul className="area-grid">{suspeComparison.topics.map(([name,count])=><li key={name} className="area-card"><strong>{name}: {count}/{suspeComparison.total}</strong><progress aria-label={name} value={count} max={suspeComparison.total}/></li>)}</ul>
      </section>}
      {residencySamples.filter(a=>a.exam===selected.id && (!year || String(a.year)===year)).map(a=>{
        const n=a.groups.reduce((sum,[,items])=>sum+items.length,0);
        return <section className="area-section" key={a.label}>
          <h3>Temas observados: {a.label}</h3><p>{a.scope}</p>
          <ul className="area-grid">{a.groups.map(([name,items])=><li key={name} className="area-card"><strong>{name}: {items.length}/{n}</strong><progress value={items.length} max={n} aria-label={name}/><small>Questões {items.join(', ')}</small></li>)}</ul>
          <a href={a.source} target="_blank" rel="noopener noreferrer">Conferir o caderno usado na análise</a>
        </section>;
      })}
      {!!all.length && <>
        <p><strong>{all.length} questões autorais elegíveis neste recorte.</strong> As questões podem aparecer em mais de um perfil, sem duplicar seu histórico. As provas oficiais não foram copiadas.</p>
        <nav aria-label="Modo de estudo" className="pagination">
          <a href={path({selecao:selected.id})+'#modelo'} aria-current={!mode?'page':undefined}>Treino comentado</a>
          <a href={path({selecao:selected.id,modo:'revisar'})+'#modelo'} aria-current={mode==='revisar'?'page':undefined}>Revisar erros e dúvidas</a>
          <a href={path({selecao:selected.id,modo:'simulado'})+'#modelo'} aria-current={mode==='simulado'?'page':undefined}>Simulado cronometrado</a>
        </nav>
        {mode==='revisar' ? <ReviewBank questions={all} /> : mode==='simulado'
          ? <ResidencyMock key={selected.id} questions={all} balanced={selected.model==='palmas'} perQuestion={selected.seconds} />
          : <Practice key={selected.id} questions={all} allowSize />}
      </>}
    </section>}
  </>;
}
