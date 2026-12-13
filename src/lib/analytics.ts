'use client';
export type AnalyticsEvent =
  | 'rental_inquiry_start'
  | 'rental_inquiry_submit_success'
  | 'contact_click'
  | 'request_visit_click';
// Local opt-in event hook only. No provider, cookies, network, or persistence.
// A future adapter must set consent after a valid consent choice and accept names only.
let consent = false;
export function setAnalyticsConsent(allowed: boolean) {
  consent = allowed;
}
export function trackEvent(name: AnalyticsEvent) {
  if (!consent || typeof window === 'undefined' || navigator.doNotTrack === '1') return;
  window.dispatchEvent(new CustomEvent('opera:analytics', { detail: { name } }));
}
