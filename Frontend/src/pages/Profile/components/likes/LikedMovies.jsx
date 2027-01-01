import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import { useAuth } from "../../../../context/AuthContext";

import "./LikedMovies.css";

function LikedMovies({ onBack }) {
  const { token } = useAuth();

  const [likes, setLikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    // Ignore the response if the section was left before it arrived
    let isCurrent = true;

    const fetchLikes = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/likes`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!isCurrent) return;

        setLikes(response.data.likes || []);
      } catch (error) {
        if (!isCurrent) return;

        console.error("Error loading liked movies:", error);

        setError("Unable to load your liked movies.");
        setLikes([]);
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    fetchLikes();

    return () => {
      isCurrent = false;
    };
  }, [token]);

  const removeLike = async (movieId) => {
    try {
      setRemovingId(movieId);
      setError("");

      await axios.delete(`${import.meta.env.VITE_API_URL}/likes/${movieId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setLikes((current) =>
        current.filter((like) => String(like.movieId) !== String(movieId)),
      );
    } catch (error) {
      console.error("Error removing like:", error);

      setError(
        error.response?.data?.message || "Couldn't remove that like. Try again.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <section className="liked-movies">
      <button type="button" className="liked-back-btn" onClick={onBack}>
        <span>←</span>
        Back to Overview
      </button>

      <div className="liked-header">
        <span>YOUR FAVORITES</span>

        <div className="liked-title-row">
          <h2>Liked Movies</h2>

          {!loading && <span className="liked-count">{likes.length}</span>}
        </div>

        <p>Movies you've liked, newest first.</p>
      </div>

      {error && (
        <div className="liked-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="liked-status">Loading your liked movies...</div>
      ) : likes.length === 0 ? (
        <div className="liked-status">
          <strong>No liked movies yet</strong>

          <p>Tap the heart on a movie page to save it here.</p>

          <Link to="/discover" className="liked-explore-link">
            Explore movies →
          </Link>
        </div>
      ) : (
        <div className="liked-grid">
          {likes.map((like) => {
            const movie = like.movie;

            const year = movie?.released
              ? new Date(movie.released).getFullYear()
              : movie?.year;

            const metaParts = [
              year,
              movie?.runtime ? `${movie.runtime} min` : null,
              movie?.imdb?.rating ? `★ ${movie.imdb.rating}` : null,
            ].filter(Boolean);

            return (
              <article className="liked-card" key={like._id}>
                {movie ? (
                  <Link
                    to={`/movie/${movie._id}`}
                    className="liked-poster"
                    aria-label={`View ${movie.title}`}
                  >
                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = "/movie-placeholder.gif";
                        }}
                      />
                    ) : (
                      <div className="liked-no-poster">No Poster</div>
                    )}
                  </Link>
                ) : (
                  <div className="liked-poster">
                    <div className="liked-no-poster">Unavailable</div>
                  </div>
                )}

                <div className="liked-info">
                  {movie ? (
                    <Link to={`/movie/${movie._id}`} className="liked-movie-title">
                      {movie.title}
                    </Link>
                  ) : (
                    <span className="liked-movie-title">
                      Movie unavailable
                    </span>
                  )}

                  {metaParts.length > 0 && (
                    <span className="liked-meta">{metaParts.join(" • ")}</span>
                  )}

                  <button
                    type="button"
                    className="liked-remove"
                    onClick={() => removeLike(like.movieId)}
                    disabled={removingId === like.movieId}
                  >
                    {removingId === like.movieId ? "Removing..." : "Remove like"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default LikedMovies;
