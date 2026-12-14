import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { featuredRoom } from '../src/lib/rooms';

test('published photographs exist, match their declared dimensions and are distinct files', async () => {
  const hashes = new Set<string>();
  for (const photo of featuredRoom.images) {
    const data = await readFile(`public${photo.src}`);
    const metadata = await sharp(data).metadata();
    assert.equal(metadata.width, photo.width, photo.src);
    assert.equal(metadata.height, photo.height, photo.src);
    assert.ok(photo.alt.length > 20);
    assert.ok(photo.caption.length > 0);
    hashes.add(createHash('sha256').update(data).digest('hex'));
  }
  assert.equal(hashes.size, featuredRoom.images.length);
});

test('the room photograph is not mislabelled as Samsung and the other consultation room is excluded', () => {
  const hero = featuredRoom.images[0];
  assert.equal(hero.src, '/images/clinic2.jpeg');
  assert.match(hero.alt, /Voluson/);
  assert.match(hero.note || '', /photographié est un Voluson/);
  assert.match(hero.note || '', /offre de location prévoit un Samsung V8/);
  assert.ok(!featuredRoom.images.some((photo) => photo.src.includes('hero1')));
});
