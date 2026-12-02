from django.conf import settings
from django.db import models


class Booking(models.Model):
    TYPE_CHOICES = [
        ('flight', 'flight'),
        ('hotel', 'hotel'),
        ('train', 'train'),
        ('bus', 'bus'),
        ('car', 'car'),
        ('deal', 'deal'),
    ]
    STATUS_CHOICES = [
        ('pending', 'pending'),
        ('confirmed', 'confirmed'),
        ('cancelled', 'cancelled'),
        ('completed', 'completed'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='bookings',
    )
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    details = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment = models.JSONField(default=dict, blank=True)
    total_price = models.FloatField()
    idempotency_key = models.CharField(max_length=64, null=True, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at'], name='bookings_user_created_idx'),
            models.Index(fields=['status'], name='bookings_status_idx'),
            models.Index(fields=['type'], name='bookings_type_idx'),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'idempotency_key'],
                condition=models.Q(idempotency_key__isnull=False),
                name='uniq_booking_user_idempotency',
            ),
        ]

    def __str__(self):
        return f'{self.type} booking for {self.user_id}'


class Payment(models.Model):
    """An immutable payment record attached to a booking."""

    class Provider(models.TextChoices):
        CARD = 'card', 'Credit/Debit Card'
        PAYPAL = 'paypal', 'PayPal'
        BANK = 'bank', 'Bank Transfer'
        APPLE_PAY = 'applepay', 'Apple Pay'
        GOOGLE_PAY = 'googlepay', 'Google Pay'

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        COMPLETED = 'completed', 'Completed'
        FAILED = 'failed', 'Failed'
        REFUNDED = 'refunded', 'Refunded'

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='payments')
    provider = models.CharField(max_length=20, choices=Provider.choices)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    reference = models.CharField(max_length=64, blank=True, db_index=True)
    raw = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['booking', 'status'], name='payments_booking_status_idx')]

    def __str__(self):
        return f'{self.provider} {self.amount} {self.status}'
