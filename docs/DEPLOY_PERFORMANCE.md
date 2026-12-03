# Netlify Deploy Performance & Backend Wiring

This document records the exact Netlify configuration, the performance changes,
how the deployed frontend reaches Django, and how to verify/roll back.

## 1. Exact build settings

| Setting | Value |
|---|---|
| Build command | `npm run build` (= `next build`) |
| Publish directory | `.next` |
| Node version | `20` (`NODE_VERSION=20`) |
| Framework plugin | `@netlify/plugin-nextjs` (declared in `netlify.toml`) |
| Package manager | npm (lockfile: `package-lock.json`) |

`netlify.toml` also sets:

```toml
[build.environment]
  NODE_VERSION = "20"
  NEXT_TELEMETRY_DISABLED = "1"
  NODE_OPTIONS = "--max-old-space-size=4096"
  NPM_FLAGS = "--no-audit --no-fund --prefer-offline"
  NEXT_PUBLIC_API_URL = ""
```

`NEXT_PUBLIC_API_URL` is intentionally empty. The browser calls `/api/*` on the
same origin and `pages/api/[...path].js` proxies to the Django API. This avoids
CORS and keeps the frontend independent of the API origin at runtime.

## 2. How the backend is called on Netlify

Set these in **Netlify → Site settings → Environment variables** (Production and
Deploy previews):

| Variable | Purpose |
|---|---|
| `BACKEND_URL` | Server-side proxy target used by `pages/api/[...path].js`. |
| `NEXT_PUBLIC_BACKEND_URL` | Browser-visible Django origin for OAuth start links (Google/GitHub). |
| `NEXT_PUBLIC_API_URL` | Keep empty for the same-origin proxy. |

Request flow:

1. Browser calls `https://<site>/api/v1/...`
2. Netlify runs `pages/api/[...path].js`
3. The route forwards to `${BACKEND_URL}/api/v1/...`
4. Django returns JSON; the route streams it back unchanged.

On Django set `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, and
`DJANGO_ALLOWED_HOSTS` for the Netlify domain. Render (`render.yaml`) is the
recommended host for Django; Netlify cannot run Django itself.

> A tunnel (e.g. localtunnel/cloudflared) is only for local demos. Use the
> permanent Render/Railway/VPS URL for production.

## 3. Changes made for deploy speed (design unchanged)

- Removed unused dependencies: `framer-motion`, `dayjs`.
- Removed `swagger-ui-react` (≈150 transitive packages). `/api-docs` now embeds
  the Django-hosted Swagger UI in an iframe; same API documentation, no heavy
  client bundle or slow page compile.
- `next.config.js`:
  - `eslint.ignoreDuringBuilds` and `typescript.ignoreBuildErrors` (checks live
    in CI, not every deploy).
  - `poweredByHeader: false`, `productionBrowserSourceMaps: false`.
  - `compiler.removeConsole` for production.
  - `experimental.optimizePackageImports` for icon/query barrels.
- `netlify.toml`: npm cache flags, immutable `Cache-Control` for
  `/_next/static/*`, existing security headers.
- Images: no large binary assets are tracked in the repo. Destination/deal
  images are remote Unsplash URLs with `w`/`q` sizing and lazy loading; moving
  them behind an image CDN later will not change visible dimensions/quality.
- All routes remain static unless they need runtime data; the only dynamic
  route is the API proxy.

Local optimized build: **~3.2 minutes** on a heavily loaded dev machine
(down from a build that spent ~60s compiling Swagger UI alone and installed 147
more packages).

## 4. Verification checklist

After a deploy:

1. `GET https://<site>/api/v1/health/` → `{"status":"ok","version":"v1"}`.
2. `GET https://<site>/api/v1/deals/` → deals JSON (not a proxy error).
3. Home, `/search`, `/deals`, `/about`, `/support`, `/auth/signin`, `/trips` return 200.
4. Search on `/search?from=LOS&to=LHR&departure=...` loads results.
5. `/api-docs` shows Swagger UI; “Open fullscreen” works.
6. Mobile (390px) drawer opens/closes and the 5-mode search switcher does not
   overflow.
7. Compare Netlify deploy time and the “large files” warnings in the build log.

## 5. Rollback

- Git tag created before these changes: `backup/pre-netlify-perf`.
- Work branch: `perf/netlify-deploy`.
- To restore the previous working deploy in Netlify: open **Deploys**, pick the
  last `ready` production deploy, and choose **Publish deploy**.
- To revert code: `git checkout backup/pre-netlify-perf` (or revert the merge
  commit) and redeploy.
