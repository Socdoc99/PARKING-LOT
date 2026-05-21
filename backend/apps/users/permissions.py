"""
Permisos personalizados — PARKING LOT
"""
from rest_framework.permissions import BasePermission


class IsConductor(BasePermission):
    """Permite acceso solo a usuarios con rol CONDUCTOR."""
    message = 'Esta acción está restringida a Conductores.'

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_conductor
        )


class IsParkingAdmin(BasePermission):
    """Permite acceso solo a Administradores de Parqueadero."""
    message = 'Esta acción está restringida a Administradores de Parqueadero.'

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_parking_admin
        )


class IsConductorOrAdmin(BasePermission):
    """Permite acceso a cualquier usuario autenticado (ambos roles)."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
