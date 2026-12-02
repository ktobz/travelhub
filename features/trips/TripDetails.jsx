import { useState } from 'react';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDownTrayIcon, ArrowLeftIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { Button, Card, CardBody, CardHeader } from '../../components/ui';
import api from '../../lib/api';
import { apiErrorMessage } from '../../lib/apiClient';
import { useCurrency } from '../../lib/currency';
import { formatLocalDate, formatLocalDateTime } from '../../lib/dates';
import { queryKeys } from '../../lib/queryClient';
import StatusBadge from './StatusBadge';

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-right font-semibold text-gray-900">{value || '—'}</dd>
    </div>
  );
}

export default function TripDetails({ booking }) {
  const offer = booking?.details?.offer;
  const passenger = booking?.details?.passenger || booking?.details?.passengers;
  const paymentMethod = booking?.payment?.method || booking?.payment?.provider;
  const status = booking?.status || 'pending';
  const queryClient = useQueryClient();
  const { format } = useCurrency();
  const [actionError, setActionError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const downloadTicket = () => {
    const lines = [
      'TravelHub e-ticket',
      '==================',
      `Booking: #${booking.id}`,
      `Status: ${status}`,
      `Type: ${booking.type}`,
      offer ? `${offer.airline || offer.name || ''}` : '',
      offer ? `${offer.from || offer.location || ''} ${offer.to ? `→ ${offer.to}` : ''}` : '',
      offer?.departure ? `Departure: ${offer.departure}${offer.arrival ? ` → ${offer.arrival}` : ''}` : '',
      `Traveller: ${[passenger?.firstName, passenger?.lastName].filter(Boolean).join(' ') || '—'}`,
      `Email: ${passenger?.email || '—'}`,
      `Total: ${format(booking.totalPrice)}`,
      `Booked: ${formatLocalDateTime(booking.created_at)}`,
    ].filter(Boolean);
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `travelhub-e-ticket-${booking.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const cancelBooking = async () => {
    if (!window.confirm('Cancel this booking? Refund eligibility depends on the fare rules.')) return;
    setCancelling(true);
    setActionError('');
    try {
      await api.put(`/api/bookings/${booking.id}`, { status: 'cancelled' });
      await queryClient.invalidateQueries({ queryKey: queryKeys.trip(booking.id) });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    } catch (error) {
      setActionError(apiErrorMessage(error));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/trips" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-primary-700">
        <ArrowLeftIcon className="h-4 w-4" />
        All trips
      </Link>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Trip #{booking.id}</h1>
          <p className="mt-1 text-sm text-gray-500">Booked {formatLocalDateTime(booking.created_at)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={status} />
          <Button size="sm" variant="secondary" onClick={downloadTicket}>
            <ArrowDownTrayIcon className="h-4 w-4" />
            E-ticket
          </Button>
          {status === 'pending' || status === 'confirmed' ? (
            <Button size="sm" variant="danger" onClick={cancelBooking} loading={cancelling}>
              Cancel booking
            </Button>
          ) : null}
        </div>
      </div>

      {actionError ? (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{actionError}</p>
      ) : null}

      {offer ? (
        <Card className="mb-4">
          <CardHeader className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-900">
                {offer.type === 'hotel' ? offer.name : offer.type === 'car' ? `${offer.company} · ${offer.name}` : offer.airline}
              </p>
              <p className="text-xs text-gray-500">
                {offer.type === 'hotel' || offer.type === 'car' ? offer.location : `${offer.from} → ${offer.to}`}
              </p>
            </div>
            <span className="rounded-full bg-gray-50 px-3 py-1 text-xs font-semibold capitalize text-gray-600">
              {offer.class || booking.type}
            </span>
          </CardHeader>
          <CardBody>
            {offer.departure ? (
              <div className="grid grid-cols-3 items-center gap-2 text-center">
                <div>
                  <p className="text-xl font-extrabold text-gray-900">{offer.departure}</p>
                  <p className="text-xs text-gray-500">{offer.fromCode}</p>
                </div>
                <div className="text-xs text-gray-400">
                  <ClockIcon className="mx-auto h-4 w-4" />
                  {offer.duration} · {offer.stops}
                </div>
                <div>
                  <p className="text-xl font-extrabold text-gray-900">{offer.arrival}</p>
                  <p className="text-xs text-gray-500">{offer.toCode}</p>
                </div>
              </div>
            ) : (
              <div className="text-center text-sm text-gray-600">
                Rating {offer.rating}
                {offer.stars ? ` · ${offer.stars}-star` : ''}
              </div>
            )}
            <div className="mt-4 rounded-xl bg-gray-50 px-4 py-2 text-center text-xs text-gray-500">
              Travel date:{' '}
              {formatLocalDate(
                booking.details?.departureUtc || booking.details?.date || offer.date
              )}
            </div>
          </CardBody>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-bold text-gray-900">Traveller</h2>
          </CardHeader>
          <CardBody className="divide-y divide-gray-50">
            {passenger ? (
              <>
                <Row label="Name" value={[passenger.firstName, passenger.lastName].filter(Boolean).join(' ')} />
                <Row label="Email" value={passenger.email} />
                <Row label="Phone" value={passenger.phone} />
              </>
            ) : (
              <Row label="Name" value="—" />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-bold text-gray-900">Payment</h2>
          </CardHeader>
          <CardBody className="divide-y divide-gray-50">
            <Row label="Total" value={format(booking.totalPrice)} />
            <Row label="Method" value={paymentMethod ? String(paymentMethod).toUpperCase() : '—'} />
            <Row label="Status" value={status} />
          </CardBody>
        </Card>
      </div>

      {status === 'pending' ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <ClockIcon className="mt-0.5 h-5 w-5" />
          Your booking is being confirmed. This page refreshes automatically — you can safely close it.
        </div>
      ) : null}
      {status === 'confirmed' ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircleIcon className="mt-0.5 h-5 w-5" />
          Your booking is confirmed. A confirmation email has been sent.
        </div>
      ) : null}

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-sm font-bold text-gray-900">Status timeline</h2>
        </CardHeader>
        <CardBody>
          <ol className="space-y-3">
            <li className="flex items-start gap-3 text-sm">
              <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold text-gray-900">Booking created</p>
                <p className="text-xs text-gray-500">{formatLocalDateTime(booking.created_at)}</p>
              </div>
            </li>
            <li className="flex items-start gap-3 text-sm">
              {status === 'cancelled' ? (
                <XCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              ) : status === 'confirmed' || status === 'completed' ? (
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              )}
              <div>
                <p className="font-semibold text-gray-900">
                  {status === 'cancelled' ? 'Booking cancelled' : status === 'confirmed' || status === 'completed' ? 'Booking confirmed' : 'Awaiting confirmation'}
                </p>
                <p className="text-xs text-gray-500">{formatLocalDateTime(booking.updated_at)}</p>
                {status === 'cancelled' ? (
                  <p className="mt-1 text-xs text-gray-500">
                    Refunds, when eligible, are returned to the original payment method within 5–10 business days.
                  </p>
                ) : null}
              </div>
            </li>
          </ol>
        </CardBody>
      </Card>
    </div>
  );
}
