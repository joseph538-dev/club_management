from django.conf import settings
from django.db import models
from django.db.models import F, Q, Value
from django.contrib.postgres.constraints import ExclusionConstraint
from django.contrib.postgres.fields import DateTimeRangeField, RangeOperators
from django.utils import timezone
from apps.users.models import RoleChoices


class AdminActionLog(models.Model):
    admin_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='admin_actions')
    action_type = models.CharField(max_length=60)
    request = models.ForeignKey('events.EventRequest', null=True, blank=True, on_delete=models.PROTECT, related_name='admin_actions')
    target_type = models.CharField(max_length=80, blank=True, default='')
    target_id = models.CharField(max_length=80, blank=True, default='')
    reason = models.TextField(blank=True, default='')
    previous_state = models.JSONField(default=dict, blank=True)
    new_state = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValueError('Admin audit records are immutable.')
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValueError('Admin audit records are immutable.')


class AcademicYear(models.Model):
    name = models.CharField(max_length=40, unique=True)
    starts_on = models.DateField()
    ends_on = models.DateField()
    is_active = models.BooleanField(default=False)

    class Meta:
        ordering = ['-starts_on']
        constraints = [
            models.CheckConstraint(condition=Q(ends_on__gte=models.F('starts_on')), name='academic_year_valid_dates'),
            models.UniqueConstraint(fields=['is_active'], condition=Q(is_active=True), name='only_one_active_academic_year'),
        ]


class PlatformSetting(models.Model):
    key = models.CharField(max_length=100, unique=True)
    value = models.JSONField(default=dict)
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    updated_at = models.DateTimeField(auto_now=True)


class RoleAssignment(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='role_assignments')
    previous_role = models.CharField(max_length=30, blank=True, default='')
    role = models.CharField(max_length=30)
    scope_type = models.CharField(max_length=10, choices=[('club', 'Club'), ('venue', 'Venue'), ('none', 'Global')])
    scope_id = models.PositiveBigIntegerField(null=True, blank=True)
    effective_from = models.DateTimeField(default=timezone.now)
    effective_to = models.DateTimeField(null=True, blank=True)
    ended_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.PROTECT, related_name='role_assignments_ended')
    end_reason = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['-effective_from']
        constraints = [models.UniqueConstraint(fields=['user', 'role', 'scope_type', 'scope_id'], condition=Q(effective_to__isnull=True), name='one_open_role_assignment')]


class RoleDelegation(models.Model):
    APPROVER_ROLES = [
        RoleChoices.CLUB_ADVISOR,
        RoleChoices.EVENT_IN_CHARGE,
        RoleChoices.VENUE_COORDINATOR,
        RoleChoices.HRD_CELL,
        RoleChoices.PRINCIPAL,
    ]
    SCOPE_CHOICES = [('club', 'Club'), ('venue', 'Venue'), ('none', 'Global')]
    STATUS_CHOICES = [('PENDING', 'Pending'), ('ACCEPTED', 'Accepted'), ('REJECTED', 'Rejected')]

    role = models.CharField(max_length=30, choices=[(role, role.replace('_', ' ').title()) for role in APPROVER_ROLES])
    scope_type = models.CharField(max_length=10, choices=SCOPE_CHOICES)
    scope_id = models.PositiveBigIntegerField(null=True, blank=True)
    delegator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='delegations_given')
    delegate = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='delegations_received')
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='admin_created_delegations')
    reason = models.TextField()
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='PENDING', db_index=True)
    response_reason = models.TextField(blank=True, default='')
    responded_at = models.DateTimeField(null=True, blank=True)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    revoked_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='delegations_revoked')
    revoked_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.CheckConstraint(condition=Q(ends_at__gt=F('starts_at')), name='role_delegation_valid_window'),
            models.CheckConstraint(
                condition=(Q(scope_type='none', scope_id__isnull=True) | Q(scope_type__in=['club', 'venue'], scope_id__isnull=False)),
                name='role_delegation_scope_matches_id',
            ),
            ExclusionConstraint(
                name='one_scoped_active_role_delegation_per_scope',
                expressions=[
                    ('role', RangeOperators.EQUAL),
                    ('scope_type', RangeOperators.EQUAL),
                    ('scope_id', RangeOperators.EQUAL),
                    (models.Func(F('starts_at'), F('ends_at'), Value('[)'), function='TSTZRANGE', output_field=DateTimeRangeField()), RangeOperators.OVERLAPS),
                ],
                condition=Q(revoked_at__isnull=True, status='ACCEPTED', scope_type__in=['club', 'venue']),
            ),
            ExclusionConstraint(
                name='one_global_active_role_delegation_per_role',
                expressions=[
                    ('role', RangeOperators.EQUAL),
                    (models.Func(F('starts_at'), F('ends_at'), Value('[)'), function='TSTZRANGE', output_field=DateTimeRangeField()), RangeOperators.OVERLAPS),
                ],
                condition=Q(revoked_at__isnull=True, status='ACCEPTED', scope_type='none'),
            ),
        ]

    def __str__(self):
        return f'{self.role}: {self.delegator} → {self.delegate}'
