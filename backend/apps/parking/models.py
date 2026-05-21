"""
Modelos de Parqueadero y Cupos — PARKING LOT

Entidades:
  ParkingLot   — El parqueadero físico (pertenece a un Admin).
  ParkingSpace — Un cupo individual dentro del parqueadero.
"""
from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator


class ParkingLot(models.Model):
    """
    Representa un parqueadero físico en Pereira.
    Cada parqueadero es propiedad de un usuario con rol ADMIN.
    """

    class VehicleType(models.TextChoices):
        CAR        = 'CAR',  'Automóvil'
        MOTORCYCLE = 'MOTO', 'Motocicleta'
        BOTH       = 'BOTH', 'Ambos'

    owner   = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='parking_lots',
        verbose_name='Propietario / Admin',
        limit_choices_to={'role': 'ADMIN'},
    )
    name         = models.CharField('Nombre del parqueadero', max_length=200)
    address      = models.CharField('Dirección', max_length=300)
    neighborhood = models.CharField('Barrio / Sector', max_length=100, blank=True)
    city         = models.CharField('Ciudad', max_length=100, default='Pereira')
    phone        = models.CharField('Teléfono de contacto', max_length=20, blank=True)
    vehicle_type = models.CharField(
        'Tipo de vehículo aceptado',
        max_length=10,
        choices=VehicleType.choices,
        default=VehicleType.BOTH,
    )
    is_active    = models.BooleanField('Activo', default=True)
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        db_table            = 'parking_lots'
        verbose_name        = 'Parqueadero'
        verbose_name_plural = 'Parqueaderos'
        ordering            = ['name']
        indexes = [
            models.Index(fields=['vehicle_type', 'is_active']),
            models.Index(fields=['owner']),
        ]

    def __str__(self):
        return f'{self.name} — {self.address}'

    # ── Propiedades calculadas (sin costo de consulta extra) ──
    @property
    def total_spaces(self):
        return self.spaces.count()

    @property
    def available_spaces_count(self):
        return self.spaces.filter(status=ParkingSpace.Status.AVAILABLE).count()


class ParkingSpace(models.Model):
    """
    Cupo individual dentro de un ParkingLot.

    Máquina de estados del campo `status`:
        AVAILABLE (0) → RESERVED (1) → OCCUPIED (2)
        OCCUPIED  (2) → AVAILABLE (0)   (cuando el vehículo sale)
        RESERVED  (1) → AVAILABLE (0)   (cuando la reserva se cancela)
    """

    class Status(models.IntegerChoices):
        AVAILABLE = 0, 'Disponible'
        RESERVED  = 1, 'Reservado'
        OCCUPIED  = 2, 'Ocupado'

    class VehicleType(models.TextChoices):
        CAR        = 'CAR',  'Automóvil'
        MOTORCYCLE = 'MOTO', 'Motocicleta'

    lot          = models.ForeignKey(
        ParkingLot,
        on_delete=models.CASCADE,
        related_name='spaces',
        verbose_name='Parqueadero',
    )
    space_number = models.CharField('Número / Identificador del cupo', max_length=20)
    vehicle_type = models.CharField(
        'Tipo de vehículo',
        max_length=10,
        choices=VehicleType.choices,
        default=VehicleType.CAR,
    )
    status = models.IntegerField(
        'Estado',
        choices=Status.choices,
        default=Status.AVAILABLE,
        db_index=True,
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table            = 'parking_spaces'
        verbose_name        = 'Cupo'
        verbose_name_plural = 'Cupos'
        # Garantiza que no existan dos cupos con el mismo número dentro del mismo parqueadero
        unique_together = [('lot', 'space_number')]
        ordering        = ['lot', 'space_number']
        indexes = [
            models.Index(fields=['lot', 'status']),
            models.Index(fields=['vehicle_type', 'status']),
        ]

    def __str__(self):
        return f'[{self.lot.name}] Cupo {self.space_number} — {self.get_status_display()}'

    @property
    def is_available(self):
        return self.status == self.Status.AVAILABLE
