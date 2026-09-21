"""Seed the catalog with curated, real-world travel inventory.

Idempotent: re-running updates existing rows rather than duplicating them.
Usage: ``python manage.py seed_catalog``

Flights and hotels are seeded as a *fallback* dataset; when a live provider is
configured (Phase 2) it takes precedence and these rows back the degraded mode.
"""

from datetime import time, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from catalog.models import (
    Airline,
    BusRoute,
    CarModel,
    CarRental,
    Deal,
    Destination,
    FlightRoute,
    Hotel,
    HotelRoom,
    TrainRoute,
)
from locations.data import LOCATIONS

AIRLINES = [
    ('Emirates', 'EK', 'United Arab Emirates'),
    ('British Airways', 'BA', 'United Kingdom'),
    ('Singapore Airlines', 'SQ', 'Singapore'),
    ('Qatar Airways', 'QR', 'Qatar'),
    ('Delta Air Lines', 'DL', 'United States'),
    ('United Airlines', 'UA', 'United States'),
    ('American Airlines', 'AA', 'United States'),
    ('Lufthansa', 'LH', 'Germany'),
    ('Air France', 'AF', 'France'),
    ('All Nippon Airways', 'NH', 'Japan'),
    ('Cathay Pacific', 'CX', 'Hong Kong'),
    ('KLM Royal Dutch Airlines', 'KL', 'Netherlands'),
    ('Turkish Airlines', 'TK', 'Türkiye'),
    ('Qantas', 'QF', 'Australia'),
    ('Air Canada', 'AC', 'Canada'),
]

# (airline_iata, origin, destination, flight_number, price, duration_min, stops, cabin, departure)
FLIGHT_ROUTES = [
    ('EK', 'JFK', 'DXB', 'EK202', 640, 755, 0, 'economy', time(22, 30)),
    ('EK', 'LHR', 'DXB', 'EK2', 520, 415, 0, 'economy', time(14, 10)),
    ('EK', 'DXB', 'SIN', 'EK404', 470, 445, 0, 'economy', time(3, 5)),
    ('BA', 'JFK', 'LHR', 'BA178', 445, 420, 0, 'economy', time(8, 0)),
    ('BA', 'LAX', 'LHR', 'BA282', 515, 630, 0, 'economy', time(15, 40)),
    ('BA', 'LHR', 'BCN', 'BA478', 120, 130, 0, 'economy', time(7, 15)),
    ('SQ', 'SFO', 'SIN', 'SQ31', 690, 1010, 0, 'economy', time(23, 20)),
    ('SQ', 'SIN', 'SYD', 'SQ221', 480, 480, 0, 'economy', time(20, 15)),
    ('QR', 'ORD', 'DOH', 'QR726', 560, 815, 0, 'economy', time(19, 35)),
    ('QR', 'DOH', 'BKK', 'QR836', 430, 380, 0, 'economy', time(2, 20)),
    ('DL', 'JFK', 'LAX', 'DL409', 220, 375, 0, 'economy', time(6, 45)),
    ('DL', 'ATL', 'JFK', 'DL2100', 150, 150, 0, 'economy', time(9, 10)),
    ('UA', 'SFO', 'ORD', 'UA512', 190, 265, 0, 'economy', time(10, 5)),
    ('UA', 'ORD', 'NRT', 'UA881', 640, 800, 0, 'economy', time(12, 30)),
    ('AA', 'MIA', 'JFK', 'AA245', 170, 185, 0, 'economy', time(8, 20)),
    ('AA', 'DFW', 'LHR', 'AA50', 560, 570, 0, 'economy', time(17, 0)),
    ('LH', 'JFK', 'BER', 'LH401', 480, 495, 0, 'economy', time(16, 15)),
    ('LH', 'MUC', 'DXB', 'LH638', 420, 360, 0, 'economy', time(21, 40)),
    ('AF', 'JFK', 'CDG', 'AF7', 455, 435, 0, 'economy', time(18, 50)),
    ('AF', 'CDG', 'BCN', 'AF1048', 110, 120, 0, 'economy', time(7, 30)),
    ('NH', 'LAX', 'NRT', 'NH175', 610, 705, 0, 'economy', time(11, 25)),
    ('NH', 'NRT', 'ICN', 'NH862', 240, 155, 0, 'economy', time(9, 0)),
    ('CX', 'HKG', 'SIN', 'CX711', 260, 240, 0, 'economy', time(8, 35)),
    ('CX', 'SFO', 'HKG', 'CX879', 590, 850, 0, 'economy', time(13, 10)),
    ('KL', 'AMS', 'JFK', 'KL641', 470, 485, 0, 'economy', time(13, 55)),
    ('KL', 'AMS', 'LHR', 'KL1007', 130, 90, 0, 'economy', time(6, 50)),
    ('TK', 'JFK', 'IST', 'TK12', 520, 615, 0, 'economy', time(20, 40)),
    ('QF', 'SYD', 'SIN', 'QF1', 520, 470, 0, 'economy', time(16, 5)),
    ('AC', 'YYZ', 'LHR', 'AC856', 470, 435, 0, 'economy', time(18, 20)),
    ('EK', 'JFK', 'LHR', 'EK1', 380, 435, 0, 'business', time(21, 0)),
    ('BA', 'JFK', 'LHR', 'BA112', 1250, 420, 0, 'business', time(18, 30)),
    ('SQ', 'SIN', 'LHR', 'SQ318', 1420, 850, 0, 'business', time(1, 20)),
]

