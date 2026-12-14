import test from 'node:test';
import assert from 'node:assert/strict';
import { featuredRoom, rooms, formatPrice } from '../src/lib/rooms';
import { getSiteUrl, isIndexable, pageMetadata } from '../src/lib/site';
import { inquirySchema } from '../src/lib/inquiry-schema';
import { localRateLimit, anonymousKey } from '../src/lib/rate-limit';
import { inquiryEmailText, sendInquiryEmail } from '../src/lib/inquiry-email';
import sitemap from '../src/app/sitemap';
import robots from '../src/app/robots';
import { inquiryMailConfig } from '../src/lib/inquiry-config';
import { POST } from '../src/app/api/inquiry/route';
const valid = {
  fullName: 'Camille Exemple',
  email: 'camille@example.test',
  phone: '+33 6 00 00 00 00',
  profession: 'Médecin échographiste' as const,
  otherProfession: '',
  desiredDays: 'Les mardis en septembre',
  message: 'Je souhaite échanger sur les jours proposés.',
  consent: true as const,
  roomId: featuredRoom.id,
  intent: 'availability' as const,
  website: '',
  startedAt: Date.now() - 5000,
  submissionId: '658e151c-7b93-49c8-bca0-02b11a6433d4',
};
function request(body: unknown, overrides: Record<string, string> = {}) {
  return new Request('http://localhost:3100/api/inquiry', {
    method: 'POST',
    headers: { origin: 'http://localhost:3100', 'content-type': 'application/json', ...overrides },
    body: JSON.stringify(body),
  });
}
async function withEnv(
  values: Record<string, string | undefined>,
  run: () => void | Promise<void>,
) {
  const old = { ...process.env };
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    await run();
  } finally {
    process.env = old;
  }
}
test('only the confirmed room is listed with supplied photos and no invented availability', () => {
  assert.equal(rooms.length, 1);
  assert.equal(featuredRoom.surfaceM2, 20);
  assert.equal(featuredRoom.pricePerDayExTax, 150);
  assert.equal(featuredRoom.status, 'on-request');
  assert.deepEqual(
    featuredRoom.images.map((image) => image.src),
    ['/images/img1.jpeg', '/images/img2.jpeg', '/images/img3.jpeg', '/images/img4.jpeg'],
  );
  assert.deepEqual(featuredRoom.includedServices, ['Ménage inclus', 'Consommables inclus']);
  assert.deepEqual(
    featuredRoom.equipment.map((e) => e.id),
    ['ultrasound', 'furniture', 'computer', 'printer', 'imonecho', 'medifile', 'vitale'],
  );
  assert.equal(new Set(rooms.map((r) => r.slug)).size, rooms.length);
});
test('French price stays HT, without a calculated tax-inclusive amount', () => {
  assert.match(formatPrice(150), /^150\s€ HT \/ jour$/);
  assert.ok(!formatPrice(150).includes('TTC'));
});
test('validation accepts a complete professional inquiry', () => {
  assert.ok(inquirySchema.safeParse(valid).success);
  assert.equal(inquirySchema.safeParse({ ...valid, phone: '', message: '' }).success, false);
});
test('validation rejects missing consent, invalid email, header injection, oversized and missing fields', () => {
  for (const invalid of [
    { consent: false },
    { email: 'invalid' },
    { fullName: 'x' },
    { desiredDays: '' },
    { phone: 'hello' },
    { phone: '' },
    { message: '' },
    { message: '   ' },
    { profession: 'Dentiste' },
    { fullName: 'Name\r\nBcc: example@test.test' },
    { message: 'x'.repeat(3001) },
    { submissionId: 'not-a-uuid' },
  ])
    assert.equal(inquirySchema.safeParse({ ...valid, ...invalid }).success, false);
});
test('other profession must be explained and does not confer eligibility', () => {
  assert.equal(
    inquirySchema.safeParse({ ...valid, profession: 'Autre (à préciser)' }).success,
    false,
  );
  assert.ok(
    inquirySchema.safeParse({
      ...valid,
      profession: 'Autre (à préciser)',
      otherProfession: 'Activité à préciser',
    }).success,
  );
});
test('local rate limit allows five requests then expires', () => {
  const key = 'test-expiry';
  for (let i = 0; i < 5; i++) assert.equal(localRateLimit(key, 100), true);
  assert.equal(localRateLimit(key, 100), false);
  assert.equal(localRateLimit(key, 900_101), true);
  assert.equal(anonymousKey('192.0.2.1').length, 64);
  assert.ok(!anonymousKey('192.0.2.1').includes('192.0.2.1'));
});
test('metadata, sitemap and robots never invent an unconfirmed domain', async () => {
  await withEnv({ SITE_URL: undefined, SITE_INDEXABLE: 'true' }, () => {
    assert.equal(getSiteUrl(), undefined);
    assert.equal(isIndexable(), false);
    assert.equal(pageMetadata('Titre', 'Description', '/contact').alternates, undefined);
    assert.deepEqual(sitemap(), []);
    assert.deepEqual(robots().rules, { userAgent: '*', disallow: '/' });
  });
});
test('confirmed canonical URLs and sitemap cover all public pages, previews remain noindex', async () => {
  await withEnv(
    { SITE_URL: 'https://example.test', SITE_INDEXABLE: 'true', VERCEL_ENV: 'production' },
    () => {
      assert.equal(
        pageMetadata('Titre', 'Description', '/contact').alternates?.canonical,
        'https://example.test/contact',
      );
      assert.equal(sitemap().length, 8);
      assert.equal(robots().sitemap, 'https://example.test/sitemap.xml');
      process.env.VERCEL_ENV = 'preview';
      assert.equal(isIndexable(), false);
      assert.deepEqual(sitemap(), []);
    },
  );
});
test('canonical origin rejects non-HTTPS URLs, credentials and paths', async () => {
  for (const value of [
    'http://example.test',
    'https://user:pass@example.test',
    'https://example.test/path',
    'https://example.test/?test=1',
    'broken',
  ])
    await withEnv({ SITE_URL: value }, () => assert.equal(getSiteUrl(), undefined));
});
test('email is plain text with fixed subject data and no HTML interpolation', () => {
  const text = inquiryEmailText({ ...valid, message: '<script>test</script>' }, featuredRoom);
  assert.ok(text.includes('Camille Exemple'));
  assert.ok(text.includes('ne constitue ni une réservation'));
  assert.ok(text.includes('<script>test</script>'));
});
test('email success requires provider acknowledgement; failures are never success', async () => {
  const original = globalThis.fetch;
  try {
    for (const response of [
      new Response('{}', { status: 200 }),
      new Response('{"id":""}', { status: 200 }),
      new Response('{"error":"denied"}', { status: 401 }),
      new Response('{"id":"x","error":"failed"}', { status: 200 }),
    ]) {
      globalThis.fetch = async () => response;
      assert.equal(await sendInquiryEmail(valid, featuredRoom), false);
    }
    const keys: string[] = [];
    globalThis.fetch = async (_url, init) => {
      keys.push((init?.headers as Record<string, string>)['Idempotency-Key']);
      return Response.json({ id: 'provider-accepted-id' });
    };
    assert.equal(await sendInquiryEmail(valid, featuredRoom), true);
    assert.equal(
      await sendInquiryEmail(
        { ...valid, submissionId: 'fc02d312-41f4-4279-aaed-a54a3a4fa52d' },
        featuredRoom,
      ),
      true,
    );
    assert.equal(keys[0], keys[1]);
  } finally {
    globalThis.fetch = original;
  }
});
test('endpoint rejects cross-origin, wrong content type, malformed, oversized and invalid requests', async () => {
  await withEnv({ NODE_ENV: 'test' }, async () => {
    assert.equal((await POST(request(valid, { origin: 'https://other.test' }))).status, 403);
    assert.equal((await POST(request(valid, { 'content-type': 'text/plain' }))).status, 415);
    assert.equal((await POST(request(valid, { 'content-length': '20000' }))).status, 413);
    assert.equal((await POST(request({ ...valid, message: 'x'.repeat(17000) }))).status, 413);
    assert.equal((await POST(request({ ...valid, consent: false }))).status, 422);
    assert.equal((await POST(request({ ...valid, website: 'spam.test' }))).status, 400);
    assert.equal((await POST(request({ ...valid, startedAt: Date.now() }))).status, 400);
    assert.equal((await POST(request({ ...valid, roomId: 'unknown' }))).status, 422);
  });
});
test('disabled endpoint never acknowledges delivery', async () => {
  await withEnv({ NODE_ENV: 'test', INQUIRY_MODE: 'disabled' }, async () => {
    const response = await POST(request(valid));
    assert.equal(response.status, 503);
    assert.equal((await response.json()).status, undefined);
  });
});
test('development endpoint validates without contacting an email provider', async () => {
  await withEnv(
    {
      NODE_ENV: 'test',
      INQUIRY_MODE: 'development',
      RATE_LIMIT_REDIS_REST_URL: undefined,
      RATE_LIMIT_REDIS_REST_TOKEN: undefined,
    },
    async () => {
      const original = globalThis.fetch;
      globalThis.fetch = async () => {
        throw new Error('Unexpected network request');
      };
      try {
        const response = await POST(request(valid));
        assert.equal(response.status, 200);
        assert.equal((await response.json()).status, 'development');
      } finally {
        globalThis.fetch = original;
      }
    },
  );
});
test('production route accepts only provider-confirmed sends and fails closed on limiter/provider errors', async () => {
  const values = {
    NODE_ENV: 'production',
    INQUIRY_MODE: 'live',
    SITE_URL: 'https://example.test',
    RESEND_API_KEY: 'test-only-key',
    INQUIRY_FROM_EMAIL: 'sender@example.test',
    INQUIRY_TO_EMAIL: 'owner@example.test',
    RATE_LIMIT_REDIS_REST_URL: 'https://limiter.example.test',
    RATE_LIMIT_REDIS_REST_TOKEN: 'test-only-token',
    RATE_LIMIT_SALT: 'test-only-salt-at-least-thirty-two-characters',
    LEGAL_READY: 'true',
    LEGAL_ENTITY: 'Test fixture',
    LEGAL_REGISTRATION: 'Test fixture',
    LEGAL_ADDRESS: 'Test fixture',
    LEGAL_CONTACT_EMAIL: 'privacy@example.test',
    LEGAL_CONTACT_PHONE: 'Test fixture',
    LEGAL_PUBLICATION_DIRECTOR: 'Test fixture',
    LEGAL_HOST_DETAILS: 'Test fixture',
    PRIVACY_RETENTION: 'Test fixture',
    PRIVACY_PROCESSORS: 'Test fixture',
  };
  await withEnv(values, async () => {
    const original = globalThis.fetch;
    try {
      let providerCalls = 0;
      for (const scenario of [
        { count: 1, provider: { id: 'accepted-id' }, status: 200 },
        { count: 1, provider: {}, status: 502 },
        { count: 6, provider: { id: 'must-not-send' }, status: 429 },
        { count: null, provider: { id: 'must-not-send' }, status: 503 },
      ]) {
        const before = providerCalls;
        globalThis.fetch = async (url, init) => {
          if (String(url).includes('limiter.example.test')) {
            const body = String(init?.body);
            assert.ok(!body.includes(valid.email));
            assert.ok(!body.includes(valid.fullName));
            assert.ok(body.includes('900000'));
            return Response.json({ result: scenario.count });
          }
          providerCalls++;
          return Response.json(scenario.provider);
        };
        const response = await POST(request(valid, { origin: 'https://example.test' }));
        assert.equal(response.status, scenario.status);
        const body = await response.json();
        if (scenario.status === 200) assert.equal(body.status, 'sent');
        else assert.equal(body.status, undefined);
        if (scenario.status >= 429 && scenario.status !== 502) assert.equal(providerCalls, before);
      }
      globalThis.fetch = async (url) => {
        if (String(url).includes('limiter.example.test')) return Response.json({ result: 1 });
        throw new Error('Provider timeout');
      };
      assert.equal((await POST(request(valid, { origin: 'https://example.test' }))).status, 502);
      delete process.env.LEGAL_ENTITY;
      assert.equal((await POST(request(valid, { origin: 'https://example.test' }))).status, 503);
    } finally {
      globalThis.fetch = original;
    }
  });
});
test('production cannot enable development-only fake delivery', async () => {
  await withEnv(
    { NODE_ENV: 'production', INQUIRY_MODE: 'development', SITE_URL: 'https://example.test' },
    async () => {
      const response = await POST(request(valid, { origin: 'https://example.test' }));
      assert.equal(response.status, 503);
      assert.equal((await response.json()).status, undefined);
    },
  );
});

