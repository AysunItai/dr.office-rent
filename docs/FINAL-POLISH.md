# OPÉRA — final visual and interaction polish

## Scope and audit

The existing Next.js/React/TypeScript application, visual identity, French commercial content, authentic photographs, rental terms and photographic tour were retained. No dependencies were added. The price remains **150 € HT / jour** and the inquiry recipient remains **cabinett.gynecologielyon@gmail.com**.

The initial audit found overlapping hero breakpoint rules, an image sized entirely from its width, a heavy mobile tour cover, repeated generous section spacing and no scroll-reveal system. At 1366 × 768 the original hero extended to approximately 884px. Lighthouse also identified insufficient contrast in the closing CTA paragraph and a mismatch between the visible brand text and its accessible name.

## Composition

- Consolidated hero styles into `src/app/hero.css`, removing the superseded hero rules from the global stylesheet.
- Desktop uses constrained `minmax()` grid columns and a photo height derived from `100svh`, the header token, section padding and the address caption. `clamp()` limits photo height to 380–680px. The hero itself has no fixed height, clipping or internal scroll; content can grow on short windows and with text enlargement.
- Typography responds to both width and available height. The existing 1280px content limit prevents ultrawide stretching.
- At 1366 × 768, the hero now ends at approximately **759px**, including its photograph, offer and primary CTA. At 1366 × 600 it naturally extends to approximately **604px**, with the primary CTA ending near 546px.
- Mobile is a separate single-column composition. Headline, paragraph, offer and primary inquiry action precede the photograph. At 390 × 844 the primary CTA moved from approximately **521px to 432px** from the top; the photo remains free to extend below the fold.
- The original `img1.jpeg` stays the hero photograph. Its focal point is 50% horizontal / 60% vertical. Crop checks cover the Samsung monitor, console and wheels across every tested viewport. Tablet preserves a 3:4 frame; mobile uses a square crop. No photography was edited.
- The hero remains the only preloaded image and now explicitly requests high fetch priority. Responsive `sizes` better match its grid width. Below-fold images remain lazy-loaded.
- The shared section spacing token was tightened to 56–92px, preserving the existing variation in gallery, navy equipment, champagne pricing, location and contact sections.

## Motion and interaction

`ScrollReveals` uses a single IntersectionObserver per route. Semantic server-rendered content is visible by default; there is no pre-hydration hiding, persistent offscreen opacity, scroll handler or animation dependency. Already-visible content, including the hero, is never delayed on navigation.

- Content reveals: **520ms**, **14px** upward movement, opacity, restrained cubic-bezier easing.
- Equipment stagger: **65ms** increments, capped at 130ms.
- Controls: **180ms** color/border transitions; fine-pointer CTA arrows move 3px.
- Gold navigation underlines and small heading rules use transform-based reveals.
- Each observed element reveals once, then is unobserved. Focus settles an active reveal immediately.
- Reduced motion disables reveals and decorative transitions. Changing the preference during an animation immediately restores fully visible, stationary content.
- The no-JavaScript and missing-IntersectionObserver paths retain all content and working inquiry links.

Primary and secondary CTAs use consistent 50px minimum heights. Header controls retain their compact, accessible size. Mobile navigation can scroll inside the available viewport on short landscape screens. Focus rings remain visible; the skip link is clipped until focused and then moves focus to the main content.

## Photographic tour

The cover keeps **“Visitez votre futur cabinet”** and **“Ouvrir la visite photographique”**. Its gradient now occupies a smaller area around the text; the lower photo is less obscured. The filled rectangular button became a fine underline with a restrained circular arrow. The dark text-area scrim maintains contrast without darkening the upper photograph.

The functioning viewer remains intact: uncropped scenes, identical hotspot coordinates, native modal, keyboard/touch navigation, focus restoration, loading/error handling and inquiry destination. Added only short color/border transitions to navigation, close, CTA and active markers. Hotspot positions never animate. The viewer and its CSS still load only after activation.

## Files changed

