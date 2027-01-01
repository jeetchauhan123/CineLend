const mongoose = require("mongoose");
const Movie = require("../models/Movie");
const {
  getPricingTier,
  RENTAL_PACKAGES,
  calculateRentalPrice,
} = require("../utils/pricing");

// Genres and filter options almost never change, so they are cached in memory.
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const genresCache = { data: null, expiresAt: 0 };
const filtersCache = { data: null, expiresAt: 0 };

// Longest list of names returned by the people search
const PEOPLE_RESULT_LIMIT = 50;

// A year filter is only valid when it is exactly four digits (e.g. 1999).
// Partial input such as "19" is ignored instead of crashing the query.
const parseYear = (value) => {
  const text = String(value ?? "").trim();

  return /^\d{4}$/.test(text) ? Number(text) : null;
};

// Numeric filters (rating, runtime) are only applied when they are real numbers.
const parseNumber = (value) => {
  const text = String(value ?? "").trim();

  if (text === "") {
    return null;
  }

  const number = Number(text);

  return Number.isFinite(number) ? number : null;
};

// Api to get movie by id
const getMovieById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid movie ID",
      });
    }

    const movie = await Movie.findById(id);

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found",
      });
    }

    res.status(200).json(movie);
  } catch (error) {
    console.error("Error fetching movie:", error.message);

    res.status(500).json({
      message: "Failed to fetch movie",
    });
  }
};

