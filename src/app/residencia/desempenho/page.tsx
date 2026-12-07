import { ResidencyPerformance } from '@/components/residency-performance';
import {practiceQuestions} from '@/lib/content';
export const metadata={title:'Desempenho para Residência'};
export default function Performance(){
  return <><a href="/residencia" className="back-link">Residência Médica</a><h1>Desempenho para Residência</h1>
    <p className="lede">Veja onde errou, onde melhorou e quais áreas merecem o próximo bloco.</p>
    <p><a className="button secondary" href="/residencia/oficial/desempenho">Ver desempenho nas provas oficiais</a></p>
    <ResidencyPerformance questions={practiceQuestions().map(({id,area,topic,chapter})=>({id,area,topic,chapter}))} />
  </>;
}
