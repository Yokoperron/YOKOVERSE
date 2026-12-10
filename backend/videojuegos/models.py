from django.db import models
from django.core.validators import MinValueValidator

# Create your models here.


class Categoria(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    descripcion = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nombre


class Plataforma(models.Model):

    TIPOS = [
        # Dispositivos y hardware
        ('CONSOLA', 'Consola'),
        ('PC', 'Computador'),
        ('PORTATIL', 'Consola portátil'),
        ('MOVIL', 'Dispositivo móvil'),
        ('VR', 'Realidad virtual'),

        # Distribución digital
        ('TIENDA', 'Tienda digital'),

        # Servicios digitales
        ('SUSCRIPCION', 'Servicio de suscripción'),
        ('NUBE', 'Cloud Gaming'),
    ]

    nombre = models.CharField(max_length=100, unique=True)
    tipo = models.CharField(max_length=20, choices=TIPOS)
    fabricante = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.nombre


class Videojuego(models.Model):

    DISPONIBILIDAD = [
        ('MULTIPLATAFORMA', 'Multiplataforma'),
        ('EXCLUSIVO_CONSOLA', 'Exclusivo de consola'),
        ('EXCLUSIVO_TOTAL', 'Exclusivo total'),
    ]

    nombre = models.CharField(max_length=100, unique=True)
    descripcion = models.TextField()
    precio = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)]
    )
    fecha_lanzamiento = models.DateField()
    imagen = models.ImageField(
        upload_to='portadas/',
        blank=True,
        null=True
    )

    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.PROTECT,
        related_name='videojuegos'
    )

    plataformas = models.ManyToManyField(
        Plataforma,
        related_name='videojuegos'
    )

    disponibilidad = models.CharField(
        max_length=30,
        choices=DISPONIBILIDAD,
        default='MULTIPLATAFORMA'
    )

    activo = models.BooleanField(default=True)

    fecha_creacion = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nombre
