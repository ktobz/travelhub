/**
 * Date helpers.
 *
 * Rule of thumb used across the app: dates travel and persist as UTC ISO
 * strings; they are only converted to the viewer's local time for display.
 * That keeps a 23:30 departure from landing on the wrong calendar day when the
 * origin and destination are in different timezones.
 */

/** `YYYY-MM-DD` (or any Date-parseable value) -> UTC ISO string. */
export function toUtcIso(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  const str = String(value);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str)
    ? new Date(`${str}T00:00:00Z`)
    : new Date(str);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** `YYYY-MM-DD` for today in the viewer's local timezone (for date inputs). */
export function todayIsoDate() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function addDaysIso(dateStr, days) {
  const base = dateStr ? new Date(`${dateStr}T00:00:00Z`) : new Date();
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

/** Local date string (`YYYY-MM-DD`) from a UTC ISO timestamp. */
export function formatLocalDate(iso, options = {}) {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(date);
}

/** Local date + time from a UTC ISO timestamp. */
export function formatLocalDateTime(iso, options = {}) {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  }).format(date);
}

/** Short weekday label for a `YYYY-MM-DD` calendar date. */
export function formatWeekday(dateStr) {
  const iso = toUtcIso(dateStr);
  if (!iso) return '';
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' }).format(
    new Date(iso)
  );
}

/**
 * Departure/arrival times in the offer are wall-clock times at the airport.
 * They intentionally are NOT timezone-converted; we just render them as-is and
 * append the calendar date for clarity.
 */
export function formatOfferStamp(time, dateStr) {
  const timePart = time && time !== '—' ? time : '—';
  const day = dateStr ? formatWeekday(dateStr) : '';
  return day ? `${timePart} · ${day}` : timePart;
}
