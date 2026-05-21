from django.contrib import admin
from .models import ParkingLot, ParkingSpace


@admin.register(ParkingLot)
class ParkingLotAdmin(admin.ModelAdmin):
    list_display  = ('name', 'address', 'vehicle_type', 'is_active', 'owner')
    list_filter   = ('vehicle_type', 'is_active', 'city')
    search_fields = ('name', 'address', 'owner__email')
    ordering      = ('name',)


@admin.register(ParkingSpace)
class ParkingSpaceAdmin(admin.ModelAdmin):
    list_display  = ('space_number', 'lot', 'vehicle_type', 'status')
    list_filter   = ('vehicle_type', 'status', 'lot')
    search_fields = ('space_number', 'lot__name')
    ordering      = ('lot', 'space_number')
