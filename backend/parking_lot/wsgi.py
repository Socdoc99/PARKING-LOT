"""
WSGI config for parking_lot project.
"""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'parking_lot.settings')
application = get_wsgi_application()
