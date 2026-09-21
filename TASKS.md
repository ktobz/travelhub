# TravelHub — Comprehensive Project Status & Task Tracker

This document is the single source of truth for everything that has been done
and everything that remains in the **Node.js → Django** migration and the
ongoing frontend feature work.

---

## 1. Overview

| Area | Status |
|------|--------|
| Backend (Django) | ✅ Complete & running on `http://localhost:5050` |
| Frontend (Next.js) | ✅ Running on `http://localhost:3001` |
| Database | ✅ PostgreSQL (Docker/Neon) with SQLite fallback |
| API docs | ✅ Swagger UI (`/api-docs`) · 35 endpoints |
| Catalog (ORM) | ✅ Destinations, hotels, flights, trains, buses, cars, deals |
| Content (ORM) | ✅ Blog posts + versioned legal documents |
| Engagement | ✅ Newsletter, contact, gift cards |
| Integrations | ✅ Frankfurter (FX), Open-Meteo (weather), provider adapters |
| Cart system | ✅ Implemented |
| Pagination (backend) | ✅ Implemented |
| Pagination (frontend UI) | ✅ Implemented |
| Apple Pay / Google Pay | ✅ Implemented |
| Real OAuth credentials | ⏳ Blocked on user credentials |

---

## 2. Completed Work

### 2.1 Django backend (replaces Express + MongoDB)
- [x] Scaffolded `backend/` project with a Python 3.13 virtualenv.
- [x] Dependencies: Django 6.1, DRF, SimpleJWT, django-allauth, django-cors-headers,
      drf-spectacular, python-dotenv, requests, requests-oauthlib.
- [x] Custom `User` model (`accounts.User`, email-based login, JSON preferences).
- [x] `Booking` model (FK → User, JSON `details`/`payment`, status/type enums).
- [x] SQLite database + all migrations applied.
- [x] `.env` auto-loaded via `python-dotenv` (shared with the Next.js frontend).

### 2.2 API endpoints (all under `/api/`, port 5050)
- [x] **Auth** — `POST /api/auth/register`, `login`, `logout`; `GET /api/auth/me`;
      `POST /api/auth/exchange`; `GET /api/auth/social-complete`.
- [x] **Social OAuth (django-allauth, real redirect flow)** — Google, GitHub,
      Facebook, Instagram, X/Twitter (`/accounts/<provider>/login/`).
- [x] **Users** — `GET/PUT /api/users/<id>`, `GET /api/users/<id>/bookings`.
- [x] **Bookings** — `GET/POST /api/bookings`, `GET/PUT/DELETE /api/bookings/<id>`
      (JWT-protected writes, filter by userId/status/type).
- [x] **Search** — `flights`, `hotels`, `trains`, `buses`, `cars`, `destinations`.
- [x] **Deals** — `GET /api/deals`, `GET /api/deals/<id>` (16 curated deals).
- [x] **Locations** — `GET /api/locations/search`.

### 2.3 Pagination (backend) ✅
- [x] `hotels` and `cars` return `results/total/page/pages/pageSize` (24 items each).
- [x] `deals` returns paginated results (16 items).

### 2.4 API documentation ✅
- [x] drf-spectacular OpenAPI 3.0 schema at `/api-docs.json` (18 endpoints).
- [x] Meaningful tags: **Auth, Users, Bookings, Search, Deals, Locations**.
- [x] Django-hosted Swagger UI at `http://localhost:5050/api-docs`.
- [x] Frontend `/api-docs` renders **Swagger UI** (swagger-ui-react), fetching the
      live schema from the Django backend.

### 2.5 Express cleanup
- [x] Deleted `server.js`, `lib/mongodb.js`, `lib/models/`, `lib/routes/`,
      `lib/middleware/`, `lib/swagger.json`, `lib/data/`.
- [x] Removed Express/Mongoose/next-auth deps from `package.json`.
- [x] `npm run api` now launches Django.

### 2.6 Frontend
- [x] Removed NextAuth → Django OAuth redirect flow.
- [x] Sign-in / sign-up converted to light theme + TravelHub branding.
- [x] Social sign-in handoff (`/auth/social-callback` → `/api/auth/exchange`).
- [x] New pages: **Car Rentals** (`/cars`), **Insurance** (`/insurance`),
      **Careers** (`/careers`), **Cart** (`/cart`).
