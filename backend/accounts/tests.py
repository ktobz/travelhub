import base64
import json
from unittest.mock import MagicMock, patch

from django.conf import settings
from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User


class GoogleOAuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        cache.clear()

    def test_google_auth_start_unconfigured(self):
        with self.settings(GOOGLE_CLIENT_ID='your-google-client-id', GOOGLE_CLIENT_SECRET='your-google-client-secret'):
            response = self.client.get('/api/auth/google')
            self.assertEqual(response.status_code, 302)
            self.assertIn('/auth/signin?error=', response.url)

    def test_google_auth_start_configured(self):
        with self.settings(
            GOOGLE_CLIENT_ID='test-real-id.apps.googleusercontent.com',
            GOOGLE_CLIENT_SECRET='test-real-secret',
            GOOGLE_REDIRECT_URI='http://localhost:5050/api/auth/google/callback',
        ):
            response = self.client.get('/api/auth/google')
            self.assertEqual(response.status_code, 302)
            self.assertTrue(response.url.startswith('https://accounts.google.com/o/oauth2/v2/auth'))
            self.assertIn('client_id=test-real-id.apps.googleusercontent.com', response.url)
            self.assertIn('response_type=code', response.url)
            self.assertIn('openid+email+profile', response.url)

    def test_google_auth_callback_denied(self):
        response = self.client.get('/api/auth/google/callback?error=access_denied')
        self.assertEqual(response.status_code, 302)
        self.assertIn('/auth/signin?error=', response.url)
        self.assertIn('Google%20auth%20denied', response.url)

    def test_google_auth_callback_missing_code(self):
        response = self.client.get('/api/auth/google/callback')
        self.assertEqual(response.status_code, 302)
        self.assertIn('/auth/signin?error=', response.url)
        self.assertIn('No%20authorization%20code', response.url)

    @patch('accounts.views.requests.post')
    def test_google_auth_callback_successful_new_user(self, mock_post):
        header = base64.urlsafe_b64encode(json.dumps({'alg': 'RS256'}).encode()).decode().rstrip('=')
        payload_data = {
            'sub': 'google-12345',
            'email': 'traveler@example.com',
            'name': 'Traveler Jane',
            'picture': 'https://example.com/avatar.jpg',
        }
        payload = base64.urlsafe_b64encode(json.dumps(payload_data).encode()).decode().rstrip('=')
        fake_id_token = f"{header}.{payload}.fake_signature"

        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            'access_token': 'fake-access-token',
            'id_token': fake_id_token,
            'token_type': 'Bearer',
        }
        mock_post.return_value = mock_resp

        with self.settings(
            GOOGLE_CLIENT_ID='valid-id',
            GOOGLE_CLIENT_SECRET='valid-secret',
            FRONTEND_URL='http://localhost:3001',
        ):
            response = self.client.get('/api/auth/google/callback?code=mock-google-code')
            self.assertEqual(response.status_code, 302)
            self.assertTrue(response.url.startswith('http://localhost:3001/auth/social-callback'))
            self.assertIn('code=', response.url)
            self.assertIn('token=', response.url)
            self.assertIn('traveler%40example.com', response.url)

            # Confirm user was created in database
            user = User.objects.filter(email='traveler@example.com').first()
            self.assertIsNotNone(user)
            self.assertEqual(user.name, 'Traveler Jane')
            self.assertEqual(user.avatar, 'https://example.com/avatar.jpg')

    @patch('accounts.views.requests.post')
    def test_google_auth_callback_alias_url(self, mock_post):
        header = base64.urlsafe_b64encode(json.dumps({'alg': 'RS256'}).encode()).decode().rstrip('=')
        payload_data = {
            'sub': 'google-67890',
            'email': 'alias@example.com',
            'name': 'Alias User',
        }
        payload = base64.urlsafe_b64encode(json.dumps(payload_data).encode()).decode().rstrip('=')
        fake_id_token = f"{header}.{payload}.fake_signature"

        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            'access_token': 'fake-access-token',
            'id_token': fake_id_token,
        }
        mock_post.return_value = mock_resp

        with self.settings(
            GOOGLE_CLIENT_ID='valid-id',
            GOOGLE_CLIENT_SECRET='valid-secret',
            FRONTEND_URL='http://localhost:3001',
        ):
            response = self.client.get('/accounts/google/login/callback/?code=alias-code')
            self.assertEqual(response.status_code, 302)
            self.assertTrue(response.url.startswith('http://localhost:3001/auth/social-callback'))
            user = User.objects.filter(email='alias@example.com').first()
            self.assertIsNotNone(user)

    def test_social_providers_endpoint(self):
        response = self.client.get('/api/auth/social-providers')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('providers', data)
        self.assertIn('google', data['providers'])


class TokenRefreshTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='refresh@example.com', password='secret123', name='Refresh'
        )

    def test_login_returns_refresh_token_and_refresh_issues_access_token(self):
        login = self.client.post(
            '/api/auth/login',
            {'email': 'refresh@example.com', 'password': 'secret123'},
            format='json',
        )
        self.assertEqual(login.status_code, 200)
        refresh_token = login.json()['refreshToken']
        access_token = login.json()['token']

        refreshed = self.client.post(
            '/api/auth/refresh', {'refreshToken': refresh_token}, format='json'
        )
        self.assertEqual(refreshed.status_code, 200)
        self.assertTrue(refreshed.json()['token'])
        self.assertTrue(access_token)

    def test_invalid_refresh_token_is_rejected(self):
        response = self.client.post(
            '/api/auth/refresh', {'refreshToken': 'not-a-real-token'}, format='json'
        )
        self.assertEqual(response.status_code, 401)

    def test_missing_refresh_token_is_a_bad_request(self):
        response = self.client.post('/api/auth/refresh', {}, format='json')
        self.assertEqual(response.status_code, 400)
