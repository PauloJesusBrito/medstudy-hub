'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  ['/', 'Painel'],
  ['/biblioteca', 'Biblioteca'],
  ['/pratica', 'Questões'],
  ['/cientifica', 'Central científica'],
];

export function Navigation() {
  const path = usePathname();
  return <nav className="main-nav" aria-label="Navegação principal">
    {items.map(([href, label]) => {
      const active = path === href || (href !== '/' && path.startsWith(href + '/'));
      return <Link key={href} href={href} aria-current={active ? 'page' : undefined}>{label}</Link>;
    })}
    <a href="/caderno.html">Caderno completo</a>
  </nav>;
}
