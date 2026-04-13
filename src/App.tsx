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
import { AdminProfessionalValidationPage } from './pages/admin/AdminProfessionalValidationPage';
import Profile from './pages/Profile';
import { requireAuth, requireRole, guestOnly } from './middleware/auth';
import { profileLoader } from './loaders/profile.loader';
import Dashboard from './pages/pros/Dashboard';
import { dashboardProLoader } from './loaders/dashboard-pro.loader';

const router = createBrowserRouter([
  {
    Component: MainLayout,
    children: [
      { index: true, Component: Home },
      { middleware: [guestOnly],
        path: ROUTES.LOGIN,
        Component: Login },
      {
        middleware: [requireAuth],
        children: [
          { path: ROUTES.FAVORITES },
          { path: ROUTES.PROFILE,
            Component: Profile,
            loader: profileLoader,
          },
        ],
      },
      {
        middleware: [requireRole("ROLE_PROFESSIONAL")],
        children: [
          { path: ROUTES.PROFESSIONAL.DASHBOARD,
            Component: Dashboard,
            loader: dashboardProLoader,
          },
        ],
      },
      {
        middleware: [requireRole("ROLE_ADMIN")],
        children: [
          {
            path: ROUTES.ADMIN.PROFESSIONALS,
            Component: AdminProfessionalValidationPage,
          },
        ],
      },
      { path: ROUTES.COMPONENTS_LIBRARY, Component: ComponentsLibrary },
      { path: ROUTES.NOT_FOUND, Component: NotFound },
    ],
  },
  {
    Component: AuthLayout,
    middleware: [guestOnly],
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
