import { useState } from 'react';
import api from '../lib/api';
import PageShell from '../components/PageShell';

const PRESETS = [50, 100, 250, 500];

export default function GiftCardsPage() {
  const [tab, setTab] = useState('buy');
  const [amount, setAmount] = useState(100);
  const [form, setForm] = useState({ recipient_name: '', recipient_email: '', sender_name: '', message: '' });
  const [card, setCard] = useState(null);
  const [redeemCode, setRedeemCode] = useState('');
  const [redeemAmount, setRedeemAmount] = useState('');
  const [lookup, setLookup] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const reset = () => { setError(''); setMessage(''); };

  const buy = async (e) => {
    e.preventDefault();
    reset();
    setBusy(true);
    try {
      const { data } = await api.post('/api/giftcards', { amount, currency: 'USD', ...form });
      setCard(data.giftcard);
      setMessage('Gift card created. Share the code with your recipient.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create the gift card.');
    } finally {
      setBusy(false);
    }
  };

  const redeem = async (e) => {
    e.preventDefault();
    reset();
    setBusy(true);
    try {
      const { data } = await api.post(`/api/giftcards/${redeemCode.trim()}/redeem`, { amount: Number(redeemAmount) });
      setLookup(data.giftcard);
      setMessage(`Redeemed. Remaining balance: $${data.giftcard.balance}.`);
    } catch (err) {
      setError(err.response?.data?.error || 'Redemption failed.');
    } finally {
      setBusy(false);
    }
  };

  const check = async (e) => {
    e.preventDefault();
    reset();
    setBusy(true);
    try {
      const { data } = await api.get(`/api/giftcards/${redeemCode.trim()}`);
      setLookup(data.giftcard);
    } catch (err) {
      setError(err.response?.data?.error || 'Gift card not found.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell
      title="Gift Cards — TravelHub"
      description="Give the gift of travel with a TravelHub gift card."
      eyebrow="Gift"
      heading="Give the Gift of Travel"
      subheading="Delivered instantly by code, redeemable against any booking."
    >
      <div className="mb-6 flex gap-2 rounded-xl bg-gray-100 p-1 text-sm font-semibold">
        {[['buy', 'Buy'], ['redeem', 'Redeem'], ['check', 'Check balance']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => { setTab(id); reset(); }}
            className={`flex-1 rounded-lg py-2 transition-all ${tab === id ? 'bg-white text-primary-600 shadow' : 'text-gray-500 hover:text-gray-800'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div> : null}
      {message ? <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

      {tab === 'buy' && (
        <form onSubmit={buy} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">Amount</label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button type="button" key={p} onClick={() => setAmount(p)}
                  className={`rounded-xl border-2 px-5 py-2.5 text-sm font-semibold transition-all ${amount === p ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-primary-300'}`}>
                  ${p}
                </button>
              ))}
              <input type="number" min="10" value={amount} onChange={(e) => setAmount(Number(e.target.value))}
                className="w-28 rounded-xl border-2 border-gray-200 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input placeholder="Recipient name" value={form.recipient_name} onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none" />
            <input type="email" placeholder="Recipient email" value={form.recipient_email} onChange={(e) => setForm({ ...form, recipient_email: e.target.value })}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none" />
            <input placeholder="Your name" value={form.sender_name} onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none sm:col-span-2" />
            <textarea rows="3" placeholder="Personal message (optional)" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none sm:col-span-2" />
          </div>
          <button type="submit" disabled={busy} className="mt-6 w-full btn-primary py-3.5 disabled:opacity-60">
            {busy ? 'Creating…' : `Buy $${amount} Gift Card`}
          </button>

          {card ? (
            <div className="mt-6 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-6 text-white">
              <p className="text-xs uppercase tracking-widest text-slate-400">Gift card code</p>
              <p className="mt-2 font-mono text-2xl font-bold tracking-wider">{card.code}</p>
              <p className="mt-2 text-sm text-slate-400">Balance ${card.balance} {card.currency}</p>
            </div>
          ) : null}
        </form>
      )}

      {(tab === 'redeem' || tab === 'check') && (
        <form onSubmit={tab === 'redeem' ? redeem : check} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <input placeholder="Gift card code (TH-XXXX-XXXX)" value={redeemCode} onChange={(e) => setRedeemCode(e.target.value)} required
              className="rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm uppercase focus:border-primary-500 focus:outline-none" />
            {tab === 'redeem' ? (
              <input type="number" min="0.01" step="0.01" placeholder="Amount to redeem" value={redeemAmount} onChange={(e) => setRedeemAmount(e.target.value)} required
                className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none" />
            ) : null}
          </div>
          <button type="submit" disabled={busy} className="mt-6 w-full btn-primary py-3.5 disabled:opacity-60">
            {busy ? 'Please wait…' : tab === 'redeem' ? 'Redeem' : 'Check balance'}
          </button>

          {lookup ? (
            <div className="mt-6 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-6 text-white">
              <p className="text-xs uppercase tracking-widest text-slate-400">{lookup.code}</p>
              <p className="mt-2 text-3xl font-bold">${lookup.balance} <span className="text-base font-normal text-slate-400">{lookup.currency}</span></p>
              <p className="mt-1 text-sm capitalize text-slate-400">{lookup.status}</p>
            </div>
          ) : null}
        </form>
      )}
    </PageShell>
  );
}
