# CineLend — Frontend

The React single-page app for CineLend, a movie discovery and rental site. It talks to the Express API in `../Backend`.

Built with React 19, Vite 8, React Router 7, Axios and Swiper. Styling is plain CSS with a light and a dark theme.

## Getting started

```bash
cd Frontend
npm install
npm run dev
```

Create `Frontend/.env` with the address of the API:

```
VITE_API_URL=http://localhost:5000
```

Use the address and port your backend actually listens on (the `PORT` in `Backend/.env`). The backend must also allow this app's address through `FRONTEND_URL` (for example `http://localhost:5173`).

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

`vercel.json` rewrites every path to `index.html`, so deep links work when the app is hosted on Vercel.

## Where things are

| Folder | Contents |
|---|---|
| `src/pages` | One folder per page (Home, Discover, MovieDetails, Cart, Checkout, Payment, PaymentSuccess, Profile, Login, Register, About, NotFound, RouteError) |
| `src/components` | Shared pieces: Navbar, Footer, HeroSlider, movie rows and cards, OnboardingModal, ProtectedRoute, CommentActions, Skeleton |
| `src/context` | `AuthContext` (sign-in, token expiry) and `ThemeContext` |
| `src/hooks` | `useDebounce`, `useModalA11y` (dialog behaviour) |
| `src/routes` | `router.jsx`: lazy-loaded routes, sign-in guard, 404 and error pages |
| `src/styles` | `lightThemeContrast.css` and `readability.css`, loaded last |
| `src/services` | `discoverService.js` (Discover API calls) |
| `src/index.css` | Theme variables and global styles |

For the full architecture, the API list and the data flows, see [`PROJECT_MAP.md`](../PROJECT_MAP.md). For what was found, fixed and is still open, see [`AI_AUDIT.md`](../AI_AUDIT.md).

## Routes

| Path | Page | Notes |
|---|---|---|
| `/` | Home | Hero slider and movie rows |
| `/discover` | Discover | Filters live in the URL; a drawer on phones and tablets |
| `/movie/:id` | Movie details | Comments, likes, collections, related movies |
| `/about` | About | |
| `/cart` | Cart | Shows its own sign-in prompt |
| `/profile` | Profile | Signed-in only; sections: Overview, Rented, Liked, Collections, Comments, Account |
| `/checkout`, `/payment`, `/payment/success` | Checkout flow | Signed-in only; no site navbar or footer |
| `/login`, `/register` | Authentication | |
| anything else | 404 page | |

## Roadmap and status

These are the original to-do and bug lists, with their current status.

### Future improvements

1. ✅DONE Home movie slider skeleton (it also shows a message and a "Try again" button if loading fails)
2. ✅DONE Nav bar links optimisation and redirect links (phones get a menu, signed-in users get a cart button, menus close on outside click and Escape)
3. ✅DONE In movie slider the button has link tag inside them it should only be one of the 2 (one link remains; the arrows work with the keyboard)
4. ✅DONE Recommended For You and Try Something New are currently the same movies in the home page, we need to make them different
5. ⏳ Adding genre box in home page (optional)
6. ✅DONE View All in home page movie row (each row links to Discover with the right sort or filters)
7. ⏳ Search in the navbar (there is no search icon any more; search only exists on the Discover page)
8. ✅DONE Login functionality
9. ✅DONE Use of onboarding model to store and use user preference (the age group is saved but not used yet)
10. ✅DONE The preference panel shows the selected preference and lets the user change it
11. ✅DONE Updating details in the about page (the page was redesigned)
12. ✅DONE Bar to show imdb rating out of 10 in moviedetail page
13. ✅DONE Comments are stored (they can now also be edited and deleted by their author)
14. ⏳ Opening a moviedetail page should add that movie to a visited list in localStorage, to show in the profile under "continue exploring"
15. ✅DONE Posting a comment without being signed in shows a message instead of redirecting
16. ⏳ A posted comment should appear dimmed until the server confirms it
17. ✅DONE Using the site from another tab (with "Remember me" the login is shared by all tabs; without it, the login lasts for one tab by design)
18. ✅DONE Limit on how many days a user can rent (1 to 730 days, checked by the page and by the server)
19. 🟡PARTIAL Checkout and payment should not be reachable without coming from the rent button (they need a signed-in user and show a "not available" page without rental data; there is no 5-second redirect timer)
20. ✅DONE A signed-in user cannot open the login page again
21. ✅DONE A new page opens at the top, not at the old scroll position
22. ✅DONE Checkout and Payment use their own style, separate from the main site
23. ✅DONE Movie cards in the Profile open the movie page (Collections, Rented Movies and Comments)

### Bugs

1. ✅DONE Navbar logo not working on some pages like movie detail pages
2. ❌CANCEL In filter bar in people group the writer bar suggestion causes scrolling of the entire sidebar
3. ✅DONE In people you can apply a filter for only 'rob' by pressing Enter
4. ✅DONE In people, text written and not applied is cleared by "Clear All" (and no longer erased when another filter changes)
5. ✅DONE Filter chips show minRating, maxRating, yearFrom, yearTo, runtimeMin, runtimeMax
6. ✅DONE Filter chips say which kind of filter they are
7. ✅DONE In the people search the scroll bar gets out of the drop box
8. ✅DONE In moviedetail page facts section, genre block shows an unwanted prefix
9. ⏸️POSTPONE The suggestion movies in the moviedetail page load twice (most likely React StrictMode, which runs effects twice in development only; check a production build)
10. ✅DONE Clicking the preference button in the navbar opens the onboarding panel on the same page
11. ⏸️HOLD Opening another movie by id in the URL, then pressing back, logs errors on scroll
12. ✅DONE Poster image URLs that give a 404 now show the placeholder image
13. ✅DONE Like Count API returned 401 when not signed in
14. ✅DONE Release year in the facts section links to the Discover page
15. ✅DONE The onboarding popup shows the already selected choices
16. ✅DONE Restrict the profile page to signed-in users

## Still open

The full list, with recommended fixes, is in [`AI_AUDIT.md`](../AI_AUDIT.md). In short:

- **Security hardening** (not started on purpose): escape search patterns, rate limiting, server-side token checks, input type checks, `helmet`, remove debug routes and logs.
- **Missing features:** password reset, social sign-in (the buttons are shown disabled), navbar search, recently viewed, optimistic comments, a video player.
- **Performance and clean-up:** database indexes, compress the large images, load fonts with `<link>`, delete unused files, add tests.
