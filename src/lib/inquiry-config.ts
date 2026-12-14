import { getSiteUrl } from './site';
import { legalReady } from './legal';

// Dedicated rental destination confirmed by the client. Legacy env names remain supported.
export function inquiryMailConfig() {
  return {
    from: process.env.RESEND_FROM_EMAIL?.trim() || process.env.INQUIRY_FROM_EMAIL?.trim(),
    to:
      process.env.RENTAL_INQUIRY_TO_EMAIL?.trim() ||
      process.env.INQUIRY_TO_EMAIL?.trim() ||
      'cabinett.gynecologielyon@gmail.com',
  };
}
export type InquiryMode = 'development' | 'disabled' | 'live';
export function inquiryMode(): InquiryMode {
  if (process.env.INQUIRY_MODE === 'development' && process.env.NODE_ENV !== 'production')
    return 'development';
  if (process.env.INQUIRY_MODE !== 'live') return 'disabled';
  if (!process.env.RESEND_API_KEY || !inquiryMailConfig().from || !legalReady() || !getSiteUrl())
    return 'disabled';
  if (
    process.env.NODE_ENV === 'production' &&
    (!process.env.RATE_LIMIT_REDIS_REST_URL?.startsWith('https://') ||
      !process.env.RATE_LIMIT_REDIS_REST_TOKEN ||
      (process.env.RATE_LIMIT_SALT?.length ?? 0) < 32)
  )
    return 'disabled';
  return 'live';
}
