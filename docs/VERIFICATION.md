# Verification record

The initial implementation checks below were executed on 13 December 2026 using Node 22.21.0. The photograph-integration update is recorded at the end of this document.

| Check                                       | Result                                                                                 |
| ------------------------------------------- | -------------------------------------------------------------------------------------- |
| Dependency installation                     | Passed using locally cached packages; lockfile generated                               |
| `npm run build`                             | Passed, Next.js 16.4.3 with webpack; 14 static generation tasks completed              |
| `npm run lint`                              | Passed with zero warnings after correcting the PostCSS export                          |
| `npm run typecheck`                         | Passed                                                                                 |
| `npm test`                                  | 16 tests passed                                                                        |
| `npm run test:built`                        | 5 generated-production-output tests passed                                             |
| `npm run test:e2e`                          | Attempted; blocked before tests ran: local server bind denied (`EPERM 127.0.0.1:3100`) |
| Direct headless Chrome check                | Attempted as an alternative; browser process was blocked/aborted by the environment    |
| `npm run check:launch`                      | Correctly reports not ready: missing client/configuration inputs                       |
| Real Resend delivery                        | Not attempted; no credentials or recipient supplied                                    |
| Live distributed limiter                    | Not provisioned; behavior tested with mocked REST responses                            |
| Lighthouse / real browser responsive review | Not executed; requires a working browser and local server                              |
| Online dependency/security audit            | Not executed; shell npm network/DNS unavailable                                        |

## Tests that ran

The 16 unit and route tests cover:

- The sole confirmed room, its size/equipment/status and empty authentic-photo collection.
- French untaxed daily price formatting.
- Valid/invalid inquiry fields, consent, optional fields, other profession, length limits and header injection.
- Local limiter count/expiry and pseudonymous keys.
- Canonical validation, metadata, sitemap and robots in unconfigured, approved and preview contexts.
- Plain-text email and stable idempotency across duplicate content in different submissions.
- Provider acceptance only with a returned ID; no false success on missing IDs or errors.
- Same-origin enforcement, request type/size, invalid form, honeypot, timing and unknown-room rejection.
- Disabled and development modes; production cannot enable the no-send development flow.
- Production endpoint behavior for success, provider rejection/timeout, rate-limit rejection and limiter outage. All external network responses are mocked; no personal information was transmitted.

The 5 build-output tests read the actual generated HTML and metadata files:

- Seven static public pages have French language, one H1, distinct titles and descriptions. Contact is dynamically rendered and is covered by TypeScript and the browser suite rather than this static check.
- No unconfigured canonical, provisional domain, or localhost image URL is published.
- Rendered internal links and page anchors point to implemented destinations.
- Homepage and room detail contain the confirmed offer and honest photo fallback, without invented image elements.
- Default robots disallows indexing and sitemap does not contain speculative URLs.

## Browser checks provided but not verified here

The Playwright suite covers all eight routes at **320, 375, 390, 768, 1024 and 1440 px**, horizontal overflow and clipped controls, mobile menu keyboard behavior, FAQ, visit intent, form validation/focus, other profession, development no-send behavior, provider-error recovery, mocked success, duplicate prevention and absence of third-party requests/cookies/storage. Browser success is mocked, not evidence of real provider delivery.

Run `npm run test:e2e` in an environment allowing a local server and Chrome before sign-off. Review screenshots/crops with authentic photographs after they are inserted. No Lighthouse score or WCAG conformance certification is claimed.

## Build adjustment

The initial default Turbopack build failed because its CSS worker attempted to bind a local port, prohibited by this sandbox. `next build --webpack` is supported by the selected Next.js release and compiled successfully, so it is the project's documented build command. The initial `tsx` CLI test invocation also hit its IPC socket restriction; the test script now uses Node's supported `--import tsx --test` invocation and passes without that socket.

The initial automatic Next.js social-image file convention generated a localhost fallback without `SITE_URL`. It was replaced by an explicit `/social-image` route referenced only after a canonical origin is supplied. The final build has no metadataBase warning, and the generated HTML checks verify the correction.

## Release limitations

Real photos, final legal/privacy data, approved domain, new email credentials/recipient and shared production rate limiter configuration remain outstanding. `check:launch` intentionally fails until those are completed. The local `.env.local` contains only nonsecret development settings. Production inquiries and public indexing remain disabled. See DEPLOYMENT.md for the complete checklist.

## Photograph integration update

Four user-supplied files were visually inspected and their actual dimensions, formats, checksums and metadata presence examined. Three are integrated; `hero1.webp` is excluded because it shows a different consultation-room setup. The depicted Voluson is explicitly distinguished from the Samsung V8 in the confirmed offer. See ASSETS.md for the image inventory and the outstanding room/address clarification.

Executed after integration:

- `npm run build`: passed; production pages generated with real image markup.
- `npm test`: 18 tests passed, including actual file dimensions, distinct assets and truthful equipment labels.
- `npm run test:built`: 6 tests passed. The homepage and room page each contain exactly one image preload for `clinic2.jpeg`, three lazy gallery images, responsive `sizes`/`srcset`, and optimized image URLs.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- Browser execution was attempted and blocked by `EPERM` when binding `127.0.0.1:3100`. The 320, 375, 390, 768 and 1440 px image checks are prepared, including loading, pre-download frame reservation, caption/CTA visibility, gallery ratios, overflow, failure fallback and screenshots, but are not reported as passed.
- No Lighthouse/performance score or visual crop verification is claimed. Source images were not altered. The patient-site Git working tree remains clean.

The original Next.js 16.4.3 dependency is unchanged in this image task; the previously identified security upgrade remains a separate unresolved launch blocker.
