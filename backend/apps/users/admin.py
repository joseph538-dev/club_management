from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['name', 'email', 'role', 'registration_id', 'staff_id', 'department', 'is_active']
    list_filter = ['role', 'department', 'is_active']
    search_fields = ['name', 'email', 'registration_id', 'staff_id']
    ordering = ['name']
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal info', {'fields': ('name', 'avatar', 'phone', 'department', 'designation', 'semester')}),
        ('Role & Identifiers', {'fields': ('role', 'registration_id', 'staff_id')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'role', 'password', 'registration_id', 'staff_id', 'department'),
        }),
    )
