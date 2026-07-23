import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../lib/api';
import GlassModal from '../components/GlassModal';
import { CreditCardIcon, WalletIcon, ShieldCheckIcon, LockClosedIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';
import { CreditCard, Smartphone, Building2 } from 'lucide-react';

const PaymentPage = () => {
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successModal, setSuccessModal] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('pendingBooking');
      if (stored) {
        const b = JSON.parse(stored);
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        b.userId = user.id || null;
        setBooking(b);
      }
    } catch {}
  }, []);

  if (!booking) {
    return (
      <>
        <Head><title>Payment - TravelHub</title></Head>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="max-w-2xl mx-auto px-4 py-32 text-center">
            <CreditCardIcon className="h-20 w-20 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No Booking Found</h2>
            <p className="text-gray-500 mb-8">Start by searching for flights, hotels, or browse our deals.</p>
            <div className="flex gap-4 justify-center">
              <a href="/deals" className="btn-primary">Browse Deals</a>
              <a href="/flights" className="btn-luxury">Book Flights</a>
            </div>
          </div>
          <Footer />
        </div>
      </>
    );
  }

  const taxes = Math.round(booking.totalPrice * 0.12);
  const total = booking.totalPrice + taxes;

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email) { setError('Please enter your email'); setLoading(false); return; }

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    try {
      const payload = {
        userId: booking.userId,
        type: booking.type,
        details: booking.details,
        totalPrice: total,
        payment: { amount: total, method: paymentMethod, status: 'completed', paidAt: new Date().toISOString() },
      };
      await api.post('/api/bookings', payload);
      sessionStorage.removeItem('pendingBooking');
      setSuccessModal(true);
    } catch (err) {
      if (!token) {
        setError('Please sign in to complete your booking');
      } else {
        setError(err.response?.data?.error || 'Payment processing failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const goHome = () => router.push('/');

  return (
    <>
      <Head><title>Payment - TravelHub</title></Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="bg-gradient-to-br from-primary-600 to-luxury-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Secure Payment</h1>
            <p className="text-lg text-blue-100">Complete your booking with our secure payment system</p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="card-luxury sticky top-24 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Booking Summary</h2>
                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Type</span><span className="font-medium capitalize">{booking.type}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Service</span><span className="font-medium text-right">{booking.summary}</span></div>
                  {booking.date && <div className="flex justify-between"><span className="text-gray-500">Date</span><span className="font-medium">{booking.date}</span></div>}
                  {booking.details?.flight && <>
                    <div className="flex justify-between"><span className="text-gray-500">Class</span><span className="font-medium capitalize">{booking.details.flight.class || 'Economy'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Passengers</span><span className="font-medium">{booking.details.flight.passengers || '1 Adult'}</span></div>
                  </>}
                  {booking.details?.hotel && <>
                    <div className="flex justify-between"><span className="text-gray-500">Nights</span><span className="font-medium">{booking.details.hotel.nights || 1}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Guests</span><span className="font-medium">{booking.details.hotel.guests || '2 Guests'}</span></div>
                  </>}
                </div>
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between"><span className="text-gray-500">Base Price</span><span>${booking.totalPrice}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Taxes & Fees</span><span>${taxes}</span></div>
                  <div className="flex justify-between text-lg font-bold text-primary-600 pt-2 border-t"><span>Total</span><span>${total}</span></div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="card-luxury p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Method</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {[
                    { id: 'card', name: 'Credit/Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, American Express' },
                    { id: 'paypal', name: 'PayPal', icon: WalletIcon, desc: 'Fast and secure payment' },
                    { id: 'bank', name: 'Bank Transfer', icon: Building2, desc: 'Direct bank deposit' },
                    { id: 'wallet', name: 'Digital Wallet', icon: Smartphone, desc: 'Apple Pay, Google Pay' },
                  ].map(m => (
                    <button key={m.id} onClick={() => setPaymentMethod(m.id)}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${paymentMethod === m.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <div className="flex items-center"><m.icon className="h-6 w-6 mr-3 text-primary-600" /><div><div className="font-medium text-gray-900">{m.name}</div><div className="text-sm text-gray-500">{m.desc}</div></div></div>
                    </button>
                  ))}
                </div>

                <form onSubmit={handlePayment}>
                  {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>}
                  {paymentMethod === 'card' && (
                    <div className="space-y-5">
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label><div className="relative"><CreditCard className="absolute left-3 top-3 h-5 w-5 text-gray-400" /><input type="text" placeholder="1234 5678 9012 3456" value={cardNumber} onChange={e => setCardNumber(e.target.value)} className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" required /></div></div>
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label><input type="text" placeholder="John Doe" value={cardName} onChange={e => setCardName(e.target.value)} className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" required /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-2">Expiry</label><input type="text" placeholder="MM/YY" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" required /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-2">CVV</label><input type="text" placeholder="123" value={cvv} onChange={e => setCvv(e.target.value)} className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" required /></div>
                      </div>
                    </div>
                  )}

                  <div className="mt-8 pt-8 border-t border-gray-200">
                    <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label><input type="email" placeholder="john@example.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" required /></div>
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label><input type="tel" placeholder="+1 (555) 123-4567" className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" /></div>
                    </div>
                  </div>

                  <div className="mt-6 p-5 bg-green-50 rounded-xl">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="flex items-center"><ShieldCheckIcon className="h-5 w-5 text-green-600 mr-2" /><div><div className="font-medium text-xs">SSL Encrypted</div><div className="text-xs text-gray-500">256-bit encryption</div></div></div>
                      <div className="flex items-center"><LockClosedIcon className="h-5 w-5 text-green-600 mr-2" /><div><div className="font-medium text-xs">PCI Compliant</div><div className="text-xs text-gray-500">Highest standards</div></div></div>
                      <div className="flex items-center"><CheckBadgeIcon className="h-5 w-5 text-green-600 mr-2" /><div><div className="font-medium text-xs">Fraud Protection</div><div className="text-xs text-gray-500">Advanced detection</div></div></div>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="w-full mt-8 btn-primary text-lg py-4 flex items-center justify-center disabled:opacity-60">
                    <LockClosedIcon className="h-5 w-5 mr-2" />{loading ? 'Processing...' : `Complete Secure Payment – $${total}`}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>

      <GlassModal isOpen={successModal} onClose={goHome} title="Booking Confirmed!">
        <div className="text-center py-4">
          <CheckBadgeIcon className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <p className="text-gray-700 mb-2">Your {booking.type} booking has been confirmed.</p>
          <p className="text-sm text-gray-500">{booking.summary}</p>
          <p className="text-lg font-bold text-primary-600 mt-3">Total: ${total}</p>
          <button onClick={goHome} className="mt-6 btn-primary w-full">Back to Home</button>
        </div>
      </GlassModal>
    </>
  );
};

export default PaymentPage;
