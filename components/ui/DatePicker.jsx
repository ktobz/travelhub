import { forwardRef, useId } from 'react';
import clsx from 'clsx';

/**
 * Native date input. Values are `YYYY-MM-DD` calendar dates; convert to a UTC
 * ISO timestamp with `lib/dates#toUtcIso` before sending them to the API.
 */
const DatePicker = forwardRef(function DatePicker(
  { label, error, className, id, required, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id || `date-${autoId}`;

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
          {label}
          {required ? <span className="ml-0.5 text-red-500">*</span> : null}
        </label>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        type="date"
        aria-invalid={Boolean(error)}
        className={clsx(
          'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-gray-900 transition',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/40',
          error ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-primary-500',
          className
        )}
        {...props}
      />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
});

export default DatePicker;
