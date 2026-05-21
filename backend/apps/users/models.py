"""
Modelo de Usuario personalizado — PARKING LOT
Extiende AbstractBaseUser y PermissionsMixin para un login limpio por Email.
"""
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class CustomUserManager(BaseUserManager):
    """
    Manejador personalizado para el modelo de usuario donde el email
    es el identificador único para los inicios de sesión.
    """
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('El correo electrónico es obligatorio')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('role', 'ADMIN')  # Por defecto el superusuario es ADMIN

        if extra_fields.get('is_staff') is not True:
            raise ValueError('El superusuario debe tener is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('El superusuario debe tener is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Usuario del sistema. Dos roles posibles:
      - CONDUCTOR   : reserva cupos en parqueaderos.
      - ADMIN       : administra un parqueadero (dueño/operador).
    """

    class Role(models.TextChoices):
        CONDUCTOR = 'CONDUCTOR', 'Conductor'
        ADMIN     = 'ADMIN',     'Administrador de Parqueadero'

    # Campos principales del usuario
    email       = models.EmailField('Correo electrónico', unique=True)
    first_name  = models.CharField('Nombres', max_length=100)
    last_name   = models.CharField('Apellidos', max_length=100)
    phone       = models.CharField('Teléfono', max_length=20, blank=True)
    role        = models.CharField(
        'Rol',
        max_length=20,
        choices=Role.choices,
        default=Role.CONDUCTOR,
    )
    
    # Campos obligatorios de estado y permisos requeridos por Django Auth
    is_staff    = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    is_active   = models.BooleanField(default=True)
    
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    # Vinculamos el manejador personalizado
    objects = CustomUserManager()

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    class Meta:
        db_table            = 'users'
        verbose_name        = 'Usuario'
        verbose_name_plural = 'Usuarios'
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['role']),
        ]

    def __str__(self):
        return f'{self.get_full_name()} <{self.email}> [{self.role}]'

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def get_short_name(self):
        return self.first_name

    @property
    def is_conductor(self):
        return self.role == self.Role.CONDUCTOR

    @property
    def is_parking_admin(self):
        return self.role == self.Role.ADMINF
