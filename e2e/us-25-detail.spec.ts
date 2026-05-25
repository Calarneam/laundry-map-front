import { test, expect } from '@playwright/test';

// Reuse mock data inline (helper file created by parallel agent)
const MOCK_DETAIL = {
  id: 1,
  establishmentName: 'Laverie Test',
  description: 'Une belle laverie de test.',
  address: { fullAddress: '12 Rue de la Paix', city: 'Paris' },
  phone: '0123456789',
  openingHours: [
    { day: 'monday', startTime: '07:00', endTime: '21:00' },
    { day: 'tuesday', startTime: '07:00', endTime: '21:00' },
    { day: 'wednesday', startTime: '07:00', endTime: '21:00' },
    { day: 'thursday', startTime: '07:00', endTime: '21:00' },
    { day: 'friday', startTime: '07:00', endTime: '21:00' },
    { day: 'saturday', startTime: '08:00', endTime: '20:00' },
    { day: 'sunday', startTime: '09:00', endTime: '18:00' },
  ],
  equipments: [
    { type: 'washer', outOfOrder: false, price: '3.50', capacity: 7, duration: 45 },
    { type: 'washer', outOfOrder: true, price: '3.50', capacity: 7, duration: 45 },
    { type: 'dryer', outOfOrder: false, price: '2.00', capacity: 8, duration: 30 },
  ],
  photos: [],
  ratings: [],
  averageRating: 4.2,
  ratingsCount: 12,
  services: ['wifi'],
  paymentMethods: ['card'],
  isWiLineSynced: false,
};

test.beforeEach(async ({ page }) => {
  // Mock auth/me so AuthProvider resolves immediately as unauthenticated
  await page.route('**/api/auth/me', (route) => {
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
  });
  // Mock laundromat detail API
  await page.route('**/api/laundromat/1', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({ json: MOCK_DETAIL });
    } else {
      route.continue();
    }
  });
  // Mock reviews
  await page.route('**/api/laundromat/1/ratings**', (route) => {
    route.fulfill({ json: { total: 0, limit: 50, offset: 0, ratings: [] } });
  });
  // Mock favorite check (fails gracefully when unauthenticated)
  await page.route('**/api/user/favorites/1/check', (route) => {
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
  });
});

test.describe('[US-25] Fiche détaillée laverie', () => {

  test('affiche le nom de la laverie', async ({ page }) => {
    await page.goto('/laundry/1');
    await expect(page.getByRole('heading', { name: 'Laverie Test', level: 1 })).toBeVisible();
  });

  test('affiche la description si présente', async ({ page }) => {
    await page.goto('/laundry/1');
    await expect(page.getByText('Une belle laverie de test.')).toBeVisible();
  });

  test('affiche le statut ouverture (RG0035)', async ({ page }) => {
    await page.goto('/laundry/1');
    // Should show Ouvert or Fermé
    const status = page.getByText(/Ouvert|Fermé/);
    await expect(status).toBeVisible();
  });

  test('affiche les horaires d\'ouverture jour par jour (RG0035)', async ({ page }) => {
    await page.goto('/laundry/1');
    // OpeningHours component renders French day names (DAY_LABELS in opening-hours.tsx)
    await expect(page.getByText('Lundi')).toBeVisible();
  });

  test('téléphone masqué par défaut, révélé au clic (RG0036)', async ({ page }) => {
    await page.goto('/laundry/1');
    // Phone number should NOT be visible initially
    await expect(page.getByText('0123456789')).not.toBeVisible();
    // "Afficher le numéro" button should be present
    const revealBtn = page.getByRole('button', { name: /Afficher le numéro/i });
    await expect(revealBtn).toBeVisible();
    // Click to reveal
    await revealBtn.click();
    // Now phone should be visible
    await expect(page.getByText('0123456789')).toBeVisible();
  });

  test('section tarifs affichée si données disponibles (RG0005)', async ({ page }) => {
    await page.goto('/laundry/1');
    // Machines have prices, so tarifs section should show
    await expect(page.getByText('Tarifs')).toBeVisible();
    await expect(page.getByText('3.50 €').first()).toBeVisible();
  });

  test('bouton Itinéraire présent', async ({ page }) => {
    await page.goto('/laundry/1');
    await expect(page.getByRole('button', { name: /Itinéraire/i })).toBeVisible();
  });

  test('pas de numéro de téléphone si absent', async ({ page }) => {
    // Override with no phone
    await page.route('**/api/laundromat/1', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({ json: { ...MOCK_DETAIL, phone: null } });
      } else {
        route.continue();
      }
    });
    await page.goto('/laundry/1');
    // Button should be disabled
    const phoneBtn = page.getByRole('button', { name: /Appeler/i });
    await expect(phoneBtn).toBeDisabled();
  });
});
