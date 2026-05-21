"""
Serializadores de Usuarios y JWT — PARKING LOT
"""
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


# ── JWT personalizado (agrega claims extra al token) ─────────
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Añade información del usuario al payload del JWT para que el
    front-end pueda leer el rol sin necesidad de llamar a un endpoint
    adicional después del login.
    """
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['email']      = user.email
        token['full_name']  = user.get_full_name()
        token['role']       = user.role
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        # Añadimos datos del usuario en la respuesta del login
        data['user'] = {
            'id':        self.user.id,
            'email':     self.user.email,
            'full_name': self.user.get_full_name(),
            'role':      self.user.role,
            'phone':     self.user.phone,
        }
        return data


# ── Registro ─────────────────────────────────────────────────
class UserRegistrationSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(
        write_only=True, required=True,
        validators=[validate_password],
        style={'input_type': 'password'},
    )
    password2 = serializers.CharField(
        write_only=True, required=True,
        label='Confirmar contraseña',
        style={'input_type': 'password'},
    )

    class Meta:
        model  = User
        fields = [
            'email', 'first_name', 'last_name',
            'phone', 'role', 'password', 'password2',
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError(
                {'password': 'Las contraseñas no coinciden.'}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)   # Hashing seguro con PBKDF2
        user.save()
        return user


# ── Perfil (lectura) ─────────────────────────────────────────
class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = [
            'id', 'email', 'first_name', 'last_name',
            'phone', 'role', 'created_at',
        ]
        read_only_fields = ['id', 'email', 'role', 'created_at']
