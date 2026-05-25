import type { Page } from '@playwright/test';

export const MOCK_LAUNDRY = {
  id: 1,
  name: 'Laverie Test',
  address: '12 Rue de la Paix',
  city: 'Paris',
  description: 'Une belle laverie de test.',
  imageSrc: undefined,
  machineCount: 5,
  dryerCount: 3,
  longitude: 2.3488,
  latitude: 48.8534,
  distance: 0.4,
  isOpen: true,
  closingTime: '21:00',
  openingTime: undefined,
  isLive: false,
  phone: '0123456789',
  rating: 4.2,
  ratingCount: 12,
  services: ['wifi', 'parking'],
  paymentMethods: ['card', 'coin'],
  weekSchedule: {
    1: { open: '07:00', close: '21:00' },
    2: { open: '07:00', close: '21:00' },
    3: { open: '07:00', close: '21:00' },
    4: { open: '07:00', close: '21:00' },
    5: { open: '07:00', close: '21:00' },
    6: { open: '08:00', close: '20:00' },
    0: { open: '09:00', close: '18:00' },
  },
  machines: [
    { type: 'washer', status: 'available', capacity: 7, price: '3.50', duration: 45 },
    { type: 'washer', status: 'in-use', capacity: 10, price: '4.50', duration: 60 },
    { type: 'washer', status: 'broken', capacity: 7, price: '3.50', duration: 45 },
    { type: 'dryer', status: 'available', capacity: 8, price: '2.00', duration: 30 },
    { type: 'dryer', status: 'available', capacity: 8, price: '2.00', duration: 30 },
  ],
};

export const MOCK_REVIEWS = [
  {
    id: 1,
    rating: 5,
    comment: 'Très propre, machines rapides !',
    ratedAt: '2026-05-20',
    commentedAt: '2026-05-20',
    response: null,
    respondedAt: null,
    user: { id: 99, firstName: 'Alice', lastName: 'Dupont' },
  },
  {
    id: 2,
    rating: 3,
    comment: 'Correct mais un peu cher.',
    ratedAt: '2026-05-18',
    commentedAt: '2026-05-18',
    response: null,
    respondedAt: null,
    user: { id: 100, firstName: 'Bob', lastName: 'Martin' },
  },
  {
    id: 3,
    rating: 4,
    comment: 'Bien situé, machines en bon état.',
    ratedAt: '2026-05-15',
    commentedAt: '2026-05-15',
    response: null,
    respondedAt: null,
    user: { id: 101, firstName: 'Claire', lastName: 'Bernard' },
  },
  {
    id: 4,
    rating: 2,
    comment: 'Deux machines en panne.',
    ratedAt: '2026-05-10',
    commentedAt: '2026-05-10',
    response: null,
    respondedAt: null,
    user: { id: 102, firstName: 'David', lastName: 'Lemaire' },
  },
];

export const MOCK_USER_REVIEWS = [
  {
    id: 1,
    rating: 5,
    comment: 'Très propre, machines rapides !',
    ratedAt: '2026-05-20',
    commentedAt: '2026-05-20',
    laundromat: { id: 1, name: 'Laverie Test' },
  },
];

/** Mock all laundromat API calls for laundry id=1 */
export async function mockLaundryDetail(page: Page) {
  // GET /api/laundromat/1
  await page.route('**/api/laundromat/1', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({
        json: {
          ...MOCK_LAUNDRY,
          establishmentName: MOCK_LAUNDRY.name,
          openingHours: Object.entries(MOCK_LAUNDRY.weekSchedule).map(([day, hours]) => ({
            day: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][
              Number(day)
            ],
            startTime: (hours as any).open,
            endTime: (hours as any).close,
          })),
          equipments: MOCK_LAUNDRY.machines.map((m) => ({
            type: m.type,
            outOfOrder: m.status === 'broken',
            price: m.price,
            capacity: m.capacity,
            duration: m.duration,
          })),
          photos: [],
          ratings: MOCK_REVIEWS.map((r) => ({
            id: r.id,
            rating: r.rating,
            comment: r.comment,
            createdAt: r.ratedAt,
          })),
          averageRating: 4.2,
          ratingsCount: 4,
          services: MOCK_LAUNDRY.services,
          paymentMethods: MOCK_LAUNDRY.paymentMethods,
          address: { fullAddress: MOCK_LAUNDRY.address, city: MOCK_LAUNDRY.city },
          phone: MOCK_LAUNDRY.phone,
          isWiLineSynced: false,
        },
      });
    } else {
      route.continue();
    }
  });

  // GET /api/laundromat/1/ratings
  await page.route('**/api/laundromat/1/ratings**', (route) => {
    route.fulfill({ json: { total: 4, limit: 50, offset: 0, ratings: MOCK_REVIEWS } });
  });

  // GET /api/user/favorites/1/check
  await page.route('**/api/user/favorites/1/check', (route) => {
    route.fulfill({ json: { isFavorite: false } });
  });
}

/** Mock auth as logged-in user */
export async function mockAuthUser(page: Page) {
  await page.route('**/api/auth/me', (route) => {
    route.fulfill({
      json: { id: 1, email: 'test@test.com', firstName: 'Test', lastName: 'User' },
    });
  });
  // Set auth token in localStorage
  await page.addInitScript(() => {
    localStorage.setItem('auth_token', 'mock-jwt-token');
  });
}

/** Mock unauthenticated */
export async function mockAuthNone(page: Page) {
  await page.route('**/api/auth/me', (route) => {
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } });
  });
}
