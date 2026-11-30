# React + Vite
 
This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.
 
Currently, two official plugins are available:
 
- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
## React Compiler
 
The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).
 
## Expanding the ESLint configuration
 
If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
 
 
##FUTURE IMPROVEMENTS
1. Home movie slider skeleton
2. Nav bar links optimisation and redirect links
3. In movie slider the button has link tag inside them it should only be one of the 2, as both link an button tag are smilar tags only, and attaching functionality to the buttons
4. ✅DONE Recommended For You and Try Something New are currently the same movies in the home page, we need to make them different
5. Adding genre box in home page(optional)
6. View All in home page movie row currently doesnt do anything
7. Search icon in the navbar has no functionality attached to it
8. ✅DONE Login functionality is remining
9. ✅DONE Use of onboarding model to store and use user preference
10. The preference panel should show the selected preference and change/update it if the user had already selected it once
11. Updating details in the about page
12. Adding Bar to show imdb rating out of 10 in moviedetail page and not changing the current ui, just adding the extra ui
13. Comments currently doesnt have links in their model so it is not getting stored.
14. Opening a moviedetail page should adds that movie to a visited movies in loalstorage to later display it in user profile in continue exploring
15. In movie detail page, when clicking the post comment button without login it redirects directly to login page rather than that we will show cant post without login
16. When the comment is posted it directly appears in the comment section as it is rather than that the comment should appear in comment section as pale until the backend succesfully uploads the comment to the database and then the comment should return to normal
17. The user can only seems to interact form one tab, if the looged in user opens another tab or clicks open in another tab then that tab will not have the user token and the user needs to login again 
18. Putting a limit on how much days a user can rent, and not some infinitly long number
19. No one should go to checkout or payment page without redirecting from the rent button e.g. by url, or clicking back button, even if somehow the user did then close the page with 5 second timer
20. If the user is alrady logged in then he cant go to login page again 
21. When i scroll down and click on any link then the page that opens has been scrolled down to the same length i had scrolled on the previous page 
22. The Checkout and Payment page still follows the main website theme and styling we need to remove it and make it totally different from the rest of the website
23. In profil page in collecton when we click on movie card it does not redirect to the movie detail page, same in rented panel, same in comments panel
24. 
 
##BUGS
1. ✅DONE Navbar logo not working on some pages like movie detail pages, when i redirect it stays but on reload image doesnt come
2. ❌CANCEL In filter bar in people group the writer bar suggeston cause scrolling of the entire sidebar component, instead the dropdown should appear above writer text box 
3. ✅DONE Currently in people you can only select filter from the drop down if you want to apply filter for only 'rob' there is no method to do it 
4. ✅DONE In people if i write and dont apply it as a filter and click clear all the text written in text box remain as it is
5. ✅DONE Filter chip does not show filter of - minRating, maxRating, yearFrom, yearTo, runtimeMin, runtimeMax
6. ✅DONE Filter chips just show the text of filter applied but its sometime difficult which type of filter it is (rated, people, time)
7. ✅DONE In the people search in filter bar the scroll bar when at the end gets out of the drop box
8. ✅DONE In moviedetail page in facts section in genre block multiple genres display below each other but from the movie from the second place adds prefix in front of them
9. ⏸️POSTPONE The suggestion movie in the moviedetail page lodes twice
10. ✅DONE Clicking the preference button in the navbar redirects to the home page whereas it sshould open the onboarding panel in the already open page only
11. ⏸️HOLD When the movie detail is open and we then open another movie detail by writing its id in the url and then click back button in browser, now every time you scroll it gerenates error in the browser cosole
12. ✅DONE The image url sometimes give 404 not found due to which the image breaks to load an alternate text displays
13. ✅DONE Like Count API returns 401 Unauthorized when the user visits the moviedetail page when he is not logged in 
14. ✅DONE In Movie detail page in facts section release year value does not have their respective discover page url in them on clicking the year we do not get directed to the discover page
15. ✅DONE Everytime opening the onboarding model it asks for the choice, it should show already selected choice after selecting it once
16. Restrict user to go to profile page without login




