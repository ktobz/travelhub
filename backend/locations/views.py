from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response

from config.throttling import SearchThrottle
from .data import search_locations

LocationResult = inline_serializer('Location', fields={
    'city': serializers.CharField(),
    'country': serializers.CharField(),
    'code': serializers.CharField(),
    'airports': serializers.ListField(child=serializers.CharField()),
    'region': serializers.CharField(),
})

LocationListResponse = inline_serializer('LocationList', fields={
    'locations': serializers.ListField(child=LocationResult),
})


@extend_schema(
    tags=['Locations'],
    responses={200: LocationListResponse},
    summary='Search cities/airports by name, country, or airport code.',
)
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def search(request):
    query = request.GET.get('q', '')
    results = search_locations(query)
    return Response({'locations': results})
