import { OfficialSheetView } from '@/components/official-sheet-view';
import { publicOfficialSheet, publicOfficialSheets } from '@/lib/official-sheets-data';

export const metadata = { title: 'Cadernos oficiais de Residência' };
type Params = Promise<{ prova?: string | string[] }>;
export default async function OfficialResidencyPage({searchParams}:{searchParams:Params}) {
  const {prova}=await searchParams;
  const selected=typeof prova==='string' && publicOfficialSheet(prova);
  return <>
    <p><a href="/residencia?selecao=amrigs#modelo">Voltar ao acervo de Residência</a></p>
    <h1>Provas oficiais: caderno e folha de respostas</h1>
    <p className="lede">Resolva no PDF da organizadora e corrija pelas respostas definitivas. O resultado fica neste navegador, separado do treino autoral, e não entra na nota oficial nem no backup do Hub.</p>
    {!selected && prova && <p role="status">Caderno não encontrado. Escolha entre as edições disponíveis.</p>}
    <ul className="file-list">{publicOfficialSheets().map(sheet=><li key={sheet.id}>
      <a href={'/residencia/oficial?prova='+sheet.id+'#folha'} aria-current={selected && selected.id===sheet.id?'page':undefined}>{sheet.title}</a>
      <small>{sheet.questions} questões · Gabarito definitivo disponível</small>
    </li>)}</ul>
    {selected && <div id="folha"><OfficialSheetView key={selected.id} exam={selected} /></div>}
  </>;
}
