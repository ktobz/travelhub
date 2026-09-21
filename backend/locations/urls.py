from django.urls import path

from . import views

urlpatterns = [
    path('locations/search', views.search),
]
