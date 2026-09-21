from django.contrib.auth.models import AbstractUser
from django.db import models

from .managers import UserManager


def default_preferences():
    return {
        'currency': 'USD',
        'language': 'en',
        'notifications': {'email': True, 'sms': False},
    }


class User(AbstractUser):
    username = None
    name = models.CharField(max_length=150, blank=True, default='')
    email = models.EmailField('email address', unique=True)
    avatar = models.URLField(blank=True, null=True, default=None)
    preferences = models.JSONField(default=default_preferences, blank=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    objects = UserManager()

    def __str__(self):
        return self.email