// Api to get genre
const getGenres = async (req, res) => {
  try {
    // Serve the cached list while it is still fresh
    if (genresCache.data && Date.now() < genresCache.expiresAt) {
      return res.status(200).json(genresCache.data);
    }

    const genres = await Movie.aggregate([
      {
        $unwind: "$genres",
      },
      {
        $group: {
          _id: "$genres",
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    const uniqueGenres = genres.map((genre) => genre._id);

    genresCache.data = uniqueGenres;
    genresCache.expiresAt = Date.now() + CACHE_TTL_MS;

    res.status(200).json(uniqueGenres);
  } catch (error) {
    console.error("Error fetching genres:", error.message);

    res.status(500).json({
      message: "Failed to fetch genres",
    });
  }
};

// API to get all discover page filters
const getFilters = async (req, res) => {
  try {
    // Serve the cached filters while they are still fresh
    if (filtersCache.data && Date.now() < filtersCache.expiresAt) {
      return res.status(200).json(filtersCache.data);
    }

    const [filters] = await Movie.aggregate([
      {
        $facet: {
          genres: [
            { $unwind: "$genres" },
            {
              $group: {
                _id: "$genres",
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],

          languages: [
            { $unwind: "$languages" },
            {
              $group: {
                _id: "$languages",
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],

          countries: [
            { $unwind: "$countries" },
            {
              $group: {
                _id: "$countries",
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],

          rated: [
            {
              $match: {
                rated: {
                  $exists: true,
                  $nin: ["", null],
                },
              },
            },
            {
              $group: {
                _id: "$rated",
              },
            },
            {
              $sort: {
                _id: 1,
              },
            },
          ],
        },
      },
    ]);

    const result = {
      genres: filters.genres.map((item) => item._id),

      languages: filters.languages.map((item) => item._id),

      countries: filters.countries.map((item) => item._id),

      rated: filters.rated.map((item) => item._id),
    };

    filtersCache.data = result;
    filtersCache.expiresAt = Date.now() + CACHE_TTL_MS;

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching filters:", error.message);

    res.status(500).json({
      message: "Failed to fetch filters",
    });
  }
};

// API to search cast, directors and writers
const getPeople = async (req, res) => {
  try {
    const { type, search = "" } = req.query;

    const allowedTypes = ["cast", "directors", "writers"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid people type",
      });
    }

    // Too-short or non-text searches return nothing instead of every name
    const searchText = typeof search === "string" ? search.trim() : "";

    if (searchText.length < 2) {
      return res.status(200).json([]);
    }

    const people = await Movie.aggregate([
      {
        $unwind: `$${type}`,
      },

      {
        $match: {
          [type]: {
            $regex: searchText,
            $options: "i",
          },
        },
      },

      {
        $group: {
          _id: `$${type}`,
        },
      },

      {
        $sort: {
          _id: 1,
        },
      },

      {
        $limit: PEOPLE_RESULT_LIMIT,
      },
    ]);

    res.status(200).json(people.map((person) => person._id));
  } catch (error) {
    console.error("Error fetching people:", error.message);

    res.status(500).json({
      message: "Failed to fetch people",
    });
  }
};

// movie slider 10 movies(top 10 recent movies)
const getRecentMovies = async (req, res) => {
  try {
    const movies = await Movie.find({
      poster: {
        $exists: true,
        $nin: [null, ""],
      },
    })
      .sort({ released: -1 })
      .limit(10);

    res.status(200).json(movies);
  } catch (error) {
    console.error("Error fetching recent movies:", error.message);

    res.status(500).json({
      message: "Failed to fetch recent movies",
    });
  }
};

// API to get movies with filters, sorting, and pagination
const getMovies = async (req, res) => {
  try {
    const {
      search,

      genres,
      genreMatch,

      languages,
      countries,
      rated,

      yearFrom,
      yearTo,

      minRating,
      maxRating,

      runtimeMin,
      runtimeMax,

      cast,
      director,
      writer,

      hasPoster,

      sort = "default",

      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    // Only return movies that have a valid poster
    if (hasPoster === "true") {
      query.poster = {
        $exists: true,
        $nin: [null, ""],
      };
    }

    // Search by movie title
    if (search) {
      query.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          fullplot: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // Filter by one or multiple genres
    if (genres) {
      const genreList = genres
        .split(",")
        .map((genre) => genre.trim())
        .filter(Boolean);

      if (genreList.length > 0) {
        query.genres = {
          [genreMatch === "any" ? "$in" : "$all"]: genreList,
        };
      }
    }

    // Filter by languages
    if (languages) {
      const languageList = languages
        .split(",")
        .map((language) => language.trim())
        .filter(Boolean);

      if (languageList.length > 0) {
        query.languages = {
          $all: languageList,
        };
      }
    }

    // Filter by countries
    if (countries) {
      const countryList = countries
        .split(",")
        .map((country) => country.trim())
        .filter(Boolean);

      if (countryList.length > 0) {
        query.countries = {
          $all: countryList,
        };
      }
    }

    // Filter by release year (only complete 4-digit years are applied)
    const fromYear = parseYear(yearFrom);
    const toYear = parseYear(yearTo);

    if (fromYear !== null || toYear !== null) {
      query.released = {};

      if (fromYear !== null) {
        query.released.$gte = new Date(`${fromYear}-01-01`);
      }

      if (toYear !== null) {
        query.released.$lte = new Date(`${toYear}-12-31`);
      }
    }

    // Filter by IMDb rating (only valid numbers are applied)
    const minRatingValue = parseNumber(minRating);
    const maxRatingValue = parseNumber(maxRating);

    if (minRatingValue !== null || maxRatingValue !== null) {
      query["imdb.rating"] = {};

      if (minRatingValue !== null) {
        query["imdb.rating"].$gte = minRatingValue;
      }

      if (maxRatingValue !== null) {
        query["imdb.rating"].$lte = maxRatingValue;
      }
    }

    // Filter by runtime (only valid numbers are applied)
    const runtimeMinValue = parseNumber(runtimeMin);
    const runtimeMaxValue = parseNumber(runtimeMax);

    if (runtimeMinValue !== null || runtimeMaxValue !== null) {
      query.runtime = {};

      if (runtimeMinValue !== null) {
        query.runtime.$gte = runtimeMinValue;
      }

      if (runtimeMaxValue !== null) {
        query.runtime.$lte = runtimeMaxValue;
      }
    }

    // Filter by actor
    if (cast) {
      query.cast = {
        $elemMatch: {
          $regex: cast,
          $options: "i",
        },
      };
    }

    // Filter by director
    if (director) {
      query.directors = {
        $elemMatch: {
          $regex: director,
          $options: "i",
        },
      };
    }

    // Filter by writer
    if (writer) {
      query.writers = {
        $elemMatch: {
          $regex: writer,
          $options: "i",
        },
      };
    }

    // Filter by movie certification
    // A movie has a single "rated" value, so it must match ANY selected rating
    if (rated) {
      const ratedList = rated
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (ratedList.length > 0) {
        query.rated = {
          $in: ratedList,
        };
      }
    }

    // Convert query values to numbers
    const currentPage = Math.max(Number(page) || 1, 1);

    const movieLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const skip = (currentPage - 1) * movieLimit;

    // Sorting options.
    // Many movies share the same release date, rating, title or runtime, so
    // every sort ends with _id as a tiebreaker. Without it the order of tied
    // movies can change between requests and pages may repeat or skip movies.
    const sortOptions = {
      default: {
        _id: -1,
      },

      recent: {
        released: -1,
        _id: -1,
      },

      oldest: {
        released: 1,
        _id: 1,
      },

      updated: {
        lastupdated: -1,
        _id: -1,
      },

      rating: {
        "imdb.rating": -1,
        _id: -1,
      },

      ratingAsc: {
        "imdb.rating": 1,
        _id: 1,
      },

      title: {
        title: 1,
        _id: 1,
      },

      titleDesc: {
        title: -1,
        _id: -1,
      },

      runtime: {
        runtime: -1,
        _id: -1,
      },
    };

    // Random movies.
    // Each request is a fresh random draw. The real total is still reported,
    // so the page shows the true number of matching movies and can paginate.
    if (sort === "random") {
      const [movies, total] = await Promise.all([
        Movie.aggregate([
          {
            $match: query,
          },
          {
            $sample: {
              size: movieLimit,
            },
          },
        ]),

        Movie.countDocuments(query),
      ]);

      return res.status(200).json({
        movies,
        pagination: {
          page: currentPage,
          limit: movieLimit,
          total,
          totalPages: Math.ceil(total / movieLimit),
        },
      });
    }

    // Get total number of matching movies
    const total = await Movie.countDocuments(query);

    // Get movies
    const movies = await Movie.find(query)
      .sort(sortOptions[sort] || sortOptions.default)
      .skip(skip)
      .limit(movieLimit);

    res.status(200).json({
      movies,

      pagination: {
        page: currentPage,
        limit: movieLimit,
        total,
        totalPages: Math.ceil(total / movieLimit),
      },
    });
  } catch (error) {
    console.error("Error fetching movies:", error.message);

    res.status(500).json({
      message: "Failed to fetch movies",
    });
  }
};

// API to get movies related to a movie
const getRelatedMovies = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid movie ID",
      });
    }

    // Number of recommendations to return
    const recommendationLimit = 5;

    // Only the best candidates are loaded from the database,
    // instead of every movie that shares a genre.
    const candidateLimit = 50;

    // Get the current movie
    const movie = await Movie.findById(id).select("genres");

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found",
      });
    }

    const genres = movie.genres || [];

    // If the movie has no genres, there is nothing to match
    if (!genres.length) {
      return res.status(200).json([]);
    }

    // Find movies that have at least one matching genre
    const relatedMovies = await Movie.aggregate([
      {
        $match: {
          _id: {
            $ne: new mongoose.Types.ObjectId(id),
          },

          genres: {
            $in: genres,
          },

          poster: {
            $exists: true,
            $nin: [null, ""],
          },
        },
      },

      // Find how many genres each movie shares
      {
        $addFields: {
          genreMatchCount: {
            $size: {
              $setIntersection: ["$genres", genres],
            },
          },
        },
      },

      // Stronger genre matches come first (_id keeps the order stable)
      {
        $sort: {
          genreMatchCount: -1,
          _id: 1,
        },
      },

      // Keep only the best candidates
      {
        $limit: candidateLimit,
      },
    ]);

    /*
      Group movies by the number of matching genres.

      Example:

      5 matching genres
      ├── Movie A
      ├── Movie B

      4 matching genres
      ├── Movie C
      ├── Movie D
      └── Movie E

      3 matching genres
      └── Movie F
    */

    const groupedMovies = {};

    relatedMovies.forEach((movie) => {
      const matchCount = movie.genreMatchCount;

      if (!groupedMovies[matchCount]) {
        groupedMovies[matchCount] = [];
      }

      groupedMovies[matchCount].push(movie);
    });

    const recommendations = [];

    // Start with highest possible genre match
    for (let matchCount = genres.length; matchCount >= 1; matchCount--) {
      const movies = groupedMovies[matchCount];

      if (!movies) {
        continue;
      }

      // Randomize movies within the same match level
      const shuffledMovies = [...movies].sort(() => Math.random() - 0.5);

      for (const movie of shuffledMovies) {
        if (recommendations.length >= recommendationLimit) {
          break;
        }

        recommendations.push(movie);
      }

      if (recommendations.length >= recommendationLimit) {
        break;
      }
    }

    res.status(200).json(recommendations);
  } catch (error) {
    console.error("Error fetching related movies:", error.message);

    res.status(500).json({
      message: "Failed to fetch related movies",
    });
  }
};

const getMoviePricing = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid movie ID",
      });
    }

    const movie = await Movie.findById(id).lean();

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found",
      });
    }

    const releaseYear = movie.released
      ? new Date(movie.released).getFullYear()
      : Number(movie.year);

    if (!releaseYear) {
      return res.status(400).json({
        message: "Movie release year is unavailable",
      });
    }

    const tier = getPricingTier(releaseYear);

    if (!tier) {
      return res.status(400).json({
        message: "Movie release year is outside the supported pricing range",
      });
    }

    const packages = RENTAL_PACKAGES.map((rentalPackage) => {
      const rentalPrice = calculateRentalPrice(releaseYear, {
        type: rentalPackage.id,
      });

      return {
        id: rentalPackage.id,
        name: rentalPackage.name,
        days: rentalPackage.days,
        price: rentalPrice.price,
      };
    });

    return res.status(200).json({
      movieId: movie._id,
      releaseYear,
      tier: tier.name,
      baseDailyPrice: tier.baseDailyPrice,
      packages,
    });
  } catch (error) {
    console.error("Get movie pricing error:", error);

    return res.status(500).json({
      message: "Failed to get movie pricing",
    });
  }
};

module.exports = {
  getMovies,
  getMovieById,
  getGenres,
  getFilters,
  getPeople,
  getRecentMovies,
  getRelatedMovies,
  getMoviePricing,
};
