
from datetime import date
from rest_framework import serializers
from .models import Categoria, Plataforma, Videojuego


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = '__all__'


class PlataformaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plataforma
        fields = '__all__'


class VideojuegoSerializer(serializers.ModelSerializer):

    def validate_precio(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "El precio no puede ser negativo."
            )

        if value > 150000:
            raise serializers.ValidationError(
                "El precio no puede superar los $150.000."
            )

        return value

    def validate_nombre(self, value):
        value = value.strip()

        if len(value) < 2:
            raise serializers.ValidationError(
                "El nombre debe tener al menos 2 caracteres."
            )

        if len(value) > 100:
            raise serializers.ValidationError(
                "El nombre no puede superar los 100 caracteres."
            )

        return value

    def validate_descripcion(self, value):
        value = value.strip()

        if len(value) < 10:
            raise serializers.ValidationError(
                "La descripción debe tener al menos 10 caracteres."
            )

        return value

    def validate_fecha_lanzamiento(self, value):
        if value.year < 1950:
            raise serializers.ValidationError(
                "La fecha no puede ser anterior a 1950."
            )

        if value > date.today():
            raise serializers.ValidationError(
                "La fecha de lanzamiento no puede ser futura."
            )

        return value

    class Meta:
        model = Videojuego
        fields = '__all__'
