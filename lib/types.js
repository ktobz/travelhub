/**
 * Shared JSDoc types for the booking flow (the app is plain JS, so types are
 * documentation + editor hints rather than a compile step).
 *
 * @typedef {'flight'|'hotel'|'train'|'bus'|'car'} OfferType
 *
 * @typedef {Object} Offer
 * @property {string} id
 * @property {string} offerId
 * @property {OfferType} type
 * @property {'USD'|'NGN'|string} currency
 * @property {number} priceValue
 * @property {string} price
 * @property {boolean} available
 * @property {number|null} inventory
 * @property {string} revalidatedAt
 *
 * @typedef {Object} SearchParams
 * @property {string} from
 * @property {string} to
 * @property {string} departure   YYYY-MM-DD (UTC calendar date)
 * @property {string} [returnDate]
 * @property {number} adults
 * @property {string} cabin       economy | premium | business | first
 *
 * @typedef {Object} Passenger
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} phone
 * @property {string} [dateOfBirth]
 *
 * @typedef {Object} Trip
 * @property {number|string} id
 * @property {number} userId
 * @property {OfferType|string} type
 * @property {'pending'|'confirmed'|'cancelled'|'completed'} status
 * @property {number} totalPrice
 * @property {Record<string, any>} details
 * @property {Record<string, any>} payment
 * @property {string} created_at
 * @property {string} updated_at
 */

export const OFFER_TYPE_LABELS = {
  flight: 'Flight',
  hotel: 'Hotel',
  train: 'Train',
  bus: 'Bus',
  car: 'Car rental',
};

export const CABIN_OPTIONS = [
  { value: 'economy', label: 'Economy' },
  { value: 'premium', label: 'Premium economy' },
  { value: 'business', label: 'Business' },
  { value: 'first', label: 'First' },
];
