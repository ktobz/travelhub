/**
 * Same-origin API proxy for deployments where the frontend and Django API live
 * on different origins (e.g. Netlify + Render/Railway).
 *
 * Set `BACKEND_URL` (server-side) to the Django origin. The browser then calls
 * `/api/...` on the site itself and this route forwards it, avoiding CORS.
 */
export const config = {
  api: {
    bodyParser: { sizeLimit: '2mb' },
  },
};

function resolveBackend(req) {
  const candidates = [
    process.env.BACKEND_URL,
    process.env.NEXT_PUBLIC_BACKEND_URL,
    process.env.NEXT_PUBLIC_API_URL,
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      // Never proxy back to the site itself (would loop).
      if (url.host !== req.headers.host) return candidate.replace(/\/$/, '');
    } catch {
      // Relative value — not a usable proxy target.
    }
  }

  if (process.env.NODE_ENV !== 'production') return 'http://localhost:5050';
  return '';
}

export default async function handler(req, res) {
  const backend = resolveBackend(req);
  if (!backend) {
    return res.status(500).json({
      error: 'Backend not configured',
      detail: 'Set BACKEND_URL (or NEXT_PUBLIC_BACKEND_URL / NEXT_PUBLIC_API_URL) to your Django API origin.',
    });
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

  const target = `${backend}${path}${query ? `?${query}` : ''}`;
  const headers = { ...req.headers };
  ['host', 'connection', 'content-length', 'transfer-encoding', 'expect', 'upgrade'].forEach((key) => {
    delete headers[key];
  });

  let body;
  if (!['GET', 'HEAD'].includes(req.method)) {
    if (Buffer.isBuffer(req.body)) body = req.body;
    else if (typeof req.body === 'string') body = req.body;
    else body = JSON.stringify(req.body ?? {});
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body,
      signal: controller.signal,
    });
    clearTimeout(timer);

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      if (!['content-encoding', 'transfer-encoding', 'connection'].includes(key.toLowerCase())) {
        res.setHeader(key, value);
      }
    });
    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.send(buffer);
  } catch (error) {
    clearTimeout(timer);
    res.status(502).json({
      error: 'Bad gateway',
      detail: error.message,
      cause: error.cause?.code || error.cause?.message || null,
    });
  }
}
