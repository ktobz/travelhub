import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ClockIcon, FireIcon, TagIcon, StarIcon } from '@heroicons/react/24/outline';
import { SparklesIcon, PlaneIcon, HotelIcon, CarIcon } from 'lucide-react';

const DealsPage = () => {
  const deals = [
    {
      id: 1,
      title: 'Summer Sale: Flights to Europe',
      description: 'Save up to 40% on selected flights to major European cities',
      discount: '40% OFF',
      originalPrice: '$1,200',
      discountedPrice: '$720',
      category: 'Flights',
      icon: PlaneIcon,
      validUntil: '2024-08-31',
      image: 'https://images.unsplash.com/photo-1436491865332-7a61da1391d0?w=600',
      rating: 4.8,
      bookings: 1234,
    },
    {
      id: 2,
      title: 'Luxury Hotels Weekend Package',
      description: '3 nights for the price of 2 at 5-star hotels worldwide',
      discount: '33% OFF',
      originalPrice: '$900',
      discountedPrice: '$600',
      category: 'Hotels',
      icon: HotelIcon,
      validUntil: '2024-07-15',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
      rating: 4.9,
      bookings: 892,
    },
    {
      id: 3,
      title: 'Car Rental Special',
      description: 'Free GPS and insurance with weekly car rentals',
      discount: 'FREE EXTRAS',
      originalPrice: '$350',
      discountedPrice: '$350',
      category: 'Car Rentals',
      icon: CarIcon,
      validUntil: '2024-09-30',
      image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600',
      rating: 4.6,
      bookings: 567,
    },
    {
      id: 4,
      title: 'Early Bird Flight Deals',
      description: 'Book 60 days in advance and save big on domestic flights',
      discount: '25% OFF',
      originalPrice: '$500',
      discountedPrice: '$375',
      category: 'Flights',
      icon: PlaneIcon,
      validUntil: '2024-06-30',
      image: 'https://images.unsplash.com/photo-1516376351233-3f18ec7dc332?w=600',
      rating: 4.7,
      bookings: 2103,
    },
    {
      id: 5,
      title: 'All-Inclusive Resort Package',
      description: 'Meals, drinks, and activities included at tropical resorts',
      discount: '30% OFF',
      originalPrice: '$2,000',
      discountedPrice: '$1,400',
      category: 'Hotels',
      icon: HotelIcon,
      validUntil: '2024-08-15',
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
      rating: 4.9,
      bookings: 445,
    },
    {
      id: 6,
      title: 'Last Minute Hotel Deals',
      description: 'Save up to 50% on same-day hotel bookings',
      discount: '50% OFF',
      originalPrice: '$200',
      discountedPrice: '$100',
      category: 'Hotels',
      icon: HotelIcon,
      validUntil: 'Today',
      image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc2?w=600',
      rating: 4.5,
      bookings: 789,
    },
  ];

  const categories = ['All', 'Flights', 'Hotels', 'Car Rentals'];

  return (
    <>
      <Head>
        <title>Travel Deals - Exclusive Offers & Discounts</title>
        <meta name="description" content="Find the best travel deals and exclusive discounts on flights, hotels, and car rentals" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero Section */}
        <section className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="flex justify-center mb-4">
              <FireIcon className="h-12 w-12" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Hot Deals & Exclusive Offers
            </h1>
            <p className="text-xl text-red-100 max-w-2xl mx-auto">
              Save big on your next adventure with our limited-time deals and special promotions
            </p>
          </div>
        </section>

        {/* Filter Categories */}
        <section className="py-8 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((category) => (
                <button
                  key={category}
                  className="px-6 py-2 rounded-full border-2 border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white transition-colors font-medium"
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Deals Grid */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {deals.map((deal) => (
                <div key={deal.id} className="card-luxury group">
                  {/* Deal Badge */}
                  <div className="absolute top-4 left-4 z-10">
                    <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center">
                      <TagIcon className="h-4 w-4 mr-1" />
                      {deal.discount}
                    </div>
                  </div>

                  {/* Timer Badge */}
                  <div className="absolute top-4 right-4 z-10">
                    <div className="bg-black/70 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
                      <ClockIcon className="h-4 w-4 mr-1" />
                      {deal.validUntil}
                    </div>
                  </div>

                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={deal.image}
                      alt={deal.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                    {/* Icon Overlay */}
                    <div className="absolute bottom-4 left-4">
                      <div className="bg-white/90 backdrop-blur-sm p-2 rounded-lg">
                        <deal.icon className="h-6 w-6 text-primary-600" />
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">
                        {deal.category}
                      </span>
                      <div className="flex items-center">
                        <StarIcon className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">{deal.rating}</span>
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">{deal.title}</h3>
                    <p className="text-gray-600 text-sm mb-4">{deal.description}</p>

                    {/* Price */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400 line-through text-sm">{deal.originalPrice}</span>
                          <span className="text-2xl font-bold text-primary-600">{deal.discountedPrice}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{deal.bookings} people booked</p>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <button className="w-full btn-primary flex items-center justify-center">
                      <SparklesIcon className="h-4 w-4 mr-2" />
                      Book This Deal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-16 bg-gradient-to-r from-primary-600 to-luxury-600 text-white">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Never Miss a Deal
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Subscribe to our newsletter and get exclusive deals delivered to your inbox
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
              />
              <button className="btn-luxury">Subscribe</button>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default DealsPage;
