/**
 * Checkout pricing rules. Keep in sync with `backend/bookings/views.py`.
 *
 * base fare        unit price × travellers
 * airport tax      7% of base
 * security/service 3% of base
 * booking fee      flat 5 (per booking)
 * promo            percentage off the base fare
 */
export const AIRPORT_TAX_RATE = 0.07;
export const SERVICE_FEE_RATE = 0.03;
export const BOOKING_FEE = 5;

export const PROMOS = {
  TRAVEL10: { rate: 0.1, label: '10% off base fare' },
  FLY20: { rate: 0.2, label: '20% off base fare (max $100)', cap: 100 },
};

const round = (value) => Math.round((Number(value) || 0) * 100) / 100;

export function priceBreakdown({ unitPrice = 0, travellers = 1, promoCode = '' }) {
  const base = round((Number(unitPrice) || 0) * Math.max(1, Number(travellers) || 1));
  const airportTax = round(base * AIRPORT_TAX_RATE);
  const serviceFee = round(base * SERVICE_FEE_RATE);
  const bookingFee = base > 0 ? BOOKING_FEE : 0;

  const code = (promoCode || '').toUpperCase();
  const promo = PROMOS[code];
  let discount = 0;
  if (promo) {
    discount = round(base * promo.rate);
    if (promo.cap) discount = Math.min(discount, promo.cap);
  }

  const total = round(base + airportTax + serviceFee + bookingFee - discount);
  return {
    base,
    airportTax,
    serviceFee,
    bookingFee,
    discount,
    total,
    promo: promo ? { code, label: promo.label } : null,
  };
}

export function validatePromo(code) {
  return Boolean(PROMOS[(code || '').toUpperCase()]);
}
