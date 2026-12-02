import Link from 'next/link';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui';
import { useCurrency } from '../../lib/currency';
import { formatLocalDateTime } from '../../lib/dates';

export default function ConfirmationView({ booking, offer, redirectNote }) {
  const { format } = useCurrency();
  const status = booking?.status || 'confirmed';
  const total = booking?.totalPrice ?? booking?.total_price ?? 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircleIcon className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-gray-900">You&apos;re booked!</h1>
        <p className="mt-1 text-sm text-gray-500">
          Confirmation <span className="font-semibold text-gray-700">#{booking?.id}</span>
        </p>

        <div className="mt-6 rounded-xl bg-gray-50 p-4 text-left">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Status</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
              {status}
            </span>
          </div>
          {offer ? (
            <div className="mt-3 space-y-1">
              <p className="text-base font-bold text-gray-900">
                {offer.type === 'hotel' ? offer.name : offer.type === 'car' ? `${offer.company} · ${offer.name}` : offer.airline}
              </p>
              <p className="text-sm text-gray-600">
                {offer.type === 'hotel' || offer.type === 'car' ? offer.location : `${offer.from} → ${offer.to}`}
              </p>
              {offer.departure ? (
                <p className="text-sm text-gray-600">
                  {offer.departure}
                  {offer.arrival ? ` → ${offer.arrival}` : ''} · {offer.duration} · {offer.stops}
                </p>
              ) : null}
            </div>
          ) : null}
          <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 text-sm">
            <span className="text-gray-500">Total paid</span>
            <span className="text-lg font-extrabold text-gray-900">{format(total)}</span>
          </div>
          <p className="mt-2 text-[11px] text-gray-400">
            Booked {formatLocalDateTime(booking?.created_at)} · times shown in your local timezone
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href={`/trips/${booking?.id}`}>
            <Button>View trip details</Button>
          </Link>
          <Link href="/search">
            <Button variant="secondary">Book another flight</Button>
          </Link>
        </div>
        {redirectNote ? <p className="mt-4 text-[11px] text-gray-400">{redirectNote}</p> : null}
      </div>
    </div>
  );
}
