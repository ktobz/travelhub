import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LocationInput from '../components/LocationInput';
import api from '../lib/api';
import { useCart } from '../lib/cart';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, WifiIcon } from '@heroicons/react/24/outline';
import { TrainIcon, StarIcon } from 'lucide-react';

const TrainsPage = () => {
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
      const { data } = await api.get(`/api/search/trains?${params.toString()}`);
      setResults(data.results);
    } catch { setError('Search failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleSearch = () => {
    if (!from || !to) { setError('Please enter both origin and destination'); return; }
    doSearch(from, to);
  };

  const handleBook = (train) => {
    sessionStorage.setItem('pendingBooking', JSON.stringify({
      type: 'train', details: { train: { name: train.name, from: train.from, to: train.to, departure: train.departure, arrival: train.arrival, duration: train.duration, date: train.date, passengers } },
      totalPrice: train.priceValue, summary: `${train.name}: ${train.from} → ${train.to}`, date: train.date,
    }));
    router.push('/payment');
  };

  const handleAddToCart = (train) => {
    addItem({
      id: `train-${train.id}`,
      type: 'train',
      summary: `${train.name}: ${train.from} → ${train.to}`,
      price: train.priceValue,
      image: null,
      details: { train: { name: train.name, from: train.from, to: train.to, departure: train.departure, arrival: train.arrival, date: train.date } },
    });
  };

  return (
    <>
      <Head><title>Trains - TravelHub</title></Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="bg-gradient-to-br from-primary-600 to-luxury-600 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8"><h1 className="text-4xl md:text-5xl font-bold mb-4">Journey by Rail</h1><p className="text-xl text-blue-100 max-w-2xl mx-auto">Experience the comfort and convenience of train travel</p></div>
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <LocationInput value={from} onChange={setFrom} placeholder="From station" />
                <LocationInput value={to} onChange={setTo} placeholder="To station" />
                <div className="relative"><CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" /><input type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" /></div>
                <div className="relative"><UsersIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" /><input type="text" placeholder="1 Adult" value={passengers} onChange={e => setPassengers(e.target.value)} className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" /></div>
              </div>
              <button onClick={handleSearch} disabled={loading} className="w-full mt-6 btn-primary flex items-center justify-center disabled:opacity-60"><SearchIcon className="h-5 w-5 mr-2" />{loading ? 'Searching...' : 'Search Trains'}</button>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {hasSearched ? (
              <>
                {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6">{error}</div>}
                {loading && <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="bg-white rounded-xl p-6 animate-pulse"><div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div><div className="h-3 bg-gray-200 rounded w-1/2"></div></div>)}</div>}
                {results && results.length === 0 && !loading && <div className="text-center py-16"><TrainIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-700 mb-2">No trains found</h3><p className="text-gray-500">Try different routes or dates</p></div>}
                {results && results.length > 0 && (
                  <div className="space-y-4 animate-fadeIn">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">{results.length} Trains found</h2>
                    {results.map(train => (
                      <div key={train.id} className="card-luxury group p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-luxury-600 rounded-xl flex items-center justify-center"><TrainIcon className="h-6 w-6 text-white" /></div>
                            <div><h3 className="font-semibold text-gray-900">{train.name}</h3><div className="flex items-center text-sm text-gray-500"><StarIcon className="h-4 w-4 text-yellow-400 mr-1" />{train.rating}</div></div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-center"><div className="font-semibold">{train.departure}</div><div className="text-sm text-gray-500">{train.from}</div></div>
                            <div className="text-center text-xs text-gray-400">{train.duration}<div className="w-16 h-px bg-gray-300 my-1"></div></div>
                            <div className="text-center"><div className="font-semibold">{train.arrival}</div><div className="text-sm text-gray-500">{train.to}</div></div>
                          </div>
                          <div className="text-right"><div className="text-2xl font-bold text-primary-600">{train.price}</div><div className="text-sm text-gray-400 line-through">{train.originalPrice}</div><div className="mt-2 flex flex-col gap-2 items-end"><button onClick={() => handleBook(train)} className="btn-primary text-sm px-6 py-2">Book Ticket</button><button onClick={() => handleAddToCart(train)} className="border-2 border-gray-200 text-gray-700 text-sm px-4 py-1.5 rounded-lg font-semibold hover:border-primary-400 hover:text-primary-600 transition-all">Add to Cart</button></div></div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">{(train.amenities || []).map(a => <span key={a} className="flex items-center bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs">{a === 'WiFi' && <WifiIcon className="h-3 w-3 mr-1" />}{a}</span>)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : <div className="text-center py-12"><h2 className="text-3xl font-bold text-gray-900 mb-4">Premium Train Services</h2><p className="text-gray-500">Enter a route above to find available trains</p></div>}
          </div>
        </section>
        <Footer />
      </div>
    </>
  );
};

export default TrainsPage;
