# Clinic photographs — inspection and integration

Inspected the four files supplied by the user in this rental project's `public/images/` directory. No files were copied from or edited in the patient website. Original image bytes were left unchanged.

## Actual inventory

| File           | Dimensions  | Ratio                          | File size     | Visible contents                                                                                                               | Placement                                                                      |
| -------------- | ----------- | ------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `clinic2.jpeg` | 1086 × 1448 | 3:4 portrait                   | 200,049 bytes | Ultrasound room: a machine labelled Voluson, examination chair, wooden screen, desk, chairs and ochre curtains                 | Homepage hero, single room listing card, room-detail hero, first gallery photo |
| `clinic1.jpeg` | 1170 × 754  | 45:29 landscape, about 1.552:1 | 74,226 bytes  | Reception/waiting area with wicker seating, mirrors, numbered doors and “Bienvenue au centre Via Sana” wall signage            | Second photo in homepage and room-detail galleries                             |
| `hero2.webp`   | 680 × 453   | About 3:2 landscape            | 45,202 bytes  | Another angle of the same reception area, with seating along the passage and a rounded wall shelf                              | Third photo in homepage and room-detail galleries                              |
| `hero1.webp`   | 680 × 453   | About 3:2 landscape            | 50,722 bytes  | Different-looking consultation room with a black examination table, desk, chairs and windows; no ultrasound machine is visible | Inspected and retained, but not displayed as part of the rental offer          |

The expected `hero1.jpeg` and `hero2.jpeg` files are absent. Their actual equivalents are WebP files and are used by their real filenames; no JPEG duplicates were created.

The four SHA-256 checksums are distinct. `clinic1.jpeg` and `hero2.webp` depict the same reception area from different viewpoints, not identical photographs. `hero1.webp` is excluded because the brief confirms only one ultrasound-room offer; it must not imply another rentable room.

## Hero selection and accuracy

`clinic2.jpeg` is the only supplied photograph visibly showing an ultrasound machine and examination chair, making it the strongest rental hero candidate. It is used as the clinic room photograph supplied by the user, **not as visual evidence of the Samsung V8 configuration**.

The machine visible in the image is labelled **Voluson**, not Samsung V8. Every use of this photograph includes a visible caption below the image:

> L’échographe photographié est un Voluson. L’offre de location prévoit un Samsung V8 (2026).

No replacement date, historical status or equipment upgrade is invented. The stated rental offer remains the user-confirmed Samsung V8 (2026), at 150 € HT per day. The equipment page does not use this image as a Samsung product photograph.

A clarification was requested about whether this is the exact offered room with subsequently changed equipment, and whether the Via Sana reception belongs to the stated address. Those details remain unconfirmed at this handoff. The integration relies on the user's description of these as real clinic photographs and retains all visible branding. Obtain that clarification before public launch; a current photograph showing the actual installed Samsung V8 would resolve the equipment discrepancy.

## Sensitive content and metadata

- No people or legible patient names/identifiers were seen at the supplied resolution. This is a visual review, not a privacy certification.
- The ultrasound monitor in `clinic2.jpeg` is active and displays scan imagery. Its origin cannot be determined from the photograph; the owner should review this before public use. A current photo with screens off is preferable.
- Reception signage reads **Via Sana**. It has not been hidden, retouched or relabelled OPÉRA.
- Neither JPEG has EXIF or XMP according to sharp's metadata inspection. Both WebP files have a 96-byte EXIF block; the root IFD contains Software and ExifIFDPointer tags, with no GPS pointer. None of the files has XMP or an ICC profile reported by sharp.
- Full originals are accessible as public assets, as supplied by the user. `next/image` serves optimized derivatives; the originals have not been modified.

## Framing and loading

- Hero/frame ratio: approximately 1.12:1 on desktop/tablet, 4:3 on phones. The portrait room image uses `object-position: 50% 58%` to trim mostly ceiling and foreground while keeping the machine and examination chair in frame.
- Gallery images retain their exact source aspect ratios, so the complete scene remains visible. The desktop gallery pairs the portrait room view with two stacked landscape reception views; mobile uses one column.
- Captions sit below the photos, without obscuring equipment. A subtle border and ivory background match the existing palette.
- `next/image` uses responsive `sizes`/`srcset` and fixed aspect-ratio wrappers to reserve space. Only the featured image on the homepage/room-detail page is preloaded. All gallery and listing images are explicitly lazy loaded.
- `hero2.webp` is only 680 px wide: suitable for its secondary placement, with limited detail on high-density desktop displays. A larger original would improve that image.
- If an image fails to load, the established labelled fallback remains available and the inquiry CTA remains usable.

## Validation

Browser tests cover 320, 375, 390, 768 and 1440 px: image decoding, reserved frame height, gallery aspect ratios, CTA location, overflow and screenshots. The full browser suite also retains its 1024 px page check. This environment refused the test server bind (`EPERM 127.0.0.1:3100`), so actual viewport rendering, crops and Lighthouse performance have **not** been verified here.

Automated source-file tests validate actual image dimensions, distinct files and truthful equipment labelling. Production-output tests check the optimized image URLs, responsive markup, a single featured-image preload and lazy gallery images. See the final task report for executed results.

## Files changed for this integration

Application:

- `src/app/page.tsx` — clear hero facts and price; requested singular availability CTA.
- `src/app/globals.css` — photograph frames, external captions, native-ratio gallery and compact mobile hero spacing.
- `src/components/room-visual.tsx` — responsive image sizes, focal position, caption note, explicit lazy loading and gallery preload protection.
- `src/components/sections.tsx` — real gallery images and retained visit CTA.
- `src/lib/rooms.ts` — factual photo configuration, dimensions, alt text and equipment discrepancy note.

Validation:

- `tests/core.test.ts`
- `tests/photos.test.ts` (new)
- `tests/build-output.test.mjs`
- `tests/e2e/site.spec.ts`

Documentation:

- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/ASSETS.md`
- `docs/DEPLOYMENT.md`
- `docs/VERIFICATION.md`

The four supplied image originals are unchanged. Final executed results: build, lint and type-check passed; 18 unit/route/asset tests plus 6 production-output tests passed. Browser tests remain blocked, as described above. No commit, push or deployment was performed.
