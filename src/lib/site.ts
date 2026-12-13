import type { Metadata } from 'next';
export const siteName = 'OPÉRA · Cabinets';
export const publicRoutes = [
  '/',
  '/cabinets',
  '/cabinets/salle-echographie-lyon',
  '/equipements',
  '/conditions',
  '/contact',
  '/mentions-legales',
  '/politique-de-confidentialite',
];
export function getSiteUrl(): URL | undefined {
  const value = process.env.SITE_URL;
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    )
      return undefined;
    return url;
  } catch {
    return undefined;
  }
}
export function isIndexable() {
  return (
    Boolean(getSiteUrl()) &&
    process.env.SITE_INDEXABLE === 'true' &&
    (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
  );
}
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const base = getSiteUrl();
  return {
    title,
    description,
    alternates: base ? { canonical: new URL(path, base).href } : undefined,
    openGraph: {
      title: `${title} | ${siteName}`,
      description,
      siteName,
      locale: 'fr_FR',
      type: 'website',
      ...(base
        ? {
            url: new URL(path, base).href,
            images: [
              {
                url: new URL('/social-image', base).href,
                width: 1200,
                height: 630,
                alt: 'OPÉRA Cabinets — Cabinet d’échographie à Lyon',
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(base ? { images: [new URL('/social-image', base).href] } : {}),
    },
  };
}
export const navigation = [
  { href: '/cabinets', label: 'Le cabinet' },
  { href: '/equipements', label: 'L’équipement' },
  { href: '/conditions', label: 'Tarifs & modalités' },
];
export const mapHref =
  'https://www.google.com/maps/dir/?api=1&destination=9%20rue%20du%20Pr%C3%A9sident%20%C3%89douard%20Herriot%2069001%20Lyon%20France';
