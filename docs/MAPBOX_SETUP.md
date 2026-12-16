# Mapbox GL JS — Configuration & 3D Maps

This branch (`feature/3d-maps`) adds interactive 3D maps (Mapbox GL JS v3.7)
with a Royal Blue theme, price pins, transport-mode tabs, and a canvas fallback.

## 1. Get a Mapbox token

1. Sign in at https://account.mapbox.com
2. Create (or open) an access token with the **Public** scope (starts with `pk.`).
3. Copy the token.

## 2. Configure it

The token is loaded strictly from environment config — never hard-coded in
components. Set **one** of these:

```env
# Next.js
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1Ijoi...

# Vite
VITE_MAPBOX_ACCESS_TOKEN=pk.eyJ1Ijoi...

# Server / runtime
MAPBOX_ACCESS_TOKEN=pk.eyJ1Ijoi...
```

Where to put it:

- **Local:** add `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=...` to the repo-root `.env`
  (already ignored by git), then restart `npm run dev`.
- **Netlify:** Site settings → Environment variables →
  `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` (build + deploy contexts), then redeploy.
- **Docker:** add `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` to the `frontend` service
  build args/environment in `docker-compose.yml`.

`lib/mapbox.js` reads `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`, then
`VITE_MAPBOX_ACCESS_TOKEN`, then `MAPBOX_ACCESS_TOKEN`.

## 3. Where the maps live

- Page: `/3d-maps` (Navbar → Explore → 3D Maps).
- Component: `components/mapbox/Mapbox3D.jsx`
- Fallback: `components/mapbox/IsometricFallback.jsx` (renders a 2D isometric
  `<canvas>` when WebGL or the token is unavailable, so the map never goes blank).

The maps use a Style Spec v8 config with **local GeoJSON sources only** (water
polygons, roads, `fill-extrusion` buildings, Royal Blue dashed route arcs), so
they do not depend on remote vector tiles.

## 4. Backend map pins

`GET /api/v1/geo/pins/` returns a GeoJSON `FeatureCollection` of destination
pins, with optional filters:

```
?bbox=minLng,minLat,maxLng,maxLat
?lat=51.47&lng=-0.45&radius_km=200
```

The local SQLite build uses an in-Python equivalent of `ST_MakeEnvelope` /
`ST_DWithin`. When Postgres + PostGIS is enabled, replace it with a spatial
query (SRID 4326, GIST index) for the same contract.

## 5. Paystack / Flutterwave

The 3D booking sheet exposes Paystack (Card, Bank, USSD) and Flutterwave (Card,
Wallet, Transfer). The main checkout (`/booking/[offerId]`) also lists them as
payment methods. Wiring real gateway calls is out of scope here — set provider
keys as environment variables and call the gateway SDKs in the checkout flow.
