import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../lib/cart';
import {
  TrashIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const CartPage = () => {
  const router = useRouter();
  const { items, removeItem, updateQuantity, clearCart, itemCount, totalPrice } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);

  const handleCheckout = () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    sessionStorage.setItem(
      'pendingBooking',
      JSON.stringify({
        type: 'deal',
        details: { cart: items },
        totalPrice: Math.round(totalPrice),
        summary: `${itemCount} item${itemCount !== 1 ? 's' : ''} from cart`,
        date: new Date().toISOString().split('T')[0],
      })
    );
    router.push('/payment');
  };

  return (
    <>
      <Head>
        <title>Shopping Cart — TravelHub</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <section className="py-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Your Cart</h1>
            <p className="text-gray-500 mb-8">{itemCount} item{itemCount !== 1 ? 's' : ''} in your cart</p>

            {items.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl shadow-lg border border-gray-100">
                <ShoppingBagIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h3>
                <p className="text-gray-500 mb-6">Browse our deals, hotels, and car rentals to get started.</p>
                <Link href="/deals" className="btn-primary inline-flex items-center">
                  Browse Deals <ArrowRightIcon className="h-4 w-4 ml-1" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Items */}
                <div className="lg:col-span-2 space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 flex gap-4">
                      <div className="w-28 h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                        {item.image ? (
                          <img src={item.image} alt={item.summary} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBagIcon className="h-8 w-8 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-primary-600">{item.type}</span>
                            <h3 className="font-semibold text-gray-900 truncate">{item.summary}</h3>
                          </div>
                          <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-primary-400 hover:text-primary-600 transition-colors">
                              <MinusIcon className="h-4 w-4" />
                            </button>
                            <span className="w-8 text-center font-semibold text-gray-900">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-primary-400 hover:text-primary-600 transition-colors">
                              <PlusIcon className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="text-lg font-bold text-gray-900">${Math.round(item.price * item.quantity)}</div>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button onClick={clearCart} className="text-sm text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1">
                    <TrashIcon className="h-4 w-4" /> Clear cart
                  </button>
                </div>

                {/* Summary */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 h-fit sticky top-24">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>
                  <div className="space-y-3 text-sm mb-4">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>${Math.round(totalPrice)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Taxes & Fees (12%)</span>
                      <span>${Math.round(totalPrice * 0.12)}</span>
                    </div>
                    <div className="border-t border-gray-100 pt-3 flex justify-between text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span>${Math.round(totalPrice * 1.12)}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleCheckout}
                    disabled={checkingOut}
                    className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {checkingOut ? 'Processing…' : 'Proceed to Checkout'}
                    {!checkingOut && <ArrowRightIcon className="h-4 w-4" />}
                  </button>
                  <Link href="/deals" className="block text-center text-sm text-primary-600 hover:text-primary-700 mt-3">
                    Continue shopping
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default CartPage;
