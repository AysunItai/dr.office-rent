import { test, expect, type Page } from '@playwright/test';

const launchName = 'Ouvrir la visite photographique';
async function openTour(page: Page, route = '/') {
  await page.goto(route);
  const trigger = page.getByRole('button', { name: launchName });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Visitez votre futur cabinet' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-tour-hotspot]')).toBeVisible();
  return dialog;
}

test('viewer code is deferred until activation and opening/closing preserves page layout', async ({
  page,
}) => {
  const scriptBodies: string[] = [];
  const styleBodies: string[] = [];
  const responses: Promise<void>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'stylesheet')
      responses.push(
        response
          .text()
          .then((text) => {
            styleBodies.push(text);
          })
          .catch(() => {}),
      );
    if (response.request().resourceType() === 'script') {
      responses.push(
        response
          .text()
          .then((text) => {
            scriptBodies.push(text);
          })
          .catch(() => {}),
      );
    }
  });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: launchName });
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger).toBeEnabled();
  await page.waitForLoadState('networkidle');
  await Promise.all(responses);
  expect(scriptBodies.some((body) => body.includes('tour-object-info'))).toBe(false);
  expect(styleBodies.some((body) => body.includes('tour-viewer'))).toBe(false);
  await expect(page.locator('dialog')).toHaveCount(0);
  const before = await page.locator('.photo-gallery').boundingBox();
  const scroll = await page.evaluate(() => window.scrollY);
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect
    .poll(() => scriptBodies.some((body) => body.includes('tour-object-info')))
    .toBe(true);
  await page.getByRole('button', { name: 'Fermer la visite' }).click();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(scroll, 0);
  const after = await page.locator('.photo-gallery').boundingBox();
  expect(after!.width).toBeCloseTo(before!.width, 0);
  expect(after!.height).toBeCloseTo(before!.height, 0);
  expect(after!.y).toBeCloseTo(before!.y, 0);
});

test('keyboard navigation, focus containment, named hotspots, announcements and focus restoration', async ({
  page,
}) => {
  const dialog = await openTour(page);
  const close = dialog.getByRole('button', { name: 'Fermer la visite' });
  await expect(close).toBeFocused();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog).toHaveAttribute('aria-describedby', 'tour-description');
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('link', { name: 'Demander une disponibilité' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await dialog.getByRole('button', { name: 'Repère 1 : Samsung V8 · 2026' }).click();
  await expect(dialog.locator('#tour-object-info')).toContainText(
    'Échographe Samsung V8, modèle 2026',
  );
  await expect(dialog.locator('[data-tour-hotspot]')).toHaveAttribute('aria-expanded', 'true');
  await expect(dialog.locator('#tour-object-info')).toHaveAttribute('aria-live', 'polite');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByText('Vue 2 sur 4', { exact: false })).toBeVisible();
  await expect(close).toBeFocused();
  await expect(dialog.locator('[data-tour-hotspot]')).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.getByText('Vue 1 sur 4', { exact: false })).toBeVisible();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: launchName })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
});

