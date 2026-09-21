"""Deals API — ORM-backed over ``catalog.Deal`` with pagination and filtering."""

from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response

from catalog.models import Deal
from config.throttling import SearchThrottle
from search.presenters import money

_ICONS = {'flight': 'Plane', 'hotel': 'Hotel', 'car': 'Car', 'package': 'Sparkles'}


def _int_param(request, name, default):
    try:
        return int(request.GET.get(name, default))
    except (TypeError, ValueError):
        return default


def deal_item(deal):
    return {
        'id': deal.id,
        'title': deal.title,
        'slug': deal.slug,
        'description': deal.description,
        'category': deal.category,
        'icon': _ICONS.get(deal.category, 'Sparkles'),
        'discount': f'{deal.discount_percent}% OFF' if deal.discount_percent else 'SPECIAL',
        'originalPrice': money(deal.original_price),
        'discountedPrice': money(deal.discounted_price),
        'price': float(deal.discounted_price),
        'currency': deal.currency,
        'image': deal.image,
        'rating': float(deal.rating),
        'validUntil': deal.valid_until.isoformat() if deal.valid_until else '',
        'bookings': deal.bookings_count,
        'details': deal.details or {},
        'destination': deal.destination.city if deal.destination else None,
    }


DealResult = inline_serializer('DealOffer', fields={
    'id': serializers.IntegerField(), 'title': serializers.CharField(),
    'slug': serializers.CharField(), 'description': serializers.CharField(),
    'category': serializers.CharField(), 'icon': serializers.CharField(),
    'discount': serializers.CharField(), 'originalPrice': serializers.CharField(),
    'discountedPrice': serializers.CharField(), 'price': serializers.FloatField(),
    'currency': serializers.CharField(), 'image': serializers.CharField(),
    'rating': serializers.FloatField(), 'validUntil': serializers.CharField(),
    'bookings': serializers.IntegerField(), 'details': serializers.JSONField(),
    'destination': serializers.CharField(allow_null=True),
})
DealPageResponse = inline_serializer('DealPage', fields={
    'deals': serializers.ListField(child=DealResult),
    'total': serializers.IntegerField(), 'page': serializers.IntegerField(),
    'pages': serializers.IntegerField(), 'pageSize': serializers.IntegerField(),
})
DealDetailResponse = inline_serializer('DealDetailResponse', fields={'deal': DealResult})


@extend_schema(
    tags=['Deals'],
    operation_id='list_deals',
    responses={200: DealPageResponse},
    summary='List travel deals, optionally filtered by category.',
)
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def list_deals(request):
    qs = Deal.objects.filter(active=True).select_related('destination')
    category = request.GET.get('category')
    if category:
        qs = qs.filter(category=category)

    page = max(1, _int_param(request, 'page', 1))
    page_size = min(48, max(1, _int_param(request, 'pageSize', 6)))
    total = qs.count()
    pages = max(1, (total + page_size - 1) // page_size)
    page = min(page, pages)
    start = (page - 1) * page_size

    return Response({
        'deals': [deal_item(d) for d in qs[start:start + page_size]],
        'total': total, 'page': page, 'pages': pages, 'pageSize': page_size,
    })


@extend_schema(tags=['Deals'], operation_id='retrieve_deal', responses={200: DealDetailResponse}, summary='Get a single deal by id.')
@api_view(['GET'])
@throttle_classes([SearchThrottle])
def deal_detail(request, deal_id):
    try:
        deal = Deal.objects.select_related('destination').get(pk=deal_id, active=True)
    except (Deal.DoesNotExist, ValueError, TypeError):
        return Response({'error': 'Deal not found'}, status=404)
    return Response({'deal': deal_item(deal)})
