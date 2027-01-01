# CineLend — Project Audit, Fix Log & Open Items

**First audit**: October 2026 (read-only)  
**Last updated**: December 2026  
**Status**: Audit complete. All site-breaking and user-experience problems found have been fixed. What remains is **security hardening** (deliberately deferred), a few missing features and some code clean-up.

**How to read the status tags**

| Tag | Meaning |
|---|---|
| ✅ Fixed | Corrected in the code |
| 🟡 Partly fixed | Improved; the rest is described under the item |
| ⏳ Open | Not fixed yet |
| 🔒 Open (security) | Not fixed on purpose for now; needs a go-ahead |
| ↩️ Was already correct | The audit entry was out of date when it was re-checked |

Nothing here has been run or tested in a live app; every status comes from reading the code. Layout and scrolling fixes (the Discover filter drawer, the About page, the mobile navbar and the payment pages) should be checked in a browser at phone width.

---

## Table of Contents

1. [Summary](#1-summary)
2. [Section 1: Missing & Incomplete Functionality](#section-1-missing--incomplete-functionality)
3. [Section 2: Frontend & Backend Integration](#section-2-frontend--backend-integration)
4. [Section 3: API Errors & Incorrect Responses](#section-3-api-errors--incorrect-responses)
5. [Section 4: Authentication & Authorization](#section-4-authentication--authorization)
6. [Section 5: Database Operations & Relationships](#section-5-database-operations--relationships)
7. [Section 6: Logical Errors & Edge Cases](#section-6-logical-errors--edge-cases)
8. [Section 7: Security Vulnerabilities](#section-7-security-vulnerabilities)
9. [Section 8: Performance & Optimization](#section-8-performance--optimization)
10. [Section 9: UI Design, Colors, Typography & Consistency](#section-9-ui-design-colors-typography--consistency)
11. [Section 10: Responsive Design & Accessibility](#section-10-responsive-design--accessibility)
12. [Section 11: Broken Links, Navigation & User Workflows](#section-11-broken-links-navigation--user-workflows)
13. [Section 12: Unused Code & Unnecessary Dependencies](#section-12-unused-code--unnecessary-dependencies)
14. [Additional Findings Register](#additional-findings-register)
15. [Fix Log](#fix-log)
16. [Open Items by Priority](#open-items-by-priority)
17. [Modules Inspected](#modules-inspected)

---

## 1. Summary

The original audit listed 22 items in its priority matrix. Their status now:

| Status | Items | Count |
|---|---|---|
| Fixed, or found to already be correct | 1, 3, 4, 5, 7, 8, 9, 10, 11, 14, 15, 16, 19, 20, 21 | 15 |
| Partly fixed | 12 | 1 |
| Open, not security | 6, 18, 22 | 3 |
| Open, security (deferred) | 2, 13, 17 | 3 |

(Numbers refer to the original priority matrix. The matrix itself is no longer reproduced; each item is covered in its section below.)

The later full review added 67 more findings (N1–N69; N36 and N38 were withdrawn). Most are fixed; the ones that are still open are listed in the [register](#additional-findings-register).

The fix rounds covered the movie filters and sorting, rentals and pricing, cart, checkout and payment pages, authentication handling, the navbar, Discover, Profile (liked movies, collections, comments), accessibility, light-theme contrast and text sizes, and the About page.

---

## Section 1: Missing & Incomplete Functionality

### 1.1 Liked Movies section in Profile — ✅ Fixed
- **Problem**: The "Liked Movies" card did nothing and no screen listed liked movies. `GET /likes` returned only IDs.
- **Now**: `GET /likes` returns `{ count, likes }` with each movie's details. Profile has a **Liked Movies** tab and section (`LikedMovies.jsx`) with a grid, links and a "Remove like" button. The overview card opens it.

### 1.2 "Edit Account" button in the profile header — ✅ Fixed
It opens the Account section.

### 1.3 Hero slider loading and failure — ✅ Fixed
The slider shows a skeleton while loading, and a message with a **Try again** button if the request fails. An empty result renders nothing.

### 1.4 Navbar has no search — ⏳ Open
- **File**: `Frontend/src/components/Navbar/Navbar.jsx`
- **Explanation**: Search is only on the Discover page.
- **Recommended fix**: add a search field or button in the navbar that goes to `/discover?search=…`.

### 1.5 Pending state while a comment is posting — ⏳ Open
- **File**: `Frontend/src/pages/MovieDetails/components/comments/MovieComments.jsx`
- **Explanation**: The form is disabled while posting, but the new comment only appears after the server answers.
- **Recommended fix**: show the comment immediately in a dimmed "Posting…" state and confirm it when the server replies.

### 1.6 Uncapped rental duration — ↩️ Was already correct, then ✅ Fixed on the page
The server already limited custom rentals to 1–730 days. The rental panel now enforces the same limit and shows a message, and the server returns `400` instead of `500` for a bad duration.

### 1.7 "Recently viewed" list — ⏳ Open
- **File**: `Frontend/src/pages/Profile/components/overview/ProfileOverview.jsx`
- **Explanation**: "Continue Exploring" is a fixed promotional card.
- **Recommended fix**: remember visited movie IDs in `localStorage` and show them on the overview.

---

## Section 2: Frontend & Backend Integration

### 2.1 Release-year link in Awards & Facts — ↩️ Was already correct
It already used `yearFrom` and `yearTo`.

### 2.2 Request cascades (N+1) — ✅ Fixed
- `GET /cart` now returns each item with its movie details and daily price.
- `GET /rentals` now returns each item with its poster.
- The Cart, Rented Movies and Profile overview pages no longer request movies one by one. A cart with 8 films went from about 17 requests to 1 (plus one pricing request per film when you press "Rent").

### 2.3 Mixed `fetch` and Axios — ⏳ Open
- **Files**: `Profile.jsx`, `AccountSettings.jsx`, `Collections.jsx`, `MyComments.jsx` use `fetch`; the rest use Axios.
- **Recommended fix**: one shared Axios client with the base URL and the auth header.

---

## Section 3: API Errors & Incorrect Responses

### 3.1 Orphaned collection movies after account deletion — ✅ Fixed
`deleteAccount` now finds the user's collections first and deletes their `CollectionMovie` rows by `collectionId`. It also only counts a rental as "ongoing" if it has not expired.

### 3.2 Duplicate like returns 409 — ⏳ Open
- **File**: `Backend/controllers/likeController.js`
- **Recommended fix**: treat an existing like as success (`200` with `liked: true`).

---

## Section 4: Authentication & Authorization

### 4.1 Route guards — ✅ Fixed
`ProtectedRoute` protects `/profile`, `/checkout`, `/payment` and `/payment/success`. Signed-out visitors go to `/login` and come back afterwards. The cart keeps its in-page sign-in prompt.

### 4.2 Tokens cannot be revoked on the server — 🔒 Open (security)
- **File**: `Backend/middleware/authMiddleware.js`
- **Explanation**: Tokens last 7 days and the middleware does not check that the user still exists or whether the password changed.
- **Recommended fix**: check `User.exists` in the middleware (confirm the payload key first); consider a token version.
- **Partly addressed on the client**: expired tokens are discarded, the user is signed out when the token expires, and a rejected token signs the user out (see N20).

---

## Section 5: Database Operations & Relationships

### 5.1 Missing indexes — ⏳ Open
- **Files**: `Movie.js`, `Comment.js`, `Like.js`, `Rental.js`
- **Explanation**: Discover filters and sorts, comment lookups by movie, like counts by movie and rental checks have no supporting indexes.
- **Recommended fix**: add indexes on `Movie` (`genres`, `released`, `imdb.rating`, `title`), `Comment` (`movieId`+`createdAt`, `userId`), `Like` (`movieId`) and `Rental` (`userId`, `items.status`, `items.expiresAt`).
- **Note**: the sample database may not allow creating indexes; test this first.

### 5.2 Cross-database references — 🟡 Partly fixed
Cart, likes, comments and collections now treat a missing movie as `null` and the screens show "unavailable". Other controllers should be checked the same way when they are next changed.

---

## Section 6: Logical Errors & Edge Cases

### 6.1 Double rental — ✅ Fixed (single-process)
Rental requests from one user now run one at a time, so a double click or two tabs cannot rent the same film twice. If the API is ever run as several processes, a database-level guard (for example a unique partial index on active rentals) is needed.

### 6.2 Inverted ranges in RangeFilter — 🟡 Partly fixed
Typing a partial year (such as "19") no longer causes a server error: only complete 4-digit years and valid numbers are applied. A range with the minimum above the maximum still returns no results with no warning. **Open**: highlight the fields or swap the values.

### 6.3 Rental expiry only updated on read — ⏳ Open
Items become `expired` when `GET /rentals` runs. Every "is it active?" check also compares `expiresAt` with the current time, so behaviour is correct; the stored status can lag. A scheduled job would keep it exact.

---

## Section 7: Security Vulnerabilities

All items in this section are **deferred on purpose** and need your go-ahead.

### 7.1 Unescaped regular expressions — 🔒 Open (security)
- **File**: `Backend/controllers/movieController.js` (`search`, `cast`, `director`, `writer`, `getPeople`)
- **Explanation**: Input goes straight into `$regex`. Special characters (for example a cast name with parentheses) cause a `500`, and crafted patterns can make the database work very hard.
- **Recommended fix**: add an `escapeRegex` helper and use it for every `$regex` value.

### 7.2 No rate limiting — 🔒 Open (security)
Login and registration can be tried without limit. Add `express-rate-limit` (strict on `/users/login` and `/users`, general on public routes).

### 7.3 Weak registration password — ↩️ Was already correct
`createUser` already requires at least 6 characters.

---

## Section 8: Performance & Optimization

### 8.1 `getPeople` — 🟡 Partly fixed
It now needs at least 2 characters and returns at most 50 names. The pipeline still unwinds the array before matching; matching movies first would be cheaper.

### 8.2 Profile overview requests — 🟡 Partly fixed
The four extra poster requests are gone (posters come with the rentals). It still makes five requests; a single `GET /users/me/overview` endpoint would make it one.

### 8.3 Image preloading in `HeroSlider` and `MovieHero` — ⏳ Open
Both create `new Image()` objects to test poster URLs. A plain `<img onError>` is enough.

---

## Section 9: UI Design, Colors, Typography & Consistency

### 9.1 CSS variable typos — ↩️ Was already correct
`--auth-bg` is spelled correctly. It is defined but no rule uses it.

### 9.2 Light-theme contrast — ✅ Fixed
Darker secondary text; navbar text uses the theme colour on non-home pages; carousel arrows, borders, labels and inactive tabs are readable. Rules live in `index.css`, `Navbar.css` and `styles/lightThemeContrast.css`.

### 9.3 About page copy — ✅ Fixed
The About page was redesigned (an editorial layout instead of a grid of cards) and its content matches the current app, including the real price tables.

---

## Section 10: Responsive Design & Accessibility

### 10.1 Mobile navbar — ✅ Fixed
At 700px and below the links open from a hamburger menu; there is also a cart button for signed-in users. Both menus close on an outside click, on Escape and on navigation.

### 10.2 Missing labels on icon buttons — ✅ Fixed
Theme toggle, hamburger, cart, filter chips, carousel arrows, pagination, search box and the other icon buttons are labelled. Filter sections report open/closed state. Dialogs use `role="dialog"` and the shared `useModalA11y` hook.

---

## Section 11: Broken Links, Navigation & User Workflows

### 11.1 Footer logo path — ↩️ Was already correct
It uses `/Logo2_WB.PNG`.

### 11.2 Scroll reset on navigation — ↩️ Was already correct
`App.jsx` scrolls to the top on every path change.

---

## Section 12: Unused Code & Unnecessary Dependencies

### 12.1 `Frontend/src/ReactCount/React.jsx` — ↩️ Was already correct
The folder no longer exists.

### 12.2 Unused data files — ⏳ Open
`Backend/data/genres.js` and `movies.js` use CommonJS (`module.exports`, not ESM as first reported) and are never imported. `Frontend/src/data/*` (ESM) is also unused. Delete them, along with `Frontend/src/assets/*` (Vite template files) and `Frontend/src/App.css` (comments only).

---

## Additional Findings Register

Items found during the later full review. IDs match the earlier reports.

### Fixed

| ID | Finding |
|---|---|
| N1 | `rated` filter used `$all`, so two ratings returned nothing → `$in` |
| N2 | Invalid rental duration returned 500 → 400 with a message |
| N4 | Pricing and rental endpoints used different release-year logic → shared logic |
| N5 | Year, rating and runtime filters crashed on bad input → validated (see N5 open part) |
| N6 | People search could return every name → 2-character minimum, limit 50 |
| N7 | Related movies loaded thousands of documents → 50 candidates |
| N8 | Genres and filters rebuilt on every request → cached for one hour |
| N12 | Account deletion treated expired rentals as ongoing |
| N13 | Add to cart did not check that the movie exists or is already rented |
| N14 | No comment edit/delete, no length limit → added (see N14 open part) |
| N16 | Unstable pagination → `_id` tiebreaker on every sort |
| N17 | `GET /likes` returned only IDs |
| N18 | A failed cart load looked like an empty cart → error state with retry |
| N19 / N40 | Missing fallback poster `/placeholder-poster.jpg` → `/movie-placeholder.gif` |
| N20 | Expired login never handled → auto sign-out |
| N21 | No 404 page or error page → added, plus lazy loading |
| N22 | Welcome popup flashed on every load → read before the first render, and dismissal is remembered |
| N25 | Custom rental days had no maximum in the UI |
| N26 | Returned films showed "Returned N/A" → items now have timestamps (films returned before the change still have no date) |
| N27 | Dead "Forgot password" and social buttons → shown disabled with "Coming soon" |
| N28 | Footer links and "Browse Movies" did nothing → real routes; Support and Legal shown as placeholders |
| N29 | Comment "♡ 0" button did nothing → removed |
| N30 | Discover could show out-of-date results → stale responses ignored |
| N31 | "Clear All" kept the hidden "match any genre" setting |
| N32 | Pay button silently failed when signed out → message |
| N34 | Keyboard and screen-reader gaps (carousel arrows, pagination, labels, dialogs) |
| N37 | Cart only reachable from the profile menu → cart button in the navbar |
| N39 | Login could send you home instead of the page you came from |
| N42 | Discover filters unavailable on phones → filter drawer |
| N43 | Partial year caused a server error |
| N44 | Rating slider silently hid unrated movies |
| N45 | Home "Most rented this week" claim was false; one failed row blanked all rows |
| N46 | Profile Collections buttons did nothing → create, rename, delete, remove films |
| N47 | My Comments reloaded the whole site and hung when signed out |
| N48 | Welcome popup could overflow small screens |
| N49 | A missing movie showed an empty page → "Movie not found" |
| N50 | Collections popup reloaded on every parent render |
| N51 | Typed actor/director/writer text was erased by other filters |
| N54 | "View My Rentals" opened the overview → opens Rented Movies |
| N55 | Light-theme contrast problems |
| N56 | Undefined `--border-color` |
| N57 | Text under 12px and faint text; iOS input zoom |
| N59 | Tab title "frontend", theme flash |
| N62 | About section stayed two columns on phones |
| N63 | Filter checkboxes unreachable by keyboard |
| N64 | Payment success page cut off long receipts |
| N67 | About page had no responsive rules and overflowed small phones → page redesigned |
| (README #22) | Checkout used the main theme → standalone checkout in the payment style |

### Open

| ID | Finding | Type |
|---|---|---|
| N3 | One rental request can list the same movie twice (only possible with a hand-made request) | Integrity |
| N5 (rest) | `sort` value such as `constructor` and repeated query parameters can still cause a 500 | Validation |
| N9 | No `helmet`, no 404 or global error handler on the API; CORS allows every origin when `FRONTEND_URL` is unset | 🔒 Security |
| N10 | Request fields are not type-checked and emails are not format-checked | 🔒 Security |
| N11 | `/users/protected` debug route and debug logs (including emails at login) | 🔒 Security |
| N14 (rest) | Comment author name is copied at posting time and goes stale after a rename; no comment pagination | Quality |
| N15 | One count query per collection; collection movies are not ordered by when they were added | Performance |
| N23 | Several images in `Frontend/public` are 0.6–1.9 MB | Performance |
| N24 | Google Fonts loaded with a blocking `@import` (twice) | Performance |
| N33 | Debug `console.log` calls remain in `Login.jsx` | 🔒 Security |
| N35 | `RentalCard` is defined inside `RentedMovies`, so it re-mounts on every render | Quality |
| N41 | `profileImage` accepts any string | 🔒 Security |
| N58 | Hero title uses plain `red`; no global `:focus-visible` style | Design |
| N60 | No automated tests; root README was minimal (now updated) | Quality |
| N65 | `--comment-card-shadow` is never defined; `.rented-movies-card` typo in `RentedMovies.css` | CSS |
| N66 | `AccountSettings.css` imports the font a second time | CSS |
| N69 | Unused assets and data (see 12.2) | Hygiene |

_Withdrawn after re-checking_: N36 (no refetch loop in comments) and N38 (streaming is on the roadmap, not a bug).

---

## Fix Log

Fixes were applied in rounds, each reviewed against the existing code.

| Round | What was fixed |
|---|---|
| 1 | `rated` filter, welcome popup flash, rental item timestamps |
| 2 | Payment-success scrolling, mobile About section, year/number filter validation |
| 3 | Sort label for "recently updated", custom-days limit, account deletion |
| 4 | Missing poster fallback, Pay button when signed out, welcome popup scrolling |
| 5 | Rating slider, people search text, Discover stale results and "Clear All" |
| 6 | My Comments, rental duration errors, cart load errors |
| 7 | Dismissed popup remembered, release-year logic, missing-movie page |
| 8 | Footer links, hero error state, home rows loading independently |
| 9 | Lazy poster loading, disabled placeholder buttons, post-login redirect |
| 10 | `--border-color`, keyboard filter checkboxes, dead comment like button |
| 11 | Tab title, theme flash, collections popup reloads, crash page |
| 12 | Stable pagination order, 404 page |
| 13 | Add-to-cart checks, related-movies and filter caching, people search limit |
| 14 | "View My Rentals" target, home row states, lazy-loaded routes |
| 15 | Route guards, expired-login handling |
| 16 | Per-user rental queue, real totals for random sort |
| 17 | Navbar mobile menu, cart button, menus close |
| 18 | Dialog accessibility (shared hook) |
| 19 | Keyboard and screen-reader labels |
| 20 | One-request cart, rentals and overview |
| 21 | Liked Movies |
| 22 | Collections management |
| 23 | Comment edit and delete |
| 24 | Standalone checkout style, light-theme contrast, readable text sizes |
| Docs | About page redesign; this audit, `PROJECT_MAP.md` and the READMEs updated |

---

## Open Items by Priority

**1. Security hardening (needs a go-ahead)**
1. Escape regular expressions (7.1) and validate query values (N5).
2. Rate limiting on login and registration (7.2).
3. Server-side token checks (4.2); type and email validation (N10); URL validation for `profileImage` (N41).
4. `helmet`, an API error handler and a fixed CORS origin (N9).
5. Remove the `/users/protected` route and the debug logs (N11, N33).

**2. Functionality**
1. Password reset and social sign-in (buttons are disabled today).
2. Navbar search (1.4); optimistic comments (1.5); recently viewed (1.7).
3. Comment author name refresh and comment pagination (N14).

**3. Performance & data**
1. Database indexes (5.1); one overview endpoint (8.2).
2. Compress the large images (N23); load fonts with `<link>` (N24).

**4. Hygiene**
1. Delete the unused files (12.2, N69).
2. Shared Axios client (2.3); move `RentalCard` out of `RentedMovies` (N35).
3. Add tests (N60); tidy the small CSS leftovers (N65, N66).

---

## Modules Inspected

Every application source file and stylesheet in `Backend/` and `Frontend/` was read during the audit and again when it was changed. Not inspected: `package-lock.json` files, binary images, `node_modules`, build output and environment files.

New files added during the fixes: `ProtectedRoute`, `CommentActions`, `useModalA11y`, `NotFound`, `RouteError`, `LikedMovies`, `styles/lightThemeContrast.css` and `styles/readability.css`.
