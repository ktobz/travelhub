import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Button, Card, Modal, Select, Skeleton } from '../../components/ui';
import useAuth from '../auth/useAuth';
import ConfirmationView from './ConfirmationView';
import PassengerForm, { EMPTY_PASSENGER, validatePassenger } from './PassengerForm';
import PriceSummary from './PriceSummary';
import { createBooking, getOffer } from './api';
import api from '../../lib/api';
import { apiErrorMessage } from '../../lib/apiClient';
import { clearIdempotencyKey, getOrCreateIdempotencyKey } from '../../lib/idempotency';
import { pricesDiffer } from '../../lib/money';
import { useCurrency } from '../../lib/currency';
import { priceBreakdown, validatePromo } from '../../lib/pricing';
import { formatLocalDate, toUtcIso } from '../../lib/dates';
import { queryKeys } from '../../lib/queryClient';

const PAYMENT_METHODS = [
  { value: 'card', label: 'Credit / debit card' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'bank', label: 'Bank transfer' },
  { value: 'applepay', label: 'Apple Pay' },
  { value: 'googlepay', label: 'Google Pay' },
  { value: 'paystack_card', label: 'Paystack · Card' },
  { value: 'paystack_bank', label: 'Paystack · Bank' },
  { value: 'paystack_ussd', label: 'Paystack · USSD' },
  { value: 'flutterwave_card', label: 'Flutterwave · Card' },
  { value: 'flutterwave_wallet', label: 'Flutterwave · Wallet' },
  { value: 'flutterwave_transfer', label: 'Flutterwave · Transfer' },
];

const STEPS = [
  { id: 'review', label: 'Review fare' },
  { id: 'passengers', label: 'Traveller' },
  { id: 'payment', label: 'Payment' },
];

const single = (value) => (Array.isArray(value) ? value[0] : value);

