import { Link, useNavigate } from "react-router-dom";

import "./Footer.css";

// Support and Legal pages do not exist yet.
// These are shown as dimmed placeholders instead of dead "#" links.
const comingSoonStyle = {
  opacity: 0.55,
  cursor: "default",
};

function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="footer">

      <div className="footer-cta">
        <h2>Still looking for something?</h2>

        <p>
          Explore thousands of movies across every genre and discover your next favorite story.
        </p>

        <button type="button" onClick={() => navigate("/discover")}>
          Browse Movies
        </button>
      </div>

      <div className="footer-divider" />

      <div className="footer-content">

        <div className="footer-brand">
          <img src="/Logo2_WB.PNG" alt="Logo CineLend" />

          <p>
            Discover, rent and enjoy great movies from every genre.
          </p>
        </div>

        <div className="footer-column">
          <h3>Browse</h3>

          <Link to="/discover">Movies</Link>
          <Link to="/discover">Genres</Link>
          <Link to="/discover?sort=recent">Trending</Link>
          <Link to="/discover?sort=rating">Top Rated</Link>
          <Link to="/discover?sort=recent">New Releases</Link>
        </div>

        <div className="footer-column">
          <h3>Support</h3>

          <a title="Coming soon" aria-disabled="true" style={comingSoonStyle}>Help Center</a>
          <a title="Coming soon" aria-disabled="true" style={comingSoonStyle}>FAQs</a>
          <a title="Coming soon" aria-disabled="true" style={comingSoonStyle}>Contact Us</a>
          <a title="Coming soon" aria-disabled="true" style={comingSoonStyle}>Report Issue</a>
        </div>

        <div className="footer-column">
          <h3>Legal</h3>

          <a title="Coming soon" aria-disabled="true" style={comingSoonStyle}>Terms</a>
          <a title="Coming soon" aria-disabled="true" style={comingSoonStyle}>Privacy</a>
          <a title="Coming soon" aria-disabled="true" style={comingSoonStyle}>Cookies</a>
        </div>

      </div>

      <div className="footer-bottom">
        © 2026 CineLend. All rights reserved.
      </div>

    </footer>
  );
}

export default Footer;
