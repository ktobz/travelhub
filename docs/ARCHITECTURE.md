# Architecture

## System overview

```
                    ┌────────────────────────────┐
  Browser  ───────▶ │  Next.js (pages/, components)│
                    │  SSR + client fetch (axios)  │
                    └───────────┬─────────────────┘
                                │ HTTPS/JSON (CORS allow-list)
                                ▼
                    ┌────────────────────────────┐
                    │  Django REST Framework      │
                    │  · JWT + django-allauth     │
                    │  · throttling + exceptions  │
                    │  · drf-spectacular (OpenAPI)│
                    └───┬───────────┬─────────────┘
                        │           │
        ┌───────────────▼──┐   ┌────▼─────────────────────────┐
        │ PostgreSQL (Neon)│   │ integrations layer           │
        │ catalog/content/ │   │ Frankfurter · Open-Meteo     │
        │ engagement/...   │   │ OpenSky · Travelpayouts      │
        └──────────────────┘   │ (+ cache + ExternalApiLog)   │
                               └──────────────────────────────┘
```

## Request lifecycle (read)

1. Next.js page mounts → `lib/api.js` attaches a valid JWT (if any).
2. FastAPI-agnostic Django middleware chain runs (CORS → security → sessions →
   auth → CSRF → messages).
3. Throttle classes check the anon/user bucket + any scoped bucket (search/write/…).
4. View queries the ORM (`select_related`), maps models via presenters/serializers.
5. Response returns the standard pagination envelope.

## Request lifecycle (write, e.g. booking)

1. `POST /api/bookings` with `Authorization: Bearer <jwt>`.
2. `IsAuthenticatedOrReadOnly` → must be authenticated.
3. View validates payload, checks ownership, writes `Booking` (+ `Payment`) in a
   transaction; returns `201`.
4. Errors flow through `config/exceptions.py` → `{error, detail, status}`.

## Frontend map

| Route | Data source |
|---|---|
| `/` | `/api/destinations`, `/api/deals` |
| `/flights` `/trains` `/buses` `/cars` `/hotels` | `/api/search/*` |
| `/deals` | `/api/deals` (+ newsletter POST) |
| `/blog`, `/blog/[slug]` | `/api/blog`, `/api/blog/<slug>` |
| `/currency` | `/api/currency/rates`, `/currencies` |
| `/maps` | `/api/destinations` + `/api/flights/live` |
| `/giftcards` | `/api/giftcards` (+ redeem) |
| `/support` | `/api/contact` |
| `/terms` `/privacy` `/refund` `/cookies` | `/api/legal/<slug>` |
| `/api-docs` | `/api-docs.json` (Swagger UI) |

## Cross-cutting concerns

- **Auth**: JWT access tokens; social login hand-off via one-time codes.
- **Resilience**: providers fail soft; the UI degrades to catalog data.
- **Security**: env-driven headers, allow-lists, throttling, unified errors.
- **Config**: single 12-factor `settings.py`.
- **Ops**: health endpoint, Docker healthcheck, structured logs, CI on every push.
