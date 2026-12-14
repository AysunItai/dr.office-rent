# Architecture and design

This folder is a standalone rental website. Keep it in a separate repository and Vercel project from the patient-facing clinic website. No patient-site application code or credentials are reused. The clinic photographs were supplied directly by the user in the rental project; no assets were copied from the patient repository. No repository was initialized and no changes were committed or pushed.

## Routes

| Route                              | Purpose                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| `/`                                | Offer, equipment, gallery, price, eligible professions, location, FAQs and inquiry links |
| `/cabinets`                        | Data-driven room listing; one confirmed room                                             |
| `/cabinets/salle-echographie-lyon` | Room detail, equipment, gallery, price, professional suitability                         |
| `/equipements`                     | Factual Samsung V8 (2026) and included equipment presentation                            |
| `/conditions`                      | Confirmed price, request process and conditions to discuss                               |
| `/contact`                         | Availability or visit request; room and intent via query string                          |
| `/mentions-legales`                | Environment-configured, client-approved legal information                                |
| `/politique-de-confidentialite`    | Privacy disclosure, processing, retention and rights                                     |
| `/api/inquiry`                     | POST only, same-origin validated email inquiry                                           |
| `/sitemap.xml`, `/robots.txt`      | Conditional indexing; disabled before launch                                             |
| `/social-image`                    | Locally generated social image using the real room photograph                            |

## Structure

```text
src/
  app/                 Next.js App Router pages and metadata routes
    api/inquiry/       Validated POST route (Node runtime)
    cabinets/[slug]/   Statically generated published room pages
    globals.css        Tailwind import, design tokens, components and breakpoints
  components/
    header.tsx         Desktop nav and accessible mobile disclosure
    footer.tsx         Business location and secondary navigation
    button.tsx         Button links and consent-gated tracking hook
    icon.tsx           Small inline SVG vocabulary
    room-visual.tsx    next/image with missing/broken photograph fallback
    sections.tsx       Reusable facts, equipment, gallery, price, location, FAQ, CTA, cards
    inquiry-form.tsx   Accessible validation, loading, errors and success
  lib/
    rooms.ts          Typed room data and price formatting
    site.ts           Canonical URL and metadata rules
    inquiry-schema.ts Shared Zod form schema
    inquiry-config.ts Safe inquiry mode resolution
    inquiry-email.ts  Plain-text Resend delivery and idempotency
    rate-limit.ts     Shared production limiter; bounded local fallback
    analytics.ts      No-op until consent; event names only
    legal.ts          Confirmed legal information and readiness check
public/images/        Four authentic clinic JPEGs used; two product PNGs not displayed
scripts/              Launch readiness check
tests/                Unit/route tests and Playwright flows
```

Most content uses server components. Only navigation, interactive form, photo error handling and event-enabled links need client JavaScript. No account, database of leads, dashboard, payment, automatic booking or calendar synchronization is present.

## Room configuration

`Room` includes identity, slug, copy, size, untaxed price, currency, equipment, included services, photos, address, eligible professions, daily frequency and status. Current status is `on-request`. Do not switch to `available` without explicit confirmation. `unavailable` rooms are excluded from listings and static route generation.

Add future rooms to the configuration and customize their equipment and eligibility. Listing, static detail routes and sitemap derive from the data. A later database migration can replace this source without a speculative service layer. Before adding a different kind of room, generalize the ultrasound-specific facts/metadata and address components; the current UI intentionally expresses the only confirmed offer. Do not fabricate future inventory.

## Design system

- Navy `#0B1F3A`, ivory `#FAF7F0`, champagne `#F2E8D8`, gold `#C9A24A`, burgundy `#8F3D56`.
- Gold is used for decorative rules, not low-contrast body copy.
- Editorial serif display headings; legible system sans-serif copy.
- Content width 1280 px, fluid gutters, section spacing 64–110 px, 2 px radii.
- Fine borders and large whitespace; shadows are limited to mobile navigation.
- Local typography and inline icons mean no third-party asset requests.
- Visible focus, skip link, French document language, native FAQ details, menu Escape/focus restoration, label associations, status regions, error focus and reduced motion.

## Security and privacy

- Unknown or unconfigured services fail closed. No delivery success without a successful Resend response containing an ID. Provider acceptance is not a guarantee of inbox delivery.
- JSON only, same-origin POST, actual streamed body capped at 16 KiB, strict validation and length bounds, honeypot and minimum interaction time.
- Shared production limiter: five validated attempts per 15 minutes, atomic Redis REST counter with TTL. This is the only optional managed data service: it stores pseudonymous abuse counters, not room or inquiry data, and exists because process memory alone is ineffective on serverless instances.
- A new dedicated HMAC secret pseudonymizes IPs. Vercel's platform-overwritten header is used only on Vercel; other hosts use one conservative shared bucket until a trusted proxy adapter is implemented. For high volume, also configure platform firewall rules; application limits do not prevent volumetric traffic.
- Local in-memory limiter is for development only and bounded at 10,000 entries. Production refuses live sends without shared limiter configuration. If the limiter fails, no mail is sent.
- Stable provider idempotency key for identical normalized content on the same UTC day, across retries and tabs. Button lock prevents double clicks. Resend's idempotency retention is provider-defined; requests across UTC day boundaries can be separate sends.
- Plain text email, fixed subject, validated reply-to, no form content in logs, no analytics PII, no persistent browser storage.
- Security headers include no framing, MIME sniffing protection, constrained permissions and CSP. Next static rendering uses inline bootstrapping, so CSP currently allows inline scripts/styles. No `unsafe-eval` in production. A stricter nonce policy would require dynamic rendering and is a separate tradeoff; do not claim strict-CSP protection.
- No analytics provider installed. Event names are dispatched locally only after a future consent adapter calls `setAnalyticsConsent(true)`. Do Not Track is honored. No IDs, user fields, URLs or inquiry payloads enter analytics. No unnecessary consent banner is shown while no tracking is enabled.
- No third-party map embed. A labelled Google Maps route link opens only after user action.

## SEO

Every page has its own French title and description, semantic H1, internal links and Open Graph/Twitter metadata. A `WebSite` and a room `Service` JSON-LD description are included only with a confirmed canonical origin; no ratings, fictional organization credentials, automatic availability or VAT assumptions.

`SITE_URL` must be an approved HTTPS origin. Without it, canonical URLs and sitemap entries are absent. `SITE_INDEXABLE=true` is a separate opt-in, and Vercel preview environments remain noindex. Robots is not access control: protect previews with the hosting provider if private review is required.
