/**
 * Shared API client.
 *
 * `lib/api.js` owns the axios instance (base URL, 15s timeout, JWT header +
 * transparent 401 recovery). This module re-exports it under the name used by
 * the feature modules and adds a tiny response-unwrapping helper.
 */
import api from './api';

export { api };
export default api;

/** Return `response.data`, surfacing the backend's `{error, detail}` envelope. */
export function unwrap(response) {
  return response?.data;
}

/** Normalise an axios error into a human-readable string. */
export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (typeof data === 'string') return data;
  return data.detail || data.error || data.message || fallback;
}
