import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import "./Navbar.css";

import Icon from "../Icon";

import { useAuth } from "../../context/AuthContext";

function Navbar({ darkMode, setDarkMode, onOpenPreferences }) {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const navRef = useRef(null);

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const isHomePage = location.pathname === "/";
  const isMovieDetails = location.pathname.startsWith("/movie/");

  const closeMenus = () => {
    setShowProfileMenu(false);
    setShowMobileMenu(false);
  };

  // Close both menus whenever the user moves to another page
  useEffect(() => {
    setShowProfileMenu(false);
    setShowMobileMenu(false);
  }, [location.pathname]);

  // Close the open menu on an outside click/tap or the Escape key
  useEffect(() => {
    if (!showProfileMenu && !showMobileMenu) return;

    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setShowProfileMenu(false);
        setShowMobileMenu(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowProfileMenu(false);
        setShowMobileMenu(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showProfileMenu, showMobileMenu]);

  const handleProfileClick = () => {
    setShowMobileMenu(false);
    setShowProfileMenu((prev) => !prev);
  };

  const handleMobileMenuClick = () => {
    setShowProfileMenu(false);
    setShowMobileMenu((prev) => !prev);
  };

  const handleProfile = () => {
    closeMenus();
    navigate("/profile");
  };

  const handleCart = () => {
    closeMenus();
    navigate("/cart");
  };

  const handleLogout = () => {
    logout();
    closeMenus();
    navigate("/");
  };

  const handleOpenPreferences = () => {
    closeMenus();
    onOpenPreferences();
  };

  return (
    <nav
      ref={navRef}
      className={`navbar ${
        isHomePage || isMovieDetails ? "navbar-home" : "navbar-page"
      }`}
    >
      <div className="navbar-logo">
        <Link to="/">
          <img
            className="navbar-logo-full"
            src="/Logo2_WB.PNG"
            alt="CineLend"
          />
          <img
            className="navbar-logo-symbol"
            src="/Logo3_WB.png"
            alt="CineLend"
          />
        </Link>
      </div>

      <ul
        id="navbar-links"
        className={`navbar-links ${showMobileMenu ? "navbar-links-open" : ""}`}
      >
        <li>
          <Link to="/">Home</Link>
        </li>

        <li>
          <Link to="/discover">Discover</Link>
        </li>

        <li>
          <button
            type="button"
            className="navbar-preference"
            onClick={handleOpenPreferences}
          >
            Preference
          </button>
        </li>

        <li>
          <Link to="/about">About</Link>
        </li>
      </ul>

      <div className="navbar-actions">
        {/* Opens the links menu (phones only) */}
        <button
          type="button"
          className="icon-btn navbar-menu-btn"
          onClick={handleMobileMenuClick}
          aria-label={showMobileMenu ? "Close menu" : "Open menu"}
          aria-expanded={showMobileMenu}
          aria-controls="navbar-links"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {showMobileMenu ? (
              <>
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
        </button>

        <button
          className="icon-btn"
          onClick={() => setDarkMode(!darkMode)}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Icon name="moon-icon" /> : <Icon name="sun-icon" />}
        </button>

        {user && (
          <button
            type="button"
            className="icon-btn"
            onClick={handleCart}
            aria-label="Open cart"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </svg>
          </button>
        )}

        {user ? (
          <div className="profile-wrapper">
            <button
              className="profile-btn"
              onClick={handleProfileClick}
              aria-label="Open profile menu"
              aria-expanded={showProfileMenu}
            >
              <Icon name="user-icon" />
            </button>

            {showProfileMenu && (
              <div className="profile-menu">
                <button onClick={handleProfile}>Profile</button>

                <button onClick={handleCart}>Cart</button>

                <button onClick={handleLogout}>Logout</button>
              </div>
            )}
          </div>
        ) : (
          <button
            className="login-btn"
            onClick={() =>
              navigate("/login", {
                state: {
                  from: location.pathname + location.search + location.hash,
                },
              })
            }
          >
            Login
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
