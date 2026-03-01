import { useState } from 'react';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, MapPinIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, HotelIcon, CarIcon, TrainIcon, BusIcon, MapPinIcon as MapPin, SparklesIcon, GlobeIcon, ShieldIcon, ClockIcon } from 'lucide-react';

const HomePage = () => {
  const [activeTab, setActiveTab] = useState('flights');
  const [tripType, setTripType] = useState('roundtrip');

  const services = [
    { icon: PlaneIcon, label: 'Flights', color: 'from-blue-500 to-blue-600' },
    { icon: HotelIcon, label: 'Hotels', color: 'from-blue-500 to-blue-600' },
    { icon: TrainIcon, label: 'Trains', color: 'from-blue-500 to-blue-600' },
    { icon: BusIcon, label: 'Buses', color: 'from-blue-500 to-blue-600' },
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

  return (
    <>
      <Head>
        <title>TravelHub - Your Gateway to the World</title>
        <meta name="description" content="Book flights, hotels, and more with TravelHub" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                Discover Your Next Adventure
              </h1>
              <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
                Book flights, hotels, trains, and buses all in one place
              </p>
            </div>

            {/* Service Tabs */}
            <div className="flex justify-center mb-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1 flex space-x-1">
                {services.map((service) => (
                  <button
                    key={service.label}
                    onClick={() => setActiveTab(service.label.toLowerCase())}
                    className={`flex items-center px-6 py-3 rounded-md transition-all ${activeTab === service.label.toLowerCase()
                      ? 'bg-white text-primary-700 shadow-lg scale-105'
                      : 'text-white hover:bg-white/20'
                      }`}
                  >
                    <service.icon className="h-5 w-5 mr-2" />
                    <span className="text-base font-semibold">{service.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Search Form */}
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-2xl p-6">
              <div className="flex space-x-4 mb-6">
                <button
                  onClick={() => setTripType('roundtrip')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${tripType === 'roundtrip'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  Round Trip
                </button>
                <button
                  onClick={() => setTripType('oneway')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${tripType === 'oneway'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  One Way
                </button>
                <button
                  onClick={() => setTripType('multicity')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${tripType === 'multicity'
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  Multi-City
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                  <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="From where?"
                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="relative">
                  <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="To where?"
                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="date"
                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="relative">
                  <UsersIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="1 Adult"
                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button className="w-full mt-6 btn-primary flex items-center justify-center">
                <SearchIcon className="h-5 w-5 mr-2" />
                Search {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Why Choose TravelHub?
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                We make travel planning simple, affordable, and enjoyable
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="text-center">
                  <div className="bg-gradient-to-br from-primary-500 to-luxury-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Destinations */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Popular Destinations
              </h2>
              <p className="text-lg text-gray-600">Explore our most booked destinations</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {destinations.map((destination, index) => (
                <div key={index} className="card-luxury group cursor-pointer">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-xl font-bold">{destination.name}</h3>
                      <p className="text-sm opacity-90">{destination.country}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-primary-600">{destination.price}</span>
                      <button className="text-primary-600 hover:text-primary-700 font-medium flex items-center">
                        Explore
                        <ArrowRightIcon className="h-4 w-4 ml-1" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-to-r from-primary-600 to-luxury-600 text-white">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Join millions of travelers who trust TravelHub for their adventures
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-luxury">Sign Up Now</button>
              <button className="bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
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