# city code -> [(hotel name, stars, price/night USD)]
HOTELS = {
    'JFK': [('The Plaza Hotel', 5, 780), ('The Ritz-Carlton New York', 5, 920), ('Mandarin Oriental New York', 5, 860)],
    'LHR': [('The Savoy', 5, 720), ("Claridge's", 5, 810), ('The Ritz London', 5, 890)],
    'CDG': [('Hôtel de Crillon', 5, 940), ('Le Meurice', 5, 880), ('The Ritz Paris', 5, 1050)],
    'DXB': [('Burj Al Arab Jumeirah', 5, 1500), ('Atlantis The Palm', 5, 620), ('Armani Hotel Dubai', 5, 700)],
    'NRT': [('The Peninsula Tokyo', 5, 760), ('Aman Tokyo', 5, 1100), ('Park Hyatt Tokyo', 5, 690)],
    'SIN': [('Marina Bay Sands', 5, 620), ('Raffles Singapore', 5, 780), ('Capella Singapore', 5, 850)],
    'LAX': [('The Beverly Hills Hotel', 5, 820), ('Hotel Bel-Air', 5, 950), ('Shutters on the Beach', 5, 700)],
    'SFO': [('The Ritz-Carlton San Francisco', 5, 690), ('Fairmont San Francisco', 4, 480), ('Four Seasons San Francisco', 5, 720)],
    'MIA': [('The Setai Miami Beach', 5, 760), ('Faena Hotel Miami Beach', 5, 690), ('Four Seasons Surf Club', 5, 880)],
    'BCN': [('Hotel Arts Barcelona', 5, 540), ('W Barcelona', 5, 480), ('Majestic Hotel & Spa', 5, 520)],
}

HOTEL_AMENITIES = [
    ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Concierge'],
    ['WiFi', 'Spa', 'Fine Dining', 'Concierge', 'Bar'],
    ['WiFi', 'Pool', 'Beach Access', 'Spa', 'Restaurant'],
]
HOTEL_IMAGES = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
]

