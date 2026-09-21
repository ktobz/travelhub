from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .models import Booking
from .serializers import BookingSerializer

VALID_TYPES = {'flight', 'hotel', 'train', 'bus', 'car', 'deal'}

BookingCreateRequest = inline_serializer(
    'BookingCreateRequest',
    fields={
        'userId': serializers.IntegerField(required=False),
        'type': serializers.CharField(),
        'details': serializers.JSONField(),
        'totalPrice': serializers.FloatField(),
        'payment': serializers.JSONField(required=False),
    },
)
BookingUpdateRequest = inline_serializer(
    'BookingUpdateRequest',
    fields={
        'status': serializers.CharField(required=False),
        'payment': serializers.JSONField(required=False),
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


@extend_schema(tags=['Bookings'], methods=['GET'], operation_id='list_bookings', responses={200: BookingListResponse}, summary='List bookings')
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

    booking_type = data.get('type')
    details = data.get('details')
    total_price = data.get('totalPrice')

    if not booking_type or details is None or total_price is None:
        return Response(
            {'error': 'userId, type, details, and totalPrice are required'},
            status=400,
        )
    if booking_type not in VALID_TYPES:
        return Response({'error': 'Invalid booking type'}, status=400)

    booking = Booking.objects.create(
        user=user,
        type=booking_type,
        details=details or {},
        total_price=float(total_price),
        payment=data.get('payment') or {},
        status='pending',
    )
    return Response({'message': 'Booking created successfully', 'booking': BookingSerializer(booking).data}, status=201)


@extend_schema(tags=['Bookings'], methods=['GET'], operation_id='retrieve_booking', responses={200: BookingResponse}, summary='Get a booking')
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

    if booking.user_id != request.user.id:
        verb = 'update' if request.method == 'PUT' else 'cancel'
        return Response({'error': f'Not authorized to {verb} this booking'}, status=403)

    if request.method == 'PUT':
        status = request.data.get('status')
        payment = request.data.get('payment')
        if status:
            if status not in {'pending', 'confirmed', 'cancelled', 'completed'}:
                return Response({'error': 'Invalid booking status'}, status=400)
            booking.status = status
        if payment:
            booking.payment = {**(booking.payment or {}), **payment}
        booking.save()
        return Response({'message': 'Booking updated successfully', 'booking': BookingSerializer(booking).data})

    booking.delete()
    return Response({'message': 'Booking cancelled successfully'})


def _get_or_404(booking_id):
    try:
        return Booking.objects.get(pk=booking_id)
    except (Booking.DoesNotExist, ValueError, TypeError):
        return None
