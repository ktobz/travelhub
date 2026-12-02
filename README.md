# TravelHub — Full-Stack Travel Booking Platform

A production-shaped travel booking application: a **Django REST Framework** API
(PostgreSQL, JWT + social auth, OpenAPI) with a **Next.js** frontend, live
third-party data integrations, Docker, and CI/CD.

```
web  ▸ http://localhost:3001      api ▸ http://localhost:5050
docs ▸ http://localhost:5050/api-docs   ·   web docs ▸ http://localhost:3001/api-docs
```

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (React 18), Tailwind CSS, Context API, axios, Swagger UI |
| Backend | Django 6.1, Django REST Framework, SimpleJWT, django-allauth |
| Database | PostgreSQL 16 (prod/Docker) · SQLite (local fallback) |
| Cache | Redis (optional) · LocMem (default) |
| Integrations | Frankfurter (FX), Open-Meteo (weather), OpenSky (live flights), Travelpayouts (fares, optional) |
| Docs | drf-spectacular → OpenAPI 3.0 + Swagger UI |
| Ops | Docker, Gunicorn, WhiteNoise, GitHub Actions, Render + Neon + Netlify/Vercel |

## Features

- **Search & booking** — flights, hotels, trains, buses, cars, deals (ORM-backed).
- **Auth** — email/password (JWT) + Google/GitHub/Facebook/Instagram/X social OAuth.
- **Cart & checkout** — persistent cart, payment methods incl. Apple Pay / Google Pay.
- **Content** — travel blog + versioned legal documents (Terms, Privacy, Cookie, Refund, Acceptable Use).
- **Engagement** — newsletter signup, contact/support messages, gift cards (issue/redeem with a ledger).
- **Live data** — currency converter, interactive map with real-time aircraft, weather.
- **Hardening** — scoped rate limiting, security headers, unified error envelope.

## Quick start (local)

```bash
# 1. Backend
cd backend
python -m venv venv
venv\Scripts\activate            # Windows  (source venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_catalog    # curated inventory
python manage.py seed_content    # blog posts + legal docs
python manage.py runserver 0.0.0.0:5050

# 2. Frontend (new terminal, repo root)
npm install
npm run dev                      # http://localhost:3001
```

## Quick start (Docker)

```bash
cp .env.example .env             # optional: fill provider keys
docker compose up --build        # db + redis + backend + frontend
```

## Configuration

Copy `.env.example` → `.env`. Everything is env-driven; no secrets in code.
Key variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:5050
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3001
DJANGO_SECRET_KEY=change-me
JWT_SECRET=change-me
# Database (Docker/Postgres; omit for SQLite)
POSTGRES_DB=travelhub
POSTGRES_USER=travelhub
POSTGRES_PASSWORD=travelhub
POSTGRES_HOST=localhost
# Optional live providers
TRAVELPAYOUTS_TOKEN=
```

Live FX (Frankfurter), weather (Open-Meteo) and live flights (OpenSky) need **no**
key. `GET /api/providers` reports what's configured.

## API

- Swagger UI: `http://localhost:5050/api-docs`
- OpenAPI JSON: `http://localhost:5050/api-docs.json` (35 operations)

```
auth        register · login · logout · me · exchange · social-providers
users       get/update profile · bookings
bookings    list · create · get · update · cancel
search      flights · hotels · trains · buses · cars · destinations
catalog     hotel detail · destination detail
deals       list · detail
content     blog · blog/<slug> · legal · legal/<slug>
engagement  newsletter · contact · giftcards (+ redeem)
integrations currency · weather · flights/live · providers · health
```

## Project structure

```
backend/            Django project (apps: accounts, bookings, catalog, content,
                    engagement, integrations, search, deals, locations)
components/         React components (incl. Markdown, Pagination, PageShell)
pages/              Next.js routes
lib/                api client, auth helpers, cart
docs/               BACKEND.md · ARCHITECTURE.md · DEPLOYMENT.md
docker-compose.yml  local full stack
render.yaml         Render blueprint (API)
```

## Documentation

- [`docs/BACKEND.md`](docs/BACKEND.md) — data model, ORM, REST design, security, integrations, Docker, CI/CD, AWS.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system overview and request lifecycles.
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Render + Neon + Netlify/Vercel (and AWS).

## Testing

```bash
cd backend && venv\Scripts\python.exe manage.py test
npm run build      # frontend production build
```

## License

MIT

## Social sign-in setup
See [`docs/OAUTH_SETUP.md`](docs/OAUTH_SETUP.md) for step-by-step Google, GitHub, Facebook, Instagram and X/Twitter OAuth configuration (callback URLs, scopes, and `.env` variables).
