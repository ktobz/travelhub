from django.urls import path

from . import views

urlpatterns = [
    path('hotels/<int:hotel_id>', views.hotel_detail),
    path('destinations/<str:code>', views.destination_detail),
]
