import { ResidencyPerformance } from '@/components/residency-performance';
import {practiceQuestions} from '@/lib/content';
export const metadata={title:'Histórico anterior de Residência'};
export default function PreviousPerformance(){
  return <><p><a href="/residencia/desempenho" className="back-link">Novo desempenho de Residência</a></p><h1>Histórico do treino anterior</h1>
    <p className="lede">Antes da separação dos bancos, o treino reaproveitava questões do banco geral. O histórico anterior segue aqui, sem ser somado às questões inéditas de Residência.</p>
    <ResidencyPerformance questions={practiceQuestions().map(({id,area,topic,chapter})=>({id,area,topic,chapter}))} />
  </>;
}
