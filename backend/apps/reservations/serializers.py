"""
Serializadores de Reservas — PARKING LOT
"""
from rest_framework import serializers
from apps.parking.models import ParkingSpace
from apps.parking.serializers import ParkingSpaceSerializer
from .models import Reservation


class ReservationCreateSerializer(serializers.Serializer):
    """
    Input serializer para crear una reserva.
    La lógica transaccional está en ReservationService.create_reservation().
    """
    space_id      = serializers.IntegerField(min_value=1)
    vehicle_plate = serializers.CharField(max_length=10, required=False, default='', allow_blank=True)
    notes         = serializers.CharField(max_length=500, required=False, default='', allow_blank=True)

    def validate_space_id(self, value):
        if not ParkingSpace.objects.filter(id=value).exists():
            raise serializers.ValidationError('El cupo especificado no existe.')
        return value


class ReservationSerializer(serializers.ModelSerializer):
    """Serializer completo para listar y detallar reservas."""
    status_label     = serializers.CharField(source='get_status_display', read_only=True)
    space_detail     = ParkingSpaceSerializer(source='space', read_only=True)
    parking_lot_name = serializers.SerializerMethodField()
    parking_lot_address = serializers.SerializerMethodField()
    user_name        = serializers.SerializerMethodField()

    class Meta:
        model  = Reservation
        fields = [
            'id', 'reservation_code', 'status', 'status_label',
            'space_detail', 'parking_lot_name', 'parking_lot_address',
            'vehicle_plate', 'notes',
            'user_name', 'created_at', 'updated_at',
        ]
        read_only_fields = fields

    def get_parking_lot_name(self, obj):
        return obj.space.lot.name

    def get_parking_lot_address(self, obj):
        return obj.space.lot.address

    def get_user_name(self, obj):
        return obj.user.get_full_name()
