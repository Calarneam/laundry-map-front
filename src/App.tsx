import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ComponentsLibrary from './pages/ComponentsLibrary';
import RegisterUser from './pages/auth/RegisterUser';
import MainLayout from './layouts/MainLayout';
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
import LaundryDetail from './pages/LaundryDetail';
import TermsOfSale from './pages/TermsOfSale';
import ProfessionalDashboard from './pages/professional/ProfessionalDashboard';
import AddLaundry from './pages/professional/AddLaundry';
import EditLaundry from './pages/professional/EditLaundry';
import Profile from './pages/Profile';
import { requireAuth, requireRole, guestOnly } from './middleware/auth';
import { profileLoader } from './loaders/profile.loader';
import Favorite from './pages/Favorite';
import { favoriteLoader } from './loaders/favorite.loader';
import { Navigate } from 'react-router-dom';

const router = createBrowserRouter([
  {
    Component: MainLayout,
    children: [
      { index: true, Component: Home },
      {
        middleware: [guestOnly],
        children: [
          { path: ROUTES.LOGIN, Component: Login },
          { path: ROUTES.FORGOT_PASSWORD, Component: ForgotPassword },
          { path: ROUTES.RESET_PASSWORD, Component: ResetPassword },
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
      {
        middleware: [requireAuth],
        children: [
          {
            path: ROUTES.FAVORITES,
            Component: Favorite,
            loader: favoriteLoader,
          },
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
        middleware: [requireRole("ROLE_PROFESSIONAL")],
        children: [
          { path: ROUTES.PROFESSIONAL.DASHBOARD, Component: ProfessionalDashboard },
          { path: ROUTES.PROFESSIONAL.LAUNDRIES_NEW, Component: AddLaundry },
          { path: ROUTES.PROFESSIONAL.LAUNDRIES_EDIT, Component: EditLaundry },
        ],
      },
      {
        middleware: [requireRole("ROLE_ADMIN")],
        children: [
          { path: ROUTES.ADMIN.REQUESTS, element: <Navigate to={ROUTES.ADMIN.REQUESTS_PROFESSIONALS} replace /> },
          {
            path: ROUTES.ADMIN.REQUESTS_PROFESSIONALS,
            Component: AdminProfessionalValidationPage,
          },
          {
            path: ROUTES.ADMIN.REQUESTS_LAUNDRIES,
            Component: AdminLaundriesPage,
          },
          // Backward-compatible redirects for old admin URLs
          { path: '/admin/professionals', element: <Navigate to={ROUTES.ADMIN.REQUESTS_PROFESSIONALS} replace /> },
          { path: '/admin/laundries', element: <Navigate to={ROUTES.ADMIN.REQUESTS_LAUNDRIES} replace /> },
        ],
      },
      { path: ROUTES.LAUNDRY_DETAIL, Component: LaundryDetail },
      { path: ROUTES.TERMS_OF_SERVICE, Component: TermsOfService },
      { path: ROUTES.TERMS_OF_SALE, Component: TermsOfSale },
      { path: ROUTES.COMPONENTS_LIBRARY, Component: ComponentsLibrary },
      { path: ROUTES.NOT_FOUND, Component: NotFound },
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
