import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

import "./Register.css";
import "../Auth.css";

// Social sign-in is not implemented yet: show these buttons as disabled
const comingSoonStyle = {
  opacity: 0.5,
  cursor: "not-allowed",
};

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const from = location.state?.from || "/";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Remove error while user is correcting the form
    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const { name, email, password, confirmPassword } = formData;

    // Frontend validation
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      await axios.post(`${import.meta.env.VITE_API_URL}/users`, {
        name,
        email,
        password,
      });

      // Registration successful
      navigate("/login", {
        replace: true,
        state: { from },
      });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Something went wrong. Please try again.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page register-page">
      <img src="/login_bg.jpg" alt="Cinema background" className="auth-bg" />

      <div className="auth-overlay"></div>

      <div className="auth-container">
        <div className="auth-card register-card">
          {/* Brand */}
          <div className="auth-brand">
            <Link to="/">
              <img src="/Logo2_WB.PNG" alt="CineLend" />
            </Link>
          </div>

          {/* Header */}
          <div className="auth-header">
            <h1>Create account</h1>
            <p>Start your cinematic journey with CineLend.</p>
          </div>

          {/* Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Name */}
            <div className="auth-field">
              <label htmlFor="register-name">Name</label>

              <input
                type="text"
                id="register-name"
                name="name"
                placeholder="Your name"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            {/* Email */}
            <div className="auth-field">
              <label htmlFor="register-email">Email</label>

              <input
                type="email"
                id="register-email"
                name="email"
                placeholder="Your email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="register-fields">
              {/* Password */}
              <div className="auth-field">
                <label htmlFor="register-password">Password</label>

                <div className="auth-password">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="register-password"
                    name="password"
                    placeholder="Create password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "◉" : "○"}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div className="auth-field">
                <label htmlFor="register-confirm-password">
                  Confirm password
                </label>

                <div className="auth-password">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="register-confirm-password"
                    name="confirmPassword"
                    placeholder="Confirm password"
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? "◉" : "○"}
                  </button>
                </div>
              </div>
            </div>

            {/* Error */}
            {error && <p className="auth-error">{error}</p>}

            {/* Submit */}
            <button type="submit" className="auth-submit" disabled={isLoading}>
              {isLoading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          {/* Divider */}
          <div className="auth-divider">
            <span>or continue with</span>
          </div>

          {/* Social (not available yet) */}
          <div className="auth-socials">
            <button
              type="button"
              aria-label="Continue with Google (coming soon)"
              title="Coming soon"
              disabled
              style={comingSoonStyle}
            >
              <svg aria-hidden="true">
                <use href="/icons.svg#google-icon" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Continue with Facebook (coming soon)"
              title="Coming soon"
              disabled
              style={comingSoonStyle}
            >
              <svg aria-hidden="true">
                <use href="/icons.svg#facebook-icon" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Continue with GitHub (coming soon)"
              title="Coming soon"
              disabled
              style={comingSoonStyle}
            >
              <svg aria-hidden="true">
                <use href="/icons.svg#github-icon" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Continue with Microsoft (coming soon)"
              title="Coming soon"
              disabled
              style={comingSoonStyle}
            >
              <svg aria-hidden="true">
                <use href="/icons.svg#microsoft-icon" />
              </svg>
            </button>
          </div>

          {/* Login */}
          <p className="auth-switch">
            Already have an account?
            <Link to="/login" state={{ from }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
