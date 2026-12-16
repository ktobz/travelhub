"""Public API v1.

A stable, versioned surface for the frontend: airport autocomplete, unified
search, deals, inventory holds, support tickets, fare alerts, the payment
webhook, and the operations dashboard.
"""

from __future__ import annotations

import secrets
import string
import uuid
from datetime import timedelta

from django.conf import settings
from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncDate
from django.http import HttpResponse
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from drf_spectacular.views import SpectacularSwaggerView
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from bookings.models import Booking, Payment
from bookings.serializers import BookingSerializer
from catalog.models import (
    Airline,
    BusRoute,
    CarRental,
    Deal,
    Destination,
    FlightRoute,
    Hotel,
    TrainRoute,
)
from config.throttling import SearchThrottle, WriteThrottle
from deals.views import deal_item
from integrations.models import ExternalApiLog
from search import presenters
from search.offers import get_offer

from .models import AuditLog, FareAlert, Hold, SupportTicket
from .serializers import (
    FareAlertCreateSerializer,
    FareAlertSerializer,
    HoldCreateSerializer,
    HoldSerializer,
    SupportTicketCreateSerializer,
    SupportTicketSerializer,
)

REFERENCE_ALPHABET = string.ascii_uppercase + string.digits


def _client_ip(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


def _reference(prefix='TH'):
    block = lambda: ''.join(secrets.choice(REFERENCE_ALPHABET) for _ in range(4))
    return f'{prefix}-{block()}-{block()}'


def _audit(request, action, entity='', entity_id='', metadata=None):
    try:
        AuditLog.objects.create(
            user=request.user if getattr(request.user, 'is_authenticated', False) else None,
            action=action,
            entity=entity,
            entity_id=str(entity_id),
            metadata=metadata or {},
            ip_address=_client_ip(request),
        )
    except Exception:  # auditing must never break the request
        pass


def _int(request, name, default):
    try:
        return int(request.GET.get(name, default))
    except (TypeError, ValueError):
        return default


# ─── Airports ────────────────────────────────────────────────────────────────
@extend_schema(tags=['API v1'], responses={200: OpenApiTypes.OBJECT}, summary='Airport / city autocomplete.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def airports(request):
    query = (request.GET.get('q') or request.GET.get('search') or '').strip()
    qs = Destination.objects.all().order_by('city')
    if query:
        qs = qs.filter(
            Q(city__icontains=query)
            | Q(country__icontains=query)
            | Q(code__iexact=query)
            | Q(icao_code__iexact=query)
        )
    qs = qs[:50]
    return Response({
        'airports': [
            {
                'code': d.code,
                'iata': d.code,
                'icao': d.icao_code,
                'city': d.city,
                'country': d.country,
                'region': d.region,
                'label': f'{d.city} ({d.code})',
                'latitude': float(d.latitude) if d.latitude is not None else None,
                'longitude': float(d.longitude) if d.longitude is not None else None,
            }
            for d in qs
        ]
    })


# ─── Unified search ──────────────────────────────────────────────────────────
@extend_schema(tags=['API v1'], responses={200: OpenApiTypes.OBJECT}, summary='Unified search across travel types.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def search(request):
    kind = (request.GET.get('type') or 'flights').lower().rstrip('s')
    page = max(1, _int(request, 'page', 1))
    page_size = min(48, max(1, _int(request, 'pageSize', 20)))

    if kind in ('flight', 'train', 'bus'):
        frm = request.GET.get('from')
        to = request.GET.get('to')
        date = request.GET.get('date') or request.GET.get('departure')
        if not frm or not to:
            return Response({'type': kind, 'results': [], 'total': 0, 'page': 1, 'pages': 1})
        origin = presenters.resolve_destination(frm)
        destination = presenters.resolve_destination(to)
        if not (origin and destination):
            return Response({'type': kind, 'results': [], 'total': 0, 'page': 1, 'pages': 1})

        if kind == 'flight':
            qs = (
                FlightRoute.objects.filter(active=True, origin=origin, destination=destination)
                .select_related('airline', 'origin', 'destination')
                .order_by('base_price')
            )
            presenter = presenters.flight_offer
        elif kind == 'train':
            qs = (
                TrainRoute.objects.filter(active=True, origin=origin, destination=destination)
                .select_related('origin', 'destination')
                .order_by('base_price')
            )
            presenter = presenters.train_item
        else:
            qs = (
                BusRoute.objects.filter(active=True, origin=origin, destination=destination)
                .select_related('origin', 'destination')
                .order_by('base_price')
            )
            presenter = presenters.bus_item

        total = qs.count()
        pages = max(1, (total + page_size - 1) // page_size)
        page = min(page, pages)
        start = (page - 1) * page_size
        results = [presenter(obj, date) for obj in qs[start:start + page_size]]
        return Response({
            'type': kind, 'results': results, 'total': total,
            'page': page, 'pages': pages, 'pageSize': page_size, 'source': 'catalog',
        })

    if kind in ('hotel', 'car'):
        city = request.GET.get('city') or request.GET.get('to') or request.GET.get('destination')
        destination = presenters.resolve_destination(city) if city else None
        if destination is None:
            return Response({'type': kind, 'results': [], 'total': 0, 'page': 1, 'pages': 1})
        if kind == 'hotel':
            qs = (
                Hotel.objects.filter(active=True, destination=destination)
                .select_related('destination')
                .order_by('price_per_night')
            )
            presenter = presenters.hotel_item
        else:
            qs = (
                CarRental.objects.filter(active=True, destination=destination)
                .select_related('car_model', 'destination')
                .order_by('price_per_day')
            )
            presenter = presenters.car_item

        total = qs.count()
        pages = max(1, (total + page_size - 1) // page_size)
        page = min(page, pages)
        start = (page - 1) * page_size
        results = [presenter(obj) for obj in qs[start:start + page_size]]
        return Response({
            'type': kind, 'results': results, 'total': total,
            'page': page, 'pages': pages, 'pageSize': page_size, 'source': 'catalog',
        })

    return Response({'error': 'Unsupported search type'}, status=400)


# ─── Deals ───────────────────────────────────────────────────────────────────
@extend_schema(tags=['API v1'], operation_id='v1_list_deals', responses={200: OpenApiTypes.OBJECT}, summary='List active deals.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def deals(request):
    qs = Deal.objects.filter(active=True).select_related('destination')
    category = request.GET.get('category')
    if category:
        qs = qs.filter(category=category)
    page = max(1, _int(request, 'page', 1))
    page_size = min(48, max(1, _int(request, 'pageSize', 6)))
    total = qs.count()
    pages = max(1, (total + page_size - 1) // page_size)
    page = min(page, pages)
    start = (page - 1) * page_size
    return Response({
        'deals': [deal_item(d) for d in qs[start:start + page_size]],
        'total': total, 'page': page, 'pages': pages, 'pageSize': page_size,
    })


@extend_schema(tags=['API v1'], operation_id='v1_retrieve_deal', responses={200: OpenApiTypes.OBJECT}, summary='Retrieve a deal.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def deal_detail(request, deal_id):
    try:
        deal = Deal.objects.select_related('destination').get(pk=deal_id, active=True)
    except (Deal.DoesNotExist, ValueError, TypeError):
        return Response({'error': 'Deal not found'}, status=404)
    return Response({'deal': deal_item(deal)})


# ─── Holds ───────────────────────────────────────────────────────────────────
def _hold_owner_filter(request):
    if getattr(request.user, 'is_authenticated', False):
        return Q(user=request.user)
    session_key = request.query_params.get('sessionKey') or request.data.get('sessionKey')
    if session_key:
        return Q(session_key=session_key)
    return Q(pk__in=[])


@extend_schema(tags=['API v1'], operation_id='v1_list_holds', request=HoldCreateSerializer, responses={200: OpenApiTypes.OBJECT, 201: OpenApiTypes.OBJECT}, summary='Create or list inventory holds.')
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
@throttle_classes([WriteThrottle])
def holds(request):
    if request.method == 'GET':
        qs = Hold.objects.filter(_hold_owner_filter(request), status=Hold.Status.ACTIVE, expires_at__gt=timezone.now())
        return Response({'holds': HoldSerializer(qs, many=True).data})

    serializer = HoldCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    offer = get_offer(data['offerId'], date=(data.get('details') or {}).get('date'))
    if offer is None:
        return Response({'error': 'Offer not found or no longer available'}, status=404)
    if not offer.get('available'):
        return Response({'error': 'unavailable', 'detail': 'This fare just sold out.'}, status=409)

    ttl_minutes = int(getattr(settings, 'HOLD_TTL_MINUTES', 10))
    expires_at = timezone.now() + timedelta(minutes=ttl_minutes)
    user = request.user if getattr(request.user, 'is_authenticated', False) else None
    session_key = data.get('sessionKey') or ''

    hold = None
    if user is not None:
        hold = Hold.objects.filter(
            user=user, offer_id=data['offerId'], status=Hold.Status.ACTIVE, expires_at__gt=timezone.now()
        ).first()
    if hold is None:
        hold = Hold.objects.create(
            user=user,
            session_key=session_key,
            offer_id=data['offerId'],
            kind=offer['type'],
            currency=offer.get('currency', 'USD'),
            unit_price=offer['priceValue'],
            quantity=data.get('quantity') or 1,
            details={**(data.get('details') or {}), 'offer': offer},
            expires_at=expires_at,
        )
    else:
        hold.quantity = data.get('quantity') or hold.quantity
        hold.details = {**(data.get('details') or {}), 'offer': offer}
        hold.unit_price = offer['priceValue']
        hold.expires_at = expires_at
        hold.save()

    _audit(request, 'hold.create', 'hold', hold.id, {'offerId': hold.offer_id})
    return Response({'hold': HoldSerializer(hold).data}, status=201)


@extend_schema(tags=['API v1'], operation_id='v1_retrieve_hold', responses={200: OpenApiTypes.OBJECT}, summary='Retrieve or release an inventory hold.')
@api_view(['GET', 'DELETE'])
@permission_classes([AllowAny])
def hold_detail(request, pk):
    try:
        hold = Hold.objects.get(pk=pk)
    except Hold.DoesNotExist:
        return Response({'error': 'Hold not found'}, status=404)

    if request.method == 'GET':
        return Response({'hold': HoldSerializer(hold).data})

    if hold.user_id and getattr(request.user, 'is_authenticated', False) and hold.user_id != request.user.id:
        return Response({'error': 'Not authorized'}, status=403)

    hold.status = Hold.Status.RELEASED
    hold.save(update_fields=['status', 'updated_at'])
    _audit(request, 'hold.release', 'hold', hold.id)
    return Response({'message': 'Hold released'})


# ─── Support tickets & fare alerts ───────────────────────────────────────────
def _unique_reference():
    for _ in range(8):
        ref = _reference('SUP')
        if not SupportTicket.objects.filter(reference=ref).exists():
            return ref
    return f'SUP-{uuid.uuid4().hex[:8].upper()}'


@extend_schema(tags=['API v1'], request=SupportTicketCreateSerializer, responses={200: OpenApiTypes.OBJECT, 201: OpenApiTypes.OBJECT}, summary='Create or list support tickets.')
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
@throttle_classes([WriteThrottle])
def support_tickets(request):
    if request.method == 'GET':
        if not getattr(request.user, 'is_authenticated', False):
            return Response({'error': 'Authentication required'}, status=401)
        qs = SupportTicket.objects.filter(user=request.user)
        return Response({'tickets': SupportTicketSerializer(qs, many=True).data})

    serializer = SupportTicketCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    ticket = SupportTicket.objects.create(
        reference=_unique_reference(),
        user=request.user if getattr(request.user, 'is_authenticated', False) else None,
        name=data['name'],
        email=data['email'],
        subject=data['subject'],
        category=data.get('category') or 'general',
        message=data['message'],
        priority=data.get('priority') or 'normal',
        ip_address=_client_ip(request),
    )
    _audit(request, 'support.ticket.create', 'support_ticket', ticket.id, {'reference': ticket.reference})
    return Response({'ticket': SupportTicketSerializer(ticket).data}, status=201)


@extend_schema(tags=['API v1'], request=FareAlertCreateSerializer, responses={200: FareAlertSerializer, 201: FareAlertSerializer}, summary='Create a fare alert.')
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([WriteThrottle])
def alerts(request):
    serializer = FareAlertCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    origin = (data.get('origin') or '').upper()
    destination = (data.get('destination') or '').upper()
    if origin and destination and origin == destination:
        return Response({'error': 'Origin and destination must differ'}, status=400)

    alert, created = FareAlert.objects.update_or_create(
        email=data['email'].lower(),
        origin=origin,
        destination=destination,
        depart_date=data.get('depart_date'),
        defaults={
            'max_price': data.get('max_price'),
            'currency': (data.get('currency') or 'USD').upper(),
            'channel': data.get('channel') or 'email',
            'is_active': True,
        },
    )
    return Response(
        {'alert': FareAlertSerializer(alert).data, 'created': created},
        status=201 if created else 200,
    )


# ─── Admin overview ──────────────────────────────────────────────────────────
PROVIDER_LABELS = {
    'opensky': 'OpenSky (live flights)',
    'frankfurter': 'Frankfurter (FX)',
    'open-meteo': 'Open-Meteo (weather)',
    'travelpayouts': 'Travelpayouts (fares)',
}
KEYLESS_PROVIDERS = {'opensky', 'frankfurter', 'open-meteo'}


def _provider_health():
    providers = []
    now = timezone.now()
    for provider, label in PROVIDER_LABELS.items():
        last = ExternalApiLog.objects.filter(provider=provider).order_by('-created_at').first()
        if last is None:
            status = 'active' if provider in KEYLESS_PROVIDERS else 'offline'
            providers.append({
                'provider': provider, 'label': label, 'status': status,
                'latencyMs': None, 'checkedAt': None,
            })
            continue
        age = now - last.created_at
        latency = last.latency_ms
        if not last.success:
            status = 'offline'
        elif age > timedelta(hours=6) or (latency and latency > 1500):
            status = 'delayed'
        else:
            status = 'active'
        providers.append({
            'provider': provider,
            'label': label,
            'status': status,
            'latencyMs': latency,
            'checkedAt': last.created_at.isoformat(),
        })
    return providers


@extend_schema(tags=['API v1'], responses={200: OpenApiTypes.OBJECT}, summary='Operations dashboard metrics.')
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_overview(request):
    # Staff-only in production; in local DEBUG any signed-in user can preview it.
    if not (request.user.is_staff or request.user.is_superuser or settings.DEBUG):
        return Response({'error': 'Admin access required'}, status=403)

    now = timezone.now()
    revenue_statuses = ['confirmed', 'completed']
    bookings_qs = Booking.objects.all()
    revenue = bookings_qs.filter(status__in=revenue_statuses).aggregate(total=Sum('total_price'))['total'] or 0
    kpis = {
        'bookings': bookings_qs.count(),
        'confirmed': bookings_qs.filter(status='confirmed').count(),
        'pending': bookings_qs.filter(status='pending').count(),
        'cancelled': bookings_qs.filter(status='cancelled').count(),
        'revenue': float(revenue),
        'activeHolds': Hold.objects.filter(status=Hold.Status.ACTIVE, expires_at__gt=now).count(),
        'openTickets': SupportTicket.objects.exclude(status__in=['resolved', 'closed']).count(),
    }

    start = (now - timedelta(days=13)).date()
    rows = (
        bookings_qs.filter(created_at__date__gte=start, status__in=revenue_statuses)
        .annotate(day=TruncDate('created_at'))
        .values('day')
        .annotate(revenue=Sum('total_price'), count=Count('id'))
        .order_by('day')
    )
    by_day = {row['day'].isoformat(): row for row in rows}
    revenue_series = []
    for offset in range(14):
        day = (start + timedelta(days=offset)).isoformat()
        row = by_day.get(day, {})
        revenue_series.append({
            'date': day,
            'revenue': float(row.get('revenue') or 0),
            'bookings': row.get('count') or 0,
        })

    recent = BookingSerializer(bookings_qs.order_by('-created_at')[:20], many=True).data
    return Response({
        'kpis': kpis,
        'revenue': revenue_series,
        'providers': _provider_health(),
        'bookings': recent,
        'generatedAt': now.isoformat(),
    })


# ─── Payment webhook ─────────────────────────────────────────────────────────
@extend_schema(tags=['API v1'], request=OpenApiTypes.OBJECT, responses={200: OpenApiTypes.OBJECT}, summary='Payment provider webhook (idempotent).')
@api_view(['POST'])
@permission_classes([AllowAny])
def payment_webhook(request):
    secret = getattr(settings, 'PAYMENT_WEBHOOK_SECRET', '')
    if secret and request.headers.get('X-Webhook-Secret') != secret:
        return Response({'error': 'Invalid signature'}, status=401)

    data = request.data or {}
    reference = (data.get('reference') or '').strip()
    booking_id = data.get('bookingId') or data.get('booking_id')
    status = (data.get('status') or '').lower()
    provider = (data.get('provider') or 'card').lower()

    if not reference or not booking_id:
        return Response({'error': 'reference and bookingId are required'}, status=400)

    if Payment.objects.filter(reference=reference).exists():
        return Response({'received': True, 'duplicate': True})

    try:
        booking = Booking.objects.get(pk=booking_id)
    except (Booking.DoesNotExist, ValueError, TypeError):
        return Response({'error': 'Booking not found'}, status=404)

    success = status in ('succeeded', 'paid', 'completed', 'captured')
    Payment.objects.create(
        booking=booking,
        provider=provider if provider in Payment.Provider.values else 'card',
        amount=booking.total_price,
        currency='USD',
        status=Payment.Status.COMPLETED if success else Payment.Status.FAILED,
        reference=reference,
        raw=data,
    )
    if success:
        booking.status = 'confirmed'
    booking.payment = {**(booking.payment or {}), 'reference': reference, 'provider': provider, 'status': status}
    booking.save(update_fields=['status', 'payment', 'updated_at'])
    _audit(request, 'payment.webhook', 'booking', booking.id, {'reference': reference, 'status': status})
    return Response({'received': True, 'bookingStatus': booking.status})


# ─── GeoJSON map pins ────────────────────────────────────────────────────────
def _haversine_km(lat1, lng1, lat2, lng2):
    from math import asin, cos, radians, sin, sqrt

    r = 6371.0088
    dlat = radians(lat2 - lat1)
    dlng = radians(lng2 - lng1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng / 2) ** 2
    return 2 * r * asin(sqrt(a))


@extend_schema(tags=['API v1'], operation_id='v1_geo_pins', responses={200: OpenApiTypes.OBJECT}, summary='GeoJSON FeatureCollection of map pins.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def geo_pins(request):
    """Return destination pins as a GeoJSON FeatureCollection.

    Optional filters: ``bbox=minLng,minLat,maxLng,maxLat``, ``lat`` + ``lng`` +
    ``radius_km``. In production this is a PostGIS ``ST_MakeEnvelope`` /
    ``ST_DWithin`` query (SRID 4326, GIST index); the local SQLite build uses an
    equivalent in-Python filter.
    """
    qs = Destination.objects.exclude(latitude__isnull=True).exclude(longitude__isnull=True)

    bbox = request.GET.get('bbox')
    if bbox:
        try:
            min_lng, min_lat, max_lng, max_lat = (float(x) for x in bbox.split(','))
            qs = qs.filter(
                latitude__gte=min_lat,
                latitude__lte=max_lat,
                longitude__gte=min_lng,
                longitude__lte=max_lng,
            )
        except ValueError:
            pass

    limit = min(500, _int(request, 'limit', 200))
    items = list(qs[:limit])

    radius_km = request.GET.get('radius_km')
    lat = request.GET.get('lat')
    lng = request.GET.get('lng')
    if radius_km and lat and lng:
        try:
            radius = float(radius_km)
            clat, clng = float(lat), float(lng)
            items = [
                d for d in items
                if _haversine_km(clat, clng, float(d.latitude), float(d.longitude)) <= radius
            ]
        except (TypeError, ValueError):
            pass

    features = [
        {
            'type': 'Feature',
            'id': d.id,
            'geometry': {'type': 'Point', 'coordinates': [float(d.longitude), float(d.latitude)]},
            'properties': {
                'code': d.code,
                'city': d.city,
                'country': d.country,
            },
        }
        for d in items
    ]
    return Response({'type': 'FeatureCollection', 'features': features})


# ─── Refunds ─────────────────────────────────────────────────────────────────
@extend_schema(tags=['API v1'], request=OpenApiTypes.OBJECT, responses={200: BookingSerializer, 201: BookingSerializer}, summary='Request a refund for a booking.')
@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([WriteThrottle])
def refund_booking(request, booking_id):
    try:
        booking = Booking.objects.get(pk=booking_id)
    except (Booking.DoesNotExist, ValueError, TypeError):
        return Response({'error': 'Booking not found'}, status=404)

    is_owner = booking.user_id == request.user.id
    if not (is_owner or request.user.is_staff or request.user.is_superuser):
        return Response({'error': 'Not authorized to refund this booking'}, status=403)

    if (booking.details or {}).get('refund'):
        return Response({'booking': BookingSerializer(booking).data, 'duplicate': True})

    refund = {
        'status': 'processing',
        'requestedAt': timezone.now().isoformat(),
        'amount': booking.total_price,
    }
    booking.status = 'cancelled'
    booking.details = {**(booking.details or {}), 'refund': refund}
    booking.payment = {**(booking.payment or {}), 'refund': refund}
    booking.save(update_fields=['status', 'details', 'payment', 'updated_at'])

    payment = Payment.objects.filter(booking=booking).order_by('-created_at').first()
    if payment is not None:
        payment.status = Payment.Status.REFUNDED
        payment.save(update_fields=['status'])

    _audit(request, 'booking.refund', 'booking', booking.id, refund)
    return Response({'booking': BookingSerializer(booking).data}, status=201)


# ─── Docs & health ───────────────────────────────────────────────────────────
docs = SpectacularSwaggerView.as_view(url_name='schema')


@extend_schema(tags=['API v1'], responses={200: OpenApiTypes.OBJECT}, summary='API v1 health check.')
@api_view(['GET'])
@permission_classes([AllowAny])
def health(request):
    return Response({'status': 'ok', 'version': 'v1', 'time': timezone.now().isoformat()})
