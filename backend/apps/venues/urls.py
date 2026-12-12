from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VenueViewSet, TagViewSet

router = DefaultRouter()
router.register('tags', TagViewSet, basename='venue-tags')
router.register('', VenueViewSet, basename='venues')

urlpatterns = [
    path('', include(router.urls)),
]
