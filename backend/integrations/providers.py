"""Provider adapters for the third-party services TravelHub integrates with.

Design: every external capability is exposed as a small function that returns
normalised data, raising :class:`~integrations.services.ProviderError` on
failure. Callers decide how to degrade (usually to catalog/DB data).

Live, no-key providers: Frankfurter (FX), Open-Meteo (weather + geocoding).
Optional keyed providers: Travelpayouts (flight price enrichment).
"""

import logging
from decimal import Decimal, InvalidOperation

from django.conf import settings

from .services import ProviderError, fetch_json

logger = logging.getLogger(__name__)

FRANKFURTER_BASE = getattr(settings, 'FRANKFURTER_BASE_URL', 'https://api.frankfurter.app')
OPEN_METEO_BASE = 'https://api.open-meteo.com'
TRAVELPAYOUTS_BASE = 'https://api.travelpayouts.com'
OPENSKY_BASE = 'https://opensky-network.org/api'


# ─────────────────────────────────────────────────────────────────────────────
# Currency — Frankfurter (free, no API key)
# ─────────────────────────────────────────────────────────────────────────────
def get_exchange_rates(base='USD', quotes=None):
    """Return ``{base, date, rates}`` for ``base`` (optionally limited to ``quotes``)."""
    base = (base or 'USD').upper()
    params = {'from': base}
    to = None
    if quotes:
        to = ','.join(quotes) if isinstance(quotes, (list, tuple)) else str(quotes)
        params['to'] = to
    data = fetch_json(
        f'{FRANKFURTER_BASE}/latest',
        provider='frankfurter',
        params=params,
        cache_key=f'fx:rates:{base}:{to or "all"}',
        cache_ttl=3600,
    )
    return {
        'base': data.get('base', base),
        'date': data.get('date'),
        'rates': data.get('rates', {}),
    }


def list_currencies():
    """Return the provider's currency code -> name mapping."""
    return fetch_json(
        f'{FRANKFURTER_BASE}/currencies',
        provider='frankfurter',
        cache_key='fx:currencies',
        cache_ttl=86400,
    )


# ─────────────────────────────────────────────────────────────────────────────
# Weather & geocoding — Open-Meteo (free, no API key)
# ─────────────────────────────────────────────────────────────────────────────
def get_weather(latitude, longitude, *, forecast_days=5):
    params = {
        'latitude': latitude,
        'longitude': longitude,
        'current': 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',
        'daily': 'temperature_2m_max,temperature_2m_min,weather_code',
        'timezone': 'auto',
        'forecast_days': forecast_days,
    }
    return fetch_json(
        f'{OPEN_METEO_BASE}/v1/forecast',
        provider='open-meteo',
        params=params,
        cache_key=f'weather:{latitude}:{longitude}:{forecast_days}',
        cache_ttl=1800,
    )


def geocode(name, *, count=5):
    return fetch_json(
        'https://geocoding-api.open-meteo.com/v1/search',
        provider='open-meteo-geocoding',
        params={'name': name, 'count': count, 'language': 'en', 'format': 'json'},
        cache_key=f'geocode:{name}:{count}',
        cache_ttl=86400,
    )


# ─────────────────────────────────────────────────────────────────────────────
# Flights — Travelpayouts price enrichment (optional token)
# ─────────────────────────────────────────────────────────────────────────────
def travelpayouts_configured():
    return bool(getattr(settings, 'TRAVELPAYOUTS_TOKEN', '').strip())


def get_cheap_prices(origin, destination, *, currency='usd'):
    """Return ``[{price, airline, departure_at, ...}]`` for a route.

    Requires ``TRAVELPAYOUTS_TOKEN``; raises :class:`ProviderError` otherwise.
    """
    if not travelpayouts_configured():
        raise ProviderError('travelpayouts not configured')

    data = fetch_json(
        f'{TRAVELPAYOUTS_BASE}/v1/prices/cheap',
        provider='travelpayouts',
        params={
            'origin': origin,
            'destination': destination,
            'currency': currency,
            'token': settings.TRAVELPAYOUTS_TOKEN,
        },
        cache_key=f'tp:cheap:{origin}:{destination}:{currency}',
        cache_ttl=21600,
    )

    offers = []
    for _destination, by_stop in (data.get('data') or {}).items():
        for _stops, offer in (by_stop or {}).items():
            try:
                price = Decimal(str(offer.get('price')))
            except (InvalidOperation, TypeError):
                continue
            offers.append({
                'price': float(price),
                'airline': offer.get('airline'),
                'flightNumber': offer.get('flight_number'),
                'departureAt': offer.get('departure_at'),
                'returnAt': offer.get('return_at'),
                'stops': int(offer.get('transfers', _stops) or 0),
            })
    offers.sort(key=lambda o: o['price'])
    return offers


# ─────────────────────────────────────────────────────────────────────────────
# Live flights — OpenSky Network (free, no API key, real-time)
# ─────────────────────────────────────────────────────────────────────────────
def bounding_box(latitude, longitude, radius_deg=2.0):
    """Build an OpenSky bounding box around a coordinate."""
    return {
        'lamin': max(-90.0, latitude - radius_deg),
        'lamax': min(90.0, latitude + radius_deg),
        'lomin': max(-180.0, longitude - radius_deg),
        'lomax': min(180.0, longitude + radius_deg),
    }


def get_live_aircraft(lamin, lomin, lamax, lomax, *, limit=120):
    """Live aircraft state vectors within a bbox, normalised for the API."""
    data = fetch_json(
        f'{OPENSKY_BASE}/states/all',
        provider='opensky',
        params={'lamin': lamin, 'lomin': lomin, 'lamax': lamax, 'lomax': lomax},
        cache_key=f'opensky:{lamin:.2f}:{lomin:.2f}:{lamax:.2f}:{lomax:.2f}',
        cache_ttl=60,
        timeout=20,
    )
    states = data.get('states') or []
    aircraft = []
    for s in states:
        if len(s) < 17 or s[5] is None or s[6] is None:
            continue
        callsign = (s[1] or '').strip() or None
        aircraft.append({
            'icao24': s[0],
            'callsign': callsign,
            'country': s[2],
            'longitude': s[5],
            'latitude': s[6],
            'altitudeM': s[13] if s[13] is not None else s[7],
            'velocityMs': s[9],
            'heading': s[10],
            'verticalRate': s[11],
            'onGround': bool(s[8]),
        })
        if len(aircraft) >= limit:
            break
    return {'time': data.get('time'), 'count': len(aircraft), 'aircraft': aircraft}


def provider_status():
    """Report which external providers are usable in the current deployment."""
    return {
        'frankfurter': {'configured': True, 'kind': 'live', 'requires_key': False,
                        'description': 'Live FX rates (205 currencies).'},
        'open-meteo': {'configured': True, 'kind': 'live', 'requires_key': False,
                       'description': 'Live weather + geocoding.'},
        'opensky': {'configured': True, 'kind': 'live', 'requires_key': False,
                    'description': 'Live aircraft positions (real-time flights).'},
        'travelpayouts': {
            'configured': travelpayouts_configured(),
            'kind': 'live',
            'requires_key': True,
            'description': 'Flight price data (cached fares). Requires TRAVELPAYOUTS_TOKEN.',
        },
    }
