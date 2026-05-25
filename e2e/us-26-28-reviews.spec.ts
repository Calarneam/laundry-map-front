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
  averageRating: 4.2,
  ratingsCount: 4,
  services: [],
  paymentMethods: [],
  isWiLineSynced: false,
};

const MOCK_REVIEWS_4 = Array.from({ length: 4 }, (_, i) => ({
  id: i + 1,
  rating: 5 - i,
  comment: `Commentaire numéro ${i + 1}`,
  ratedAt: `2026-05-${20 - i}`,
  commentedAt: `2026-05-${20 - i}`,
  response: null,
  respondedAt: null,
  user: { id: 100 + i, firstName: `Prénom${i}`, lastName: `Nom${i}` },
}));

test.beforeEach(async ({ page }) => {
  // Mock auth/me so AuthProvider resolves immediately as unauthenticated
  await page.route('**/api/auth/me', (route) => {
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
  });
  await page.route('**/api/laundromat/1', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({ json: MOCK_DETAIL });
    } else { route.continue(); }
  });
  await page.route('**/api/laundromat/1/ratings**', (route) => {
    route.fulfill({ json: { total: 4, limit: 50, offset: 0, ratings: MOCK_REVIEWS_4 } });
  });
  await page.route('**/api/user/favorites/1/check', (route) => {
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
  });
});

test.describe('[US-26/28] Formulaire et affichage des avis', () => {

  test('affiche les 3 premiers avis (RG0040)', async ({ page }) => {
    await page.goto('/laundry/1');
    await expect(page.getByText('Commentaire numéro 1')).toBeVisible();
    await expect(page.getByText('Commentaire numéro 2')).toBeVisible();
    await expect(page.getByText('Commentaire numéro 3')).toBeVisible();
    // 4th should be hidden
    await expect(page.getByText('Commentaire numéro 4')).not.toBeVisible();
  });

  test('bouton "Voir tous les avis" présent si > 3 avis (RG0040)', async ({ page }) => {
    await page.goto('/laundry/1');
    await expect(page.getByRole('button', { name: /Voir tous les avis/i })).toBeVisible();
  });

  test('affiche tous les avis après clic "Voir tous les avis" (RG0040)', async ({ page }) => {
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Voir tous les avis/i }).click();
    await expect(page.getByText('Commentaire numéro 4')).toBeVisible();
  });

  test('note moyenne affichée dans RatingOverview', async ({ page }) => {
    await page.goto('/laundry/1');
    // Use the aria-labelled span in RatingOverview (multiple elements match "4.2")
    await expect(page.getByLabel('Note :').first()).toBeVisible();
  });

  test('bouton Écrire un avis visible', async ({ page }) => {
    await page.goto('/laundry/1');
    await expect(page.getByRole('button', { name: /Écrire un avis/i })).toBeVisible();
  });

  test('modale de rédaction s\'ouvre au clic (utilisateur connecté)', async ({ page }) => {
    // Mock auth as authenticated user
    await page.route('**/api/auth/me', (route) => {
      route.fulfill({ json: { id: 1, email: 'test@test.com', roles: ['ROLE_USER'] } });
    });
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Écrire un avis/i }).click();
    // Modal should open — look for star picker or textarea
    await expect(page.locator('textarea')).toBeVisible();
  });

  test('bouton Publier désactivé sans note, activé après sélection (RG0030)', async ({ page }) => {
    // Mock auth as authenticated user
    await page.route('**/api/auth/me', (route) => {
      route.fulfill({ json: { id: 1, email: 'test@test.com', roles: ['ROLE_USER'] } });
    });
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Écrire un avis/i }).click();
    const dialog = page.getByRole('dialog');
    const publishBtn = dialog.getByRole('button', { name: /Publier/i });
    // Button should be disabled before any star is selected (RG0030)
    await expect(publishBtn).toBeDisabled();
    // Click a star to select a rating
    await dialog.getByRole('button', { name: /3 étoile/i }).click();
    // Now the button should be enabled
    await expect(publishBtn).toBeEnabled();
  });

  test('sélecteur d\'étoiles et compteur 512 chars visibles dans le modal (RG0019)', async ({ page }) => {
    // Mock auth as authenticated user
    await page.route('**/api/auth/me', (route) => {
      route.fulfill({ json: { id: 1, email: 'test@test.com', roles: ['ROLE_USER'] } });
    });
    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Écrire un avis/i }).click();
    // Modal should display star rating buttons (aria-label = "N étoile(s)")
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('button', { name: /étoile/i }).first()).toBeVisible();
    // And the rating description text
    await expect(dialog.getByText(/sur 5 étoiles/i)).toBeVisible();
    // Character counter should be visible (RG0019)
    await expect(dialog.getByText(/0\/512/i)).toBeVisible();
  });

  test('soumet un avis et l\'ajoute à la liste', async ({ page }) => {
    // Mock auth as authenticated user
    await page.route('**/api/auth/me', (route) => {
      route.fulfill({ json: { id: 1, email: 'test@test.com', roles: ['ROLE_USER'] } });
    });
    const newReview = {
      id: 99,
      rating: 5,
      comment: 'Mon nouvel avis !',
      ratedAt: '2026-05-25',
      commentedAt: '2026-05-25',
      response: null,
      respondedAt: null,
      user: { id: 1, firstName: 'Test', lastName: 'User' },
    };
    await page.route('**/api/laundromat/1/ratings', (route) => {
      if (route.request().method() === 'POST') {
        route.fulfill({ status: 201, json: newReview });
      } else {
        route.fulfill({ json: { total: 4, limit: 50, offset: 0, ratings: MOCK_REVIEWS_4 } });
      }
    });

    await page.goto('/laundry/1');
    await page.getByRole('button', { name: /Écrire un avis/i }).click();
    // Select 5 stars — click 5th star
    const stars = page.locator('[aria-label*="étoile"], [aria-label*="star"]');
    await stars.last().click();
    // Type comment
    await page.locator('textarea').fill('Mon nouvel avis !');
    // Submit
    await page.getByRole('button', { name: /Publier/i }).click();
    // Review should appear in list
    await expect(page.getByText('Mon nouvel avis !')).toBeVisible();
  });
});
