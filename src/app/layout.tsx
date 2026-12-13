import type { Metadata } from 'next';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getSiteUrl, isIndexable, siteName } from '@/lib/site';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: 'Cabinet d’échographie à louer à Lyon | OPÉRA Cabinets',
    template: `%s | ${siteName}`,
  },
  description:
    'Un cabinet d’échographie équipé de 20 m² à Lyon 1er. Samsung V8 (2026), location à la journée à 150 € HT. Disponibilités sur demande.',
  robots: { index: isIndexable(), follow: isIndexable() },
  applicationName: siteName,
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <Header />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
