import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

test('skip link is hidden until keyboard focus and moves focus to the main content', async ({
  page,
}) => {
  await page.goto('/');
  const skip = page.getByRole('link', { name: 'Aller au contenu' });
  await expect(skip).toHaveCSS('clip-path', 'inset(50%)');
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS('clip-path', 'none');
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const closingCta = page.locator('.inquiry-cta .button');
  await closingCta.focus();
  await expect(closingCta).toHaveCSS('outline-color', 'rgb(11, 31, 58)');
});

const viewports = [
  [320, 700],
  [360, 800],
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [1366, 600],
  [320, 568],
  [844, 390],
  [667, 375],
];
for (const [width, height] of viewports) {
  test(`polished composition and interactions at ${width}x${height}`, async ({ page }) => {
    await mkdir('test-results/polish', { recursive: true });
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await page.locator('.hero img').evaluate((image: HTMLImageElement) => image.decode());
    const hero = page.locator('.hero');
    const heroBox = await hero.boundingBox();
    const primary = hero.getByRole('link', { name: 'Demander les disponibilités' });
    await expect(hero.locator('.hero-rate')).toContainText('150 €');
    await expect(hero.locator('.hero-specs')).toContainText('Samsung V8 · 2026');
    if (width >= 1001 && height >= 768)
      expect(heroBox!.y + heroBox!.height).toBeLessThanOrEqual(height + 2);
    if (width < 640) {
      const cta = await primary.boundingBox();
      expect(cta!.y + cta!.height).toBeLessThanOrEqual(height);
    }
    expect(
      await hero.evaluate((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY)),
    ).toBe(false);
    const crop = await hero.locator('img').evaluate((image: HTMLImageElement) => {
      const frame = image.parentElement!.getBoundingClientRect();
      const scale = Math.max(frame.width / 1200, frame.height / 1600);
      const [x, y] = getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
      return {
        left: ((1200 * scale - frame.width) * x) / 100 / scale,
        top: ((1600 * scale - frame.height) * y) / 100 / scale,
        width: frame.width / scale,
        height: frame.height / scale,
      };
    });
    // Inspected Samsung bounds: monitor, console and wheels in the original 1200×1600 photo.
    expect(crop.left).toBeLessThanOrEqual(40);
    expect(crop.left + crop.width).toBeGreaterThanOrEqual(340);
    expect(crop.top).toBeLessThanOrEqual(690);
    expect(crop.top + crop.height).toBeGreaterThanOrEqual(1200);
    await writeFile(
      `test-results/polish/after-${width}x${height}.json`,
      JSON.stringify({ hero: heroBox, primary: await primary.boundingBox(), crop }, null, 2),
    );
    await page.screenshot({
      path: `test-results/polish/after-${width}x${height}.png`,
      animations: 'disabled',
    });
    for (const section of await page.locator('main > section').all()) {
      await section.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty('complete', true);
      expect(await image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    }
    await page.locator('footer').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `test-results/polish/home-${width}x${height}.png`,
      fullPage: true,
      animations: 'disabled',
    });
    const launch = page.getByRole('button', { name: 'Ouvrir la visite photographique' });
    await launch.scrollIntoViewIfNeeded();
    await page.locator('.photo-gallery').screenshot({
      path: `test-results/polish/gallery-${width}x${height}.png`,
      animations: 'disabled',
    });
    await launch.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('[data-tour-hotspot]')).toBeVisible();
    await page.screenshot({
      path: `test-results/polish/tour-${width}x${height}.png`,
      animations: 'disabled',
    });
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await dialog.getByRole('button', { name: 'Photographie suivante' }).click();
    await expect(dialog.getByText('Vue 2 sur 4', { exact: false })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(launch).toBeFocused();
    expect(await page.locator('body').evaluate((el) => el.style.position)).not.toBe('fixed');
    await primary.click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByLabel('Nom complet')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const clipped = await page
      .locator('main input:not([tabindex="-1"]), main textarea, main select, main .button')
      .evaluateAll(
        (elements) =>
          elements.filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && (r.left < 0 || r.right > innerWidth + 1);
          }).length,
      );
    expect(clipped).toBe(0);
    await page.screenshot({
      path: `test-results/polish/form-${width}x${height}.png`,
      fullPage: true,
      animations: 'disabled',
    });
    if (width <= 900) {
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      const nav = page.getByRole('navigation', { name: 'Navigation mobile' });
      const inquiry = nav.getByRole('link', { name: 'Demander les disponibilités' });
      await inquiry.scrollIntoViewIfNeeded();
      const bounds = await inquiry.boundingBox();
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(height + 1);
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
    }
    expect(errors).toEqual([]);
  });
}

test('scroll reveals are once-only, preserve heading semantics, and settle immediately for reduced motion', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const events: string[] = [];
    Object.assign(window, { revealEvents: events });
    document.addEventListener('animationstart', (event) => {
      if ((event as AnimationEvent).animationName === 'editorial-reveal')
        events.push((event.target as HTMLElement).textContent || '');
    });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1');
  await expect(page.locator('.hero img')).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-reveal]')).not.toHaveCount(0);
  const heading = page.locator('#galerie .section-heading');
  await heading.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(heading).toHaveAttribute('data-reveal-state', 'done');
  const count = () =>
    page.evaluate(
      () =>
        (window as unknown as { revealEvents: string[] }).revealEvents.filter((text) =>
          text.includes('espace de travail.'),
        ).length,
    );
  expect(await count()).toBe(1);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await heading.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  expect(await count()).toBe(1);
  const equipment = page.locator('.equipment-section .section-heading');
  await equipment.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(equipment).toHaveCSS('opacity', '1');
  await expect(equipment).toHaveCSS('transform', 'none');
  await expect(equipment).toHaveCSS('animation-name', 'none');
  await expect(page.locator('[data-reveal-state="entering"]')).toHaveCount(0);
});

test('content remains visible without JavaScript, observers, or motion permission', async ({
  browser,
}) => {
  for (const mode of ['no-js', 'no-observer', 'reduced'] as const) {
    const context = await browser.newContext({
      baseURL: 'http://127.0.0.1:3100',
      javaScriptEnabled: mode !== 'no-js',
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
    });
    if (mode === 'no-observer')
      await context.addInitScript(() => Reflect.deleteProperty(window, 'IntersectionObserver'));
    const page = await context.newPage();
    await page.goto('/');
    for (const heading of await page.locator('h1, h2').all()) {
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();
    }
    const hidden = await page
      .locator('[data-reveal]')
      .evaluateAll(
        (elements) =>
          elements.filter(
            (el) =>
              getComputedStyle(el).opacity !== '1' || getComputedStyle(el).visibility === 'hidden',
          ).length,
      );
    expect(hidden).toBe(0);
    await page
      .locator('.inquiry-cta')
      .getByRole('link', { name: 'Demander les disponibilités' })
      .click();
    await expect(page).toHaveURL(/\/contact$/);
    await context.close();
  }
});