# (operator, origin, destination, service, price, duration_min, departure)
TRAIN_ROUTES = [
    ('Eurostar', 'LHR', 'CDG', 'ES9004', 95, 135, time(7, 1)),
    ('Eurostar', 'LHR', 'BRU', 'ES9124', 110, 118, time(8, 4)),
    ('TGV', 'CDG', 'BCN', 'TGV9701', 130, 390, time(7, 14)),
    ('TGV', 'CDG', 'MRS', 'TGV6101', 85, 210, time(6, 37)),
    ('Thalys', 'CDG', 'AMS', 'TH9321', 120, 205, time(6, 20)),
    ('Thalys', 'CDG', 'BRU', 'TH9315', 70, 85, time(7, 55)),
    ('ICE', 'BER', 'MUC', 'ICE1001', 90, 240, time(6, 30)),
    ('ICE', 'AMS', 'BER', 'ICE145', 110, 380, time(7, 12)),
    ('Shinkansen', 'NRT', 'KIX', 'NOZOMI21', 130, 150, time(6, 0)),
    ('Shinkansen', 'NRT', 'UKB', 'NOZOMI1', 125, 165, time(6, 15)),
    ('Renfe AVE', 'BCN', 'MAD', 'AVE3091', 105, 165, time(6, 40)),
    ('Trenitalia', 'FCO', 'MXP', 'FR9501', 80, 200, time(7, 5)),
    ('Amtrak', 'JFK', 'BOS', 'Acela2150', 120, 215, time(6, 0)),
    ('Amtrak', 'JFK', 'PHL', 'Acela2109', 95, 90, time(6, 25)),
    ('Amtrak', 'JFK', 'IAD', 'Acela2101', 145, 175, time(6, 5)),
]

BUS_ROUTES = [
    ('FlixBus', 'BER', 'MUC', 'FLX101', 35, 450, time(7, 0)),
    ('FlixBus', 'AMS', 'BRU', 'FLX204', 20, 180, time(8, 30)),
    ('FlixBus', 'BCN', 'MAD', 'FLX310', 32, 460, time(6, 45)),
    ('Greyhound', 'LAX', 'SFO', 'GH5501', 45, 420, time(6, 15)),
    ('Greyhound', 'LAX', 'LAS', 'GH2201', 38, 300, time(7, 30)),
    ('Megabus', 'JFK', 'BOS', 'MB1201', 25, 260, time(7, 0)),
    ('Megabus', 'JFK', 'PHL', 'MB1105', 22, 140, time(8, 15)),
    ('RedCoach', 'MIA', 'MCO', 'RC8801', 30, 240, time(9, 0)),
    ('BoltBus', 'JFK', 'IAD', 'BB3301', 28, 280, time(6, 50)),
]

CAR_MODELS = [
    ('Toyota', 'Corolla', 'economy', 5, 'automatic', 'petrol'),
    ('Honda', 'Civic', 'economy', 5, 'automatic', 'petrol'),
    ('Volkswagen', 'Golf', 'compact', 5, 'manual', 'diesel'),
    ('Nissan', 'Qashqai', 'compact', 5, 'automatic', 'petrol'),
    ('BMW', '5 Series', 'sedan', 5, 'automatic', 'diesel'),
    ('Audi', 'A4', 'sedan', 5, 'automatic', 'petrol'),
    ('Range Rover', 'Sport', 'suv', 5, 'automatic', 'diesel'),
    ('Toyota', 'RAV4', 'suv', 5, 'automatic', 'hybrid'),
    ('BMW', 'X5', 'suv', 5, 'automatic', 'diesel'),
    ('Mercedes-Benz', 'S-Class', 'luxury', 5, 'automatic', 'hybrid'),
    ('Porsche', '911 Cabriolet', 'convertible', 2, 'automatic', 'petrol'),
    ('Ford', 'Mustang', 'convertible', 4, 'automatic', 'petrol'),
    ('Mercedes-Benz', 'V-Class', 'minivan', 7, 'automatic', 'diesel'),
    ('Tesla', 'Model 3', 'electric', 5, 'automatic', 'electric'),
    ('Porsche', 'Taycan', 'electric', 4, 'automatic', 'electric'),
]
CAR_COMPANIES = ['Hertz', 'Avis', 'Enterprise', 'Sixt', 'Budget', 'Europcar']
CAR_IMAGES = [
    'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800',
    'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800',
    'https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=800',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800',
]

