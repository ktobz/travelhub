import { Select } from '../../components/ui';
import { useCurrency } from '../../lib/currency';

const STOPS_OPTIONS = [
  { value: 'any', label: 'Any number of stops' },
  { value: '0', label: 'Non-stop only' },
  { value: '1', label: 'Up to 1 stop' },
];

const SORT_OPTIONS = [
  { value: 'best', label: 'Best' },
  { value: 'cheapest', label: 'Cheapest' },
  { value: 'fastest', label: 'Fastest' },
];

export default function Filters({ filters, onChange, airlines = [], priceBounds, resultCount = 0 }) {
  const { format } = useCurrency();
  const { maxPrice, stops, airline, sort, hideSoldOut } = filters;
  const min = priceBounds?.min ?? 0;
  const max = priceBounds?.max ?? 0;
  const disabled = max <= min;

  return (
    <aside className="space-y-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-900">Filters</h2>
        <span className="text-xs text-gray-400">{resultCount} result{resultCount === 1 ? '' : 's'}</span>
      </div>

      <Select
        label="Sort by"
        value={sort}
        onChange={(event) => onChange({ ...filters, sort: event.target.value })}
        options={SORT_OPTIONS}
      />

      <Select
        label="Stops"
        value={stops}
        onChange={(event) => onChange({ ...filters, stops: event.target.value })}
        options={STOPS_OPTIONS}
      />

      <Select
        label="Airline"
        value={airline}
        onChange={(event) => onChange({ ...filters, airline: event.target.value })}
        placeholder="All airlines"
        options={airlines.map((name) => ({ value: name, label: name }))}
      />

      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-600">
        Hide sold out
        <input
          type="checkbox"
          checked={Boolean(hideSoldOut)}
          onChange={(event) => onChange({ ...filters, hideSoldOut: event.target.checked })}
          className="h-4 w-4 accent-primary-600"
        />
      </label>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">Max price</span>
          <span className="text-sm font-bold text-gray-900">{format(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={min}
          max={Math.max(max, min)}
          value={maxPrice}
          disabled={disabled}
          onChange={(event) => onChange({ ...filters, maxPrice: Number(event.target.value) })}
          className="w-full accent-primary-600 disabled:opacity-50"
          aria-label="Maximum price"
        />
        <div className="mt-1 flex justify-between text-[11px] text-gray-400">
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          onChange({
            maxPrice: priceBounds?.max ?? 0,
            stops: 'any',
            airline: '',
            sort: 'best',
            hideSoldOut: false,
          })
        }
        className="w-full rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600 transition hover:border-gray-300 hover:text-gray-800"
      >
        Reset filters
      </button>
    </aside>
  );
}
