"""Send confirmation emails for newly-confirmed bookings.

Run on a schedule alongside `expire_holds`:
    python manage.py send_confirmations
"""

from django.conf import settings
from django.core.mail import send_mail
from django.core.management.base import BaseCommand
from django.utils import timezone

from bookings.models import Booking


class Command(BaseCommand):
    help = 'Email a confirmation for each confirmed booking once.'

    def handle(self, *args, **options):
        sent = 0
        for booking in Booking.objects.filter(status='confirmed').select_related('user'):
            details = booking.details or {}
            if details.get('confirmationSentAt'):
                continue

            passenger = details.get('passenger') or details.get('passengers') or {}
            recipient = passenger.get('email') or booking.user.email
            if not recipient:
                continue

            offer = details.get('offer') or {}
            route = offer.get('from') or offer.get('location') or ''
            if offer.get('to'):
                route = f'{route} → {offer["to"]}'
            subject = f'TravelHub booking #{booking.id} confirmed'
            body = (
                f'Your TravelHub booking #{booking.id} is confirmed.\n\n'
                f'{offer.get("airline") or offer.get("name") or booking.type}\n'
                f'{route}\n'
                f'Total: {booking.total_price}\n\n'
                'Thank you for booking with TravelHub.'
            )

            send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [recipient], fail_silently=True)
            details['confirmationSentAt'] = timezone.now().isoformat()
            booking.details = details
            booking.save(update_fields=['details', 'updated_at'])
            sent += 1

        self.stdout.write(self.style.SUCCESS(f'Sent {sent} confirmation(s).'))
