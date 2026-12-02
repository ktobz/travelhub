import { forwardRef, useId } from 'react';
import clsx from 'clsx';

const Select = forwardRef(function Select(
  { label, error, options = [], placeholder, className, id, required, ...props },
  ref
) {
  const autoId = useId();
  const selectId = id || `select-${autoId}`;

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={selectId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
          {label}
          {required ? <span className="ml-0.5 text-red-500">*</span> : null}
        </label>
      ) : null}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={Boolean(error)}
        className={clsx(
          'w-full appearance-none rounded-xl border bg-white px-4 py-2.5 text-sm text-gray-900 transition',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/40',
          error ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-primary-500',
          className
        )}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
});

export default Select;
