from django.contrib import admin

from .models import ContactMessage, GiftCard, GiftCardTransaction, NewsletterSubscriber


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ('email', 'source', 'is_active', 'created_at')
    list_filter = ('is_active', 'source')
    search_fields = ('email',)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'subject', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('name', 'email', 'subject', 'message')
    readonly_fields = ('ip_address',)


class GiftCardTransactionInline(admin.TabularInline):
    model = GiftCardTransaction
    extra = 0
    readonly_fields = ('created_at',)


@admin.register(GiftCard)
class GiftCardAdmin(admin.ModelAdmin):
    list_display = ('code', 'balance', 'currency', 'status', 'recipient_email', 'expires_at', 'created_at')
    list_filter = ('status', 'currency')
    search_fields = ('code', 'recipient_email', 'sender_name')
    inlines = [GiftCardTransactionInline]
