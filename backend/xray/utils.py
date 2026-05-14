import os
import requests
from django.conf import settings


def send_fcm_message(token: str, title: str, body: str, data: dict = None):
    """Send a simple notification via FCM legacy HTTP API using server key.

    Requires `FCM_SERVER_KEY` in Django settings. If not present, function is a no-op.
    """
    server_key = getattr(settings, 'FCM_SERVER_KEY', None)
    if not server_key:
        return False
    if not token:
        return False

    url = 'https://fcm.googleapis.com/fcm/send'
    headers = {
        'Authorization': f'key={server_key}',
        'Content-Type': 'application/json',
    }
    payload = {
        'to': token,
        'notification': {
            'title': title,
            'body': body,
        },
        'data': data or {},
    }
    try:
        resp = requests.post(url, json=payload, headers=headers, timeout=5)
        return resp.status_code == 200
    except Exception:
        return False
