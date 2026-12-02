import { QueryClient } from '@tanstack/react-query';

/**
 * Single QueryClient for the app.
 *
 * Defaults lean conservative: data is fresh for 30s, retries once, and the
 * window/focus refetch is disabled to avoid surprise network chatter while a
 * traveller is mid-checkout. Screens that must be fresher (the trips list)
 * override `staleTime` locally.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export const queryKeys = {
  offer: (offerId, date) => ['offer', offerId, date || null],
  flights: (params) => ['search', 'flights', params],
  trips: (userId) => ['trips', userId],
  trip: (bookingId) => ['trip', bookingId],
  me: ['me'],
};

let browserClient = null;

/** Lazily-created client so pages can also call it outside React. */
export function getQueryClient() {
  if (typeof window === 'undefined') return createQueryClient();
  if (!browserClient) browserClient = createQueryClient();
  return browserClient;
}
