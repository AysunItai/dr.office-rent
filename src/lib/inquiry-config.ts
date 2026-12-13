import { getSiteUrl } from './site';
import { legalReady } from './legal';
export type InquiryMode = 'development' | 'disabled' | 'live';
export function inquiryMode(): InquiryMode {
  if (process.env.INQUIRY_MODE === 'development' && process.env.NODE_ENV !== 'production')
    return 'development';
  if (process.env.INQUIRY_MODE !== 'live') return 'disabled';
  if (
    !process.env.RESEND_API_KEY ||
    !process.env.INQUIRY_FROM_EMAIL ||
    !process.env.INQUIRY_TO_EMAIL ||
    !legalReady() ||
    !getSiteUrl()
  )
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
