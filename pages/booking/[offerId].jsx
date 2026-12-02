import Head from 'next/head';
import ProtectedRoute from '../../features/auth/ProtectedRoute';
import BookingPage from '../../features/booking/BookingPage';

export default function BookingRoute() {
  return (
    <>
      <Head>
        <title>Checkout — TravelHub</title>
        <meta name="description" content="Review the revalidated fare, add traveller details, and pay securely." />
      </Head>
      <ProtectedRoute>
        <BookingPage />
      </ProtectedRoute>
    </>
  );
}
