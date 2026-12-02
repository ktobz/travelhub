import api from '../../lib/apiClient';

/**
 * Search flights. The backend resolves free-text cities/codes and returns
 * snapshot offers. Prices here are NOT trusted at checkout — the booking page
 * revalidates the chosen offer before payment.
 *
 * @param {{from: string, to: string, date?: string, cabin?: string}} params
 * @returns {Promise<{results: import('../../lib/types').Offer[], source: string}>}
 */
export async function searchFlights({ from, to, date, cabin }) {
  const { data } = await api.get('/api/search/flights', {
    params: { from, to, date, cabin },
  });
  return { results: data.results || [], source: data.source || 'catalog' };
}

export async function fetchDestinations() {
  const { data } = await api.get('/api/destinations');
  return data.destinations || [];
}

/**
 * Unified v1 search across flights, hotels, trains, buses and cars.
 * @param {{type: string, from?: string, to?: string, city?: string, date?: string, pageSize?: number}} params
 */
export async function searchOffers(params) {
  const { data } = await api.get('/api/v1/search/', {
    params: { pageSize: 24, ...params },
  });
  return data;
}

