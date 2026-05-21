"""
URL raíz del proyecto PARKING LOT
"""
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    # ── API v1 ─────────────────────────────────────────────
    path('api/v1/auth/',         include('apps.users.urls')),
    path('api/v1/parking/',      include('apps.parking.urls')),
    path('api/v1/reservations/', include('apps.reservations.urls')),
]
