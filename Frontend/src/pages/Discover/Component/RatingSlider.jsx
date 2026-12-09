import { Range, getTrackBackground } from "react-range";
import { RATING_CONFIG } from "../../../constants/discover";
import "./RatingSlider.css";

function RatingSlider({ filterState, setFilterState }) {
  const values = [
    Number(filterState.minRating || RATING_CONFIG.min),
    Number(filterState.maxRating || RATING_CONFIG.max),
  ];

  const handleChange = ([min, max]) => {
    if (max - min < RATING_CONFIG.minDistance) {
      return;
    }

    // Only store a bound when it has really moved away from the edge of
    // the scale. A bound left at its edge means "no limit", so it must stay
    // empty. Otherwise movies without an IMDb rating are filtered out.
    // Values are rounded to one decimal to avoid long floating-point numbers.
    setFilterState((prev) => ({
      ...prev,
      minRating: min <= RATING_CONFIG.min ? "" : Number(min.toFixed(1)),
      maxRating: max >= RATING_CONFIG.max ? "" : Number(max.toFixed(1)),
    }));
  };

  return (
    <section className="filter-slider">
      <h3>IMDb Rating</h3>

      <div className="rating-header">
        <span>{values[0].toFixed(1)}</span>

        <span className="rating-divider">—</span>

        <span>{values[1].toFixed(1)}</span>
      </div>

      <Range
        values={values}
        min={RATING_CONFIG.min}
        max={RATING_CONFIG.max}
        step={RATING_CONFIG.step}
        allowOverlap={false}
        onChange={handleChange}
        renderTrack={({ props, children }) => (
          <div
            {...props}
            className="rating-track"
            style={{
              ...props.style,
              background: getTrackBackground({
                values,
                min: RATING_CONFIG.min,
                max: RATING_CONFIG.max,
                colors: [
                  "var(--button-bg)",
                  "var(--accent)",
                  "var(--button-bg)",
                ],
              }),
            }}
          >
            {children}
          </div>
        )}
        renderThumb={({ props }) => (
          <div {...props} className="rating-thumb">
            <div className="rating-thumb-inner" />
          </div>
        )}
      />
    </section>
  );
}

export default RatingSlider;
