from django.contrib import admin
from .models import Categoria, Plataforma, Videojuego


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'descripcion')
    search_fields = ('nombre',)


@admin.register(Plataforma)
class PlataformaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'tipo', 'fabricante')
    list_filter = ('tipo',)
    search_fields = ('nombre',)


@admin.register(Videojuego)
class VideojuegoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'precio', 'fecha_lanzamiento', 'disponibilidad', 'activo')
    list_filter = ('categoria', 'disponibilidad', 'activo')
    search_fields = ('nombre', 'descripcion')
    filter_horizontal = ('plataformas',)