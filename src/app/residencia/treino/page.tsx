import {ResidencyTraining} from '@/components/residency-training';
import {authorialSeriesId,countExtendedResidencyReviews,publicResidencyTraining} from '@/lib/residency-training-content';
import {exams} from '@/lib/residency';
import type {ResidencyTrainingMode} from '@/lib/residency-training';
export const metadata={title:'Questões inéditas de Residência'};
type Params=Promise<{selecao?:string|string[];modo?:string|string[];lote?:string|string[]}>;
export default async function TrainingPage({searchParams}:{searchParams:Params}){
 const {selecao,modo,lote}=await searchParams;
 const series=lote===authorialSeriesId;
 const questions=publicResidencyTraining(series?authorialSeriesId:undefined);
 const allCount=series?publicResidencyTraining().length:questions.length;
 const ids=new Set(questions.flatMap(q=>q.origins.map(o=>o.exam)));
 const boards=Object.fromEntries(exams.filter(e=>ids.has(e.id)).map(e=>[e.id,e.name]));
 const initialBoard=typeof selecao==='string'&&Object.hasOwn(boards,selecao)?selecao:'';
 const initialMode=typeof modo==='string'&&['simulado','erros','duvidas'].includes(modo)?modo as ResidencyTrainingMode:'treino';
 return <><p><a href="/residencia">Voltar a Residência Médica</a></p>
  <h1>Questões inéditas de Residência</h1>
  <p className="lede">Banco autoral para praticar decisões de Residência. As provas ajudam a escolher os temas. O treino tem casos, perguntas e alternativas próprios, com raciocínio clínico e fontes para conferir a correção.</p>
  {series ? <section className="area-section">
    <h2>Temas recorrentes · primeira série autoral</h2>
    <p>{questions.length} casos novos, um por grande área. Cada tema foi localizado em pelo menos duas seleções do acervo analisado. É uma amostra documentada, não um ranking nacional.</p>
    <p><a href="/residencia/treino">Ver o banco de Residência completo</a></p>
  </section> : <p><a className="button secondary" href={'/residencia/treino?lote='+authorialSeriesId}>Praticar os 5 casos da primeira série autoral</a></p>}
  <p>Depois de corrigir, veja a alternativa certa em verde e as erradas em vermelho, cada uma com sua justificativa. No simulado, a análise aparece só após a entrega.</p>
  <p>{series ? 'Os cinco casos desta série já têm explicações completas.' : `Comentários detalhados: ${countExtendedResidencyReviews()} de ${allCount} questões. As demais mantêm as justificativas originais enquanto passam por revisão.`}</p>
  <p>O histórico do banco geral permanece separado. <a href="/residencia#consulta-oficial">Consultar as provas oficiais</a></p>
  {typeof selecao==='string'&&!initialBoard&&<p>Esta seleção ainda não tem questões inéditas rastreadas. Abaixo você pode estudar os lotes disponíveis.</p>}
  <p><a className="button secondary" href="/residencia/desempenho">Meu desempenho nestas questões</a></p>
  <ResidencyTraining questions={questions} boards={boards} initialBoard={initialBoard} initialMode={initialMode}/>
 </>;
}
