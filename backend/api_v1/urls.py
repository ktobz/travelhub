from django.urls import include, path

from . import views

urlpatterns = [
    path('airports/', views.airports),
    path('search/', views.search),
    path('deals/', views.deals),
    path('deals/<str:deal_id>/', views.deal_detail),

    path('holds/', views.holds),
    path('holds/<int:pk>/', views.hold_detail),

    path('support/tickets/', views.support_tickets),
    path('alerts/', views.alerts),

    path('geo/pins/', views.geo_pins),

    path('bookings/<int:booking_id>/refund/', views.refund_booking),

    path('admin/overview/', views.admin_overview),
    path('webhooks/payment/', views.payment_webhook),

    path('docs/', views.docs),
    path('health/', views.health),

    # Versioned aliases for the existing auth + booking routers.
    path('', include('accounts.urls')),
    path('', include('bookings.urls')),
]