- [x] Reduced hero/landing sections site-wide (~50%).
- [x] Deals page reverted to compact look.

### 2.7 Cart system ✅
- [x] `lib/cart.js` — `CartProvider` + `useCart()` (localStorage-backed).
- [x] `_app.jsx` wraps the app in `CartProvider`.
- [x] `/cart` page — items, quantity controls, remove, clear, order summary.
- [x] Navbar cart icon with item-count badge.

### 2.8 Add-to-cart buttons
- [x] Hotels page.
- [x] Car rentals page.
- [x] Flights, trains, buses, deals pages.

### 2.9 Bug fixes
- [x] Search "Search failed" errors — Django crash from stale
      `require_http_methods`/`JsonResponse` after DRF conversion.
- [x] CORS between frontend (3001) and backend (5050).
- [x] Careers page apostrophe syntax error that broke all pages.
- [x] Corrupted `node_modules` (axios) after interrupted install — restored.

---

## 3. Remaining Tasks (TODO)

1. [x] **Frontend pagination UI** — page controls on `pages/hotels.jsx`,
       `pages/cars.jsx`, and `pages/deals.jsx` (via new shared
       `components/Pagination.jsx`; backend already returns `page/pages/total`).
2. [x] **Apple Pay / Google Pay fix** — `pages/payment.jsx` now renders
       dedicated Apple Pay / Google Pay buttons under the "Digital Wallet"
       method, plus PayPal / Bank Transfer confirmation panels.
3. [x] **Add-to-cart** for flights, trains, buses, and deals pages.
4. [x] **End-to-end verification** — `npm run build` passes (all 23 pages),
       backend `manage.py check` clean, auth + social-login endpoints smoke-tested.

All functional tasks are complete. The only outstanding item is real OAuth
credentials (see Blockers below).

---

## 4. Blockers (need the user)

