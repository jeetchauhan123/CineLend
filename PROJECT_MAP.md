# CineLend — Project Architecture Map

_Last updated: December 2026. This document describes the code as it is now, including the fixes made after the audit (see `AI_AUDIT.md` for the fix log and the open items)._

## 1. Executive Overview

**CineLend** is a full-stack movie discovery and rental platform:

- **Backend**: Node.js, Express 5, Mongoose 9, JWT authentication, and a tiered rental pricing engine.
- **Frontend**: React 19, Vite 8, React Router 7, Axios, Swiper and a hand-written CSS design system with light and dark themes.
- **Database strategy**: a **dual-database MongoDB** setup that separates the movie catalogue (`sampleDB`, the `sample_mflix` dataset) from CineLend's own application data (`cineLendDB`).
- **Payments** are a demo: no money moves and no payment provider is connected.

---

## 2. Architecture & Dual-Database Strategy

```
                          ┌─────────────────────────┐
                          │   Frontend (React 19)   │
                          │   Vite, React Router 7  │
                          └────────────┬────────────┘
                                       │ HTTP / REST / JWT
                                       ▼
                          ┌─────────────────────────┐
                          │  Backend (Express 5.x)  │
                          │  Auth, Routes, Services │
                          └─────┬─────────────┬─────┘
                                │             │
            Mongoose Connection 1             Mongoose Connection 2
                                │             │
                                ▼             ▼
                     ┌──────────────────┐  ┌──────────────────────┐
                     │     sampleDB     │  │      cineLendDB      │
                     │  (sample_mflix)  │  │ (Application State)  │
                     │──────────────────│  │──────────────────────│
                     │ • movies         │  │ • users              │
                     │ • comments       │  │ • rentals            │
                     │   (legacy seed)  │  │ • carts              │
                     │                  │  │ • collections        │
                     │                  │  │ • collectionmovies   │
                     │                  │  │ • comments (active)  │
                     │                  │  │ • likes              │
                     └──────────────────┘  └──────────────────────┘
```

### Key architectural constraint: cross-database separation

`sampleDB` and `cineLendDB` are two separate Mongoose connections (`mongoose.createConnection`), so Mongoose `.populate()` cannot be used across them.

- Relationships between `Movie` (in `sampleDB`) and CineLend documents (`Rental`, `Cart`, `CollectionMovie`, `Like`, `Comment`) are kept through `movieId` (`ObjectId`).
- Controllers run **one batched query** (`Movie.find({ _id: { $in: movieIds } })`) and merge the results into the response, so the frontend never needs one request per movie. This is how `GET /cart`, `GET /rentals`, `GET /likes` and `GET /comments/mine` return movie details.
- MongoDB cannot enforce references across the two databases, so every controller that merges movies treats a missing movie as `null` and the UI handles it.

---

## 3. Directory Structure

