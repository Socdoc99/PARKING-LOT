"""
URLs de Reservas — PARKING LOT
Prefijo: /api/v1/reservations/
"""
from django.urls import path
from .views import (
    CreateReservationView,
    ReservationHistoryView,
    ReservationDetailView,
    CancelReservationView,
    AdminReservationHistoryView,
)

urlpatterns = [
    # POST /api/v1/reservations/           → Crear reserva
    path('', CreateReservationView.as_view(), name='reservation-create'),

    # GET  /api/v1/reservations/history/   → Historial del conductor
    path('history/', ReservationHistoryView.as_view(), name='reservation-history'),

    # GET  /api/v1/reservations/admin/history/ → Historial del admin
    path('admin/history/', AdminReservationHistoryView.as_view(), name='reservation-admin-history'),

    # GET  /api/v1/reservations/<id>/      → Detalle de reserva
    path('<int:pk>/', ReservationDetailView.as_view(), name='reservation-detail'),

    # POST /api/v1/reservations/<id>/cancel/ → Cancelar reserva
    path('<int:pk>/cancel/', CancelReservationView.as_view(), name='reservation-cancel'),
]

