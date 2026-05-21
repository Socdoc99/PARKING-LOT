"""
Capa de Servicio — Lógica de Reservas con Control de Concurrencia

ANTI-SOBREVENTA (Race Condition Prevention):
  Usamos select_for_update() que traduce a:
    SELECT ... FOR UPDATE
  en PostgreSQL, bloqueando la fila del ParkingSpace durante la
  transacción. Si dos requests llegan simultáneamente, el segundo
  espera hasta que el primero complete o haga rollback.

  Esto es superior a un simple `if space.is_available` porque ese
  check no es atómico y puede fallar bajo carga concurrente.
"""
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.parking.models import ParkingSpace
from .models import Reservation


class ReservationService:

    @staticmethod
    @transaction.atomic
    def create_reservation(user, space_id: int, vehicle_plate: str = '', notes: str = '') -> Reservation:
        """
        Crea una reserva de forma atómica y segura contra concurrencia.

        Flujo:
          1. Bloquea la fila del ParkingSpace con SELECT FOR UPDATE.
          2. Valida que el cupo siga DISPONIBLE dentro del bloqueo.
          3. Cambia el estado del cupo a RESERVADO.
          4. Crea el registro de Reservation.
          Todo en la misma transacción — commit o rollback completo.

        Raises:
          ValidationError si el cupo ya no está disponible.
        """
        try:
            # 1. Bloqueo exclusivo a nivel de fila en PostgreSQL
            space = (
                ParkingSpace.objects
                .select_for_update(nowait=False)   # nowait=False → espera si hay bloqueo
                .get(id=space_id)
            )
        except ParkingSpace.DoesNotExist:
            raise ValidationError({'space_id': 'El cupo solicitado no existe.'})

        # 2. Verificación atómica de disponibilidad
        if space.status != ParkingSpace.Status.AVAILABLE:
            status_label = space.get_status_display()
            raise ValidationError(
                {
                    'detail': (
                        f'El cupo #{space.space_number} no está disponible. '
                        f'Estado actual: {status_label}.'
                    )
                }
            )

        # 3. Cambio de estado del cupo
        space.status = ParkingSpace.Status.RESERVED
        space.save(update_fields=['status', 'updated_at'])

        # 4. Creación del registro de reserva
        reservation = Reservation.objects.create(
            user=user,
            space=space,
            status=Reservation.Status.CONFIRMED,
            vehicle_plate=vehicle_plate.upper().strip(),
            notes=notes,
        )

        return reservation

    @staticmethod
    @transaction.atomic
    def cancel_reservation(reservation_id: int, user) -> Reservation:
        """
        Cancela una reserva y libera el cupo.
        Solo el conductor dueño de la reserva puede cancelarla.
        """
        try:
            reservation = (
                Reservation.objects
                .select_for_update()
                .get(id=reservation_id, user=user)
            )
        except Reservation.DoesNotExist:
            raise ValidationError({'detail': 'Reserva no encontrada o no pertenece a este usuario.'})

        if reservation.status != Reservation.Status.CONFIRMED:
            raise ValidationError(
                {'detail': f'Solo se pueden cancelar reservas CONFIRMED. Estado actual: {reservation.status}.'}
            )

        # Libera el cupo
        space = reservation.space
        space_locked = ParkingSpace.objects.select_for_update().get(id=space.id)
        space_locked.status = ParkingSpace.Status.AVAILABLE
        space_locked.save(update_fields=['status', 'updated_at'])

        # Cancela la reserva
        reservation.status = Reservation.Status.CANCELLED
        reservation.save(update_fields=['status', 'updated_at'])

        return reservation
