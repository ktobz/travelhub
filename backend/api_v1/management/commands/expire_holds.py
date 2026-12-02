"""Expire stale inventory holds.

Run on a schedule (cron / Celery beat / the compose scheduler service):
    python manage.py expire_holds
"""

from django.core.management.base import BaseCommand
from django.utils import timezone

from api_v1.models import Hold


class Command(BaseCommand):
    help = 'Mark expired inventory holds as expired.'

    def handle(self, *args, **options):
        now = timezone.now()
        count = Hold.objects.filter(
            status=Hold.Status.ACTIVE, expires_at__lte=now
        ).update(status=Hold.Status.EXPIRED)
        self.stdout.write(self.style.SUCCESS(f'Expired {count} hold(s).'))
