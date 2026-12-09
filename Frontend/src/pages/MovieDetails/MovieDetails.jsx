import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import MovieHero from "./components/hero/MovieHero";
import MovieOverview from "./components/overview/MovieOverview";
import MovieAbout from "./components/about/MovieAbout";
import MovieCastCrew from "./components/cast/MovieCastCrew";
import MovieAwardsFacts from "./components/awards/MovieAwardsFacts";
import MovieComments from "./components/comments/MovieComments";
import RelatedMovies from "./components/related/RelatedMovies";

import "./MovieDetails.css";

const messageStyles = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "70vh",
    padding: "140px 24px 100px",
    textAlign: "center",
    color: "var(--text-primary)",
  },
  title: {
    margin: "0 0 10px",
    fontSize: "1.8rem",
  },
  text: {
    margin: "0 0 24px",
    maxWidth: "420px",
    color: "var(--text-secondary)",
    lineHeight: 1.6,
  },
  button: {
    display: "inline-block",
    padding: "12px 24px",
    border: "none",
    borderRadius: "999px",
    background: "#e50914",
    color: "#ffffff",
    fontSize: "0.9rem",
    fontWeight: 600,
    textDecoration: "none",
    cursor: "pointer",
  },
};

const MovieDetails = () => {
  const { id } = useParams();

  const [movieData, setMovieData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState(null); // "notFound" | "failed" | null
  const [reloadKey, setReloadKey] = useState(0);

  const [commentsCount, setCommentsCount] = useState(0);

  useEffect(() => {
    // Ignore the response if the user already moved to another movie
    let isCurrent = true;

    const getDetail = async () => {
      setLoading(true);
      setErrorType(null);

      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/movies/${id}`,
        );

        if (!isCurrent) return;

        setMovieData(res.data);
      } catch (error) {
        if (!isCurrent) return;

        console.log("Error loading movie:", error);

        const status = error.response?.status;

        setMovieData(null);
        setErrorType(status === 404 || status === 400 ? "notFound" : "failed");
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    getDetail();

    return () => {
      isCurrent = false;
    };
  }, [id, reloadKey]);

  // Movie does not exist (or the id is invalid)
  if (!loading && errorType === "notFound") {
    return (
      <div className="movie-page">
        <div style={messageStyles.wrapper}>
          <h1 style={messageStyles.title}>Movie not found</h1>

          <p style={messageStyles.text}>
            We couldn't find the movie you were looking for. It may have been
            removed, or the link may be incorrect.
          </p>

          <Link to="/discover" style={messageStyles.button}>
            Browse Movies
          </Link>
        </div>
      </div>
    );
  }

  // Network / server problem
  if (!loading && errorType === "failed") {
    return (
      <div className="movie-page">
        <div style={messageStyles.wrapper}>
          <h1 style={messageStyles.title}>Couldn't load this movie</h1>

          <p style={messageStyles.text}>
            Something went wrong while loading this movie. Please check your
            connection and try again.
          </p>

          <button
            type="button"
            style={messageStyles.button}
            onClick={() => setReloadKey((previous) => previous + 1)}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="movie-page">
      <MovieHero
        movie={movieData}
        loading={loading}
        movieId={id}
        commentsCount={commentsCount}
      />

      <MovieOverview movie={movieData} loading={loading} />

      <MovieAbout movie={movieData} loading={loading} />

      <MovieCastCrew movie={movieData} loading={loading} />

      <MovieAwardsFacts movie={movieData} loading={loading} />

      <MovieComments movieId={id} onCommentsCountChange={setCommentsCount} />

      <RelatedMovies movieId={id} />
    </div>
  );
};

export default MovieDetails;
