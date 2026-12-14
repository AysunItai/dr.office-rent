import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const paths = [
  '/',
  '/cabinets',
  '/cabinets/salle-echographie-lyon',
  '/equipements',
  '/conditions',
  '/mentions-legales',
  '/politique-de-confidentialite',
];
const allowed = new Set([...paths, '/contact']);
function html(path) {
  return readFileSync(`.next/server/app/${path === '/' ? 'index' : path.slice(1)}.html`, 'utf8');
}
test('built public pages render a unique title, one H1 and French language', () => {
  const titles = new Set();
  for (const path of paths) {
    const source = html(path);
    assert.match(source, /<html lang="fr"/);
    assert.equal((source.match(/<h1[\s>]/g) || []).length, 1, path);
    const title = source.match(/<title>(.*?)<\/title>/)?.[1];
    assert.ok(title, path);
    titles.add(title);
    assert.match(source, /<meta name="description" content="[^"]+"/);
  }
  assert.equal(titles.size, paths.length);
});
test('unconfigured production pages never publish localhost or a provisional canonical domain', () => {
  for (const path of paths) {
    const source = html(path);
    assert.ok(!source.includes('http://localhost'), path);
    assert.ok(!source.includes('locationcabinetlyon.fr'), path);
    assert.ok(!source.includes('rel="canonical"'), path);
    assert.match(source, /name="robots" content="noindex, nofollow"/, path);
  }
});
test('all rendered internal links resolve to implemented public routes or valid page anchors', () => {
  for (const path of paths) {
    const source = html(path);
    for (const [, href] of source.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      if (href.startsWith('/') && !href.startsWith('//'))
        assert.ok(allowed.has(href.split(/[?#]/)[0]), `${path}: ${href}`);
      if (href.startsWith('#'))
        assert.ok(source.includes(`id="${href.slice(1)}"`), `${path}: ${href}`);
    }
  }
});
test('room and homepage show the authentic room and confirmed turnkey inclusions', () => {
  for (const path of ['/', '/cabinets/salle-echographie-lyon']) {
    const source = html(path);
    assert.ok(source.includes('img1.jpeg'));
    assert.ok(source.includes('Ménage'));
    assert.ok(source.includes('consommables'));
    assert.ok(source.includes('Sans frais cachés') || source.includes('SANS FRAIS CACHÉS'));
    assert.ok(!source.includes('Photographies à venir'));
    assert.ok(!source.includes('hero1.webp'));
    assert.ok(source.includes('150'));
    assert.ok(source.includes('HT / jour'));
    assert.ok(source.includes('Samsung V8'));
    assert.ok(source.includes('2026'));
    assert.ok(source.includes('Demander les disponibilités'));
    assert.ok(source.includes('<img '));
  }
});
test('built robots blocks indexing and sitemap omits unconfirmed production URLs', () => {
  assert.match(readFileSync('.next/server/app/robots.txt.body', 'utf8'), /Disallow: \//);
  assert.ok(!readFileSync('.next/server/app/sitemap.xml.body', 'utf8').includes('<loc>'));
});

test('only the featured room image is preloaded; gallery images are lazy and have responsive sizes', () => {
  for (const path of ['/', '/cabinets/salle-echographie-lyon']) {
    const source = html(path);
    const imagePreloads = [...source.matchAll(/<link\b[^>]+>/g)]
      .map((m) => m[0])
      .filter((tag) => tag.includes('rel="preload"') && tag.includes('as="image"'));
    assert.equal(imagePreloads.length, 1, path);
    assert.ok(imagePreloads[0].includes('img1.jpeg'));
    assert.match(imagePreloads[0], /fetchpriority="high"/i);
    const images = [...source.matchAll(/<img\b[^>]+>/g)].map((m) => m[0]);
    assert.equal(images.filter((tag) => /fetchpriority="high"/i.test(tag)).length, 1, path);
    assert.equal(images.length, path === '/' ? 7 : 6, path);
    assert.equal(
      images.filter((tag) => tag.includes('loading="lazy"')).length,
      images.length - 1,
      path,
    );
    for (const image of images) {
      assert.match(image, /alt="[^"]+"/);
      assert.ok(image.includes('srcSet='));
      assert.ok(image.includes('sizes='));
      assert.ok(image.includes('/_next/image?'));
    }
    assert.equal((source.match(/room-photo room-photo--gallery/g) || []).length, 4, path);
  }
});