```
CineLend/
├── Backend/
│   ├── config/
│   │   └── db.js                       # Dual MongoDB connections (sampleDB, cineLendDB)
│   ├── controllers/
│   │   ├── cartController.js           # Cart add (with checks), get (with movie details), remove, clear
│   │   ├── collectionController.js     # User collections & movie bookmarks
│   │   ├── commentController.js        # Comments: create, edit, delete, merged list, "mine"
│   │   ├── likeController.js           # Likes, like counts, liked-movies list with details
│   │   ├── movieController.js          # Search, filters, people lookup, recommendations, pricing
│   │   ├── rentalController.js         # Rental creation, expiry, return (posters included)
│   │   └── userController.js           # Registration, login, profile, password, deletion
│   ├── data/
│   │   ├── genres.js                   # Genre list (unused, CommonJS)
│   │   └── movies.js                   # Mock movie objects (unused, CommonJS)
│   ├── middleware/
│   │   └── authMiddleware.js           # JWT Bearer token validation
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Collection.js
│   │   ├── CollectionMovie.js
│   │   ├── Comment.js
│   │   ├── Like.js
│   │   ├── Movie.js                    # sampleDB `movies`
│   │   ├── Rental.js                   # Order + embedded items (items have timestamps)
│   │   ├── SampleComment.js            # sampleDB `comments` (legacy seed)
│   │   └── User.js
│   ├── routes/
│   │   ├── cartRoutes.js               # /cart
│   │   ├── collectionRoutes.js         # /collections
│   │   ├── commentRoutes.js            # /comments
│   │   ├── likeRoutes.js               # /likes
│   │   ├── movieRoutes.js              # /movies
│   │   ├── rentalRoutes.js             # /rentals
│   │   └── userRoutes.js               # /users
│   ├── utils/
│   │   └── pricing.js                  # Tiered pricing engine & duration multipliers
│   ├── package.json
│   └── server.js                       # Express bootstrap & route registration
│
├── Frontend/
│   ├── public/                         # Logos, icons.svg, movie-placeholder.gif, background images
│   ├── src/
│   │   ├── assets/                     # Vite template leftovers (unused)
│   │   ├── components/
│   │   │   ├── CommentActions/         # Edit / Delete controls and inline editor for a comment
│   │   │   ├── Footer/
│   │   │   ├── HeroSlider/             # Swiper hero (loading, error and keyboard-accessible arrows)
│   │   │   ├── homemovie/              # HomeMovies, MovieRow (loading/empty states), MovieCard
│   │   │   ├── Navbar/                 # Navbar with mobile menu, cart shortcut, profile menu
│   │   │   ├── OnboardingModal/        # 3-step preference setup (age, genres)
│   │   │   ├── ProtectedRoute/         # Redirects signed-out visitors to /login
│   │   │   ├── Skeleton/
│   │   │   └── Icon.jsx
│   │   ├── constants/
│   │   │   └── discover.js             # Default filters, sort options, slider config
│   │   ├── context/
│   │   │   ├── AuthContext.jsx         # user, token, remember-me, expiry and 401 handling
│   │   │   └── ThemeContext.jsx
│   │   ├── data/                       # Unused mock data
│   │   ├── hooks/
│   │   │   ├── useDebounce.js
│   │   │   └── useModalA11y.js         # Escape key, focus handling and scroll lock for dialogs
│   │   ├── pages/
│   │   │   ├── About/                  # Editorial About page (story, steps, pricing tables, stack, roadmap)
│   │   │   ├── Cart/                   # Cart + RentalPanel (package or custom days, max 730)
│   │   │   ├── Checkout/               # Standalone checkout (own light theme)
│   │   │   ├── Discover/               # Filters, sort, pagination, mobile filter drawer
│   │   │   ├── Home.jsx
│   │   │   ├── Login/
│   │   │   ├── MovieDetails/           # Hero, overview, about, cast, awards, comments, related
│   │   │   ├── NotFound/               # 404 page
│   │   │   ├── Payment/                # Demo payment (own light theme)
│   │   │   ├── PaymentSuccess/         # Confirmation with a scrollable movie list
│   │   │   ├── Profile/                # Overview, Rented, Liked, Collections, Comments, Account
│   │   │   ├── Register/
│   │   │   └── RouteError/             # Friendly crash page used as errorElement
│   │   ├── routes/
│   │   │   └── router.jsx              # Lazy-loaded routes, guards, 404 and error elements
│   │   ├── services/
│   │   │   └── discoverService.js
│   │   ├── styles/
│   │   │   ├── lightThemeContrast.css  # Light-theme-only contrast fixes
│   │   │   └── readability.css         # Minimum text sizes, no iOS zoom on inputs
│   │   ├── App.jsx                     # Layout (Navbar, onboarding, Outlet, Footer)
│   │   ├── App.css                     # Comments only (unused)
│   │   ├── main.jsx
│   │   └── index.css                   # Theme tokens and global styles
│   ├── index.html                      # Title, description, pre-paint theme script
│   ├── eslint.config.js
│   ├── package.json
│   ├── vercel.json                     # SPA rewrite
│   └── vite.config.js
├── AI_AUDIT.md                         # Audit findings, fix log and open items
├── PROJECT_MAP.md                      # This file
└── README.md                           # Project introduction and setup
```

---

## 4. Backend Architecture Details

### 4.1 Environment variables (`Backend/.env`, not committed)

