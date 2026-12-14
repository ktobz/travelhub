import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LocationInput from '../components/LocationInput';
import api from '../lib/api';
import { useCart } from '../lib/cart';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, WifiIcon, BoltIcon } from '@heroicons/react/24/outline';
import { BusIcon, StarIcon } from 'lucide-react';

const BusesPage = () => {
  const router = useRouter();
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
    const { from: qFrom, to: qTo, date: qDate } = router.query;
    if (qFrom) setFrom(qFrom);
    if (qTo) setTo(qTo);
    if (qDate) setDepartureDate(qDate);
    if (qFrom && qTo) doSearch(qFrom, qTo);
  }, [router.isReady]);

  const doSearch = async (f, t) => {
    setLoading(true); setError(''); setResults(null); setHasSearched(true);
    try {
      const params = new URLSearchParams({ from: f, to: t });
      if (departureDate) params.set('date', departureDate);
      const { data } = await api.get(`/api/search/buses?${params.toString()}`);
      setResults(data.results);
    } catch { setError('Search failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleSearch = () => {
    if (!from || !to) { setError('Please enter both origin and destination'); return; }
    doSearch(from, to);
  };

  const handleBook = (bus) => {
    sessionStorage.setItem('pendingBooking', JSON.stringify({
      type: 'bus', details: { bus: { name: bus.name, from: bus.from, to: bus.to, departure: bus.departure, arrival: bus.arrival, duration: bus.duration, date: bus.date, passengers } },
      totalPrice: bus.priceValue, summary: `${bus.name}: ${bus.from} → ${bus.to}`, date: bus.date,
    }));
    router.push('/payment');
  };

  const handleAddToCart = (bus) => {
    addItem({
      id: `bus-${bus.id}`,
      type: 'bus',
      summary: `${bus.name}: ${bus.from} → ${bus.to}`,
      price: bus.priceValue,
      image: null,
      details: { bus: { name: bus.name, from: bus.from, to: bus.to, departure: bus.departure, arrival: bus.arrival, date: bus.date } },
    });
  };

  return (
    <>
      <Head><title>Buses - TravelHub</title></Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="bg-gradient-to-br from-luxury-600 to-primary-600 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8"><h1 className="text-4xl md:text-5xl font-bold mb-4">Travel by Bus</h1><p className="text-xl text-blue-100 max-w-2xl mx-auto">Affordable and comfortable bus journeys to your destination</p></div>
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <LocationInput value={from} onChange={setFrom} placeholder="From city or station" accent="luxury" />
                <LocationInput value={to} onChange={setTo} placeholder="To city or station" accent="luxury" />
                <div className="relative"><CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" /><input type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-500 focus:border-transparent" /></div>
                <div className="relative"><UsersIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" /><input type="text" placeholder="1 Adult" value={passengers} onChange={e => setPassengers(e.target.value)} className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-500 focus:border-transparent" /></div>
              </div>
              <button onClick={handleSearch} disabled={loading} className="w-full mt-6 btn-luxury flex items-center justify-center disabled:opacity-60"><SearchIcon className="h-5 w-5 mr-2" />{loading ? 'Searching...' : 'Search Buses'}</button>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {hasSearched ? (
              <>
                {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6">{error}</div>}
                {loading && <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="bg-white rounded-xl p-6 animate-pulse"><div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div><div className="h-3 bg-gray-200 rounded w-1/2"></div></div>)}</div>}
                {results && results.length === 0 && !loading && <div className="text-center py-16"><BusIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-700 mb-2">No buses found</h3><p className="text-gray-500">Try different routes or dates</p></div>}
                {results && results.length > 0 && (
                  <div className="space-y-4 animate-fadeIn">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">{results.length} Buses found</h2>
                    {results.map(bus => (
                      <div key={bus.id} className="card-luxury group p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-luxury-500 to-primary-600 rounded-xl flex items-center justify-center"><BusIcon className="h-6 w-6 text-white" /></div>
                            <div><h3 className="font-semibold text-gray-900">{bus.name}</h3><div className="flex items-center text-sm text-gray-500"><StarIcon className="h-4 w-4 text-yellow-400 mr-1" />{bus.rating}</div></div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-center"><div className="font-semibold">{bus.departure}</div><div className="text-sm text-gray-500">{bus.from}</div></div>
                            <div className="text-center text-xs text-gray-400">{bus.duration}<div className="w-16 h-px bg-gray-300 my-1"></div></div>
                            <div className="text-center"><div className="font-semibold">{bus.arrival}</div><div className="text-sm text-gray-500">{bus.to}</div></div>
                          </div>
                          <div className="text-right"><div className="text-2xl font-bold text-luxury-600">{bus.price}</div><div className="text-sm text-gray-400 line-through">{bus.originalPrice}</div><div className="mt-2 flex flex-col gap-2 items-end"><button onClick={() => handleBook(bus)} className="btn-luxury text-sm px-6 py-2">Book Ticket</button><button onClick={() => handleAddToCart(bus)} className="border-2 border-gray-200 text-gray-700 text-sm px-4 py-1.5 rounded-lg font-semibold hover:border-luxury-400 hover:text-luxury-600 transition-all">Add to Cart</button></div></div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">{(bus.amenities || []).map(a => <span key={a} className="flex items-center bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs">{a === 'WiFi' && <WifiIcon className="h-3 w-3 mr-1" />}{a === 'Power Outlets' && <BoltIcon className="h-3 w-3 mr-1" />}{a}</span>)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : <div className="text-center py-12"><h2 className="text-3xl font-bold text-gray-900 mb-4">Top Bus Operators</h2><p className="text-gray-500">Enter a route above to find available buses</p></div>}
          </div>
        </section>
        <Footer />
      </div>
    </>
  );
};

export default BusesPage;
