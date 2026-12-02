import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useQuery } from '@tanstack/react-query';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchCard from '../components/SearchCard';
import Filters from '../features/search/Filters';
import ResultsList from '../features/search/ResultsList';
import GenericResults from '../features/search/GenericResults';
import { searchOffers } from '../features/search/api';
import { normalizeFlightResult } from '../features/search/types';
import { Button, Skeleton } from '../components/ui';
import { apiErrorMessage } from '../lib/apiClient';
import { useCurrency } from '../lib/currency';
import { queryKeys } from '../lib/queryClient';

const single = (value) => (Array.isArray(value) ? value[0] : value);

const DEFAULT_FILTERS = {
  sort: 'best',
  nonstopOnly: false,
  maxPrice: 0,
  stops: 'any',
  airline: '',
  hideSoldOut: false,
};

const SORTS = [
  { id: 'best', label: 'Best' },
  { id: 'cheapest', label: 'Cheapest' },
  { id: 'fastest', label: 'Fastest' },
];

const TYPE_LABELS = { flights: 'Flights', hotels: 'Hotels', trains: 'Trains', buses: 'Buses', cars: 'Car rentals' };

export default function SearchPage() {
  const router = useRouter();
  const { format } = useCurrency();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const params = useMemo(
    () => ({
      type: single(router.query.type) || 'flights',
      from: single(router.query.from) || '',
      to: single(router.query.to) || '',
      city: single(router.query.city) || single(router.query.to) || '',
      departure: single(router.query.departure) || '',
      returnDate: single(router.query.returnDate) || '',
      adults: Number(single(router.query.adults)) || 1,
      children: Number(single(router.query.children)) || 0,
      infants: Number(single(router.query.infants)) || 0,
      cabin: single(router.query.cabin) || 'economy',
      tripType: single(router.query.tripType) || 'roundtrip',
    }),
    [router.query]
  );

  const isDestinationMode = params.type === 'hotels' || params.type === 'cars';
  const isFlights = params.type === 'flights';
  const shouldSearch = Boolean(router.isReady && (isDestinationMode ? params.city : params.from && params.to));

  const query = useQuery({
    queryKey: queryKeys.flights(params),
    queryFn: () =>
      searchOffers({
        type: params.type,
        from: params.from,
        to: params.to,
        city: params.city,
        date: params.departure,
        pageSize: 24,
      }),
    enabled: shouldSearch,
  });

  const results = useMemo(() => (query.data?.results || []).map(normalizeFlightResult), [query.data]);

  const priceBounds = useMemo(() => {
    if (!results.length) return { min: 0, max: 0 };
    const prices = results.map((r) => r.priceValue);
    return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) };
  }, [results]);

  useEffect(() => {
    if (results.length) setFilters((prev) => (prev.maxPrice ? prev : { ...prev, maxPrice: priceBounds.max }));
  }, [results.length, priceBounds.max]);

  const airlines = useMemo(
    () => Array.from(new Set(results.map((r) => r.airline || r.name).filter(Boolean))).sort(),
    [results]
  );

  const visibleResults = useMemo(() => {
    const filtered = results.filter((offer) => {
      if (filters.hideSoldOut && offer.available === false) return false;
      if (filters.maxPrice && offer.priceValue > filters.maxPrice) return false;
      if (filters.airline && (offer.airline || offer.name) !== filters.airline) return false;
      if (isFlights) {
        if (filters.nonstopOnly && offer.stopsCount !== 0) return false;
        if (filters.stops === '0' && offer.stopsCount !== 0) return false;
        if (filters.stops === '1' && offer.stopsCount > 1) return false;
      }
      return true;
    });
    return filtered.sort((a, b) => {
      if (filters.sort === 'fastest') return (a.durationMinutes || Infinity) - (b.durationMinutes || Infinity);
      if (filters.sort === 'cheapest') return a.priceValue - b.priceValue;
      const score = (offer) => offer.priceValue - (Number(offer.rating) || 0) * 5 + (offer.stopsCount || 0) * 20;
      return score(a) - score(b);
    });
  }, [results, filters, isFlights]);

  const handleSelect = (offer) => {
    const search = new URLSearchParams({
      date: params.departure,
      adults: String(params.adults),
      children: String(params.children),
      infants: String(params.infants),
      type: params.type,
    });
    router.push(`/booking/${encodeURIComponent(offer.id)}?${search.toString()}`);
  };

  const hasQuery = shouldSearch;
  const typeLabel = TYPE_LABELS[params.type] || 'Travel';
  const heading = isDestinationMode
    ? `${typeLabel} in ${params.city}`
    : `${params.from} → ${params.to}`;

  return (
    <>
      <Head>
        <title>{hasQuery ? `${heading} — TravelHub` : `Search ${typeLabel.toLowerCase()} — TravelHub`}</title>
        <meta name="description" content="Search live fares and availability with transparent pricing and secure checkout." />
      </Head>

      <div className="min-h-screen bg-surface">
        <Navbar />

        <section className="border-b border-navy-100/60 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
            <SearchCard
              initial={{
                type: params.type,
                from: params.from,
                to: params.to,
                departure: params.departure,
                returnDate: params.returnDate,
                adults: params.adults,
                children: params.children,
                infants: params.infants,
                cabin: params.cabin,
                tripType: params.tripType,
              }}
              onSearch={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>
        </section>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {!hasQuery ? (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
              <h1 className="text-xl font-extrabold text-ink">Where to next?</h1>
              <p className="mt-1 text-sm text-gray-500">
                Search above to see live {typeLabel.toLowerCase()}. Your search stays in the URL, so it is shareable and
                survives a refresh.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold text-ink">{heading}</h1>
                  <p className="mt-1 text-sm text-gray-500">
                    {params.departure || 'Any date'}
                    {params.returnDate ? ` – ${params.returnDate}` : ''} ·{' '}
                    <span className="font-mono tabular-nums">{params.adults + params.children + params.infants}</span>{' '}
                    travellers · <span className="capitalize">{params.cabin}</span>
                  </p>
                </div>
                {visibleResults.length ? (
                  <p className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-primary-700 ring-1 ring-primary-100">
                    From {format(priceBounds.min)}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  {SORTS.map((sort) => (
                    <button
                      key={sort.id}
                      type="button"
                      onClick={() => setFilters((prev) => ({ ...prev, sort: sort.id }))}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        filters.sort === sort.id
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:text-primary-700'
                      }`}
                    >
                      {sort.label}
                    </button>
                  ))}
                  {isFlights ? (
                    <button
                      type="button"
                      onClick={() => setFilters((prev) => ({ ...prev, nonstopOnly: !prev.nonstopOnly }))}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        filters.nonstopOnly
                          ? 'bg-primary-50 text-primary-700 ring-1 ring-primary-200'
                          : 'bg-white text-gray-600 ring-1 ring-gray-200'
                      }`}
                    >
                      Nonstop only
                    </button>
                  ) : null}
                </div>
              </div>

              {query.isError ? (
                <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
                  <h2 className="text-lg font-bold text-gray-900">We couldn&apos;t reach the search service</h2>
                  <p className="mt-1 text-sm text-gray-500">{apiErrorMessage(query.error)}</p>
                  <div className="mt-4">
                    <Button onClick={() => query.refetch()}>Retry</Button>
                  </div>
                </div>
              ) : (
                <div className={`grid gap-6 ${isFlights ? 'lg:grid-cols-[260px_1fr]' : ''}`}>
                  {isFlights ? (
                    <Filters
                      filters={filters}
                      onChange={setFilters}
                      airlines={airlines}
                      priceBounds={priceBounds}
                      resultCount={visibleResults.length}
                    />
                  ) : null}

                  <div>
                    {isFlights ? (
                      <ResultsList
                        results={visibleResults}
                        loading={query.isLoading || (query.isFetching && !results.length)}
                        error=""
                        date={params.departure}
                        onSelect={handleSelect}
                        onResetFilters={() => setFilters({ ...DEFAULT_FILTERS, maxPrice: priceBounds.max })}
                      />
                    ) : query.isLoading ? (
                      <div className="space-y-3">
                        {Array.from({ length: 4 }).map((_, index) => (
                          <Skeleton key={index} className="h-28 w-full rounded-2xl" />
                        ))}
                      </div>
                    ) : (
                      <GenericResults
                        type={params.type}
                        results={visibleResults}
                        date={params.departure}
                        onSelect={handleSelect}
                        onResetFilters={() => setFilters({ ...DEFAULT_FILTERS, maxPrice: priceBounds.max })}
                      />
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
}
