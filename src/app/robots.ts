import type { MetadataRoute } from 'next';
import { getSiteUrl, isIndexable } from '@/lib/site';
export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  if (!isIndexable() || !base) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: new URL('/sitemap.xml', base).href,
  };
}
