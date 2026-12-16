import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import clsx from 'clsx';
import {
  ArrowsRightLeftIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  TrashIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { BusIcon, CarIcon, HotelIcon, PlaneIcon, TrainIcon } from 'lucide-react';
import { CABIN_OPTIONS } from '../lib/types';
import { addDaysIso, todayIsoDate } from '../lib/dates';
import AirportAutocomplete from './AirportAutocomplete';

const MODES = [
  { id: 'flights', label: 'Flights', icon: PlaneIcon },
  { id: 'hotels', label: 'Hotels', icon: HotelIcon },
  { id: 'trains', label: 'Trains', icon: TrainIcon },
  { id: 'buses', label: 'Buses', icon: BusIcon },
  { id: 'cars', label: 'Cars', icon: CarIcon },
];

const TRIP_TYPES = [
  { id: 'roundtrip', label: 'Round Trip' },
  { id: 'oneway', label: 'One Way' },
  { id: 'multicity', label: 'Multi-City' },
];

const DESTINATION_MODES = new Set(['hotels', 'cars']);
const MULTI_LEG_MODES = new Set(['flights', 'trains', 'buses']);

function EmptyLeg(date = '') {
  return { from: null, to: null, date };
}

function Counter({ label, hint, value, min, max, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        {hint ? <p className="text-[11px] text-gray-400">{hint}</p> : null}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-300 text-gray-600 disabled:opacity-40"
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <span className="w-5 text-center text-sm font-bold font-mono tabular-nums text-gray-900">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-300 text-gray-600 disabled:opacity-40"
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function SearchCard({ initial = {}, compact = false, onSearch }) {
  const router = useRouter();
  const minDate = useMemo(() => todayIsoDate(), []);
  const asAirport = (value) => (value ? { code: value, iata: value, city: value, label: value } : null);

  const [mode, setMode] = useState(initial.type || 'flights');
  const [tripType, setTripType] = useState(initial.tripType || 'roundtrip');
  const [from, setFrom] = useState(() => asAirport(initial.from));
  const [to, setTo] = useState(() => asAirport(initial.to));
  const [departure, setDeparture] = useState(initial.departure || '');
  const [returnDate, setReturnDate] = useState(initial.returnDate || '');
  const [legs, setLegs] = useState([EmptyLeg(initial.departure || '')]);
  const [adults, setAdults] = useState(Number(initial.adults) || 1);
  const [children, setChildren] = useState(Number(initial.children) || 0);
  const [infants, setInfants] = useState(Number(initial.infants) || 0);
  const [cabin, setCabin] = useState(initial.cabin || 'economy');
  const [errors, setErrors] = useState({});
  const [travellersOpen, setTravellersOpen] = useState(false);
  const travellersRef = useRef(null);

  useEffect(() => {
    if (!travellersOpen) return;
    function handleOutside(event) {
      if (travellersRef.current && !travellersRef.current.contains(event.target)) {
        setTravellersOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [travellersOpen]);

  const isDestinationMode = DESTINATION_MODES.has(mode);
  const showTripType = MULTI_LEG_MODES.has(mode);
  const isMultiCity = showTripType && tripType === 'multicity';
  const travellers = adults + children + infants;

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    if (!MULTI_LEG_MODES.has(next) && tripType === 'multicity') setTripType('roundtrip');
  };

  const swap = () => {
    if (isDestinationMode) return;
    setFrom(to);
    setTo(from);
    setErrors((prev) => ({ ...prev, from: undefined, to: undefined }));
  };

  const updateLeg = (index, patch) => {
    setLegs((prev) => prev.map((leg, i) => (i === index ? { ...leg, ...patch } : leg)));
    setErrors((prev) => ({ ...prev, [`leg-${index}`]: undefined }));
  };

  const addLeg = () => {
    setLegs((prev) => (prev.length >= 4 ? prev : [...prev, EmptyLeg()]));
  };

  const removeLeg = (index) => {
    setLegs((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const validate = () => {
    const next = {};
    if (isDestinationMode) {
      if (!to) next.to = 'Choose a destination city.';
    } else if (isMultiCity) {
      legs.forEach((leg, index) => {
        if (!leg.from) next[`leg-${index}`] = 'Choose a departure city.';
        else if (!leg.to) next[`leg-${index}`] = 'Choose a destination city.';
        else if (leg.from.code === leg.to.code) next[`leg-${index}`] = 'Origin and destination must differ.';
        else if (!leg.date) next[`leg-${index}`] = 'Choose a date for this leg.';
      });
    } else {
      if (!from) next.from = 'Choose a departure city.';
      if (!to) next.to = 'Choose a destination city.';
      if (from && to && from.code === to.code) next.to = 'Origin and destination must differ.';
      if (!departure) next.departure = 'Choose a departure date.';
    }
    if (isDestinationMode && !departure) next.departure = 'Choose a check-in date.';
    if (isDestinationMode && !returnDate) next.returnDate = 'Choose a check-out date.';
    if (infants > adults) next.infants = 'Each infant needs an adult.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const params = new URLSearchParams();
    params.set('type', mode);
    params.set('adults', String(adults));
    params.set('children', String(children));
    params.set('infants', String(infants));
    params.set('cabin', cabin);

    if (isDestinationMode) {
      params.set('to', to.code);
      params.set('city', to.code);
      params.set('departure', departure);
      params.set('returnDate', returnDate);
    } else if (isMultiCity) {
      params.set('from', legs[0].from.code);
      params.set('to', legs[0].to.code);
      params.set('departure', legs[0].date);
      params.set('tripType', 'multicity');
      params.set('legs', JSON.stringify(legs.map((leg) => ({ from: leg.from.code, to: leg.to.code, date: leg.date }))));
    } else {
      params.set('from', from.code);
      params.set('to', to.code);
      params.set('departure', departure);
      params.set('tripType', tripType);
      if (tripType === 'roundtrip' && returnDate) params.set('returnDate', returnDate);
    }

    const target = `/search?${params.toString()}`;
    onSearch?.(params);
    router.push(target);
  };

  const handleReturnToggle = () => {
    setReturnDate((value) => (value ? '' : addDaysIso(departure || minDate, 7)));
  };

  return (
    <form onSubmit={handleSubmit} className={clsx('w-full', compact ? '' : 'rounded-2xl bg-white p-4 shadow-brand sm:p-6')}>
      {/* Mode switcher — 5 equal columns, never scrolls on small screens */}
      <div className="mb-3 grid grid-cols-5 gap-1 rounded-xl bg-surface p-1">
        {MODES.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchMode(item.id)}
              aria-pressed={active}
              className={clsx(
                'flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[10px] font-semibold transition sm:flex-row sm:text-xs',
                active ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-white'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {showTripType ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {TRIP_TYPES.map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => {
                setTripType(type.id);
                setErrors({});
              }}
              className={clsx(
                'rounded-full px-3 py-1 text-xs font-semibold transition',
                tripType === type.id ? 'bg-primary-50 text-primary-700' : 'text-gray-500 hover:bg-gray-50'
              )}
            >
              {type.label}
            </button>
          ))}
        </div>
      ) : null}

      {isMultiCity ? (
        <div className="space-y-2">
          {legs.map((leg, index) => (
            <div key={index} className="grid gap-2 rounded-xl border border-gray-100 p-2 sm:grid-cols-[1fr_1fr_auto_auto]">
              <AirportAutocomplete
                label={index === 0 ? 'From' : `Leg ${index + 1} from`}
                value={leg.from}
                onChange={(airport) => updateLeg(index, { from: airport })}
                placeholder="Departure"
              />
              <AirportAutocomplete
                label="To"
                value={leg.to}
                onChange={(airport) => updateLeg(index, { to: airport })}
                placeholder="Destination"
              />
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Date</label>
                <input
                  type="date"
                  min={minDate}
                  value={leg.date}
                  onChange={(event) => updateLeg(index, { date: event.target.value })}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => removeLeg(index)}
                  disabled={legs.length <= 1}
                  className="mb-0.5 rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-30"
                  aria-label="Remove leg"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
              {errors[`leg-${index}`] ? (
                <p className="text-xs text-red-600 sm:col-span-4">{errors[`leg-${index}`]}</p>
              ) : null}
            </div>
          ))}
          {legs.length < 4 ? (
            <button
              type="button"
              onClick={addLeg}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-50"
            >
              <PlusIcon className="h-4 w-4" />
              Add another flight
            </button>
          ) : null}
        </div>
      ) : (
        <div className={clsx('grid gap-3', isDestinationMode ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-5')}>
          {!isDestinationMode ? (
            <div className="relative">
              <AirportAutocomplete
                label="From"
                value={from}
                onChange={setFrom}
                placeholder="Lagos (LOS)"
                error={errors.from}
                required
                autoFocus={!from && Boolean(to)}
              />
              <button
                type="button"
                onClick={swap}
                className="absolute right-2 top-[34px] z-10 hidden h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:text-primary-600 md:flex"
                aria-label="Swap origin and destination"
              >
                <ArrowsRightLeftIcon className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          <AirportAutocomplete
            label={isDestinationMode ? (mode === 'cars' ? 'Pick-up city' : 'Destination') : 'To'}
            value={to}
            onChange={setTo}
            placeholder={isDestinationMode ? 'Barcelona (BCN)' : 'London (LHR)'}
            error={errors.to}
            required
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              {isDestinationMode ? 'Check-in' : 'Departure'}
            </label>
            <div className="relative">
              <CalendarDaysIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                min={minDate}
                value={departure}
                onChange={(event) => {
                  setDeparture(event.target.value);
                  if (returnDate && event.target.value && returnDate < event.target.value) setReturnDate('');
                  setErrors((prev) => ({ ...prev, departure: undefined }));
                }}
                className={clsx(
                  'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40',
                  errors.departure ? 'border-red-400' : 'border-gray-300 focus:border-primary-500'
                )}
              />
            </div>
            {errors.departure ? <p className="mt-1 text-xs text-red-600">{errors.departure}</p> : null}
          </div>

          {!isDestinationMode ? (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {isDestinationMode ? 'Check-out' : 'Return'}
                </span>
                {tripType === 'roundtrip' ? (
                  <button type="button" onClick={handleReturnToggle} className="text-[10px] font-semibold text-primary-600">
                    {returnDate ? 'Clear' : 'Add return'}
                  </button>
                ) : null}
              </div>
              <div className="relative">
                <CalendarDaysIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  min={departure || minDate}
                  value={returnDate}
                  disabled={tripType === 'oneway'}
                  onChange={(event) => {
                    setReturnDate(event.target.value);
                    setErrors((prev) => ({ ...prev, returnDate: undefined }));
                  }}
                  className={clsx(
                    'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 disabled:bg-gray-50 disabled:text-gray-400',
                    errors.returnDate ? 'border-red-400' : 'border-gray-300 focus:border-primary-500'
                  )}
                />
              </div>
              {errors.returnDate ? <p className="mt-1 text-xs text-red-600">{errors.returnDate}</p> : null}
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Check-out</label>
              <div className="relative">
                <CalendarDaysIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  min={departure || minDate}
                  value={returnDate}
                  onChange={(event) => {
                    setReturnDate(event.target.value);
                    setErrors((prev) => ({ ...prev, returnDate: undefined }));
                  }}
                  className={clsx(
                    'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40',
                    errors.returnDate ? 'border-red-400' : 'border-gray-300 focus:border-primary-500'
                  )}
                />
              </div>
              {errors.returnDate ? <p className="mt-1 text-xs text-red-600">{errors.returnDate}</p> : null}
            </div>
          )}

          {/* Travellers + cabin */}
          <div className="relative" ref={travellersRef}>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Travellers &amp; cabin</label>
            <button
              type="button"
              onClick={() => setTravellersOpen((open) => !open)}
              aria-expanded={travellersOpen}
              className="flex w-full items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-left text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
            >
              <UserGroupIcon className="h-4 w-4 text-gray-400" />
              <span className="truncate">
                <span className="font-mono tabular-nums">{travellers}</span> {travellers === 1 ? 'traveller' : 'travellers'} ·{' '}
                {CABIN_OPTIONS.find((option) => option.value === cabin)?.label}
              </span>
              <ChevronDownIcon className={`ml-auto h-4 w-4 shrink-0 text-gray-400 transition ${travellersOpen ? 'rotate-180' : ''}`} />
            </button>
            {travellersOpen ? (
              <div className="absolute right-0 z-50 mt-1 w-72 rounded-xl border border-gray-100 bg-white p-4 shadow-xl">
                <Counter label="Adults" hint="12+ years" value={adults} min={1} max={9} onChange={setAdults} />
                <Counter label="Children" hint="2–11 years" value={children} min={0} max={8} onChange={setChildren} />
                <Counter label="Infants" hint="Under 2" value={infants} min={0} max={adults} onChange={setInfants} />
                {errors.infants ? <p className="text-xs text-red-600">{errors.infants}</p> : null}
                <div className="mt-2 border-t border-gray-100 pt-3">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Cabin class</label>
                  <select
                    value={cabin}
                    onChange={(event) => setCabin(event.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
                  >
                    {CABIN_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setTravellersOpen(false)}
                  className="mt-3 w-full rounded-lg bg-primary-600 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  Done
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="hidden text-[11px] text-gray-400 sm:block">
          Real availability · Prices revalidated at checkout · No hidden fees
        </p>
        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-3 text-sm font-bold text-white shadow-brand transition hover:from-primary-700 hover:to-primary-800 sm:w-auto"
        >
          <MagnifyingGlassIcon className="h-4 w-4" />
          Search {MODES.find((item) => item.id === mode)?.label}
        </button>
      </div>
    </form>
  );
}
