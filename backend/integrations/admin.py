from django.contrib import admin

from .models import CurrencyRate, ExternalApiLog


@admin.register(CurrencyRate)
class CurrencyRateAdmin(admin.ModelAdmin):
    list_display = ('base', 'quote', 'rate', 'rate_date', 'source')
    list_filter = ('base', 'quote', 'source')
    search_fields = ('base', 'quote')
    date_hierarchy = 'rate_date'


@admin.register(ExternalApiLog)
class ExternalApiLogAdmin(admin.ModelAdmin):
    list_display = ('provider', 'endpoint', 'status_code', 'success', 'latency_ms', 'created_at')
    list_filter = ('provider', 'success')
    search_fields = ('provider', 'endpoint', 'error')
