/**
 * Idempotency keys.
 *
 * A booking request must be safe to retry: a refresh, a double click, or a
 * flaky network should never charge the traveller twice. The key is generated
 * ONCE per offer and kept in sessionStorage (not React state, which is lost on
 * refresh), then cleared only after the booking succeeds.
 */
const PREFIX = 'travelhub:idempotency:';

function storage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function generateKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateIdempotencyKey(offerId) {
  if (!offerId) return null;
  const store = storage();
  if (!store) return generateKey();
  const storageKey = `${PREFIX}${offerId}`;
  const existing = store.getItem(storageKey);
  if (existing) return existing;
  const key = generateKey();
  store.setItem(storageKey, key);
  return key;
}

export function peekIdempotencyKey(offerId) {
  const store = storage();
  if (!store || !offerId) return null;
  return store.getItem(`${PREFIX}${offerId}`);
}

export function clearIdempotencyKey(offerId) {
  const store = storage();
  if (!store || !offerId) return;
  store.removeItem(`${PREFIX}${offerId}`);
}
