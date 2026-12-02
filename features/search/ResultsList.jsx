import { ArrowRightIcon, ClockIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { Button, Card, Skeleton } from '../../components/ui';
import { formatOfferStamp } from '../../lib/dates';
import { useCurrency } from '../../lib/currency';

function ResultSkeleton() {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-8 w-24" />
      </div>
    </Card>
  );
}

function FlightCard({ offer, date, onSelect }) {
  const { format } = useCurrency();
  const soldOut = offer.available === false;
  const lowSeats =
    !soldOut && typeof offer.seatsAvailable === 'number' && offer.seatsAvailable > 0 && offer.seatsAvailable <= 3;

  return (
    <Card
      className={`group p-5 transition ${
        soldOut ? 'border-gray-100 bg-gray-50/60 opacity-80' : 'hover:border-primary-200 hover:shadow-md'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
              soldOut ? 'bg-gray-100 text-gray-400' : 'bg-primary-50 text-primary-600'
            }`}
          >
            <PaperAirplaneIcon className="h-6 w-6 -rotate-45" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{offer.airline}</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
              <span className="font-semibold">{offer.departure}</span>
              <span className="text-gray-400">{offer.fromCode}</span>
              <ArrowRightIcon className="h-3.5 w-3.5 text-gray-400" />
              <span className="font-semibold">{offer.arrival}</span>
              <span className="text-gray-400">{offer.toCode}</span>
              {offer.arrivalDayOffset ? (
                <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                  +{offer.arrivalDayOffset}d
                </span>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-2 py-0.5">
                <ClockIcon className="h-3.5 w-3.5" />
                {offer.duration}
              </span>
              <span className="rounded-full bg-gray-50 px-2 py-0.5">{offer.stops}</span>
              <span className="rounded-full bg-gray-50 px-2 py-0.5 capitalize">{offer.class}</span>
              <span className="text-gray-400">{formatOfferStamp(offer.departure, date || offer.date)}</span>
              {lowSeats ? (
                <span className="rounded-full bg-red-50 px-2 py-0.5 font-semibold text-red-600">
                  Only {offer.seatsAvailable} left
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4 border-t border-gray-100 pt-3 sm:border-0 sm:pt-0 sm:text-right">
          <div>
            {soldOut ? (
              <span className="inline-flex rounded-full bg-gray-200 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-gray-600">
                Sold out
              </span>
            ) : (
              <>
                {offer.originalPrice ? (
                  <p className="text-xs text-gray-400 line-through">{offer.originalPrice}</p>
                ) : null}
                <p className="text-xl font-extrabold text-gray-900">
                  {format(offer.priceValue, offer.currency)}
                </p>
                <p className="text-[11px] text-gray-400">per traveller</p>
              </>
            )}
          </div>
          <Button size="sm" onClick={() => onSelect(offer)} disabled={soldOut}>
            {soldOut ? 'Unavailable' : 'Select'}
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function ResultsList({ results, loading, error, date, onSelect, onResetFilters }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <ResultSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-semibold text-gray-900">We couldn&apos;t load fares just now.</p>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
      </Card>
    );
  }

  if (!results?.length) {
    return (
      <Card className="p-10 text-center">
        <p className="text-base font-bold text-gray-900">No flights match these filters.</p>
        <p className="mt-1 text-sm text-gray-500">
          Try another nearby airport, a different date, or loosen the filters.
        </p>
        {onResetFilters ? (
          <div className="mt-4">
            <Button variant="secondary" size="sm" onClick={onResetFilters}>
              Reset filters
            </Button>
          </div>
        ) : null}
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((offer) => (
        <FlightCard key={offer.id} offer={offer} date={date} onSelect={onSelect} />
      ))}
    </div>
  );
}
