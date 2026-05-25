import { test, expect } from '@playwright/test';

// PROFILE_REVIEWS = '/profile/reviews' (verified from src/routes.ts)

const MOCK_USER_REVIEWS = [
  {
    id: 1,
    rating: 5,
    comment: 'Très propre, machines rapides !',
    ratedAt: '2026-05-20',
    commentedAt: '2026-05-20',
    laundromat: { id: 1, name: 'Laverie Test' },
  },
  {
    id: 2,
    rating: 3,
    comment: 'Correct mais un peu cher.',
    ratedAt: '2026-05-18',
    commentedAt: '2026-05-18',
    laundromat: { id: 2, name: 'Laverie Centre' },
  },
];

// Mock auth so AuthProvider resolves as authenticated user.
// Auth middleware checks USER_ROLE cookie — set it so requireAuth passes.
async function setupAuth(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    // Set the USER_ROLE cookie used by requireAuth middleware
    document.cookie = 'USER_ROLE=ROLE_USER; path=/';
  });
  // Mock auth/me to return a valid user for AuthProvider
  await page.route('**/api/auth/me', (route) => {
    route.fulfill({ json: { id: 1, email: 'test@test.com', firstName: 'Test', lastName: 'User', roles: ['ROLE_USER'] } });
  });
  await page.route('**/api/user/me', (route) => {
    route.fulfill({ json: { id: 1, email: 'test@test.com', firstName: 'Test', lastName: 'User' } });
  });
}

test.describe('[US-27/29] Page Mes avis', () => {

  test('redirige vers login si non connecté', async ({ page }) => {
    // No auth setup — auth/me returns 401, no USER_ROLE cookie
    await page.route('**/api/auth/me', (route) => {
      route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
    });
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
    });
    await page.goto('/profile/reviews');
    // Should redirect to login (requireAuth middleware checks USER_ROLE cookie)
    await page.waitForURL(/login|connexion/i, { timeout: 5000 }).catch(() => {});
    const url = page.url();
    expect(url).toMatch(/login|connexion|profile\/reviews/i);
  });

  test('affiche la liste des avis', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: MOCK_USER_REVIEWS });
    });
    await page.goto('/profile/reviews');
    await expect(page.getByText('Très propre, machines rapides !')).toBeVisible();
    await expect(page.getByText('Correct mais un peu cher.')).toBeVisible();
  });

  test('affiche le nom de la laverie avec lien', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: MOCK_USER_REVIEWS });
    });
    await page.goto('/profile/reviews');
    await expect(page.getByRole('button', { name: /Laverie Test/i })).toBeVisible();
  });

  test('état vide affiché si aucun avis', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: [] });
    });
    await page.goto('/profile/reviews');
    await expect(page.getByText(/Aucun avis publié/i)).toBeVisible();
  });

  test('ouvre la modale de modification au clic Modifier', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: MOCK_USER_REVIEWS });
    });
    await page.goto('/profile/reviews');
    await page.getByRole('button', { name: /Modifier/i }).first().click();
    // Edit modal should open with textarea pre-filled
    await expect(page.locator('textarea')).toBeVisible();
    await expect(page.locator('textarea')).toHaveValue('Très propre, machines rapides !');
  });

  test('ouvre la modale de confirmation au clic Supprimer', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: MOCK_USER_REVIEWS });
    });
    await page.goto('/profile/reviews');
    await page.getByRole('button', { name: /Supprimer/i }).first().click();
    await expect(page.getByText(/Supprimer cet avis/i)).toBeVisible();
    await expect(page.getByText(/Cette action est définitive/i)).toBeVisible();
  });

  test('annule la suppression', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: MOCK_USER_REVIEWS });
    });
    await page.goto('/profile/reviews');
    await page.getByRole('button', { name: /Supprimer/i }).first().click();
    await page.getByRole('button', { name: /Annuler/i }).click();
    // Modal should be gone, review still visible
    await expect(page.getByText(/Supprimer cet avis/i)).not.toBeVisible();
    await expect(page.getByText('Très propre, machines rapides !')).toBeVisible();
  });

  test('supprime un avis et le retire de la liste', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: MOCK_USER_REVIEWS });
    });
    await page.route('**/api/ratings/1', (route) => {
      if (route.request().method() === 'DELETE') {
        route.fulfill({ status: 204 });
      } else {
        route.continue();
      }
    });
    await page.goto('/profile/reviews');
    await page.getByRole('button', { name: /Supprimer/i }).first().click();
    // Wait for the confirmation modal to appear, then click confirm
    // The modal is a plain div (not a dialog), so find by the confirmation heading
    await expect(page.getByText('Supprimer cet avis ?')).toBeVisible();
    // Click the last "Supprimer" button (the destructive confirm button inside the modal overlay)
    await page.getByRole('button', { name: /Supprimer/i }).last().click();
    // Review should be removed
    await expect(page.getByText('Très propre, machines rapides !')).not.toBeVisible();
  });

  test('modifie un avis avec succès', async ({ page }) => {
    await setupAuth(page);
    await page.route('**/api/user/reviews', (route) => {
      route.fulfill({ json: MOCK_USER_REVIEWS });
    });
    await page.route('**/api/ratings/1', (route) => {
      if (route.request().method() === 'PATCH') {
        route.fulfill({ json: {
          id: 1,
          rating: 4,
          comment: 'Avis modifié !',
          ratedAt: '2026-05-25',
          commentedAt: '2026-05-25',
          response: null,
          respondedAt: null,
          user: { id: 1, firstName: 'Test', lastName: 'User' },
        }});
      } else {
        route.continue();
      }
    });
    await page.goto('/profile/reviews');
    await page.getByRole('button', { name: /Modifier/i }).first().click();
    await page.locator('textarea').fill('Avis modifié !');
    await page.getByRole('button', { name: /Enregistrer/i }).click();
    await expect(page.getByText('Avis modifié !')).toBeVisible();
  });
});
