'use client';

import { usePathname } from 'next/navigation';

const items = [
  ['/', 'Painel'],
  ['/biblioteca', 'Áreas de Estudo'],
  ['/pratica', 'Banco de Questões'],
  ['/residencia', 'Residência Médica'],
  ['/cientifica', 'Central científica'],
];

export function Navigation() {
  const path = usePathname();
  return <nav className="main-nav" aria-label="Navegação principal">
    {items.map(([href, label]) => {
      const active = path === href || (href !== '/' && path.startsWith(href + '/'));
      return <a key={href} href={href} aria-current={active ? 'page' : undefined}>{label}</a>;
    })}
  </nav>;
}
