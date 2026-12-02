from datetime import time

from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from catalog.models import Airline, Destination, FlightRoute

from .models import Booking


class BookingCheckoutTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='booker@example.com', password='secret123', name='Booker')
        self.client.force_authenticate(self.user)

        origin = Destination.objects.create(city='Lagos', country='Nigeria', code='LOS', region='Africa')
        destination = Destination.objects.create(city='London', country='UK', code='LHR', region='Europe')
        airline = Airline.objects.create(name='Test Air', iata_code='TA')
        self.route = FlightRoute.objects.create(
            airline=airline,
            origin=origin,
            destination=destination,
            flight_number='TA200',
            base_price=500,
            duration_minutes=390,
            departure_time=time(22, 30),
        )
        self.offer_id = f'FL-{self.route.id}'

    def payload(self, **overrides):
        data = {
            'offerId': self.offer_id,
            'expectedPrice': 500,
            'idempotencyKey': 'idem-test-1',
            'details': {'date': '2026-12-01'},
            'payment': {'method': 'card'},
            'passengers': {'firstName': 'Ada', 'lastName': 'Lovelace', 'email': 'ada@example.com'},
        }
        data.update(overrides)
        return data

    def test_booking_is_idempotent_across_retries(self):
        first = self.client.post('/api/bookings', self.payload(), format='json')
        self.assertEqual(first.status_code, 201)
        first_id = first.json()['booking']['id']

        second = self.client.post('/api/bookings', self.payload(), format='json')
        self.assertEqual(second.status_code, 200)
        self.assertEqual(second.json()['booking']['id'], first_id)
        self.assertEqual(Booking.objects.count(), 1)

    def test_price_change_requires_explicit_acceptance(self):
        response = self.client.post('/api/bookings', self.payload(expectedPrice=1), format='json')
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()['error'], 'price_changed')
        self.assertIn('currentOffer', response.json())

        accepted = self.client.post(
            '/api/bookings',
            self.payload(expectedPrice=1, acceptPriceChange=True),
            format='json',
        )
        self.assertEqual(accepted.status_code, 201)
        # 500 base + 35 airport tax + 15 service fee + 5 booking fee
        self.assertEqual(accepted.json()['booking']['totalPrice'], 555.0)

    def test_promo_code_reduces_the_total(self):
        response = self.client.post('/api/bookings', self.payload(promoCode='TRAVEL10'), format='json')
        self.assertEqual(response.status_code, 201)
        booking = Booking.objects.get()
        self.assertEqual(booking.details['priceBreakdown']['discount'], 50.0)
        self.assertEqual(booking.total_price, 505.0)

    def test_sold_out_offer_cannot_be_booked(self):
        self.route.seats_available = 0
        self.route.save(update_fields=['seats_available'])
        response = self.client.post('/api/bookings', self.payload(), format='json')
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()['error'], 'unavailable')
        self.assertEqual(Booking.objects.count(), 0)

    def test_refund_cancels_booking_and_is_idempotent(self):
        created = self.client.post('/api/bookings', self.payload(), format='json')
        booking_id = created.json()['booking']['id']

        refund = self.client.post(f'/api/v1/bookings/{booking_id}/refund/', {}, format='json')
        self.assertEqual(refund.status_code, 201)
        booking = Booking.objects.get(pk=booking_id)
        self.assertEqual(booking.status, 'cancelled')
        self.assertEqual(booking.details['refund']['status'], 'processing')

        duplicate = self.client.post(f'/api/v1/bookings/{booking_id}/refund/', {}, format='json')
        self.assertEqual(duplicate.status_code, 200)
        self.assertTrue(duplicate.json()['duplicate'])

    def test_booking_stores_revalidated_offer_snapshot(self):
        response = self.client.post('/api/bookings', self.payload(), format='json')
        self.assertEqual(response.status_code, 201)
        booking = Booking.objects.get()
        self.assertEqual(booking.details['offerId'], self.offer_id)
        self.assertEqual(booking.details['offer']['priceValue'], 500.0)
        self.assertEqual(booking.total_price, 555.0)
        self.assertEqual(booking.details['priceBreakdown']['base'], 500.0)
        self.assertEqual(booking.idempotency_key, 'idem-test-1')
