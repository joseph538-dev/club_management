from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EventRequestViewSet

router = DefaultRouter()
router.register('', EventRequestViewSet, basename='event-requests')

urlpatterns = [
    path('', include(router.urls)),
]
