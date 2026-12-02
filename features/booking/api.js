import api from '../../lib/apiClient';

/**
 * Revalidate a single offer right before checkout. The response is the source
 * of truth for price + availability; never trust values carried from the list.
 *
 * @param {string} offerId
 * @param {string} [date] YYYY-MM-DD
 * @returns {Promise<import('../../lib/types').Offer>}
 */
export async function getOffer(offerId, date) {
  const { data } = await api.get(`/api/offers/${encodeURIComponent(offerId)}`, {
    params: date ? { date } : undefined,
  });
  return data.offer;
}

/**
 * Create a booking. Safe to retry thanks to `idempotencyKey`.
 *
 * @param {Object} payload
 * @param {string} payload.offerId
 * @param {number} payload.expectedPrice
 * @param {boolean} [payload.acceptPriceChange]
 * @param {Record<string, any>} payload.details
 * @param {import('../../lib/types').Passenger} payload.passengers
 * @param {string} payload.idempotencyKey
 * @param {Record<string, any>} payload.payment
 * @returns {Promise<import('../../lib/types').Trip>}
 */
export async function createBooking(payload) {
  const { data } = await api.post('/api/bookings', payload);
  return data.booking;
}
