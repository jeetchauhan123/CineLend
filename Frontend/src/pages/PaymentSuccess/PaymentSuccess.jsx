import { Link, useLocation } from "react-router-dom";
import "./PaymentSuccess.css";

const PaymentSuccess = () => {
  const location = useLocation();
  const rental = location.state?.rental;

  if (!rental) {
    return (
      <main className="payment-success-page">
        <section className="payment-success-card payment-success-card--compact">
          <div className="payment-success-icon">?</div>

          <h1>Rental information unavailable</h1>

          <p className="payment-success-message">
            We couldn't find the details for this rental.
          </p>

          <div className="payment-success-actions">
            <Link to="/profile" className="payment-success-button">
              Go to Profile
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const activeItems = rental.items || [];
  const movieCount = activeItems.length;

  return (
    <main className="payment-success-page">
      <section className="payment-success-card">
        {/* Confirmation */}
        <header className="payment-success-header">
          <div className="payment-success-icon">✓</div>

          <span className="payment-success-eyebrow">RENTAL CONFIRMED</span>

          <h1>Payment successful</h1>

          <p className="payment-success-message">
            Your movie{movieCount !== 1 ? "s" : ""}{" "}
            {movieCount !== 1 ? "are" : "is"} now available in your rentals.
          </p>
        </header>

        {/* Order summary: movies (scrollable) + payment details */}
        <div className="payment-success-receipt">
          <div className="payment-success-receipt-head">
            <h2>Order summary</h2>

            <span>
              {movieCount} movie{movieCount !== 1 ? "s" : ""}
            </span>
          </div>

          <ul
            className="payment-success-movies"
            tabIndex={0}
            aria-label="Rented movies"
          >
            {activeItems.map((item) => (
              <li className="payment-success-movie" key={item._id}>
                <div>
                  <strong>{item.title}</strong>

                  <span>
                    {item.durationDays}{" "}
                    {item.durationDays === 1 ? "day" : "days"}
                  </span>
                </div>

                <strong>₹{item.price}</strong>
              </li>
            ))}
          </ul>

          <div className="payment-success-meta">
            <span>Payment method</span>
            <strong>Demo</strong>
          </div>

          <div className="payment-success-total">
            <span>Total paid</span>
            <strong>₹{rental.totalPrice}</strong>
          </div>
        </div>

        {/* Actions */}
        <div className="payment-success-actions">
          <Link
            to="/profile"
            state={{ section: "rented" }}
            className="payment-success-button"
          >
            View My Rentals
          </Link>

          <Link to="/discover" className="payment-success-secondary">
            Continue Exploring
          </Link>
        </div>
      </section>
    </main>
  );
};

export default PaymentSuccess;
