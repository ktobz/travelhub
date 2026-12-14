import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../lib/api';
import GlassModal from '../components/GlassModal';
import { CreditCardIcon, WalletIcon, ShieldCheckIcon, LockClosedIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';
import { CreditCard, Smartphone, Building2, Apple } from 'lucide-react';

const GoogleG = () => (
  <svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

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

  const processPayment = async (method) => {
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
        payment: { amount: total, method, status: 'completed', paidAt: new Date().toISOString() },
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

  const handlePayment = (e) => {
    e.preventDefault();
    processPayment(paymentMethod);
  };

  const goHome = () => router.push('/');

  return (
    <>
      <Head><title>Payment - TravelHub</title></Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <section className="bg-gradient-to-br from-primary-600 to-luxury-600 text-white py-16 md:py-20">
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

                  {paymentMethod === 'paypal' && (
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-sm text-gray-700">
                      <div className="flex items-center mb-2 font-semibold text-blue-800"><WalletIcon className="h-5 w-5 mr-2" />PayPal</div>
                      You'll be redirected to PayPal to securely authorize your payment of <strong>${total}</strong>.
                    </div>
                  )}

                  {paymentMethod === 'bank' && (
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 text-sm text-gray-700">
                      <div className="flex items-center mb-2 font-semibold text-gray-900"><Building2 className="h-5 w-5 mr-2" />Bank Transfer</div>
                      Complete your payment via direct bank deposit. Instructions will be sent to your email after you confirm the booking.
                    </div>
                  )}

                  {paymentMethod === 'wallet' && (
                    <div className="rounded-xl border border-gray-200 p-5">
                      <p className="text-sm text-gray-500 mb-4 text-center">Choose your wallet to complete payment</p>
                      <div className="space-y-3">
                        <button type="button" onClick={() => processPayment('applepay')} disabled={loading} className="w-full bg-black hover:bg-gray-900 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 transition-colors">
                          <Apple className="h-5 w-5" />{loading ? 'Processing…' : 'Pay with Apple Pay'}
                        </button>
                        <button type="button" onClick={() => processPayment('googlepay')} disabled={loading} className="w-full bg-white hover:bg-gray-50 border-2 border-gray-300 text-gray-900 font-semibold py-4 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 transition-colors">
                          <GoogleG />{loading ? 'Processing…' : 'Pay with Google Pay'}
                        </button>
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

                  {paymentMethod !== 'wallet' && (
                    <button type="submit" disabled={loading} className="w-full mt-8 btn-primary text-lg py-4 flex items-center justify-center disabled:opacity-60">
                      <LockClosedIcon className="h-5 w-5 mr-2" />{loading ? 'Processing...' : `Complete Secure Payment – $${total}`}
                    </button>
                  )}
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
