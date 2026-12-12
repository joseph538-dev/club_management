from django.urls import path
from .views import ApprovalsViewSet

urlpatterns = [
    path('pending/', ApprovalsViewSet.as_view({'get': 'pending'}), name='approvals-pending'),
    path('history/', ApprovalsViewSet.as_view({'get': 'history'}), name='approvals-history'),
]