- **Real OAuth credentials** — `.env` still has placeholder
  `your-google-client-id`. Google sign-in shows `invalid_client` until a real
  client is created in [Google Cloud Console](https://console.cloud.google.com).
  Required redirect URI: `http://localhost:5050/accounts/google/login/callback/`.
- **Facebook / Instagram / X** OAuth require developer apps + app review.

### Social login handling (what was added)

- New `GET /api/auth/social-providers` endpoint reports which providers have real
  credentials configured (checks `your-*` placeholders).
- `pages/auth/signin.jsx` and `pages/auth/signup.jsx` now fetch that endpoint and
  render a **"Setup required"** badge on unconfigured providers instead of
  bouncing the user to Google's confusing `invalid_client` page. Clicking one
  shows an in-app message with the exact env vars + redirect URI.
- To enable Google sign-in: set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in
  `.env` (repo root), restart the backend, and add the redirect URI above to the
  Google Cloud Console OAuth client.

---

## 5. How to Run

```bash
# Backend (Django) — http://localhost:5050
cd backend
venv\Scripts\python.exe manage.py runserver 0.0.0.0:5050

# Frontend (Next.js) — http://localhost:3001
npm run dev
```

- Swagger UI: `http://localhost:5050/api-docs` (or frontend `/api-docs`)
- Schema: `http://localhost:5050/api-docs.json`

---

## 6. Production Build � Phase Log

### Phase 1 � Backend data model ?
- New apps: `catalog`, `content`, `engagement`, `integrations`.
- Models with indexes + DB constraints: Destination, Airline, FlightRoute, Hotel,
  HotelRoom, TrainRoute, BusRoute, CarModel, CarRental, Deal, Review, BlogPost,
  LegalDocument, NewsletterSubscriber, ContactMessage, GiftCard,
  GiftCardTransaction, CurrencyRate, ExternalApiLog; `bookings.Payment`.
- Full admin (list_display/filters/search/autocomplete/inlines).
- Seed commands: `manage.py seed_catalog` (37 destinations, 15 airlines, 29 flights,
  30 hotels, 15 train + 9 bus routes, 96 car rentals, 16 deals) and
  `manage.py seed_content` (6 real blog articles, 5 proper legal documents).

### Phase 2 � API completeness ?
- `search` + `deals` rewritten to be ORM-backed (no procedural generators),
  preserving the exact frontend JSON contract and pagination metadata.
- New endpoints: `/api/blog`, `/api/blog/<slug>`, `/api/legal`, `/api/legal/<slug>`,
  `/api/newsletter/subscribe`, `/api/contact`, `/api/giftcards` (+ detail/redeem),
  `/api/currency/rates`, `/api/currency/currencies`, `/api/weather`, `/api/providers`,
  `/api/health`, `/api/hotels/<id>`, `/api/destinations/<code>`.
- Integration layer (`integrations/services.py` + `providers.py`): uniform HTTP with
  timeouts, response caching, and an `ExternalApiLog` audit trail; live Frankfurter
  (FX) + Open-Meteo (weather/geocoding); optional Travelpayouts adapter.
- 35 endpoints, drf-spectacular schema clean (no warnings).

### Bug fix � stale JWT (fixed)
- A leftover token from the old Express backend was sent on every request, and DRF
  returns 401 for an invalid token even on public endpoints ? "No deals found" and
  Swagger "Fetch error Unauthorized".
- Added `lib/auth.js` (decode/expiry checks + `clearAuth`); `lib/api.js` now only
  sends valid tokens and transparently clears + retries anonymously on 401 (excluding
  auth endpoints); `/api-docs` no longer sends credentials to the public schema fetch.

### Phase 3 � Security & rate limiting ?
- Env-driven `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`.
- Security headers: SSL redirect, HSTS, secure/HttpOnly/SameSite cookies, nosniff,
  frame DENY, referrer policy, proxy SSL header (env-toggleable for local HTTP).
- Scoped throttling (`config/throttling.py`): global burst + `auth` 30/h,
  `search` 1000/h, `write` 120/h, `live` 240/h.
- Unified error envelope (`config/exceptions.py`): `{error, detail, status}`.
- Structured logging; cache switches to Redis when `REDIS_URL` is set.
- Fixed a real bug: `MAILERS` is not a Django setting ? replaced with env-driven
  `EMAIL_BACKEND` + `DEFAULT_FROM_EMAIL` (was silently defaulting to SMTP).

### Phase 4 � Frontend real pages ?
- Data-driven, modern pages: `/blog` + `/blog/[slug]`, `/currency`, `/giftcards`,
  `/maps` (OSM/Leaflet + live flights), and legal pages `/terms` `/privacy`
  `/refund` `/cookies` (rendered from the API).
- Shared components: `Markdown`, `PageShell`, `LegalDocument`.
- Wired real forms: support ? `POST /api/contact`; deals newsletter ?
  `POST /api/newsletter/subscribe`.
- Consolidated `/help` + `/contact` ? `/support` via `next.config.js` redirects;
  footer links fixed; added Cookie Policy.
- Removed orphaned, inaccurate `types/api.d.ts` (no tsconfig; wrong shapes).

### Phase 5 � Docker, deploy & CI/CD ?
- Hardened `backend/Dockerfile` (non-root, `curl` healthcheck) + entrypoint that
  runs `migrate` + `collectstatic` then Gunicorn.
- `docker-compose.yml`: Postgres + Redis (health-gated) + backend + frontend.
- `render.yaml` blueprint (Docker API on Render) + Neon Postgres via `POSTGRES_*`.
- `netlify.toml` fixed (Next.js plugin, env-driven API URL) + `vercel.json`.
- `.github/workflows/ci.yml` � backend check/migrations/tests + frontend build.
- `.gitattributes` (LF for shell/Docker), `.env.example` extended; `.gitignore`
  now ignores `.env`, logs and Django artifacts.

### Phase 6 � Documentation ?
- `docs/BACKEND.md` (data model, ORM, REST, CRUD, security, throttling,
  integrations, Docker, CI/CD, AWS), `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`.

### Phase 7 � Repo hygiene ?
- README rewritten (stack, quickstart, config, API map, docs links).

### Amadeus fix
- Amadeus self-service was decommissioned. Replaced with real, keyless **OpenSky**
  live-flight data (`/api/flights/live`), plus the provider layer for Frankfurter,
  Open-Meteo and optional Travelpayouts.
