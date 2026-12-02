import { useState } from 'react';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../lib/api';
import { EnvelopeIcon, PhoneIcon, MapPinIcon, ClockIcon, ChatBubbleLeftRightIcon, DocumentTextIcon, QuestionMarkCircleIcon, ChevronDownIcon, CheckCircleIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { SparklesIcon, ShieldCheckIcon, LifeBuoyIcon, HeadphonesIcon } from 'lucide-react';

const faqs = [
  { q: 'How do I book a flight?', a: 'Use our search form on the homepage or Flights page. Enter your departure city, destination, dates, and passengers, then select from available options and proceed to payment.' },
  { q: 'Can I cancel or modify a booking?', a: 'Yes. Go to your account dashboard or contact our support team within 24 hours of booking for free modifications. Cancellation policies vary by service type.' },
  { q: 'What payment methods do you accept?', a: 'We accept Visa, Mastercard, American Express, PayPal, Apple Pay, Google Pay, and bank transfers. All payments are secured with 256-bit SSL encryption.' },
  { q: 'How do I get a refund?', a: 'Refunds are processed within 5-10 business days to your original payment method. Eligibility depends on the cancellation policy of your specific booking.' },
  { q: 'Is my personal data secure?', a: 'Absolutely. TravelHub is PCI DSS compliant and uses industry-leading encryption. We never share your data with third parties without consent.' },
  { q: 'Do you offer travel insurance?', a: 'Yes, we partner with leading insurance providers. You can add travel insurance during checkout for comprehensive coverage including trip cancellation, medical, and baggage protection.' },
  { q: 'How do I contact customer support?', a: 'Our team is available 24/7 via live chat, phone at +1 (555) 123-4567, or email at support@travelhub.com. Average response time is under 5 minutes.' },
  { q: 'Are there any hidden fees?', a: 'No. The price you see during booking is the final price. Taxes and fees are always displayed transparently before payment.' },
];

const supportChannels = [
  { icon: ChatBubbleLeftRightIcon, title: 'Live Chat', desc: 'Chat with us in real-time', badge: 'Avg. 2 min response', action: 'Start Chat', color: 'from-primary-500 to-primary-600', available: true },
  { icon: PhoneIcon, title: 'Phone Support', desc: '+1 (555) 123-4567', badge: '24/7 Available', action: 'Call Now', color: 'from-primary-600 to-primary-700', available: true },
  { icon: EnvelopeIcon, title: 'Email Us', desc: 'support@travelhub.com', badge: 'Reply within 2 hours', action: 'Send Email', color: 'from-primary-700 to-primary-800', available: true },
];

const SupportPage = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [contact, setContact] = useState({
    first_name: '', last_name: '', email: '', subject: 'Booking Issue', message: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await api.post('/api/v1/support/tickets/', {
        name: `${contact.first_name} ${contact.last_name}`.trim(),
        email: contact.email,
        subject: contact.subject,
        category: contact.subject.toLowerCase().includes('refund') ? 'refund' : 'general',
        message: contact.message,
      });
      setFormSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || 'We could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Head>
        <title>Support - TravelHub</title>
        <meta name="description" content="TravelHub customer support - live chat, phone, email. 24/7 assistance for your travel needs." />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero */}
        <section className="relative bg-gradient-to-br from-primary-700 via-primary-700 to-primary-900 text-white overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-40"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6 border border-white/20">
                <LifeBuoyIcon className="h-4 w-4 text-amber-400 mr-2" />
                <span className="text-sm text-amber-200">24/7 Premium Support</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                How can we <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400">help</span> you?
              </h1>
              <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
                Our dedicated support team is available around the clock to assist with bookings, cancellations, and any questions you may have.
              </p>
            </div>
          </div>
        </section>

        {/* Support Channels */}
        <section className="py-16 -mt-16 relative z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {supportChannels.map((channel, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 p-8 border border-gray-100 hover:border-gray-200 group">
                  <div className={`bg-gradient-to-br ${channel.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                    <channel.icon className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{channel.title}</h3>
                  <p className="text-gray-500 mb-2">{channel.desc}</p>
                  <span className="inline-block bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full mb-5">{channel.badge}</span>
                  <button className="text-sm font-semibold text-gray-900 hover:text-primary-600 flex items-center transition-colors">
                    {channel.action} <ArrowRightIcon className="h-4 w-4 ml-1" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Form + FAQ */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              {/* Contact Form */}
              <div>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-3">Send us a message</h2>
                  <p className="text-gray-500">Fill out the form and we'll get back to you within 2 hours.</p>
                </div>
                {formSubmitted ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-10 text-center">
                    <CheckCircleIcon className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-emerald-900 mb-2">Message Sent!</h3>
                    <p className="text-emerald-700">We'll get back to you within 2 hours.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
                    )}
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">First name</label>
                        <input type="text" required value={contact.first_name} onChange={(e) => setContact({ ...contact, first_name: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow shadow-sm" placeholder="John" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Last name</label>
                        <input type="text" required value={contact.last_name} onChange={(e) => setContact({ ...contact, last_name: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow shadow-sm" placeholder="Doe" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email address</label>
                      <input type="email" required value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow shadow-sm" placeholder="john@example.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                      <select value={contact.subject} onChange={(e) => setContact({ ...contact, subject: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm text-gray-700">
                        <option>Booking Issue</option>
                        <option>Refund Request</option>
                        <option>Cancellation</option>
                        <option>Account Help</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                      <textarea rows="4" required value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow shadow-sm" placeholder="How can we help?"></textarea>
                    </div>
                    <button type="submit" disabled={sending} className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold py-3.5 rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all shadow-brand flex items-center justify-center disabled:opacity-60">
                      <EnvelopeIcon className="h-5 w-5 mr-2" /> {sending ? 'Sending…' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>

              {/* FAQ */}
              <div>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-3">Frequently Asked Questions</h2>
                  <p className="text-gray-500">Quick answers to common questions.</p>
                </div>
                <div className="space-y-3">
                  {faqs.map((faq, i) => (
                    <div key={i} className="border border-gray-200 rounded-xl overflow-hidden transition-all">
                      <button
                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <span className="font-medium text-gray-900 pr-4 text-sm">{faq.q}</span>
                        <ChevronDownIcon className={`h-5 w-5 text-gray-400 flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                      </button>
                      {openFaq === i && (
                        <div className="px-4 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Banner */}
        <section className="py-16 bg-gradient-to-r from-slate-900 to-indigo-950 text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { icon: HeadphonesIcon, stat: '24/7', label: 'Available' },
                { icon: ShieldCheckIcon, stat: '< 5 min', label: 'Response Time' },
                { icon: SparklesIcon, stat: '98%', label: 'Satisfaction Rate' },
                { icon: DocumentTextIcon, stat: '10K+', label: 'Resolved Daily' },
              ].map((item, i) => (
                <div key={i} className="text-center">
                  <item.icon className="h-8 w-8 text-amber-400 mx-auto mb-3" />
                  <div className="text-2xl font-bold mb-1">{item.stat}</div>
                  <div className="text-sm text-slate-400">{item.label}</div>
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

export default SupportPage;
