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
import { AdminLaundriesPage } from './pages/admin/AdminLaundriesPage';
import TermsOfService from './pages/TermsOfService';
import TermsOfSale from './pages/TermsOfSale';
import ProfessionalDashboard from './pages/professional/ProfessionalDashboard';
import AddLaundry from './pages/professional/AddLaundry';
import EditLaundry from './pages/professional/EditLaundry';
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
          { path: ROUTES.PROFESSIONAL.DASHBOARD, Component: ProfessionalDashboard },
          { path: ROUTES.PROFESSIONAL.LAUNDRIES_NEW, Component: AddLaundry },
          { path: ROUTES.PROFESSIONAL.LAUNDRIES_EDIT, Component: EditLaundry },
        ],
      },
      {
        loader: requireRole("ROLE_ADMIN"),
        children: [
          {
            path: ROUTES.ADMIN.PROFESSIONALS,
            Component: AdminProfessionalValidationPage,
          },
          {
            path: ROUTES.ADMIN.LAUNDRIES,
            Component: AdminLaundriesPage,
          },
        ],
      },
      { path: ROUTES.AUTH_CALLBACK, Component: AuthCallback },
      { path: ROUTES.TERMS_OF_SERVICE, Component: TermsOfService },
      { path: ROUTES.TERMS_OF_SALE, Component: TermsOfSale },
      { path: ROUTES.COMPONENTS_LIBRARY, Component: ComponentsLibrary },
      { path: ROUTES.NOT_FOUND, Component: NotFound },
    ],
  },
  {
    Component: AuthLayout,
    loader: guestOnly,
    children: [
      { path: ROUTES.LOGIN, Component: Login },
      {
        path: ROUTES.REGISTER.ROOT,
        children: [
          { path: "user", Component: RegisterUser },
          { path: "professional", Component: RegisterProfessional },
        ],
      },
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
