import {ResidencyTraining} from '@/components/residency-training';
import {countExtendedResidencyReviews,publicResidencyTraining} from '@/lib/residency-training-content';
import {exams} from '@/lib/residency';
import type {ResidencyTrainingMode} from '@/lib/residency-training';
export const metadata={title:'Questões inéditas de Residência'};
type Params=Promise<{selecao?:string|string[];modo?:string|string[]}>;
export default async function TrainingPage({searchParams}:{searchParams:Params}){
 const {selecao,modo}=await searchParams;
 const questions=publicResidencyTraining();
 const ids=new Set(questions.flatMap(q=>q.origins.map(o=>o.exam)));
 const boards=Object.fromEntries(exams.filter(e=>ids.has(e.id)).map(e=>[e.id,e.name]));
 const initialBoard=typeof selecao==='string'&&Object.hasOwn(boards,selecao)?selecao:'';
 const initialMode=typeof modo==='string'&&['simulado','erros','duvidas'].includes(modo)?modo as ResidencyTrainingMode:'treino';
 return <><p><a href="/residencia">Voltar a Residência Médica</a></p>
  <h1>Questões inéditas de Residência</h1>
  <p className="lede">{questions.length} questões inéditas disponíveis, a partir de temas identificados nas provas catalogadas. Vínculo com a banca por tema, não reprodução do caderno nem cobertura integral de cinco anos. Correção e desempenho separados do banco geral e dos cadernos oficiais.</p>
  <p>Depois de corrigir, veja a alternativa certa em verde e as erradas em vermelho, cada uma com sua justificativa. No simulado, a análise aparece só após a entrega. Comentários ampliados: {countExtendedResidencyReviews()} de {questions.length} questões.</p>
  {typeof selecao==='string'&&!initialBoard&&<p>Esta seleção ainda não tem questões inéditas rastreadas. Abaixo você pode estudar os lotes disponíveis.</p>}
  <p><a className="button secondary" href="/residencia/desempenho">Meu desempenho nestas questões</a></p>
  <ResidencyTraining questions={questions} boards={boards} initialBoard={initialBoard} initialMode={initialMode}/>
 </>;
}