DEALS = [
    ('Summer Sale: Flights to Europe', 'flight', 40, 1200, 720, 'Paris', 'Save up to 40% on selected flights to major European cities.'),
    ('Luxury Hotels Weekend Package', 'hotel', 33, 900, 600, 'New York', '3 nights for the price of 2 at 5-star hotels worldwide.'),
    ('Car Rental Special', 'car', 15, 350, 297, 'London', 'Free GPS and insurance with weekly car rentals.'),
    ('Early Bird Flight Deals', 'flight', 25, 500, 375, 'Los Angeles', 'Book 60 days in advance and save big on domestic flights.'),
    ('All-Inclusive Resort Package', 'package', 30, 2000, 1400, 'Dubai', 'Meals, drinks, and activities included at tropical resorts.'),
    ('Last Minute Hotel Deals', 'hotel', 50, 200, 100, 'Singapore', 'Save up to 50% on same-day hotel bookings.'),
    ('Tokyo Express Flight', 'flight', 35, 1200, 780, 'Tokyo', 'Direct flights to Tokyo at unbeatable prices.'),
    ('Premium SUV Rental Deal', 'car', 20, 500, 400, 'Barcelona', 'Luxury SUVs at economy prices - limited offer.'),
    ('Parisian Escape — Flight + Hotel', 'package', 30, 1800, 1260, 'Paris', 'Round-trip flights and a 4-night boutique stay in the City of Light.'),
    ('Maldives Overwater Villa', 'hotel', 35, 6000, 3900, 'Dubai', '5 nights in a private overwater villa with breakfast and transfers.'),
    ('Supercar Weekend Special', 'car', 25, 2400, 1800, 'Dubai', 'Drive a Lamborghini or Ferrari for a weekend at a fraction of the cost.'),
    ('Tokyo Business Class Direct', 'flight', 28, 3200, 2304, 'Tokyo', 'Non-stop business class to Tokyo with lounge access included.'),
    ('Santorini Cliffside Suite', 'hotel', 22, 2100, 1638, 'Rome', '3 nights in a caldera-view suite with private terrace and breakfast.'),
    ('Electric Vehicle City Deal', 'car', 15, 420, 357, 'San Francisco', 'Go green with a Tesla rental and complimentary charging credits.'),
    ('New York First-Class Weekend', 'flight', 18, 1950, 1599, 'New York', 'First-class return flights to the Big Apple with hotel credit.'),
    ('Swiss Alps Rail & Stay', 'package', 20, 2600, 2080, 'Munich', 'Scenic train pass plus 4 nights in a luxury alpine chalet.'),
]


# IATA -> (ICAO, latitude, longitude) for live-data lookups (OpenSky etc.)
AIRPORT_META = {
    'JFK': ('KJFK', 40.6413, -73.7781), 'LAX': ('KLAX', 33.9416, -118.4085),
    'ORD': ('KORD', 41.9742, -87.9073), 'SFO': ('KSFO', 37.6213, -122.3790),
    'MIA': ('KMIA', 25.7959, -80.2870), 'BOS': ('KBOS', 42.3656, -71.0096),
    'SEA': ('KSEA', 47.4502, -122.3088), 'IAD': ('KIAD', 38.9531, -77.4565),
    'LAS': ('KLAS', 36.0840, -115.1537), 'MCO': ('KMCO', 28.4312, -81.3081),
    'LHR': ('EGLL', 51.4700, -0.4543), 'CDG': ('LFPG', 49.0097, 2.5479),
    'BER': ('EDDB', 52.3667, 13.5033), 'AMS': ('EHAM', 52.3105, 4.7683),
    'BCN': ('LEBL', 41.2974, 2.0833), 'FCO': ('LIRF', 41.8003, 12.2389),
    'MAD': ('LEMD', 40.4936, -3.5668), 'BRU': ('EBBR', 50.9014, 4.4844),
    'MXP': ('LIMC', 45.6306, 8.7281), 'MUC': ('EDDM', 48.3538, 11.7861),
    'NRT': ('RJAA', 35.7720, 140.3929), 'SIN': ('WSSS', 1.3644, 103.9915),
    'DXB': ('OMDB', 25.2532, 55.3657), 'BOM': ('VABB', 19.0896, 72.8656),
    'ICN': ('RKSI', 37.4602, 126.4407), 'BKK': ('VTBS', 13.6900, 100.7501),
    'PVG': ('ZSPD', 31.1443, 121.8083), 'HKG': ('VHHH', 22.3080, 113.9185),
    'SYD': ('YSSY', -33.9399, 151.1753), 'YYZ': ('CYYZ', 43.6777, -79.6248),
    'DOH': ('OTHH', 25.2731, 51.6081), 'DTW': ('KDTW', 42.2162, -83.3554),
    'PHL': ('KPHL', 39.8744, -75.2424), 'PDX': ('KPDX', 45.5898, -122.5951),
    'UKB': ('RJBE', 34.6328, 135.2239), 'KIX': ('RJBB', 34.4273, 135.2440),
    'MRS': ('LFML', 43.4393, 5.2214),
}


