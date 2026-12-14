import { inquiryMailConfig } from './inquiry-config';
import { createHash } from 'node:crypto';
import type { Inquiry } from './inquiry-schema';
import type { Room } from './rooms';
export function inquiryEmailText(data: Inquiry, room: Room) {
  return [
    'Demande professionnelle — OPÉRA Cabinets',
    `Objet : ${data.intent === 'visit' ? 'Demande de visite' : 'Disponibilités'}`,
    `Cabinet : ${room.title} (${room.id})`,
    `Nom : ${data.fullName}`,
    `E-mail : ${data.email}`,
    `Téléphone : ${data.phone || 'Non renseigné'}`,
    `Profession : ${data.profession}${data.otherProfession ? ` — ${data.otherProfession}` : ''}`,
    `Dates ou jours souhaités : ${data.desiredDays}`,
    '',
    'Message :',
    data.message || 'Non renseigné',
    '',
    'Le demandeur a accepté le traitement de sa demande et pris connaissance de la politique de confidentialité.',
    'Cette demande ne constitue ni une réservation confirmée ni une validation de l’éligibilité.',
  ].join('\n');
}
export async function sendInquiryEmail(data: Inquiry, room: Room): Promise<boolean> {
  const { from, to } = inquiryMailConfig();
  const text = inquiryEmailText(data, room);
  // Stable across retries and tabs for identical content on the same UTC day.
  const key = createHash('sha256')
    .update(`${new Date().toISOString().slice(0, 10)}:${text}`)
    .digest('hex');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `inquiry-${key}`,
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: data.email,
      subject: `OPÉRA — ${data.intent === 'visit' ? 'Demande de visite' : 'Demande de disponibilités'}`,
      text,
    }),
    signal: AbortSignal.timeout(12_000),
    cache: 'no-store',
  });
  if (!response.ok) return false;
  const result = (await response.json()) as { id?: unknown; error?: unknown };
  return typeof result.id === 'string' && result.id.length > 0 && !result.error;
}
