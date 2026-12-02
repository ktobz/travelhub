from decimal import Decimal, ROUND_HALF_UP

from django.db import IntegrityError, transaction
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from search.offers import get_offer

from .models import Booking
from .serializers import BookingSerializer

VALID_TYPES = {'flight', 'hotel', 'train', 'bus', 'car', 'deal'}
PRICE_TOLERANCE = 0.01

AIRPORT_TAX_RATE = Decimal('0.07')
SERVICE_FEE_RATE = Decimal('0.03')
BOOKING_FEE = Decimal('5')
PROMOS = {
    'TRAVEL10': {'rate': Decimal('0.10')},
    'FLY20': {'rate': Decimal('0.20'), 'cap': Decimal('100')},
}


def _money(value):
    return float(Decimal(str(value)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))


def _price_breakdown(unit_price, travellers, promo_code=''):
    """Mirror of `lib/pricing.js` so client and server agree on the total."""
    base = _money(Decimal(str(unit_price)) * max(1, int(travellers or 1)))
    airport_tax = _money(Decimal(str(base)) * AIRPORT_TAX_RATE)
    service_fee = _money(Decimal(str(base)) * SERVICE_FEE_RATE)
    booking_fee = _money(BOOKING_FEE) if base > 0 else 0.0

    code = (promo_code or '').upper()
    promo = PROMOS.get(code)
    discount = 0.0
    if promo:
        discount = _money(Decimal(str(base)) * promo['rate'])
        if promo.get('cap') is not None:
            discount = min(discount, float(promo['cap']))

    total = _money(Decimal(str(base)) + Decimal(str(airport_tax)) + Decimal(str(service_fee)) + Decimal(str(booking_fee)) - Decimal(str(discount)))
    return {
        'base': base,
        'airportTax': airport_tax,
        'serviceFee': service_fee,
        'bookingFee': booking_fee,
        'discount': discount,
        'total': total,
        'promoCode': code or None,
    }

BookingCreateRequest = inline_serializer(
    'BookingCreateRequest',
    fields={
        'userId': serializers.IntegerField(required=False),
        'offerId': serializers.CharField(required=False),
        'type': serializers.CharField(required=False),
        'details': serializers.JSONField(required=False),
        'totalPrice': serializers.FloatField(required=False),
        'expectedPrice': serializers.FloatField(required=False),
        'acceptPriceChange': serializers.BooleanField(required=False),
        'passengers': serializers.JSONField(required=False),
        'promoCode': serializers.CharField(required=False),
        'idempotencyKey': serializers.CharField(required=False),
        'payment': serializers.JSONField(required=False),
    },
)
BookingUpdateRequest = inline_serializer(
    'BookingUpdateRequest',
    fields={
        'status': serializers.CharField(required=False),
        'payment': serializers.JSONField(required=False),
        'details': serializers.JSONField(required=False),
    },
)
BookingListResponse = inline_serializer(
    'BookingListResponse', fields={'bookings': BookingSerializer(many=True)}
)
BookingResponse = inline_serializer(
    'BookingResponse', fields={'booking': BookingSerializer()}
)
BookingCreateResponse = inline_serializer(
    'BookingCreateResponse',
    fields={'message': serializers.CharField(), 'booking': BookingSerializer()},
)
MessageResponse = inline_serializer('BookingMessageResponse', fields={'message': serializers.CharField()})


