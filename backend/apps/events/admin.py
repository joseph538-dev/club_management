from django.contrib import admin
from .models import EventRequest, ApprovalLog, EventRegistration

class ApprovalLogInLine(admin.TabularInline):
    model = ApprovalLog
    extra = 0
    readonly_fields = ['stage', 'actor', 'action', 'comments', 'created_at']

class EventRegistrationInline(admin.TabularInline):
    model = EventRegistration
    extra = 0

@admin.register(EventRequest)
class EventRequestAdmin(admin.ModelAdmin):
    list_display = [
        'title',
        'club',
        'created_by',
        'status',
        'current_stage',
        'date',
        'venue',
        'created_at'
    ]
    list_filter = ['status', 'current_stage', 'category', 'club']
    search_fields = ['title', 'subtitle', 'about', 'club__name']
    inlines = [ApprovalLogInLine, EventRegistrationInline]

@admin.register(ApprovalLog)
class ApprovalLogAdmin(admin.ModelAdmin):
    list_display = ['event_request', 'stage', 'actor', 'action', 'created_at']
    list_filter = ['stage', 'action']
    search_fields = ['event_request__title', 'actor__name', 'comments']

@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = ['event_request', 'user', 'status', 'registered_at']
    list_filter = ['status']
    search_fields = ['event_request__title', 'user__name', 'user__email']
