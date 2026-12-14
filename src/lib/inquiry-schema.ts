import { z } from 'zod';
export const professions = [
  'Médecin échographiste',
  'Sage-femme échographiste',
  'Autre (à préciser)',
] as const;
const singleLine = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `${label} : veuillez compléter ce champ.`)
    .max(max, `${label} : ${max} caractères maximum.`)
    .refine(
      (v) => !/[\r\n\u0000-\u001f\u007f]/.test(v),
      'Ce champ doit tenir sur une seule ligne.',
    );
export const inquirySchema = z
  .object({
    fullName: singleLine(2, 100, 'Nom complet'),
    email: z
      .string()
      .trim()
      .max(254)
      .email('Saisissez une adresse e-mail valide.')
      .refine((v) => !/[\r\n]/.test(v), 'Adresse e-mail invalide.'),
    phone: z
      .string()
      .trim()
      .min(8, 'Saisissez votre numéro de téléphone.')
      .max(30)
      .refine(
        (v) => /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 8,
        'Saisissez un numéro de téléphone valide.',
      ),
    profession: z.enum(professions, { error: 'Sélectionnez votre profession.' }),
    otherProfession: singleLine(0, 120, 'Précision de votre profession'),
    desiredDays: singleLine(3, 250, 'Dates ou jours souhaités'),
    message: z
      .string()
      .trim()
      .min(10, 'Décrivez votre projet en au moins 10 caractères.')
      .max(3000, 'Votre message doit contenir au maximum 3 000 caractères.')
      .refine(
        (v) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v),
        'Le message contient des caractères non autorisés.',
      ),
    consent: z.literal(true, { error: 'Veuillez accepter le traitement de votre demande.' }),
    roomId: z.string().min(1).max(80),
    intent: z.enum(['availability', 'visit']),
    website: z.string().max(200),
    startedAt: z.number().int().positive(),
    submissionId: z.string().uuid(),
  })
  .superRefine((data, ctx) => {
    if (data.profession === 'Autre (à préciser)' && data.otherProfession.length < 2)
      ctx.addIssue({
        code: 'custom',
        path: ['otherProfession'],
        message: 'Précisez votre profession.',
      });
  });
export type Inquiry = z.infer<typeof inquirySchema>;
export type FieldErrors = Partial<Record<keyof Inquiry, string>>;
export function validationErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof Inquiry;
    if (field && !fields[field]) fields[field] = issue.message;
  }
  return fields;
}
