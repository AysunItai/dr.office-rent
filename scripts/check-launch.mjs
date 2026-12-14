import { existsSync, readFileSync } from 'node:fs';
for (const path of ['.env.local', '.env']) if (existsSync(path)) process.loadEnvFile(path);
const missing = [];
if (!(process.env.RESEND_FROM_EMAIL?.trim() || process.env.INQUIRY_FROM_EMAIL?.trim()))
  missing.push('RESEND_FROM_EMAIL (verified sender)');
const required = [
  'SITE_URL',
  'RESEND_API_KEY',
  'RATE_LIMIT_REDIS_REST_URL',
  'RATE_LIMIT_REDIS_REST_TOKEN',
  'RATE_LIMIT_SALT',
  'LEGAL_ENTITY',
  'LEGAL_REGISTRATION',
  'LEGAL_ADDRESS',
  'LEGAL_CONTACT_EMAIL',
  'LEGAL_CONTACT_PHONE',
  'LEGAL_PUBLICATION_DIRECTOR',
  'LEGAL_HOST_DETAILS',
  'PRIVACY_RETENTION',
  'PRIVACY_PROCESSORS',
];
for (const key of required) if (!process.env[key]?.trim()) missing.push(key);
if (process.env.INQUIRY_MODE !== 'live') missing.push('INQUIRY_MODE=live');
if (process.env.LEGAL_READY !== 'true') missing.push('LEGAL_READY=true after client review');
if (process.env.SITE_INDEXABLE !== 'true')
  missing.push('SITE_INDEXABLE=true for approved public launch');
try {
  const url = new URL(process.env.SITE_URL);
  if (
    url.protocol !== 'https:' ||
    url.pathname !== '/' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    missing.push('SITE_URL must be an HTTPS origin');
} catch {
  missing.push('Valid confirmed SITE_URL');
}
if ((process.env.RATE_LIMIT_SALT?.length ?? 0) < 32)
  missing.push('RATE_LIMIT_SALT must be at least 32 characters');
if (readFileSync('src/lib/rooms.ts', 'utf8').includes('images: [],'))
  missing.push(
    'Client-approved photographs in src/lib/rooms.ts (or explicitly approve fallback for launch)',
  );
if (missing.length) {
  console.error(
    'Launch is not ready. Complete these items (no secret values displayed):\n' +
      missing.map((item) => `- ${item}`).join('\n'),
  );
  process.exitCode = 1;
} else {
  console.log(
    'Configuration checks passed. Complete docs/DEPLOYMENT.md, including a real delivery test and client approval, before deploying.',
  );
}
