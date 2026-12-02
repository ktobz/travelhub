"""API v1 domain models: inventory holds, support tickets, fare alerts, audit log."""

from django.conf import settings
from django.db import models
from django.utils import timezone

from catalog.models import TimeStampedModel


class Hold(TimeStampedModel):
    """A short-lived reservation that stops double-booking while paying."""

    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        RELEASED = 'released', 'Released'
        CONSUMED = 'consumed', 'Consumed'
        EXPIRED = 'expired', 'Expired'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='holds',
    )
    session_key = models.CharField(max_length=64, blank=True, db_index=True)
    offer_id = models.CharField(max_length=64, db_index=True)
    kind = models.CharField(max_length=20, default='flight')
    currency = models.CharField(max_length=3, default='USD')
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    quantity = models.PositiveSmallIntegerField(default=1)
    details = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE, db_index=True)
    expires_at = models.DateTimeField(db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'expires_at'], name='api_v1_hold_status_exp_idx'),
            models.Index(fields=['user', '-created_at'], name='api_v1_hold_user_idx'),
        ]

    def __str__(self):
        return f'{self.offer_id} ({self.status})'

    @property
    def is_active(self):
        return self.status == self.Status.ACTIVE and self.expires_at > timezone.now()


class SupportTicket(TimeStampedModel):
    class Status(models.TextChoices):
        NEW = 'new', 'New'
        OPEN = 'open', 'Open'
        PENDING = 'pending', 'Pending'
        RESOLVED = 'resolved', 'Resolved'
        CLOSED = 'closed', 'Closed'

    class Priority(models.TextChoices):
        LOW = 'low', 'Low'
        NORMAL = 'normal', 'Normal'
        HIGH = 'high', 'High'
        URGENT = 'urgent', 'Urgent'

    reference = models.CharField(max_length=24, unique=True, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='support_tickets'
    )
    name = models.CharField(max_length=160)
    email = models.EmailField(db_index=True)
    subject = models.CharField(max_length=200)
    category = models.CharField(max_length=40, default='general', db_index=True)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW, db_index=True)
    priority = models.CharField(max_length=20, choices=Priority.choices, default=Priority.NORMAL)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.reference}: {self.subject}'


class FareAlert(TimeStampedModel):
    email = models.EmailField(db_index=True)
    origin = models.CharField(max_length=8, blank=True)
    destination = models.CharField(max_length=8, blank=True)
    depart_date = models.DateField(null=True, blank=True)
    max_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=3, default='USD')
    channel = models.CharField(max_length=20, default='email')
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['email', 'origin', 'destination', 'depart_date'],
                name='uniq_fare_alert_route',
            ),
        ]

    def __str__(self):
        return f'{self.email} {self.origin}->{self.destination}'


class AuditLog(TimeStampedModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='audit_logs'
    )
    action = models.CharField(max_length=60, db_index=True)
    entity = models.CharField(max_length=60, blank=True)
    entity_id = models.CharField(max_length=64, blank=True, db_index=True)
    metadata = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.action} {self.entity}#{self.entity_id}'
