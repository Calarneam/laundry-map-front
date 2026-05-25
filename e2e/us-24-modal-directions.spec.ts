import { test, expect } from '@playwright/test';

const MOCK_DETAIL = {
  id: 1,
  establishmentName: 'Laverie Test',
  description: null,
  address: { fullAddress: '12 Rue de la Paix', city: 'Paris' },
  phone: null,
  openingHours: [],
  equipments: [],
  photos: [],
  ratings: [],
  averageRating: null,
  ratingsCount: 0,
  services: [],
  paymentMethods: [],
  isWiLineSynced: false,
};

test.beforeEach(async ({ page }) => {
  // Mock auth/me so AuthProvider resolves immediately as unauthenticated
  await page.route('**/api/auth/me', (route) => {
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
  });
  await page.route('**/api/laundromat/1', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({ json: MOCK_DETAIL });
    } else {
      route.continue();
    }
  });
  await page.route('**/api/laundromat/1/ratings**', (route) => {
    route.fulfill({ json: { total: 0, limit: 50, offset: 0, ratings: [] } });
  });
  await page.route('**/api/user/favorites/1/check', (route) => {
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
  });
});

test.describe('[US-24] Modale de choix d\'itinéraire', () => {

  test('ouvre la modale au clic sur Itinéraire', async ({ page }) => {
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Itinéraire/i }).click();
    await expect(page.getByText('Itinéraires')).toBeVisible();
  });

  test('affiche les 3 applications de navigation', async ({ page }) => {
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Itinéraire/i }).click();
    await expect(page.getByText('Google Maps')).toBeVisible();
    await expect(page.getByText('Waze')).toBeVisible();
    await expect(page.getByText('Apple Plans')).toBeVisible();
  });

  test('affiche l\'adresse dans la modale', async ({ page }) => {
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Itinéraire/i }).click();
    // The dialog may show the address — scope to the dialog to avoid matching the page body
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('12 Rue de la Paix')).toBeVisible();
  });

  test('ferme la modale avec Retour', async ({ page }) => {
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Itinéraire/i }).click();
    await expect(page.getByText('Itinéraires')).toBeVisible();
    await page.getByRole('button', { name: /Retour/i }).click();
    await expect(page.getByText('Itinéraires')).not.toBeVisible();
  });

  test('bouton copier adresse est présent', async ({ page }) => {
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Itinéraire/i }).click();
    await expect(page.getByRole('button', { name: /Copier l'adresse/i })).toBeVisible();
  });

  test('liens navigation ont href correct', async ({ page }) => {
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Itinéraire/i }).click();
    const googleLink = page.getByRole('link', { name: /Google Maps/i });
    const href = await googleLink.getAttribute('href');
    expect(href).toContain('maps.google.com');
    expect(href).toContain(encodeURIComponent('12 Rue de la Paix'));
  });
});
