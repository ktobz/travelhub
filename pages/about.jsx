import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { GlobeAltIcon, HeartIcon, SparklesIcon, ShieldCheckIcon, StarIcon, UsersIcon, BuildingOffice2Icon, MapIcon, TrophyIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, HotelIcon } from 'lucide-react';

const stats = [
  { value: '25M+', label: 'Happy Travelers' },
  { value: '150+', label: 'Countries' },
  { value: '500K+', label: 'Hotels Worldwide' },
  { value: '99.9%', label: 'Uptime' },
];

const values = [
  { icon: HeartIcon, title: 'Customer First', desc: 'Every decision we make starts with our travelers. Your experience, safety, and satisfaction drive everything we do.' },
  { icon: ShieldCheckIcon, title: 'Trust & Security', desc: 'PCI DSS compliant with 256-bit encryption. Your data and payments are always protected with enterprise-grade security.' },
  { icon: SparklesIcon, title: 'Innovation', desc: 'We leverage cutting-edge technology to deliver seamless booking experiences and personalized travel recommendations.' },
  { icon: GlobeAltIcon, title: 'Global Reach', desc: 'With partnerships across 150+ countries, we bring the world closer together — one journey at a time.' },
];

const milestones = [
  { year: '2018', title: 'Founded', desc: 'TravelHub was born in San Francisco with a mission to simplify travel booking.' },
  { year: '2019', title: '1M Users', desc: 'Reached our first million registered travelers within 14 months of launch.' },
  { year: '2020', title: 'Global Expansion', desc: 'Expanded operations to 50+ countries with localized platforms and 24/7 support.' },
  { year: '2022', title: 'AI Integration', desc: 'Launched AI-powered recommendations and dynamic pricing for smarter bookings.' },
  { year: '2023', title: '25M Users', desc: 'Surpassed 25 million travelers. Named "Best Travel Platform" by TravelTech Awards.' },
  { year: '2026', title: 'Future Forward', desc: 'Continuing to innovate with sustainable travel options and next-gen booking technology.' },
];

const AboutPage = () => {
  return (
    <>
      <Head>
        <title>About Us - TravelHub</title>
        <meta name="description" content="Learn about TravelHub's mission to make travel booking simple, secure, and accessible for everyone worldwide." />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero */}
        <section className="relative bg-gradient-to-br from-primary-700 via-primary-800 to-luxury-900 text-white overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(255,255,255,0.08),transparent_60%)]"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
            <div className="max-w-3xl">
              <div className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6 border border-white/20">
                <TrophyIcon className="h-4 w-4 text-amber-400 mr-2" />
                <span className="text-sm text-amber-200">Award-Winning Travel Platform</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight leading-tight">
                We believe travel <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-300">changes everything</span>
              </h1>
              <p className="text-xl text-blue-100 leading-relaxed max-w-2xl">
                Founded in 2018, TravelHub has grown from a small startup to one of the world's most trusted travel booking platforms, serving over 25 million travelers across 150 countries.
              </p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 -mt-16 relative z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-xl p-6 text-center border border-gray-100 hover:shadow-2xl transition-all">
                  <div className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-luxury-600 mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Story</h2>
                <p className="text-lg text-gray-600 leading-relaxed mb-6">
                  TravelHub was born from a simple frustration: booking travel was too complicated. Our founders, experienced travelers and engineers, set out to build a platform that makes finding and booking flights, hotels, and transportation as effortless as the journeys themselves.
                </p>
                <p className="text-lg text-gray-600 leading-relaxed mb-8">
                  Today, we're proud to serve millions of travelers worldwide with a platform that combines cutting-edge technology with a genuine passion for exploration. From solo adventurers to family vacationers, travel agents to corporate booking teams — TravelHub is built for everyone.
                </p>
                <div className="flex gap-4">
                  <Link href="/flights" className="btn-primary flex items-center"><PlaneIcon className="h-4 w-4 mr-2" />Book a Flight</Link>
                  <Link href="/support" className="px-6 py-3 rounded-lg border-2 border-gray-300 font-semibold text-gray-700 hover:border-primary-500 hover:text-primary-600 transition-all">Contact Us</Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4 pt-8">
                  <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-6 text-white">
                    <HotelIcon className="h-8 w-8 mb-3" />
                    <div className="text-3xl font-bold">500K+</div>
                    <div className="text-sm opacity-80">Hotels</div>
                  </div>
                  <div className="bg-gray-100 rounded-2xl p-6">
                    <MapIcon className="h-8 w-8 text-primary-600 mb-3" />
                    <div className="text-3xl font-bold text-gray-900">150+</div>
                    <div className="text-sm text-gray-500">Countries</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-gray-100 rounded-2xl p-6">
                    <UsersIcon className="h-8 w-8 text-luxury-600 mb-3" />
                    <div className="text-3xl font-bold text-gray-900">25M+</div>
                    <div className="text-sm text-gray-500">Travelers</div>
                  </div>
                  <div className="bg-gradient-to-br from-luxury-500 to-luxury-600 rounded-2xl p-6 text-white">
                    <StarIcon className="h-8 w-8 mb-3" />
                    <div className="text-3xl font-bold">4.8</div>
                    <div className="text-sm opacity-80">Avg Rating</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">What We Stand For</h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">Our core values guide every decision, feature, and interaction at TravelHub.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((v, i) => (
                <div key={i} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-gray-100 group text-center">
                  <div className="bg-gradient-to-br from-primary-50 to-luxury-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
                    <v.icon className="h-8 w-8 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">{v.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Journey</h2>
              <p className="text-lg text-gray-500">Milestones that shaped TravelHub into what it is today.</p>
            </div>
            <div className="relative">
              <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-500 via-luxury-500 to-primary-500 md:-translate-x-px"></div>
              <div className="space-y-12">
                {milestones.map((m, i) => (
                  <div key={i} className={`relative flex items-start gap-6 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                    <div className="hidden md:block flex-1"></div>
                    <div className="absolute left-4 md:left-1/2 w-8 h-8 bg-white border-4 border-primary-500 rounded-full -translate-x-1/2 z-10 shadow-md"></div>
                    <div className="flex-1 ml-12 md:ml-0">
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                        <span className="text-sm font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-full">{m.year}</span>
                        <h3 className="text-lg font-bold text-gray-900 mt-3 mb-1">{m.title}</h3>
                        <p className="text-sm text-gray-500">{m.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gradient-to-r from-primary-600 via-primary-700 to-luxury-700 text-white">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <BuildingOffice2Icon className="h-12 w-12 text-amber-300 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-bold mb-5">Ready to Explore the World?</h2>
            <p className="text-xl opacity-90 mb-8">Join 25 million travelers who trust TravelHub for their journeys.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup" className="btn-luxury text-lg px-8 py-4">Get Started Free</Link>
              <Link href="/deals" className="bg-white text-primary-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-lg">Browse Deals</Link>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default AboutPage;
