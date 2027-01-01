import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "axios";

const AuthContext = createContext(null);

// Longest delay setTimeout can handle (about 24.8 days)
const MAX_TIMEOUT_MS = 2147483647;

// Read the expiry time (in milliseconds) from a JWT, or null if unreadable
const getTokenExpiry = (token) => {
  try {
    const payload = token.split(".")[1];

    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));

    const { exp } = JSON.parse(json);

    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
};

const isTokenExpired = (token) => {
  const expiry = getTokenExpiry(token);

  return expiry !== null && Date.now() >= expiry;
};

const clearStoredAuth = () => {
  localStorage.removeItem("auth");
  sessionStorage.removeItem("auth");
};

const getStoredAuth = () => {
  const storedAuth =
    localStorage.getItem("auth") || sessionStorage.getItem("auth");

  if (!storedAuth) {
    return {
      user: null,
      token: null,
    };
  }

  try {
    const parsedAuth = JSON.parse(storedAuth);

    // An expired login is discarded instead of being treated as signed in
    if (parsedAuth.token && isTokenExpired(parsedAuth.token)) {
      clearStoredAuth();

      return {
        user: null,
        token: null,
      };
    }

    return parsedAuth;
  } catch {
    clearStoredAuth();

    return {
      user: null,
      token: null,
    };
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(getStoredAuth);

  const login = (userData, token, rememberMe) => {
    const authData = {
      user: userData,
      token,
    };

    // Clear previous authentication
    clearStoredAuth();

    // Remember Me ON → localStorage
    // Remember Me OFF → sessionStorage
    const storage = rememberMe ? localStorage : sessionStorage;

    storage.setItem("auth", JSON.stringify(authData));

    setAuth(authData);
  };

  const logout = useCallback(() => {
    clearStoredAuth();

    setAuth({
      user: null,
      token: null,
    });
  }, []);

  const updateUser = (updatedUser) => {
    const authData = {
      user: updatedUser,
      token: auth.token,
    };

    if (localStorage.getItem("auth")) {
      localStorage.setItem("auth", JSON.stringify(authData));
    } else if (sessionStorage.getItem("auth")) {
      sessionStorage.setItem("auth", JSON.stringify(authData));
    }

    setAuth(authData);
  };

  // Sign the user out automatically when the token expires
  useEffect(() => {
    if (!auth.token) return;

    const expiry = getTokenExpiry(auth.token);

    if (expiry === null) return;

    const checkExpiry = () => {
      if (Date.now() >= expiry) {
        logout();
      }
    };

    // Already expired?
    checkExpiry();

    const remaining = expiry - Date.now();

    const timer =
      remaining > 0
        ? setTimeout(checkExpiry, Math.min(remaining, MAX_TIMEOUT_MS))
        : null;

    // A sleeping laptop or background tab can miss the timer,
    // so check again whenever the tab becomes visible.
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkExpiry();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timer) {
        clearTimeout(timer);
      }

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [auth.token, logout]);

  // Sign out when the server says the token itself is no longer valid.
  // Only the auth middleware's own messages count, so a wrong password
  // (also a 401) never logs the user out.
  useEffect(() => {
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const message = error.response?.data?.message;

        if (
          error.response?.status === 401 &&
          (message === "Invalid or expired token" ||
            message === "Authentication required")
        ) {
          logout();
        }

        return Promise.reject(error);
      },
    );

    return () => {
      axios.interceptors.response.eject(interceptorId);
    };
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
