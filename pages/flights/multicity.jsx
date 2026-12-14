import { useState } from 'react';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, MapPinIcon, PlusIcon, MinusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, PlusCircleIcon } from 'lucide-react';

const MultiCityFlights = () => {
  const [segments, setSegments] = useState([
    { from: '', to: '', date: '' },
    { from: '', to: '', date: '' },
  ]);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [travelClass, setTravelClass] = useState('economy');

  const addSegment = () => {
    setSegments([...segments, { from: '', to: '', date: '' }]);
  };

  const removeSegment = (index) => {
    if (segments.length > 2) {
      const newSegments = segments.filter((_, i) => i !== index);
      setSegments(newSegments);
    }
  };

  const updateSegment = (index, field, value) => {
    const newSegments = [...segments];
    newSegments[index][field] = value;
    setSegments(newSegments);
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

  const popularMultiCityRoutes = [
    { 
      name: 'European Grand Tour',
      cities: ['London → Paris → Rome → Barcelona'],
      price: '$1,234',
      duration: '10 days'
    },
    { 
      name: 'Asian Adventure',
      cities: ['Tokyo → Seoul → Bangkok → Singapore'],
      price: '$1,567',
      duration: '12 days'
    },
    { 
      name: 'American Explorer',
      cities: ['New York → Miami → Los Angeles → Seattle'],
      price: '$890',
      duration: '8 days'
    },
    { 
      name: 'Middle East Discovery',
      cities: ['Dubai → Doha → Abu Dhabi → Muscat'],
      price: '$678',
      duration: '6 days'
    },
  ];

  return (
    <>
      <Head>
        <title>Multi-City Flights - TravelHub</title>
        <meta name="description" content="Book multi-city flights and explore multiple destinations" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary-600 via-luxury-600 to-primary-800 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Multi-City Flights
              </h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                Explore multiple destinations in one incredible journey
              </p>
            </div>

            {/* Search Form */}
            <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
              {/* Flight Segments */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Flight Segments</h3>
                  <button
                    onClick={addSegment}
                    className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
                  >
                    <PlusCircleIcon className="h-5 w-5 mr-2" />
                    Add Segment
                  </button>
                </div>

                <div className="space-y-4">
                  {segments.map((segment, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium text-gray-900">Segment {index + 1}</h4>
                        {segments.length > 2 && (
                          <button
                            onClick={() => removeSegment(index)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="relative">
                          <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                          <input
                            type="text"
                            placeholder="From city or airport"
                            value={segment.from}
                            onChange={(e) => updateSegment(index, 'from', e.target.value)}
                            className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div className="relative">
                          <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                          <input
                            type="text"
                            placeholder="To city or airport"
                            value={segment.to}
                            onChange={(e) => updateSegment(index, 'to', e.target.value)}
                            className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div className="relative">
                          <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                          <input
                            type="date"
                            value={segment.date}
                            onChange={(e) => updateSegment(index, 'date', e.target.value)}
                            className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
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
                Search Multi-City Flights
              </button>
            </div>
          </div>
        </section>

        {/* Popular Multi-City Routes */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Popular Multi-City Routes
              </h2>
              <p className="text-lg text-gray-600">Curated multi-destination experiences</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularMultiCityRoutes.map((route, index) => (
                <div key={index} className="card-luxury group cursor-pointer">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <PlaneIcon className="h-8 w-8 text-primary-600" />
                      <span className="text-sm text-gray-500">{route.duration}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-3">{route.name}</h3>
                    <div className="text-sm text-gray-600 mb-4 space-y-1">
                      {route.cities.map((city, idx) => (
                        <div key={idx} className="flex items-center">
                          <div className="w-2 h-2 bg-primary-400 rounded-full mr-2"></div>
                          {city}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary-600">{route.price}</span>
                      <button className="text-primary-600 hover:text-primary-700 font-medium">
                        Explore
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

export default MultiCityFlights;
