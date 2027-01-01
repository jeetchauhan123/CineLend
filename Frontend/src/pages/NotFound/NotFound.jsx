import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <main className="not-found">
      <p className="not-found-code">404</p>

      <h1 className="not-found-title">Page not found</h1>

      <p className="not-found-text">
        The page you're looking for doesn't exist or may have been moved.
      </p>

      <div className="not-found-actions">
        <Link to="/" className="not-found-primary-button">
          Go Home
        </Link>

        <Link to="/discover" className="not-found-secondary-button">
          Browse Movies
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
