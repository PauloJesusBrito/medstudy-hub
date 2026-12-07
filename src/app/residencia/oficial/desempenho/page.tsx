import { OfficialDashboard } from '@/components/official-dashboard-view';
import { publicOfficialSheets } from '@/lib/official-sheets-data';

export const metadata={title:'Desempenho em provas oficiais'};
export default function OfficialPerformancePage() {
 const papers=publicOfficialSheets().map(({id,title,exam,edition,questions})=>({id,title,exam,edition,questions}));
 return <>
  <h1>Desempenho em provas oficiais</h1>
  <p><a className="button secondary" href="/residencia/oficial">Voltar aos cadernos oficiais</a></p>
  <p className="lede">Compare os resultados que você salvou nas folhas dos cadernos oficiais. Esta página não contabiliza o <a href="/residencia/desempenho">treino autoral</a>.</p>
  <OfficialDashboard papers={papers}/>
 </>;
}
