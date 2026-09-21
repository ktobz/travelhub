"""Shared HTTP/caching/logging utilities for outbound provider calls.

Every third-party call funnels through :func:`fetch_json` so that timeouts,
response caching and an audit trail (``ExternalApiLog``) are applied uniformly.
Providers raise :class:`ProviderError`; callers degrade gracefully.
"""

import logging
import time

import requests
from django.core.cache import cache

from .models import ExternalApiLog

logger = logging.getLogger(__name__)

DEFAULT_TIMEOUT = 8


class ProviderError(Exception):
    """Raised when a third-party provider is unreachable or returns an error."""


def fetch_json(
    url,
    *,
    provider,
    params=None,
    headers=None,
    cache_key=None,
    cache_ttl=300,
    timeout=DEFAULT_TIMEOUT,
):
    """GET ``url`` and return parsed JSON, with caching and logging.

    On any network/HTTP/decoding failure a :class:`ProviderError` is raised and
    the failure is recorded. Cached responses skip the network entirely.
    """
    if cache_key:
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

    started = time.perf_counter()
    try:
        response = requests.get(url, params=params, headers=headers, timeout=timeout)
        latency_ms = int((time.perf_counter() - started) * 1000)
        _log(provider, url, response.status_code, response.ok, latency_ms,
             '' if response.ok else response.text[:400])
        response.raise_for_status()
        data = response.json()
    except (requests.RequestException, ValueError) as exc:
        latency_ms = int((time.perf_counter() - started) * 1000)
        status = getattr(getattr(exc, 'response', None), 'status_code', None)
        _log(provider, url, status, False, latency_ms, str(exc)[:400])
        logger.warning('Provider %s call to %s failed: %s', provider, url, exc)
        raise ProviderError(str(exc)) from exc

    if cache_key:
        cache.set(cache_key, data, cache_ttl)
    return data


def _log(provider, endpoint, status_code, success, latency_ms, error):
    try:
        ExternalApiLog.objects.create(
            provider=provider,
            endpoint=endpoint[:255],
            status_code=status_code,
            success=success,
            latency_ms=latency_ms,
            error=error,
        )
    except Exception:  # never let logging break a request
        logger.debug('Failed to persist ExternalApiLog for %s', provider)
