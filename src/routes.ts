// Route paths constants
export const ROUTES = {
  REGISTER: {
    ROOT: '/register',
    USER: '/register/user',
    PRO: '/register/professional',
  },
  LOGIN: '/login',
  AUTH_CALLBACK: '/auth/callback',
  HOME: '/',
  FAVORITES: '/favorites',
  PROFILE: '/profile',
  PROFESSIONAL: {
    DASHBOARD: '/professional/dashboard',
  },
  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin/dashboard',
    LISTS: '/admin/lists',
    REQUESTS: '/admin/professionals',
    PROFESSIONALS: '/admin/professionals',
  },
  COMPONENTS_LIBRARY: '/components-library',
  NOT_FOUND: '*',
} as const;