## AI Discovered Issues, Improvements & Required Changes
 
> Produced from a static, read-only review of the whole repository (backend and frontend). Nothing was run, so behaviour that depends on a running app is marked **[Risk]**.
> Within each section, items are ordered from smallest / easiest change to largest / most significant change (effort estimates are approximate).
> Original README lines are kept word for word and followed by an `(ai-corrected: ...)` or `(ai-verified: accurate)` note.
> New items are tagged **[Verified]** (confirmed in the code) or **[Risk]**, plus a severity (Critical / High / Medium / Low).
 

### BUGS
 
- 1. ✅DONE Navbar logo not working on some pages like movie detail pages, when i redirect it stays but on reload image doesnt come
  (ai-verified: accurate)
- 3. ✅DONE Currently in people you can only select filter from the drop down if you want to apply filter for only 'rob' there is no method to do it 
  (ai-verified: accurate)
- 6. ✅DONE Filter chips just show the text of filter applied but its sometime difficult which type of filter it is (rated, people, time)
  (ai-verified: accurate)
- 10. ✅DONE Clicking the preference button in the navbar redirects to the home page whereas it sshould open the onboarding panel in the already open page only
  (ai-verified: accurate)
- 13. ✅DONE Like Count API returns 401 Unauthorized when the user visits the moviedetail page when he is not logged in 
  (ai-verified: accurate)
- 14. In Movie detail page in facts section release year value does not have their respective discover page url in them on clicking the year we do not get directed to the discover page
  (ai-corrected: Already resolved. `MovieAwardsFacts.jsx` now links the year to `/discover` using `yearFrom` and `yearTo`, which Discover reads. This line was never marked ✅DONE.)
- 15. Everytime opening the onboarding model it asks for the choice, it should show already selected choice after selecting it once
  (ai-corrected: Already resolved. `OnboardingModal.jsx` pre-fills the saved age group and genres from `localStorage` ("pref") in a `useLayoutEffect`. This line was never marked ✅DONE.)
- 2. ❌CANCEL In filter bar in people group the writer bar suggeston cause scrolling of the entire sidebar component, instead the dropdown should appear above writer text box 
  (ai-corrected: Cannot be assessed from static review because it is a scroll/layout behaviour. The cancelled status is left as is. Note that `PersonSearch.jsx` has no keyboard navigation or ARIA combobox roles, tracked as a new item below.)
- 7. ✅DONE In the people search in filter bar the scroll bar when at the end gets out of the drop box
  (ai-corrected: Cannot be confirmed from static review because it is visual behaviour. No contradicting code was found, so DONE is left as is.)
- 8. ✅DONE In moviedetail page in facts section in genre block multiple genres display below each other but from the movie from the second place adds prefix in front of them
  (ai-corrected: Cannot be confirmed from static review because it is visual behaviour. No contradicting code was found in `MovieAwardsFacts.jsx` or its CSS, so DONE is left as is.)
- 12. ✅DONE The image url sometimes give 404 not found due to which the image breaks to load an alternate text displays
  (ai-corrected: Fixed for the hero slider and movie cards, which fall back to `/movie-placeholder.gif`. Still broken in `Cart.jsx`, `Checkout.jsx` and `Payment.jsx`, which fall back to `/placeholder-poster.jpg`. That file does not exist in `public/`. `ProfileOverview.jsx` also has no poster fallback.)
- 4. ✅DONE In people if i write and dont apply it as a filter and click clear all the text written in text box remain as it is
  (ai-corrected: Fixed, but the same effect in `PersonSearch.jsx` also wipes typed text whenever any other filter changes while that person filter is empty. That is a new bug, listed below.)
- 5. ✅DONE Filter chip does not show filter of - minRating, maxRating, yearFrom, yearTo, runtimeMin, runtimeMax
  (ai-corrected: Chips exist for rating, year and runtime. The rating chip is wrong when the minimum is 0: because `0` is falsy it shows "X or less" instead of a range. Tracked below.)
- 9. ⏸️POSTPONE The suggestion movie in the moviedetail page lodes twice
  (ai-corrected: Most likely React StrictMode, which `main.jsx` enables and which runs effects twice in development only. `RelatedMovies` fetches in an effect without an abort or stale guard. Check a production build before spending time on it.)
