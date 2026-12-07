import { notFound } from 'next/navigation';
import { ReviewBank } from '@/components/review-bank';
import { Practice } from '@/components/practice';
import { PracticeFilter } from '@/components/practice-filter';
import { practiceQuestions, topicById, topics, topicsForSelection } from '@/lib/content';
import { specialtyId, studyAreas } from '@/lib/areas';

export const metadata = { title: 'Banco de Questões' };
type Params = Promise<{ tema?: string | string[]; area?: string | string[]; especialidade?: string | string[]; formato?: string | string[]; retomar?: string | string[] }>;

export default async function PracticePage({ searchParams }: { searchParams: Params }) {
  const { tema, area, especialidade, formato, retomar } = await searchParams;
  if (Array.isArray(tema) || Array.isArray(area) || Array.isArray(especialidade) || Array.isArray(formato)) notFound();
  if (retomar === 'revisar') return <>
    <a href='/pratica' className='back-link'>Banco de Questões</a>
    <ReviewBank questions={practiceQuestions()} />
  </>;
  const selected = tema ? topicById.get(tema) : undefined;
  if (tema && !selected) notFound();
  if (area && !studyAreas.some(entry => entry.id === area)) notFound();
  if (especialidade && !topics.some(topic => specialtyId(topic.specialty) === especialidade)) notFound();
  const selection = {
    area: area || (selected ? studyAreas.find(entry => entry.name === selected.area)?.id : undefined),
    specialty: especialidade || (selected ? specialtyId(selected.specialty) : undefined),
    chapter: selected?.id,
  };
  if (formato && formato !== 'casos') notFound();
  const key = [selection.area, selection.specialty, selection.chapter, formato].join('/');
  const questions = practiceQuestions(retomar === '1' ? {} : selection).filter(question => !formato || question.format === 'clinical-vignette');
  const revised = practiceQuestions().filter(question => question.format === 'clinical-vignette').length;
  const scope = selected?.title ?? (selection.area ? studyAreas.find(entry => entry.id === selection.area)?.name : undefined);
  return <>
    <h1>Banco de Questões</h1>
    <p className="lede">Monte seu treino por área, especialidade, capítulo e dificuldade. Depois de responder, confira a justificativa de cada alternativa.</p>
    <p><a href={formato ? '/pratica' : '/pratica?formato=casos'}>{formato ? 'Mostrar todo o banco' : `Treinar os ${revised} casos reformulados`}</a></p>
    <p><a href="/cientifica/acervo?tipo=questoes">Consultar provas e questões do Drive</a></p>
    <p><a href="/pratica?retomar=revisar">Revisar erros e dúvidas</a></p>
    <PracticeFilter key={key} initial={selection} initialFormat={formato} chapters={topics.filter(topic => topic.questions.length > 0).map(({ id, title, area, specialty }) => ({ id, title, area, specialty }))} />
    {scope && <p className="result-count">Treino selecionado · <b>{scope}</b></p>}
    {questions.length > 0
      ? <Practice key={key} questions={questions} resume={retomar === '1'} randomScope={retomar === '1' ? ['', '', '', formato].join('/') : key} />
      : <p role="status">Nenhuma questão disponível para esta combinação de filtros.</p>}
    {selected && topicsForSelection(selection).length > 0 && <a className="back-link" href={`/biblioteca/${selected.id}`}>Voltar à teoria</a>}
  </>;
}
