import { createHmac, randomBytes } from 'node:crypto';
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const buckets = new Map<string, { count: number; expires: number }>();
const developmentSalt = randomBytes(32).toString('hex');
export function anonymousKey(ip: string) {
  return createHmac('sha256', process.env.RATE_LIMIT_SALT || developmentSalt)
    .update(ip)
    .digest('hex');
}
export function localRateLimit(key: string, now = Date.now()) {
  for (const [id, bucket] of buckets) if (bucket.expires <= now) buckets.delete(id);
  const bucket = buckets.get(key);
  if (!bucket) {
    if (buckets.size >= 10_000) return false;
    buckets.set(key, { count: 1, expires: now + WINDOW_MS });
    return true;
  }
  bucket.count++;
  return bucket.count <= MAX_REQUESTS;
}
export async function checkRateLimit(ip: string): Promise<boolean> {
  const key = anonymousKey(ip);
  const url = process.env.RATE_LIMIT_REDIS_REST_URL;
  const token = process.env.RATE_LIMIT_REDIS_REST_TOKEN;
  if (!url || !token) {
    if (process.env.NODE_ENV === 'production') throw new Error('Rate limiter is not configured');
    return localRateLimit(key);
  }
  // Atomic fixed-window bucket creation. No raw IP or inquiry contents stored. TTL: 15 min.
  const script =
    "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('PEXPIRE',KEYS[1],ARGV[1]) end; return n";
  const result = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', script, '1', `opera:inquiry:${key}`, String(WINDOW_MS)]),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });
  if (!result.ok) throw new Error('Rate limiter unavailable');
  const data = (await result.json()) as { result?: unknown; error?: string };
  if (data.error || typeof data.result !== 'number')
    throw new Error('Invalid rate limiter response');
  return data.result <= MAX_REQUESTS;
}
