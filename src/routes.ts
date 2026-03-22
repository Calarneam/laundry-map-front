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
  ADMIN: {
    ROOT: '/admin',
    PROFESSIONALS: '/admin/professionals',
  },
  COMPONENTS_LIBRARY: '/components-library',
  NOT_FOUND: '*',
} as const;
