"""Integration domain: cached third-party data and an external API call log."""

from django.db import models

from catalog.models import TimeStampedModel


class CurrencyRate(TimeStampedModel):
    """A cached FX rate sourced from a provider (e.g. Frankfurter)."""

    base = models.CharField(max_length=3, db_index=True)
    quote = models.CharField(max_length=3, db_index=True)
    rate = models.DecimalField(max_digits=18, decimal_places=8)
    rate_date = models.DateField(db_index=True)
    source = models.CharField(max_length=40, default='frankfurter')

    class Meta:
        ordering = ['-rate_date']
        constraints = [
            models.UniqueConstraint(
                fields=['base', 'quote', 'rate_date'], name='uniq_fx_base_quote_date'
            ),
        ]

    def __str__(self):
        return f'{self.base}/{self.quote} = {self.rate} ({self.rate_date})'


class ExternalApiLog(TimeStampedModel):
    """Lightweight audit trail for outbound third-party API calls."""

    provider = models.CharField(max_length=40, db_index=True)
    endpoint = models.CharField(max_length=255, blank=True)
    status_code = models.PositiveSmallIntegerField(null=True, blank=True)
    success = models.BooleanField(default=True, db_index=True)
    latency_ms = models.PositiveIntegerField(null=True, blank=True)
    error = models.CharField(max_length=400, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['provider', 'success'], name='integrations_apilog_idx')]

    def __str__(self):
        return f'{self.provider} {"ok" if self.success else "fail"} ({self.status_code})'
