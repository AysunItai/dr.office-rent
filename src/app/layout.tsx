import type { Metadata } from 'next';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ScrollReveals } from '@/components/scroll-reveals';
import { getSiteUrl, isIndexable, siteName } from '@/lib/site';
import './globals.css';
import './hero.css';
import './motion.css';
export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: 'Cabinet d’échographie à louer à Lyon | OPÉRA Cabinets',
    template: `%s | ${siteName}`,
  },
  description:
    'Un cabinet d’échographie équipé de 20 m² à Lyon 1er. Samsung V8 (2026), 150 € HT par jour, ménage et consommables inclus. Disponibilités sur demande.',
  robots: { index: isIndexable(), follow: isIndexable() },
  applicationName: siteName,
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <Header />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <ScrollReveals />
      </body>
    </html>
  );
}
