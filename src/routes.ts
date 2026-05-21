// Route paths constants
export const ROUTES = {
  REGISTER: {
    ROOT: '/register',
    USER: '/register/user',
    PRO: '/register/professional',
  },
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  AUTH_CALLBACK: '/auth/callback',
  PROFESSIONAL_ONBOARDING: '/register/professional/onboarding',
  HOME: '/',
  FAVORITES: '/favorites',
  PROFILE: '/profile',
  PROFESSIONAL: {
    DASHBOARD: '/professional/dashboard',
    LAUNDRIES_NEW: '/professional/laundries/new',
    LAUNDRIES_EDIT: '/professional/laundries/:id/edit',
  },
  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin/dashboard',
    LISTS: '/admin/lists',
    REQUESTS: '/admin/requests',
    REQUESTS_PROFESSIONALS: '/admin/requests/professionals',
    REQUESTS_LAUNDRIES: '/admin/requests/laundries',
  },
  LAUNDRY_DETAIL: '/laundry/:id',
  TERMS_OF_SERVICE: '/terms',
  TERMS_OF_SALE: '/cgv',
  COMPONENTS_LIBRARY: '/components-library',
  NOT_FOUND: '*',
} as const;
