from rest_framework import serializers

from .models import AuditLog, FareAlert, Hold, SupportTicket


class HoldSerializer(serializers.ModelSerializer):
    offerId = serializers.CharField(source='offer_id')
    expiresAt = serializers.DateTimeField(source='expires_at', read_only=True)
    unitPrice = serializers.FloatField(source='unit_price', read_only=True)
    isActive = serializers.BooleanField(source='is_active', read_only=True)
    totalPrice = serializers.SerializerMethodField()

    class Meta:
        model = Hold
        fields = (
            'id', 'offerId', 'kind', 'currency', 'unitPrice', 'quantity', 'totalPrice',
            'details', 'status', 'expiresAt', 'isActive', 'created_at',
        )
        read_only_fields = ('id', 'status', 'expiresAt', 'isActive', 'created_at', 'totalPrice')

    def get_totalPrice(self, obj):
        return float(obj.unit_price) * obj.quantity


class HoldCreateSerializer(serializers.Serializer):
    offerId = serializers.CharField()
    quantity = serializers.IntegerField(required=False, min_value=1, max_value=9, default=1)
    details = serializers.JSONField(required=False)
    sessionKey = serializers.CharField(required=False, allow_blank=True, max_length=64)


class SupportTicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportTicket
        fields = ('id', 'reference', 'name', 'email', 'subject', 'category', 'message', 'status', 'priority', 'created_at')
        read_only_fields = ('id', 'reference', 'status', 'priority', 'created_at')


class SupportTicketCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    email = serializers.EmailField()
    subject = serializers.CharField(max_length=200)
    category = serializers.CharField(required=False, default='general', max_length=40)
    message = serializers.CharField()
    priority = serializers.ChoiceField(
        required=False, default='normal', choices=['low', 'normal', 'high', 'urgent']
    )


class FareAlertSerializer(serializers.ModelSerializer):
    class Meta:
        model = FareAlert
        fields = (
            'id', 'email', 'origin', 'destination', 'depart_date', 'max_price',
            'currency', 'channel', 'is_active', 'created_at',
        )
        read_only_fields = ('id', 'is_active', 'created_at')


class FareAlertCreateSerializer(serializers.Serializer):
    email = serializers.EmailField()
    origin = serializers.CharField(required=False, allow_blank=True, max_length=8)
    destination = serializers.CharField(required=False, allow_blank=True, max_length=8)
    depart_date = serializers.DateField(required=False, allow_null=True)
    max_price = serializers.DecimalField(required=False, allow_null=True, max_digits=10, decimal_places=2)
    currency = serializers.CharField(required=False, default='USD', max_length=3)
    channel = serializers.CharField(required=False, default='email', max_length=20)


class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = ('id', 'action', 'entity', 'entity_id', 'metadata', 'ip_address', 'created_at')
