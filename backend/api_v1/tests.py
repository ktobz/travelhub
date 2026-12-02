from datetime import time

from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from catalog.models import Airline, Destination, FlightRoute

from .models import FareAlert, Hold, SupportTicket


class ApiV1Tests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='ops@example.com', password='secret123', name='Ops', is_staff=True
        )
        self.origin = Destination.objects.create(city='Lagos', country='Nigeria', code='LOS', region='Africa')
        self.destination = Destination.objects.create(city='London', country='UK', code='LHR', region='Europe')
        airline = Airline.objects.create(name='Test Air', iata_code='TA')
        self.route = FlightRoute.objects.create(
            airline=airline,
            origin=self.origin,
            destination=self.destination,
            flight_number='TA300',
            base_price=400,
            duration_minutes=390,
            departure_time=time(21, 0),
        )

    def test_airports_autocomplete(self):
        response = self.client.get('/api/v1/airports/', {'q': 'lon'})
        self.assertEqual(response.status_code, 200)
        codes = [airport['code'] for airport in response.json()['airports']]
        self.assertIn('LHR', codes)

    def test_hold_lifecycle(self):
        self.client.force_authenticate(self.user)
        create = self.client.post(
            '/api/v1/holds/',
            {'offerId': f'FL-{self.route.id}', 'quantity': 2, 'details': {'date': '2026-12-01'}},
            format='json',
        )
        self.assertEqual(create.status_code, 201)
        hold_id = create.json()['hold']['id']
        self.assertEqual(Hold.objects.count(), 1)

        listing = self.client.get('/api/v1/holds/')
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(len(listing.json()['holds']), 1)

        release = self.client.delete(f'/api/v1/holds/{hold_id}/')
        self.assertEqual(release.status_code, 200)
        self.assertEqual(Hold.objects.get(pk=hold_id).status, Hold.Status.RELEASED)

    def test_support_ticket_is_created(self):
        response = self.client.post(
            '/api/v1/support/tickets/',
            {
                'name': 'Ada Lovelace',
                'email': 'ada@example.com',
                'subject': 'Refund',
                'category': 'refund',
                'message': 'Please help.',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.json()['ticket']['reference'].startswith('SUP-'))
        self.assertEqual(SupportTicket.objects.count(), 1)

    def test_fare_alert_upserts(self):
        payload = {'email': 'ada@example.com', 'origin': 'LOS', 'destination': 'LHR'}
        first = self.client.post('/api/v1/alerts/', payload, format='json')
        self.assertEqual(first.status_code, 201)
        self.assertTrue(first.json()['created'])

        second = self.client.post('/api/v1/alerts/', payload, format='json')
        self.assertEqual(second.status_code, 200)
        self.assertFalse(second.json()['created'])
        self.assertEqual(FareAlert.objects.count(), 1)

    def test_admin_overview_requires_staff(self):
        anonymous = self.client.get('/api/v1/admin/overview/')
        self.assertIn(anonymous.status_code, (401, 403))

        self.client.force_authenticate(self.user)
        response = self.client.get('/api/v1/admin/overview/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('kpis', response.json())
        self.assertEqual(len(response.json()['revenue']), 14)
