import { OfficialSheetView } from '@/components/official-sheet-view';
import { publicOfficialSheet, publicOfficialSheets } from '@/lib/official-sheets-data';

export const metadata = { title: 'Cadernos oficiais de Residência' };
type Params = Promise<{ prova?: string | string[]; banca?: string | string[] }>;
export default async function OfficialResidencyPage({searchParams}:{searchParams:Params}) {
  const {prova,banca}=await searchParams;
  const board=banca==='ses-rj'||banca==='uerj'||banca==='uern'||banca==='lmecc'||banca==='palmas'||banca==='uespi'||banca==='uespi-supl'||banca==='ses-pb'||banca==='ses-pb-rem'||banca==='abaem'||banca==='abaem-supl'||banca==='unitins'||banca==='amp'||banca==='amrigs'||banca==='fmusp'||banca==='enare'||banca==='uepa'||banca==='uepa-supl'||banca==='sus-pe'||banca==='sus-sp'||banca==='ses-go'||banca==='psu-go'||banca==='ses-df'||banca==='resmed-ce-regular'||banca==='resmed-ce'||banca==='hmtj'||banca==='hcpa'||banca==='unicamp'||banca==='hcfmrp' ? banca : '';
  const selected=typeof prova==='string' && publicOfficialSheet(prova);
  return <>
    <p><a href={board ? '/residencia?selecao='+board+'#modelo' : '/residencia'}>Voltar ao acervo de Residência</a></p>
    <h1>Provas oficiais: caderno e folha de respostas</h1>
    <p className="lede">Resolva no PDF da organizadora e corrija pelas respostas definitivas. O resultado fica neste navegador, separado do treino autoral, e não entra na nota oficial nem no backup do Hub.</p>
    <p><a className="button secondary" href="/residencia/oficial/desempenho">Ver desempenho nas provas oficiais</a></p>
    {!selected && prova && <p role="status">Caderno não encontrado. Escolha entre as edições disponíveis.</p>}
    <nav aria-label="Seleção do caderno" className="pagination">
      <a href="/residencia/oficial" aria-current={!board?'page':undefined}>Todas</a>
      <a href="/residencia/oficial?banca=ses-rj" aria-current={board==='ses-rj'?'page':undefined}>SES-RJ</a>
      <a href="/residencia/oficial?banca=uerj" aria-current={board==='uerj'?'page':undefined}>UERJ</a>
      <a href="/residencia/oficial?banca=uern" aria-current={board==='uern'?'page':undefined}>UERN</a>
      <a href="/residencia/oficial?banca=lmecc" aria-current={board==='lmecc'?'page':undefined}>Liga Mossoroense</a>
      <a href="/residencia/oficial?banca=palmas" aria-current={board==='palmas'?'page':undefined}>Palmas MFC</a>
      <a href="/residencia/oficial?banca=uespi" aria-current={board==='uespi'?'page':undefined}>Piauí regular</a>
      <a href="/residencia/oficial?banca=uespi-supl" aria-current={board==='uespi-supl'?'page':undefined}>Piauí suplementar</a>
      <a href="/residencia/oficial?banca=ses-pb" aria-current={board==='ses-pb'?'page':undefined}>Paraíba regular</a>
      <a href="/residencia/oficial?banca=ses-pb-rem" aria-current={board==='ses-pb-rem'?'page':undefined}>Paraíba remanescentes</a>
      <a href="/residencia/oficial?banca=abaem" aria-current={board==='abaem'?'page':undefined}>ABAEM Bahia regular</a>
      <a href="/residencia/oficial?banca=abaem-supl" aria-current={board==='abaem-supl'?'page':undefined}>ABAEM Bahia suplementar</a>
      <a href="/residencia/oficial?banca=unitins" aria-current={board==='unitins'?'page':undefined}>Unitins / SES-TO</a>
      <a href="/residencia/oficial?banca=amrigs" aria-current={board==='amrigs'?'page':undefined}>AMB/AMRIGS</a>
      <a href="/residencia/oficial?banca=fmusp" aria-current={board==='fmusp'?'page':undefined}>FMUSP/FUVEST</a>
      <a href="/residencia/oficial?banca=enare" aria-current={board==='enare'?'page':undefined}>ENARE</a>
      <a href="/residencia/oficial?banca=uepa" aria-current={board==='uepa'?'page':undefined}>UEPA/PSU Pará</a>
      <a href="/residencia/oficial?banca=uepa-supl" aria-current={board==='uepa-supl'?'page':undefined}>UEPA suplementar</a>
      <a href="/residencia/oficial?banca=sus-pe" aria-current={board==='sus-pe'?'page':undefined}>SUS Pernambuco</a>
      <a href="/residencia/oficial?banca=sus-sp" aria-current={board==='sus-sp'?'page':undefined}>SUS-SP</a>
      <a href="/residencia/oficial?banca=ses-go" aria-current={board==='ses-go'?'page':undefined}>SES-GO (UFG)</a>
      <a href="/residencia/oficial?banca=psu-go" aria-current={board==='psu-go'?'page':undefined}>PSU Goiás (AGRM)</a>
      <a href="/residencia/oficial?banca=ses-df" aria-current={board==='ses-df'?'page':undefined}>SES-DF</a>
      <a href="/residencia/oficial?banca=resmed-ce-regular" aria-current={board==='resmed-ce-regular'?'page':undefined}>SURCE regular</a>
      <a href="/residencia/oficial?banca=resmed-ce" aria-current={board==='resmed-ce'?'page':undefined}>PSU-RESMED/CE suplementar</a>
      <a href="/residencia/oficial?banca=hmtj" aria-current={board==='hmtj'?'page':undefined}>HMTJ — Juiz de Fora</a>
      <a href="/residencia/oficial?banca=hcpa" aria-current={board==='hcpa'?'page':undefined}>HCPA — Porto Alegre</a>
      <a href="/residencia/oficial?banca=unicamp" aria-current={board==='unicamp'?'page':undefined}>Unicamp / FCM</a>
      <a href="/residencia/oficial?banca=hcfmrp" aria-current={board==='hcfmrp'?'page':undefined}>USP Ribeirão Preto</a>
      <a href="/residencia/oficial?banca=amp" aria-current={board==='amp'?'page':undefined}>Exame AMP</a>
    </nav>
    <ul className="file-list">{publicOfficialSheets(board).map(sheet=><li key={sheet.id}>
      <a href={'/residencia/oficial?banca='+sheet.exam+'&prova='+sheet.id+'#folha'} aria-current={selected && selected.id===sheet.id?'page':undefined}>{sheet.title}</a>
      <small>{sheet.questions} questões · {sheet.answerSourceLabel==='Gabarito definitivo oficial' ? 'Gabarito definitivo disponível' : 'Correção oficial após recursos'}</small>
    </li>)}</ul>
    {selected && <div id="folha"><OfficialSheetView key={selected.id} exam={selected} /></div>}
  </>;
}