@extend_schema(tags=['Bookings'], methods=['GET'], responses={200: BookingListResponse}, summary='List bookings')
@extend_schema(
    tags=['Bookings'],
    methods=['POST'],
    request=BookingCreateRequest,
    responses={201: BookingCreateResponse},
    summary='Create a booking',
)
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticatedOrReadOnly])
def booking_collection(request):
    if request.method == 'GET':
        queryset = Booking.objects.all()
        user_id = request.query_params.get('userId')
        status = request.query_params.get('status')
        booking_type = request.query_params.get('type')

        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if status:
            queryset = queryset.filter(status=status)
        if booking_type:
            queryset = queryset.filter(type=booking_type)

        return Response({'bookings': BookingSerializer(queryset, many=True).data})

    data = request.data
    user = request.user

    body_user_id = data.get('userId')
    if body_user_id is not None and int(body_user_id) != user.id:
        return Response({'error': 'Cannot create bookings for another user'}, status=403)

    # Idempotency: a repeated request (refresh / retry) with the same key must
    # return the original booking rather than charging the traveller twice.
    idempotency_key = (data.get('idempotencyKey') or '').strip() or None
    if idempotency_key:
        existing = Booking.objects.filter(user=user, idempotency_key=idempotency_key).first()
        if existing is not None:
            return Response(
                {'message': 'Booking already created', 'booking': BookingSerializer(existing).data},
                status=200,
            )

    offer_id = (data.get('offerId') or '').strip()
    details = data.get('details') or {}
    booking_type = data.get('type')
    total_price = data.get('totalPrice')
    offer = None

    if offer_id:
        offer = get_offer(offer_id, date=details.get('date'))
        if offer is None:
            return Response({'error': 'Offer not found or no longer available'}, status=404)
        if not offer.get('available'):
            return Response(
                {'error': 'unavailable', 'detail': 'This fare just sold out. Pick another offer.'},
                status=409,
            )

        current_price = float(offer['priceValue'])
        expected_price = data.get('expectedPrice')
        if (
            expected_price is not None
            and abs(float(expected_price) - current_price) > PRICE_TOLERANCE
            and not data.get('acceptPriceChange')
        ):
            return Response(
                {
                    'error': 'price_changed',
                    'detail': 'The fare price changed while you were checking out.',
                    'currentOffer': offer,
                },
                status=409,
            )

        travellers = max(1, int(details.get('travellers') or 1))
        promo_code = (data.get('promoCode') or '').strip().upper()
        breakdown = _price_breakdown(current_price, travellers, promo_code)
        booking_type = offer['type']
        total_price = breakdown['total']
        details = {
            **details,
            'travellers': travellers,
            'offerId': offer_id,
            'promoCode': promo_code or None,
            'priceBreakdown': breakdown,
            'offer': {k: v for k, v in offer.items() if k != 'available'},
            'revalidatedAt': offer['revalidatedAt'],
        }

    if not booking_type or details is None or total_price is None:
        return Response(
            {'error': 'offerId (or type, details, and totalPrice) is required'},
            status=400,
        )
    if booking_type not in VALID_TYPES:
        return Response({'error': 'Invalid booking type'}, status=400)

    try:
        with transaction.atomic():
            booking = Booking.objects.create(
                user=user,
                type=booking_type,
                details=details or {},
                total_price=float(total_price),
                payment=data.get('payment') or {},
                status='pending',
                idempotency_key=idempotency_key,
            )
    except IntegrityError:
        # A concurrent duplicate won the race; return the stored booking.
        existing = Booking.objects.filter(user=user, idempotency_key=idempotency_key).first()
        if existing is not None:
            return Response(
                {'message': 'Booking already created', 'booking': BookingSerializer(existing).data},
                status=200,
            )
        raise

    _audit(request, 'booking.create', booking)
    return Response(
        {'message': 'Booking created successfully', 'booking': BookingSerializer(booking).data},
        status=201,
    )


@extend_schema(tags=['Bookings'], methods=['GET'], responses={200: BookingResponse}, summary='Get a booking')
@extend_schema(
    tags=['Bookings'],
    methods=['PUT'],
    request=BookingUpdateRequest,
    responses={200: BookingCreateResponse},
    summary='Update a booking',
)
@extend_schema(tags=['Bookings'], methods=['DELETE'], responses={200: MessageResponse}, summary='Cancel a booking')
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticatedOrReadOnly])
def booking_detail(request, booking_id):
    booking = _get_or_404(booking_id)
    if booking is None:
        return Response({'error': 'Booking not found'}, status=404)

    if request.method == 'GET':
        return Response({'booking': BookingSerializer(booking).data})

    if booking.user_id != request.user.id and not request.user.is_staff:
        verb = 'update' if request.method == 'PUT' else 'cancel'
        return Response({'error': f'Not authorized to {verb} this booking'}, status=403)

    if request.method == 'PUT':
        status = request.data.get('status')
        payment = request.data.get('payment')
        details = request.data.get('details')
        if status:
            if status not in {'pending', 'confirmed', 'cancelled', 'completed'}:
                return Response({'error': 'Invalid booking status'}, status=400)
            booking.status = status
        if payment:
            booking.payment = {**(booking.payment or {}), **payment}
        if isinstance(details, dict):
            booking.details = {**(booking.details or {}), **details}
        booking.save()
        _audit(request, 'booking.update', booking, {'status': booking.status})
        return Response({'message': 'Booking updated successfully', 'booking': BookingSerializer(booking).data})

    booking_id = booking.id
    booking.delete()
    _audit(request, 'booking.delete', None, {'booking_id': booking_id})
    return Response({'message': 'Booking cancelled successfully'})


def _audit(request, action, booking=None, metadata=None):
    """Best-effort audit trail; never breaks the request."""
    try:
        from api_v1.models import AuditLog

        AuditLog.objects.create(
            user=request.user if getattr(request.user, 'is_authenticated', False) else None,
            action=action,
            entity='booking',
            entity_id=str(booking.id) if booking is not None else str((metadata or {}).get('booking_id', '')),
            metadata=metadata or ({'status': booking.status} if booking is not None else {}),
        )
    except Exception:
        pass


def _get_or_404(booking_id):
    try:
        return Booking.objects.get(pk=booking_id)
    except (Booking.DoesNotExist, ValueError, TypeError):
        return None
