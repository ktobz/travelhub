import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchCard from '../components/SearchCard';
import api from '../lib/api';
import { CheckCircleIcon, GlobeAltIcon, ShieldCheckIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { PlaneIcon } from 'lucide-react';

const destinations = [
  { name: 'Paris', country: 'France', price: 599, image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80' },
  { name: 'Tokyo', country: 'Japan', price: 899, image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80' },
  { name: 'New York', country: 'USA', price: 399, image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80' },
  { name: 'Dubai', country: 'UAE', price: 799, image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80' },
];

const features = [
  { icon: GlobeAltIcon, title: 'Worldwide coverage', description: 'Flights, stays and ground transport across 150+ countries.' },
  { icon: ShieldCheckIcon, title: 'Protected payments', description: 'PCI-safe checkout with price revalidation before every charge.' },
  { icon: SparklesIcon, title: 'Transparent pricing', description: 'Itemised fares, taxes and fees — no surprise charges at checkout.' },
  { icon: PlaneIcon, title: 'Real availability', description: 'Live seat and room counts with short-lived holds while you pay.' },
];

export default function HomePage() {
  const [email, setEmail] = useState('');
  const [alertState, setAlertState] = useState({ loading: false, ok: '', error: '' });

  const subscribe = async (event) => {
    event.preventDefault();
    setAlertState({ loading: true, ok: '', error: '' });
    try {
      await api.post('/api/v1/alerts/', { email });
      setAlertState({ loading: false, ok: 'Fare alert created. We will email you when prices drop.', error: '' });
      setEmail('');
    } catch (error) {
      setAlertState({
        loading: false,
        ok: '',
        error: error.response?.data?.error || 'Could not create your alert. Please try again.',
      });
    }
  };

  return (
    <>
      <Head>
        <title>TravelHub — Book flights, hotels, trains, buses &amp; cars</title>
        <meta
          name="description"
          content="Search and book flights, hotels, trains, buses and car rentals worldwide with transparent pricing and secure checkout."
        />
      </Head>

      <div className="min-h-screen bg-surface">
        <Navbar />

        <section className="bg-gradient-to-br from-primary-600 via-primary-600 to-primary-800 text-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-xs font-semibold text-primary-50">
                <CheckCircleIcon className="h-4 w-4" />
                Live fares · Secure checkout · No hidden fees
              </p>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
                Where will you go next?
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base text-primary-50 md:text-lg">
                Book flights, hotels, trains, buses and car rentals in one place — with prices revalidated at checkout so
                what you see is what you pay.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <SearchCard />
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-ink">Popular destinations</h2>
              <p className="mt-1 text-sm text-gray-500">Handpicked cities travellers are booking right now.</p>
            </div>
            <Link href="/search" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
              Explore all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {destinations.map((destination) => (
              <Link
                key={destination.name}
                href={`/search?type=flights&to=${encodeURIComponent(destination.name)}`}
                className="group relative h-56 overflow-hidden rounded-2xl bg-navy-900"
              >
                <img
                  src={destination.image}
                  alt={`${destination.name}, ${destination.country}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-lg font-bold">{destination.name}</p>
                  <p className="text-xs text-white/80">{destination.country}</p>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums">from ${destination.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-2xl font-extrabold text-ink">Why book with TravelHub</h2>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div key={feature.title} className="rounded-2xl border border-navy-100/70 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-ink">{feature.title}</h3>
                  <p className="mt-1 text-sm text-gray-500">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-gradient-to-br from-primary-700 to-primary-800 py-14 text-white">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold md:text-3xl">Never miss a price drop</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-primary-50">
              Set a fare alert and we&apos;ll email you when the price falls on your route.
            </p>
            <form onSubmit={subscribe} className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
              />
              <button
                type="submit"
                disabled={alertState.loading}
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary-700 transition hover:bg-primary-50 disabled:opacity-60"
              >
                {alertState.loading ? 'Saving…' : 'Create alert'}
              </button>
            </form>
            {alertState.ok ? <p className="mt-3 text-sm text-emerald-200">{alertState.ok}</p> : null}
            {alertState.error ? <p className="mt-3 text-sm text-red-100">{alertState.error}</p> : null}
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
}
