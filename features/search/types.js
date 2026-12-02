/**
 * Search-specific helpers over the shared types in `lib/types.js`.
 */
import { CABIN_OPTIONS } from '../../lib/types';

export { CABIN_OPTIONS };

export const DEFAULT_SEARCH = {
  from: '',
  to: '',
  departure: '',
  returnDate: '',
  adults: 1,
  cabin: 'economy',
};

/** Normalise a flight result from the API into the fields the UI relies on. */
export function normalizeFlightResult(result) {
  const priceValue = Number(result?.priceValue ?? 0);
  const seats = result?.seatsAvailable;
  return {
    ...result,
    id: result?.id || result?.offerId,
    offerId: result?.offerId || result?.id,
    priceValue: Number.isFinite(priceValue) ? priceValue : 0,
    currency: result?.currency || 'USD',
    stopsCount: parseStops(result?.stops),
    durationMinutes: parseDuration(result?.duration),
    available: result?.available !== false,
    seatsAvailable: typeof seats === 'number' ? seats : null,
    arrivalDayOffset: Number(result?.arrivalDayOffset) || 0,
    arrivalDate: result?.arrivalDate || null,
  };
}

export function parseStops(label) {
  if (!label) return 0;
  if (/non-?stop/i.test(label)) return 0;
  const match = String(label).match(/(\d+)/);
  return match ? Number(match[1]) : 1;
}

export function parseDuration(label) {
  if (!label) return Number.POSITIVE_INFINITY;
  const hours = /(\d+)\s*h/i.exec(label);
  const minutes = /(\d+)\s*m/i.exec(label);
  const total = (hours ? Number(hours[1]) : 0) * 60 + (minutes ? Number(minutes[1]) : 0);
  return total || Number.POSITIVE_INFINITY;
}
