export const requiredLegalFields = [
  'LEGAL_ENTITY',
  'LEGAL_REGISTRATION',
  'LEGAL_ADDRESS',
  'LEGAL_CONTACT_EMAIL',
  'LEGAL_CONTACT_PHONE',
  'LEGAL_PUBLICATION_DIRECTOR',
  'LEGAL_HOST_DETAILS',
  'PRIVACY_RETENTION',
  'PRIVACY_PROCESSORS',
] as const;
export function legalReady() {
  return (
    process.env.LEGAL_READY === 'true' &&
    requiredLegalFields.every((key) => Boolean(process.env[key]?.trim()))
  );
}
// Client-approved legal identity only. Never infer this from the patient website.
export function legalDetails() {
  return {
    ready: legalReady(),
    entity: process.env.LEGAL_ENTITY,
    registration: process.env.LEGAL_REGISTRATION,
    address: process.env.LEGAL_ADDRESS,
    email: process.env.LEGAL_CONTACT_EMAIL,
    phone: process.env.LEGAL_CONTACT_PHONE,
    director: process.env.LEGAL_PUBLICATION_DIRECTOR,
    host: process.env.LEGAL_HOST_DETAILS,
    retention: process.env.PRIVACY_RETENTION,
    processors: process.env.PRIVACY_PROCESSORS,
  };
}
