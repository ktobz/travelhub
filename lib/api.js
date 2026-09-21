import axios from 'axios';
import { getValidToken, clearAuth } from './auth';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getValidToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * If a stale/invalid token is rejected with 401, drop it and transparently
 * retry the request once as an anonymous user. This keeps public endpoints
 * (search, deals, blog, ...) working even when localStorage holds an old token.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const status = response?.status;

    const hadAuth = Boolean(
      config?.headers &&
        (config.headers.Authorization ||
          (typeof config.headers.get === 'function' && config.headers.get('Authorization')))
    );

    // Only recover from a stale *token*: a 401 on a request that actually sent
    // one, excluding the auth endpoints themselves (login/signup failures are
    // legitimate 401s we must surface to the user).
    const isAuthEndpoint = /\/(auth\/login|auth\/register)$/.test(config?.url || '');

    if (status === 401 && config && hadAuth && !isAuthEndpoint && !config.__authRetry) {
      clearAuth();
      config.__authRetry = true;
      try {
        if (config.headers) {
          if (typeof config.headers.delete === 'function') {
            config.headers.delete('Authorization');
          } else {
            delete config.headers.Authorization;
          }
        }
      } catch {}
      return api.request(config);
    }

    return Promise.reject(error);
  }
);

export default api;