- 11. ⏸️HOLD When the movie detail is open and we then open another movie detail by writing its id in the url and then click back button in browser, now every time you scroll it gerenates error in the browser cosole
  (ai-corrected: Cannot be reproduced from static review. Likely candidates: listeners or `requestAnimationFrame` loops without cleanup (for example the smooth-scroll in `MovieRow.jsx`), and state updates after unmount from requests with no abort in `MovieDetails.jsx`, `MovieHero.jsx` and `RelatedMovies.jsx`. Needs a runtime check.)
- 16. Restrict user to go to profile page without login
  (ai-verified: accurate)
- [Verified][Low] Missing image fallback file: `Cart.jsx`, `Checkout.jsx`, `Payment.jsx` use `/placeholder-poster.jpg`, which does not exist. Use `/movie-placeholder.gif`.
- [Verified][Low] Undefined CSS variables: `--border-color` in `Cart/Cart.css` (those borders are never drawn) and `--comment-card-shadow` in `MyComments.css`. `--auth-bg` is defined in `index.css` but nothing uses it.
- [Verified][Low] `RentedMovies.css` uses `.rented-movies-card` in two media queries, but the class is `.rented-movie-card`, so those rules never apply.
- ✅DONE [Verified][High] `Backend/controllers/movieController.js` (`getMovies`): the `rated` filter uses `$all` on a single-value field, so choosing two or more ratings returns zero movies. Use `$in`.
- ✅DONE [Verified][Medium] "Returned N/A" in Rented Movies: `RentedMovies.jsx` prints `item.updatedAt`, but rental items in `Backend/models/Rental.js` have no timestamps. Add `timestamps: true` (or a `returnedAt` field) to the item schema.
- ✅DONE [Verified][Low] `App.jsx`: `showOnboarding` starts as `true` and is only cleared in an effect, so returning users see a flash of the onboarding modal. Initialise it lazily from `localStorage`.
- [Verified][Low] `Backend/controllers/userController.js` (`deleteAccount`): `CollectionMovie.deleteMany({ userId })` matches nothing because that model has no `userId`, so collection-movie rows are orphaned. The active-rental check also ignores `expiresAt`, so expired rentals still marked "active" trigger a false warning.
- ✅DONE [Verified][Medium] `PaymentSuccess.css` uses `height: 100vh; overflow: hidden`, so a receipt with many movies is clipped and the buttons become unreachable.
- [Verified][Low] `Collections.jsx` and `MyComments.jsx` show "Loading…" forever when logged out. `Payment.jsx` silently does nothing when there is no token.
- [Verified][Low] `Discover.jsx`: "Clear All" does not reset `genreMatch`. Changing filters while on page 2 or later fires an extra request. `sort=updated` (used by Home "View all") shows "Default" in the sort dropdown because it is not in `SORT_OPTIONS`. Skeleton cards are 315px while real cards are 300px.
- [Verified][Medium] `RatingSlider.jsx`: moving one thumb sets both min and max, so unrated movies are silently excluded. The chip label is wrong when min is 0, and floating-point values such as `0.30000000000000004` end up in the URL. Round to one decimal and only send a bound that was actually changed.
- [Verified][Medium] `PersonSearch.jsx`: typed text is cleared whenever any other filter changes.
- [Verified][Medium] `HomeMovies.jsx`: "Top Streaming — Most rented this week" actually sorts by `lastupdated`, and "Trending Now" is just recent releases. There is no rental data behind either row. One failed request blanks all five rows because of `Promise.all`.
- [Verified][Medium] `MovieComments.jsx`: the per-comment "♡ 0" button is static (no handler, no backend). `ProfileOverview.jsx`: the Liked Movies card is a button with no `onClick`.
- [Verified][Medium] Dead controls: the 12 `href="#"` footer links and the "Browse Movies" footer button, "Forgot password?" and the social buttons on Login and Register, the "New Collection" / "Create your first collection" buttons and the "•••" menu in `Collections.jsx`.
- [Verified][Medium] `Backend/controllers/rentalController.js`: an invalid duration makes `calculateRentalPrice` throw and the client gets a 500 instead of a 400. `RentalPanel.jsx` has no maximum for custom days (server limit is 730), so large values hit that 500.
- [Verified][Medium] `rentalController.js`: the same `movieId` can appear twice in `items` with different durations and is charged twice.
- [Verified][Medium] `movieController.js`: `getMoviePricing` falls back to `movie.year` when `released` is missing, but `createRental` rejects those movies ("Release year unavailable"). The UI can show a price that cannot be bought.
- [Verified][Medium] `RangeFilter.jsx` + `movieController.js`: typing a partial year such as "19" sends `yearFrom=19`, the backend builds an invalid `Date`, and the request returns a 500 while the user is still typing. There is also no min ≤ max check.
- [Verified][Medium] `movieController.js`: user input is put into `$regex` without escaping (search, cast, director, writer, people), so an invalid pattern returns a 500 and names with parentheses break cast links. Other bad query values also return 500: `NaN` ratings, repeated parameters such as `?genres=a&genres=b`, and a `sort` value such as `constructor`.
- [Verified][Medium] `Cart.jsx`: API errors only go to `console.error`, so a failed load (including an expired token) looks like "Your cart is empty".
- [Verified][Medium] `MovieDetails.jsx`: a failed or invalid movie id renders an empty page full of "N/A" with no not-found state.
- [Verified][Medium] `Discover.jsx` + `discoverService.js`: no `AbortController` or stale-response guard, so a slow earlier request can overwrite newer results. The same applies to `PersonSearch.jsx`.
- [Verified][Medium] Filter checkboxes in `CheckboxGroup.css` use `display: none` inputs, so they cannot be reached by keyboard or screen reader. Unchecked borders are invisible in the light theme, and the rating slider thumbs have `outline: none`.
- ✅DONE [Verified][High] `MovieAbout.css`: `.movie-about__layout` and the details grid stay two columns at every width. There is no single-column breakpoint, so on a 360px phone the left column is only about 66px wide. (Read from the CSS; confirm on a device.)
- [Verified][High] `Discover.css` hides the whole filter sidebar at 900px and below. Neither `Discover.jsx` nor `DiscoverSidebar.jsx` has a toggle or drawer, and the filter chips and "Clear All" live in the sidebar. On tablets and phones users cannot filter, and links from a movie page (genre, director, cast, year, rating) apply filters they cannot see or remove.


