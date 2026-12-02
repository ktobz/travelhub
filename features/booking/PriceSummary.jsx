import { ClockIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { useCurrency } from '../../lib/currency';
import { formatLocalDateTime } from '../../lib/dates';

export default function PriceSummary({ offer, travellers = 1, pricing }) {
  const { format } = useCurrency();
  const unit = pricing?.unitPrice ?? offer?.priceValue ?? 0;
  const currency = pricing?.currency || offer?.currency || 'USD';
  const total = pricing?.total ?? unit * travellers;
  const hasBreakdown = pricing?.base != null;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-gray-900">Price summary</h2>
      <p className="mt-1 text-xs text-gray-500">
        Revalidated {offer?.revalidatedAt ? formatLocalDateTime(offer.revalidatedAt) : 'just now'}
      </p>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-gray-600">
            Base fare × {travellers} {travellers === 1 ? 'traveller' : 'travellers'}
          </dt>
          <dd className="font-semibold text-gray-900">
            {format(hasBreakdown ? pricing.base : unit * travellers, currency)}
          </dd>
        </div>
        {hasBreakdown ? (
          <>
            <div className="flex items-center justify-between">
              <dt className="text-gray-600">Airport tax</dt>
              <dd className="font-semibold text-gray-900">{format(pricing.airportTax, currency)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-gray-600">Security &amp; service fee</dt>
              <dd className="font-semibold text-gray-900">{format(pricing.serviceFee, currency)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-gray-600">Booking fee</dt>
              <dd className="font-semibold text-gray-900">{format(pricing.bookingFee, currency)}</dd>
            </div>
            {pricing.discount > 0 ? (
              <div className="flex items-center justify-between text-emerald-700">
                <dt>Promo {pricing.promo?.code}</dt>
                <dd className="font-semibold">−{format(pricing.discount, currency)}</dd>
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex items-center justify-between">
            <dt className="text-gray-600">Taxes &amp; fees</dt>
            <dd className="font-semibold text-gray-900">Included</dd>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
          <dt className="text-base font-bold text-gray-900">Total</dt>
          <dd className="text-xl font-extrabold text-gray-900">{format(total, currency)}</dd>
        </div>
      </dl>

      <div className="mt-4 space-y-2 rounded-xl bg-emerald-50/70 p-3 text-[11px] text-emerald-800">
        <p className="flex items-center gap-1.5">
          <ClockIcon className="h-3.5 w-3.5" />
          Prices and availability are rechecked before your card is charged.
        </p>
        <p className="flex items-center gap-1.5">
          <ShieldCheckIcon className="h-3.5 w-3.5" />
          If the fare changes, you&apos;ll review the new price before paying.
        </p>
      </div>
    </div>
  );
}
