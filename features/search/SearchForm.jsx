import { useEffect, useMemo, useState } from 'react';
import { ArrowRightIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { Button, DatePicker, Input, Select } from '../../components/ui';
import { addDaysIso, todayIsoDate } from '../../lib/dates';
import { CABIN_OPTIONS, DEFAULT_SEARCH } from './types';

function normalizeInitial(initialValues) {
  return {
    ...DEFAULT_SEARCH,
    ...initialValues,
    adults: Number(initialValues?.adults) || 1,
  };
}

export default function SearchForm({ initialValues, onSearch, loading = false, autoFocus = false }) {
  const [values, setValues] = useState(() => normalizeInitial(initialValues));
  const [errors, setErrors] = useState({});
  const minDate = useMemo(() => todayIsoDate(), []);

  useEffect(() => {
    setValues(normalizeInitial(initialValues));
  }, [initialValues]);

  const update = (field) => (event) => {
    const raw = event?.target ? event.target.value : event;
    setValues((prev) => {
      const next = { ...prev, [field]: raw };
      if (field === 'departure' && next.returnDate && next.returnDate < raw) {
        next.returnDate = raw;
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!values.from.trim()) nextErrors.from = 'Enter a departure city or airport code.';
    if (!values.to.trim()) nextErrors.to = 'Enter a destination city or airport code.';
    if (!values.departure) nextErrors.departure = 'Choose a departure date.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSearch?.({ ...values, from: values.from.trim(), to: values.to.trim() });
  };

  const handleReturnToggle = () => {
    update('returnDate')(values.returnDate ? '' : addDaysIso(values.departure || minDate, 7));
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-wrap items-center gap-2 pb-4">
        <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">Flights</span>
        <button
          type="button"
          onClick={handleReturnToggle}
          className="rounded-full border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-600 transition hover:border-primary-300 hover:text-primary-700"
        >
          {values.returnDate ? 'Round trip' : 'One way'}
        </button>
        <Select
          aria-label="Cabin class"
          value={values.cabin}
          onChange={update('cabin')}
          options={CABIN_OPTIONS}
          className="ml-auto w-auto py-1.5 text-xs"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto]">
        <Input
          label="From"
          placeholder="Lagos (LOS)"
          value={values.from}
          onChange={update('from')}
          error={errors.from}
          autoFocus={autoFocus}
          autoComplete="off"
        />
        <Input
          label="To"
          placeholder="London (LHR)"
          value={values.to}
          onChange={update('to')}
          error={errors.to}
          autoComplete="off"
        />
        <DatePicker
          label="Departure"
          value={values.departure}
          min={minDate}
          onChange={update('departure')}
          error={errors.departure}
        />
        <DatePicker
          label="Return"
          value={values.returnDate}
          min={values.departure || minDate}
          onChange={update('returnDate')}
        />
        <Select
          label="Travellers"
          value={values.adults}
          onChange={(event) => update('adults')(Number(event.target.value))}
          options={[1, 2, 3, 4, 5, 6].map((n) => ({
            value: n,
            label: `${n} ${n === 1 ? 'adult' : 'adults'}`,
          }))}
        />
      </div>

      <div className="mt-4 flex items-center justify-end">
        <Button type="submit" loading={loading} className="min-w-[160px]">
          <MagnifyingGlassIcon className="h-4 w-4" />
          Search flights
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
