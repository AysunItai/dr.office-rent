# OPÉRA · Cabinets

Standalone French rental website for Dr Alexandra Soldea, built inside `dr-soldea-rent`. This is separate from the existing patient-facing website. One confirmed 20 m² ultrasound room in Lyon 1er, Samsung V8 (2026), **150 € HT / jour**, availability on request.

## Run locally

Use Node 22 LTS (`.nvmrc`). The machine's default Node 18 is too old.

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The example environment sets `INQUIRY_MODE=development`: valid requests explicitly report **no email sent**. Nothing is saved or logged. The form needs two seconds of interaction to pass its simple bot timing check. Missing configuration defaults to disabled. Development mode never sends from `npm run build && npm start`.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:built
npm run test:e2e
npm run check:launch
```

`npm run test:built` checks the unconfigured production build (no confirmed domain). Run it after `npm run build` with `SITE_URL` unset and indexing disabled.

The production build uses Next.js’s supported webpack compiler because Turbopack requires a worker socket blocked by this execution environment.

Playwright is configured to use a locally installed Google Chrome. Alternatively install Playwright Chromium and remove `channel: 'chrome'` from `playwright.config.ts`. Browser tests start their own development server at port 3100. Live email outcomes in browser tests are mocked; they are not real delivery tests.

## Implemented

Eight French public pages, a typed extensible room configuration, custom responsive visual system, reusable room/equipment/gallery/pricing/location components, a professional inquiry form, conditional canonical/social metadata, JSON-LD, sitemap, robots, social image and favicon. No marketplace features, patient booking or authentication.

- [Architecture, pages, components, security and design tokens](docs/ARCHITECTURE.md)
- [Photographs and asset handoff](docs/ASSETS.md)
- [Environment, launch checklist and remaining client decisions](docs/DEPLOYMENT.md)
- [Verification results and limitations](docs/VERIFICATION.md)

## Inquiry configuration

| Variable                                              | Purpose                                                               |
| ----------------------------------------------------- | --------------------------------------------------------------------- |
| `SITE_URL`                                            | Confirmed HTTPS canonical origin; blank until approved                |
| `SITE_INDEXABLE`                                      | Explicit public indexing opt-in; default false                        |
| `INQUIRY_MODE`                                        | `disabled`, `development` (local only), or `live`                     |
| `RESEND_API_KEY`                                      | Dedicated new-project email key, server only                          |
| `INQUIRY_FROM_EMAIL`                                  | Sender on a domain verified in Resend                                 |
| `INQUIRY_TO_EMAIL`                                    | Owner-approved rental inquiry recipient                               |
| `RATE_LIMIT_REDIS_REST_URL`                           | HTTPS endpoint for shared production abuse counters                   |
| `RATE_LIMIT_REDIS_REST_TOKEN`                         | Server-side authorization for limiter                                 |
| `RATE_LIMIT_SALT`                                     | Dedicated secret, at least 32 random characters                       |
| `LEGAL_READY`                                         | Client has approved completed legal/privacy information               |
| `LEGAL_ENTITY`, `LEGAL_REGISTRATION`, `LEGAL_ADDRESS` | Confirmed business identity, registration and address                 |
| `LEGAL_CONTACT_EMAIL`, `LEGAL_CONTACT_PHONE`          | Approved public legal/privacy contact                                 |
| `LEGAL_PUBLICATION_DIRECTOR`, `LEGAL_HOST_DETAILS`    | Publisher and actual hosting provider details                         |
| `PRIVACY_RETENTION`, `PRIVACY_PROCESSORS`             | Approved retention policy, providers, regions and transfer safeguards |

All variables are server-side; none use `NEXT_PUBLIC_`. Never copy production credentials from the patient website. The inquiry mode requires legal fields, recipient and sender configuration before enabling live delivery, and a working shared limiter in production. It fails closed when a dependency is missing.

The rate limiter uses a Redis REST API compatible with Upstash. It is for 15-minute pseudonymous abuse counters only, not a room/lead database. This is justified by serverless concurrency; an in-memory counter would reset across deployments and instances. No account or service has been provisioned. An EU region is preferable, subject to the client's processing review.

Resend is called via its HTTPS API; no email SDK is needed. Successful acceptance with a provider ID is required before the UI confirms transmission. Inbox delivery, sender verification, bounces and domain reputation still require a real prelaunch check. No emails have been sent during implementation.

## Safe initial state

- No canonical production domain is invented; the suggested domain has not been purchased or configured.
- Indexing is off, and preview environments remain noindex even if production indexing is enabled.
- Three user-supplied clinic photographs are integrated. The room image visibly shows a Voluson; its caption distinguishes it from the confirmed Samsung V8 offer. Room/address confirmation and a current Samsung photograph remain outstanding; see docs/ASSETS.md. Legal identity also remains a client input.
- Price stays HT. No VAT calculation or unconfirmed rental terms.
- Analytics is inactive. Consent-gated hooks accept event names only. No cookies, external font downloads or embedded maps.
- No deployment, domain changes, commits or pushes have been made.

## Dependency verification

The shell had no npm network/DNS access during implementation. Installation uses cached, pinned stable Next.js 16.4.3, React 19.3.1 and Tailwind 4.3.3, with a reproducible lockfile. The current registry versions checked through the web were newer for Next.js and Tailwind. Before deployment, run a network-enabled vulnerability audit and update compatible patches, then rerun the checks. Do not treat an offline install as a security audit.

Reference documentation consulted: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation), [Resend email API](https://resend.com/docs/api-reference/emails/send-email), [CNIL information notices](https://www.cnil.fr/fr/passer-laction/rgpd-exemples-de-mentions-dinformation). Legal text is deliberately marked preparatory until the client's particulars are approved.
