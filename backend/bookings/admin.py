from django.contrib import admin

from .models import Booking, Payment


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0
    readonly_fields = ('created_at',)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'type', 'user', 'status', 'total_price', 'created_at')
    list_filter = ('type', 'status')
    search_fields = ('user__email', 'user__name')
    date_hierarchy = 'created_at'
    inlines = [PaymentInline]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('id', 'booking', 'provider', 'amount', 'currency', 'status', 'created_at')
    list_filter = ('provider', 'status')
    search_fields = ('reference', 'booking__user__email')
