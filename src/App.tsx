import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ComponentsLibrary from './pages/ComponentsLibrary';
import RegisterUser from './pages/auth/RegisterUser';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import { ROUTES } from './routes';
import { Toaster } from './components/ui/sonner';
import RegisterPro from './pages/auth/RegisterPro';
import Login from './pages/auth/Login';

const router = createBrowserRouter([
  {
    Component: MainLayout,
    children: [
      { index: true, Component: Home },
      { path: ROUTES.LOGIN, Component: Login },
      { path: ROUTES.FAVORITES },
      { path: ROUTES.PROFILE },
      { path: ROUTES.COMPONENTS_LIBRARY, Component: ComponentsLibrary },
      { path: ROUTES.NOT_FOUND, Component: NotFound },
    ],
  },
  {
    Component: AuthLayout,
    children: [
      {
        path: ROUTES.REGISTER.ROOT,
        children: [
          { path: "user", Component: RegisterUser },
          { path: "professional", Component: RegisterPro },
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
