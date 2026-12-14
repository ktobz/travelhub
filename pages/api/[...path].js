/**
 * Same-origin API proxy for deployments where the frontend and Django API live
 * on different origins (e.g. Netlify + Render/tunnel).
 *
 * Set `BACKEND_URL` (server-side) to the Django origin. Optionally set
 * `BACKEND_URL_FALLBACK` to a stable secondary tunnel; if the primary is down
 * the request is retried against the fallback.
 */
export const config = {
  api: {
    bodyParser: { sizeLimit: '2mb' },
  },
};

const ATTEMPT_TIMEOUT_MS = 6000;

function resolveBackends(req) {
  const candidates = [
    process.env.BACKEND_URL,
    process.env.BACKEND_URL_FALLBACK,
    process.env.NEXT_PUBLIC_BACKEND_URL,
  ].filter(Boolean);

  const backends = [];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      // Never proxy back to the site itself (would loop).
      if (url.host !== req.headers.host) {
        const normalized = candidate.replace(/\/$/, '');
        if (!backends.includes(normalized)) backends.push(normalized);
      }
    } catch {
      // Relative value — not a usable proxy target.
    }
  }

  if (backends.length === 0 && process.env.NODE_ENV !== 'production') {
    backends.push('http://localhost:5050');
  }
  return backends;
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  const backends = resolveBackends(req);
  if (backends.length === 0) {
    return res.status(500).json({
      error: 'Backend not configured',
      detail: 'Set BACKEND_URL (or NEXT_PUBLIC_BACKEND_URL) to your Django API origin.',
    });
  }

  const headers = { ...req.headers };
  ['host', 'connection', 'content-length', 'transfer-encoding', 'expect', 'upgrade'].forEach((key) => {
    delete headers[key];
  });
  headers['bypass-tunnel-reminder'] = 'true';

  let body;
  if (!['GET', 'HEAD'].includes(req.method)) {
    if (Buffer.isBuffer(req.body)) body = req.body;
    else if (typeof req.body === 'string') body = req.body;
    else body = JSON.stringify(req.body ?? {});
  }

  // Next normalises a trailing slash away for API routes. Django's v1 routes
  // expect one, so restore it before forwarding (method-safe).
  const [rawPath, query] = req.url.split('?');
  let path = rawPath;
  const v1TrailingSlash =
    /^\/api\/v1\/(airports|search|deals|holds|support\/tickets|alerts|admin\/overview|webhooks\/payment|docs|health)(\/|$)/.test(
      path
    ) || /^\/api\/v1\/bookings\/[^/]+\/refund$/.test(path);
  if (v1TrailingSlash && !path.endsWith('/')) path += '/';

  const search = query ? `?${query}` : '';
  let upstream = null;
  let lastError = null;

  for (const backend of backends) {
    try {
      const response = await fetchWithTimeout(
        `${backend}${path}${search}`,
        { method: req.method, headers, body },
        ATTEMPT_TIMEOUT_MS
      );
      // Tunnel errors are worth retrying against the fallback; real backend
      // responses (including 4xx/5xx) are returned to the client as-is.
      if ([502, 503, 504].includes(response.status) && backend !== backends[backends.length - 1]) {
        lastError = new Error(`Upstream ${response.status}`);
        continue;
      }
      upstream = response;
      break;
    } catch (error) {
      lastError = error;
    }
  }

  if (!upstream) {
    return res.status(502).json({
      error: 'Bad gateway',
      detail: 'The API is unreachable right now. Please retry.',
      cause: lastError?.cause?.code || lastError?.message || null,
    });
  }

  res.status(upstream.status);
  const isDocsPath = /^\/api\/v1\/docs/.test(path);
  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (['content-encoding', 'transfer-encoding', 'connection'].includes(lower)) return;
    // Allow the same-origin Swagger UI iframe to render the docs route.
    if (isDocsPath && lower === 'x-frame-options') return;
    res.setHeader(key, value);
  });
  const buffer = Buffer.from(await upstream.arrayBuffer());
  res.send(buffer);
}