### Improvements 
- 1. Home movie slider skeleton
  (ai-corrected: Implemented. `HeroSlider.jsx` renders a `Skeleton` until movies load. Remaining gap: if the request fails, the skeleton stays forever with no error state, and the movie rows have no skeletons.)
- 3. In movie slider the button has link tag inside them it should only be one of the 2, as both link an button tag are smilar tags only, and attaching functionality to the buttons
  (ai-corrected: Resolved. `HeroSlider.jsx` now has a single `<Link>` ("▶ View Movie"); the second button is commented out. Remaining gap: the prev/next arrows are `<div>`s, so they cannot be used with a keyboard, and autoplay cannot be paused.)
- 4. ✅DONE Recommended For You and Try Something New are currently the same movies in the home page, we need to make them different
  (ai-verified: accurate)
- 10. The preference panel should show the selected preference and change/update it if the user had already selected it once
  (ai-corrected: Resolved. `OnboardingModal.jsx` pre-fills the saved age and genres from `localStorage`.)
- 11. Updating details in the about page
  (ai-corrected: Done. `About.jsx` now lists the implemented features and a roadmap. Remaining gap: `About.css` has no media queries and its `minmax(320px, 1fr)` grid overflows below about 368px.)
- 12. Adding Bar to show imdb rating out of 10 in moviedetail page and not changing the current ui, just adding the extra ui
  (ai-corrected: Implemented as percentage bars in `MovieAbout.jsx`. Remaining gaps: the IMDb (out of 10) and critics (percentage) scales are mixed, and the layout breaks on phones, tracked under Bugs.)
