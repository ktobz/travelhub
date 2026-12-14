import { useState } from 'react';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, MapPinIcon, ArrowRightIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, ArrowUpDownIcon } from 'lucide-react';

const RoundTripFlights = () => {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [travelClass, setTravelClass] = useState('economy');

  const swapLocations = () => {
    setFrom(to);
    setTo(from);
  };

  const incrementPassengers = (type) => {
    if (type === 'adults') setAdults(adults + 1);
    if (type === 'children') setChildren(children + 1);
    if (type === 'infants') setInfants(infants + 1);
  };

  const decrementPassengers = (type) => {
    if (type === 'adults' && adults > 1) setAdults(adults - 1);
    if (type === 'children' && children > 0) setChildren(children - 1);
    if (type === 'infants' && infants > 0) setInfants(infants - 1);
  };

  const popularRoutes = [
    { from: 'New York (JFK)', to: 'London (LHR)', price: '$456', duration: '7h 15m' },
    { from: 'Los Angeles (LAX)', to: 'Paris (CDG)', price: '$623', duration: '11h 30m' },
    { from: 'Chicago (ORD)', to: 'Tokyo (NRT)', price: '$892', duration: '13h 45m' },
    { from: 'Miami (MIA)', to: 'Dubai (DXB)', price: '$734', duration: '14h 20m' },
  ];

  return (
    <>
      <Head>
        <title>Round Trip Flights - TravelHub</title>
        <meta name="description" content="Book round trip flights to destinations worldwide" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary-600 to-luxury-600 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Round Trip Flights
              </h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                Find the best deals on round trip flights to your dream destinations
              </p>
            </div>

            {/* Search Form */}
            <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* From */}
                <div className="relative">
                  <MapPinIcon className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="From city or airport"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
                  />
                </div>

                {/* To with swap button */}
                <div className="relative">
                  <MapPinIcon className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="To city or airport"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full pl-12 pr-12 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
                  />
                  <button
                    onClick={swapLocations}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-gray-100 hover:bg-gray-200 p-2 rounded-lg transition-colors"
                  >
                    <ArrowUpDownIcon className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="relative">
                  <CalendarIcon className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
                  />
                </div>
                <div className="relative">
                  <CalendarIcon className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
                  />
                </div>
              </div>

              {/* Passengers and Class */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Passengers */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <UsersIcon className="h-5 w-5 mr-2 text-primary-600" />
                    Passengers
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Adults (12+)</span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => decrementPassengers('adults')}
                          className="bg-white border border-gray-300 rounded-lg p-2 hover:bg-gray-100"
                        >
                          <MinusIcon className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{adults}</span>
                        <button
                          onClick={() => incrementPassengers('adults')}
                          className="bg-white border border-gray-300 rounded-lg p-2 hover:bg-gray-100"
                        >
                          <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Children (2-11)</span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => decrementPassengers('children')}
                          className="bg-white border border-gray-300 rounded-lg p-2 hover:bg-gray-100"
                        >
                          <MinusIcon className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{children}</span>
                        <button
                          onClick={() => incrementPassengers('children')}
                          className="bg-white border border-gray-300 rounded-lg p-2 hover:bg-gray-100"
                        >
                          <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Infants (0-2)</span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => decrementPassengers('infants')}
                          className="bg-white border border-gray-300 rounded-lg p-2 hover:bg-gray-100"
                        >
                          <MinusIcon className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{infants}</span>
                        <button
                          onClick={() => incrementPassengers('infants')}
                          className="bg-white border border-gray-300 rounded-lg p-2 hover:bg-gray-100"
                        >
                          <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Travel Class */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-4">Travel Class</h3>
                  <div className="space-y-2">
                    {['economy', 'premium economy', 'business', 'first'].map((cls) => (
                      <label key={cls} className="flex items-center p-3 bg-white rounded-lg cursor-pointer hover:bg-primary-50 transition-colors">
                        <input
                          type="radio"
                          value={cls}
                          checked={travelClass === cls}
                          onChange={(e) => setTravelClass(e.target.value)}
                          className="mr-3 text-primary-600"
                        />
                        <span className="capitalize font-medium">{cls}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Search Button */}
              <button className="w-full btn-primary text-lg py-4 flex items-center justify-center">
                <SearchIcon className="h-6 w-6 mr-3" />
                Search Round Trip Flights
              </button>
            </div>
          </div>
        </section>

        {/* Popular Routes */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Popular Round Trip Routes
              </h2>
              <p className="text-lg text-gray-600">Explore our most popular destinations</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularRoutes.map((route, index) => (
                <div key={index} className="card-luxury group cursor-pointer">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <PlaneIcon className="h-8 w-8 text-primary-600" />
                      <span className="text-sm text-gray-500">{route.duration}</span>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="font-semibold text-gray-900">{route.from}</div>
                      <div className="flex items-center text-gray-500">
                        <ArrowRightIcon className="h-4 w-4 mx-2" />
                      </div>
                      <div className="font-semibold text-gray-900">{route.to}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary-600">{route.price}</span>
                      <button className="text-primary-600 hover:text-primary-700 font-medium">
                        Select
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default RoundTripFlights;
