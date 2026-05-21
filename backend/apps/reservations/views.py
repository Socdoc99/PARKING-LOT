"""
Vistas de Reservas — PARKING LOT
"""
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.permissions import IsConductor, IsParkingAdmin
from .models import Reservation
from .serializers import ReservationCreateSerializer, ReservationSerializer
from .services import ReservationService


class CreateReservationView(APIView):
    """
    POST /api/v1/reservations/
    Crea una reserva de cupo.
    Restringido a usuarios con rol CONDUCTOR.
    La lógica transaccional está en ReservationService para mantener
    las vistas limpias (separación de responsabilidades).
    """
    permission_classes = [IsConductor]

    def post(self, request):
        serializer = ReservationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        reservation = ReservationService.create_reservation(
            user=request.user,
            space_id=data['space_id'],
            vehicle_plate=data.get('vehicle_plate', ''),
            notes=data.get('notes', ''),
        )

        return Response(
            {
                'message': '¡Reserva confirmada exitosamente!',
                'reservation': ReservationSerializer(reservation).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ReservationHistoryView(generics.ListAPIView):
    """
    GET /api/v1/reservations/history/
    Historial de reservas del conductor autenticado.
    Filtros opcionales: ?status=CONFIRMED|COMPLETED|CANCELLED
    """
    serializer_class   = ReservationSerializer
    permission_classes = [IsConductor]

    def get_queryset(self):
        qs = (
            Reservation.objects
            .filter(user=self.request.user)
            .select_related('space', 'space__lot', 'user')
            .order_by('-created_at')
        )
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter.upper())
        return qs


class ReservationDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/reservations/<id>/
    Detalle de una reserva específica del conductor.
    """
    serializer_class   = ReservationSerializer
    permission_classes = [IsConductor]

    def get_queryset(self):
        return Reservation.objects.filter(
            user=self.request.user
        ).select_related('space', 'space__lot', 'user')


class CancelReservationView(APIView):
    """
    POST /api/v1/reservations/<id>/cancel/
    Cancela una reserva CONFIRMED y libera el cupo.
    """
    permission_classes = [IsConductor]

    def post(self, request, pk):
        reservation = ReservationService.cancel_reservation(
            reservation_id=pk,
            user=request.user,
        )
        return Response(
            {
                'message': 'Reserva cancelada. El cupo ha sido liberado.',
                'reservation': ReservationSerializer(reservation).data,
            }
        )


class AdminReservationHistoryView(generics.ListAPIView):
    """
    GET /api/v1/reservations/admin/history/
    Historial de reservas para los parqueaderos administrados por el admin autenticado.
    """
    serializer_class   = ReservationSerializer
    permission_classes = [IsParkingAdmin]

    def get_queryset(self):
        return (
            Reservation.objects
            .filter(space__lot__owner=self.request.user)
            .select_related('space', 'space__lot', 'user')
            .order_by('-created_at')
        )

