/**
 * Money helpers.
 *
 * The backend prices inventory in its own currency (USD for the seeded
 * catalog). Nigeria-first markets display NGN. Both are supported here so the
 * UI can switch currency without touching call sites.
 */
export const DEFAULT_CURRENCY = 'USD';

export const CURRENCY_META = {
  USD: { symbol: '$', locale: 'en-US', label: 'US Dollar' },
  NGN: { symbol: '₦', locale: 'en-NG', label: 'Nigerian Naira' },
};

export function normalizeCurrency(currency) {
  const code = (currency || DEFAULT_CURRENCY).toUpperCase();
  return CURRENCY_META[code] ? code : DEFAULT_CURRENCY;
}

export function formatMoney(amount, currency = DEFAULT_CURRENCY) {
  const code = normalizeCurrency(currency);
  const value = Number(amount);
  const safe = Number.isFinite(value) ? value : 0;
  const { locale } = CURRENCY_META[code];
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
  }).format(safe);
}

/** Parse a value that may already be a number or a formatted string. */
export function toAmount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.-]/g, '');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function pricesDiffer(a, b, tolerance = 0.01) {
  return Math.abs(toAmount(a) - toAmount(b)) > tolerance;
}
