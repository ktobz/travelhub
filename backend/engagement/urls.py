from django.urls import path

from . import views

urlpatterns = [
    path('newsletter/subscribe', views.newsletter_subscribe),
    path('contact', views.contact),
    path('giftcards', views.giftcard_purchase),
    path('giftcards/<str:code>', views.giftcard_detail),
    path('giftcards/<str:code>/redeem', views.giftcard_redeem),
]
