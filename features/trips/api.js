import api from '../../lib/apiClient';

/** Trips change status server-side (pending → confirmed), so keep this fresh. */
export async function listTrips(userId) {
  const { data } = await api.get('/api/bookings', { params: { userId } });
  return data.bookings || [];
}

export async function getTrip(bookingId) {
  const { data } = await api.get(`/api/bookings/${encodeURIComponent(bookingId)}`);
  return data.booking;
}
