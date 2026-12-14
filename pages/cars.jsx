import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LocationInput from '../components/LocationInput';
import Pagination from '../components/Pagination';
import api from '../lib/api';
import { useCart } from '../lib/cart';
import {
  CalendarIcon,
  StarIcon,
  UsersIcon,
  Cog6ToothIcon,
  BoltIcon,
  ShieldCheckIcon,
  MapPinIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { CarFrontIcon, KeyRoundIcon } from 'lucide-react';

const inputClass =
  'w-full pl-10 pr-3 py-3 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent shadow-sm';

const CarsPage = () => {
  const router = useRouter();
  const [location, setLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [dropoffDate, setDropoffDate] = useState('');
  const [results, setResults] = useState(null);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const { city, destination, to } = router.query;
    const dest = city || destination || to || '';
    if (dest) { setLocation(dest); doSearch(dest); }
  }, [router.isReady]);

  const doSearch = async (city, page = 1) => {
    setLoading(true); setError(''); setResults(null); setHasSearched(true);
    try {
      const { data } = await api.get(`/api/search/cars?city=${encodeURIComponent(city)}&page=${page}&pageSize=6`);
      setResults(data.results);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch { setError('Search failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleSearch = () => {
    if (!location) { setError('Please enter a pick-up location'); return; }
    doSearch(location);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > meta.pages || page === meta.page) return;
    doSearch(location, page);
  };

  const handleBook = (car) => {
    const days = 1;
    sessionStorage.setItem('pendingBooking', JSON.stringify({
      type: 'car',
      details: {
        car: {
          company: car.company,
          carType: car.carType,
          model: car.name,
          location: car.location,
          pickupDate: pickupDate || new Date().toISOString().split('T')[0],
          dropoffDate,
          days,
        },
      },
      totalPrice: car.priceValue,
      summary: `${car.company} ${car.name}`,
      date: pickupDate || new Date().toISOString().split('T')[0],
    }));
    router.push('/payment');
  };

  const handleAddToCart = (car) => {
    addItem({
      id: `car-${car.id}`,
      type: 'car',
      summary: `${car.company} ${car.name}`,
      price: car.priceValue,
      image: car.image,
      details: { car: { company: car.company, carType: car.carType, model: car.name, location: car.location } },
    });
  };

  return (
    <>
      <Head>
        <title>Luxury Car Rentals — TravelHub</title>
        <meta name="description" content="Rent premium and luxury vehicles — sedans, SUVs, convertibles and more — from the world's finest rental companies." />
      </Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-slate-900 text-white py-16 md:py-20">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1600')] bg-cover bg-center opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/95 via-slate-900/90 to-amber-900/40" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-6">
              <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">
                Drive in <span className="text-amber-400">Absolute Luxury</span>
              </h1>
              <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto">
                Hand-selected vehicles from the world's most prestigious rental houses — delivered to your door.
              </p>
            </div>

            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="group">
                  <LocationInput value={location} onChange={setLocation} placeholder="Pick-up location" accent="primary" />
                </div>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" />
                  <input type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} className={inputClass} />
                </div>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400 z-10" />
                  <input type="date" value={dropoffDate} onChange={(e) => setDropoffDate(e.target.value)} className={inputClass} />
                </div>
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="w-full mt-6 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-900 text-amber-300 font-semibold py-3.5 rounded-xl shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
              >
                {loading ? 'Searching…' : 'Browse Available Vehicles'}
                {!loading && <ArrowRightIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </section>

        {/* ── Results ── */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6">{error}</div>}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                    <div className="h-40 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            )}

            {results && results.length === 0 && !loading && (
              <div className="text-center py-16">
                <CarFrontIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No vehicles found</h3>
                <p className="text-gray-500">Try a different location</p>
              </div>
            )}

            {results && results.length > 0 && (
              <div className="animate-fadeIn">
                <div className="flex items-end justify-between mb-8">
                  <h2 className="text-3xl font-serif font-bold text-gray-900">
                    {meta.total} Vehicles in <span className="text-amber-600">{location}</span>
                  </h2>
                  <span className="text-sm text-gray-500 hidden sm:block">All prices shown per day</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((car) => (
                    <div key={car.id} className="card-luxury group overflow-hidden">
                      <div className="relative h-52 overflow-hidden bg-slate-900">
                        <img
                          src={car.image}
                          alt={car.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute top-4 left-4">
                          <span className="bg-amber-400 text-slate-900 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                            {car.carType}
                          </span>
                        </div>
                        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                          <div>
                            <p className="text-xs text-amber-300 font-semibold uppercase tracking-wider">{car.company}</p>
                            <h3 className="text-xl font-serif font-bold text-white">{car.name}</h3>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-white">{car.price}</p>
                            <p className="text-xs text-slate-300 line-through">${Math.round(car.priceValue * 1.25)}/day</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600">
                            <StarIcon className="h-5 w-5 text-yellow-400 fill-current" />
                            <span className="font-semibold text-gray-900">{car.rating}</span>
                            <span className="text-gray-400">({(car.reviews || 0).toLocaleString()} reviews)</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <MapPinIcon className="h-4 w-4" />
                            {car.location}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 mb-4">
                          {[
                            { icon: UsersIcon, label: `${car.seats} Seats` },
                            { icon: Cog6ToothIcon, label: car.transmission },
                            { icon: BoltIcon, label: car.fuel },
                          ].map((spec) => (
                            <div key={spec.label} className="flex flex-col items-center gap-1 bg-gray-50 rounded-lg py-2.5">
                              <spec.icon className="h-5 w-5 text-amber-600" />
                              <span className="text-[11px] font-medium text-gray-600">{spec.label}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-2 mb-5">
                          {(car.features || []).map((f) => (
                            <span key={f} className="flex items-center bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs">
                              <ShieldCheckIcon className="h-3.5 w-3.5 mr-1 text-emerald-500" />
                              {f}
                            </span>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAddToCart(car)}
                            className="flex-1 border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-all hover:border-amber-400 hover:text-amber-600 flex items-center justify-center gap-2"
                          >
                            Add to Cart
                          </button>
                          <button
                            onClick={() => handleBook(car)}
                            className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-900 font-bold py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                          >
                            <KeyRoundIcon className="h-5 w-5" />
                            Reserve
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Pagination page={meta.page} pages={meta.pages} total={meta.total} pageSize={6} onPageChange={handlePageChange} />
              </div>
            )}

            {!hasSearched && (
              <div className="text-center py-16">
                <CarFrontIcon className="h-16 w-16 text-amber-300 mx-auto mb-4" />
                <h2 className="text-3xl font-serif font-bold text-gray-900 mb-3">The Fleet Awaits</h2>
                <p className="text-gray-500 max-w-md mx-auto">
                  Enter a pick-up location above to browse our curated collection of premium and luxury vehicles.
                </p>
              </div>
            )}
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default CarsPage;
