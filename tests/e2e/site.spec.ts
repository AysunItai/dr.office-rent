import { test, expect } from '@playwright/test';
const routes = [
  '/',
  '/cabinets',
  '/cabinets/salle-echographie-lyon',
  '/equipements',
  '/conditions',
  '/contact',
  '/mentions-legales',
  '/politique-de-confidentialite',
];
test('all public pages render one h1, unique titles, French language, noindex and working internal links', async ({
  page,
}) => {
  const titles = new Set<string>();
  const internalLinks = new Set<string>();
  for (const path of routes) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    titles.add(await page.title());
    for (const href of await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')!)))
      internalLinks.add(href);
  }
  expect(titles.size).toBe(routes.length);
  for (const href of internalLinks) expect((await page.request.get(href)).status(), href).toBe(200);
});
for (const width of [320, 375, 390, 768, 1024, 1440]) {
  test(`all pages fit ${width}px without horizontal overflow or clipped controls`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of routes) {
      await page.goto(path);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        path,
      ).toBe(true);
      const clipped = await page
        .locator('main .button, main input:not([tabindex="-1"]), main select, main textarea')
        .evaluateAll(
          (elements) =>
            elements.filter((element) => {
              const r = element.getBoundingClientRect();
              return r.width > 0 && (r.left < 0 || r.right > window.innerWidth + 1);
            }).length,
        );
      expect(clipped, path).toBe(0);
    }
  });
}
test('mobile navigation opens, escapes, restores focus and follows room link', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: /^(Menu|Fermer)$/ });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page
    .getByRole('navigation', { name: 'Navigation mobile' })
    .getByRole('link', { name: 'Le cabinet' })
    .click();
  await expect(page).toHaveURL(/\/cabinets$/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});
test('honest image fallback, FAQ keyboard interaction and visit intent', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Photographies à venir', { exact: true })).toBeVisible();
  const summary = page.locator('summary').first();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('details').first()).toHaveAttribute('open', '');
  await page.getByRole('link', { name: 'Demander une visite' }).click();
  await expect(page).toHaveURL(/objet=visite/);
  await expect(page.getByRole('button', { name: 'Envoyer ma demande de visite' })).toBeVisible();
});
test('invalid form focuses first error, other profession requires detail, dev submission never claims delivery', async ({
  page,
}) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Envoyer ma demande', exact: true }).click();
  await expect(page.getByLabel('Nom complet')).toBeFocused();
  await page.getByLabel('Nom complet').fill('Camille Exemple');
  await page.getByLabel('E-mail professionnel').fill('camille@example.test');
  await page
    .getByRole('combobox', { name: 'Profession *', exact: true })
    .selectOption('Autre (à préciser)');
  await page.getByLabel('Dates ou jours de location souhaités').fill('Les mardis de septembre');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Envoyer ma demande', exact: true }).click();
  await expect(page.getByLabel('Précisez votre profession')).toBeFocused();
  await page.getByLabel('Précisez votre profession').fill('Profession à examiner');
  await page.waitForTimeout(2100);
  await page.getByRole('button', { name: 'Envoyer ma demande', exact: true }).click();
  await expect(
    page.getByText('Mode développement : votre formulaire est valide.', { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: /Merci/ })).toHaveCount(0);
  await expect(page.getByLabel('Nom complet')).toHaveValue('Camille Exemple');
});
test('provider failure preserves fields; a confirmed send shows success and blocks double submit', async ({
  page,
}) => {
  await page.goto('/contact');
  await page.getByLabel('Nom complet').fill('Camille Exemple');
  await page.getByLabel('E-mail professionnel').fill('camille@example.test');
  await page
    .getByRole('combobox', { name: 'Profession *', exact: true })
    .selectOption('Médecin échographiste');
  await page.getByLabel('Dates ou jours de location souhaités').fill('Les mardis de septembre');
  await page.getByRole('checkbox').check();
  await page.route('**/api/inquiry', (route) =>
    route.fulfill({ status: 502, json: { message: 'L’envoi n’a pas pu être confirmé.' } }),
  );
  await page.getByRole('button', { name: 'Envoyer ma demande', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('L’envoi n’a pas pu être confirmé.');
  await expect(page.getByLabel('Nom complet')).toHaveValue('Camille Exemple');
  await page.unroute('**/api/inquiry');
  let count = 0;
  await page.route('**/api/inquiry', async (route) => {
    count++;
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({ status: 200, json: { status: 'sent' } });
  });
  await page.getByRole('button', { name: 'Envoyer ma demande', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Envoi en cours…' })).toBeDisabled();
  await expect(page.getByRole('heading', { name: /Merci pour/ })).toBeVisible();
  expect(count).toBe(1);
});
test('no external network requests, cookies or storage during normal browsing', async ({
  page,
  context,
}) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && !request.url().startsWith('http://127.0.0.1:3100'))
      external.push(request.url());
  });
  await page.goto('/');
  await page.goto('/contact');
  expect(external).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