| File                                              | Purpose                                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `src/app/globals.css`                             | Remove duplicate hero rules; header/spacing/CTA alignment, menu overflow, contrast and skip-link refinements |
| `src/app/hero.css`                                | Consolidated viewport-aware hero composition and mobile/tablet rules                                         |
| `src/app/motion.css`                              | Shared motion tokens, reveal keyframes and control interactions                                              |
| `src/app/layout.tsx`                              | Register styles and lightweight reveal enhancement                                                           |
| `src/components/scroll-reveals.tsx`               | Once-only observer, route cleanup, focus and reduced-motion handling                                         |
| `src/components/header.tsx`                       | Match the brand's accessible name to its visible text                                                        |
| `src/components/sections.tsx`                     | Semantic reveal annotations for selected headings and related equipment items                                |
| `src/components/room-visual.tsx`                  | Below-fold photo annotations, accurate hero sizes and high fetch priority                                    |
| `src/components/room-tour/tour-cover.module.css`  | Smaller cover overlay and refined launch control                                                             |
| `src/components/room-tour/tour-viewer.module.css` | Restrained control-state transitions                                                                         |
| `tests/e2e/polish.spec.ts`                        | Responsive, crop, conversion, motion and accessibility checks                                                |
| `tests/build-output.test.mjs`                     | Assert a single high-priority hero image/preload                                                             |
| `docs/FINAL-POLISH.md`                            | This report                                                                                                  |

## Browser verification

Actual Chrome rendering and screenshots covered:

**320 × 700, 360 × 800, 375 × 812, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1366 × 768, 1440 × 900, 1920 × 1080**, plus **1366 × 600, 320 × 568, 844 × 390 and 667 × 375**.

Checks covered header/menu, headline wrapping, price, CTA bounds, Samsung crop, all home sections/images, gallery/cover, tour navigation/close/focus, inquiry destination, form bounds and footer. No horizontal overflow or runtime errors were observed. The existing tour suite additionally checks exact marker alignment, touch swipes, failed images/retry, modal focus containment and no-JavaScript gallery use.

- Production build, TypeScript and lint: **passed**.
- Unit checks: **20 passed**.
- Built HTML/SEO/image checks: **6 passed**.
- New polish browser checks: **17 passed**.
- Existing tour browser checks: **13 passed**.
- Existing production-compatible page/navigation/image checks: **17 passed**.

The two development-mode form browser tests were excluded from the production regression run because that configuration intentionally disables submission. Server-side validation and provider behavior remain covered by the existing unit tests. No actual email was sent.

Screenshots and JSON measurements are under `test-results/polish/` (ignored by Git): `after-{width}x{height}.png`, `home-…`, `gallery-…`, `tour-…`, `form-…`, and `after-….json`. Baseline hero captures use `before-…`.

Manual screen-reader sessions, physical iOS/Android devices and field INP measurements were not performed. Keyboard, accessible names, focus, emulated touch and reduced-motion behavior were tested in Chrome.

## Performance measurements

Lighthouse 13.8.0 measured the production build on localhost using the default simulated mobile profile and the desktop preset. These are local laboratory runs, not field Core Web Vitals or a production CDN measurement.

| Metric              | Mobile before | Mobile after | Desktop before | Desktop after |
| ------------------- | ------------- | ------------ | -------------- | ------------- |
| Performance         | 100           | 100          | 100            | 100           |
| Accessibility       | 96            | 100          | 96             | 100           |
| LCP                 | 0.9s          | 1.9s         | 0.3s           | 0.3s          |
| CLS                 | 0             | 0            | 0              | 0             |
| Total blocking time | 10ms          | 10ms         | 0ms            | 0ms           |

Mobile LCP changed from the headline to the actual room photograph because the revised composition brings substantially more of the image into the initial viewport. It remains below 2.5 seconds in this run. The photo's initial-document discovery, eager loading and explicit high fetch priority all passed Lighthouse's LCP discovery check. The hero itself has no reveal animation.

In the sampled mobile run, script transfer increased from 156,612 to 157,184 bytes (+572 bytes); stylesheets increased from 11,942 to 12,531 bytes (+589 bytes). No project package was installed. Lighthouse was run temporarily through `npx` for measurement only. Reports are `test-results/polish/lighthouse-{before|after}-{mobile|desktop}.json`.

## Production readiness

The visual implementation is ready for review. **Public inquiry delivery is not launch-ready in the available local configuration.** `npm run check:launch` reports missing verified Resend sender/API key, production origin, distributed rate-limit configuration, legal-entity/contact/hosting details and privacy settings. The live-mode, legal-ready and indexability flags also remain unset. These were neither fabricated nor changed.

Remote deployment configuration and real email delivery have not been verified. Complete the existing `DEPLOYMENT.md` checklist and an authorized delivery test before launch. No push or deployment was performed.
