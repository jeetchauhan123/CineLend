import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import "./About.css";

/* ---------------------------------------------------------
   Content
   (kept in plain arrays so the page markup stays readable
   and the facts are easy to update when the app changes)
--------------------------------------------------------- */

const heroFacts = [
  "Rent for 1 to 730 days",
  "Price set by release year",
  "Demo payments, no real charge",
];

const steps = [
  {
    title: "Find a film",
    text: "Search and filter by genre, language, country, rating, year, runtime, cast, director or writer.",
  },
  {
    title: "Add it to your cart",
    text: "Save the films you want. A film you already rent can't be added a second time.",
  },
  {
    title: "Choose how long",
    text: "Pick a ready-made package, from one day to one year, or type in any number of days up to 730.",
  },
  {
    title: "Check out",
    text: "Review the order and pay with the demo payment. Nothing is charged.",
  },
  {
    title: "Track it and return it",
    text: "Your rentals show their expiry date in your profile, and you can return a film early at any time.",
  },
];

const features = [
  {
    title: "Detailed discovery",
    text: "Combine filters, sort the results, and share the exact search through its link. On phones the filters open in a side drawer.",
  },
  {
    title: "Picks that follow your taste",
    text: "Tell CineLend your favourite genres once and the Recommended row on the home page is built from them.",
  },
  {
    title: "Honest pricing",
    text: "The server works out every price from the film's release year and the rental length, so the price you see is the price you pay.",
  },
  {
    title: "Cart and checkout",
    text: "Rent one film or the whole cart at once. Checkout and payment are a separate, focused flow.",
  },
  {
    title: "Rentals you can manage",
    text: "See what is active, expired or returned, and hand a film back early.",
  },
  {
    title: "Collections",
    text: "Make your own lists, rename them, add films from any movie page and remove them again.",
  },
  {
    title: "Likes",
    text: "Like a film and find it again under Liked Movies in your profile.",
  },
  {
    title: "Comments and ratings",
    text: "Share a comment with a star rating. You can edit or delete your own comments whenever you like.",
  },
  {
    title: "Your account",
    text: "Change your name, email, photo and password, or delete the account and everything saved with it.",
  },
  {
    title: "Light and dark themes",
    text: "Your choice is remembered, and the page loads in the right theme without a flash.",
  },
];

const tiers = [
  { label: "Classic", range: "1925 and earlier", price: "₹1.00" },
  { label: "Vintage", range: "1926 to 1955", price: "₹1.50" },
  { label: "Modern", range: "1956 to 1985", price: "₹2.00" },
  { label: "Recent", range: "1986 and later", price: "₹3.00" },
];

const packages = [
  { label: "1 day", days: 1, charged: 1 },
  { label: "1 week", days: 7, charged: 6 },
  { label: "1 month", days: 30, charged: 23 },
  { label: "3 months", days: 90, charged: 75 },
  { label: "6 months", days: 180, charged: 150 },
  { label: "1 year", days: 365, charged: 300 },
];

const stack = [
  {
    label: "Front end",
    value: "React 19, Vite 8, React Router 7, Axios and Swiper",
  },
  {
    label: "Back end",
    value: "Node.js with Express 5 and JSON Web Token sign-in",
  },
  {
    label: "Data",
    value:
      "MongoDB through Mongoose, split into two databases: the movie catalogue and CineLend's own data (users, carts, rentals, likes, comments and collections)",
  },
  {
    label: "Styling",
    value: "Hand-written CSS with a light and a dark theme",
  },
  {
    label: "Hosting",
    value:
      "The site is on Vercel. The API runs on a free service, so the first request after a quiet spell can take a little while",
  },
];

const roadmap = [
  {
    title: "Real payments",
    text: "Replace the demo payment with a payment provider.",
  },
  {
    title: "Watching films",
    text: "A player and trailer preview, so a rental leads to something to watch.",
  },
  {
    title: "Password reset and social sign-in",
    text: "The buttons are in place but switched off until these are built.",
  },
  {
    title: "Sharing",
    text: "Share collections and see what others are renting.",
  },
  {
    title: "Mobile app",
    text: "A native app for iOS and Android.",
  },
];

/* ---------------------------------------------------------
   Page
--------------------------------------------------------- */

