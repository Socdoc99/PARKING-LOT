"""
Serializadores de Parqueaderos y Cupos — PARKING LOT
"""
from rest_framework import serializers
from .models import ParkingLot, ParkingSpace


class ParkingSpaceSerializer(serializers.ModelSerializer):
    status_label = serializers.CharField(
        source='get_status_display', read_only=True
    )
    vehicle_type_label = serializers.CharField(
        source='get_vehicle_type_display', read_only=True
    )

    class Meta:
        model  = ParkingSpace
        fields = [
            'id', 'space_number', 'vehicle_type', 'vehicle_type_label',
            'status', 'status_label', 'updated_at',
        ]
        read_only_fields = ['id', 'updated_at']


class ParkingLotListSerializer(serializers.ModelSerializer):
    """Serializer liviano para el listado (sin cupos detallados)."""
    available_cars       = serializers.SerializerMethodField()
    available_motorcycles = serializers.SerializerMethodField()
    total_spaces         = serializers.IntegerField(read_only=True)
    owner_name           = serializers.SerializerMethodField()
    vehicle_type_label   = serializers.CharField(
        source='get_vehicle_type_display', read_only=True
    )

    class Meta:
        model  = ParkingLot
        fields = [
            'id', 'name', 'address', 'neighborhood', 'city',
            'phone', 'vehicle_type', 'vehicle_type_label',
            'total_spaces', 'available_cars', 'available_motorcycles',
            'owner_name', 'is_active',
        ]

    def get_available_cars(self, obj):
        return obj.spaces.filter(
            status=ParkingSpace.Status.AVAILABLE,
            vehicle_type=ParkingSpace.VehicleType.CAR,
        ).count()

    def get_available_motorcycles(self, obj):
        return obj.spaces.filter(
            status=ParkingSpace.Status.AVAILABLE,
            vehicle_type=ParkingSpace.VehicleType.MOTORCYCLE,
        ).count()

    def get_owner_name(self, obj):
        return obj.owner.get_full_name()


class ParkingLotDetailSerializer(ParkingLotListSerializer):
    """Serializer completo con el listado de cupos (para el panel Admin)."""
    spaces = ParkingSpaceSerializer(many=True, read_only=True)

    class Meta(ParkingLotListSerializer.Meta):
        fields = ParkingLotListSerializer.Meta.fields + ['spaces']


class ParkingSpaceStatusUpdateSerializer(serializers.ModelSerializer):
    """
    Solo permite actualizar el estado de un cupo.
    Usado por el Administrador para marcar un cupo como OCUPADO.
    """
    class Meta:
        model  = ParkingSpace
        fields = ['status']

    def validate_status(self, value):
        instance = self.instance
        current  = instance.status

        # Transiciones válidas
        valid_transitions = {
            ParkingSpace.Status.AVAILABLE: [ParkingSpace.Status.RESERVED, ParkingSpace.Status.OCCUPIED],
            ParkingSpace.Status.RESERVED:  [ParkingSpace.Status.OCCUPIED, ParkingSpace.Status.AVAILABLE],
            ParkingSpace.Status.OCCUPIED:  [ParkingSpace.Status.AVAILABLE],
        }

        if value not in valid_transitions.get(current, []):
            raise serializers.ValidationError(
                f'Transición inválida: de '
                f'"{instance.get_status_display()}" a '
                f'"{instance.Status(value).label}" no está permitida.'
            )
        return value
