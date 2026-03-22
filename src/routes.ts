// Route paths constants
export const ROUTES = {
  REGISTER: {
    ROOT: '/register',
    USER: '/register/user',
    PRO: '/register/professional',
  },
  LOGIN: '/login',
  HOME: '/',
  FAVORITES: '/favorites',
  PROFILE: '/profile',
  PROFESSIONAL: {
    DASHBOARD: '/professional/dashboard',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    LISTS: '/admin/lists',
    REQUESTS: '/admin/requests',
  },
  COMPONENTS_LIBRARY: '/components-library',
  NOT_FOUND: '*',
} as const;
