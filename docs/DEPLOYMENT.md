# Launch handoff

Nothing has been deployed. Do not deploy, configure a domain, purchase a domain, commit or push without the user's explicit instruction. This document is the concrete handoff checklist for later approval.

## Still needed from the client

1. Confirm that the supplied ultrasound-room and Via Sana reception photos illustrate this rental address. Provide a current installed Samsung V8 photo to replace the visibly different Voluson, and review the active monitor image for patient data (see ASSETS.md).
2. Final brand/domain approval. `locationcabinetlyon.fr` remains provisional. “OPÉRA · Cabinets” is the proposed rental-site identity, not a claim about a separately registered business.
3. Rental inquiry recipient and verified sending domain; new-project Resend credentials.
4. Operator's legal identity and structure, applicable registration/professional particulars, public business contact, publishing director and actual host details.
5. Privacy controller identity, mailbox retention period, selected processors, location/transfers and rights contact. Confirm the privacy notice with the operator before setting `LEGAL_READY=true`.
6. Available days and rental hours.
7. Installed ultrasound probes, enabled options, software licenses and equipment usage rules.
8. Whether cleaning, consumables, utilities, internet or other services are included (none are claimed).
9. Qualification verification, insurance requirements, maintenance responsibilities and any deposit.
10. Contract, cancellation and payment arrangements; VAT treatment with the client/accountant. No TTC amount is shown.

The missing operational terms do not prevent initial inquiries. They are described as “Conditions détaillées communiquées sur demande.” Missing legal/contact processing details do prevent live collection until approved.

## Before public launch

- [ ] Review French copy, exact offer and proposed visual identity with Alexandra.
- [ ] Review the integrated user-supplied photographs, confirm the room/address, and resolve the equipment-photo discrepancy and active-monitor privacy check before public launch.
- [ ] Complete the legal/privacy variables and review the rendered pages. If a field does not apply, use a client-approved explanation, not a fictional registration value.
- [ ] Confirm the actual privacy basis, data retention, hosting/email/limiter regions and processing agreements. Keep the policy aligned with deployed services.
- [ ] Select a separate Vercel project and repository (future action only). Never point deployment at the patient-site project.
- [ ] Use Node 22 LTS; install with `npm ci` and check the lockfile.
- [ ] With registry access, run `npm audit`, update compatible stable/security releases as needed and rerun all checks. Installed Next.js/Tailwind versions are from the available offline cache, not the newest registry patches.
- [ ] Configure new-project Resend key, approved recipient and a verified sender. Configure DNS only with explicit authorization.
- [ ] Configure a shared Redis REST limiter in a reviewed region and a new random salt. Use the provider's least-privilege token options. No inquiry data is stored there.
- [ ] Configure platform firewall/bot controls and sensible function limits. Do not enable request-body logging. Ensure forwarded-IP behavior matches the host; the code is conservative outside Vercel.
- [ ] Set `INQUIRY_MODE=live` after legal readiness; keep preview credentials nonproduction and use hosting access protection for private previews.
- [ ] Set `SITE_URL` to the confirmed HTTPS origin. Do not infer domain ownership from the proposal.
- [ ] Set `SITE_INDEXABLE=true` only for the approved public version. Rebuild because metadata/legal pages are static. Vercel previews remain noindex.
- [ ] Run `npm run check:launch`. This reports missing keys only and never prints secrets. Missing photos remain a manual decision; the script intentionally flags the empty photo array.
- [ ] Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
- [ ] Test a real professional inquiry with authorized test data, inspect Resend acceptance and actual receipt, reply-to behavior, double-submit prevention, rejected messages, rate limiting and service outages. Do not use patient data.
- [ ] Verify production robots, sitemap, canonical URLs and preview noindex after configuration.
- [ ] Run mobile/desktop Lighthouse on the production build. Targets: 90+ mobile and 95+ desktop performance; no score is guaranteed. Review real photos and their sizing after insertion.
- [ ] Check keyboard and screen-reader flows, 200% zoom, narrow widths, reduced motion and contrast. Automated checks are not WCAG certification.
- [ ] Obtain explicit deployment approval for the reviewed version.

## Deployment settings (when authorized)

Framework: Next.js. Root directory: this project. Build: `npm run build`. Install: `npm ci`. Node: 22.x. Secrets only in server environment; do not prefix them `NEXT_PUBLIC_`. No external image domains are allowlisted. Do not turn on Vercel Analytics or Speed Insights without reviewing privacy and updating the consent integration.

For local production review: `npm run build`, then `npm start`. Without live configuration, the form is honestly disabled. Local development mode is intentionally unavailable in production builds.

## Maintenance

Add rooms in `src/lib/rooms.ts` only when real offers are approved. Track image permissions. Review dependencies monthly and after security advisories. Reconfirm offer/equipment/price when the client reports a change. Review retention and delete inquiry emails according to the adopted policy. Rotate the dedicated API keys and HMAC salt as appropriate, without copying patient-site secrets.
