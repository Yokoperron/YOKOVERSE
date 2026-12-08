from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework import viewsets, generics, mixins
from .models import Categoria, Plataforma, Videojuego
from .serializers import (
    CategoriaSerializer,
    PlataformaSerializer,
    VideojuegoSerializer
)

# Create your views here.


# Viewset: CRUD completo de categorías
class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]


# Viewset: CRUD completo de plataformas
class PlataformaViewSet(viewsets.ModelViewSet):
    queryset = Plataforma.objects.all()
    serializer_class = PlataformaSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]


# GENERICS + MIXINS: CRUD de videojuegos


#Trabaja con la lista completa de videojuegos.
class VideojuegoListCreateView(
    mixins.ListModelMixin,  #listar registros
    mixins.CreateModelMixin, #crear registros
    generics.GenericAPIView 
):
    queryset = Videojuego.objects.all()
    serializer_class = VideojuegoSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request, *args, **kwargs):
        return self.list(request, *args, **kwargs)

    def post(self, request, *args, **kwargs):
        return self.create(request, *args, **kwargs)


#Trabaja con un videojuego identificado por su ID.
class VideojuegoDetailView(
    mixins.RetrieveModelMixin, #recuperar un registro
    mixins.UpdateModelMixin, #actualizar un registro
    mixins.DestroyModelMixin, #eliminar un registro
    generics.GenericAPIView
):
    queryset = Videojuego.objects.all()
    serializer_class = VideojuegoSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request, *args, **kwargs):
        return self.retrieve(request, *args, **kwargs)

    def put(self, request, *args, **kwargs):
        return self.update(request, *args, **kwargs)

    def patch(self, request, *args, **kwargs):
        return self.partial_update(request, *args, **kwargs)

    def delete(self, request, *args, **kwargs):
        return self.destroy(request, *args, **kwargs)
