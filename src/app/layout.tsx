import type { Metadata } from 'next';
import { identity } from '@/lib/content';
import { Navigation } from '@/components/navigation';
import { ProgressProvider } from '@/components/progress';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'MedStudy Hub', template: '%s | MedStudy Hub' },
  description: 'Biblioteca médica digital com teoria, questões comentadas e referências científicas por capítulo.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>
    <a href="#principal" className="skip-link">Ir para o conteúdo</a>
    <header className="site-header"><div className="frame header-inner">
      <a href="/" className="brand" aria-label="MedStudy Hub, início">
        <span className="brand-symbol" aria-hidden="true">M</span>
        MedStudy <i>Hub</i>
      </a>
      <Navigation />
    </div></header>
    <ProgressProvider records={identity}><main id="principal" className="frame page">{children}</main></ProgressProvider>
    <footer className="site-footer"><div className="frame footer-inner">
      <span>MedStudy Hub</span>
      <p>Material educacional. Consulte o histórico de revisão na Central científica.</p>
    </div></footer>
  </body></html>;
}
