# Redesign verification — 14 December 2026

The existing application was refined in `dr-soldea-rent`. No work was performed in the patient website, no credentials were copied, and nothing was committed, pushed or deployed.

## Implemented result

- Photography-led split hero with the real examination room, concise professional French, 20 m², Samsung V8 (2026), 150 € HT/day and a direct inquiry CTA.
- Four-photo editorial gallery with original aspect ratios, descriptive captions and alt text; no carousel or stock clinic photography.
- Navy equipment presentation: Samsung V8 (2026), endovaginal/endocavitary and volumetric probes, furniture, computer, ultrasound printer, Imonecho, Medifile connection and Carte Vitale reader.
- Turnkey pricing with cleaning and consumables included, “Location clé en main”, “Sans frais cachés” and detailed terms available on request. Availability remains on request.
- Updated room detail, equipment, conditions, contact and FAQ copy. No superseded equipment-photo disclaimer remains in the application.
- Server-side Resend destination defaults to `cabinett.gynecologielyon@gmail.com`. New environment names `RESEND_FROM_EMAIL` and `RENTAL_INQUIRY_TO_EMAIL` take precedence over supported legacy names. API keys remain server-side.
- Phone and message are required, with matching server/client validation and privacy disclosure. Loading, error preservation, success, honeypot, timing, rate limits and idempotency are retained. A development-only localhost/127.0.0.1 normalization issue was corrected without broadening production origin checks.
- Metadata describes the confirmed inclusions. The social image uses the real room photo. Room Service JSON-LD includes actual photo URLs when a canonical origin is configured. SSR, sitemap, robots and consent-gated analytics remain intact.
- Next.js and eslint-config-next upgraded from 16.4.3 to 16.5.1 after a verified npm advisory. Compatible development dependencies were updated via `npm audit fix`.

## Checks

All commands use Node 22.21.0; the shell's default Node 18 is unsupported by this project.

| Check                       | Result                                                        |
| --------------------------- | ------------------------------------------------------------- |
| `npm run typecheck`         | Passed                                                        |
| `npm run lint`              | Passed                                                        |
| `npm test`                  | 20 passed                                                     |
| `npm run build`             | Passed, Next.js 16.5.1, 14 static generation tasks            |
| `npm run test:built`        | 6 passed                                                      |
| `npm run test:e2e`          | 19 passed in local Chrome                                     |
| `npm audit fix` final audit | 0 known vulnerabilities reported                              |
| `git diff --check`          | Passed                                                        |
| `npm run check:launch`      | Correctly reports missing production configuration; see below |

Browser coverage includes all eight public routes at 320, 375, 390, 768, 1024 and 1440 px; no horizontal overflow or clipped inquiry controls. Tests cover mobile menu, Escape/focus restoration, room links, visit intent, keyboard FAQ, first-error focus, required profession detail, real development validation without email, mocked provider failure/acceptance, duplicate-submit lock, actual optimized image loading, lazy gallery images, reserved image frames and image-error fallback. Normal browsing makes no third-party requests and writes no cookies or browser storage.

Local screenshots: `test-results/home-photos-{320,375,390,768,1024,1440}.png`. Secondary-page captures use `test-results/page-<route>-{390,1440}.png`. These artifacts are intentionally ignored by Git. Gallery originals and all six supplied assets were visually inspected; selection/crop decisions are documented in ASSETS.md. The generated 1200 × 630 social image was also inspected.

The live Vercel preview could not be read by the available web fetcher. Verification was performed against the local implementation. Browser success/failure email scenarios are mocked, and server tests mock the Resend API. **No real email has been sent or received in this work.** An acceptance ID is required for UI success; it does not establish inbox delivery. No Lighthouse score or manual screen-reader certification is claimed.

## Remaining production configuration

The local configuration is incomplete; production email remains honestly disabled:

1. Dedicated `RESEND_API_KEY` and verified sender `RESEND_FROM_EMAIL`; confirm sender-domain verification in Resend.
2. `RATE_LIMIT_REDIS_REST_URL`, `RATE_LIMIT_REDIS_REST_TOKEN`, dedicated `RATE_LIMIT_SALT` of at least 32 characters.
3. Approved canonical HTTPS origin in `SITE_URL`.
4. Legal fields: `LEGAL_ENTITY`, `LEGAL_REGISTRATION`, `LEGAL_ADDRESS`, `LEGAL_CONTACT_EMAIL`, `LEGAL_CONTACT_PHONE`, `LEGAL_PUBLICATION_DIRECTOR`, `LEGAL_HOST_DETAILS`, `PRIVACY_RETENTION`, `PRIVACY_PROCESSORS`. Approve rendered disclosures and set `LEGAL_READY=true`.
5. Set `INQUIRY_MODE=live` after configuration. Conduct an authorized real send and verify acceptance, actual receipt and reply-to.
6. Enable `SITE_INDEXABLE=true` for the approved public launch, rebuild static metadata, and obtain deployment approval.

The recipient is already confirmed and defaults correctly; `RENTAL_INQUIRY_TO_EMAIL` is an optional override. The unused product illustrations are not a launch blocker. Detailed rental dates/hours and terms remain matters for direct inquiry, not invented website promises.

## Files changed

- Visual/content: `src/app/page.tsx`, `src/app/globals.css`, `src/components/sections.tsx`, `src/components/room-visual.tsx`, `src/lib/rooms.ts`.
- Routes and metadata: `src/app/cabinets/[slug]/page.tsx`, `src/app/equipements/page.tsx`, `src/app/conditions/page.tsx`, `src/app/contact/page.tsx`, `src/app/layout.tsx`, `src/app/social-image/route.tsx`, `src/app/politique-de-confidentialite/page.tsx`.
- Inquiry: `src/components/inquiry-form.tsx`, `src/lib/inquiry-schema.ts`, `src/lib/inquiry-config.ts`, `src/lib/inquiry-email.ts`, `src/app/api/inquiry/route.ts`, `.env.example`, `scripts/check-launch.mjs`.
- Dependencies/config: `package.json`, `package-lock.json`, `next.config.ts`. Next.js generated its standard `AGENTS.md` during development; no agent delegation was used.
- Regression checks: `tests/core.test.ts`, `tests/photos.test.ts`, `tests/build-output.test.mjs`, `tests/e2e/site.spec.ts`.
- Documentation: `README.md`, `docs/ASSETS.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `docs/VERIFICATION.md`.
- User-provided asset replacement is preserved: four original JPEGs are used; two product PNGs remain unmodified and unused. Previously deleted assets were not recreated.