- 9. ✅DONE Use of onboarding model to store and use user preference
  (ai-corrected: Genres are stored and used by the "Recommended For You" row. The age group is stored but never used anywhere. Closing the modal with ✕ before step 2 saves nothing, so it reappears on every load.)
- 5. Adding genre box in home page(optional)
  (ai-verified: accurate)
- 7. Search icon in the navbar has no functionality attached to it
  (ai-corrected: `Navbar.jsx` no longer has a search icon at all. The real gap is that the site has no search entry point outside the Discover page.)
- 2. Nav bar links optimisation and redirect links
  (ai-corrected: Too vague to verify. Navbar links work. Concrete gaps: no hamburger menu on small screens (link text shrinks to about 10px with 28–30px tap targets), Cart is reachable only through the profile dropdown and has no count badge, the avatar ignores `profileImage`, and the profile menu does not close on outside click or Escape.)
- 16. When the comment is posted it directly appears in the comment section as it is rather than that the comment should appear in comment section as pale until the backend succesfully uploads the comment to the database and then the comment should return to normal
  (ai-corrected: Not implemented. The comment appears only after the server responds; the form is merely disabled while posting.)
- 14. Opening a moviedetail page should adds that movie to a visited movies in loalstorage to later display it in user profile in continue exploring
  (ai-verified: accurate)
- [Verified][Low] Add `loading="lazy"` to poster images (`MovieCard.jsx` and others); Discover renders 24 posters and Home 50.
- [Verified][Low] `index.html`: the page title is still "frontend", with no meta description or theme colour. Load Manrope with a `<link rel="preconnect">` instead of the blocking `@import` in `index.css` (also imported a second time in `AccountSettings.css`).
- [Verified][Low] Public images are heavy: `image4.png` (~1.9 MB, a WebP twin exists and `MovieAbout` still uses the PNG), `image2.jpg` (~1.6 MB), `image3.jpg` (~1.4 MB), `Logo1.png` (~660 KB); `Logo2 (1).png` is a duplicate. Compress, convert to WebP and delete unused files.
- [Verified][Low] Remove dead code: `Frontend/src/data/*` (unused mock data), `Backend/data/*` (unused; CommonJS, not ESM), `Frontend/src/assets/{hero.png,react.svg,vite.svg}` (Vite template leftovers), `App.css` (comments only), unused CSS (`.info-btn`, `.step-indicator`, `.step-content input`, duplicate `.play-btn`), `onBack` prop ignored by `RentedMovies.jsx`, `isRecommendation` state in `Discover.jsx`, and leftover `console.log`s. (Based on reading every importing file; not verified with a repo-wide search.)
- [Verified][Low] Hero title uses `color: red` instead of `var(--red)`; add `prefers-reduced-motion` handling and a global `:focus-visible` style.
- [Verified][Low] Accessibility labels: add `aria-label` to the MovieRow arrows, pagination arrows, FilterChips "✕" buttons and the "×" close button; add labels to the Discover search and year inputs; add `aria-expanded` to `FilterGroup`; mark `Skeleton` as `aria-hidden`; add `autoComplete` to password inputs.
- [Verified][Low] Theme flash: `ThemeContext.jsx` applies the `dark` class in an effect, so dark-theme users see a flash of the light theme. Apply it in `index.html` or a layout effect.
- [Verified][Medium] Light-theme contrast (approximate calculations from `index.css`): `--text-secondary` is about 3.0:1, white navbar text on non-home pages is about 2.3:1, the MovieRow arrows are white on translucent white, and Cart price labels use `rgba(255,255,255,.55)`. Many borders are hard-coded `rgba(255,255,255,…)` and vanish in light mode. The Home hero navbar must stay white, so fix per context.
- [Verified][Medium] Tiny text: 7–11px fonts in Cart, Checkout, Payment, RentalPanel, ProfileOverview, Collections and MyComments, often at 40–55% opacity. Raise to at least 12px. Use at least 16px for inputs on mobile to avoid iOS zoom-on-focus.
- [Verified][Medium] Modal accessibility: RentalPanel, CollectionModal, OnboardingModal and the delete-account dialog need `role="dialog"`, `aria-modal`, Escape to close and focus handling. `OnboardingModal` also needs `max-height` plus scrolling so the 25 genre chips fit small screens.
- [Verified][Medium] Home and Discover loading/empty states: add skeletons or empty states to the Home rows and handle `movies` being undefined.
- [Verified][Medium] Replace the per-movie requests (N+1) in `Cart.jsx`, `RentedMovies.jsx` and `ProfileOverview.jsx` with one batch endpoint or populated responses. Cart and likes responses currently contain only movie IDs.
- [Verified][Medium] Backend performance: `getRelatedMovies` loads every genre match into memory (add `$limit`, a projection and `$sample`); `getPeople` has no minimum search length or `$limit`; `getGenres` and `getFilters` run full-collection aggregations on every request (cache them); sorting by `released` or rating has no `_id` tiebreaker, so pagination can repeat or skip items. Replace repeated `countDocuments` in `collectionController.js` with one aggregation.
- [Verified][Medium] Discover usability: add a filter drawer for small screens, a `genreMatch` any/all control, keyboard navigation for the person-search dropdown, and show selected checkbox options even when the list is collapsed.
- [Verified][Medium] Navigation from Profile: `MyComments` uses `window.location.href` (full page reload) instead of the router. Profile sections are not in the URL, so "View My Rentals" on the success page lands on Overview.
- [Verified][Medium] Replace repeated `fetch`/`axios` calls with one shared axios instance (base URL, auth header, 401 handling). `VITE_API_URL` is read in many files and an undefined value silently produces `undefined/movies`.
- [Verified][Medium] Add an `ErrorBoundary` around the app and lazy-load routes (`router.jsx` imports every page eagerly).
- [Verified][Medium] Add a "Liked Movies" view and make `GET /likes` return movie details, not just IDs. Replace the static "Recently viewed" card (see improvement 14).


