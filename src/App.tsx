import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ComponentsLibrary from './pages/ComponentsLibrary';
import RegisterUser from './pages/auth/RegisterUser';
import { ROUTES } from './routes';

const router = createBrowserRouter([
  {
    index: true,
    Component: Home,
  },
  {
    path: ROUTES.REGISTER,
    children: [
      { path: "user", Component: RegisterUser },
    ]
  },
  {
    path: ROUTES.NOT_FOUND,
    Component: NotFound,
  },
  {
    path: ROUTES.COMPONENTS_LIBRARY,
    Component: ComponentsLibrary,
  },
]);

function App() {
  return (
    <RouterProvider router={router} />
  )
}

export default App
