/**
 * Client-side auth helpers.
 *
 * The app stores the JWT in localStorage. Tokens can become stale (expired, or
 * issued by a previous backend), and sending an invalid token makes DRF reject
 * the request with 401 — even on public endpoints. These helpers read only
 * *usable* tokens and centralise clearing bad ones.
 */

export function decodeJwt(token) {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isTokenExpired(token, skewSeconds = 30) {
  const payload = decodeJwt(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
}

export function clearAuth() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } catch {}
}

/** Returns a token only if one exists and is not expired; clears expired ones. */
export function getValidToken() {
  if (typeof window === 'undefined') return null;
  let token = null;
  try {
    token = localStorage.getItem('token');
  } catch {
    return null;
  }
  if (!token) return null;
  if (isTokenExpired(token)) {
    clearAuth();
    return null;
  }
  return token;
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
