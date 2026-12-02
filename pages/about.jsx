import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { GlobeAltIcon, HeartIcon, ShieldCheckIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { PlaneIcon } from 'lucide-react';

const values = [
  {
    icon: HeartIcon,
    title: 'Customer first',
    desc: 'Every decision starts with the traveller. Clear choices, fair prices, and help when you need it.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Trust & security',
    desc: 'Secure checkout, protected payments, and prices revalidated before you are ever charged.',
  },
  {
    icon: SparklesIcon,
    title: 'Clarity',
    desc: 'Itemised fares, real availability, and no surprise fees at checkout.',
  },
  {
    icon: GlobeAltIcon,
    title: 'Global reach',
    desc: 'Flights, stays and ground transport from partners around the world, in one place.',
  },
];

const principles = [
  { title: 'Live availability', desc: 'Seat and room counts are checked against live inventory, not cached snapshots.' },
  { title: 'Transparent pricing', desc: 'Base fare, taxes and fees are broken out so you always know what you are paying for.' },
  { title: 'Protected payments', desc: 'Payments are tokenised, idempotent, and confirmed by webhook before a booking is finalised.' },
];

export default function AboutPage() {
  return (
    <>
      <Head>
        <title>About TravelHub</title>
        <meta
          name="description"
          content="TravelHub makes booking flights, hotels, trains, buses and car rentals simple, transparent and secure."
        />
      </Head>

      <div className="min-h-screen bg-surface">
        <Navbar />

        <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <div className="max-w-3xl">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-xs font-semibold text-primary-50">
                <PlaneIcon className="h-4 w-4" />
                About TravelHub
              </p>
              <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Travel, made simple.</h1>
              <p className="mt-4 text-lg text-primary-50">
                We are building a travel booking platform that treats availability as a moment in time and pricing as a
                promise. Search once, compare clearly, and check out with confidence.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="rounded-2xl border border-navy-100/70 bg-white p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <value.icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-ink">{value.title}</h2>
                <p className="mt-1 text-sm text-gray-500">{value.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <h2 className="text-3xl font-extrabold text-ink">How we work</h2>
                <p className="mt-3 text-gray-600">
                  Travel inventory changes every second. We re-check the price and availability of your chosen fare
                  immediately before payment, and if anything changes you review the new price before you are charged.
                </p>
                <p className="mt-3 text-gray-600">
                  Booking is idempotent, so a refresh or retry will never charge you twice. Holds keep your seat or room
                  reserved while you complete checkout.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/search" className="btn-primary inline-flex items-center gap-2">
                    <PlaneIcon className="h-4 w-4" />
                    Start a search
                  </Link>
                  <Link
                    href="/support"
                    className="inline-flex items-center rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:border-primary-500 hover:text-primary-600"
                  >
                    Contact us
                  </Link>
                </div>
              </div>
              <div className="space-y-3">
                {principles.map((item, index) => (
                  <div key={item.title} className="flex gap-4 rounded-2xl border border-navy-100/70 bg-surface p-5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 font-mono text-sm font-bold tabular-nums text-white">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                      <p className="mt-1 text-sm text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
}
