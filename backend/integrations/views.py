from django.db import connection
from django.utils import timezone
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.throttling import LiveDataThrottle
from . import providers
from .services import ProviderError

STR = serializers.CharField
NUM = serializers.FloatField

RatesResponse = inline_serializer('CurrencyRates', fields={
    'base': STR(), 'date': STR(allow_null=True),
    'rates': serializers.DictField(child=NUM(), allow_null=True),
})
CurrenciesResponse = inline_serializer('CurrencyList', fields={
    'currencies': serializers.DictField(child=STR(), allow_null=True),
})
WeatherResponse = inline_serializer('Weather', fields={
    'latitude': NUM(), 'longitude': NUM(),
    'timezone': STR(allow_null=True), 'current': serializers.JSONField(),
    'daily': serializers.JSONField(),
})
ProviderStatusResponse = inline_serializer('ProviderStatus', fields={
    'providers': serializers.JSONField(),
})
HealthResponse = inline_serializer('Health', fields={
    'status': STR(), 'database': STR(), 'version': STR(), 'time': STR(),
})


@extend_schema(
    tags=['Integrations'],
    responses={200: RatesResponse},
    summary='Latest FX rates (Frankfurter, cached).',
)
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([LiveDataThrottle])
def currency_rates(request):
    base = request.GET.get('base', 'USD')
    quotes = request.GET.get('quotes') or request.GET.get('to')
    try:
        return Response(providers.get_exchange_rates(base, quotes))
    except ProviderError as exc:
        return Response({'error': 'Currency provider unavailable', 'detail': str(exc)}, status=503)


@extend_schema(
    tags=['Integrations'],
    responses={200: CurrenciesResponse},
    summary='Supported currency codes (Frankfurter, cached).',
)
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([LiveDataThrottle])
def currencies(request):
    try:
        return Response({'currencies': providers.list_currencies()})
    except ProviderError as exc:
        return Response({'error': 'Currency provider unavailable', 'detail': str(exc)}, status=503)


@extend_schema(
    tags=['Integrations'],
    responses={200: WeatherResponse},
    summary='Live forecast for a coordinate (Open-Meteo, cached).',
)
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([LiveDataThrottle])
def weather(request):
    try:
        latitude = float(request.GET.get('lat') or request.GET.get('latitude') or '0')
        longitude = float(request.GET.get('lng') or request.GET.get('longitude') or '0')
    except (TypeError, ValueError):
        return Response({'error': 'lat and lng are required numbers'}, status=400)
    try:
        return Response(providers.get_weather(latitude, longitude))
    except ProviderError as exc:
        return Response({'error': 'Weather provider unavailable', 'detail': str(exc)}, status=503)


@extend_schema(
    tags=['Integrations'],
    responses={200: ProviderStatusResponse},
    summary='Which integration providers are configured.',
)
@api_view(['GET'])
@permission_classes([AllowAny])
def providers_status(request):
    return Response({'providers': providers.provider_status()})


LiveFlightsResponse = inline_serializer('LiveFlights', fields={
    'time': serializers.IntegerField(allow_null=True),
    'count': serializers.IntegerField(),
    'aircraft': serializers.ListField(child=serializers.JSONField()),
    'center': serializers.JSONField(),
})


@extend_schema(
    tags=['Integrations'],
    responses={200: LiveFlightsResponse},
    summary='Live aircraft positions near a destination or coordinate (OpenSky).',
)
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([LiveDataThrottle])
def live_flights(request):
    from catalog.models import Destination

    code = request.GET.get('destination') or request.GET.get('airport')
    lat, lng = request.GET.get('lat'), request.GET.get('lng')
    center_lat = center_lng = None

    if code:
        dest = Destination.objects.filter(code__iexact=code).first()
        if not dest or dest.latitude is None or dest.longitude is None:
            return Response({'error': 'Unknown destination or missing coordinates'}, status=404)
        center_lat, center_lng = float(dest.latitude), float(dest.longitude)
    elif lat is not None and lng is not None:
        try:
            center_lat, center_lng = float(lat), float(lng)
        except (TypeError, ValueError):
            return Response({'error': 'lat and lng must be numbers'}, status=400)
    else:
        return Response({'error': 'Provide destination=CODE or lat & lng'}, status=400)

    try:
        radius = min(max(float(request.GET.get('radius', '2')), 0.5), 10.0)
    except (TypeError, ValueError):
        radius = 2.0

    box = providers.bounding_box(center_lat, center_lng, radius_deg=radius)
    try:
        data = providers.get_live_aircraft(**box)
    except ProviderError as exc:
        return Response({'error': 'Live flights provider unavailable', 'detail': str(exc)}, status=503)

    data['center'] = {'lat': center_lat, 'lng': center_lng, 'radiusDeg': radius}
    return Response(data)


@extend_schema(tags=['Integrations'], responses={200: HealthResponse}, summary='Service health probe.')
@api_view(['GET'])
@permission_classes([AllowAny])
def health(request):
    db_ok = True
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
    except Exception:
        db_ok = False
    return Response({
        'status': 'ok' if db_ok else 'degraded',
        'database': 'ok' if db_ok else 'error',
        'version': '1.0.0',
        'time': timezone.now().isoformat(),
    }, status=200 if db_ok else 503)
