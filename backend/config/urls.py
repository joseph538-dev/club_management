from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def api_root(request):
    return JsonResponse({
        "name": "Hive API",
        "version": "1.0.0",
        "status": "online",
        "endpoints": {
            "auth": "/api/auth/",
            "users": "/api/users/",
            "clubs": "/api/clubs/",
            "venues": "/api/venues/",
            "event_requests": "/api/event-requests/",
            "approvals": "/api/approvals/",
            "notifications": "/api/notifications/",
        }
    })

urlpatterns = [
    path('', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls_auth')),
    path('api/users/', include('apps.users.urls')),
    path('api/clubs/', include('apps.clubs.urls')),
    path('api/venues/', include('apps.venues.urls')),
    path('api/event-requests/', include('apps.events.urls_event_requests')),
    path('api/events/', include('apps.events.urls')),
    path('api/approvals/', include('apps.events.urls_approvals')),
    path('api/notifications/', include('apps.notifications.urls')),
    path('api/admin/', include('apps.adminops.urls')),
]