const About = () => {
  const { user } = useAuth();

  return (
    <main className="about-page">
      <div className="about-container">
        {/* ---------- HERO ---------- */}
        <header className="about-hero">
          <h1>Rent the film you want, for as long as you want it.</h1>

          <p className="about-hero-lead">
            CineLend is a movie rental site built as a full-stack project.
            Browse a large catalogue, keep films in collections of your own,
            and rent them for a single day or for up to two years.
          </p>

          <div className="about-actions">
            <Link to="/discover" className="about-button">
              Browse films
            </Link>

            {user ? (
              <Link
                to="/profile"
                className="about-button about-button--ghost"
              >
                Open your profile
              </Link>
            ) : (
              <Link
                to="/register"
                className="about-button about-button--ghost"
              >
                Create an account
              </Link>
            )}
          </div>

          <ul className="about-facts">
            {heroFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </header>

        {/* ---------- WHAT IT IS ---------- */}
        <section className="about-section" aria-labelledby="about-what">
          <div className="about-section-head">
            <h2 id="about-what">What CineLend is</h2>
          </div>

          <div className="about-section-body">
            <p>
              Most rental sites make you guess what a film will cost. CineLend
              sets the price from the year a film was released and the length
              of the rental, then shows it to you before you add anything to
              your cart.
            </p>

            <p>
              It is a portfolio project, so payments are a demo and no money
              ever moves. Everything else works the way it would on a real
              site: accounts, carts, rentals that expire, returns, collections,
              likes and comments.
            </p>
          </div>
        </section>

        {/* ---------- HOW A RENTAL WORKS ---------- */}
        <section className="about-section" aria-labelledby="about-how">
          <div className="about-section-head">
            <h2 id="about-how">How a rental works</h2>
          </div>

          <div className="about-section-body">
            <ol className="about-steps">
              {steps.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- WHAT YOU CAN DO ---------- */}
        <section className="about-section" aria-labelledby="about-features">
          <div className="about-section-head">
            <h2 id="about-features">What you can do</h2>
          </div>

          <div className="about-section-body">
            <dl className="about-features">
              {features.map((feature) => (
                <div key={feature.title}>
                  <dt>{feature.title}</dt>
                  <dd>{feature.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- PRICING ---------- */}
        <section className="about-section" aria-labelledby="about-pricing">
          <div className="about-section-head">
            <h2 id="about-pricing">How prices work</h2>
          </div>

          <div className="about-section-body">
            <p>
              A film's age sets its price per day. The longer you rent, the
              fewer days you pay for.
            </p>

            <div className="about-pricing">
              <table className="about-table">
                <caption>Price per day, by release year</caption>

                <thead>
                  <tr>
                    <th scope="col">Tier</th>
                    <th scope="col">Released</th>
                    <th scope="col" className="about-table-number">
                      Per day
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {tiers.map((tier) => (
                    <tr key={tier.label}>
                      <th scope="row">{tier.label}</th>
                      <td>{tier.range}</td>
                      <td className="about-table-number">{tier.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <table className="about-table">
                <caption>Days you pay for, by rental length</caption>

                <thead>
                  <tr>
                    <th scope="col">Rental</th>
                    <th scope="col" className="about-table-number">
                      Days
                    </th>
                    <th scope="col" className="about-table-number">
                      You pay for
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {packages.map((item) => (
                    <tr key={item.label}>
                      <th scope="row">{item.label}</th>
                      <td className="about-table-number">{item.days}</td>
                      <td className="about-table-number">{item.charged}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="about-note">
              A custom rental of any length from 1 to 730 days is charged at
              the daily price for every day.
            </p>

            <div
              className="about-slip"
              role="group"
              aria-label="A worked price example"
            >
              <p className="about-slip-title">A worked example</p>

              <dl>
                <div>
                  <dt>Film</dt>
                  <dd>Released in 1994</dd>
                </div>

                <div>
                  <dt>Price per day</dt>
                  <dd>₹3.00 (Recent)</dd>
                </div>

                <div>
                  <dt>Rental</dt>
                  <dd>1 week</dd>
                </div>

                <div>
                  <dt>Days charged</dt>
                  <dd>6</dd>
                </div>
              </dl>

              <p className="about-slip-total">
                <span>You pay</span>
                <strong>₹18</strong>
              </p>
            </div>
          </div>
        </section>

        {/* ---------- BUILT WITH ---------- */}
        <section className="about-section" aria-labelledby="about-stack">
          <div className="about-section-head">
            <h2 id="about-stack">What it is built with</h2>
          </div>

          <div className="about-section-body">
            <dl className="about-stack">
              {stack.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- WHAT'S NEXT ---------- */}
        <section className="about-section" aria-labelledby="about-next">
          <div className="about-section-head">
            <h2 id="about-next">What comes next</h2>
          </div>

          <div className="about-section-body">
            <ul className="about-roadmap">
              {roadmap.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- CLOSING ---------- */}
        <section className="about-closing" aria-labelledby="about-closing">
          <h2 id="about-closing">Ready to pick something?</h2>

          <div className="about-actions">
            <Link to="/discover" className="about-button">
              Browse films
            </Link>

            {!user && (
              <Link
                to="/register"
                className="about-button about-button--ghost"
              >
                Create an account
              </Link>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default About;
