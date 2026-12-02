import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import api from '../../lib/api';

const API_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050';

const PROVIDERS = [
  {
    id: 'google', label: 'Google',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
    ),
  },
  {
    id: 'facebook', label: 'Facebook',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 fill-[#1877F2]">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
  },
  {
    id: 'instagram', label: 'Instagram',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="url(#ig-grad2)">
        <defs>
          <linearGradient id="ig-grad2" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f09433"/>
            <stop offset="50%" stopColor="#dc2743"/>
            <stop offset="100%" stopColor="#bc1888"/>
          </linearGradient>
        </defs>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
      </svg>
    ),
  },
  {
    id: 'twitter_oauth2', label: 'X / Twitter',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 fill-black">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
  },
  {
    id: 'github', label: 'GitHub',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 fill-black">
        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
      </svg>
    ),
  },
];

export default function SignUpPage() {
  const router = useRouter();
  const [tab, setTab] = useState('social');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [busyProvider, setBusyProvider] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [providerStatus, setProviderStatus] = useState(null);

  useEffect(() => {
    api.get('/api/auth/social-providers')
      .then(({ data }) => setProviderStatus(data.providers))
      .catch(() => setProviderStatus({}));
  }, []);

  useEffect(() => {
    if (router.query.error) {
      setError(router.query.error);
    }
  }, [router.query.error]);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/register', { name, email, password });
      localStorage.setItem('token', data.token);
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      setSuccess('Account created! Redirecting…');
      setTimeout(() => { window.location.href = '/'; }, 800);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
      setLoading(false);
    }
  };

  const handleProviderClick = (providerId) => {
    setError('');
    const info = providerStatus?.[providerId];
    const configured = !info || info.configured !== false;
    if (!configured) {
      setBusyProvider(null);
      setError(
        `${info.label} sign-in isn't configured yet. Add ${info.env.join(' and ')} to your .env, restart the ` +
        `backend, then register this callback URL with the provider: ${info.callbackUrl}`
      );
      return;
    }
    setBusyProvider(providerId);
    window.location.href = providerId === 'google'
      ? `${API_URL}/api/auth/google`
      : `${API_URL}/accounts/${providerId}/login/?process=login&next=/api/auth/social-complete`;
  };

  return (
    <>
      <Head>
        <title>Create Account — TravelHub</title>
        <meta name="description" content="Join TravelHub to book flights, hotels, trains, buses, and car rentals worldwide." />
      </Head>

      <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 transition-colors mb-6">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
              Back to TravelHub
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 font-serif">Create account</h1>
            <p className="mt-2 text-sm text-gray-500">Join millions of travelers worldwide</p>
          </div>

          <div className="card-luxury p-8 space-y-6">
            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
                <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm">
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                {success}
              </div>
            )}

            <div className="flex bg-gray-100 rounded-xl p-1 text-xs font-semibold">
              {[{ id: 'social', label: 'Social Sign-Up' }, { id: 'email', label: 'Email & Password' }].map(t => (
                <button key={t.id} onClick={() => { setTab(t.id); setError(''); }}
                  className={`flex-1 py-2 rounded-lg transition-all ${tab === t.id ? 'bg-white text-primary-600 shadow' : 'text-gray-500 hover:text-gray-800'}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'social' && (
              <div className="space-y-3">
                <p className="text-[11px] text-gray-400 text-center uppercase tracking-wider">Sign up instantly with your social account</p>
                {PROVIDERS.map(provider => {
                  const info = providerStatus?.[provider.id];
                  const isConfigured = !info || info.configured !== false;
                  return (
                    <button key={provider.id} onClick={() => handleProviderClick(provider.id)} disabled={busyProvider !== null}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white border transition-all disabled:opacity-60 disabled:cursor-not-allowed group ${
                        isConfigured ? 'border-gray-200 hover:border-gray-300 hover:shadow-sm' : 'border-gray-100 opacity-70'
                      }`}>
                      {busyProvider === provider.id
                        ? <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin shrink-0" />
                        : provider.icon}
                      <span className="text-sm font-medium text-gray-700">
                        {busyProvider === provider.id ? `Connecting to ${provider.label}…` : `Sign up with ${provider.label}`}
                      </span>
                      {!isConfigured ? (
                        <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                          Setup required
                        </span>
                      ) : (
                        <svg className="w-4 h-4 ml-auto text-gray-300 group-hover:text-gray-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {tab === 'email' && (
              <form onSubmit={handleSignUp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Full name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Alexander Wright"
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email"
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Min. 6 characters" autoComplete="new-password"
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">Confirm password</label>
                  <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required placeholder="••••••••" autoComplete="new-password"
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition" />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl btn-primary font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Creating account…</> : 'Create Account'}
                </button>
              </form>
            )}

            <p className="text-center text-xs text-gray-500">
              Already have an account?{' '}
              <Link href="/auth/signin" className="text-primary-600 hover:text-primary-700 font-semibold transition-colors">Sign in</Link>
            </p>
          </div>

          <p className="mt-6 text-center text-[10px] text-gray-400">
            By creating an account you agree to our Terms of Service · TravelHub © 2026
          </p>
        </div>
      </div>
    </>
  );
}
