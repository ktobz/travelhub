"""Engagement domain: newsletter, contact messages and gift cards."""

from django.core.validators import MinValueValidator
from django.db import models

from catalog.models import TimeStampedModel


class NewsletterSubscriber(TimeStampedModel):
    """An email address subscribed to the newsletter."""

    email = models.EmailField(unique=True)
    source = models.CharField(max_length=60, default='website')
    is_active = models.BooleanField(default=True, db_index=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.email


class ContactMessage(TimeStampedModel):
    """A message submitted through the support / contact form."""

    class Status(models.TextChoices):
        NEW = 'new', 'New'
        IN_PROGRESS = 'in_progress', 'In Progress'
        RESOLVED = 'resolved', 'Resolved'
        SPAM = 'spam', 'Spam'

    name = models.CharField(max_length=160)
    email = models.EmailField()
    subject = models.CharField(max_length=200, blank=True)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW, db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} <{self.email}> - {self.subject or "No subject"}'


class GiftCard(TimeStampedModel):
    """A purchasable gift card with a redeemable balance."""

    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        REDEEMED = 'redeemed', 'Redeemed'
        EXPIRED = 'expired', 'Expired'
        CANCELLED = 'cancelled', 'Cancelled'

    code = models.CharField(max_length=20, unique=True)
    initial_amount = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    balance = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    recipient_name = models.CharField(max_length=160, blank=True)
    recipient_email = models.EmailField(blank=True)
    sender_name = models.CharField(max_length=160, blank=True)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE, db_index=True)
    expires_at = models.DateField(null=True, blank=True)
    purchased_by = models.ForeignKey(
        'accounts.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='gift_cards'
    )

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.CheckConstraint(condition=models.Q(balance__gte=0), name='giftcard_balance_gte_0'),
        ]

    def __str__(self):
        return f'{self.code} ({self.currency} {self.balance})'


class GiftCardTransaction(TimeStampedModel):
    """An immutable ledger entry for a gift card (issue / redeem)."""

    class Kind(models.TextChoices):
        ISSUE = 'issue', 'Issue'
        REDEEM = 'redeem', 'Redeem'
        REFUND = 'refund', 'Refund'

    gift_card = models.ForeignKey(GiftCard, on_delete=models.CASCADE, related_name='transactions')
    kind = models.CharField(max_length=20, choices=Kind.choices)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    reference = models.CharField(max_length=64, blank=True, db_index=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.kind} {self.amount} -> {self.gift_card.code}'