class Command(BaseCommand):
    help = 'Seed the catalog with curated travel inventory (idempotent).'

    @transaction.atomic
    def handle(self, *args, **options):
        dests = self._seed_destinations()
        airlines = self._seed_airlines()
        flights = self._seed_flights(dests, airlines)
        hotels = self._seed_hotels(dests)
        trains = self._seed_trains(dests)
        buses = self._seed_buses(dests)
        cars = self._seed_cars(dests)
        deals = self._seed_deals(dests)
        self.stdout.write(self.style.SUCCESS(
            f'Catalog seeded: {len(dests)} destinations, {len(airlines)} airlines, '
            f'{flights} flights, {hotels} hotels, {trains} trains, {buses} buses, '
            f'{cars} car rentals, {deals} deals.'
        ))

    def _seed_destinations(self):
        by_city = {}
        for loc in LOCATIONS:
            image = f"https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800" if loc['city'] == 'Paris' else ''
            icao, lat, lng = AIRPORT_META.get(loc['code'], ('', None, None))
            dest, _ = Destination.objects.update_or_create(
                code=loc['code'],
                defaults={
                    'city': loc['city'],
                    'country': loc['country'],
                    'icao_code': icao,
                    'region': loc['region'],
                    'latitude': lat,
                    'longitude': lng,
                    'featured': loc['city'] in {'Paris', 'Tokyo', 'Dubai', 'London', 'New York', 'Singapore'},
                    'image': image,
                    'description': f"Discover {loc['city']}, {loc['country']} — flights, hotels and experiences.",
                },
            )
            by_city[loc['code']] = dest
        return by_city

    def _seed_airlines(self):
        out = {}
        for name, code, country in AIRLINES:
            airline, _ = Airline.objects.update_or_create(
                iata_code=code, defaults={'name': name, 'country': country}
            )
            out[code] = airline
        return out

    def _seed_flights(self, dests, airlines):
        count = 0
        for iata, o, d, num, price, dur, stops, cabin, dep in FLIGHT_ROUTES:
            origin, destination = dests.get(o), dests.get(d)
            airline = airlines.get(iata)
            if not (origin and destination and airline):
                continue
            FlightRoute.objects.update_or_create(
                airline=airline, flight_number=num,
                defaults={
                    'origin': origin, 'destination': destination,
                    'base_price': Decimal(price), 'duration_minutes': dur, 'stops': stops,
                    'cabin_class': cabin, 'departure_time': dep,
                    'seats_available': 9, 'active': True,
                },
            )
            count += 1
        return count

    def _seed_hotels(self, dests):
        count = 0
        for code, entries in HOTELS.items():
            dest = dests.get(code)
            if not dest:
                continue
            for idx, (name, stars, price) in enumerate(entries):
                hotel, _ = Hotel.objects.update_or_create(
                    destination=dest, name=name,
                    defaults={
                        'stars': stars,
                        'rating': Decimal('4.7'),
                        'reviews_count': 800 + idx * 137,
                        'price_per_night': Decimal(price),
                        'amenities': HOTEL_AMENITIES[idx % len(HOTEL_AMENITIES)],
                        'image': HOTEL_IMAGES[idx % len(HOTEL_IMAGES)],
                        'description': f'{name} — an exceptional stay in {dest.city}.',
                    },
                )
                HotelRoom.objects.update_or_create(
                    hotel=hotel, name='Deluxe King',
                    defaults={'capacity': 2, 'beds': 1, 'price_per_night': Decimal(price), 'available': 6},
                )
                count += 1
        return count

    def _seed_trains(self, dests):
        count = 0
        for operator, o, d, service, price, dur, dep in TRAIN_ROUTES:
            origin, destination = dests.get(o), dests.get(d)
            if not (origin and destination):
                continue
            TrainRoute.objects.update_or_create(
                operator=operator, origin=origin, destination=destination, service_number=service,
                defaults={
                    'base_price': Decimal(price), 'duration_minutes': dur, 'departure_time': dep,
                    'amenities': ['WiFi', 'Power Outlets', 'Dining Car'],
                },
            )
            count += 1
        return count

    def _seed_buses(self, dests):
        count = 0
        for operator, o, d, service, price, dur, dep in BUS_ROUTES:
            origin, destination = dests.get(o), dests.get(d)
            if not (origin and destination):
                continue
            BusRoute.objects.update_or_create(
                operator=operator, origin=origin, destination=destination, service_number=service,
                defaults={
                    'base_price': Decimal(price), 'duration_minutes': dur, 'departure_time': dep,
                    'amenities': ['WiFi', 'Power Outlets', 'Restroom'],
                },
            )
            count += 1
        return count

    def _seed_cars(self, dests):
        models = {}
        for make, model, category, seats, transmission, fuel in CAR_MODELS:
            obj, _ = CarModel.objects.update_or_create(
                make=make, model=model,
                defaults={
                    'category': category, 'seats': seats,
                    'transmission': transmission, 'fuel': fuel,
                    'image': CAR_IMAGES[len(models) % len(CAR_IMAGES)],
                },
            )
            models[f'{make} {model}'] = obj

        target_codes = ['JFK', 'LHR', 'CDG', 'DXB', 'LAX', 'BCN', 'MIA', 'SFO']
        model_items = list(models.items())
        count = 0
        for code in target_codes:
            dest = dests.get(code)
            if not dest:
                continue
            for idx, company in enumerate(CAR_COMPANIES):
                for j in range(2):
                    name, car = model_items[(idx * 2 + j) % len(model_items)]
                    price = Decimal(45 + ((idx * 7 + j * 13) % 160))
                    CarRental.objects.update_or_create(
                        company=company, car_model=car, destination=dest,
                        defaults={
                            'price_per_day': price,
                            'features': ['Unlimited Mileage', 'GPS', 'Insurance', '24/7 Roadside Assistance'],
                            'rating': Decimal('4.6'), 'reviews_count': 200 + idx * j,
                            'available': 5,
                        },
                    )
                    count += 1
        return count

    def _seed_deals(self, dests):
        today = timezone.now().date()
        city_to_dest = {d.city: d for d in dests.values()}
        count = 0
        for title, category, discount, original, discounted, city, description in DEALS:
            Deal.objects.update_or_create(
                slug=slugify(title)[:200],
                defaults={
                    'title': title, 'category': category,
                    'description': description,
                    'destination': city_to_dest.get(city),
                    'discount_percent': discount,
                    'original_price': Decimal(original), 'discounted_price': Decimal(discounted),
                    'image': HOTEL_IMAGES[count % len(HOTEL_IMAGES)],
                    'valid_until': today + timedelta(days=180),
                    'rating': Decimal('4.7'),
                    'bookings_count': 400 + count * 53,
                    'featured': count < 3,
                    'active': True,
                },
            )
            count += 1
        return count
