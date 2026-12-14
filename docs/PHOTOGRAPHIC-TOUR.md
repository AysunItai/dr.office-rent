# OPÉRA — photographic tour

Implemented on the homepage and the existing room detail page. No price, rental terms, email configuration or photographs were changed. No dependencies were added.

## Visual and interaction plan

Use the first authentic gallery photograph as the cover, with an ivory title, restrained gold accent and clear launch button. This reuses the existing image and its reserved dimensions.

On activation, open a native full-screen modal with a navy photographic stage, numbered navigation and ivory information panel. Desktop uses adjacent columns; mobile places the panel below the photographs while keeping the close control available. Display complete photographs without cropping or distortion. Use a short opacity transition, disabled for reduced motion.

Object markers describe only what can be seen. Probes, software connections and rental inclusions appear separately, without suggesting that they are visible in a photograph. This is a photographic tour, not a spatial or 3D reconstruction.

## Photographs and annotations

All six supplied assets were visually inspected. Only the four authentic room photographs are used. The two product illustrations are excluded.

Positions are percentages from the top-left of the original, uncropped photograph. The image and markers share the same measured plane; letterboxing is outside that plane.

| File                      | Visible object           | X   | Y   |
| ------------------------- | ------------------------ | --- | --- |
| `public/images/img1.jpeg` | Samsung V8 console       | 17% | 59% |
| `public/images/img2.jpeg` | Wooden storage furniture | 52% | 61% |
| `public/images/img3.jpeg` | Computer monitor         | 54% | 57% |
| `public/images/img4.jpeg` | Blue consultation chair  | 58% | 75% |

The Samsung marker states the confirmed 2026 model. A separate panel lists the endovaginal/endocavitary and volumetric probes, Imonecho, connection to Medifile, cleaning and consumables. No probe models, software capabilities or additional services are inferred.

The CTA is **“Demander une disponibilité”** and links to `/contact?cabinet=salle-echographie-lyon`.

## Changed files

- `src/lib/room-tour.ts`: typed scene definitions, factual descriptions and coordinates; explicitly limited to the inspected room.
- `src/components/room-tour/tour-launcher.tsx`: progressively enhanced cover, loading/retry feedback and interaction-triggered dynamic import.
- `src/components/room-tour/tour-cover.module.css`: cover typography, gradient and responsive button.
- `src/components/room-tour/tour-viewer.tsx`: native modal, current photo, object markers, information panel, focus/scroll management and navigation.
- `src/components/room-tour/tour-viewer.module.css`: full-screen responsive composition, tap targets, focus rings and reduced-motion treatment.
- `src/components/room-visual.tsx`: optional overlay slot inside the existing image frame.
- `src/components/sections.tsx`: mounts the launcher over the first gallery photograph on both relevant routes.
- `playwright.config.ts`: optional `PLAYWRIGHT_PRODUCTION=1` server mode for verifying production chunk loading.
- `tests/e2e/tour.spec.ts`: tour-specific browser checks and screenshot capture.
- `docs/PHOTOGRAPHIC-TOUR.md`: this handoff.

## Accessibility and resilience

- Named native modal, described keyboard controls and inert background.
- Initial focus on close; contained Tab/Shift+Tab sequence; Escape closes; focus and original page scroll restored to the launcher.
- Arrow keys, previous/next buttons, direct numbered controls and horizontal touch swipes. Vertical gestures remain available for scrolling; pinch zoom is permitted.
- Minimum 44px navigation targets and 48px object markers; visible keyboard focus indicators.
- Descriptive image alternatives, named markers with `aria-expanded`/`aria-controls`, current-view semantics and polite announcements.
- Mobile marker activation brings its information into view. Reduced motion removes the photo fade and uses instant scrolling.
- Failed photographs hide markers and offer retry while retaining navigation and close controls. Failed viewer imports provide retry feedback.
- Without JavaScript, all four server-rendered gallery images, captions and inquiry links remain usable. A static fallback message explains the gallery and the inactive tour button is disabled.

Browser testing verifies roles, accessible names, live-region attributes and keyboard behavior. A physical screen-reader session and physical iOS/Android testing were not performed.

## Performance

- The existing gallery image serves as the cover: no additional initial image element, download or preload.
- Only the small launcher and cover CSS enter the initial client surface. The viewer, its styles and scene data are dynamically imported after activation, not on hover or viewport entry.
- Production network inspection confirmed that the viewer JavaScript and CSS are absent before activation.
- The measured deferred viewer chunk is 13,318 bytes (4,815 bytes gzip); its CSS is 7,973 bytes (2,145 bytes gzip). Initial cover CSS is 1,272 bytes (601 bytes gzip). These are local build file measurements, not measured CDN transfer sizes or total application JavaScript.
- Only the current tour photo is mounted, using Next image optimization and responsive sizes. Existing gallery downloads remain independently lazy-loaded.
- Image frames reserve their dimensions; opening and closing preserves gallery geometry and page scroll. Existing checks confirm that the hero remains the only preloaded image.
- No animation library, 3D engine, analytics event or external request was added. Field LCP/CLS scores were not measured.

## Verification

Use Node 22.21.0 or another supported version from `package.json`.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:built
PLAYWRIGHT_PRODUCTION=1 npm run test:e2e -- tests/e2e/tour.spec.ts
PLAYWRIGHT_PRODUCTION=1 npm run test:e2e -- tests/e2e/site.spec.ts --grep-invert "dev submission never claims delivery|provider failure preserves fields" --output=test-results/site-regression
```

The production tour suite covers 320, 375, 390, 768, 1024 and 1440px widths, all four photo ratios and marker coordinates, resize, keyboard containment/restoration, reduced motion, emulated touch, image failures/retry, no-JavaScript use, both entry routes, inquiry destination and deferred assets. Screenshots are written to `test-results/tour-{width}.png`, `tour-details-{width}.png` and `tour-cover-{width}.png`.

Results: lint, TypeScript and production build passed; 20 unit checks, 6 built-output checks, all 13 tour browser tests and 17 existing page/navigation/image regression tests passed.

The existing development server was left running. Starting a second development server was rejected by Next's workspace lock, so page regression checks used the production build. Two existing form tests depend on enabled development-mode fields: the development-submission test was excluded, and the mocked provider test timed out because production correctly disables the form under the test configuration. The command above excludes both for production regression runs. Neither behavior was changed by the tour. No real email was sent or delivery claimed.

No push or deployment was performed. This feature does not resolve or change the existing production configuration requirements documented in `DEPLOYMENT.md`.
