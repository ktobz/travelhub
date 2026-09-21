from django.urls import path

from . import views

urlpatterns = [
    path('deals', views.list_deals),
    path('deals/<str:deal_id>', views.deal_detail),
]
