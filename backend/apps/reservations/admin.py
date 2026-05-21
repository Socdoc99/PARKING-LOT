from django.contrib import admin
from .models import Reservation


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display  = ('reservation_code', 'user', 'space', 'status', 'vehicle_plate', 'created_at')
    list_filter   = ('status',)
    search_fields = ('reservation_code', 'user__email', 'vehicle_plate')
    ordering      = ('-created_at',)
    readonly_fields = ('reservation_code', 'created_at', 'updated_at')
