import { Library } from '@/components/library';
import { libraryCards } from '@/lib/content';

export const metadata = { title: 'Biblioteca' };
export default function LibraryPage() {
  return <><p className="eyebrow">Acervo médico</p><h1>Biblioteca</h1>
    <p className="lede">Percorra a teoria, os tratamentos e as referências de cada tema.</p>
    <Library chapters={libraryCards()} />
  </>;
}
