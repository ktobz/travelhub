from django.urls import path

from . import views

urlpatterns = [
    path('auth/register', views.register),
    path('auth/login', views.login),
    path('auth/refresh', views.refresh_access_token),
    path('auth/logout', views.logout),
    path('auth/me', views.me),
    path('auth/social-complete', views.social_complete),
    path('auth/exchange', views.exchange),
    path('auth/social-providers', views.social_providers),
    path('auth/google', views.google_auth_start),
    path('auth/google/', views.google_auth_start),
    path('auth/google/callback', views.google_auth_callback),
    path('auth/google/callback/', views.google_auth_callback),
    path('users/<str:user_id>', views.user_detail),
    path('users/<str:user_id>/bookings', views.get_user_bookings),
]
