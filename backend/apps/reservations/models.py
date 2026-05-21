"""
Modelo de Reserva — PARKING LOT

PUNTO CRÍTICO DE NEGOCIO:
  La lógica de creación de reservas usa select_for_update() dentro de
  una transacción atómica para prevenir race conditions (sobreventa de cupos).
  Ver: apps/reservations/services.py
"""
import uuid
from django.conf import settings
from django.db import models
from apps.parking.models import ParkingSpace


class Reservation(models.Model):
    """
    Registro de una reserva de cupo.
    Una reserva vincula a un Conductor con un ParkingSpace específico.
    """

    class Status(models.TextChoices):
        PENDING   = 'PENDING',   'Pendiente'
        CONFIRMED = 'CONFIRMED', 'Confirmada'
        COMPLETED = 'COMPLETED', 'Completada'   # Vehículo entró y salió
        CANCELLED = 'CANCELLED', 'Cancelada'

    # Identificador único legible para el conductor (ej: "RES-A3F7B2")
    reservation_code = models.CharField(
        'Código de reserva',
        max_length=20,
        unique=True,
        editable=False,
    )
    user  = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='reservations',
        verbose_name='Conductor',
        limit_choices_to={'role': 'CONDUCTOR'},
    )
    space = models.ForeignKey(
        ParkingSpace,
        on_delete=models.PROTECT,
        related_name='reservations',
        verbose_name='Cupo',
    )
    status     = models.CharField(
        'Estado',
        max_length=20,
        choices=Status.choices,
        default=Status.CONFIRMED,
        db_index=True,
    )
    vehicle_plate = models.CharField('Placa del vehículo', max_length=10, blank=True)
    notes         = models.TextField('Notas adicionales', blank=True)
    created_at    = models.DateTimeField('Fecha de creación', auto_now_add=True)
    updated_at    = models.DateTimeField('Última actualización', auto_now=True)

    class Meta:
        db_table            = 'reservations'
        verbose_name        = 'Reserva'
        verbose_name_plural = 'Reservas'
        ordering            = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['space', 'status']),
            models.Index(fields=['reservation_code']),
            models.Index(fields=['-created_at']),
        ]

    def save(self, *args, **kwargs):
        # Genera el código legible solo al crear (primera vez)
        if not self.reservation_code:
            self.reservation_code = self._generate_code()
        super().save(*args, **kwargs)

    @staticmethod
    def _generate_code():
        """Genera un código tipo 'RES-A3F7B2' usando UUID4."""
        return f'RES-{uuid.uuid4().hex[:6].upper()}'

    def __str__(self):
        return f'{self.reservation_code} | {self.user.get_full_name()} → {self.space}'
