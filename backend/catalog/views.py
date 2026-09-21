"""Catalog detail endpoints (list/search lives in the ``search`` app)."""

from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.throttling import SearchThrottle
from search import presenters

from .models import Destination, Hotel

HotelDetailResponse = inline_serializer('HotelDetail', fields={'hotel': serializers.JSONField()})
DestinationDetailResponse = inline_serializer('DestinationDetail', fields={'destination': serializers.JSONField()})


@extend_schema(tags=['Catalog'], responses={200: HotelDetailResponse}, summary='Get a hotel by id.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def hotel_detail(request, hotel_id):
    try:
        hotel = Hotel.objects.select_related('destination').get(pk=hotel_id, active=True)
    except (Hotel.DoesNotExist, ValueError, TypeError):
        return Response({'error': 'Hotel not found'}, status=404)

    data = presenters.hotel_item(hotel)
    data['rooms'] = [
        {
            'id': room.id, 'name': room.name, 'capacity': room.capacity,
            'beds': room.beds, 'price': presenters.money(room.price_per_night),
            'priceValue': float(room.price_per_night), 'available': room.available,
        }
        for room in hotel.rooms.all()
    ]
    data['address'] = hotel.address
    data['latitude'] = float(hotel.latitude) if hotel.latitude is not None else None
    data['longitude'] = float(hotel.longitude) if hotel.longitude is not None else None
    return Response({'hotel': data})


@extend_schema(tags=['Catalog'], operation_id='retrieve_destination', responses={200: DestinationDetailResponse}, summary='Get a destination by code.')
@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([SearchThrottle])
def destination_detail(request, code):
    try:
        destination = Destination.objects.get(code__iexact=code)
    except Destination.DoesNotExist:
        return Response({'error': 'Destination not found'}, status=404)
    data = presenters.destination_item(destination)
    data['latitude'] = float(destination.latitude) if destination.latitude is not None else None
    data['longitude'] = float(destination.longitude) if destination.longitude is not None else None
    data['hotels'] = destination.hotels.filter(active=True).count()
    return Response({'destination': data})
