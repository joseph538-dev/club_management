from rest_framework.permissions import BasePermission, SAFE_METHODS
from .models import RoleChoices

class IsCollegeAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.COLLEGE_ADMIN or request.user.is_superuser
        ))

class IsClubAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.CLUB_ADMIN or
            request.user.role == RoleChoices.COLLEGE_ADMIN or
            request.user.is_superuser
        ))

class IsClubAdvisor(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.CLUB_ADVISOR or
            request.user.role == RoleChoices.COLLEGE_ADMIN or
            request.user.is_superuser
        ))

class IsEventInCharge(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.EVENT_IN_CHARGE or
            request.user.role == RoleChoices.COLLEGE_ADMIN or
            request.user.is_superuser
        ))

class IsVenueCoordinator(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.VENUE_COORDINATOR or
            request.user.role == RoleChoices.COLLEGE_ADMIN or
            request.user.is_superuser
        ))

class IsHRDCell(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.HRD_CELL or
            request.user.role == RoleChoices.COLLEGE_ADMIN or
            request.user.is_superuser
        ))

class IsPrincipal(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.PRINCIPAL or
            request.user.role == RoleChoices.COLLEGE_ADMIN or
            request.user.is_superuser
        ))

class IsAnyApprover(BasePermission):
    def has_permission(self, request, view):
        approver_roles = {
            RoleChoices.CLUB_ADVISOR,
            RoleChoices.EVENT_IN_CHARGE,
            RoleChoices.VENUE_COORDINATOR,
            RoleChoices.HRD_CELL,
            RoleChoices.PRINCIPAL,
            RoleChoices.COLLEGE_ADMIN,
        }
        return bool(request.user and request.user.is_authenticated and (
            request.user.role in approver_roles or request.user.is_superuser
        ))

class ReadOnlyOrCollegeAdmin(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(request.user and request.user.is_authenticated and (
            request.user.role == RoleChoices.COLLEGE_ADMIN or request.user.is_superuser
        ))
