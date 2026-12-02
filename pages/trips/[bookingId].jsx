import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Button, Card, Skeleton } from '../../components/ui';
import ProtectedRoute from '../../features/auth/ProtectedRoute';
import TripDetails from '../../features/trips/TripDetails';
import { getTrip } from '../../features/trips/api';
import { apiErrorMessage } from '../../lib/apiClient';
import { queryKeys } from '../../lib/queryClient';

function TripView() {
  const router = useRouter();
  const bookingId = Array.isArray(router.query.bookingId)
    ? router.query.bookingId[0]
    : router.query.bookingId;

  const tripQuery = useQuery({
    queryKey: queryKeys.trip(bookingId),
    queryFn: () => getTrip(bookingId),
    enabled: Boolean(bookingId),
    staleTime: 10_000,
    refetchInterval: 30_000,
  });

  if (tripQuery.isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (tripQuery.isError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card className="p-8 text-center">
          <ExclamationTriangleIcon className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-3 text-lg font-bold text-gray-900">We couldn&apos;t find that trip</h1>
          <p className="mt-1 text-sm text-gray-500">{apiErrorMessage(tripQuery.error)}</p>
          <div className="mt-5">
            <Link href="/trips">
              <Button>Back to my trips</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <TripDetails booking={tripQuery.data} />;
}

export default function TripDetailsPage() {
  return (
    <>
      <Head>
        <title>Trip details — TravelHub</title>
        <meta name="description" content="Your TravelHub trip details and status." />
      </Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <ProtectedRoute>
          <TripView />
        </ProtectedRoute>
        <Footer />
      </div>
    </>
  );
}