### Other Required Changes 
- 21. When i scroll down and click on any link then the page that opens has been scrolled down to the same length i had scrolled on the previous page 
  (ai-corrected: Resolved. `App.jsx` scrolls to the top whenever the pathname changes.)
- 20. If the user is alrady logged in then he cant go to login page again 
  (ai-corrected: Resolved. `Login.jsx` redirects logged-in users to "/". [Risk] That redirect effect may race with the post-login redirect back to the original page; check at runtime.)
- 23. In profil page in collecton when we click on movie card it does not redirect to the movie detail page, same in rented panel, same in comments panel
  (ai-corrected: Resolved. Collections, Rented Movies and My Comments all link to `/movie/:id`.)
- 6. View All in home page movie row currently doesnt do anything
  (ai-corrected: Resolved. Every row has a "View all" link to Discover. Two gaps remain: `sort=updated` shows "Default" in the dropdown, and `sort=random` returns a single page with no real pagination.)
- 8. ✅DONE Login functionality is remining
  (ai-verified: accurate)
- 15. In movie detail page, when clicking the post comment button without login it redirects directly to login page rather than that we will show cant post without login
  (ai-corrected: Implemented. When logged out the textarea is disabled and posting shows a login message instead of redirecting. The Post button itself stays enabled.)
- 24. 
  (ai-corrected: Empty placeholder. Fill it in or delete it.)
- 18. Putting a limit on how much days a user can rent, and not some infinitly long number
  (ai-corrected: The server enforces 1–730 days in `Backend/utils/pricing.js`. The Rental panel has no maximum, so larger values fail with a 500 instead of a validation message. Tracked under Bugs.)
- 13. Comments currently doesnt have links in their model so it is not getting stored.
  (ai-corrected: Comments are stored: `Backend/models/Comment.js` has `userId`, `name`, `movieId`, `text` and `rating`, and My Comments links back to the movie. It is unclear what "links" meant. Real gaps: no `ref` on `movieId`, no `maxlength` on `text`, no edit or delete endpoints, no pagination, and `name` is copied at post time so it goes stale after a rename.)
- 22. The Checkout and Payment page still follows the main website theme and styling we need to remove it and make it totally different from the rest of the website
  (ai-corrected: Partly done. `Payment.css` has its own light theme. `Checkout.css` still uses the main theme variables. Payment also reserves navbar space even though it renders outside the layout, and loads no Inter font although it asks for one.)
