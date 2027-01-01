import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

// Shows the page only to signed-in users.
// Everyone else is sent to the login page and returned here after signing in.
function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
