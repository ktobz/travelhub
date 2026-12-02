import base64
import json
import logging
import urllib.parse
import uuid

import requests
from django.conf import settings
from django.core.cache import cache
from django.shortcuts import redirect
from django.views.decorators.csrf import csrf_exempt

logger = logging.getLogger(__name__)
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers, status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from bookings.models import Booking
from bookings.serializers import BookingSerializer
from config.throttling import AuthThrottle
from .jwt import access_token_for_user, get_tokens_for_user
from .models import User
from .serializers import (
    ExchangeSerializer,
    LoginSerializer,
    RegisterSerializer,
    build_public_user,
)

# ─── Inline schema serializers (for OpenAPI request/response docs) ───────────
PublicUser = inline_serializer(
    'PublicUser',
    fields={
        'id': serializers.IntegerField(),
        'name': serializers.CharField(),
        'email': serializers.EmailField(),
        'avatar': serializers.URLField(allow_null=True),
        'isStaff': serializers.BooleanField(),
    },
)

AuthResponse = inline_serializer(
    'AuthResponse',
    fields={
        'message': serializers.CharField(),
        'token': serializers.CharField(),
        'refreshToken': serializers.CharField(),
        'user': PublicUser,
    },
)
RefreshRequest = inline_serializer(
    'RefreshRequest',
    fields={
        'refreshToken': serializers.CharField(required=False),
        'refresh': serializers.CharField(required=False),
    },
)
RefreshResponse = inline_serializer(
    'RefreshResponse',
    fields={
        'token': serializers.CharField(),
        'refreshToken': serializers.CharField(),
    },
)

UserResponse = inline_serializer('UserResponse', fields={'user': PublicUser})
UserUpdateRequest = inline_serializer('UserUpdateRequest', fields={
    'name': serializers.CharField(required=False),
    'avatar': serializers.URLField(required=False, allow_null=True),
    'preferences': serializers.JSONField(required=False),
})
UserUpdateResponse = inline_serializer('UserUpdateResponse', fields={
    'message': serializers.CharField(),
    'user': PublicUser,
})
UserBookingsResponse = inline_serializer(
    'UserBookingsResponse', fields={'bookings': BookingSerializer(many=True)}
)
ProvidersResponse = inline_serializer(
    'ProvidersResponse',
    fields={'providers': serializers.DictField(child=serializers.JSONField())},
)
MessageResponse = inline_serializer('LogoutResponse', fields={'message': serializers.CharField()})


def _error(message, code=400):
    return Response({'error': message}, status=code)


