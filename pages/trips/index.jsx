import Link from 'next/link';
import Head from 'next/head';
import { useQuery } from '@tanstack/react-query';
import { PlusIcon } from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Button } from '../../components/ui';
import ProtectedRoute from '../../features/auth/ProtectedRoute';
import useAuth from '../../features/auth/useAuth';
import TripsList from '../../features/trips/TripsList';
import { listTrips } from '../../features/trips/api';
import { apiErrorMessage } from '../../lib/apiClient';
import { queryKeys } from '../../lib/queryClient';

function TripsView() {
  const { user } = useAuth();
  const userId = user?.id;

  const tripsQuery = useQuery({
    queryKey: queryKeys.trips(userId),
    queryFn: () => listTrips(userId),
    enabled: Boolean(userId),
    // Booking status can move from pending → confirmed, so keep this fresh.
    staleTime: 10_000,
    refetchInterval: 30_000,
  });

  const trips = tripsQuery.data || [];
  const upcoming = trips.filter((trip) => trip.status !== 'cancelled' && trip.status !== 'completed');
  const past = trips.filter((trip) => trip.status === 'cancelled' || trip.status === 'completed');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">My trips</h1>
            <p className="mt-1 text-sm text-gray-500">
              Booking statuses refresh automatically, so pending trips update without a reload.
            </p>
          </div>
          <Link href="/search">
            <Button size="sm">
              <PlusIcon className="h-4 w-4" />
              New search
            </Button>
          </Link>
        </div>

        <section className="mb-8">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">Upcoming</h2>
          <TripsList
            trips={upcoming}
            loading={tripsQuery.isLoading}
            error={tripsQuery.isError ? apiErrorMessage(tripsQuery.error) : ''}
          />
        </section>

        {past.length ? (
          <section>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">Past &amp; cancelled</h2>
            <TripsList trips={past} loading={false} error="" />
          </section>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}

export default function TripsPage() {
  return (
    <>
      <Head>
        <title>My trips — TravelHub</title>
        <meta name="description" content="View and manage your TravelHub bookings." />
      </Head>
      <ProtectedRoute>
        <TripsView />
      </ProtectedRoute>
    </>
  );
}
