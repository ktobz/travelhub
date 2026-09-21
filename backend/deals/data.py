DEALS = [
    {
        'id': 1, 'title': 'Summer Sale: Flights to Europe',
        'description': 'Save up to 40% on selected flights to major European cities',
        'discount': '40% OFF', 'originalPrice': '$1,200', 'discountedPrice': '$720', 'price': 720,
        'category': 'flight', 'icon': 'Plane', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1436491865332-7a61da1391d0?w=600',
        'rating': 4.8, 'bookings': 1234,
        'details': {'flight': {'airline': 'Multiple Airlines', 'from': 'JFK', 'fromCity': 'New York', 'to': 'CDG', 'toCity': 'Paris', 'class': 'economy'}},
    },
    {
        'id': 2, 'title': 'Luxury Hotels Weekend Package',
        'description': '3 nights for the price of 2 at 5-star hotels worldwide',
        'discount': '33% OFF', 'originalPrice': '$900', 'discountedPrice': '$600', 'price': 600,
        'category': 'hotel', 'icon': 'Hotel', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
        'rating': 4.9, 'bookings': 892,
        'details': {'hotel': {'name': 'The Plaza Hotel', 'city': 'New York', 'stars': 5, 'nights': 3}},
    },
    {
        'id': 3, 'title': 'Car Rental Special',
        'description': 'Free GPS and insurance with weekly car rentals',
        'discount': 'FREE EXTRAS', 'originalPrice': '$350', 'discountedPrice': '$350', 'price': 350,
        'category': 'car', 'icon': 'Car', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=600',
        'rating': 4.6, 'bookings': 567,
        'details': {'car': {'company': 'Hertz', 'city': 'New York', 'days': 7, 'carType': 'Sedan'}},
    },
    {
        'id': 4, 'title': 'Early Bird Flight Deals',
        'description': 'Book 60 days in advance and save big on domestic flights',
        'discount': '25% OFF', 'originalPrice': '$500', 'discountedPrice': '$375', 'price': 375,
        'category': 'flight', 'icon': 'Plane', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1516376351233-3f18ec7dc332?w=600',
        'rating': 4.7, 'bookings': 2103,
        'details': {'flight': {'airline': 'Delta', 'from': 'LAX', 'fromCity': 'Los Angeles', 'to': 'JFK', 'toCity': 'New York', 'class': 'economy'}},
    },
    {
        'id': 5, 'title': 'All-Inclusive Resort Package',
        'description': 'Meals, drinks, and activities included at tropical resorts',
        'discount': '30% OFF', 'originalPrice': '$2,000', 'discountedPrice': '$1,400', 'price': 1400,
        'category': 'hotel', 'icon': 'Hotel', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
        'rating': 4.9, 'bookings': 445,
        'details': {'hotel': {'name': 'Burj Al Arab', 'city': 'Dubai', 'stars': 7, 'nights': 4}},
    },
    {
        'id': 6, 'title': 'Last Minute Hotel Deals',
        'description': 'Save up to 50% on same-day hotel bookings',
        'discount': '50% OFF', 'originalPrice': '$200', 'discountedPrice': '$100', 'price': 100,
        'category': 'hotel', 'icon': 'Hotel', 'validUntil': 'Today',
        'image': 'https://images.unsplash.com/photo-1564013799919-ab600027ffc2?w=600',
        'rating': 4.5, 'bookings': 789,
        'details': {'hotel': {'name': 'Marina Bay Sands', 'city': 'Singapore', 'stars': 5, 'nights': 1}},
    },
    {
        'id': 7, 'title': 'Tokyo Express Flight',
        'description': 'Direct flights to Tokyo at unbeatable prices',
        'discount': '35% OFF', 'originalPrice': '$1200', 'discountedPrice': '$780', 'price': 780,
        'category': 'flight', 'icon': 'Plane', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600',
        'rating': 4.8, 'bookings': 1567,
        'details': {'flight': {'airline': 'ANA', 'from': 'SFO', 'fromCity': 'San Francisco', 'to': 'NRT', 'toCity': 'Tokyo', 'class': 'business'}},
    },
    {
        'id': 8, 'title': 'Premium SUV Rental Deal',
        'description': 'Luxury SUVs at economy prices - limited offer',
        'discount': '20% OFF', 'originalPrice': '$500', 'discountedPrice': '$400', 'price': 400,
        'category': 'car', 'icon': 'Car', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1549318420-9ea5b6f23a93?w=600',
        'rating': 4.4, 'bookings': 321,
        'details': {'car': {'company': 'Sixt', 'city': 'London', 'days': 7, 'carType': 'Range Rover Sport'}},
    },
    {
        'id': 9, 'title': 'Parisian Escape — Flight + Hotel',
        'description': 'Round-trip flights and a 4-night boutique stay in the City of Light',
        'discount': '30% OFF', 'originalPrice': '$1,800', 'discountedPrice': '$1,260', 'price': 1260,
        'category': 'flight', 'icon': 'Plane', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600',
        'rating': 4.8, 'bookings': 954,
        'details': {'flight': {'airline': 'Air France', 'from': 'JFK', 'fromCity': 'New York', 'to': 'CDG', 'toCity': 'Paris', 'class': 'business'}},
    },
    {
        'id': 10, 'title': 'Maldives Overwater Villa',
        'description': '5 nights in a private overwater villa with breakfast and transfers',
        'discount': '35% OFF', 'originalPrice': '$6,000', 'discountedPrice': '$3,900', 'price': 3900,
        'category': 'hotel', 'icon': 'Hotel', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600',
        'rating': 4.9, 'bookings': 512,
        'details': {'hotel': {'name': 'One&Only Reethi Rah', 'city': 'Malé', 'stars': 5, 'nights': 5}},
    },
    {
        'id': 11, 'title': 'Supercar Weekend Special',
        'description': 'Drive a Lamborghini or Ferrari for a weekend at a fraction of the cost',
        'discount': '25% OFF', 'originalPrice': '$2,400', 'discountedPrice': '$1,800', 'price': 1800,
        'category': 'car', 'icon': 'Car', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600',
        'rating': 4.7, 'bookings': 208,
        'details': {'car': {'company': 'Prestige Rentals', 'city': 'Dubai', 'days': 2, 'carType': 'Lamborghini Huracán'}},
    },
    {
        'id': 12, 'title': 'Tokyo Business Class Direct',
        'description': 'Non-stop business class to Tokyo with lounge access included',
        'discount': '28% OFF', 'originalPrice': '$3,200', 'discountedPrice': '$2,304', 'price': 2304,
        'category': 'flight', 'icon': 'Plane', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600',
        'rating': 4.8, 'bookings': 731,
        'details': {'flight': {'airline': 'ANA', 'from': 'LAX', 'fromCity': 'Los Angeles', 'to': 'HND', 'toCity': 'Tokyo', 'class': 'business'}},
    },
    {
        'id': 13, 'title': 'Santorini Cliffside Suite',
        'description': '3 nights in a caldera-view suite with private terrace and breakfast',
        'discount': '22% OFF', 'originalPrice': '$2,100', 'discountedPrice': '$1,638', 'price': 1638,
        'category': 'hotel', 'icon': 'Hotel', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600',
        'rating': 4.8, 'bookings': 645,
        'details': {'hotel': {'name': 'Grace Hotel Santorini', 'city': 'Santorini', 'stars': 5, 'nights': 3}},
    },
    {
        'id': 14, 'title': 'Electric Vehicle City Deal',
        'description': 'Go green with a Tesla rental and complimentary charging credits',
        'discount': '15% OFF', 'originalPrice': '$420', 'discountedPrice': '$357', 'price': 357,
        'category': 'car', 'icon': 'Car', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600',
        'rating': 4.6, 'bookings': 289,
        'details': {'car': {'company': 'Hertz', 'city': 'San Francisco', 'days': 3, 'carType': 'Tesla Model 3'}},
    },
    {
        'id': 15, 'title': 'Swiss Alps Rail & Stay',
        'description': 'Scenic train pass plus 4 nights in a luxury alpine chalet',
        'discount': '20% OFF', 'originalPrice': '$2,600', 'discountedPrice': '$2,080', 'price': 2080,
        'category': 'hotel', 'icon': 'Hotel', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600',
        'rating': 4.9, 'bookings': 418,
        'details': {'hotel': {'name': 'The Chedi Andermatt', 'city': 'Zermatt', 'stars': 5, 'nights': 4}},
    },
    {
        'id': 16, 'title': 'New York First-Class Weekend',
        'description': 'First-class return flights to the Big Apple with hotel credit',
        'discount': '18% OFF', 'originalPrice': '$1,950', 'discountedPrice': '$1,599', 'price': 1599,
        'category': 'flight', 'icon': 'Plane', 'validUntil': '2026-12-31',
        'image': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600',
        'rating': 4.7, 'bookings': 587,
        'details': {'flight': {'airline': 'Delta One', 'from': 'SFO', 'fromCity': 'San Francisco', 'to': 'JFK', 'toCity': 'New York', 'class': 'first'}},
    },
]


def get_deals(category):
    if category and category != 'all':
        return [d for d in DEALS if d['category'] == category or d['icon'] == category]
    return DEALS


def get_deal(deal_id):
    try:
        deal_id = int(deal_id)
    except (TypeError, ValueError):
        return None
    for d in DEALS:
        if d['id'] == deal_id:
            return d
    return None
