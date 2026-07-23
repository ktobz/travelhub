const deals = [
  {
    id: 1, title: 'Summer Sale: Flights to Europe', description: 'Save up to 40% on selected flights to major European cities',
    discount: '40% OFF', originalPrice: '$1,200', discountedPrice: '$720', price: 720,
    category: 'flight', icon: 'Plane', validUntil: '2026-12-31',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61da1391d0?w=600',
    rating: 4.8, bookings: 1234,
    details: { flight: { airline: 'Multiple Airlines', from: 'JFK', fromCity: 'New York', to: 'CDG', toCity: 'Paris', class: 'economy' } }
  },
  {
    id: 2, title: 'Luxury Hotels Weekend Package', description: '3 nights for the price of 2 at 5-star hotels worldwide',
    discount: '33% OFF', originalPrice: '$900', discountedPrice: '$600', price: 600,
    category: 'hotel', icon: 'Hotel', validUntil: '2026-12-31',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
    rating: 4.9, bookings: 892,
    details: { hotel: { name: 'The Plaza Hotel', city: 'New York', stars: 5, nights: 3 } }
  },
  {
    id: 3, title: 'Car Rental Special', description: 'Free GPS and insurance with weekly car rentals',
    discount: 'FREE EXTRAS', originalPrice: '$350', discountedPrice: '$350', price: 350,
    category: 'car', icon: 'Car', validUntil: '2026-12-31',
    image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600',
    rating: 4.6, bookings: 567,
    details: { car: { company: 'Hertz', city: 'New York', days: 7, carType: 'Sedan' } }
  },
  {
    id: 4, title: 'Early Bird Flight Deals', description: 'Book 60 days in advance and save big on domestic flights',
    discount: '25% OFF', originalPrice: '$500', discountedPrice: '$375', price: 375,
    category: 'flight', icon: 'Plane', validUntil: '2026-12-31',
    image: 'https://images.unsplash.com/photo-1516376351233-3f18ec7dc332?w=600',
    rating: 4.7, bookings: 2103,
    details: { flight: { airline: 'Delta', from: 'LAX', fromCity: 'Los Angeles', to: 'JFK', toCity: 'New York', class: 'economy' } }
  },
  {
    id: 5, title: 'All-Inclusive Resort Package', description: 'Meals, drinks, and activities included at tropical resorts',
    discount: '30% OFF', originalPrice: '$2,000', discountedPrice: '$1,400', price: 1400,
    category: 'hotel', icon: 'Hotel', validUntil: '2026-12-31',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
    rating: 4.9, bookings: 445,
    details: { hotel: { name: 'Burj Al Arab', city: 'Dubai', stars: 7, nights: 4 } }
  },
  {
    id: 6, title: 'Last Minute Hotel Deals', description: 'Save up to 50% on same-day hotel bookings',
    discount: '50% OFF', originalPrice: '$200', discountedPrice: '$100', price: 100,
    category: 'hotel', icon: 'Hotel', validUntil: 'Today',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc2?w=600',
    rating: 4.5, bookings: 789,
    details: { hotel: { name: 'Marina Bay Sands', city: 'Singapore', stars: 5, nights: 1 } }
  },
  {
    id: 7, title: 'Tokyo Express Flight', description: 'Direct flights to Tokyo at unbeatable prices',
    discount: '35% OFF', originalPrice: '$1200', discountedPrice: '$780', price: 780,
    category: 'flight', icon: 'Plane', validUntil: '2026-12-31',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600',
    rating: 4.8, bookings: 1567,
    details: { flight: { airline: 'ANA', from: 'SFO', fromCity: 'San Francisco', to: 'NRT', toCity: 'Tokyo', class: 'business' } }
  },
  {
    id: 8, title: 'Premium SUV Rental Deal', description: 'Luxury SUVs at economy prices - limited offer',
    discount: '20% OFF', originalPrice: '$500', discountedPrice: '$400', price: 400,
    category: 'car', icon: 'Car', validUntil: '2026-12-31',
    image: 'https://images.unsplash.com/photo-1549318420-9ea5b6f23a93?w=600',
    rating: 4.4, bookings: 321,
    details: { car: { company: 'Sixt', city: 'London', days: 7, carType: 'Range Rover Sport' } }
  },
];

function getDeals(category) {
  if (category && category !== 'all') {
    return deals.filter(d => d.category === category || d.icon === category);
  }
  return deals;
}

function getDeal(id) {
  return deals.find(d => d.id === Number(id)) || null;
}

module.exports = { deals, getDeals, getDeal };
