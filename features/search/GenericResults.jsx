import { ArrowRightIcon, ClockIcon, MapPinIcon, StarIcon } from '@heroicons/react/24/outline';
import { Button, Card } from '../../components/ui';
import { useCurrency } from '../../lib/currency';

function Meta({ children }) {
  return <span className="rounded-full bg-gray-50 px-2 py-0.5">{children}</span>;
}

export default function GenericResults({ type, results, date, onSelect, onResetFilters }) {
  const { format } = useCurrency();

  if (!results?.length) {
    return (
      <Card className="p-10 text-center">
        <p className="text-base font-bold text-gray-900">No options for this search.</p>
        <p className="mt-1 text-sm text-gray-500">Try a different city, date, or loosen the filters.</p>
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
        <Card key={offer.id} className="p-5 hover:border-primary-200 hover:shadow-md">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              {type === 'hotels' && offer.image ? (
                <img src={offer.image} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover" />
              ) : null}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-gray-900">
                  {type === 'hotels' ? offer.name : type === 'cars' ? `${offer.company} · ${offer.name}` : offer.name}
                </p>
                {type === 'hotels' ? (
                  <p className="mt-1 flex items-center gap-1 text-sm text-gray-600">
                    <MapPinIcon className="h-4 w-4 text-gray-400" />
                    {offer.location}
                  </p>
                ) : null}
                {type === 'cars' ? (
                  <p className="mt-1 flex items-center gap-1 text-sm text-gray-600">
                    <MapPinIcon className="h-4 w-4 text-gray-400" />
                    {offer.location} · {offer.seats} seats · {offer.transmission}
                  </p>
                ) : null}
                {type === 'trains' || type === 'buses' ? (
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                    <span className="font-semibold">{offer.departure}</span>
                    <span>{offer.from}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5 text-gray-400" />
                    <span className="font-semibold">{offer.arrival}</span>
                    <span>{offer.to}</span>
                    {offer.arrivalDayOffset ? (
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                        +{offer.arrivalDayOffset}d
                      </span>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  {type === 'hotels' ? (
                    <>
                      <Meta>
                        <StarIcon className="mr-1 inline h-3.5 w-3.5 text-amber-400" />
                        {offer.rating} · {offer.stars}-star
                      </Meta>
                      <Meta>{offer.reviews} reviews</Meta>
                    </>
                  ) : null}
                  {type === 'trains' || type === 'buses' ? (
                    <>
                      <Meta>
                        <ClockIcon className="mr-1 inline h-3.5 w-3.5" />
                        {offer.duration}
                      </Meta>
                      <Meta>Rating {offer.rating}</Meta>
                    </>
                  ) : null}
                  {type === 'cars' ? <Meta>{offer.carType}</Meta> : null}
                  <span className="text-gray-400">{date || offer.date || ''}</span>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-4 border-t border-gray-100 pt-3 sm:border-0 sm:pt-0 sm:text-right">
              <div>
                {offer.originalPrice ? (
                  <p className="text-xs text-gray-400 line-through">{offer.originalPrice}</p>
                ) : null}
                <p className="text-xl font-extrabold text-gray-900">
                  {format(offer.priceValue, offer.currency || 'USD')}
                </p>
                <p className="text-[11px] text-gray-400">{type === 'hotels' ? 'per night' : 'total'}</p>
              </div>
              <Button size="sm" onClick={() => onSelect(offer)} disabled={offer.available === false}>
                {offer.available === false ? 'Unavailable' : 'Select'}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
