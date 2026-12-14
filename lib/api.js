import axios from 'axios';
import { clearAuth, getRefreshToken, getValidToken, storeTokens } from './auth';

// Empty base = same-origin (`/api/...`), proxied to BACKEND_URL on Netlify.
// A "/" sentinel is used in Netlify builds because Windows cannot export an
// empty env var; treating it as same-origin prevents a local `.env` value from
// being baked into production.
const RAW_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';
const BASE_URL = RAW_BASE_URL === '/' || RAW_BASE_URL === './' ? '' : RAW_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/**
 * Refresh coalescing: if several requests 401 at once (or the access token is
 * already expired) they all await a single refresh round-trip.
 */
let refreshPromise = null;

async function refreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${BASE_URL}/api/auth/refresh`,
        { refreshToken },
        { timeout: 15000, headers: { 'Content-Type': 'application/json' } }
      )
      .then(({ data }) => {
        if (!data?.token) return null;
        storeTokens({ token: data.token, refreshToken: data.refreshToken || refreshToken });
        return data.token;
      })
      .catch(() => {
        clearAuth();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

api.interceptors.request.use(async (config) => {
  if (config.__skipAuth) return config;

  let token = getValidToken();
  if (!token && getRefreshToken() && !config.__authRetry) {
    token = await refreshAccessToken();
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * On an authenticated 401, refresh once and replay the request. If there is no
 * usable refresh token (or the refresh fails), drop credentials and replay the
 * request anonymously once — public endpoints keep working with stale tokens.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const status = response?.status;
    const url = config?.url || '';
    const isAuthEndpoint = /\/auth\/(login|register|refresh)$/.test(url);

    const hadAuth = Boolean(
      config?.headers &&
        (config.headers.Authorization ||
          (typeof config.headers.get === 'function' && config.headers.get('Authorization')))
    );

    if (status === 401 && config && hadAuth && !isAuthEndpoint && !config.__authRetry) {
      config.__authRetry = true;

      const token = await refreshAccessToken();
      try {
        if (config.headers) {
          if (typeof config.headers.set === 'function') {
            if (token) config.headers.set('Authorization', `Bearer ${token}`);
            else config.headers.delete('Authorization');
          } else if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          } else {
            delete config.headers.Authorization;
          }
        }
      } catch {
        // Header manipulation failed; fall through to the anonymous retry.
      }
      return api.request(config);
    }

    return Promise.reject(error);
  }
);

export default api;
