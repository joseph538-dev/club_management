from django.contrib import admin
from .models import Venue, Tag

class TagInline(admin.TabularInline):
    model = Tag
    extra = 0

@admin.register(Venue)
class VenueAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'capacity', 'venue_type', 'location', 'coordinator', 'is_active']
    list_filter = ['venue_type', 'is_active']
    search_fields = ['name', 'code', 'location']
    inlines = [TagInline]

@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ['venue', 'club', 'event_request', 'date', 'time_slot', 'status', 'created_at']
    list_filter = ['status', 'date']
    search_fields = ['venue__name', 'club__name', 'event_request__title']
