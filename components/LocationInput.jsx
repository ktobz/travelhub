import { useState, useRef, useEffect } from 'react';
import { MapPinIcon } from '@heroicons/react/24/outline';
import api from '../lib/api';

const cache = new Map();

const LocationInput = ({ value, onChange, placeholder = 'Where?', accent = 'primary' }) => {
  const [query, setQuery] = useState(value || '');
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setIsOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const runSearch = (q) => {
    const text = (q || '').trim();
    clearTimeout(timerRef.current);
    if (!text) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }
    const key = text.toLowerCase();
    if (cache.has(key)) {
      setSuggestions(cache.get(key));
      setIsOpen(true);
      return;
    }
    timerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/api/v1/airports/', { params: { q: text } });
        const list = data.airports || [];
        cache.set(key, list);
        setSuggestions(list);
        setIsOpen(true);
        setHighlightIdx(list.length ? 0 : -1);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 200);
  };

  const select = (airport) => {
    onChange(airport.city);
    setQuery(airport.city);
    setIsOpen(false);
    setHighlightIdx(-1);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (!isOpen || !suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' && highlightIdx >= 0 && suggestions[highlightIdx]) {
      e.preventDefault();
      select(suggestions[highlightIdx]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const ringColor = accent === 'luxury' ? 'focus:ring-luxury-500' : 'focus:ring-primary-500';

  return (
    <div className="relative" ref={wrapperRef}>
      <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" style={{ zIndex: 1 }} />
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
          runSearch(e.target.value);
        }}
        onFocus={() => runSearch(query)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        className={`w-full pl-10 pr-8 py-3 bg-white text-gray-900 border border-gray-300 rounded-lg ${ringColor} focus:border-transparent shadow-sm`}
      />
      {loading ? (
        <span className="absolute right-3 top-3 h-4 w-4 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      ) : null}
      {isOpen && suggestions.length > 0 && (
        <ul role="listbox" className="absolute z-50 left-0 right-0 mt-1 bg-white/95 backdrop-blur-md rounded-lg shadow-xl border border-white/30 max-h-56 overflow-y-auto">
          {suggestions.map((airport, i) => (
            <li
              key={`${airport.code}-${i}`}
              onMouseDown={(e) => {
                e.preventDefault();
                select(airport);
              }}
              onMouseEnter={() => setHighlightIdx(i)}
              className={`px-4 py-2.5 cursor-pointer text-sm flex items-center justify-between ${i === highlightIdx ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              <span className="flex items-center">
                <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
                {airport.city}
              </span>
              <span className="font-mono text-xs tabular-nums text-gray-400">{airport.code}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LocationInput;
