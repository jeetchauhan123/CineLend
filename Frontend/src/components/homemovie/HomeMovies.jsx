import { useEffect, useState } from "react";
import axios from "axios";
import MovieRow from "./MovieRow";

const API_URL = import.meta.env.VITE_API_URL;

const shuffleMovies = (movies) => {
  return [...movies].sort(() => Math.random() - 0.5);
};

const getPreferences = () => {
  try {
    const storedPreferences = localStorage.getItem("pref");

    if (!storedPreferences) {
      return {
        age: "",
        genres: [],
      };
    }

    const preferences = JSON.parse(storedPreferences);

    return {
      age: preferences.age || "",
      genres: Array.isArray(preferences.genres) ? preferences.genres : [],
    };
  } catch {
    return {
      age: "",
      genres: [],
    };
  }
};

// Read the movies from one settled request. A failed request gives an empty row.
const getMoviesFromResult = (result) => {
  if (result.status !== "fulfilled") {
    console.error("Error loading a home movie row:", result.reason);

    return [];
  }

  return result.value.data.movies || [];
};

function HomeMovies() {
  const [topStreaming, setTopStreaming] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [recommendedMovies, setRecommendedMovies] = useState([]);
  const [trySomethingNew, setTrySomethingNew] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ignore the result if the page was left before the requests finished
    let isCurrent = true;

    const fetchHomeMovies = async () => {
      const preferences = getPreferences();
      const selectedGenres = preferences.genres;

      const recommendationParams = new URLSearchParams({
        sort: "random",
        limit: "20",
        hasPoster: "true",
      });

      if (selectedGenres.length > 0) {
        recommendationParams.set("genres", selectedGenres.join(","));

        recommendationParams.set("genreMatch", "any");
      }

      // allSettled: one failed request must not blank the other rows
      const results = await Promise.allSettled([
        axios.get(`${API_URL}/movies?sort=updated&limit=10&hasPoster=true`),

        axios.get(`${API_URL}/movies?sort=recent&limit=10&hasPoster=true`),

        axios.get(`${API_URL}/movies?sort=rating&limit=10&hasPoster=true`),

        axios.get(`${API_URL}/movies?${recommendationParams.toString()}`),

        axios.get(`${API_URL}/movies?sort=random&limit=20&hasPoster=true`),
      ]);

      if (!isCurrent) return;

      const [
        topStreamingMovies,
        trendingList,
        topRatedList,
        recommendedList,
        trySomethingNewList,
      ] = results.map(getMoviesFromResult);

      const recommended = shuffleMovies(recommendedList).slice(0, 10);

      const recommendedIds = new Set(recommended.map((movie) => movie._id));

      const differentMovies = shuffleMovies(
        trySomethingNewList.filter((movie) => !recommendedIds.has(movie._id)),
      ).slice(0, 10);

      setTopStreaming(topStreamingMovies);
      setTrendingMovies(trendingList);
      setTopRated(topRatedList);
      setRecommendedMovies(recommended);
      setTrySomethingNew(differentMovies);
      setLoading(false);
    };

    fetchHomeMovies();

    return () => {
      isCurrent = false;
    };
  }, []);

  const preferences = getPreferences();
  const hasPreferences = preferences.genres.length > 0;

  return (
    <>
      <MovieRow
        title="Top Streaming"
        subtitle="Recently updated in our catalog"
        movies={topStreaming}
        loading={loading}
        viewAllTo="/discover?sort=updated"
      />

      <MovieRow
        title="Trending Now"
        subtitle="What everyone's talking about"
        movies={trendingMovies}
        loading={loading}
        viewAllTo="/discover?sort=recent"
      />

      <MovieRow
        title="Top Rated"
        subtitle="Critically acclaimed favorites"
        movies={topRated}
        loading={loading}
        viewAllTo="/discover?sort=rating"
      />

      <MovieRow
        title="Recommended For You"
        subtitle={
          hasPreferences
            ? "Picked from your favorite genres"
            : "Random picks to discover"
        }
        movies={recommendedMovies}
        loading={loading}
        viewAllTo={
          hasPreferences
            ? `/discover?genres=${encodeURIComponent(
                preferences.genres.join(","),
              )}&genreMatch=any&sort=random`
            : "/discover?sort=random"
        }
      />

      <MovieRow
        title="Try Something New"
        subtitle="Step outside your comfort zone"
        movies={trySomethingNew}
        loading={loading}
        viewAllTo="/discover?sort=random"
      />
    </>
  );
}

export default HomeMovies;
