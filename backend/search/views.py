"""Search API — ORM-backed over the catalog (PostgreSQL/SQLite via Django ORM).

Flights, hotels, trains, buses, cars and destinations are queried from our own
catalog, which is seeded with curated real-world inventory and can be enriched
by live providers (see ``integrations.providers``).
"""

from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response

from catalog.models import Airline, BusRoute, CarRental, Destination, FlightRoute, Hotel, TrainRoute
from config.throttling import SearchThrottle
from integrations.providers import get_cheap_prices, travelpayouts_configured
from integrations.services import ProviderError
from . import offers, presenters

STR = serializers.CharField
INT = serializers.IntegerField


def _int_param(request, name, default):
    try:
        return int(request.GET.get(name, default))
    except (TypeError, ValueError):
        return default


def _paginate(request, queryset, presenter, key='results', default_size=6):
    page = max(1, _int_param(request, 'page', 1))
    page_size = min(48, max(1, _int_param(request, 'pageSize', default_size)))
    total = queryset.count()
    pages = max(1, (total + page_size - 1) // page_size)
    page = min(page, pages)
    start = (page - 1) * page_size
    items = [presenter(obj) for obj in queryset[start:start + page_size]]
    return Response({
        key: items, 'total': total, 'page': page, 'pages': pages, 'pageSize': page_size,
    })


# ─── Response schemas (OpenAPI) ──────────────────────────────────────────────
FlightResult = inline_serializer('FlightOffer', fields={
    'id': STR(), 'airline': STR(), 'from': STR(), 'to': STR(),
    'fromCode': STR(), 'toCode': STR(), 'departure': STR(), 'arrival': STR(),
    'arrivalDayOffset': INT(), 'arrivalDate': STR(allow_null=True),
    'duration': STR(), 'price': STR(), 'priceValue': serializers.FloatField(),
    'currency': STR(), 'originalPrice': STR(), 'stops': STR(), 'class': STR(),
    'rating': STR(), 'date': STR(), 'available': serializers.BooleanField(),
    'seatsAvailable': INT(allow_null=True),
})
HotelResult = inline_serializer('HotelOffer', fields={
    'id': STR(), 'name': STR(), 'location': STR(), 'price': STR(),
    'priceValue': serializers.FloatField(), 'originalPrice': STR(), 'rating': STR(),
    'reviews': INT(), 'stars': INT(), 'amenities': serializers.ListField(child=STR()),
    'image': STR(), 'description': STR(),
})
CarResult = inline_serializer('CarOffer', fields={
    'id': STR(), 'company': STR(), 'carType': STR(), 'name': STR(), 'location': STR(),
    'price': STR(), 'priceValue': serializers.FloatField(),
    'features': serializers.ListField(child=STR()), 'rating': STR(), 'reviews': INT(),
    'seats': INT(), 'transmission': STR(), 'fuel': STR(), 'image': STR(),
})
def _route_result(name):
    """A fresh RouteOffer schema (DRF binds child serializers, so never share)."""
    return inline_serializer(name, fields={
        'id': STR(), 'name': STR(), 'from': STR(), 'to': STR(), 'price': STR(),
        'priceValue': serializers.FloatField(), 'currency': STR(), 'originalPrice': STR(),
        'departure': STR(), 'arrival': STR(), 'arrivalDayOffset': INT(),
        'arrivalDate': STR(allow_null=True), 'duration': STR(), 'rating': STR(),
        'amenities': serializers.ListField(child=STR()), 'date': STR(),
        'available': serializers.BooleanField(),
    })


DestinationResult = inline_serializer('DestinationOffer', fields={
    'city': STR(), 'country': STR(), 'code': STR(), 'icaoCode': STR(), 'price': STR(),
    'image': STR(), 'description': STR(),
    'latitude': serializers.FloatField(allow_null=True),
    'longitude': serializers.FloatField(allow_null=True),
})
FlightListResponse = inline_serializer('FlightList', fields={'results': serializers.ListField(child=FlightResult)})
TrainListResponse = inline_serializer('TrainList', fields={'results': serializers.ListField(child=_route_result('TrainOffer'))})
BusListResponse = inline_serializer('BusList', fields={'results': serializers.ListField(child=_route_result('BusOffer'))})
HotelPageResponse = inline_serializer('HotelPage', fields={
    'results': serializers.ListField(child=HotelResult), 'total': INT(), 'page': INT(),
    'pages': INT(), 'pageSize': INT(),
})
CarPageResponse = inline_serializer('CarPage', fields={
    'results': serializers.ListField(child=CarResult), 'total': INT(), 'page': INT(),
    'pages': INT(), 'pageSize': INT(),
})
DestinationListResponse = inline_serializer('DestinationList', fields={
    'destinations': serializers.ListField(child=DestinationResult),
})
OfferResponse = inline_serializer('OfferResponse', fields={
    'offer': serializers.DictField(),
})


@extend_schema(tags=['Search'], responses={200: FlightListResponse}, summary='Search flights by origin/destination.')
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def flights(request):
    frm = request.GET.get('from')
    to = request.GET.get('to')
    date = request.GET.get('date')
    if not frm or not to:
        return Response({'results': [], 'source': 'catalog'})

    origin = presenters.resolve_destination(frm)
    destination = presenters.resolve_destination(to)
    if not (origin and destination):
        return Response({'results': [], 'source': 'catalog'})

    # Prefer live fares when a price provider is configured; fall back to catalog.
    if travelpayouts_configured():
        try:
            offers = get_cheap_prices(origin.code, destination.code)
            if offers:
                codes = {o['airline'] for o in offers if o.get('airline')}
                names = dict(Airline.objects.filter(iata_code__in=codes).values_list('iata_code', 'name'))
                results = [
                    presenters.live_flight_offer(o, origin, destination, date, names)
                    for o in offers[:8]
                ]
                return Response({'results': results, 'source': 'travelpayouts'})
        except ProviderError:
            pass  # degrade to catalog below

    qs = (
        FlightRoute.objects.filter(active=True, origin=origin, destination=destination)
        .select_related('airline', 'origin', 'destination')
        .order_by('base_price')
    )
    return Response({'results': [presenters.flight_offer(r, date) for r in qs], 'source': 'catalog'})


@extend_schema(tags=['Search'], responses={200: HotelPageResponse}, summary='Search hotels by city (paginated).')
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def hotels(request):
    city = request.GET.get('city') or request.GET.get('destination')
    if not city:
        return Response({'results': [], 'total': 0, 'page': 1, 'pages': 1, 'pageSize': 6})
    destination = presenters.resolve_destination(city)
    qs = Hotel.objects.none()
    if destination:
        qs = (
            Hotel.objects.filter(active=True, destination=destination)
            .select_related('destination')
            .order_by('price_per_night')
        )
    return _paginate(request, qs, presenters.hotel_item)


@extend_schema(tags=['Search'], responses={200: TrainListResponse}, summary='Search train journeys.')
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def trains(request):
    frm = request.GET.get('from')
    to = request.GET.get('to')
    date = request.GET.get('date')
    if not frm or not to:
        return Response({'results': []})
    origin = presenters.resolve_destination(frm)
    destination = presenters.resolve_destination(to)
    if not (origin and destination):
        return Response({'results': []})
    qs = (
        TrainRoute.objects.filter(active=True, origin=origin, destination=destination)
        .select_related('origin', 'destination')
        .order_by('base_price')
    )
    return Response({'results': [presenters.train_item(r, date) for r in qs]})


@extend_schema(tags=['Search'], responses={200: BusListResponse}, summary='Search bus journeys.')
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def buses(request):
    frm = request.GET.get('from')
    to = request.GET.get('to')
    date = request.GET.get('date')
    if not frm or not to:
        return Response({'results': []})
    origin = presenters.resolve_destination(frm)
    destination = presenters.resolve_destination(to)
    if not (origin and destination):
        return Response({'results': []})
    qs = (
        BusRoute.objects.filter(active=True, origin=origin, destination=destination)
        .select_related('origin', 'destination')
        .order_by('base_price')
    )
    return Response({'results': [presenters.bus_item(r, date) for r in qs]})


@extend_schema(tags=['Search'], responses={200: CarPageResponse}, summary='Search car rentals by city (paginated).')
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def cars(request):
    city = request.GET.get('city') or request.GET.get('destination')
    if not city:
        return Response({'results': [], 'total': 0, 'page': 1, 'pages': 1, 'pageSize': 6})
    destination = presenters.resolve_destination(city)
    qs = CarRental.objects.none()
    if destination:
        qs = (
            CarRental.objects.filter(active=True, destination=destination)
            .select_related('car_model', 'destination')
            .order_by('price_per_day')
        )
    return _paginate(request, qs, presenters.car_item)


@extend_schema(tags=['Search'], operation_id='list_destinations', responses={200: DestinationListResponse}, summary='List featured destinations.')
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def destinations(request):
    qs = Destination.objects.filter(featured=True).order_by('city')
    return Response({'destinations': [presenters.destination_item(d) for d in qs]})


@extend_schema(
    tags=['Search'],
    operation_id='revalidate_offer',
    responses={200: OfferResponse},
    summary='Revalidate a single offer (fresh price + availability).',
)
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def revalidate_offer(request, offer_id):
    offer = offers.get_offer(offer_id, date=request.GET.get('date'))
    if offer is None:
        return Response({'error': 'Offer not found or no longer available'}, status=404)
    return Response({'offer': offer})