@extend_schema(
    tags=['Auth'],
    request=RegisterSerializer,
    responses={201: AuthResponse},
    summary='Register a new account',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def register(request):
    name = (request.data.get('name') or '').strip()
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''

    if not name or not email or not password:
        return _error('Name, email, and password are required', 400)
    if len(password) < 6:
        return _error('Password must be at least 6 characters', 400)
    if User.objects.filter(email__iexact=email).exists():
        return _error('User already exists', 400)

    user = User.objects.create_user(email=email, password=password, name=name)
    tokens = get_tokens_for_user(user)

    return Response({
        'message': 'User registered successfully',
        'token': tokens['access'],
        'refreshToken': tokens['refresh'],
        'user': build_public_user(user),
    }, status=201)


@extend_schema(
    tags=['Auth'],
    request=LoginSerializer,
    responses={200: AuthResponse},
    summary='Log in with email and password',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def login(request):
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''

    if not email or not password:
        return _error('Email and password are required', 400)

    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return _error('Invalid credentials', 401)

    if not user.check_password(password):
        return _error('Invalid credentials', 401)

    tokens = get_tokens_for_user(user)
    return Response({
        'message': 'Login successful',
        'token': tokens['access'],
        'refreshToken': tokens['refresh'],
        'user': build_public_user(user),
    })


@extend_schema(
    tags=['Auth'],
    request=RefreshRequest,
    responses={200: RefreshResponse},
    summary='Exchange a refresh token for a new access token',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def refresh_access_token(request):
    raw = (request.data.get('refreshToken') or request.data.get('refresh') or '').strip()
    if not raw:
        return _error('refreshToken is required', 400)
    try:
        refresh = RefreshToken(raw)
        access = str(refresh.access_token)
    except TokenError:
        return _error('Invalid or expired refresh token', 401)
    return Response({'token': access, 'refreshToken': raw})


@extend_schema(tags=['Auth'], request=None, responses={200: MessageResponse}, summary='Log out')
@api_view(['POST'])
@permission_classes([AllowAny])
def logout(request):
    return Response({'message': 'Logout successful'})


@extend_schema(
    tags=['Auth'],
    responses={200: UserResponse},
    summary='Get the current authenticated user',
    auth=[{'jwtAuth': []}],
)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    return Response({
        'user': build_public_user(request.user, include_bookings=True, include_preferences=True),
    })


@extend_schema(
    tags=['Users'],
    methods=['GET'],
    responses={200: UserResponse},
    summary='Get a user profile',
)
@extend_schema(
    tags=['Users'],
    methods=['PUT'],
    request=UserUpdateRequest,
    responses={200: UserUpdateResponse},
    summary='Update a user profile',
)
@extend_schema(
    tags=['Users'],
    methods=['DELETE'],
    responses={200: MessageResponse},
    summary='Delete the authenticated user account',
)
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([AllowAny])
def user_detail(request, user_id):
    user = _get_user_or_none(user_id)
    if user is None:
        return _error('User not found', 404)

    if request.method == 'GET':
        return Response({
            'user': build_public_user(user, include_bookings=True, include_preferences=True),
        })

    if not request.user.is_authenticated:
        return _error('Authentication credentials were not provided.', 401)
    if user.id != request.user.id and not request.user.is_staff:
        return _error('Not authorized to update this user', 403)

    if request.method == 'DELETE':
        if user.id != request.user.id and not request.user.is_staff:
            return _error('Not authorized to delete this user', 403)
        user.delete()
        return Response({'message': 'Account deleted'})

    name = request.data.get('name')
    avatar = request.data.get('avatar')
    preferences = request.data.get('preferences')

    if name:
        user.name = name
    if avatar:
        user.avatar = avatar
    if isinstance(preferences, dict):
        user.preferences = {**(user.preferences or {}), **preferences}

    user.save()

    return Response({
        'message': 'User updated successfully',
        'user': build_public_user(user, include_preferences=True),
    })


@extend_schema(
    tags=['Users'],
    responses={200: UserBookingsResponse},
    summary='List a user\'s bookings',
)
@api_view(['GET'])
@permission_classes([AllowAny])
def get_user_bookings(request, user_id):
    user = _get_user_or_none(user_id)
    if user is None:
        return _error('User not found', 404)
    bookings = user.bookings.order_by('-created_at')
    return Response({'bookings': BookingSerializer(bookings, many=True).data})


@csrf_exempt
def social_complete(request):
    if not request.user or not request.user.is_authenticated:
        return redirect(f"{settings.FRONTEND_URL}/auth/social-callback?error=OAuthSignin")

    code = uuid.uuid4().hex
    cache.set(f'social_login_{code}', {
        'token': access_token_for_user(request.user),
        'user': build_public_user(request.user),
    }, 120)

    return redirect(f"{settings.FRONTEND_URL}/auth/social-callback?code={code}")


@extend_schema(
    tags=['Auth'],
    request=ExchangeSerializer,
    responses={200: AuthResponse},
    summary='Exchange a one-time social-login code for a JWT',
)
@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def exchange(request):
    code = request.data.get('code') or ''
    payload = cache.get(f'social_login_{code}')
    if not payload:
        return _error('Invalid or expired code', 400)
    cache.delete(f'social_login_{code}')
    return Response(payload)


@csrf_exempt
def google_auth_start(request):
    """
    Start route for server-side Google OAuth (Authorization Code flow).
    Redirects browser to Google's OAuth 2.0 authorization endpoint.
    Per GOOGLE_OAUTH_FIX_GUIDE.md Section 4.2.
    """
    client_id = (getattr(settings, 'GOOGLE_CLIENT_ID', '') or '').strip()
    client_secret = (getattr(settings, 'GOOGLE_CLIENT_SECRET', '') or '').strip()
    frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3001')

    if not client_id or not client_secret or client_id.startswith('your-') or client_secret.startswith('your-'):
        msg = (
            "Google Sign-In is not configured yet. "
            "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file, then restart the backend."
        )
        return redirect(f"{frontend_url}/auth/signin?error={urllib.parse.quote(msg)}")

    redirect_uri = getattr(
        settings,
        'GOOGLE_REDIRECT_URI',
        f"{getattr(settings, 'API_URL', 'http://localhost:5050')}/api/auth/google/callback",
    )

    params = {
        'client_id': client_id,
        'redirect_uri': redirect_uri,
        'response_type': 'code',
        'scope': 'openid email profile',
        'access_type': 'offline',
        'prompt': 'consent',
    }
    auth_url = f"https://accounts.google.com/o/oauth2/v2/auth?{urllib.parse.urlencode(params)}"
    return redirect(auth_url)


@csrf_exempt
def google_auth_callback(request):
    """
    Callback route for server-side Google OAuth (Authorization Code flow).
    Exchanges code for tokens, extracts user info without TLS cert verify gotcha,
    finds or creates user, and redirects to frontend with session.
    Per GOOGLE_OAUTH_FIX_GUIDE.md Section 4.3 & Section 7.
    """
    frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:3001')
    google_error = request.GET.get('error')
    if google_error:
        error_desc = request.GET.get('error_description') or google_error
        logger.error(f"Google OAuth error received: {error_desc}")
        return redirect(f"{frontend_url}/auth/signin?error={urllib.parse.quote(f'Google auth denied: {error_desc}')}")

    code = request.GET.get('code')
    if not code:
        return redirect(f"{frontend_url}/auth/signin?error={urllib.parse.quote('No authorization code received from Google')}")

    client_id = (getattr(settings, 'GOOGLE_CLIENT_ID', '') or '').strip()
    client_secret = (getattr(settings, 'GOOGLE_CLIENT_SECRET', '') or '').strip()
    redirect_uri = getattr(
        settings,
        'GOOGLE_REDIRECT_URI',
        f"{getattr(settings, 'API_URL', 'http://localhost:5050')}/api/auth/google/callback",
    )

    try:
        # 1. Exchange the one-time code for tokens
        token_endpoint = 'https://oauth2.googleapis.com/token'
        token_payload = {
            'code': code,
            'client_id': client_id,
            'client_secret': client_secret,
            'redirect_uri': redirect_uri,
            'grant_type': 'authorization_code',
        }
        token_res = requests.post(token_endpoint, data=token_payload, timeout=10)
        tokens_data = token_res.json()

        if token_res.status_code != 200:
            err_msg = tokens_data.get('error_description') or tokens_data.get('error') or token_res.text
            logger.error(f"Google token exchange failed ({token_res.status_code}): {err_msg}")
            return redirect(f"{frontend_url}/auth/signin?error={urllib.parse.quote(f'Google token exchange failed: {err_msg}')}")

        # 2. Decode id_token (JWT) locally to get user info (avoids TLS cert network errors per Section 7)
        id_token = tokens_data.get('id_token')
        email = ''
        name = ''
        avatar = ''
        google_id = ''

        if id_token and '.' in id_token:
            payload_b64 = id_token.split('.')[1]
            payload_b64 += '=' * (-len(payload_b64) % 4)
            payload_json = base64.urlsafe_b64decode(payload_b64.encode('utf-8')).decode('utf-8')
            payload = json.loads(payload_json)
            email = (payload.get('email') or '').strip().lower()
            name = (payload.get('name') or '').strip()
            avatar = payload.get('picture') or ''
            google_id = payload.get('sub') or ''

        # Fallback to userinfo endpoint if id_token was missing or email empty
        access_token = tokens_data.get('access_token')
        if (not email) and access_token:
            uinfo_res = requests.get(
                'https://www.googleapis.com/oauth2/v3/userinfo',
                headers={'Authorization': f"Bearer {access_token}"},
                timeout=10,
            )
            if uinfo_res.status_code == 200:
                uinfo = uinfo_res.json()
                email = (uinfo.get('email') or '').strip().lower()
                name = name or (uinfo.get('name') or '').strip()
                avatar = avatar or uinfo.get('picture') or ''
                google_id = google_id or uinfo.get('sub') or ''

        if not email:
            logger.error("No email returned from Google OAuth profile")
            return redirect(f"{frontend_url}/auth/signin?error={urllib.parse.quote('Could not retrieve email from Google account')}")

        if not name:
            name = email.split('@')[0]

        # 3. Find or create the user in the database
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            user = User.objects.create_user(
                email=email,
                name=name,
                avatar=avatar or None,
                password=None,
            )
        else:
            updated = False
            if not user.avatar and avatar:
                user.avatar = avatar
                updated = True
            if not user.name and name:
                user.name = name
                updated = True
            if updated:
                user.save()

        # 4. Generate JWT session and public user data
        jwt_token = access_token_for_user(user)
        public_user = build_public_user(user)

        # 5. Store in cache for code exchange AND pass directly via URL parameters
        exchange_code = uuid.uuid4().hex
        cache.set(f'social_login_{exchange_code}', {
            'token': jwt_token,
            'user': public_user,
        }, 120)

        user_encoded = urllib.parse.quote(json.dumps(public_user))
        redirect_url = (
            f"{frontend_url}/auth/social-callback?"
            f"code={exchange_code}&token={jwt_token}&user={user_encoded}"
        )
        return redirect(redirect_url)

    except Exception as exc:
        logger.exception(f"Unexpected error during Google OAuth callback: {exc}")
        return redirect(f"{frontend_url}/auth/signin?error={urllib.parse.quote(f'Google auth failed: {exc}')}")


PROVIDER_LABELS = {
    'google': 'Google',
    'github': 'GitHub',
    'facebook': 'Facebook',
    'instagram': 'Instagram',
    'twitter_oauth2': 'X / Twitter',
}

# Provider id -> env var names (the allauth provider id for X is `twitter_oauth2`
# but the .env vars keep the shorter TWITTER_* prefix).
PROVIDER_ENV = {
    'google': ('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'),
    'github': ('GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET'),
    'facebook': ('FACEBOOK_CLIENT_ID', 'FACEBOOK_CLIENT_SECRET'),
    'instagram': ('INSTAGRAM_CLIENT_ID', 'INSTAGRAM_CLIENT_SECRET'),
    'twitter_oauth2': ('TWITTER_CLIENT_ID', 'TWITTER_CLIENT_SECRET'),
}


@extend_schema(
    tags=['Auth'],
    responses={200: ProvidersResponse},
    summary='Report which social login providers are configured (with callback URLs).',
)
@api_view(['GET'])
@permission_classes([AllowAny])
def social_providers(request):
    """Report provider configuration plus the exact OAuth callback URL to register."""
    base = request.build_absolute_uri('/').rstrip('/')
    providers = {}
    for provider, cfg in settings.SOCIALACCOUNT_PROVIDERS.items():
        app = cfg.get('APP', {}) if isinstance(cfg, dict) else {}
        client_id = (app.get('client_id') or '').strip()
        secret = (app.get('secret') or '').strip()
        configured = bool(
            client_id
            and secret
            and not client_id.startswith('your-')
            and not secret.startswith('your-')
        )
        env_names = PROVIDER_ENV.get(provider, (f'{provider.upper()}_CLIENT_ID', f'{provider.upper()}_CLIENT_SECRET'))
        if provider == 'google':
            # Google uses our custom Authorization Code flow, not allauth.
            callback_url = settings.GOOGLE_REDIRECT_URI
        else:
            callback_url = f'{base}/accounts/{provider}/login/callback/'
        providers[provider] = {
            'configured': configured,
            'label': PROVIDER_LABELS.get(provider, provider.title()),
            'callbackUrl': callback_url,
            'env': list(env_names),
        }
    return Response({'providers': providers})


def _get_user_or_none(user_id):
    try:
        return User.objects.get(pk=user_id)
    except (User.DoesNotExist, ValueError, TypeError):
        return None
