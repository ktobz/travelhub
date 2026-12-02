import Link from 'next/link';
import { ArrowRightIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { Card, Skeleton } from '../../components/ui';
import { useCurrency } from '../../lib/currency';
import { formatLocalDate } from '../../lib/dates';
import StatusBadge from './StatusBadge';

function TripSkeleton() {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-8 w-20" />
      </div>
    </Card>
  );
}

export default function TripsList({ trips, loading, error }) {
  const { format } = useCurrency();
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <TripSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-semibold text-gray-900">We couldn&apos;t load your trips.</p>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
      </Card>
    );
  }

  if (!trips?.length) {
    return (
      <Card className="p-12 text-center">
        <p className="text-base font-bold text-gray-900">No trips yet</p>
        <p className="mt-1 text-sm text-gray-500">Search for a flight and your booking will show up here.</p>
        <Link
          href="/search"
          className="mt-4 inline-flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
        >
          Find a flight
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {trips.map((trip) => {
        const offer = trip.details?.offer;
        const route = offer
          ? `${offer.fromCode || offer.from} → ${offer.toCode || offer.to}`
          : trip.details?.route || 'Booking';
        return (
          <Link key={trip.id} href={`/trips/${trip.id}`} className="block">
            <Card className="p-5 transition hover:border-primary-200 hover:shadow-md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                    <PaperAirplaneIcon className="h-6 w-6 -rotate-45" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{offer?.airline || trip.type}</p>
                    <p className="mt-1 text-sm text-gray-600">{route}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {trip.details?.date ? formatLocalDate(trip.details.date) : formatLocalDate(trip.created_at)}
                      {' · '}
                      <span className="capitalize">{trip.type}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3 sm:border-0 sm:pt-0 sm:text-right">
                  <div>
                    <p className="text-lg font-extrabold text-gray-900">{format(trip.totalPrice)}</p>
                    <StatusBadge status={trip.status} />
                  </div>
                  <ArrowRightIcon className="h-4 w-4 text-gray-300" />
                </div>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
