"""Presenters: map catalog models to the JSON contract the frontend consumes."""

from datetime import datetime, timedelta, timezone as dt_timezone
from decimal import Decimal

from django.db.models import Min, Q

from catalog.models import Destination, FlightRoute

MULTIPLIER = Decimal('1.35')


def today_iso():
    return datetime.now(dt_timezone.utc).strftime('%Y-%m-%d')


def money(value):
    try:
        return '${:,.0f}'.format(float(value))
    except (TypeError, ValueError):
        return '$0'


def fmt_duration(minutes):
    h, m = divmod(int(minutes or 0), 60)
    return f'{h}h {m}m'


def add_minutes(departure, minutes):
    base = timedelta(hours=departure.hour, minutes=departure.minute)
    total = (base + timedelta(minutes=int(minutes or 0))) % timedelta(hours=24)
    seconds = int(total.total_seconds())
    return f'{seconds // 3600:02d}:{(seconds % 3600) // 60:02d}'


def stops_label(stops):
    if not stops:
        return 'Non-stop'
    return f'{stops} stop' + ('s' if stops > 1 else '')


def arrival_day_offset(departure_time, minutes, arrival_time=None):
    """Calendar days crossed between departure and arrival (0, 1, ...)."""
    if departure_time is None:
        return 0
    if arrival_time is not None:
        dep = departure_time.hour * 60 + departure_time.minute
        arr = arrival_time.hour * 60 + arrival_time.minute
        return 1 if arr < dep else 0
    total = departure_time.hour * 60 + departure_time.minute + int(minutes or 0)
    return total // (24 * 60)


def arrival_date(date_str, offset):
    """Shift a ``YYYY-MM-DD`` calendar date by ``offset`` days."""
    try:
        base = datetime.strptime(date_str, '%Y-%m-%d').date()
    except (TypeError, ValueError):
        return None
    return (base + timedelta(days=int(offset or 0))).isoformat()


def resolve_destination(value):
    """Resolve a free-text city/code into a Destination, or None."""
    if not value:
        return None
    value = value.strip()
    return (
        Destination.objects.filter(Q(code__iexact=value) | Q(city__iexact=value)).first()
        or Destination.objects.filter(city__icontains=value).first()
    )


def live_flight_offer(offer, origin, destination, date=None, airline_names=None):
    """Map a Travelpayouts live fare into the flight JSON contract."""
    iata = (offer.get('airline') or '').upper()
    name = (airline_names or {}).get(iata) or iata or 'Multiple airlines'
    dep = offer.get('departureAt') or ''
    price = Decimal(str(offer.get('price') or 0))
    return {
        'id': f"FL-{(iata + str(offer.get('flightNumber') or '')).strip('-') or 'LIVE'}",
        'airline': name,
        'from': f'{origin.city} ({origin.code})',
        'to': f'{destination.city} ({destination.code})',
        'fromCode': origin.code,
        'toCode': destination.code,
        'departure': dep[11:16] if len(dep) >= 16 else '—',
        'arrival': '—',
        'duration': '—',
        'price': money(price),
        'priceValue': float(price),
        'originalPrice': money(price * Decimal('1.2')),
        'stops': stops_label(offer.get('stops', 0)),
        'class': 'economy',
        'rating': '—',
        'date': (dep[:10] or date or today_iso()),
        'arrivalDayOffset': 0,
        'arrivalDate': dep[:10] or date or today_iso(),
        'available': True,
        'seatsAvailable': None,
        'live': True,
    }


