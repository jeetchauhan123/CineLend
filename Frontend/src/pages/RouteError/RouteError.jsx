import { useEffect } from "react";
import { useRouteError } from "react-router-dom";
import "./RouteError.css";

function RouteError() {
  const error = useRouteError();

  // Keep the real error available for debugging
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <main className="route-error">
      <h1 className="route-error-title">Something went wrong</h1>

      <p className="route-error-text">
        An unexpected error occurred while loading this page. Please reload the
        page, or go back to the home page.
      </p>

      <div className="route-error-actions">
        <button
          type="button"
          className="route-error-primary-button"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>

        {/* Plain link on purpose: a full reload works even if the router is broken */}
        <a href="/" className="route-error-secondary-link">
          Go Home
        </a>
      </div>
    </main>
  );
}

export default RouteError;
