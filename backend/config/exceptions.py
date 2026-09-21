"""Unified API exception handler.

Normalises every DRF error into a consistent envelope the frontend can rely on:

    {"error": "<human message>", "detail": <field errors | null>, "status": 400}

Views that already return ``{"error": ...}`` themselves are unaffected; this only
shapes DRF-raised exceptions (validation, auth, throttling, not-found, ...).
"""

from rest_framework.views import exception_handler as drf_exception_handler


def api_exception_handler(exc, context):
    response = drf_exception_handler(exc, context)
    if response is None:
        return None

    data = response.data

    # Already in our envelope (e.g. explicit error responses).
    if isinstance(data, dict) and 'error' in data and 'status' not in data:
        return response

    detail = None
    message = None
    if isinstance(data, dict):
        if 'detail' in data:
            message = str(data.pop('detail'))
        detail = data or None
    elif isinstance(data, list):
        detail = data

    if not message:
        message = 'Request failed' if response.status_code < 500 else 'Server error'

    response.data = {
        'error': message,
        'detail': detail,
        'status': response.status_code,
    }
    return response
