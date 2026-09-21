from django.db import transaction
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.throttling import WriteThrottle
from .models import GiftCard, GiftCardTransaction
from .serializers import (
    ContactMessageSerializer,
    GiftCardPurchaseSerializer,
    GiftCardRedeemSerializer,
    GiftCardSerializer,
    NewsletterSubscribeSerializer,
)

MessageResponse = inline_serializer('EngagementMessage', fields={'message': serializers.CharField()})
SubscribeResponse = inline_serializer('SubscribeResponse', fields={
    'message': serializers.CharField(), 'email': serializers.EmailField(),
})
GiftCardResponse = inline_serializer('GiftCardResponse', fields={'giftcard': GiftCardSerializer()})


def _client_ip(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


@extend_schema(
    tags=['Engagement'],
    request=NewsletterSubscribeSerializer,
    responses={201: SubscribeResponse, 200: SubscribeResponse},
    summary='Subscribe an email to the newsletter.',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([WriteThrottle])
def newsletter_subscribe(request):
    serializer = NewsletterSubscribeSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    subscriber = serializer.save()
    return Response(
        {'message': 'Subscribed successfully', 'email': subscriber.email},
        status=200,
    )


@extend_schema(
    tags=['Engagement'],
    request=ContactMessageSerializer,
    responses={201: ContactMessageSerializer},
    summary='Submit a support / contact message.',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([WriteThrottle])
def contact(request):
    serializer = ContactMessageSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    message = serializer.save(ip_address=_client_ip(request))
    return Response(ContactMessageSerializer(message).data, status=201)


@extend_schema(
    tags=['Engagement'],
    request=GiftCardPurchaseSerializer,
    responses={201: GiftCardResponse},
    summary='Purchase a gift card.',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([WriteThrottle])
def giftcard_purchase(request):
    serializer = GiftCardPurchaseSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    card = serializer.save()
    user = request.user if request.user.is_authenticated else None
    if user is not None:
        card.purchased_by = user
        card.save(update_fields=['purchased_by', 'updated_at'])
    return Response({'giftcard': GiftCardSerializer(card).data}, status=201)


@extend_schema(tags=['Engagement'], responses={200: GiftCardResponse}, summary='Look up a gift card by code.')
@api_view(['GET'])
@permission_classes([AllowAny])
def giftcard_detail(request, code):
    try:
        card = GiftCard.objects.get(code__iexact=code)
    except GiftCard.DoesNotExist:
        return Response({'error': 'Gift card not found'}, status=404)
    return Response({'giftcard': GiftCardSerializer(card).data})


@extend_schema(
    tags=['Engagement'],
    request=GiftCardRedeemSerializer,
    responses={200: GiftCardResponse},
    summary='Redeem an amount from a gift card.',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([WriteThrottle])
def giftcard_redeem(request, code):
    serializer = GiftCardRedeemSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    amount = serializer.validated_data['amount']

    with transaction.atomic():
        try:
            card = GiftCard.objects.select_for_update().get(code__iexact=code)
        except GiftCard.DoesNotExist:
            return Response({'error': 'Gift card not found'}, status=404)

        if card.status != GiftCard.Status.ACTIVE:
            return Response({'error': f'Gift card is {card.status}'}, status=400)
        if card.balance < amount:
            return Response({'error': 'Insufficient gift card balance'}, status=400)

        card.balance = card.balance - amount
        if card.balance == 0:
            card.status = GiftCard.Status.REDEEMED
        card.save(update_fields=['balance', 'status', 'updated_at'])

        GiftCardTransaction.objects.create(
            gift_card=card, kind='redeem', amount=amount,
            reference=serializer.validated_data.get('reference', ''),
        )

    return Response({'giftcard': GiftCardSerializer(card).data})
