import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ComponentsLibrary from './pages/ComponentsLibrary';
import RegisterUser from './pages/auth/RegisterUser';
import { ROUTES } from './routes';
import { Toaster } from './components/ui/sonner';
import RegisterProfessional from './pages/auth/RegisterProfessional';
import Login from './pages/auth/Login';
import AuthCallback from './pages/auth/AuthCallback';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import AuthLayout from './components/AuthLayout';
import { AdminProfessionalValidationPage } from './pages/admin/AdminProfessionalValidationPage';

const router = createBrowserRouter([
  {
    Component: AuthLayout,
    children: [
      {
        Component: ProtectedRoute,
        children: [
          {
            index: true,
            Component: Home,
          },
        ],
      },
      {
        Component: AdminRoute,
        children: [
          {
            path: ROUTES.ADMIN.PROFESSIONALS,
            Component: AdminProfessionalValidationPage,
          },
        ],
      },
      {
        path: ROUTES.REGISTER.ROOT,
        children: [
          { path: "user", Component: RegisterUser },
          { path: "professional", Component: RegisterProfessional },
        ]
      },
      {
        path: ROUTES.LOGIN,
        Component: Login,
      },
      {
        path: ROUTES.AUTH_CALLBACK,
        Component: AuthCallback,
      },
      {
        path: ROUTES.NOT_FOUND,
        Component: NotFound,
      },
      {
        path: ROUTES.COMPONENTS_LIBRARY,
        Component: ComponentsLibrary,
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