def flight_offer(route, date=None):
    day = date or today_iso()
    offset = arrival_day_offset(route.departure_time, route.duration_minutes, route.arrival_time)
    return {
        'id': f'FL-{route.id}',
        'airline': route.airline.name,
        'from': f'{route.origin.city} ({route.origin.code})',
        'to': f'{route.destination.city} ({route.destination.code})',
        'fromCode': route.origin.code,
        'toCode': route.destination.code,
        'departure': route.departure_time.strftime('%H:%M'),
        'arrival': (
            route.arrival_time.strftime('%H:%M')
            if route.arrival_time
            else add_minutes(route.departure_time, route.duration_minutes)
        ),
        'arrivalDayOffset': offset,
        'arrivalDate': arrival_date(day, offset),
        'duration': fmt_duration(route.duration_minutes),
        'price': money(route.base_price),
        'priceValue': float(route.base_price),
        'currency': route.currency,
        'originalPrice': money(route.base_price * MULTIPLIER),
        'stops': stops_label(route.stops),
        'class': route.cabin_class,
        'rating': str(route.rating),
        'date': day,
        'available': route.seats_available > 0,
        'seatsAvailable': route.seats_available,
    }


def hotel_item(hotel):
    return {
        'id': f'HT-{hotel.id}',
        'available': True,
        'currency': 'USD',
        'name': hotel.name,
        'location': f'{hotel.destination.city}, {hotel.destination.country}',
        'price': money(hotel.price_per_night),
        'priceValue': float(hotel.price_per_night),
        'originalPrice': money(hotel.price_per_night * Decimal('1.3')),
        'rating': str(hotel.rating),
        'reviews': hotel.reviews_count,
        'stars': hotel.stars,
        'amenities': hotel.amenities or [],
        'image': hotel.image,
        'description': hotel.description,
    }


def car_item(rental):
    model = rental.car_model
    return {
        'id': f'CR-{rental.id}',
        'available': True,
        'currency': 'USD',
        'company': rental.company,
        'carType': model.get_category_display(),
        'name': f'{model.make} {model.model}',
        'location': f'{rental.destination.city}, {rental.destination.country}',
        'price': f'{money(rental.price_per_day)}/day',
        'priceValue': float(rental.price_per_day),
        'features': rental.features or [],
        'rating': str(rental.rating),
        'reviews': rental.reviews_count,
        'seats': model.seats,
        'transmission': model.transmission.title(),
        'fuel': model.fuel.title(),
        'image': model.image,
    }


def _route_item(prefix, route, date=None):
    day = date or today_iso()
    offset = arrival_day_offset(route.departure_time, route.duration_minutes)
    return {
        'id': f'{prefix}-{route.id}',
        'name': route.operator,
        'from': f'{route.origin.city} ({route.origin.code})',
        'to': f'{route.destination.city} ({route.destination.code})',
        'price': money(route.base_price),
        'priceValue': float(route.base_price),
        'currency': 'USD',
        'originalPrice': money(route.base_price * Decimal('1.3')),
        'departure': route.departure_time.strftime('%H:%M'),
        'arrival': add_minutes(route.departure_time, route.duration_minutes),
        'arrivalDayOffset': offset,
        'arrivalDate': arrival_date(day, offset),
        'duration': fmt_duration(route.duration_minutes),
        'rating': str(route.rating),
        'amenities': route.amenities or [],
        'date': day,
        'available': True,
    }


def train_item(route, date=None):
    return _route_item('TR', route, date)


def bus_item(route, date=None):
    return _route_item('BS', route, date)


def destination_item(destination):
    cheapest = (
        destination.hotels.filter(active=True).aggregate(price=Min('price_per_night'))['price']
    )
    if cheapest is None:
        cheapest = (
            FlightRoute.objects.filter(destination=destination, active=True)
            .aggregate(price=Min('base_price'))['price']
        )
    return {
        'city': destination.city,
        'country': destination.country,
        'code': destination.code,
        'icaoCode': destination.icao_code,
        'price': money(cheapest) if cheapest is not None else '—',
        'image': destination.image,
        'description': destination.description,
        'latitude': float(destination.latitude) if destination.latitude is not None else None,
        'longitude': float(destination.longitude) if destination.longitude is not None else None,
    }
