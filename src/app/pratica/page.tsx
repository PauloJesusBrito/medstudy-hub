import Link from 'next/link';
import { Practice } from '@/components/practice';
import { practiceQuestions, topicById, topics } from '@/lib/content';
import { notFound } from 'next/navigation';

export const metadata = { title: 'Questões' };
export default async function PracticePage({ searchParams }: { searchParams: Promise<{ tema?: string | string[] }> }) {
  const { tema } = await searchParams;
  const selected = typeof tema === 'string' ? topicById.get(tema) : undefined;
  if (tema && !selected) notFound();
  return <>
    <p className="eyebrow">Treino comentado</p><h1>{selected?.title ?? 'Banco de questões'}</h1>
    <p className="lede">Pratique com correção imediata e acompanhe seu progresso.</p>
    <form action="/pratica" className="chapter-filter">
      <label>Capítulo<select name="tema" defaultValue={selected?.id ?? ''}><option value="">Todos os temas</option>
        {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label>
      <button type="submit" className="button secondary">Aplicar capítulo</button>
    </form>
    <Practice key={selected?.id ?? 'all'} questions={practiceQuestions(selected?.id)} />
    {selected && <Link className="back-link" href={`/biblioteca/${selected.id}`}>← Voltar à teoria</Link>}
  </>;
}
