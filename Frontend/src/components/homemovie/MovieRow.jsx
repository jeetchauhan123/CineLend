import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./MovieRow.css";
import MovieCard from "./MovieCard";
import Skeleton from "../Skeleton/Skeleton";

const SKELETON_CARD_COUNT = 6;

const skeletonCardStyle = {
  flex: "0 0 auto",
  width: "clamp(140px, 42vw, 240px)",
};

const emptyMessageStyle = {
  padding: "40px 8px",
  color: "var(--text-secondary)",
  fontSize: "0.95rem",
};

function MovieRow({
  title,
  movies,
  subtitle,
  viewAllTo = "/discover",
  loading = false,
}) {
  const rowRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const [showRightFade, setShowRightFade] = useState(true);

  const startX = useRef(0);
  const scrollLeftRef = useRef(0);

  // Keeps track of dragging immediately
  const isDraggingRef = useRef(false);

  // Detects whether the mouse moved enough to count as a drag
  const hasDraggedRef = useRef(false);

  const smoothScroll = (distance) => {
    const container = rowRef.current;

    if (!container) return;

    const start = container.scrollLeft;
    const target = start + distance;

    const duration = 1000;

    let startTime = null;

    const animate = (timestamp) => {
      if (!startTime) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;

      const progress = Math.min(elapsed / duration, 1);

      const ease =
        progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      container.scrollLeft = start + (target - start) * ease;

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  };

  const scrollLeft = () => {
    smoothScroll(-600);
  };

  const scrollRight = () => {
    smoothScroll(600);
  };

  const handleMouseDown = (e) => {
    const container = rowRef.current;

    if (!container) return;

    isDraggingRef.current = true;
    hasDraggedRef.current = false;

    setIsDragging(true);

    startX.current = e.pageX;
    scrollLeftRef.current = container.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;

    const container = rowRef.current;

    if (!container) return;

    const distance = e.pageX - startX.current;

    // Small movement is still treated as a click
    if (Math.abs(distance) > 5) {
      hasDraggedRef.current = true;
    }

    const walk = distance * 1.5;

    container.scrollLeft = scrollLeftRef.current - walk;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;

    setIsDragging(false);

    // Reset after the click event has finished
    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 0);
  };

  const handleClickCapture = (e) => {
    // Do not open a movie when the user dragged the row
    if (hasDraggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const updateFades = () => {
    const container = rowRef.current;

    if (!container) return;

    const maxScroll = container.scrollWidth - container.clientWidth;

    setShowLeftFade(container.scrollLeft > 5);

    setShowRightFade(container.scrollLeft < maxScroll - 5);
  };

  useEffect(() => {
    // Stops dragging even when the mouse is released
    // outside the movie row
    window.addEventListener("mouseup", stopDragging);

    return () => {
      window.removeEventListener("mouseup", stopDragging);
    };
  }, []);

  // Recalculate the scroll fades whenever the row content changes
  useEffect(() => {
    updateFades();
  }, [movies, loading]);

  const isEmpty = !loading && movies.length === 0;

  return (
    <section className="movie-row">
      <div className="movie-row-header">
        <div>
          <span className="section-tag">Collection</span>

          <h2>{title}</h2>

          <p>{subtitle}</p>
        </div>

        {viewAllTo && (
          <Link to={viewAllTo} className="view-all-btn">
            View All →
          </Link>
        )}
      </div>

      <div
        className={`movie-row-wrapper
          ${showLeftFade ? "show-left-fade" : ""}
          ${showRightFade ? "show-right-fade" : ""}
        `}
      >
        <button
          type="button"
          className="nav-btn left"
          onClick={scrollLeft}
          aria-label={`Scroll ${title} left`}
        >
          ❮
        </button>

        <div
          ref={rowRef}
          className={`movie-row-container ${isDragging ? "dragging" : ""}`}
          onScroll={updateFades}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          onClickCapture={handleClickCapture}
          onDragStart={(e) => e.preventDefault()}
        >
          {loading &&
            Array.from({ length: SKELETON_CARD_COUNT }).map((_, index) => (
              <div key={`skeleton-${index}`} style={skeletonCardStyle}>
                <Skeleton width="100%" height="300px" borderRadius="12px" />

                <div style={{ marginTop: "12px" }}>
                  <Skeleton width="75%" height="16px" borderRadius="6px" />
                </div>

                <div style={{ marginTop: "8px" }}>
                  <Skeleton width="40%" height="12px" borderRadius="6px" />
                </div>
              </div>
            ))}

          {isEmpty && (
            <p style={emptyMessageStyle}>No movies to show right now.</p>
          )}

          {!loading &&
            movies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
        </div>

        <button
          type="button"
          className="nav-btn right"
          onClick={scrollRight}
          aria-label={`Scroll ${title} right`}
        >
          ❯
        </button>
      </div>
    </section>
  );
}

export default MovieRow;
