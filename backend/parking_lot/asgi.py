"""
ASGI config for parking_lot project.
"""
import os
from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'parking_lot.settings')
application = get_asgi_application()