test('rental email uses the confirmed recipient by default and honors configured addresses', async () => {
  await withEnv(
    {
      RENTAL_INQUIRY_TO_EMAIL: undefined,
      INQUIRY_TO_EMAIL: undefined,
      RESEND_FROM_EMAIL: 'sender@example.test',
    },
    () => {
      assert.equal(inquiryMailConfig().to, 'cabinett.gynecologielyon@gmail.com');
      assert.equal(inquiryMailConfig().from, 'sender@example.test');
      process.env.RENTAL_INQUIRY_TO_EMAIL = 'rental@example.test';
      assert.equal(inquiryMailConfig().to, 'rental@example.test');
      process.env.INQUIRY_TO_EMAIL = 'legacy@example.test';
      assert.equal(inquiryMailConfig().to, 'rental@example.test');
    },
  );
});

test('development loopback aliases work but different ports and production loopback origins do not', async () => {
  await withEnv({ NODE_ENV: 'test', INQUIRY_MODE: 'disabled' }, async () => {
    assert.equal((await POST(request(valid, { origin: 'http://127.0.0.1:3100' }))).status, 503);
    assert.equal((await POST(request(valid, { origin: 'http://127.0.0.1:4100' }))).status, 403);
    assert.equal((await POST(request(valid, { origin: 'invalid' }))).status, 403);
  });
  await withEnv({ NODE_ENV: 'production', SITE_URL: 'https://example.test' }, async () => {
    assert.equal((await POST(request(valid, { origin: 'http://127.0.0.1:3100' }))).status, 403);
  });
});
