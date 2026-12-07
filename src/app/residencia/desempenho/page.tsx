import {ResidencyTrainingDashboard} from '@/components/residency-training-dashboard';
import {publicResidencyTraining} from '@/lib/residency-training-content';
export const metadata={title:'Desempenho para Residência'};
export default function Performance(){
 return <><p><a href="/residencia">Voltar a Residência Médica</a></p><h1>Desempenho das questões inéditas</h1>
  <p className="lede">Só entram as tentativas do novo treino de Residência neste navegador. Não são misturadas com o banco geral ou com as provas oficiais.</p>
  <p><a href="/residencia/oficial/desempenho">Desempenho das provas oficiais</a> · <a href="/residencia/desempenho/anterior">Histórico do treino anterior</a></p>
  <ResidencyTrainingDashboard questions={publicResidencyTraining().map(({id,area,theme})=>({id,area,theme}))} />
 </>;
}