- 19. No one should go to checkout or payment page without redirecting from the rent button e.g. by url, or clicking back button, even if somehow the user did then close the page with 5 second timer
  (ai-corrected: Partly done. `Checkout.jsx` shows an empty state when opened without router state, but there is no redirect or 5-second timer. `router.jsx` has no guards, so `/checkout`, `/payment` and `/payment/success` are open routes.)
- 17. The user can only seems to interact form one tab, if the looged in user opens another tab or clicks open in another tab then that tab will not have the user token and the user needs to login again 
  (ai-corrected: Fixed for "Remember Me" logins, which keep the token in `localStorage`. Logins without Remember Me use `sessionStorage`, so a new tab still needs a login. There is also no cross-tab sync (no `storage` event listener) for login or logout.)
- [Verified][Low] Remove debug leftovers: the `GET /users/protected` route in `Backend/routes/userRoutes.js`, email logging in `loginUser`, and `console.log` calls in `Login.jsx`, `MovieComments.jsx` and `ProfileOverview.jsx`.
- [Verified][Low] `Backend/package.json`: move `nodemon` to `devDependencies`.
- [Verified][Low] Document the environment variables (`MONGO_URI`, `CINELEND_MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `PORT`, `VITE_API_URL`) and add setup steps. The root `README.md` is two lines.
- [Verified][Low] `userController.js`: validate that `profileImage` is an `http(s)` URL.
- [Verified][Low] Frontend ESLint: the recommended react-hooks rules will likely flag missing dependencies (for example `RentedMovies.jsx`). Not run. The frontend has no test script and the backend test script is a placeholder.
- [Verified][Medium] `Backend/server.js`: `cors({ origin: process.env.FRONTEND_URL })` falls back to allowing all origins (as far as I know) if the variable is unset. Fail fast when it is missing. Also add `helmet`, a 404 handler and a global error handler.
- [Verified][Medium] Add a 404 route and an `errorElement` in `router.jsx`.
- [Verified][Medium] Add route guards for `/profile`, `/checkout`, `/payment` and `/payment/success`. `Profile.jsx` currently renders an empty header when logged out.
- [Verified][Medium] Cart: `addToCart` does not check that the movie exists or is not already actively rented; add both checks.
- [Verified][Medium] Add comment edit and delete (My Comments says "manage" but offers neither), a `maxlength` on comment text, and pagination of comments.
- [Verified][Medium] Wire up Profile → Collections: create, rename, delete a collection and remove a movie. The backend endpoints already exist; creation is currently only possible from the movie page modal. Add `maxLength` to the name field (names over 50 characters return a 500).
- [Verified][Medium] Auth: add a token-expiry check and a global 401 handler that logs the user out (`AuthContext.jsx` has neither). The JWT is kept in `localStorage`, which is exposed to XSS; note the trade-off or move to httpOnly cookies. Check that the middleware's payload key matches before adding a user-exists check.
- [Verified][Medium] `Backend/controllers/userController.js`: check `typeof` of `email`, `password` and `name` (objects or numbers currently cause 500s or operator injection risk), validate the email format, and decide what happens to tokens after a password change. [Risk] `strictQuery` behaviour decides how harmful the broken `deleteMany` is; confirm the Mongoose setting.
- [Verified][Medium] Add rate limiting on login, register and comment posting (not present).
- [Verified][Medium] Implement or hide the missing features: password reset (backend and UI), social login, comment likes, Liked Movies page. Currently they are visible but do nothing.
- [Verified][Medium] Add database indexes for `Comment.movieId`, `Rental` queries and `Movie` filters. [Risk] The sample database may be read-only, so index creation on `Movie` may not be possible there.
- [Verified][Medium] Rentals can be created concurrently for the same movie: there is no unique or transactional guard, so two tabs can both succeed. Add a guard or unique partial index.
- [Verified][Low] Rental `Returned N/A` also needs a data decision for existing rentals, which have no return date. Decide whether to backfill or show "Returned" without a date.