from django.urls import path

from . import views

urlpatterns = [
    path('health', views.health),
    path('providers', views.providers_status),
    path('currency/rates', views.currency_rates),
    path('currency/currencies', views.currencies),
    path('weather', views.weather),
    path('flights/live', views.live_flights),
]
