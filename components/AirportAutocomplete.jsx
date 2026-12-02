import { useEffect, useId, useRef, useState } from 'react';
import clsx from 'clsx';
import api from '../lib/api';

const cache = new Map();

export default function AirportAutocomplete({
  label,
  value,
  onChange,
  placeholder = 'City or airport',
  error,
  required = false,
  icon = null,
  autoFocus = false,
}) {
  const inputId = `airport-${useId()}`;
  const [query, setQuery] = useState(value?.label || '');
  const [options, setOptions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const timer = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => {
    setQuery(value?.label || '');
  }, [value]);

  useEffect(() => {
    function onDocClick(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const runSearch = (text) => {
    const q = text.trim();
    clearTimeout(timer.current);
    if (q.length < 1) {
      setOptions([]);
      setOpen(false);
      return;
    }
    if (cache.has(q.toLowerCase())) {
      setOptions(cache.get(q.toLowerCase()));
      setOpen(true);
      return;
    }
    timer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/api/v1/airports/', { params: { q } });
        const list = data.airports || [];
        cache.set(q.toLowerCase(), list);
        setOptions(list);
        setOpen(true);
        setActive(list.length ? 0 : -1);
      } catch {
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 200);
  };

  const handleInput = (event) => {
    const text = event.target.value;
    setQuery(text);
    if (value) onChange(null);
    runSearch(text);
  };

  const select = (airport) => {
    onChange(airport);
    setQuery(airport.label);
    setOpen(false);
    setActive(-1);
  };

  const handleKeyDown = (event) => {
    if (!open) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && active >= 0 && options[active]) {
      event.preventDefault();
      select(options[active]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="relative w-full" ref={rootRef}>
      {label ? (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
          {label}
          {required ? <span className="ml-0.5 text-red-500">*</span> : null}
        </label>
      ) : null}
      <div className="relative">
        {icon ? <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span> : null}
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${inputId}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          autoFocus={autoFocus}
          value={query}
          onChange={handleInput}
          onFocus={() => query && runSearch(query)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={clsx(
            'w-full rounded-xl border bg-white py-2.5 text-sm text-gray-900 placeholder-gray-400 transition',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/40',
            icon ? 'pl-9 pr-3' : 'px-3',
            error ? 'border-red-400' : 'border-gray-300 focus:border-primary-500'
          )}
        />
        {loading ? (
          <span className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        ) : null}
      </div>
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}

      {open && options.length > 0 ? (
        <ul
          id={`${inputId}-list`}
          role="listbox"
          className="absolute z-40 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-gray-100 bg-white py-1 shadow-xl"
        >
          {options.map((airport, index) => (
            <li
              key={`${airport.code}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onMouseDown={(event) => {
                event.preventDefault();
                select(airport);
              }}
              className={clsx(
                'flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm',
                index === active ? 'bg-primary-50 text-primary-800' : 'text-gray-700'
              )}
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">{airport.city}</span>
                <span className="block truncate text-xs text-gray-400">{airport.country}</span>
              </span>
              <span className="shrink-0 rounded-md bg-gray-100 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-gray-700">
                {airport.iata || airport.code}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
