import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Skeleton from "../Skeleton/Skeleton";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

import "./HeroSlider.css";

const errorStyles = {
  section: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
    padding: "24px",
    textAlign: "center",
    color: "#ffffff",
    background: "#090707",
  },
  text: {
    margin: 0,
    fontSize: "1rem",
  },
  button: {
    padding: "10px 22px",
    border: "none",
    borderRadius: "999px",
    background: "#e50914",
    color: "#ffffff",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};

function HeroSlider() {
  const [movies, setMovies] = useState([]);
  const [posterUrls, setPosterUrls] = useState({});
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Ignore the response if the component was left before it arrived
    let isCurrent = true;

    const getMovies = async () => {
      try {
        setStatus("loading");

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/movies/recent`,
        );

        if (!isCurrent) return;

        setMovies(res.data);
        setStatus("ready");
      } catch (error) {
        if (!isCurrent) return;

        console.error("Error loading movies:", error);

        setStatus("error");
      }
    };

    getMovies();

    return () => {
      isCurrent = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    movies.forEach((movie) => {
      const imageUrl = movie.poster;

      if (!imageUrl) {
        setPosterUrls((previous) => ({
          ...previous,
          [movie._id]: "/movie-placeholder.gif",
        }));

        return;
      }

      const image = new Image();

      image.onload = () => {
        setPosterUrls((previous) => ({
          ...previous,
          [movie._id]: imageUrl,
        }));
      };

      image.onerror = () => {
        setPosterUrls((previous) => ({
          ...previous,
          [movie._id]: "/movie-placeholder.gif",
        }));
      };

      image.src = imageUrl;
    });
  }, [movies]);

  if (status === "loading") {
    return (
      <section className="hero-slider">
        <Skeleton width="100%" height="100%" borderRadius="0" />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="hero-slider" style={errorStyles.section}>
        <p style={errorStyles.text}>
          We couldn't load the latest movies right now.
        </p>

        <button
          type="button"
          style={errorStyles.button}
          onClick={() => setReloadKey((previous) => previous + 1)}
        >
          Try again
        </button>
      </section>
    );
  }

  // Loaded successfully but there is nothing to show
  if (movies.length === 0) {
    return null;
  }

  return (
    <section className="hero-slider">
      <Swiper
        className="movie-swiper"
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        effect="fade"
        fadeEffect={{
          crossFade: true,
        }}
        loop={movies.length > 1}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          el: ".custom-pagination",
        }}
        navigation={{
          nextEl: ".custom-next",
          prevEl: ".custom-prev",
        }}
        speed={1200}
      >
        {movies.map((movie) => (
          <SwiperSlide key={movie._id}>
            <div className="slide">
              <div
                className="slide-bg"
                style={{
                  backgroundImage: `
                    linear-gradient(
                      rgba(0, 0, 0, 0.45),
                      rgba(0, 0, 0, 0.8)
                    ),
                    url(${posterUrls[movie._id] || "/movie-placeholder.gif"})
                  `,
                }}
              />

              <div className="slide-content">
                {/* left side */}
                <div className="slider-movie-info">
                  <h1>{movie.title}</h1>

                  <p>{movie.plot}</p>

                  <div className="button-group">
                    <Link to={`/movie/${movie._id}`} className="play-btn">
                      ▶ View Movie
                    </Link>

                    {/* <Link to={`/movie/${movie._id}`} className="info-btn">
                      ⓘ More Info
                    </Link> */}
                  </div>
                </div>

                {/* right side */}
                <div className="slider-movie-poster">
                  <img
                    src={posterUrls[movie._id] || "/movie-placeholder.gif"}
                    alt={movie.title}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = "/movie-placeholder.gif";
                    }}
                  />
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Navigation */}
      <div className="custom-prev">❮</div>
      <div className="custom-next">❯</div>

      {/* Pagination */}
      <div className="custom-pagination"></div>
    </section>
  );
}

export default HeroSlider;
