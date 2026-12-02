"""Offer lookups + revalidation.

An *offer* is a bookable unit from the catalog. Availability and price are a
moment in time: the search endpoint is a snapshot, and the booking flow must
revalidate an offer immediately before charging the traveller.
"""

from __future__ import annotations

from datetime import datetime, timezone as dt_timezone

from catalog.models import BusRoute, CarRental, FlightRoute, Hotel, TrainRoute

from . import presenters

OFFER_TTL_MINUTES = 15

PREFIX_TYPES = {
    'FL': 'flight',
    'HT': 'hotel',
    'TR': 'train',
    'BS': 'bus',
    'CR': 'car',
}


def offer_type(offer_id: str) -> str | None:
    if not offer_id or '-' not in offer_id:
        return None
    return PREFIX_TYPES.get(offer_id.split('-', 1)[0].upper())


def get_offer(offer_id: str, date: str | None = None) -> dict | None:
    """Return a freshly revalidated offer, or ``None`` when it no longer exists."""
    kind = offer_type(offer_id)
    if kind is None:
        return None

    try:
        pk = int(offer_id.split('-', 1)[1])
    except (ValueError, IndexError):
        return None

    if kind == 'flight':
        route = (
            FlightRoute.objects.filter(pk=pk, active=True)
            .select_related('airline', 'origin', 'destination')
            .first()
        )
        if route is None:
            return None
        item = presenters.flight_offer(route, date)
        available = route.seats_available > 0
        currency = route.currency
        inventory = route.seats_available

    elif kind == 'hotel':
        hotel = Hotel.objects.filter(pk=pk, active=True).select_related('destination').first()
        if hotel is None:
            return None
        item = presenters.hotel_item(hotel)
        available = True
        currency = 'USD'
        inventory = None

    elif kind == 'car':
        rental = (
            CarRental.objects.filter(pk=pk, active=True)
            .select_related('car_model', 'destination')
            .first()
        )
        if rental is None:
            return None
        item = presenters.car_item(rental)
        available = True
        currency = 'USD'
        inventory = None

    elif kind in ('train', 'bus'):
        model = TrainRoute if kind == 'train' else BusRoute
        route = model.objects.filter(pk=pk, active=True).select_related('origin', 'destination').first()
        if route is None:
            return None
        presenter = presenters.train_item if kind == 'train' else presenters.bus_item
        item = presenter(route, date)
        available = True
        currency = 'USD'
        inventory = None

    else:  # pragma: no cover - guarded by PREFIX_TYPES
        return None

    now = datetime.now(dt_timezone.utc)
    return {
        **item,
        'offerId': item['id'],
        'type': kind,
        'currency': currency,
        'available': available,
        'inventory': inventory,
        'revalidatedAt': now.isoformat(),
    }


def offer_price(offer_id: str, date: str | None = None) -> float | None:
    offer = get_offer(offer_id, date)
    if offer is None or not offer.get('available'):
        return None
    return float(offer['priceValue'])
