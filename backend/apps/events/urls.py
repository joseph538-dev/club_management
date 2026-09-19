from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EventFeedViewSet

router = DefaultRouter()
router.register('', EventFeedViewSet, basename='events-feed')

urlpatterns = [
    path('', include(router.urls)),
]
