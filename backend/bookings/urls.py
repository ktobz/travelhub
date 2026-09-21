from django.urls import path

from . import views

urlpatterns = [
    path('bookings', views.booking_collection),
    path('bookings/<str:booking_id>', views.booking_detail),
]
