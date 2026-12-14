import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  ShieldCheckIcon,
  HeartIcon,
  GlobeAltIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  ClockIcon,
  DevicePhoneMobileIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

const PLANS = [
  {
    name: 'Essential',
    price: '$19',
    tagline: 'For short trips & weekend getaways',
    popular: false,
    features: [
      'Emergency medical up to $50,000',
      'Trip cancellation up to $1,000',
      'Lost baggage up to $500',
      '24/7 travel assistance',
      'Single-trip coverage',
    ],
  },
  {
    name: 'Premium',
    price: '$49',
    tagline: 'Our most popular plan for international travel',
    popular: true,
    features: [
      'Emergency medical up to $250,000',
      'Trip cancellation up to $5,000',
      'Lost baggage up to $2,000',
      'Emergency evacuation included',
      'Flight delay & missed connection',
      'Rental car collision coverage',
    ],
  },
  {
    name: 'Elite',
    price: '$119',
    tagline: 'Complete protection for luxury & long-haul travel',
    popular: false,
    features: [
      'Emergency medical up to $1,000,000',
      'Trip cancellation up to $20,000',
      'Lost baggage up to $5,000',
      'Cancel for any reason (CFAR)',
      'Concierge & medical evacuation',
      'Annual multi-trip coverage',
    ],
  },
];

const BENEFITS = [
  { icon: HeartIcon, title: 'Medical Coverage', desc: 'Hospital stays, doctor visits, and prescriptions — covered in 190+ countries.' },
  { icon: CurrencyDollarIcon, title: 'Trip Cancellation', desc: 'Get reimbursed for non-refundable bookings if your plans change unexpectedly.' },
  { icon: GlobeAltIcon, title: 'Global Network', desc: 'Access to a worldwide network of vetted hospitals, clinics, and assistance teams.' },
  { icon: DevicePhoneMobileIcon, title: '24/7 Assistance', desc: 'Real humans on call around the clock — wherever you are, whatever the time.' },
  { icon: ClockIcon, title: 'Flight Protection', desc: 'Compensation for delays, missed connections, and cancellations beyond your control.' },
  { icon: ShieldCheckIcon, title: 'Adventure Ready', desc: 'Optional add-ons for skiing, scuba diving, and high-altitude adventures.' },
];

const STEPS = [
  { step: '1', title: 'Choose a Plan', desc: 'Pick the coverage tier that fits your trip and destination.' },
  { step: '2', title: 'Get an Instant Quote', desc: 'Enter your trip details and see your price in seconds.' },
  { step: '3', title: 'Travel Worry-Free', desc: 'Your policy is emailed instantly and active from day one.' },
];

const InsurancePage = () => {
  return (
    <>
      <Head>
        <title>Travel Insurance — TravelHub</title>
        <meta name="description" content="Protect your trip with comprehensive travel insurance — medical coverage, trip cancellation, baggage protection, and 24/7 assistance." />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero */}
        <section className="bg-gradient-to-br from-primary-700 to-luxury-700 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold uppercase tracking-widest mb-4">
              <ShieldCheckIcon className="h-4 w-4" />
              Comprehensive Coverage
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3">Travel with Total Peace of Mind</h1>
            <p className="text-lg text-white/90 max-w-2xl mx-auto">
              Medical emergencies, cancelled trips, lost luggage — we've got you covered in 190+ countries.
            </p>
          </div>
        </section>

        {/* Plans */}
        <section className="py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Choose Your Coverage</h2>
              <p className="text-gray-500">Transparent pricing. No hidden fees. Cancel anytime.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`relative rounded-2xl p-8 border transition-all duration-300 ${
                    plan.popular
                      ? 'bg-white border-primary-500 shadow-2xl scale-105'
                      : 'bg-white border-gray-200 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full shadow-lg">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                  <p className="text-sm text-gray-500 mb-5">{plan.tagline}</p>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-serif font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-500 text-sm">/ trip</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircleIcon className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
                      plan.popular
                        ? 'btn-primary'
                        : 'border-2 border-gray-300 text-gray-700 hover:border-primary-500 hover:text-primary-600'
                    }`}
                  >
                    Get Covered
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-14 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">What's Included</h2>
              <p className="text-gray-500">Every plan includes these essential protections</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {BENEFITS.map((b) => (
                <div key={b.title} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-all">
                  <div className="bg-gradient-to-br from-primary-50 to-luxury-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                    <b.icon className="h-6 w-6 text-primary-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{b.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">How It Works</h2>
              <p className="text-gray-500">Protected in three simple steps</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <div key={s.step} className="text-center bg-white rounded-2xl p-8 border border-gray-100 shadow-lg">
                  <div className="bg-primary-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-500">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-14 bg-gradient-to-r from-primary-600 to-luxury-600 text-white">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <SparklesIcon className="h-10 w-10 mx-auto mb-4 text-amber-300" />
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-3">Ready to Travel Protected?</h2>
            <p className="text-lg text-white/90 mb-7">Add insurance to any booking at checkout, or get a standalone policy in minutes.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-luxury">Get an Instant Quote</button>
              <Link href="/support" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center gap-1">
                Talk to an Advisor <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default InsurancePage;
