from django.urls import path

from . import views

urlpatterns = [
    path('search/flights', views.flights),
    path('search/hotels', views.hotels),
    path('search/trains', views.trains),
    path('search/buses', views.buses),
    path('search/cars', views.cars),
    path('destinations', views.destinations),
    path('offers/<str:offer_id>', views.revalidate_offer),
]
