import { useState, useRef, useEffect } from 'react';
import { MapPinIcon } from '@heroicons/react/24/outline';

const popularLocations = [
  'New York', 'London', 'Paris', 'Tokyo', 'Dubai', 'Singapore', 'Los Angeles', 'Barcelona', 'Rome', 'Miami', 'Berlin', 'Amsterdam', 'Sydney', 'Bangkok', 'Hong Kong', 'Chicago', 'San Francisco', 'Mumbai', 'Seoul', 'Shanghai',
];

function filterLocations(query) {
  if (!query) return popularLocations.slice(0, 6);
  const q = query.toLowerCase();
  return popularLocations.filter((l) => l.toLowerCase().includes(q)).slice(0, 7);
}

const LocationInput = ({ value, onChange, placeholder = 'Where?', accent = 'primary' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setSuggestions(filterLocations(value));
    setHighlightIdx(-1);
  }, [value]);

  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const select = (loc) => {
    onChange(loc);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (!isOpen || !suggestions.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlightIdx((h) => Math.min(h + 1, suggestions.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlightIdx((h) => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter' && highlightIdx >= 0) { e.preventDefault(); select(suggestions[highlightIdx]); }
    else if (e.key === 'Escape') setIsOpen(false);
  };

  const ringColor = accent === 'luxury' ? 'focus:ring-luxury-500' : 'focus:ring-primary-500';

  return (
    <div className="relative" ref={wrapperRef}>
      <MapPinIcon className={`absolute left-3 top-3 h-5 w-5 text-gray-400 group-focus-within:text-${accent}-600 transition-colors duration-300`} style={{ zIndex: 1 }} />
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => { setSuggestions(filterLocations(value)); setIsOpen(true); }}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        className={`w-full pl-10 pr-3 py-3 bg-white text-gray-900 border border-gray-300 rounded-lg ${ringColor} focus:border-transparent shadow-sm`}
      />
      {isOpen && suggestions.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 mt-1 bg-white/95 backdrop-blur-md rounded-lg shadow-xl border border-white/30 max-h-56 overflow-y-auto">
          {suggestions.map((loc, i) => (
            <li
              key={loc}
              onMouseDown={() => select(loc)}
              onMouseEnter={() => setHighlightIdx(i)}
              className={`px-4 py-2.5 cursor-pointer text-sm flex items-center ${i === highlightIdx ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
              {loc}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LocationInput;
