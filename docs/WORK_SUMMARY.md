# TravelHub — Complete Work Summary

A full-stack travel booking platform: **Django REST Framework** API (PostgreSQL,
JWT + social auth, OpenAPI/Swagger) + **Next.js** frontend, live third-party data,
Docker, CI/CD, and deployment blueprints.

```
web ▸ http://localhost:3001    api ▸ http://localhost:5050    docs ▸ /api-docs
```

---

## 1. Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (React 18), Tailwind CSS, Context API, axios, Swagger UI |
| Backend | Django 6.1, DRF, SimpleJWT (JWT), django-allauth (social) |
| Database | PostgreSQL 16 (Docker/Neon) · SQLite (local fallback) |
| Cache | Redis (when `REDIS_URL` set) · LocMem default |
| Live data | Frankfurter (FX), Open-Meteo (weather/geocoding), OpenSky (live flights), Travelpayouts (fares, optional) |
| Docs | drf-spectacular → OpenAPI 3.0 (35 operations, 0 warnings) |
| Ops | Docker, Gunicorn, WhiteNoise, GitHub Actions |

---

## 2. Phases delivered

### Phase 1 — Data model
- New apps: `catalog`, `content`, `engagement`, `integrations` (+ `bookings.Payment`).
- 20+ models with DB integrity: unique + check constraints (`price>=0`,
  `discounted<=original`, `balance>=0`), composite indexes, timestamps.
- Full Django admin (list/filter/search/autocomplete/inlines).
- Idempotent seeds: `seed_catalog` (37 destinations, 15 airlines, 29 flights,
  30 hotels, 15 train + 9 bus routes, 96 car rentals, 16 deals) and
  `seed_content` (6 blog posts, 5 legal documents).

### Phase 2 — API completeness
- `search` + `deals` rewritten to ORM (no procedural generators), keeping the
  exact frontend JSON contract + pagination metadata.
- New endpoints: `/api/blog`, `/api/blog/<slug>`, `/api/legal`, `/api/legal/<slug>`,
  `/api/newsletter/subscribe`, `/api/contact`, `/api/giftcards` (+ detail/redeem),
  `/api/currency/rates|currencies`, `/api/weather`, `/api/flights/live`,
  `/api/providers`, `/api/health`, `/api/hotels/<id>`, `/api/destinations/<code>`.
- Integration layer (`integrations/services.py` + `providers.py`): timeouts,
  caching, `ExternalApiLog` audit trail.

### Phase 3 — Security & rate limiting
- Env-driven `ALLOWED_HOSTS` / `CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS`.
- SSL redirect, HSTS, secure/HttpOnly/SameSite cookies, nosniff, frame DENY.
- Scoped throttling: `auth 30/h`, `search 1000/h`, `write 120/h`, `live 240/h`
  + global burst.
- Unified error envelope `{error, detail, status}`; structured logging.
- **Bug fixed:** `MAILERS` → env-driven `EMAIL_BACKEND` (was silently SMTP).

### Phase 4 — Frontend (data-driven, no mock)
- New pages: `/blog` + `/blog/[slug]`, `/currency` (live FX), `/giftcards`,
  `/maps` (OSM/Leaflet + live aircraft), legal pages `/terms` `/privacy`
  `/refund` `/cookies`.
- Shared components: `Markdown`, `PageShell`, `LegalDocument`.
- Real forms: support → `/api/contact`; newsletter → `/api/newsletter/subscribe`.
- `/help`+`/contact` → `/support` redirects; footer fixed.
- **Bug fixed:** stale JWT → `401` on public endpoints ("No deals found" /
  Swagger "Fetch error") — `lib/auth.js` + `lib/api.js` clear-and-retry.

### Phase 5 — Docker, deploy, CI/CD
- Hardened `backend/Dockerfile` (non-root, healthcheck) + entrypoint.
- `docker-compose.yml` (Postgres + Redis + backend + frontend).
- `render.yaml` (Render) + Neon Postgres; fixed `netlify.toml` + `vercel.json`;
  `.github/workflows/ci.yml`; `.gitattributes`.

### Phase 6 — Documentation
- `docs/BACKEND.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`,
  `docs/OAUTH_SETUP.md`, `docs/X_SIGNIN_FIX.md`.

### Phase 7 — Repo hygiene
- `.gitignore` protects `.env`/logs/db; README rewritten.

---

## 3. Authentication (final state)

| Provider | Flow | Status |
|---|---|---|
| Email/password | JWT (register/login) | ✅ |
| Google | custom Authorization Code (`/api/auth/google`) | ✅ live — creds set + console redirect URI `http://localhost:5050/api/auth/google/callback` |
| GitHub | django-allauth | ✅ live (client ID + secret set) — **OFF-LIMITS** |
| X / Twitter | `twitter_oauth2` (OAuth 2.0 + PKCE) | ✅ live — **OFF-LIMITS** |
| Facebook | django-allauth (`email, public_profile`) | ⏳ needs credentials |
| Instagram | django-allauth (`user_profile, user_media`) | ⏳ needs credentials |

Notes:
- **Email synthesis** for providers that don't return email (X, Instagram) in
  `accounts/adapters.py` (`<provider>-<uid>@social.travelhub.com`).
- **Rules** (in `AGENTS.md`): GitHub and X sign-in are permanently off-limits.

---

## 4. The Amadeus situation

Amadeus' self-service portal was decommissioned. Replaced with a
provider-agnostic adapter layer: live flights (OpenSky, keyless), FX (Frankfurter),
weather (Open-Meteo), and optional Travelpayouts fares.

---

## 5. Verification

- `manage.py check` ✅ · `manage.py test` 7/7 ✅ · `makemigrations --check` ✅
- OpenAPI schema: 35 operations, 0 warnings ✅
- `npm run build`: 30 routes, success ✅
- Live: FX, weather, OpenSky flights, GitHub redirect, X redirect + PKCE ✅
- Write flows: newsletter/contact/gift-card issue+redeem (over-redeem → 400) ✅

---

## 6. Known limitations

1. Live bookable fares need an approved/paid provider (Travelpayouts token, Duffel, etc.).
2. Facebook / Instagram credentials pending.
3. ~~Google console redirect URI still needs the exact value registered.~~ Fixed:
   the sign-in UI now uses the custom `/api/auth/google` start route, whose
   `redirect_uri` matches the URI registered in Google Cloud Console.
4. Redis optional for global throttling across workers.
