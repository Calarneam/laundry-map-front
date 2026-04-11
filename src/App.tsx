import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ComponentsLibrary from './pages/ComponentsLibrary';
import RegisterUser from './pages/auth/RegisterUser';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import { ROUTES } from './routes';
import { Toaster } from './components/ui/sonner';
import RegisterProfessional from './pages/auth/RegisterProfessional';
import Login from './pages/auth/Login';
import AuthCallback from './pages/auth/AuthCallback';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import ProfessionalOnboarding from './pages/auth/ProfessionalOnboarding';
import { AdminProfessionalValidationPage } from './pages/admin/AdminProfessionalValidationPage';
import TermsOfService from './pages/TermsOfService';
import Profile from './pages/Profile';
import { requireAuth, requireRole, guestOnly } from './middleware/auth';
import { profileLoader } from './loaders/profile.loader';

const router = createBrowserRouter([
  {
    Component: MainLayout,
    children: [
      { index: true, Component: Home },
      {
        path: ROUTES.LOGIN,
        Component: Login,
        loader: guestOnly,
      },
      {
        path: ROUTES.FORGOT_PASSWORD,
        Component: ForgotPassword,
        loader: guestOnly,
      },
      {
        path: ROUTES.RESET_PASSWORD,
        Component: ResetPassword,
        loader: guestOnly,
      },
      {
        loader: requireAuth,
        children: [
          { path: ROUTES.FAVORITES },
          {
            path: ROUTES.PROFILE,
            Component: Profile,
            loader: profileLoader,
          },
          {
            path: ROUTES.PROFESSIONAL_ONBOARDING,
            Component: ProfessionalOnboarding,
          },
        ],
      },
      {
        loader: requireRole("ROLE_PROFESSIONAL"),
        children: [
          { path: ROUTES.PROFESSIONAL.DASHBOARD },
        ],
      },
      {
        loader: requireRole("ROLE_ADMIN"),
        children: [
          {
            path: ROUTES.ADMIN.PROFESSIONALS,
            Component: AdminProfessionalValidationPage,
          },
        ],
      },
      { path: ROUTES.TERMS_OF_SERVICE, Component: TermsOfService },
      { path: ROUTES.COMPONENTS_LIBRARY, Component: ComponentsLibrary },
      { path: ROUTES.NOT_FOUND, Component: NotFound },
    ],
  },
  {
    Component: AuthLayout,
    loader: guestOnly,
    children: [
      {
        path: ROUTES.REGISTER.ROOT,
        children: [
          { path: "user", Component: RegisterUser },
          { path: "professional", Component: RegisterProfessional },
        ],
      },
      { path: ROUTES.AUTH_CALLBACK, Component: AuthCallback },
    ],
  },
]);

function App() {
  return (
    <>
      <Toaster />
      <RouterProvider router={router} />
    </>
  )
}

export default App
