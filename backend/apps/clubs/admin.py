from django.contrib import admin
from .models import Club, ClubMember

class ClubMemberInline(admin.TabularInline):
    model = ClubMember
    extra = 1

@admin.register(Club)
class ClubAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'category', 'lead', 'advisor', 'is_active', 'created_at']
    list_filter = ['category', 'is_active']
    search_fields = ['name', 'code', 'description']
    inlines = [ClubMemberInline]

@admin.register(ClubMember)
class ClubMemberAdmin(admin.ModelAdmin):
    list_display = ['user', 'club', 'role_in_club', 'joined_at']
    list_filter = ['role_in_club', 'club']
    search_fields = ['user__name', 'user__email', 'club__name']
