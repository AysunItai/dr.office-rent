# Photographs and visual identity

No clinic or equipment photographs have been copied into this project. The neighbouring patient project contains images, but neither reuse permission nor their correspondence to this rental room was supplied. No generated or stock photograph stands in for the premises. The existing patient site was consulted for context only: https://www.echographielyon.fr/.

The original typographic fallback is deliberate and explicitly says “Photographies à venir”. It is decorative typography, not a floor plan, room rendering or factual portrayal of the premises. The location illustration is also typographic, not a map. It makes no claims about routes or nearby facilities.

Request from Alexandra:

- One wide room photograph showing the complete space (recommended 1800–2400 px wide).
- Two or three additional angles, including the actual Samsung V8 installed in this room.
- Confirmation that each image depicts this room and may be published commercially.
- No patients, visible medical records, ultrasound patient identifiers, screens containing personal information, or identifiable visitors without appropriate permission.

After approval:

1. Remove unnecessary metadata, including EXIF location and device information. Crop out any personal information.
2. Place optimized originals in `public/images/`, use descriptive names.
3. Populate the room's `images` array in `src/lib/rooms.ts`, with source, true alt text, caption, original width and height.
4. First photo becomes the hero and room card image. All photos appear in the gallery, using `next/image`, fixed aspect ratios and responsive sizes. A broken asset returns to the honest visual fallback.
5. Record author, authorization date and usage scope in the client's asset register (do not publish permission correspondence).
6. Test crops at 320, 375, 390, 768, 1024 and 1440 pixels.

Example (only after obtaining that actual file):

```ts
images: [{
  src: '/images/cabinet-echographie-opera.webp',
  alt: 'Description factuelle de la photographie validée',
  caption: 'Cabinet d’échographie · Centre OPÉRA',
  width: 2000,
  height: 1500,
}],
```

No Samsung brochure images or medical performance claims are used. Typography uses local system serif and sans-serif stacks, avoiding font downloads, external requests and additional font licensing. If a specific commercial or open-source font is selected later, add its license and self-host it with `next/font/local`.
