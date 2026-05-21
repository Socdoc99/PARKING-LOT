"""
URLs de Parqueaderos — PARKING LOT
Prefijo: /api/v1/parking/
"""
from django.urls import path
from .views import (
    ParkingLotListView,
    ParkingLotDetailView,
    AdminParkingLotListView,
    AdminParkingLotDetailView,
    AdminSpaceStatusUpdateView,
    AdminCreateSpaceView,
)

urlpatterns = [
    # ── Conductor ──────────────────────────────────────────
    # GET  /api/v1/parking/lots/          → Lista parqueaderos (con filtro ?vehicle_type=)
    # GET  /api/v1/parking/lots/<id>/     → Detalle con cupos
    path('lots/',        ParkingLotListView.as_view(),   name='parking-list'),
    path('lots/<int:pk>/', ParkingLotDetailView.as_view(), name='parking-detail'),

    # ── Administrador ──────────────────────────────────────
    # GET  /api/v1/parking/admin/lots/            → Mis parqueaderos
    # POST /api/v1/parking/admin/lots/            → Crear parqueadero
    path('admin/lots/',          AdminParkingLotListView.as_view(),   name='admin-parking-list'),
    path('admin/lots/<int:pk>/', AdminParkingLotDetailView.as_view(), name='admin-parking-detail'),

    # POST /api/v1/parking/admin/lots/<id>/spaces/ → Agregar cupo
    path('admin/lots/<int:lot_id>/spaces/', AdminCreateSpaceView.as_view(), name='admin-space-create'),

    # PATCH /api/v1/parking/admin/spaces/<id>/status/ → Cambiar estado del cupo
    path('admin/spaces/<int:pk>/status/', AdminSpaceStatusUpdateView.as_view(), name='admin-space-status'),
]