function StepBar({ step }) {
  const activeIndex = STEPS.findIndex((item) => item.id === step);
  return (
    <ol className="flex items-center gap-2 text-xs">
      {STEPS.map((item, index) => {
        const done = index < activeIndex;
        const active = index === activeIndex;
        return (
          <li key={item.id} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full font-bold ${
                done
                  ? 'bg-emerald-100 text-emerald-700'
                  : active
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {done ? <CheckCircleIcon className="h-4 w-4" /> : index + 1}
            </span>
            <span className={active ? 'font-semibold text-gray-900' : 'text-gray-400'}>{item.label}</span>
            {index < STEPS.length - 1 ? <span className="h-px w-6 bg-gray-200" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

function BookingSkeleton() {
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}

function OfferSummary({ offer, date, travellers }) {
  const isHotel = offer.type === 'hotel';
  const isCar = offer.type === 'car';
  const isFlightLike = !isHotel && !isCar;
  const title = isHotel ? offer.name : isCar ? `${offer.company} · ${offer.name}` : offer.airline;
  const subtitle = isHotel || isCar ? offer.location : `${offer.from} → ${offer.to}`;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-gray-900">{title}</p>
          <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
          <p className="mt-1 text-xs text-gray-500">
            {formatLocalDate(date || offer.date)} · {travellers}{' '}
            {travellers === 1 ? 'traveller' : 'travellers'}
            {offer.class ? <span className="capitalize"> · {offer.class}</span> : null}
          </p>
        </div>
        <div className="text-right">
          {isFlightLike ? (
            <>
              <p className="text-lg font-extrabold text-gray-900">
                {offer.departure} → {offer.arrival}
                {offer.arrivalDayOffset ? (
                  <span className="ml-1 rounded bg-amber-50 px-1.5 py-0.5 align-middle text-[10px] font-bold text-amber-700">
                    +{offer.arrivalDayOffset}d
                  </span>
                ) : null}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                <ClockIcon className="mr-1 inline h-3.5 w-3.5" />
                {offer.duration} · {offer.stops}
              </p>
              {typeof offer.seatsAvailable === 'number' && offer.seatsAvailable > 0 && offer.seatsAvailable <= 3 ? (
                <p className="mt-1 text-xs font-semibold text-red-600">Only {offer.seatsAvailable} seats left</p>
              ) : null}
            </>
          ) : (
            <p className="text-sm font-semibold text-gray-700">
              Rating {offer.rating}
              {isHotel && offer.stars ? ` · ${offer.stars}-star` : ''}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function BookingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { format } = useCurrency();

  const offerId = single(router.query.offerId);
  const date = single(router.query.date) || '';
  const travellers = Math.max(1, Number(single(router.query.adults)) || 1);

  const [step, setStep] = useState('review');
  const [idempotencyKey, setIdempotencyKey] = useState(null);
  const [passenger, setPassenger] = useState(EMPTY_PASSENGER);
  const [passengerErrors, setPassengerErrors] = useState({});
  const [method, setMethod] = useState('card');
  const [priceChange, setPriceChange] = useState(null);
  const [acceptedOffer, setAcceptedOffer] = useState(null);
  const [priceConfirmed, setPriceConfirmed] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [recheckError, setRecheckError] = useState('');
  const [unavailable, setUnavailable] = useState(false);
  const [booking, setBooking] = useState(null);
  const [hold, setHold] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    if (offerId) setIdempotencyKey(getOrCreateIdempotencyKey(offerId));
  }, [offerId]);

  useEffect(() => {
    if (!offerId || !date || !user?.id) return undefined;
    let cancelled = false;
    api
      .post('/api/v1/holds/', { offerId, quantity: travellers, details: { date } })
      .then(({ data }) => {
        if (!cancelled) setHold(data.hold);
      })
      .catch((error) => {
        if (!cancelled && error?.response?.status === 409) setUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, [offerId, date, travellers, user?.id]);

  useEffect(() => {
    if (!booking?.id) return;
    const timer = setTimeout(() => router.push(`/trips/${booking.id}`), 6000);
    return () => clearTimeout(timer);
  }, [booking?.id, router]);

  const offerQuery = useQuery({
    queryKey: queryKeys.offer(offerId, date),
    queryFn: () => getOffer(offerId, date),
    enabled: Boolean(offerId),
  });

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: (trip) => {
      clearIdempotencyKey(offerId);
      setBooking(trip);
      if (hold?.id) api.delete(`/api/v1/holds/${hold.id}/`).catch(() => {});
      if (user?.id) queryClient.invalidateQueries({ queryKey: queryKeys.trips(user.id) });
    },
    onError: (error) => {
      const data = error?.response?.data;
      if (error?.response?.status === 409 && data?.error === 'price_changed' && data.currentOffer) {
        const previous = priceChange?.offer || acceptedOffer || offerQuery.data;
        setPriceChange({ oldPrice: previous?.priceValue ?? 0, offer: data.currentOffer });
        setPriceConfirmed(false);
        return;
      }
      if (error?.response?.status === 409 && data?.error === 'unavailable') {
        setUnavailable(true);
      }
    },
  });

  const displayOffer = priceChange?.offer || acceptedOffer || offerQuery.data;

  const breakdown = useMemo(
    () => priceBreakdown({ unitPrice: displayOffer?.priceValue ?? 0, travellers, promoCode }),
    [displayOffer?.priceValue, travellers, promoCode]
  );
  const total = breakdown.total;

  const recheckPrice = async () => {
    setRecheckError('');
    setRechecking(true);
    try {
      const fresh = await getOffer(offerId, date);
      if (!fresh.available) {
        setUnavailable(true);
        return false;
      }
      if (displayOffer && pricesDiffer(fresh.priceValue, displayOffer.priceValue)) {
        setPriceChange({ oldPrice: displayOffer.priceValue, offer: fresh });
        setPriceConfirmed(false);
        return false;
      }
      setAcceptedOffer(fresh);
      setPriceConfirmed(true);
      return true;
    } catch (error) {
      setRecheckError(apiErrorMessage(error));
      return false;
    } finally {
      setRechecking(false);
    }
  };

  const handleReviewContinue = async () => {
    const ok = await recheckPrice();
    if (ok) setStep('passengers');
  };

  const handlePassengersContinue = () => {
    const errors = validatePassenger(passenger);
    setPassengerErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setStep('payment');
  };

  const acceptNewPrice = () => {
    if (!priceChange) return;
    setAcceptedOffer(priceChange.offer);
    setPriceChange(null);
    setPriceConfirmed(true);
    mutation.reset();
    if (step === 'review') setStep('passengers');
  };

  const declineNewPrice = () => {
    setPriceChange(null);
    setPriceConfirmed(false);
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!validatePromo(code)) {
      setPromoError('That promo code is not valid.');
      setPromoCode('');
      return;
    }
    setPromoError('');
    setPromoCode(code);
  };

  const clearPromo = () => {
    setPromoCode('');
    setPromoInput('');
    setPromoError('');
  };

  const handlePay = (event) => {
    event.preventDefault();
    if (!displayOffer || priceChange) return;
    const errors = validatePassenger(passenger);
    setPassengerErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStep('passengers');
      return;
    }

    mutation.mutate({
      offerId: displayOffer.offerId || offerId,
      expectedPrice: displayOffer.priceValue,
      acceptPriceChange: false,
      idempotencyKey: idempotencyKey || getOrCreateIdempotencyKey(offerId),
      details: {
        date: date || displayOffer.date,
        departureUtc: toUtcIso(date || displayOffer.date),
        travellers,
        cabin: displayOffer.class,
        passenger,
      },
      passengers: passenger,
      promoCode: promoCode || undefined,
      payment: { method, provider: method },
    });
  };

  if (!router.isReady || !offerId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <BookingSkeleton />
        <Footer />
      </div>
    );
  }

  if (booking) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <ConfirmationView booking={booking} offer={displayOffer} redirectNote="Taking you to your trip details…" />
        <Footer />
      </div>
    );
  }

  const genericError = mutation.isError && !priceChange && !unavailable && apiErrorMessage(mutation.error);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1 text-sm font-semibold text-gray-500 transition hover:text-primary-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to results
        </button>
      </div>

      {offerQuery.isLoading ? (
        <BookingSkeleton />
      ) : offerQuery.isError ? (
        <div className="mx-auto max-w-xl px-4 py-16">
          <Card className="p-8 text-center">
            <ExclamationTriangleIcon className="mx-auto h-10 w-10 text-amber-500" />
            <h1 className="mt-3 text-lg font-bold text-gray-900">This fare is no longer available</h1>
            <p className="mt-1 text-sm text-gray-500">{apiErrorMessage(offerQuery.error)}</p>
            <div className="mt-5">
              <Link href="/search">
                <Button>Search again</Button>
              </Link>
            </div>
          </Card>
        </div>
      ) : unavailable ? (
        <div className="mx-auto max-w-xl px-4 py-16">
          <Card className="p-8 text-center">
            <ExclamationTriangleIcon className="mx-auto h-10 w-10 text-amber-500" />
            <h1 className="mt-3 text-lg font-bold text-gray-900">This fare just sold out</h1>
            <p className="mt-1 text-sm text-gray-500">
              Availability changes by the second. Pick another offer to continue.
            </p>
            <div className="mt-5">
              <Link href="/search">
                <Button>Back to results</Button>
              </Link>
            </div>
          </Card>
        </div>
      ) : (
        <form onSubmit={handlePay} className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-8">
          <div className="space-y-4">
            <StepBar step={step} />

            {step === 'review' ? (
              <>
                <OfferSummary offer={displayOffer} date={date} travellers={travellers} />
                <Card className="p-5">
                  {priceConfirmed ? (
                    <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                      <CheckCircleIcon className="h-5 w-5" />
                      Fare revalidated — price unchanged.
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600">
                      Prices and availability are a moment in time. We&apos;ll recheck this fare before you continue.
                    </p>
                  )}
                  {recheckError ? (
                    <p className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{recheckError}</p>
                  ) : null}
                  <div className="mt-4 flex justify-end">
                    <Button type="button" onClick={handleReviewContinue} loading={rechecking}>
                      Continue to traveller details
                    </Button>
                  </div>
                </Card>
              </>
            ) : null}

            {step === 'passengers' ? (
              <>
                <PassengerForm
                  passenger={passenger}
                  onChange={setPassenger}
                  errors={passengerErrors}
                  disabled={mutation.isPending}
                />
                <div className="flex justify-between">
                  <Button type="button" variant="secondary" onClick={() => setStep('review')}>
                    Back
                  </Button>
                  <Button type="button" onClick={handlePassengersContinue}>
                    Continue to payment
                  </Button>
                </div>
              </>
            ) : null}

            {step === 'payment' ? (
              <>
                <Card className="p-5">
                  <h2 className="text-sm font-bold text-gray-900">Payment</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    You will not be charged until you press pay. The fare is revalidated one more time before capture.
                  </p>
                  <div className="mt-4 max-w-xs">
                    <Select
                      label="Payment method"
                      value={method}
                      onChange={(event) => setMethod(event.target.value)}
                      options={PAYMENT_METHODS}
                      disabled={mutation.isPending || Boolean(priceChange)}
                    />
                  </div>

                  <div className="mt-5 max-w-sm">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Promo code
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                        placeholder="TRAVEL10"
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm uppercase tabular-nums focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                        disabled={mutation.isPending}
                      />
                      <Button type="button" variant="secondary" onClick={applyPromo} disabled={mutation.isPending}>
                        Apply
                      </Button>
                    </div>
                    {promoError ? <p className="mt-1 text-xs text-red-600">{promoError}</p> : null}
                    {promoCode ? (
                      <p className="mt-1 flex items-center gap-2 text-xs text-emerald-700">
                        <CheckCircleIcon className="h-4 w-4" />
                        {breakdown.promo?.label} applied
                        <button type="button" onClick={clearPromo} className="font-semibold underline">
                          Remove
                        </button>
                      </p>
                    ) : null}
                  </div>
                  {priceConfirmed ? (
                    <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                      <CheckCircleIcon className="h-4 w-4" />
                      Fare revalidated — price unchanged.
                    </p>
                  ) : null}
                </Card>
                <div className="flex justify-between">
                  <Button type="button" variant="secondary" onClick={() => setStep('passengers')}>
                    Back
                  </Button>
                  <Button type="button" variant="ghost" onClick={recheckPrice} loading={rechecking}>
                    Recheck price
                  </Button>
                </div>
              </>
            ) : null}
          </div>

          <div className="space-y-4">
            <PriceSummary
              offer={displayOffer}
              travellers={travellers}
              pricing={{ ...breakdown, unitPrice: displayOffer.priceValue, currency: displayOffer.currency }}
            />

            {hold?.expiresAt ? (
              <p className="text-center text-[11px] font-semibold text-emerald-600">
                Inventory held until{' '}
                {new Date(hold.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            ) : null}

            {genericError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {genericError}
              </div>
            ) : null}

            {step === 'payment' ? (
              <>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  loading={mutation.isPending}
                  disabled={Boolean(priceChange) || unavailable || rechecking}
                >
                  <ShieldCheckIcon className="h-5 w-5" />
                  {mutation.isPending ? 'Revalidating & paying…' : `Pay ${format(total)}`}
                </Button>
                <p className="text-center text-[11px] text-gray-400">
                  By paying you agree to the fare rules and our terms. Prices include taxes.
                </p>
              </>
            ) : (
              <p className="text-center text-[11px] text-gray-400">
                Step {STEPS.findIndex((item) => item.id === step) + 1} of 3 · your fare is held while you complete
                checkout.
              </p>
            )}
          </div>
        </form>
      )}

      <Modal
        open={Boolean(priceChange)}
        onClose={declineNewPrice}
        title="The fare price changed"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={declineNewPrice}>
              Choose another flight
            </Button>
            <Button onClick={acceptNewPrice}>Accept new price</Button>
          </div>
        }
      >
        {priceChange ? (
          <div className="space-y-2 text-sm text-gray-600">
            <p>
              The fare is now{' '}
              <span className="font-bold text-gray-900">{format(priceChange.offer.priceValue)}</span> (was{' '}
              <span className="line-through">{format(priceChange.oldPrice)}</span>).
            </p>
            <p>You must accept the new price before your card is charged.</p>
          </div>
        ) : null}
      </Modal>

      <Footer />
    </div>
  );
}
