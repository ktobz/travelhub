import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LocationInput from '../components/LocationInput';
import api from '../lib/api';
import { MagnifyingGlassIcon as SearchIcon, CalendarIcon, UsersIcon, StarIcon, HeartIcon } from '@heroicons/react/24/outline';
import { HotelIcon, WifiIcon, SparklesIcon, DumbbellIcon, CoffeeIcon } from 'lucide-react';

const amenityIcons = { WiFi: WifiIcon, Spa: SparklesIcon, Gym: DumbbellIcon, Restaurant: CoffeeIcon, Bar: CoffeeIcon, Pool: HotelIcon, 'Beach Access': HotelIcon, 'Fine Dining': CoffeeIcon, Concierge: UsersIcon };

const inputClass = 'w-full pl-10 pr-3 py-3 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-500 focus:border-transparent shadow-sm';

const HotelsPage = () => {
  const router = useRouter();
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2 Guests');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const { from: qFrom, to: qTo, city: qCity } = router.query;
    const dest = qTo || qCity || qFrom || '';
    if (dest) { setDestination(dest); doSearch(dest); }
  }, [router.isReady]);

  const doSearch = async (city) => {
    setLoading(true); setError(''); setResults(null); setHasSearched(true);
    try {
      const { data } = await api.get(`/api/search/hotels?city=${encodeURIComponent(city)}`);
      setResults(data.results);
    } catch { setError('Search failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleSearch = () => {
    if (!destination) { setError('Please enter a destination'); return; }
    doSearch(destination);
  };

  const handleBook = (hotel) => {
    sessionStorage.setItem('pendingBooking', JSON.stringify({
      type: 'hotel',
      details: { hotel: { name: hotel.name, location: hotel.location, checkIn: checkIn || new Date().toISOString().split('T')[0], checkOut, guests, nights: 1 } },
      totalPrice: hotel.priceValue,
      summary: `${hotel.name} - ${hotel.location}`,
      date: checkIn || new Date().toISOString().split('T')[0],
    }));
    router.push('/payment');
  };

  return (
    <>
      <Head><title>Hotels - TravelHub</title></Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="bg-gradient-to-br from-luxury-600 to-primary-600 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Perfect Stay</h1>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto">Discover amazing hotels and accommodations worldwide</p>
            </div>
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="group"><LocationInput value={destination} onChange={setDestination} placeholder="Destination" accent="luxury" /></div>
                <div className="relative"><CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" /><input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} className={inputClass} /></div>
                <div className="relative"><CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" /><input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} className={inputClass} /></div>
                <div className="relative"><UsersIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" /><input type="text" placeholder="2 Guests" value={guests} onChange={e => setGuests(e.target.value)} className={inputClass} /></div>
              </div>
              <button onClick={handleSearch} disabled={loading} className="w-full mt-6 btn-luxury flex items-center justify-center disabled:opacity-60">
                <SearchIcon className="h-5 w-5 mr-2" />{loading ? 'Searching...' : 'Search Hotels'}
              </button>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6">{error}</div>}
            {loading && <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="bg-white rounded-xl p-6 animate-pulse"><div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div><div className="h-3 bg-gray-200 rounded w-1/2"></div></div>)}</div>}
            {results && results.length === 0 && !loading && <div className="text-center py-16"><HotelIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-700 mb-2">No hotels found</h3><p className="text-gray-500">Try a different destination</p></div>}
            {results && results.length > 0 && (
              <div className="animate-fadeIn">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{results.length} Hotels in {destination}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map(hotel => (
                    <div key={hotel.id} className="card-luxury group overflow-hidden">
                      <div className="relative h-56 overflow-hidden">
                        <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <button className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white shadow-lg"><HeartIcon className="h-5 w-5 text-gray-600 hover:text-red-500 transition-colors" /></button>
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                          <h3 className="text-xl font-bold text-white">{hotel.name}</h3><p className="text-white/90">{hotel.location}</p>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center"><StarIcon className="h-5 w-5 text-yellow-400 mr-1" /><span className="font-medium">{hotel.rating}</span><span className="text-gray-500 ml-1">({(hotel.reviews || 1000).toLocaleString()} reviews)</span></div>
                          <div className="text-right"><div className="text-2xl font-bold text-luxury-600">{hotel.price}</div><div className="text-sm text-gray-500 line-through">{hotel.originalPrice}</div></div>
                        </div>
                        <p className="text-gray-600 mb-3 text-sm">{hotel.description}</p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {(hotel.amenities || []).map(a => { const Icon = amenityIcons[a] || HotelIcon; return <span key={a} className="flex items-center bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs"><Icon className="h-3 w-3 mr-1" />{a}</span>; })}
                        </div>
                        <button onClick={() => handleBook(hotel)} className="w-full btn-luxury text-sm py-2.5">Book This Hotel</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {!hasSearched && <div className="text-center py-12"><h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Luxury Hotels</h2><p className="text-gray-500">Enter a destination above to find your perfect stay</p></div>}
          </div>
        </section>
        <Footer />
      </div>
    </>
  );
};

export default HotelsPage;
