import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from './api';
import { formatMoney } from './money';

export const SUPPORTED_CURRENCIES = ['USD', 'NGN', 'EUR', 'GBP'];

// Resilience fallback if the FX provider is briefly unavailable. Displayed
// values are always recomputed from live rates once they load. Frankfurter/ECB
// does not publish NGN, so the naira uses this fixed reference rate.
const FALLBACK_RATES = { USD: 1, NGN: 1500, EUR: 0.92, GBP: 0.79 };

const CurrencyContext = createContext({
  currency: 'USD',
  rates: FALLBACK_RATES,
  setCurrency: () => {},
  convert: (value) => Number(value) || 0,
  format: (value) => formatMoney(value, 'USD'),
});

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState('USD');
  const [rates, setRates] = useState(FALLBACK_RATES);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('currency');
      if (stored && SUPPORTED_CURRENCIES.includes(stored)) setCurrencyState(stored);
    } catch {}

    api
      .get('/api/currency/rates', { params: { base: 'USD', quotes: 'EUR,GBP' }, timeout: 12000 })
      .then(({ data }) => {
        const live = data?.rates || {};
        setRates((prev) => ({ ...prev, ...live, USD: 1 }));
      })
      .catch(() => {
        // Keep the last-known/fallback rates.
      });
  }, []);

  const setCurrency = useCallback((next) => {
    if (!SUPPORTED_CURRENCIES.includes(next)) return;
    setCurrencyState(next);
    try {
      window.localStorage.setItem('currency', next);
    } catch {}
  }, []);

  const convert = useCallback(
    (value, from = 'USD') => {
      const amount = Number(value) || 0;
      if (from === currency) return amount;
      const fromRate = from === 'USD' ? 1 : rates[from] || 1;
      const toRate = currency === 'USD' ? 1 : rates[currency] || 1;
      return (amount / fromRate) * toRate;
    },
    [currency, rates]
  );

  const format = useCallback(
    (value, from = 'USD') => formatMoney(convert(value, from), currency),
    [convert, currency]
  );

  const value = useMemo(
    () => ({ currency, rates, setCurrency, convert, format }),
    [currency, rates, setCurrency, convert, format]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
