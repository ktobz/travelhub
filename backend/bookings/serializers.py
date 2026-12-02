from rest_framework import serializers

from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    totalPrice = serializers.FloatField(source='total_price', required=False)
    userId = serializers.IntegerField(source='user_id', read_only=True)
    idempotencyKey = serializers.CharField(source='idempotency_key', required=False, allow_null=True)

    class Meta:
        model = Booking
        fields = (
            'id', 'userId', 'type', 'details', 'status',
            'payment', 'totalPrice', 'idempotencyKey', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'status', 'created_at', 'updated_at')
