import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Practice } from '@/components/practice';
import { PracticeFilter } from '@/components/practice-filter';
import { practiceQuestions, topicById, topics, topicsForSelection } from '@/lib/content';
import { specialtyId, studyAreas } from '@/lib/areas';

export const metadata = { title: 'Banco de Questões' };
type Params = Promise<{ tema?: string | string[]; area?: string | string[]; especialidade?: string | string[] }>;

export default async function PracticePage({ searchParams }: { searchParams: Params }) {
  const { tema, area, especialidade } = await searchParams;
  if (Array.isArray(tema) || Array.isArray(area) || Array.isArray(especialidade)) notFound();
  const selected = tema ? topicById.get(tema) : undefined;
  if (tema && !selected) notFound();
  if (area && !studyAreas.some(entry => entry.id === area)) notFound();
  if (especialidade && !topics.some(topic => specialtyId(topic.specialty) === especialidade)) notFound();
  const selection = {
    area: area || (selected ? studyAreas.find(entry => entry.name === selected.area)?.id : undefined),
    specialty: especialidade || (selected ? specialtyId(selected.specialty) : undefined),
    chapter: selected?.id,
  };
  const key = [selection.area, selection.specialty, selection.chapter].join('/');
  const questions = practiceQuestions(selection);
  const scope = selected?.title ?? (selection.area ? studyAreas.find(entry => entry.id === selection.area)?.name : undefined);
  return <>
    <h1>Banco de Questões</h1>
    <p className="lede">Monte seu treino por área, especialidade, capítulo e dificuldade.</p>
    <p><Link href="/cientifica/acervo?tipo=questoes">Consultar provas e questões do Drive</Link></p>
    <PracticeFilter key={key} initial={selection} chapters={topics.filter(topic => topic.questions.length > 0).map(({ id, title, area, specialty }) => ({ id, title, area, specialty }))} />
    {scope && <p className="result-count">Treino selecionado · <b>{scope}</b></p>}
    {questions.length > 0
      ? <Practice key={key} questions={questions} />
      : <p role="status">Nenhuma questão disponível para esta combinação de filtros.</p>}
    {selected && topicsForSelection(selection).length > 0 && <Link className="back-link" href={`/biblioteca/${selected.id}`}>Voltar à teoria</Link>}
  </>;
}
