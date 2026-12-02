from datetime import time

from django.test import TestCase
from rest_framework.test import APIClient

from catalog.models import Airline, Destination, FlightRoute


class OfferRevalidationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.origin = Destination.objects.create(city='Lagos', country='Nigeria', code='LOS', region='Africa')
        self.destination = Destination.objects.create(city='London', country='UK', code='LHR', region='Europe')
        self.airline = Airline.objects.create(name='Test Air', iata_code='TA')
        self.route = FlightRoute.objects.create(
            airline=self.airline,
            origin=self.origin,
            destination=self.destination,
            flight_number='TA100',
            base_price=500,
            duration_minutes=390,
            departure_time=time(22, 30),
        )

    def test_revalidate_returns_fresh_price_and_availability(self):
        response = self.client.get(f'/api/offers/FL-{self.route.id}', {'date': '2026-12-01'})
        self.assertEqual(response.status_code, 200)
        offer = response.json()['offer']
        self.assertEqual(offer['offerId'], f'FL-{self.route.id}')
        self.assertEqual(offer['priceValue'], 500.0)
        self.assertTrue(offer['available'])
        self.assertEqual(offer['type'], 'flight')
        self.assertIn('revalidatedAt', offer)

    def test_revalidate_sold_out_offer_is_unavailable(self):
        self.route.seats_available = 0
        self.route.save(update_fields=['seats_available'])
        response = self.client.get(f'/api/offers/FL-{self.route.id}')
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()['offer']['available'])

    def test_unknown_offer_returns_404(self):
        response = self.client.get('/api/offers/FL-999999')
        self.assertEqual(response.status_code, 404)

    def test_overnight_flight_reports_arrival_day_offset(self):
        response = self.client.get(f'/api/search/flights?from=LOS&to=LHR&date=2026-12-01')
        self.assertEqual(response.status_code, 200)
        result = response.json()['results'][0]
        self.assertEqual(result['arrivalDayOffset'], 1)
        self.assertEqual(result['departure'], '22:30')
        self.assertTrue(result['available'])
