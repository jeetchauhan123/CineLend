# CineLend

A movie rental website. Browse a large catalogue, keep films in collections of your own and rent them for a day or up to two years. Prices are worked out from each film's release year and the length of the rental.

This is a portfolio project. **Payments are a demo: no money moves and no payment provider is connected.**

## What you can do

- **Discover films** with filters for genre, language, country, rating, year, runtime, cast, director and writer, plus sorting. The search is kept in the page address, so it can be shared. On phones the filters open in a side drawer.
- **Get picks that follow your taste.** Choose your favourite genres once and the Recommended row on the home page uses them.
- **Rent films.** Add films to the cart, pick a package (1 day to 1 year) or any number of days from 1 to 730, check out and pay with the demo payment. Rentals expire on their own and can be returned early.
- **Keep things organised.** Create, rename and delete collections, like films, and see everything under your profile.
- **Join in.** Post comments with a star rating, and edit or delete your own.
- **Manage your account.** Change your details and password, or delete the account and everything saved with it.
- Use a **light or dark theme**; your choice is remembered.

## Tech stack

| Part | Technology |
|---|---|
| Front end | React 19, Vite 8, React Router 7, Axios, Swiper |
| Back end | Node.js, Express 5, JSON Web Tokens, bcrypt |
| Database | MongoDB with Mongoose 9, in two databases: the `sample_mflix` movie catalogue and CineLend's own data |
| Styling | Hand-written CSS with theme variables |

## Getting started

You need Node.js and two MongoDB connection strings (the sample movie data and a database for CineLend's own data, for example on MongoDB Atlas).

### 1. Back end

```bash
cd Backend
npm install
```

Create `Backend/.env`:

```
MONGO_URI=<connection string for the movie catalogue (sample_mflix)>
CINELEND_MONGO_URI=<connection string for CineLend's own data>
JWT_SECRET=<a long random string>
FRONTEND_URL=http://localhost:5173
PORT=5000
```

Then start it:

```bash
npm run dev      # restarts on changes
# or
npm start
```

### 2. Front end

```bash
cd Frontend
npm install
```

Create `Frontend/.env`:

```
VITE_API_URL=http://localhost:5000
```

Then start it:

```bash
npm run dev
```

Open the address Vite prints (usually `http://localhost:5173`).

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `MONGO_URI` | Backend | Movie catalogue database |
| `CINELEND_MONGO_URI` | Backend | CineLend's own database |
| `JWT_SECRET` | Backend | Signs and verifies login tokens |
| `FRONTEND_URL` | Backend | Browser address allowed to call the API |
| `PORT` | Backend | Port the API listens on |
| `VITE_API_URL` | Frontend | Base address of the API |

Never commit `.env` files. They are listed in `.gitignore`.

## Project layout

```
CineLend/
├── Backend/        Express API: routes, controllers, models, pricing engine
├── Frontend/       React app
├── AI_AUDIT.md     Findings, the fix log and what is still open
├── PROJECT_MAP.md  Architecture, API list and data flows
└── README.md
```

## Documentation

- [`PROJECT_MAP.md`](./PROJECT_MAP.md): how the app is put together: the two databases, every model, the full API list, the pricing rules, the routes and the main data flows.
- [`AI_AUDIT.md`](./AI_AUDIT.md): what the code review found, what has been fixed, and the open items by priority.
- [`Frontend/README.md`](./Frontend/README.md): front-end notes and the status of the original to-do and bug lists.

## Deployment notes

- The front end is set up for Vercel; `Frontend/vercel.json` sends every path to `index.html`.
- The API is hosted separately. On a free host it goes to sleep when idle, so the first request after a quiet spell can take a while.
- Set `FRONTEND_URL` on the API to the deployed front-end address, and `VITE_API_URL` on the front end to the deployed API address.

## Status

The site-breaking and user-experience problems found in the audit have been fixed. What is left is mostly security hardening (deliberately postponed), a few missing features such as password reset, and some clean-up. See the open items in [`AI_AUDIT.md`](./AI_AUDIT.md).