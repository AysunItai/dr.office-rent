import { inquirySchema, validationErrors } from '@/lib/inquiry-schema';
import { inquiryMode } from '@/lib/inquiry-config';
import { listedRooms } from '@/lib/rooms';
import { checkRateLimit } from '@/lib/rate-limit';
import { sendInquiryEmail } from '@/lib/inquiry-email';
import { getSiteUrl } from '@/lib/site';
export const runtime = 'nodejs';
const MAX_BYTES = 16_384;
function reply(data: unknown, status: number, extraHeaders: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...extraHeaders } });
}
async function readBody(request: Request): Promise<unknown> {
  if (!request.body) throw new Error('empty');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error('large');
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const requestUrl = new URL(request.url);
  let allowedOrigin =
    process.env.NODE_ENV === 'production' ? getSiteUrl()?.origin : requestUrl.origin;
  // Next's local server may normalize 127.0.0.1 to localhost internally.
  // Accept equivalent loopback origins only in development, on the same protocol and port.
  if (process.env.NODE_ENV !== 'production' && origin) {
    try {
      const incoming = new URL(origin);
      const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);
      if (
        loopback.has(requestUrl.hostname) &&
        loopback.has(incoming.hostname) &&
        incoming.protocol === requestUrl.protocol &&
        incoming.port === requestUrl.port
      )
        allowedOrigin = incoming.origin;
    } catch {
      /* Invalid origins are rejected below. */
    }
  }
  if (!origin || origin !== allowedOrigin || request.headers.get('sec-fetch-site') === 'cross-site')
    return reply({ message: 'Origine de la demande non autorisée.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return reply({ message: 'Format de demande non accepté.' }, 415);
  if (Number(request.headers.get('content-length')) > MAX_BYTES)
    return reply({ message: 'Votre demande est trop volumineuse.' }, 413);
  let body: unknown;
  try {
    body = await readBody(request);
  } catch (error) {
    return reply(
      { message: 'Votre demande est invalide ou trop volumineuse.' },
      error instanceof Error && error.message === 'large' ? 413 : 400,
    );
  }
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success)
    return reply(
      { message: 'Vérifiez les champs indiqués.', errors: validationErrors(parsed.error) },
      422,
    );
  const data = parsed.data;
  if (
    data.website ||
    Date.now() - data.startedAt < 2000 ||
    Date.now() - data.startedAt > 86_400_000
  )
    return reply(
      {
        message:
          'Veuillez patienter quelques secondes ou recharger le formulaire avant de réessayer.',
      },
      400,
    );
  const room = listedRooms.find((room) => room.id === data.roomId);
  if (!room) return reply({ message: 'Ce cabinet ne peut pas faire l’objet d’une demande.' }, 422);
  const mode = inquiryMode();
  if (mode === 'disabled')
    return reply(
      {
        message:
          'Le formulaire n’est pas encore ouvert à l’envoi. Aucune demande n’a été transmise.',
      },
      503,
    );
  try {
    // Vercel overwrites x-vercel-forwarded-for. Do not trust arbitrary forwarded headers.
    // Non-Vercel hosts share one conservative bucket; adapt only to a verified reverse proxy.
    const ip =
      process.env.VERCEL === '1'
        ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'unknown'
        : 'local-shared';
    if (!(await checkRateLimit(ip)))
      return reply({ message: 'Trop de tentatives. Veuillez réessayer dans 15 minutes.' }, 429, {
        'Retry-After': '900',
      });
  } catch {
    return reply(
      {
        message:
          'Le service est momentanément indisponible. Aucune demande n’a été transmise. Réessayez plus tard.',
      },
      503,
    );
  }
  if (mode === 'development')
    return reply(
      {
        status: 'development',
        message:
          'Mode développement : votre formulaire est valide. Aucun e-mail n’a été envoyé et aucune donnée n’a été conservée.',
      },
      200,
    );
  try {
    if (!(await sendInquiryEmail(data, room)))
      return reply(
        {
          message:
            'L’envoi n’a pas pu être confirmé. Vos champs sont conservés sur cette page ; veuillez réessayer.',
        },
        502,
      );
    return reply(
      {
        status: 'sent',
        message:
          'Votre demande a été transmise. Le centre reviendra vers vous pour échanger sur votre projet. La location reste à confirmer.',
      },
      200,
    );
  } catch {
    return reply(
      {
        message:
          'L’envoi n’a pas pu être confirmé. Veuillez réessayer : la protection contre les doublons reste active.',
      },
      502,
    );
  }
}
