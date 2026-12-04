import Link from 'next/link';
export default function NotFound() {
  return <><h1>Página não encontrada</h1><p className="lede">Confira o endereço ou volte à biblioteca.</p>
    <Link className="button" href="/biblioteca">Abrir biblioteca</Link></>;
}
