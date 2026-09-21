import { useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import PageShell from '../components/PageShell';

export default function CurrencyPage() {
  const [currencies, setCurrencies] = useState({});
  const [base, setBase] = useState('USD');
  const [target, setTarget] = useState('EUR');
  const [amount, setAmount] = useState('100');
  const [rates, setRates] = useState({});
  const [rateDate, setRateDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/currency/currencies')
      .then(({ data }) => setCurrencies(data.currencies || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    api
      .get(`/api/currency/rates?base=${base}`)
      .then(({ data }) => {
        if (!alive) return;
        setRates(data.rates || {});
        setRateDate(data.date || '');
      })
      .catch(() => alive && setError('Live rates are temporarily unavailable.'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [base]);

  const codes = useMemo(() => Object.keys(currencies).sort(), [currencies]);
  const rate = rates[target];
  const converted = rate ? (parseFloat(amount || '0') * rate).toFixed(2) : null;

  const options = codes.length ? codes : ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'SGD', 'AED'];

  return (
    <PageShell
      title="Currency Exchange — TravelHub"
      description="Live mid-market exchange rates for 200+ currencies."
      eyebrow="Tools"
      heading="Currency Exchange"
      subheading="Live mid-market rates, sourced from central banks and official providers."
      wide
    >
      {error ? <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{error}</div> : null}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Amount</label>
              <input
                type="number"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">From</label>
              <select
                value={base}
                onChange={(e) => setBase(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              >
                {options.map((c) => <option key={c} value={c}>{c}{currencies[c] ? ` — ${currencies[c]}` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">To</label>
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              >
                {options.map((c) => <option key={c} value={c}>{c}{currencies[c] ? ` — ${currencies[c]}` : ''}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-8 text-white">
            <p className="text-xs uppercase tracking-widest text-slate-400">Converted</p>
            <p className="mt-2 text-4xl font-bold">
              {loading ? '…' : converted ? `${converted} ${target}` : '—'}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {rate ? `1 ${base} = ${rate} ${target}` : 'Select currencies to see the rate'}
              {rateDate ? ` · ${rateDate}` : ''}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">Popular from {base}</h2>
          <div className="space-y-2">
            {['EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'SGD', 'AED', 'INR']
              .filter((c) => c !== base && rates[c] !== undefined)
              .map((c) => (
                <button
                  key={c}
                  onClick={() => setTarget(c)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
                >
                  <span className="font-medium text-gray-700">{c}</span>
                  <span className="text-gray-500">{rates[c]}</span>
                </button>
              ))}
          </div>
          <p className="mt-6 text-xs text-gray-400">Rates are mid-market and refresh hourly. Not for trading.</p>
        </div>
      </div>
    </PageShell>
  );
}
