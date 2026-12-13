import type { MetadataRoute } from 'next';
import { getSiteUrl, isIndexable } from '@/lib/site';
import { listedRooms, roomHref } from '@/lib/rooms';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  if (!base || !isIndexable()) return [];
  return [
    '/',
    '/cabinets',
    ...listedRooms.map(roomHref),
    '/equipements',
    '/conditions',
    '/contact',
    '/mentions-legales',
    '/politique-de-confidentialite',
  ].map((path) => ({
    url: new URL(path, base).href,
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : path.startsWith('/cabinets') ? 0.8 : 0.5,
  }));
}