| Variable | Purpose |
|---|---|
| `MONGO_URI` | Connection string for the movie catalogue (`sampleDB`) |
| `CINELEND_MONGO_URI` | Connection string for CineLend's own data (`cineLendDB`) |
| `JWT_SECRET` | Secret used to sign and verify login tokens |
| `FRONTEND_URL` | Allowed browser origin for CORS |
| `PORT` | Port the API listens on |

The frontend needs `VITE_API_URL` (the API's base URL) in `Frontend/.env`.

### 4.2 Database models

| Model | Database | Collection | Key fields | Purpose |
|---|---|---|---|---|
| `User` | `cineLendDB` | `users` | `name`, `email` (unique, lowercase), `password` (bcrypt), `profileImage` | Account identity |
| `Movie` | `sampleDB` | `movies` | `title`, `fullplot`, `year`, `released`, `genres`, `imdb`, `tomatoes`, `runtime`, `cast`, `directors`, `writers`, `poster`, `rated`, `languages`, `countries`, `lastupdated` | Movie catalogue |
| `Rental` | `cineLendDB` | `rentals` | `userId`, `items`, `totalPrice`, `paymentStatus`, `paymentMethod` | Completed orders |
| `Rental.items` | embedded | — | `movieId`, `title`, `durationType`, `durationDays`, `price`, `rentedAt`, `expiresAt`, `status` (`active`, `returned`, `expired`), plus `createdAt`/`updatedAt` | Line items (`updatedAt` is the return time for returned items) |
| `Cart` | `cineLendDB` | `carts` | `userId` (unique), `items: [{ movieId }]` | Active cart |
| `Collection` | `cineLendDB` | `collections` | `userId`, `name` (max 50), `description` (max 200); unique on `[userId, name]` | User lists |
| `CollectionMovie` | `cineLendDB` | `collectionmovies` | `collectionId`, `movieId`; unique on `[collectionId, movieId]` | Movie membership |
| `Comment` | `cineLendDB` | `comments` | `userId`, `name`, `movieId`, `text` (max 1000, enforced in the controller), `rating` (1–5 or null) | User comments |
| `SampleComment` | `sampleDB` | `comments` | `name`, `email`, `movie_id`, `text`, `date` | Legacy seed comments |
| `Like` | `cineLendDB` | `likes` | `userId`, `movieId`; unique on `[userId, movieId]` | Movie likes |

### 4.3 Pricing engine (`Backend/utils/pricing.js`)

Price = daily price for the film's **release year** × days charged for the chosen **rental length**.

**Tiers (price per day)**

| Tier | Release year | Per day |
|---|---|---|
| Classic | 1925 and earlier | ₹1.00 |
| Vintage | 1926 – 1955 | ₹1.50 |
| Modern | 1956 – 1985 | ₹2.00 |
| Recent | 1986 and later | ₹3.00 |

**Packages**

| Package | Days | Days charged |
|---|---|---|
| 1 day | 1 | 1 |
| 1 week | 7 | 6 |
| 1 month | 30 | 23 |
| 3 months | 90 | 75 |
| 6 months | 180 | 150 |
| 1 year | 365 | 300 |
| Custom | 1 – **730** | every day |

The server always recalculates the price; the price sent by the browser is never trusted. The release year comes from `released`, falling back to `year`, in **both** the pricing endpoint and the rental endpoint.

### 4.4 Behaviour worth knowing

- **Rental creation** runs one request at a time per user (an in-memory queue), so a double click or two tabs cannot rent the same film twice. This holds while the API runs as a single process.
- **Invalid rental durations** return `400` with a clear message, not a server error.
- **Expiry** is applied when rentals are read (`GET /rentals`), and every "is it still active?" check also compares `expiresAt` with the current time.
- **Movie lists** use `_id` as a final sort tiebreaker so pagination never repeats or skips films. The `random` sort returns a fresh random set per request with the real total.
- **Caching:** the genre list and the filter options are cached in memory for one hour.
- **Related movies** read only the 50 best genre matches from the database, then pick 5.

---

## 5. Backend REST API Reference

| Method | Endpoint | Auth | Controller | Description |
|---|---|---|---|---|
| **Users** | | | | |
| `POST` | `/users` | Public | `createUser` | Register (password at least 6 characters) |
| `POST` | `/users/login` | Public | `loginUser` | Sign in, returns a 7-day JWT |
| `GET` | `/users/me` | Bearer | `getCurrentUser` | Current user |
| `PUT` | `/users/me` | Bearer | `updateProfile` | Name, email, profile image |
| `PUT` | `/users/me/password` | Bearer | `changePassword` | Change password |
| `DELETE` | `/users/me` | Bearer | `deleteAccount` | Delete the account and all its data (extra confirmation when a rental is still running) |
| `GET` | `/users/protected` | Bearer | inline | Debug route that echoes the token payload (to be removed) |
| **Movies** | | | | |
| `GET` | `/movies` | Public | `getMovies` | Search, filters, sort, pagination |
| `GET` | `/movies/filters` | Public | `getFilters` | Genres, languages, countries, ratings (cached) |
| `GET` | `/movies/people` | Public | `getPeople` | Cast, director or writer names; needs at least 2 characters, returns at most 50 |
| `GET` | `/movies/recent` | Public | `getRecentMovies` | 10 newest films with posters |
| `GET` | `/movies/genres` | Public | `getGenres` | Genre list (cached) |
| `GET` | `/movies/related/:id` | Public | `getRelatedMovies` | Genre-overlap recommendations |
| `GET` | `/movies/:id/pricing` | Public | `getMoviePricing` | Tier and package prices |
| `GET` | `/movies/:id` | Public | `getMovieById` | Movie details |
| **Cart** | | | | |
| `GET` | `/cart` | Bearer | `getCart` | Items, each with its movie details and `baseDailyPrice` |
| `POST` | `/cart` | Bearer | `addToCart` | Add a movie (must exist, must not be actively rented) |
| `DELETE` | `/cart/:movieId` | Bearer | `removeFromCart` | Remove one |
| `DELETE` | `/cart` | Bearer | `clearCart` | Empty the cart |
| **Rentals** | | | | |
| `POST` | `/rentals` | Bearer | `createRental` | Place an order |
| `GET` | `/rentals` | Bearer | `getMyRentals` | History; items include `poster` |
| `PATCH` | `/rentals/:rentalId/items/:itemId/return` | Bearer | `returnRentalMovie` | Return a film early |
| **Collections** | | | | |
| `POST` | `/collections` | Bearer | `createCollection` | Create |
| `GET` | `/collections` | Bearer | `getUserCollections` | List (with `movieCount`, `containsMovie`) |
| `GET` | `/collections/:collectionId` | Bearer | `getCollection` | Collection with its movies |
| `PUT` | `/collections/:collectionId` | Bearer | `updateCollection` | Rename or change the description |
| `DELETE` | `/collections/:collectionId` | Bearer | `deleteCollection` | Delete (the films are not deleted) |
| `POST` | `/collections/:collectionId/movies` | Bearer | `addMovieToCollection` | Add a movie |
| `DELETE` | `/collections/:collectionId/movies/:movieId` | Bearer | `removeMovieFromCollection` | Remove a movie |
| **Comments** | | | | |
| `POST` | `/comments` | Bearer | `createComment` | Post (text up to 1000 characters, rating 1–5 or empty) |
| `GET` | `/comments/mine` | Bearer | `getMyComments` | Own comments with movie details |
| `GET` | `/comments/:movieId` | Public | `getMovieComments` | Merged `sampleDB` + `cineLendDB` comments |
| `PUT` | `/comments/:commentId` | Bearer | `updateComment` | Edit your own comment |
| `DELETE` | `/comments/:commentId` | Bearer | `deleteComment` | Delete your own comment |
| **Likes** | | | | |
| `GET` | `/likes/:movieId/count` | Public | `getMovieLikeCount` | Like count |
| `GET` | `/likes/:movieId/status` | Bearer | `getMovieLikeStatus` | Liked by me + count |
| `POST` | `/likes` | Bearer | `likeMovie` | Like |
| `DELETE` | `/likes/:movieId` | Bearer | `unlikeMovie` | Unlike |
| `GET` | `/likes` | Bearer | `getMyLikes` | `{ count, likes }`, each like with its movie details |

### Discover query parameters (`GET /movies`)

`search`, `genres`, `genreMatch` (`any` or all), `languages`, `countries`, `rated` (any of the listed), `yearFrom`, `yearTo` (only complete 4-digit years are applied), `minRating`, `maxRating`, `runtimeMin`, `runtimeMax` (only valid numbers are applied), `cast`, `director`, `writer`, `hasPoster`, `sort`, `page`, `limit` (max 100).

Sorts: `default`, `recent`, `oldest`, `updated`, `rating`, `ratingAsc`, `title`, `titleDesc`, `runtime`, `random`. The Discover dropdown offers default, recent, updated, rating, title and random.

---

## 6. Frontend Architecture Details

### 6.1 Routing

Every page except Home is loaded on demand (`React.lazy`). Every route has an `errorElement` (`RouteError`).

```
<RouterProvider router={router}>
  ├── /  (App layout: Navbar, onboarding, Footer)
  │    ├── index               Home: HeroSlider + curated rows
  │    ├── discover            Discover
  │    ├── movie/:id           MovieDetails
  │    ├── about               About
  │    ├── profile             Profile            (signed-in only)
  │    ├── cart                Cart               (shows its own sign-in prompt)
  │    └── *                   NotFound (404)
  │
  ├── /login                   Login
  ├── /register                Register
  │
  └── Checkout flow (no site navbar or footer, own light theme)
       ├── /checkout           Checkout           (signed-in only)
       ├── /payment            Demo payment       (signed-in only)
       └── /payment/success    Confirmation       (signed-in only)
```

`ProtectedRoute` sends signed-out visitors to `/login` and returns them to the page they asked for. This is a navigation convenience; the API enforces the login on its own.

### 6.2 Context & global state

1. **`AuthContext`**: `{ user, token, login, logout, updateUser }`.
   - **Remember me** keeps the login in `localStorage`; otherwise it is kept in `sessionStorage`.
   - A stored login with an **expired token is discarded at start-up**, and the user is **signed out automatically when the token expires** (also re-checked when the tab becomes visible again).
   - An Axios response interceptor signs the user out when the API answers 401 with "Invalid or expired token" or "Authentication required". A wrong password (also a 401) never signs anyone out.
2. **`ThemeContext`**: `{ darkMode, setDarkMode }`, saved in `localStorage` (`theme`). A small script in `index.html` applies the saved theme before the first paint, so there is no flash.

### 6.3 Pages and features

1. **Home (`/`)**
   - `HeroSlider`: loading skeleton, error state with retry, keyboard-accessible arrows, autoplay that pauses on hover and is off when the device asks for reduced motion.
   - `HomeMovies`: five rows (Top Streaming = recently updated, Trending Now = newest, Top Rated, Recommended For You, Try Something New). Each row loads on its own, so one failure leaves only that row empty. Rows show skeletons while loading and a message when empty.
   - Preferences from `localStorage` (`pref`) drive the Recommended row. Closing the welcome popup is remembered (`onboardingDismissed`).
2. **Discover (`/discover`)**
   - State lives in the URL. Requests are race-safe (an older response never replaces a newer one).
   - At 900px and below the filters open in a **slide-in drawer** (Filters button with an active-filter count; closes with Escape, the backdrop or "Show results").
   - Filter chips, "Clear All", range filters and person search; checkboxes work with the keyboard.
3. **Movie details (`/movie/:id`)**: hero with cart, collections and like; overview, about, cast, awards; comments (post, edit, delete, deep link `?comment=<id>`); related movies. A missing movie shows a "Movie not found" page; a failed request shows "Try again".
4. **Cart (`/cart`)**: one request loads the whole cart with movie details. Renting a single film needs one pricing request; "Rent All" needs one per film. Load and action failures are shown with a retry.
5. **Checkout → Payment → Success**: one standalone flow with its own light theme. The success page lists the rented films in a scrollable area.
6. **Profile (`/profile`)**: six sections, switchable from the tabs or with `navigate("/profile", { state: { section } })`.
   - Overview (counts, active rentals), Rented Movies, **Liked Movies**, Collections (create, rename, delete, remove films), My Comments (edit, delete), Account (profile, password, deletion).
7. **About (`/about`)**: an editorial page with the story, the rental steps, the real price tables with a worked example, the stack and the roadmap.

### 6.4 Shared building blocks

- `useModalA11y(isOpen, onClose)`: Escape to close, focus moved into the dialog and kept there, focus restored afterwards, page scroll locked. Used by the rental panel, collections popup, welcome popup and the delete-account dialog.
- `CommentActions`: owner-only Edit and Delete controls for a comment.
- `styles/lightThemeContrast.css`: rules prefixed with `body:not(.dark)` that fix faint borders, arrows and labels in the light theme.
- `styles/readability.css`: minimum text sizes, higher opacity for faint text, and 16px inputs on screens up to 900px so iPhones do not zoom.

---

## 7. Key Data Flows

### 7.1 Rental lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Frontend
    participant Backend as Backend (API)
    participant CineLendDB as cineLendDB

    User->>Frontend: Add to cart
    Frontend->>Backend: POST /cart { movieId }
    Backend->>Backend: Movie exists? Already rented? Already in cart?
    Backend->>CineLendDB: Cart create / update
    Backend-->>Frontend: 200 / 201

    User->>Frontend: Choose duration, check out, pay (demo)
    Frontend->>Backend: POST /rentals { items: [{ movieId, duration }] }
    Backend->>Backend: Wait for this user's earlier rental request (if any)
    Backend->>CineLendDB: Find active rentals for these movies
    alt Already actively rented
        Backend-->>Frontend: 409 Conflict
    else Invalid duration or missing release year
        Backend-->>Frontend: 400 with a clear message
    else Valid
        Backend->>CineLendDB: Rental.create (prices calculated on the server)
        Backend->>CineLendDB: Remove the films from the cart
        Backend-->>Frontend: 201 (rental)
        Frontend->>Frontend: Go to /payment/success
    end

    User->>Frontend: Profile → Rented Movies
    Frontend->>Backend: GET /rentals
    Backend->>CineLendDB: Mark elapsed items as expired
    Backend->>Backend: Attach posters with one Movie query
    Backend-->>Frontend: Rentals

    User->>Frontend: Return a film
    Frontend->>Backend: PATCH /rentals/:rentalId/items/:itemId/return
    Backend->>CineLendDB: item.status = "returned" (updatedAt = return time)
    Backend-->>Frontend: 200
```

### 7.2 Merged comments

```mermaid
sequenceDiagram
    autonumber
    participant Frontend as MovieDetails
    participant Backend as /comments
    participant SampleDB as sampleDB
    participant CineLendDB as cineLendDB

    Frontend->>Backend: GET /comments/:movieId
    par Legacy comments
        Backend->>SampleDB: SampleComment.find({ movie_id })
    and CineLend comments
        Backend->>CineLendDB: Comment.find({ movieId })
    end
    Backend->>Backend: Tag sample comments source "sample" and CineLend ones source "cinelend"
    Backend->>Backend: Merge, newest first
    Backend-->>Frontend: One list
    Note over Frontend: Edit and Delete are offered only on "cinelend" comments written by the signed-in user
```

---

## 8. Known gaps

These are not fixed yet; details and recommended fixes are in `AI_AUDIT.md`.

- **Security hardening (deferred):** user input goes into `$regex` without escaping; no rate limiting, `helmet` or global error handler; CORS allows every origin if `FRONTEND_URL` is unset; request fields are not type-checked; tokens are not revoked server-side; the `/users/protected` debug route and some debug logs remain.
- **Missing features:** password reset, social sign-in (buttons are shown disabled), comment likes, a "recently viewed" list, a navbar search, a video player.
- **Data:** no indexes on `Movie`, `Comment`, `Like(movieId)` or `Rental` queries; collection counts use one query per collection.
- **Code hygiene:** unused `Backend/data`, `Frontend/src/data`, `Frontend/src/assets`, `App.css`; `nodemon` is a runtime dependency; no automated tests; mixed `fetch` and Axios in the Profile pages; large unoptimised images in `Frontend/public`.
- **Footer:** the Support and Legal entries are placeholders because those pages do not exist yet.
