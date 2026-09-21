import secrets
import string
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import ContactMessage, GiftCard, GiftCardTransaction, NewsletterSubscriber

_ALPHABET = string.ascii_uppercase + string.digits


def generate_gift_card_code():
    block = lambda: ''.join(secrets.choice(_ALPHABET) for _ in range(4))
    return f'TH-{block()}-{block()}'


class NewsletterSubscribeSerializer(serializers.Serializer):
    email = serializers.EmailField()
    source = serializers.CharField(required=False, default='website', max_length=60)

    def create(self, validated_data):
        subscriber, created = NewsletterSubscriber.objects.get_or_create(
            email=validated_data['email'].lower(),
            defaults={'source': validated_data.get('source', 'website')},
        )
        if not created and not subscriber.is_active:
            subscriber.is_active = True
            subscriber.save(update_fields=['is_active', 'updated_at'])
        return subscriber


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ('id', 'name', 'email', 'subject', 'message', 'status', 'created_at')
        read_only_fields = ('id', 'status', 'created_at')


class GiftCardSerializer(serializers.ModelSerializer):
    class Meta:
        model = GiftCard
        fields = (
            'id', 'code', 'initial_amount', 'balance', 'currency', 'recipient_name',
            'recipient_email', 'sender_name', 'message', 'status', 'expires_at', 'created_at',
        )
        read_only_fields = ('id', 'code', 'balance', 'status', 'created_at')


class GiftCardPurchaseSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal('10'))
    currency = serializers.CharField(required=False, default='USD', max_length=3)
    recipient_name = serializers.CharField(required=False, allow_blank=True, max_length=160)
    recipient_email = serializers.EmailField(required=False, allow_blank=True)
    sender_name = serializers.CharField(required=False, allow_blank=True, max_length=160)
    message = serializers.CharField(required=False, allow_blank=True)

    @transaction.atomic
    def create(self, validated_data):
        amount = validated_data['amount']
        card = GiftCard.objects.create(
            code=generate_gift_card_code(),
            initial_amount=amount,
            balance=amount,
            currency=validated_data.get('currency', 'USD').upper(),
            recipient_name=validated_data.get('recipient_name', ''),
            recipient_email=validated_data.get('recipient_email', ''),
            sender_name=validated_data.get('sender_name', ''),
            message=validated_data.get('message', ''),
        )
        GiftCardTransaction.objects.create(gift_card=card, kind='issue', amount=amount)
        return card


class GiftCardRedeemSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal('0.01'))
    reference = serializers.CharField(required=False, allow_blank=True, max_length=64)
