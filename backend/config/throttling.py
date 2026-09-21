"""Scoped throttle classes.

Global burst protection is applied to every endpoint (generous per-IP / per-user
rates). Sensitive or expensive endpoints additionally mount a scoped throttle so
auth, writes, search and live-provider calls cannot be abused.
"""

from rest_framework.throttling import AnonRateThrottle, UserRateThrottle


class BurstAnonThrottle(AnonRateThrottle):
    scope = 'anon'


class BurstUserThrottle(UserRateThrottle):
    scope = 'user'


class AuthThrottle(AnonRateThrottle):
    """Brute-force protection for register/login/exchange."""

    scope = 'auth'


class SearchThrottle(AnonRateThrottle):
    scope = 'search'


class WriteThrottle(AnonRateThrottle):
    """Forms and money-adjacent endpoints (contact, newsletter, gift cards)."""

    scope = 'write'


class LiveDataThrottle(AnonRateThrottle):
    """Endpoints that fan out to third-party providers."""

    scope = 'live'
