import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LocationInput from '../components/LocationInput';
import api from '../lib/api';
import { useCart } from '../lib/cart';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, StarIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, ClockIcon } from 'lucide-react';

const FlightsPage = () => {
  const router = useRouter();
  const [tripType, setTripType] = useState('roundtrip');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [passengers, setPassengers] = useState('1 Adult');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const { from: qFrom, to: qTo, date: qDate, passengers: qPax } = router.query;
    if (qFrom) setFrom(qFrom);
    if (qTo) setTo(qTo);
    if (qDate) setDepartureDate(qDate);
    if (qPax) setPassengers(qPax);
    if (qFrom && qTo) {
      setTripType('roundtrip');
      doSearch(qFrom, qTo, qDate || '', qPax || '1 Adult');
    }
  }, [router.isReady]);

  const doSearch = async (f, t, d, p) => {
    setLoading(true);
    setError('');
    setResults(null);
    setHasSearched(true);
    try {
      const params = new URLSearchParams({ from: f, to: t });
      if (d) params.set('date', d);
      if (p) params.set('passengers', p);
      const { data } = await api.get(`/api/search/flights?${params.toString()}`);
      setResults(data.results);
    } catch (err) {
      setError('Failed to search flights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!from || !to) {
      setError('Please enter both origin and destination');
      return;
    }
    doSearch(from, to, departureDate, passengers);
  };

  const handleBook = (flight) => {
    sessionStorage.setItem('pendingBooking', JSON.stringify({
      type: 'flight',
      details: {
        flight: {
          airline: flight.airline,
          from: flight.from,
          to: flight.to,
          departure: flight.departure,
          arrival: flight.arrival,
          duration: flight.duration,
          class: flight.class,
          date: flight.date,
          passengers,
        },
      },
      totalPrice: flight.priceValue,
      summary: `${flight.airline}: ${flight.from} → ${flight.to}`,
      date: flight.date,
    }));
    router.push('/payment');
  };

  const handleAddToCart = (flight) => {
    addItem({
      id: `flight-${flight.id}`,
      type: 'flight',
      summary: `${flight.airline}: ${flight.from} → ${flight.to}`,
      price: flight.priceValue,
      image: null,
      details: { flight: { airline: flight.airline, from: flight.from, to: flight.to, departure: flight.departure, arrival: flight.arrival, date: flight.date } },
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <>
      <Head>
        <title>Flights - TravelHub</title>
        <meta name="description" content="Book flights to destinations worldwide" />
      </Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero */}
        <section className="bg-gradient-to-br from-primary-600 to-luxury-600 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Perfect Flight</h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">Search and compare flights from hundreds of airlines</p>
            </div>
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6" onKeyDown={handleKeyDown}>
              <div className="flex space-x-4 mb-6">
                {['roundtrip', 'oneway', 'multicity'].map((t) => (
                  <button key={t} onClick={() => setTripType(t)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${tripType === t ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`}>
                    {t === 'roundtrip' ? 'Round Trip' : t === 'oneway' ? 'One Way' : 'Multi-City'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <LocationInput value={from} onChange={setFrom} placeholder="From where?" />
                <LocationInput value={to} onChange={setTo} placeholder="To where?" />
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" />
                  <input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
                </div>
                <div className="relative">
                  <UsersIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" />
                  <input type="text" placeholder="1 Adult" value={passengers} onChange={(e) => setPassengers(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
                </div>
              </div>
              <button onClick={handleSearch} disabled={loading} className="w-full mt-6 btn-primary flex items-center justify-center disabled:opacity-60">
                <SearchIcon className="h-5 w-5 mr-2" />
                {loading ? 'Searching...' : 'Search Flights'}
              </button>
            </div>
          </div>
        </section>

        {/* Results / Features */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {hasSearched ? (
              <>
                {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6">{error}</div>}
                {loading && (
                  <div className="space-y-4">
                    {[1,2,3].map((i) => (
                      <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                )}
                {results && results.length === 0 && !loading && (
                  <div className="text-center py-16">
                    <PlaneIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No flights found</h3>
                    <p className="text-gray-500">Try different dates or destinations</p>
                  </div>
                )}
                {results && results.length > 0 && (
                  <div className="space-y-4 animate-fadeIn">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">{results.length} Flights from {from} to {to}</h2>
                    {results.map((flight) => (
                      <div key={flight.id} className="card-luxury group p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-luxury-600 rounded-xl flex items-center justify-center">
                              <PlaneIcon className="h-6 w-6 text-white" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{flight.airline}</h3>
                              <div className="flex items-center text-sm text-gray-500">
                                <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
                                {flight.rating} · {flight.stops}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <div className="font-semibold text-lg">{flight.departure}</div>
                              <div className="text-sm text-gray-500">{flight.from}</div>
                            </div>
                            <div className="flex flex-col items-center">
                              <ClockIcon className="h-4 w-4 text-gray-400" />
                              <div className="text-xs text-gray-500 my-1">{flight.duration}</div>
                              <div className="w-20 h-px bg-gray-300"></div>
                            </div>
                            <div className="text-center">
                              <div className="font-semibold text-lg">{flight.arrival}</div>
                              <div className="text-sm text-gray-500">{flight.to}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary-600">{flight.price}</div>
                            <div className="text-sm text-gray-400 line-through">{flight.originalPrice}</div>
                            <div className="mt-2 flex flex-col gap-2 items-end">
                              <button onClick={() => handleBook(flight)} className="btn-primary text-sm px-6 py-2">
                                Select
                              </button>
                              <button onClick={() => handleAddToCart(flight)} className="border-2 border-gray-200 text-gray-700 text-sm px-4 py-1.5 rounded-lg font-semibold hover:border-primary-400 hover:text-primary-600 transition-all">
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Featured Flight Deals</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {[
                    { airline: 'Emirates', from: 'New York (JFK)', to: 'Dubai (DXB)', price: '$567', originalPrice: '$789', departure: '10:30 PM', arrival: '7:45 PM', duration: '12h 15m', stops: 'Non-stop', rating: 4.8 },
                    { airline: 'British Airways', from: 'Los Angeles (LAX)', to: 'London (LHR)', price: '$445', originalPrice: '$623', departure: '2:15 PM', arrival: '7:30 AM', duration: '10h 15m', stops: 'Non-stop', rating: 4.6 },
                    { airline: 'Singapore Airlines', from: 'San Francisco (SFO)', to: 'Singapore (SIN)', price: '$678', originalPrice: '$912', departure: '11:45 PM', arrival: '6:20 AM', duration: '16h 35m', stops: '1 Stop', rating: 4.9 },
                    { airline: 'Qatar Airways', from: 'Chicago (ORD)', to: 'Doha (DOH)', price: '$523', originalPrice: '$734', departure: '9:20 AM', arrival: '6:45 AM', duration: '13h 25m', stops: 'Non-stop', rating: 4.7 },
                  ].map((deal, i) => (
                    <div key={i} className="card-luxury group cursor-pointer p-6" onClick={() => handleBook({...deal, priceValue: parseInt(deal.price.replace('$','').replace(',','')), class: 'economy', date: new Date().toISOString().split('T')[0] })}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-luxury-600 rounded-lg flex items-center justify-center mr-4">
                            <PlaneIcon className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{deal.airline}</h3>
                            <div className="flex items-center text-sm text-gray-500"><StarIcon className="h-4 w-4 text-yellow-400 mr-1" />{deal.rating}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary-600">{deal.price}</div>
                          <div className="text-sm text-gray-500 line-through">{deal.originalPrice}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div><div className="font-medium">{deal.from}</div><div className="text-gray-500">{deal.departure}</div></div>
                        <div className="text-center"><div className="text-xs text-gray-500">{deal.duration}</div><div className="w-16 h-px bg-gray-300 my-1"></div><span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs">{deal.stops}</span></div>
                        <div className="text-right"><div className="font-medium">{deal.to}</div><div className="text-gray-500">{deal.arrival}</div></div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
        <Footer />
      </div>
    </>
  );
};

export default FlightsPage;
