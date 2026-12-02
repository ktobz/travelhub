from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularJSONAPIView,
    SpectacularSwaggerView,
)

from accounts.views import google_auth_callback

urlpatterns = [
    path('admin/', admin.site.urls),

    # Google OAuth callback alias (supports legacy allauth redirect URI if configured)
    path('accounts/google/login/callback/', google_auth_callback),
    path('accounts/google/login/callback', google_auth_callback),

    # django-allauth (email/social account flows + OAuth redirect endpoints)
    path('accounts/', include('allauth.urls')),

    # OpenAPI / Swagger documentation
    path('api-docs.json', SpectacularJSONAPIView.as_view(), name='schema-json'),
    path('api-docs', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/schema', SpectacularAPIView.as_view(), name='schema'),

    # Versioned public API (preferred surface for the frontend).
    path('api/v1/', include('api_v1.urls')),

    # Application REST API (all endpoints live under /api/)
    path('api/', include('accounts.urls')),
    path('api/', include('bookings.urls')),
    path('api/', include('catalog.urls')),
    path('api/', include('content.urls')),
    path('api/', include('engagement.urls')),
    path('api/', include('integrations.urls')),
    path('api/', include('search.urls')),
    path('api/', include('deals.urls')),
    path('api/', include('locations.urls')),
]
