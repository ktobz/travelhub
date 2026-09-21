# TravelHub Backend — Technical Deep Dive

A production-shaped Django REST API powering the TravelHub booking platform:
PostgreSQL, JWT + social auth, an ORM-first data layer, pluggable third‑party
providers, rate limiting, security hardening, Docker and CI/CD.

---

## 1. Stack

| Layer | Technology |
|---|---|
| Language | Python 3.13 |
| Framework | Django 6.1 + Django REST Framework 3.18 |
| Auth | `djangorestframework-simplejwt` (JWT) + `django-allauth` (social OAuth) |
| Database | PostgreSQL 16 (prod/Docker) · SQLite (zero-config local fallback) |
| Schema/doc | `drf-spectacular` (OpenAPI 3.0 + Swagger UI) |
| Serving | Gunicorn (WSGI) behind WhiteNoise for static assets |
| Cache | Redis (when `REDIS_URL` set) else LocMem |
| Container | Docker (multi-stage-ish, non-root, healthcheck) |
| CI/CD | GitHub Actions → Render (API) + Netlify/Vercel (web) |

---

## 2. Project layout

```
backend/
├── config/            # project: settings, root urls, throttling, exceptions
│   ├── settings.py    # env-driven, single settings module
│   ├── urls.py        # /api/* aggregation + Swagger
│   ├── throttling.py  # scoped DRF throttle classes
│   └── exceptions.py  # unified error envelope
├── accounts/          # custom User, auth endpoints, social hand-off
├── bookings/          # Booking + Payment models, booking CRUD
├── catalog/           # destinations, airlines, flights, hotels, trains, buses, cars, deals, reviews
├── content/           # blog posts + versioned legal documents
├── engagement/        # newsletter, contact messages, gift cards
├── integrations/      # third-party provider adapters + FX cache + audit log
├── search/            # search endpoints + presenters (model → API contract)
├── deals/             # deals listing endpoints
├── locations/         # location autocomplete
├── Dockerfile
├── docker-entrypoint.sh
└── requirements.txt
```

**Why multiple apps?** Django apps are bounded contexts. `catalog` owns inventory,
`content` owns editorial, `engagement` owns inbound interactions, `integrations`
owns outbound calls. This keeps imports acyclic and each app independently
testable — a core Django idiom.

---

## 3. Data model & schema

All catalog models inherit `TimeStampedModel` (abstract) for `created_at`
(indexed) and `updated_at`. Integrity is enforced **in the database**, not just in
application code.

### 3.1 Tables (highlights)

| Model | Key columns | Constraints / indexes |
|---|---|---|
| `Destination` | `code` (unique IATA), `icao_code`, `city+country`, `lat/lng`, `featured` | `UNIQUE(code)`, `UNIQUE(city,country)`, index `(country,city)` |
| `Airline` | `iata_code` unique | — |
| `FlightRoute` | FK airline/origin/destination, `flight_number`, `base_price`, `rating` | `UNIQUE(airline,flight_number)`, `CHECK(base_price>=0)`, idx `(origin,destination)`, `(active,base_price)` |
| `Hotel` / `HotelRoom` | FK destination/hotel, `stars`, `rating`, `price_per_night` | `UNIQUE(destination,name)`, `UNIQUE(hotel,name)`, `CHECK(price>=0)`, idx `(destination,price)` |
| `TrainRoute` / `BusRoute` | FK origin/destination, `base_price`, `rating` | idx `(origin,destination)` |
| `CarModel` / `CarRental` | FK model/destination, `price_per_day` | `UNIQUE(make,model)`, `UNIQUE(company,car_model,destination)` |
| `Deal` | `slug` unique, `category`, `original_price`, `discounted_price` | `CHECK(discounted<=original)`, idx `(category,active)` |
| `Review` | `target_type`, `target_id`, `rating` | idx `(target_type,target_id)` |
| `Booking` | FK user, `type`, `status`, `total_price`, JSON `details`/`payment` | idx `(user,-created_at)`, `(status)`, `(type)` |
| `Payment` | FK booking, `provider`, `amount`, `status`, `reference` | idx `(booking,status)` |
| `BlogPost` / `LegalDocument` | `slug` unique, `body`, `published_at`/`version` | idx `(is_published,published_at)` |
| `NewsletterSubscriber` | `email` unique, `is_active` | — |
| `ContactMessage` | `name`, `email`, `subject`, `message`, `status`, `ip_address` | — |
| `GiftCard` / `GiftCardTransaction` | `code` unique, `balance`, ledger rows | `CHECK(balance>=0)` |
| `CurrencyRate` | `base`,`quote`,`rate`,`rate_date`,`source` | `UNIQUE(base,quote,rate_date)` |
| `ExternalApiLog` | `provider`,`endpoint`,`status_code`,`latency_ms`,`success` | idx `(provider,success)` |

### 3.2 Why these tables exist

