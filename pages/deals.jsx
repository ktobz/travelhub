import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Pagination from '../components/Pagination';
import api from '../lib/api';
import { useCart } from '../lib/cart';
import { useCurrency } from '../lib/currency';
import { ClockIcon, FireIcon, TagIcon, StarIcon } from '@heroicons/react/24/outline';
import { SparklesIcon, PlaneIcon, HotelIcon, CarIcon } from 'lucide-react';

const categoryIcons = { Plane: PlaneIcon, Hotel: HotelIcon, Car: CarIcon };
const categoryMap = { Flights: 'flight', Hotels: 'hotel', 'Car Rentals': 'car' };

const DealsPage = () => {
  const router = useRouter();
  const [deals, setDeals] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const { addItem } = useCart();
  const { format } = useCurrency();
  const [subEmail, setSubEmail] = useState('');
  const [subState, setSubState] = useState({ loading: false, error: '', ok: '' });

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubState({ loading: true, error: '', ok: '' });
    try {
      await api.post('/api/v1/alerts/', { email: subEmail });
      setSubState({ loading: false, error: '', ok: "You're subscribed. Watch your inbox for exclusive deals." });
      setSubEmail('');
    } catch (err) {
      setSubState({ loading: false, error: err.response?.data?.error || 'Subscription failed. Please try again.', ok: '' });
    }
  };

  useEffect(() => {
    loadDeals('All');
  }, []);

  const loadDeals = async (cat, page = 1) => {
    setLoading(true);
    setApiError('');
    try {
      const params = new URLSearchParams();
      const mapped = categoryMap[cat];
      if (mapped) params.set('category', mapped);
      params.set('page', page);
      params.set('pageSize', 6);
      const { data } = await api.get(`/api/v1/deals/?${params.toString()}`);
      setDeals(data.deals);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      setDeals([]);
      setApiError(err.response?.data?.error || 'We could not load deals. Please check your connection and try again.');
    }
    finally { setLoading(false); }
  };

  const handleCategory = (cat) => {
    setActiveCategory(cat);
    loadDeals(cat, 1);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > meta.pages || page === meta.page) return;
    loadDeals(activeCategory, page);
  };

  const handleBook = (deal) => {
    const priceVal = deal.price || parseInt(String(deal.discountedPrice).replace(/[^0-9]/g, '')) || 100;
    let details = {};
    let type = 'deal';
    if (deal.category === 'flight') {
      details = { flight: { airline: deal.details?.flight?.airline || 'Deal Flight', from: deal.details?.flight?.fromCity || deal.details?.flight?.from || '', to: deal.details?.flight?.toCity || deal.details?.flight?.to || '' } };
      type = 'flight';
    } else if (deal.category === 'hotel') {
      details = { hotel: { name: deal.details?.hotel?.name || 'Deal Hotel', location: deal.details?.hotel?.city || '' } };
      type = 'hotel';
    } else if (deal.category === 'car') {
      details = { car: { company: deal.details?.car?.company || '', carType: deal.details?.car?.carType || '', days: deal.details?.car?.days || 7 } };
      type = 'car';
    }
    sessionStorage.setItem('pendingBooking', JSON.stringify({
      type, details, totalPrice: priceVal, summary: deal.title, date: new Date().toISOString().split('T')[0],
    }));
    router.push('/payment');
  };

  const handleAddToCart = (deal) => {
    const priceVal = deal.price || parseInt(String(deal.discountedPrice).replace(/[^0-9]/g, '')) || 100;
    addItem({
      id: `deal-${deal.id}`,
      type: 'deal',
      summary: deal.title,
      price: priceVal,
      image: deal.image,
      details: { deal: { title: deal.title, category: deal.category } },
    });
  };

  return (
    <>
      <Head><title>Travel Deals - Exclusive Offers & Discounts</title></Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="flex justify-center mb-4"><FireIcon className="h-12 w-12" /></div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Deals &amp; Exclusive Offers</h1>
            <p className="text-xl text-primary-50 max-w-2xl mx-auto">Save big on your next adventure with our limited-time deals and special promotions</p>
          </div>
        </section>

        <section className="py-8 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center gap-3">
              {['All', 'Flights', 'Hotels', 'Car Rentals'].map(cat => (
                <button key={cat} onClick={() => handleCategory(cat)}
                  className={`px-6 py-2.5 rounded-full border-2 transition-all font-medium text-sm ${activeCategory === cat ? 'bg-primary-600 text-white border-primary-600 shadow-lg' : 'border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600'}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1,2,3,4,5,6].map(i => <div key={i} className="bg-white rounded-xl p-6 animate-pulse"><div className="h-40 bg-gray-200 rounded-lg mb-4"></div><div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div><div className="h-3 bg-gray-200 rounded w-1/2"></div></div>)}
              </div>
            ) : apiError ? (
              <div className="text-center py-16">
                <h3 className="text-xl font-semibold text-gray-800">Deals are temporarily unavailable</h3>
                <p className="mt-1 text-gray-500">{apiError}</p>
                <button onClick={() => loadDeals(activeCategory, 1)} className="btn-primary mt-4">Retry</button>
              </div>
            ) : deals.length === 0 ? (
              <div className="text-center py-16"><SparklesIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-700">No deals found</h3><p className="text-gray-500">Check back soon for new offers</p></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {deals.map(deal => {
                  const Icon = categoryIcons[deal.icon] || SparklesIcon;
                  return (
                    <div key={deal.id} className="card-luxury group relative overflow-hidden">
                      <div className="absolute top-4 left-4 z-10"><div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center"><TagIcon className="h-4 w-4 mr-1" />{deal.discount}</div></div>
                      <div className="absolute top-4 right-4 z-10"><div className="bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium flex items-center"><ClockIcon className="h-4 w-4 mr-1" />{deal.validUntil}</div></div>
                      <div className="relative h-48 overflow-hidden">
                        <img src={deal.image} alt={deal.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                        <div className="absolute bottom-4 left-4"><div className="bg-white/90 backdrop-blur-sm p-2 rounded-xl"><Icon className="h-6 w-6 text-primary-600" /></div></div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">{deal.category === 'flight' ? 'Flights' : deal.category === 'hotel' ? 'Hotels' : deal.category === 'car' ? 'Car Rentals' : 'Deal'}</span>
                          <div className="flex items-center"><StarIcon className="h-4 w-4 text-yellow-400 fill-current" /><span className="text-sm text-gray-600 ml-1">{deal.rating}</span></div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{deal.title}</h3>
                        <p className="text-gray-600 text-sm mb-4">{deal.description}</p>
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="flex items-center space-x-2"><span className="text-gray-400 line-through text-sm">{deal.originalPrice}</span><span className="text-2xl font-bold text-primary-600">{format(deal.price, deal.currency)}</span></div>
                            <p className="text-xs text-gray-500 mt-1">{deal.bookings.toLocaleString()} people booked</p>
                          </div>
                        </div>
                        <button onClick={() => handleBook(deal)} className="w-full btn-primary flex items-center justify-center"><SparklesIcon className="h-4 w-4 mr-2" />Book This Deal</button>
                        <button onClick={() => handleAddToCart(deal)} className="w-full mt-2 border-2 border-gray-200 text-gray-700 text-sm py-2.5 rounded-lg font-semibold hover:border-primary-400 hover:text-primary-600 transition-all">
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {!loading && deals.length > 0 && (
              <Pagination page={meta.page} pages={meta.pages} total={meta.total} pageSize={6} onPageChange={handlePageChange} />
            )}
          </div>
        </section>

        <section className="py-16 bg-gradient-to-r from-primary-600 to-luxury-600 text-white">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Never Miss a Deal</h2>
            <p className="text-xl mb-8 opacity-90">Subscribe to our newsletter and get exclusive deals delivered to your inbox</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
              />
              <button type="submit" disabled={subState.loading} className="btn-luxury disabled:opacity-60">
                {subState.loading ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>
            {subState.error ? <p className="mt-3 text-sm text-red-100">{subState.error}</p> : null}
            {subState.ok ? <p className="mt-3 text-sm text-emerald-200">{subState.ok}</p> : null}
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default DealsPage;
