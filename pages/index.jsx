import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LocationInput from '../components/LocationInput';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, HotelIcon, TrainIcon, BusIcon, GlobeIcon, ShieldIcon, ClockIcon, SparklesIcon } from 'lucide-react';

const services = [
  { icon: PlaneIcon, label: 'Flights', route: '/flights' },
  { icon: HotelIcon, label: 'Hotels', route: '/hotels' },
  { icon: TrainIcon, label: 'Trains', route: '/trains' },
  { icon: BusIcon, label: 'Buses', route: '/buses' },
];

const features = [
  { icon: GlobeIcon, title: 'Worldwide Coverage', description: 'Access to millions of flights, hotels, and activities across the globe' },
  { icon: ShieldIcon, title: 'Secure Booking', description: 'Your payments and personal information are always protected' },
  { icon: ClockIcon, title: '24/7 Support', description: 'Our customer service team is here to help you anytime' },
  { icon: SparklesIcon, title: 'Best Deals', description: 'Exclusive offers and discounts you won\'t find anywhere else' },
];

const destinations = [
  { name: 'Paris', country: 'France', price: '$599', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400' },
  { name: 'Tokyo', country: 'Japan', price: '$899', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400' },
  { name: 'New York', country: 'USA', price: '$399', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400' },
  { name: 'Dubai', country: 'UAE', price: '$799', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400' },
];

const HomePage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('flights');
  const [tripType, setTripType] = useState('roundtrip');
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [passengers, setPassengers] = useState('1 Adult');

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (fromLocation) params.set('from', fromLocation);
    if (toLocation) params.set('to', toLocation);
    if (departureDate) params.set('date', departureDate);
    if (passengers) params.set('passengers', passengers);

    const routes = { flights: '/flights', hotels: '/hotels', trains: '/trains', buses: '/buses' };
    const route = routes[activeTab] || '/flights';
    const qs = params.toString();
    router.push(qs ? `${route}?${qs}` : route);
  };

  const handleExplore = (city) => {
    router.push(`/flights?to=${encodeURIComponent(city)}`);
  };

  const handleBrowseDeals = () => {
    router.push('/deals');
  };

  return (
    <>
      <Head>
        <title>TravelHub - Your Gateway to the World</title>
        <meta name="description" content="Book flights, hotels, and more with TravelHub" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero */}
        <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-luxury-700 text-white">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                Discover Your Next <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">Adventure</span>
              </h1>
              <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
                Book flights, hotels, trains, and buses — all in one place
              </p>
            </div>

            {/* Service Tabs */}
            <div className="flex justify-center mb-8">
              <div className="glass-effect rounded-xl p-1.5 flex space-x-1">
                {services.map((service) => (
                  <button
                    key={service.label}
                    onClick={() => setActiveTab(service.label.toLowerCase())}
                    className={`flex items-center px-5 py-3 rounded-lg transition-all duration-300 ${
                      activeTab === service.label.toLowerCase()
                        ? 'bg-white text-primary-700 shadow-xl scale-105 font-semibold'
                        : 'text-white/90 hover:bg-white/15'
                    }`}
                  >
                    <service.icon className="h-5 w-5 mr-2" />
                    <span className="text-base">{service.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Search Form */}
            <div className="max-w-4xl mx-auto glass-card p-6 md:p-8">
              <div className="flex space-x-4 mb-6">
                {['roundtrip', 'oneway', 'multicity'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTripType(t)}
                    className={`px-5 py-2 rounded-lg font-medium transition-all ${
                      tripType === t ? 'bg-primary-100 text-primary-700 shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {t === 'roundtrip' ? 'Round Trip' : t === 'oneway' ? 'One Way' : 'Multi-City'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="group">
                  <LocationInput value={fromLocation} onChange={setFromLocation} placeholder="From where?" />
                </div>
                <div className="group">
                  <LocationInput value={toLocation} onChange={setToLocation} placeholder="To where?" />
                </div>
                <div className="relative group">
                  <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition-colors duration-300 z-10" />
                  <input
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 glass-input rounded-lg transition-all shadow-sm"
                  />
                </div>
                <div className="relative group">
                  <UsersIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 group-focus-within:text-primary-600 transition-colors duration-300 z-10" />
                  <input
                    type="text"
                    placeholder="1 Adult"
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 glass-input rounded-lg transition-all shadow-sm"
                  />
                </div>
              </div>

              <button onClick={handleSearch} className="w-full mt-6 btn-primary flex items-center justify-center py-3.5 text-base">
                <SearchIcon className="h-5 w-5 mr-2" />
                Search {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Why Choose TravelHub?</h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">We make travel planning simple, affordable, and enjoyable</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="premium-card p-8 text-center group hover:border-primary-200">
                  <div className="bg-gradient-to-br from-primary-500 to-luxury-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-primary-500/20 group-hover:scale-110 transition-transform">
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Destinations */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Popular Destinations</h2>
              <p className="text-lg text-gray-500">Explore our most booked destinations</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {destinations.map((dest, index) => (
                <div key={index} className="glass-card group cursor-pointer" onClick={() => handleExplore(dest.name)}>
                  <div className="relative h-56 overflow-hidden rounded-t-xl">
                    <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-xl font-bold">{dest.name}</h3>
                      <p className="text-sm opacity-90">{dest.country}</p>
                    </div>
                  </div>
                  <div className="p-4 flex justify-between items-center">
                    <span className="text-2xl font-bold text-primary-600">{dest.price}</span>
                    <span className="text-primary-600 hover:text-primary-700 font-medium flex items-center text-sm">
                      Explore <ArrowRightIcon className="h-4 w-4 ml-1" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gradient-to-r from-primary-600 via-primary-700 to-luxury-700 text-white">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-4xl md:text-5xl font-bold mb-5">Ready to Start Your Journey?</h2>
            <p className="text-xl mb-8 opacity-90">Join millions of travelers who trust TravelHub for their adventures</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup" className="btn-luxury text-lg px-8 py-4">Sign Up Now</Link>
              <button onClick={handleBrowseDeals} className="bg-white text-primary-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-lg">
                Browse Deals
              </button>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default HomePage;
