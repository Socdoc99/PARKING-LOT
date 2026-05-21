"""
Vistas de Parqueaderos y Cupos — PARKING LOT
"""
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.permissions import IsParkingAdmin, IsConductorOrAdmin
from .models import ParkingLot, ParkingSpace
from .serializers import (
    ParkingLotListSerializer,
    ParkingLotDetailSerializer,
    ParkingSpaceSerializer,
    ParkingSpaceStatusUpdateSerializer,
)


# ── CONDUCTOR: Consulta de Parqueaderos ───────────────────────

class ParkingLotListView(generics.ListAPIView):
    """
    GET /api/v1/parking/lots/
    Lista todos los parqueaderos activos.
    Filtros opcionales via query params:
      ?vehicle_type=CAR   → solo parqueaderos con cupos de automóvil
      ?vehicle_type=MOTO  → solo parqueaderos con cupos de moto
    """
    serializer_class   = ParkingLotListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = ParkingLot.objects.filter(is_active=True).select_related('owner')

        vehicle_type = self.request.query_params.get('vehicle_type')
        if vehicle_type in ('CAR', 'MOTO'):
            # Filtra parqueaderos que tengan AL MENOS UN cupo disponible del tipo pedido
            qs = qs.filter(
                spaces__vehicle_type=vehicle_type,
                spaces__status=ParkingSpace.Status.AVAILABLE,
            ).distinct()

        return qs


class ParkingLotDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/parking/lots/<id>/
    Detalle de un parqueadero con todos sus cupos.
    """
    queryset           = ParkingLot.objects.filter(is_active=True).select_related('owner').prefetch_related('spaces')
    serializer_class   = ParkingLotDetailSerializer
    permission_classes = [IsAuthenticated]


# ── ADMINISTRADOR: Panel de Control ──────────────────────────

class AdminParkingLotListView(generics.ListCreateAPIView):
    """
    GET  /api/v1/parking/admin/lots/     — Lista parqueaderos del Admin autenticado.
    POST /api/v1/parking/admin/lots/     — Crea un nuevo parqueadero.
    """
    permission_classes = [IsParkingAdmin]

    def get_serializer_class(self):
        return ParkingLotDetailSerializer

    def get_queryset(self):
        return ParkingLot.objects.filter(
            owner=self.request.user
        ).prefetch_related('spaces')

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class AdminParkingLotDetailView(generics.RetrieveUpdateAPIView):
    """
    GET   /api/v1/parking/admin/lots/<id>/  — Detalle del parqueadero propio.
    PATCH /api/v1/parking/admin/lots/<id>/  — Actualizar datos del parqueadero.
    """
    serializer_class   = ParkingLotDetailSerializer
    permission_classes = [IsParkingAdmin]

    def get_queryset(self):
        return ParkingLot.objects.filter(owner=self.request.user)


class AdminSpaceStatusUpdateView(generics.UpdateAPIView):
    """
    PATCH /api/v1/parking/admin/spaces/<id>/status/
    Actualiza el estado de un cupo (ej: RESERVADO → OCUPADO cuando el vehículo entra).
    Solo el admin dueño del parqueadero puede ejecutarlo.
    """
    serializer_class   = ParkingSpaceStatusUpdateSerializer
    permission_classes = [IsParkingAdmin]
    http_method_names  = ['patch']

    def get_queryset(self):
        # Filtra solo cupos de parqueaderos que pertenecen al admin autenticado
        return ParkingSpace.objects.filter(lot__owner=self.request.user)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {
                'message': f'Estado actualizado a "{instance.get_status_display()}".',
                'space': ParkingSpaceSerializer(instance).data,
            }
        )


class AdminCreateSpaceView(generics.CreateAPIView):
    """
    POST /api/v1/parking/admin/lots/<lot_id>/spaces/
    Agrega un nuevo cupo a un parqueadero del admin.
    """
    serializer_class   = ParkingSpaceSerializer
    permission_classes = [IsParkingAdmin]

    def get_lot(self):
        lot_id = self.kwargs['lot_id']
        return generics.get_object_or_404(
            ParkingLot, id=lot_id, owner=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(lot=self.get_lot())
