from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ( CategoriaViewSet, PlataformaViewSet, VideojuegoListCreateView, VideojuegoDetailView)

# Router para los ViewSets  genera automáticamente las rutas para las operaciones CRUD de categorías y plataformas.
router = DefaultRouter()

#conecta cada ViewSets con su ruta
router.register(r'categorias', CategoriaViewSet)
router.register(r'plataformas', PlataformaViewSet)


from rest_framework_simplejwt.views import (TokenObtainPairView, TokenRefreshView)

urlpatterns = [
    path('', include(router.urls)),

    path('videojuegos/', VideojuegoListCreateView.as_view()),
    path('videojuegos/<int:pk>/', VideojuegoDetailView.as_view()),

    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