- **Normalized catalog** (Destination FK'd from hotels/routes) avoids duplicated
  city/country strings and lets a single destination power flights, hotels, cars,
  trains, buses and maps.
- **`FlightRoute` vs live provider**: our table is the *fallback inventory*; the
  provider layer (section 8) enriches or replaces it. Keeping the schema stable
  means the UI never breaks when a provider is down.
- **`Payment` as an append-only ledger** (separate from `Booking.payment` JSON)
  gives auditable, queryable transactions.
- **`ExternalApiLog`** makes third-party health observable without a separate
  metrics stack.
- **`GiftCard` + `GiftCardTransaction`** model money as a balance plus immutable
  ledger entries — never a mutable running total you can't reconcile.

---

## 4. ORM (object-relational mapping)

The ORM is the only data-access path; there is **no raw SQL in app code** (the
health check issues `SELECT 1` via a cursor, deliberately, to test connectivity).

Patterns used:

```python
# Filtering + ordering + eager loading to avoid N+1:
qs = (Hotel.objects.filter(active=True, destination=destination)
      .select_related('destination')          # FK join in one query
      .order_by('price_per_night'))

# Aggregation for "from price" badges:
from django.db.models import Min
cheapest = destination.hotels.filter(active=True).aggregate(p=Min('price_per_night'))['p']

# Idempotent upserts in seeds (no duplicates on re-run):
Destination.objects.update_or_create(code=loc['code'], defaults={...})

# Atomic multi-write with row locking (gift-card redemption):
with transaction.atomic():
    card = GiftCard.objects.select_for_update().get(code__iexact=code)
    card.balance -= amount
    card.save(update_fields=['balance', 'status', 'updated_at'])
```

**Migrations** are the schema's source control: every model change produces a
checked-in migration, and CI fails if `makemigrations --check` is dirty.

---

## 5. REST API design

Resource-oriented URLs, JSON in/out, standard verbs and status codes.

- `GET` list/retrieve, `POST` create, `PUT` update, `DELETE` remove.
- Status codes: `200` read/update, `201` create, `400` validation, `401` bad/expired
  token, `403` forbidden, `404` missing, `429` throttled, `503` upstream provider down.
- **Pagination**: `?page=&pageSize=` → `{ results|deals|posts, total, page, pages, pageSize }`.
- **Filtering**: `?city=`, `?category=`, `?status=`, `?userId=`, `?q=`.
- Versioning strategy: additive-only response fields; breaking changes would move
  under `/api/v2/`.

### Endpoint map (35 operations)

```
Auth        POST /api/auth/register|login|logout|exchange   GET /api/auth/me
            GET  /api/auth/social-providers                 GET /accounts/<provider>/login/
Users       GET|PUT /api/users/<id>                         GET /api/users/<id>/bookings
Bookings    GET|POST /api/bookings                          GET|PUT|DELETE /api/bookings/<id>
Catalog     GET /api/hotels/<id>                            GET /api/destinations/<code>
Search      GET /api/search/flights|hotels|trains|buses|cars   GET /api/destinations
Deals       GET /api/deals                                  GET /api/deals/<id>
Content     GET /api/blog  /api/blog/<slug>                 GET /api/legal  /api/legal/<slug>
Engagement  POST /api/newsletter/subscribe  /api/contact
            POST /api/giftcards   GET /api/giftcards/<code>  POST /api/giftcards/<code>/redeem
Integrations GET /api/currency/rates|currencies  /api/weather  /api/flights/live
            GET /api/providers   /api/health
```

Interactive docs: `http://localhost:5050/api-docs` (Django) and `/api-docs` (web).

---

## 6. CRUD lifecycle example — a booking

1. **Create** `POST /api/bookings` (JWT, `IsAuthenticatedOrReadOnly`):
   validates `type ∈ {flight,hotel,train,bus,car,deal}`, `details`, `totalPrice`;
   rejects creating bookings for another user (`403`); persists `Booking` + a
   `Payment` row; returns `201 {message, booking}`.
2. **Read** `GET /api/bookings?userId=&status=` or `GET /api/bookings/<id>`.
3. **Update** `PUT /api/bookings/<id>` — owner-only; validates the status enum;
   merges `payment` JSON.
4. **Delete** `DELETE /api/bookings/<id>` — owner-only; returns a message.

---

## 7. Serializers vs. presenters

- **DRF serializers** are used where the wire shape maps 1:1 to a model
  (`Booking`, `BlogPost`, `LegalDocument`, `ContactMessage`, `GiftCard`).
- **Presenters** (`search/presenters.py`) map models to the *frontend contract*
  (e.g. `price` string + `priceValue` number + `originalPrice`) and handle Python
  keyword collisions (`from`/`to`). This separates persistence shape from API shape.

---

## 8. Integrations layer (real, pluggable providers)

`integrations/services.py` is the single outbound HTTP path: timeouts, response
caching, and an audit row per call. `integrations/providers.py` exposes adapters.

| Provider | Data | Key | Notes |
|---|---|---|---|
| **Frankfurter** | Live FX (205 currencies) | none | `/api/currency/*` |
| **Open-Meteo** | Live weather + geocoding | none | `/api/weather` |
| **OpenSky Network** | Live aircraft positions | none | `/api/flights/live` |
| **Travelpayouts** | Flight price data | `TRAVELPAYOUTS_TOKEN` | enriches flight search |

Design rules: *fail soft* (raise `ProviderError`, endpoints return `503` or fall
back), *cache aggressively* (FX 1h, weather 30m, live flights 60s), and *never let
logging break a request*. The Amadeus self-service portal was decommissioned, so
the layer is provider-agnostic — swapping in Amadeus Enterprise or another vendor
is a new adapter, not a rewrite.

---

## 9. Authentication & authorization

- **JWT** (HS256, key from `JWT_SECRET`): access 7d / refresh 30d, `Bearer` header.
  `POST /api/auth/login|register` issue tokens; `/api/auth/me` requires them.
- **Social OAuth** via django-allauth (`/accounts/<provider>/login/`). On callback
  the backend mints a one-time code, redirects to the SPA, which exchanges it at
  `POST /api/auth/exchange` for a JWT.
- **Authorization** is per-view: public reads use `AllowAny`; writes use
  `IsAuthenticatedOrReadOnly`; ownership is checked explicitly (`booking.user_id == request.user.id`).
- **Client resilience**: the SPA only sends non-expired tokens and, on `401`,
  clears the token and retries anonymously (see `lib/auth.js`, `lib/api.js`).

---

## 10. Security & rate limiting

- **Transport**: `SECURE_SSL_REDIRECT`, HSTS (`SECURE_HSTS_SECONDS`), secure
  cookies, `SECURE_PROXY_SSL_HEADER` for Render/AWS proxies — all env-driven so
  local HTTP still works.
- **Headers**: `X_FRAME_OPTIONS=DENY`, `SECURE_CONTENT_TYPE_NOSNIFF`,
  `SECURE_REFERRER_POLICY=same-origin`, HttpOnly + SameSite session cookies.
- **CORS/CSRF**: explicit allow-lists via `CORS_ALLOWED_ORIGINS` and
  `CSRF_TRUSTED_ORIGINS`.
- **Throttling** (`config/throttling.py`): global burst (anon `2000/h`, user
  `10000/h`) plus scoped buckets — `auth 30/h` (brute-force), `search 1000/h`,
  `write 120/h` (forms/gift cards), `live 240/h` (provider fan-out).
- **Password** minimum-length validator; JSON-only bodies; DRF escaping.
- **Unified error envelope** (`config/exceptions.py`) prevents leaking internals:
  `{error, detail, status}`.

---

## 11. Configuration

One env-driven `settings.py` (12-factor). Switches: `POSTGRES_DB` selects Postgres
vs SQLite; `REDIS_URL` selects Redis vs LocMem; `DJANGO_DEBUG` + `SECURE_*` select
dev vs prod. No secrets in code; `.env` is git-ignored, `.env.example` documents
every variable.

---

## 12. Docker & runtime

- `backend/Dockerfile`: Python 3.13-slim, non-root user, `curl` healthcheck on
  `/api/health`, Gunicorn with 3 workers.
- `backend/docker-entrypoint.sh`: runs `migrate` + `collectstatic` then `exec`s
  Gunicorn (LF line endings enforced via `.gitattributes`).
- `docker-compose.yml`: `db` (Postgres 16 + `pg_isready`), `redis`, `backend`,
  `frontend` (Next.js) with health-gated `depends_on`.

---

## 13. CI/CD

`.github/workflows/ci.yml` on every push/PR:
- **Backend job**: install deps → `check --deploy` → `makemigrations --check` →
  `migrate` + seed + `test`.
- **Frontend job**: `npm ci` → `npm run build`.
Deployment: Render auto-deploys `travelhub-api` from `render.yaml`; Netlify/Vercel
build the web app. Secrets live in each platform's dashboard.

---

## 14. AWS deployment path (enterprise)

Same image, different compute:
- **Compute**: AWS App Runner (simplest, scales from the image) or ECS Fargate
  behind an ALB.
- **Database**: RDS for PostgreSQL (Multi-AZ) — reuse the `POSTGRES_*` env vars.
- **Cache**: ElastiCache for Redis (`REDIS_URL`).
- **Secrets**: AWS Secrets Manager → injected as env vars.
- **Static/media**: S3 + CloudFront (swap WhiteNoise storage for `django-storages`).
- **Observability**: CloudWatch Logs (container stdout) + Container Insights.
- **CI/CD**: GitHub Actions `aws-actions/configure-aws-credentials` →
  `ecr` push → `ecs update-service` (or `apprunner` service update).

---

## 15. Verification

```bash
cd backend
venv\Scripts\python.exe manage.py check            # no issues
venv\Scripts\python.exe manage.py test             # test suite
venv\Scripts\python.exe manage.py seed_catalog     # idempotent inventory
venv\Scripts\python.exe manage.py seed_content     # blog + legal
# schema: http://localhost:5050/api-docs.json (35 operations, zero warnings)
```
