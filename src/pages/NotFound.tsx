import { Link } from 'react-router-dom';
import { ROUTES } from '../routes';

function NotFound() {
  return (
    <main id="main-content" className="content">
      <h1>404</h1>
      <p>Page non trouvée</p>
      <Link to={ROUTES.HOME}>Retour à l'accueil</Link>
    </main>
  );
}

export default NotFound;