for (const width of [320, 375, 390, 768, 1024, 1440]) {
  test(`tour photographs and hotspots align at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const dialog = await openTour(page);
    await page.screenshot({ animations: 'disabled', path: `test-results/tour-${width}.png` });
    const points = [
      [17, 59],
      [52, 61],
      [54, 57],
      [58, 75],
    ];
    for (let index = 0; index < 4; index++) {
      const img = dialog.locator('img');
      const marker = dialog.locator('[data-tour-hotspot]');
      await expect(marker).toBeVisible();
      await expect(img).toHaveJSProperty('complete', true);
      const plane = await dialog.locator('[data-tour-plane]').boundingBox();
      const bounds = await img.boundingBox();
      const hotspot = await marker.boundingBox();
      expect(bounds!.width / bounds!.height).toBeCloseTo(index === 0 ? 0.75 : 4 / 3, 2);
      expect(bounds!.x).toBeCloseTo(plane!.x, 0);
      expect(bounds!.width).toBeCloseTo(plane!.width, 0);
      expect(hotspot!.x + hotspot!.width / 2).toBeCloseTo(
        plane!.x + (plane!.width * points[index][0]) / 100,
        0,
      );
      expect(hotspot!.y + hotspot!.height / 2).toBeCloseTo(
        plane!.y + (plane!.height * points[index][1]) / 100,
        0,
      );
      expect(hotspot!.width).toBeGreaterThanOrEqual(44);
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
      if (index < 3) await dialog.getByRole('button', { name: 'Photographie suivante' }).click();
    }
    await expect(dialog.getByRole('button', { name: 'Photographie suivante' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await dialog.locator('[data-tour-hotspot]').click();
    await expect(dialog.locator('#tour-object-info')).toContainText('Mobilier de consultation');
    await expect(
      dialog.getByText('Une sonde endovaginale / endocavitaire et une sonde volumique.'),
    ).toBeAttached();
    await expect(dialog.getByRole('link', { name: 'Demander une disponibilité' })).toHaveAttribute(
      'href',
      '/contact?cabinet=salle-echographie-lyon',
    );
    await page.screenshot({
      animations: 'disabled',
      path: `test-results/tour-details-${width}.png`,
    });
    await dialog.getByRole('button', { name: 'Fermer la visite' }).click();
    await expect(page.getByRole('button', { name: launchName })).toBeFocused();
    await page
      .locator('.photo-gallery')
      .screenshot({ path: `test-results/tour-cover-${width}.png` });
  });
}

test('tour is available on the room page and the final CTA opens the correct inquiry', async ({
  page,
}) => {
  const dialog = await openTour(page, '/cabinets/salle-echographie-lyon');
  await dialog.getByRole('button', { name: 'Vue 4 : Votre espace de travail' }).click();
  await expect(dialog.getByText('Vue 4 sur 4', { exact: false })).toBeVisible();
  await dialog.getByRole('link', { name: 'Demander une disponibilité' }).click();
  await expect(page).toHaveURL(/\/contact\?cabinet=salle-echographie-lyon$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.locator('body').evaluate((body) => body.style.position)).not.toBe('fixed');
});

test('reduced motion removes photo transitions, markers remain aligned after resizing', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dialog = await openTour(page);
  expect(
    await dialog.locator('img').evaluate((img) => getComputedStyle(img).transitionDuration),
  ).toBe('0s');
  await page.setViewportSize({ width: 390, height: 700 });
  await expect
    .poll(async () =>
      dialog.locator('[data-tour-plane]').evaluate((plane) => {
        const image = plane.getBoundingClientRect();
        const marker = plane.querySelector('[data-tour-hotspot]')!.getBoundingClientRect();
        return Math.abs(marker.x + marker.width / 2 - (image.x + image.width * 0.17));
      }),
    )
    .toBeLessThan(0.5);
  await dialog.locator('[data-tour-hotspot]').click();
  await expect(dialog.locator('#tour-object-info')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: launchName })).toBeFocused();
});

test('touch swipe advances photographs without confusing vertical scrolling with navigation', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:3100',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const dialog = await openTour(page);
  const cdp = await context.newCDPSession(page);
  const image = await dialog.locator('img').boundingBox();
  const x = image!.x + image!.width * 0.8;
  const y = image!.y + image!.height * 0.3;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 5; i++)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x - i * 20, y }],
    });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(dialog.getByText('Vue 2 sur 4', { exact: false })).toBeVisible();
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 150, y: 250 }],
  });
  for (let i = 1; i <= 5; i++)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: 150, y: 250 + i * 20 }],
    });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(dialog.getByText('Vue 2 sur 4', { exact: false })).toBeVisible();
  await context.close();
});

test('image failure hides inaccurate markers, allows retry and keeps navigation usable', async ({
  page,
}) => {
  await page.goto('/');
  const cover = page.locator('.photo-gallery img').first();
  await cover.scrollIntoViewIfNeeded();
  await expect(cover).toHaveJSProperty('complete', true);
  await page.route('**/_next/image?**', (route) => route.abort());
  await page.getByRole('button', { name: launchName }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('La photographie n’a pas pu être chargée.')).toBeVisible();
  await expect(dialog.locator('[data-tour-hotspot]')).toHaveCount(0);
  await page.unroute('**/_next/image?**');
  await dialog.getByRole('button', { name: 'Réessayer' }).click();
  await expect(dialog.locator('[data-tour-hotspot]')).toBeVisible();
  await dialog.getByRole('button', { name: 'Photographie suivante' }).click();
  await expect(dialog.getByText('Vue 2 sur 4', { exact: false })).toBeVisible();
  await dialog.getByRole('button', { name: 'Fermer la visite' }).click();
});

test('without JavaScript all four original gallery photos, captions and inquiry links remain usable', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:3100',
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  for (const route of ['/', '/cabinets/salle-echographie-lyon']) {
    await page.goto(route);
    const gallery = page.locator('.photo-gallery');
    await expect(gallery.locator('img')).toHaveCount(4);
    for (const photo of await gallery.locator('img').all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect(photo).toHaveJSProperty('complete', true);
      expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(gallery.locator('figcaption')).toHaveCount(4);
    await expect(page.getByRole('button', { name: launchName })).toBeDisabled();
    await expect(
      page.getByText('Parcourez les quatre photographies de la galerie ci-dessous.'),
    ).toBeVisible();
  }
  await page.getByRole('link', { name: 'Demander une visite' }).first().click();
  await expect(page).toHaveURL(/objet=visite/);
  await context.close();
});
