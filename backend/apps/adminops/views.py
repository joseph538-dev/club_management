from django.db import IntegrityError, transaction
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Q
from django.utils import timezone
from rest_framework import serializers, status, viewsets
from rest_framework.throttling import UserRateThrottle
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.events.models import EventRequest
from apps.events.serializers import EventRequestListSerializer
from apps.events.services import ApprovalWorkflowService, WorkflowConflict
from apps.clubs.models import Club
from apps.venues.models import Venue
from apps.users.models import RoleChoices, User
from apps.users.permissions import IsCollegeAdmin
from .models import AcademicYear, AdminActionLog, PlatformSetting, RoleAssignment, RoleDelegation


class AdminWriteThrottle(UserRateThrottle):
    scope = 'admin_write'


class AdminActionLogSerializer(serializers.ModelSerializer):
    admin_user_name = serializers.CharField(source='admin_user.name', read_only=True)

    class Meta:
        model = AdminActionLog
        fields = [
            'id',
            'admin_user',
            'admin_user_name',
            'action_type',
            'request',
            'target_type',
            'target_id',
            'reason',
            'previous_state',
            'new_state',
            'created_at',
        ]
        read_only_fields = fields


class AdminViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated, IsCollegeAdmin]

    def get_throttles(self):
        if self.action in ['rollback', 'cancel', 'role_assignments', 'end_role_assignment', 'academic_years', 'platform_settings', 'role_delegations', 'revoke_role_delegation', 'update_credentials'] and self.request.method not in ['GET', 'HEAD', 'OPTIONS']:
            return [AdminWriteThrottle()]
        return []

    @action(detail=True, methods=['post'], url_path='update-credentials')
    def update_credentials(self, request, pk=None):
        """Allow College Admin to view/edit login IDs and reset password for any user."""
        user = User.objects.filter(pk=pk).first()
        if not user:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data
        previous = {
            'email': user.email,
            'registration_id': user.registration_id,
            'staff_id': user.staff_id,
        }
        changed_fields = []
        audit_new = dict(previous)

        if 'email' in data:
            email = str(data.get('email') or '').strip().lower()
            if not email:
                raise ValidationError({'email': 'Login email cannot be empty.'})
            if User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
                raise ValidationError({'email': 'Another account already uses this email.'})
            if email != user.email:
                user.email = email
                changed_fields.append('email')
                audit_new['email'] = email

        if 'registration_id' in data:
            reg_id = str(data.get('registration_id') or '').strip() or None
            if reg_id and User.objects.filter(registration_id__iexact=reg_id).exclude(pk=user.pk).exists():
                raise ValidationError({'registration_id': 'Another account already uses this Registration ID.'})
            if reg_id != user.registration_id:
                user.registration_id = reg_id
                changed_fields.append('registration_id')
                audit_new['registration_id'] = reg_id

        if 'staff_id' in data:
            staff_id = str(data.get('staff_id') or '').strip() or None
            if staff_id and User.objects.filter(staff_id__iexact=staff_id).exclude(pk=user.pk).exists():
                raise ValidationError({'staff_id': 'Another account already uses this Staff ID.'})
            if staff_id != user.staff_id:
                user.staff_id = staff_id
                changed_fields.append('staff_id')
                audit_new['staff_id'] = staff_id

        new_password = str(data.get('password') or '')
        password_changed = False
        if new_password:
            if len(new_password) < 6:
                raise ValidationError({'password': 'New password must be at least 6 characters.'})
            user.set_password(new_password)
            changed_fields.append('password')
            password_changed = True

        if not changed_fields:
            return Response({
                'id': user.pk,
                'name': user.name,
                'email': user.email,
                'registration_id': user.registration_id,
                'staff_id': user.staff_id,
                'role': user.role,
                'password_changed': False,
            })

        reason = str(data.get('reason') or '').strip() or 'Updated login credentials via College Admin portal.'
        audit_new['password_changed'] = password_changed

        with transaction.atomic():
            user.save(update_fields=[*changed_fields, 'updated_at'])
            AdminActionLog.objects.create(
                admin_user=request.user,
                action_type='UPDATE_CREDENTIALS',
                target_type='user',
                target_id=str(user.pk),
                reason=reason,
                previous_state=previous,
                new_state=audit_new,
            )

        return Response({
            'id': user.pk,
            'name': user.name,
            'email': user.email,
            'registration_id': user.registration_id,
            'staff_id': user.staff_id,
            'role': user.role,
            'password_changed': password_changed,
        })

    @action(detail=False, methods=['get'])
    def requests(self, request):
        qs = EventRequest.objects.select_related('club', 'venue', 'created_by').all()
        for key, field in [('status', 'status'), ('stage', 'current_stage'), ('club', 'club_id'), ('venue', 'venue_id')]:
            if request.query_params.get(key):
                qs = qs.filter(**{field: request.query_params[key]})
        if request.query_params.get('search'):
            q = request.query_params['search']
            qs = qs.filter(Q(title__icontains=q) | Q(club__name__icontains=q) | Q(venue__name__icontains=q) | Q(pk__icontains=q))
        page = self.paginate_queryset(qs.order_by('-created_at'), request)
        return self.get_paginated_response(EventRequestListSerializer(page, many=True, context={'request': request}).data)

    def paginate_queryset(self, qs, request):
        from rest_framework.pagination import PageNumberPagination
        paginator = PageNumberPagination()
        paginator.page_size = 50
        paginator.request = request
        self._paginator = paginator
        return paginator.paginate_queryset(qs, request, view=self)

    def get_paginated_response(self, data):
        return self._paginator.get_paginated_response(data)

    @staticmethod
    def _delegation_data(item, admin):
        return {
            'id': item.pk, 'role': item.role, 'scope_type': item.scope_type,
            'scope_id': item.scope_id, 'delegator_id': item.delegator_id,
            'delegator_name': item.delegator.name, 'delegate_id': item.delegate_id,
            'delegate_name': item.delegate.name, 'created_by_id': item.created_by_id,
            'created_by_name': item.created_by.name,
            'reason': item.reason, 'status': item.status,
            'response_reason': item.response_reason, 'responded_at': item.responded_at,
            'starts_at': item.starts_at, 'ends_at': item.ends_at,
            'revoked_at': item.revoked_at, 'can_revoke': item.created_by_id == admin.pk and item.revoked_at is None,
        }

    @action(detail=False, methods=['get'], url_path='my-delegations', permission_classes=[IsAuthenticated])
    def my_delegations(self, request):
        qs = RoleDelegation.objects.select_related('delegator', 'delegate', 'created_by').filter(
            delegate=request.user
        )
        return Response([self._delegation_data(item, request.user) for item in qs])

    @action(detail=True, methods=['post'], url_path='respond-delegation', permission_classes=[IsAuthenticated])
    def respond_delegation(self, request, pk=None):
        decision = str(request.data.get('decision', '')).strip().lower()
        reason = str(request.data.get('reason', '')).strip()
        if decision not in ['accept', 'reject']:
            raise ValidationError({'decision': 'Decision must be "accept" or "reject".'})
        if decision == 'reject' and not reason:
            raise ValidationError({'reason': 'Please provide a reason for rejecting this delegation request.'})
        with transaction.atomic():
            item = RoleDelegation.objects.select_for_update().select_related('delegator', 'delegate', 'created_by').filter(
                pk=pk, delegate=request.user
            ).first()
            if not item:
                return Response({'detail': 'Delegation request not found.'}, status=status.HTTP_404_NOT_FOUND)
            if item.revoked_at:
                return Response({'detail': 'This delegation request has been revoked.'}, status=status.HTTP_409_CONFLICT)
            if item.status != 'PENDING':
                return Response({'detail': f'This delegation request was already {item.status.lower()}.'}, status=status.HTTP_409_CONFLICT)
            if decision == 'accept':
                overlap = RoleDelegation.objects.select_for_update().filter(
                    role=item.role, scope_type=item.scope_type, scope_id=item.scope_id,
                    revoked_at__isnull=True, status='ACCEPTED',
                    starts_at__lt=item.ends_at, ends_at__gt=item.starts_at,
                ).exclude(pk=item.pk).exists()
                if overlap:
                    return Response({'detail': 'Another accepted delegation overlaps this role and time window.'}, status=status.HTTP_409_CONFLICT)
                item.status = 'ACCEPTED'
                item.response_reason = ''
            else:
                item.status = 'REJECTED'
                item.response_reason = reason
            item.responded_at = timezone.now()
            item.save(update_fields=['status', 'response_reason', 'responded_at'])
            from apps.notifications.models import Notification
            role_label = item.role.replace('_', ' ')
            if decision == 'accept':
                Notification.objects.create(
                    recipient=item.created_by,
                    title='Delegation Request Accepted',
                    message=f'{request.user.name} accepted the {role_label} delegation request (for {item.delegator.name}). You can continue the assignment process.',
                    category='delegation_accepted',
                    link=f'/roles/{item.pk}',
                )
            else:
                Notification.objects.create(
                    recipient=item.created_by,
                    title='Delegation Request Rejected',
                    message=f'{request.user.name} rejected the {role_label} delegation request (for {item.delegator.name}). Reason: {reason}',
                    category='delegation_rejected',
                    link=f'/roles/{item.pk}',
                )
        return Response(self._delegation_data(item, request.user))

    @action(detail=False, methods=['get', 'post'], url_path='role-delegations')
    def role_delegations(self, request):
        if request.method == 'GET':
            qs = RoleDelegation.objects.select_related('delegator', 'delegate', 'created_by')
            page = self.paginate_queryset(qs, request)
            return self.get_paginated_response([self._delegation_data(item, request.user) for item in page])
        data = request.data
        role, scope_type, scope_id = data.get('role'), data.get('scope_type'), data.get('scope_id')
        reason = str(data.get('reason', '')).strip()
        if not reason:
            raise ValidationError({'reason': 'A reason is required.'})
        if role not in RoleDelegation.APPROVER_ROLES:
            raise ValidationError({'role': 'Choose an approval role.'})
        if scope_type not in ['club', 'venue', 'none'] or ((scope_type == 'none') != (scope_id is None)):
            raise ValidationError({'scope_type': 'Choose a valid role scope.'})
        expected_scope = 'club' if role in [RoleChoices.CLUB_ADVISOR, RoleChoices.EVENT_IN_CHARGE] else ('venue' if role == RoleChoices.VENUE_COORDINATOR else 'none')
        if scope_type != expected_scope:
            raise ValidationError({'scope_type': 'The scope does not match this approval role.'})
        try:
            starts_at = serializers.DateTimeField().run_validation(data.get('starts_at'))
            ends_at = serializers.DateTimeField().run_validation(data.get('ends_at'))
        except Exception as exc:
            raise ValidationError({'starts_at': 'Provide valid start and end timestamps.'}) from exc
        if ends_at <= starts_at:
            raise ValidationError({'ends_at': 'End must be after start; delegations cannot be open-ended.'})
        holder = None
        if scope_type == 'club':
            club = Club.objects.filter(pk=scope_id).first()
            holder_id = getattr(club, {RoleChoices.CLUB_ADVISOR: 'advisor_id', RoleChoices.EVENT_IN_CHARGE: 'event_in_charge_id'}[role], None) if club else None
            holder = User.objects.filter(pk=holder_id, is_active=True).first()
        elif scope_type == 'venue':
            venue = Venue.objects.filter(pk=scope_id).first()
            holder = User.objects.filter(pk=venue.coordinator_id if venue else None, is_active=True).first()
        else:
            holder = User.objects.filter(pk=data.get('delegator_id'), role=role, is_active=True).first() if data.get('delegator_id') else User.objects.filter(role=role, is_active=True).order_by('id').first()
        if not holder:
            raise ValidationError({'delegator_id': 'There is no active assigned role holder in this scope.'})
        if data.get('delegator_id') and str(data.get('delegator_id')) != str(holder.pk):
            raise ValidationError({'delegator_id': 'The delegator must be the current assigned holder.'})
        delegate = User.objects.filter(pk=data.get('delegate_id'), is_active=True).first()
        staff_roles = [RoleChoices.CLUB_ADVISOR, RoleChoices.EVENT_IN_CHARGE, RoleChoices.VENUE_COORDINATOR, RoleChoices.HRD_CELL, RoleChoices.PRINCIPAL]
        if not delegate or (not delegate.staff_id and delegate.role not in staff_roles):
            raise ValidationError({'delegate_id': 'Choose an active staff or faculty account.'})
        if delegate.pk == holder.pk:
            raise ValidationError({'delegate_id': 'The holder cannot delegate to themselves.'})
        now = timezone.now()
        if RoleDelegation.objects.filter(delegate=holder, revoked_at__isnull=True, status='ACCEPTED', starts_at__lte=now, ends_at__gt=now).exists():
            raise ValidationError({'delegator_id': 'A current delegate cannot delegate onward.'})
        with transaction.atomic():
            if RoleDelegation.objects.select_for_update().filter(role=role, scope_type=scope_type, scope_id=scope_id, revoked_at__isnull=True, status='ACCEPTED', starts_at__lt=ends_at, ends_at__gt=starts_at).exists():
                return Response({'detail': 'An accepted delegation already overlaps this role and scope.'}, status=status.HTTP_409_CONFLICT)
            item = RoleDelegation.objects.create(role=role, scope_type=scope_type, scope_id=scope_id, delegator=holder, delegate=delegate, created_by=request.user, reason=reason, status='PENDING', starts_at=starts_at, ends_at=ends_at)
            AdminActionLog.objects.create(admin_user=request.user, action_type='CREATE_ROLE_DELEGATION', target_type='role_delegation', target_id=str(item.pk), reason=reason, new_state={'role': role, 'scope_type': scope_type, 'scope_id': scope_id, 'delegator_id': holder.pk, 'delegate_id': delegate.pk, 'status': 'PENDING', 'starts_at': starts_at.isoformat(), 'ends_at': ends_at.isoformat()})
            from apps.notifications.models import Notification
            role_label = role.replace('_', ' ')
            Notification.objects.create(
                recipient=delegate,
                title='Delegation Request',
                message=f'{request.user.name} requested you to cover {role_label} (for {holder.name}) from {starts_at.strftime("%b %d, %I:%M %p")} to {ends_at.strftime("%b %d, %I:%M %p")}. Reason: {reason}',
                category='delegation_request',
                link=f'/delegations/{item.pk}',
            )
            Notification.objects.create(
                recipient=holder,
                title='Delegation Request Sent',
                message=f'A delegation request for your {role_label} role was sent to {delegate.name} until {ends_at.strftime("%b %d, %I:%M %p")}. Reason: {reason}',
                category='workflow',
                link='/approvals',
            )
        item = RoleDelegation.objects.select_related('delegator', 'delegate', 'created_by').get(pk=item.pk)
        return Response(self._delegation_data(item, request.user), status=201)

    @action(detail=True, methods=['post'], url_path='revoke-delegation')
    def revoke_role_delegation(self, request, pk=None):
        reason = str(request.data.get('reason', '')).strip()
        if not reason:
            raise ValidationError({'reason': 'A reason is required.'})
        with transaction.atomic():
            item = RoleDelegation.objects.select_for_update().filter(pk=pk, created_by=request.user).first()
            if not item:
                raise ValidationError('Delegation not found or it was created by another administrator.')
            if item.revoked_at:
                return Response({'detail': 'Delegation has already been revoked.'}, status=status.HTTP_409_CONFLICT)
            item.revoked_by, item.revoked_at = request.user, timezone.now()
            item.save(update_fields=['revoked_by', 'revoked_at'])
            AdminActionLog.objects.create(admin_user=request.user, action_type='REVOKE_ROLE_DELEGATION', target_type='role_delegation', target_id=str(item.pk), reason=reason, previous_state={'revoked_at': None}, new_state={'revoked_at': item.revoked_at.isoformat()})
        return Response({'id': item.pk, 'revoked_at': item.revoked_at})

    @action(detail=True, methods=['post'], url_path='rollback')
    def rollback(self, request, pk=None):
        event = EventRequest.objects.get(pk=pk)
        stage = request.data.get('stage')
        if stage not in [value for value, _ in event._meta.get_field('current_stage').choices if value != 'COMPLETED']:
            raise ValidationError({'stage': 'Unknown approval stage.'})
        try:
            updated = ApprovalWorkflowService.rollback(event, request.user, stage, request.data.get('reason', ''))
        except WorkflowConflict as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_409_CONFLICT)
        except DjangoValidationError as exc:
            raise ValidationError(exc.message_dict if hasattr(exc, 'message_dict') else exc.messages)
        return Response(EventRequestListSerializer(updated, context={'request': request}).data)

    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel(self, request, pk=None):
        event = EventRequest.objects.get(pk=pk)
        try:
            updated = ApprovalWorkflowService.cancel(event, request.user, request.data.get('reason', ''))
        except WorkflowConflict as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_409_CONFLICT)
        except DjangoValidationError as exc:
            raise ValidationError(exc.message_dict if hasattr(exc, 'message_dict') else exc.messages)
        return Response(EventRequestListSerializer(updated, context={'request': request}).data)

    @action(detail=False, methods=['get'], url_path='audit-log')
    def audit_log(self, request):
        qs = AdminActionLog.objects.select_related('admin_user', 'request').all()
        return Response(AdminActionLogSerializer(qs[:500], many=True).data)

    @action(detail=False, methods=['get', 'post'], url_path='role-assignments')
    def role_assignments(self, request):
        if request.method == 'GET':
            qs = RoleAssignment.objects.select_related('user', 'ended_by')
            return Response([{'id': x.id, 'user_id': x.user_id, 'user_name': x.user.name, 'role': x.role, 'scope_type': x.scope_type, 'scope_id': x.scope_id, 'effective_from': x.effective_from, 'effective_to': x.effective_to, 'end_reason': x.end_reason} for x in qs])
        data = request.data
        user = User.objects.filter(pk=data.get('user_id'), is_active=True).first()
        if not user:
            raise ValidationError({'user_id': 'Choose an existing active account.'})
        role = data.get('role')
        valid_roles = [value for value, _ in RoleChoices.choices]
        if role not in valid_roles or role == RoleChoices.STUDENT:
            raise ValidationError({'role': 'Choose a supported non-student role.'})
        if user.pk == request.user.pk:
            raise ValidationError('College Admin cannot change its own role.')
        reason = data.get('reason', '').strip()
        if not reason:
            raise ValidationError({'reason': 'A reason is required.'})
        scope_type = data.get('scope_type', 'none')
        scope_id = data.get('scope_id')
        if (scope_type == 'none') != (scope_id is None):
            raise ValidationError({'scope_id': 'Global roles have no id; scoped roles require one.'})
        if role != RoleChoices.CLUB_ADMIN and role in [RoleChoices.CLUB_ADVISOR, RoleChoices.EVENT_IN_CHARGE] and scope_type != 'club':
            raise ValidationError({'scope_type': 'This role requires club scope.'})
        if role == RoleChoices.VENUE_COORDINATOR and scope_type != 'venue':
            raise ValidationError({'scope_type': 'Venue Coordinator requires venue scope.'})
        with transaction.atomic():
            user = User.objects.select_for_update().get(pk=user.pk, is_active=True)
            if RoleAssignment.objects.select_for_update().filter(user=user, effective_to__isnull=True).exists():
                return Response({'detail': 'End the user’s active role assignment before assigning another role.'}, status=status.HTTP_409_CONFLICT)
            if RoleAssignment.objects.filter(user=user, role=role, scope_type=scope_type, scope_id=scope_id, effective_to__isnull=True).exists():
                raise ValidationError({'role': 'This assignment is already active.'})
            if scope_type == 'club':
                club = Club.objects.select_for_update().filter(pk=scope_id).first()
                if not club:
                    raise ValidationError({'scope_id': 'Select an existing club.'})
                active = RoleAssignment.objects.filter(role=role, scope_type='club', scope_id=scope_id, effective_to__isnull=True).exclude(user=user).exists()
                if active:
                    return Response({'detail': 'This club role already has an active assignment. End it before assigning another user.'}, status=status.HTTP_409_CONFLICT)
            elif scope_type == 'venue':
                venue = Venue.objects.select_for_update().filter(pk=scope_id).first()
                if not venue:
                    raise ValidationError({'scope_id': 'Select an existing venue.'})
                active = RoleAssignment.objects.filter(role=role, scope_type='venue', scope_id=scope_id, effective_to__isnull=True).exclude(user=user).exists()
                if active:
                    return Response({'detail': 'This venue role already has an active assignment. End it before assigning another user.'}, status=status.HTTP_409_CONFLICT)
            if user.role in [RoleChoices.STUDENT, RoleChoices.CLUB_ADMIN] and role not in [RoleChoices.STUDENT, RoleChoices.CLUB_ADMIN]:
                if not user.staff_id:
                    raise ValidationError({'user_id': 'Staff and faculty roles require an existing staff account.'})
            previous_role = user.role
            assignment = RoleAssignment.objects.create(user=user, role=role, previous_role=previous_role, scope_type=scope_type, scope_id=scope_id)
            user.role = role
            user.save(update_fields=['role', 'updated_at'])
            if role == RoleChoices.CLUB_ADMIN:
                club = Club.objects.filter(pk=scope_id).first() if scope_type == 'club' else None
                if not club:
                    raise ValidationError({'scope_id': 'Select an existing club for a Club Admin.'})
                if club.lead_id and club.lead_id != user.pk:
                    return Response({'detail': 'This club already has a lead. End or transfer the current assignment first.'}, status=status.HTTP_409_CONFLICT)
                club.lead = user
                club.save(update_fields=['lead', 'updated_at'])
            elif role == RoleChoices.CLUB_ADVISOR:
                club = Club.objects.filter(pk=scope_id).first() if scope_type == 'club' else None
                if not club:
                    raise ValidationError({'scope_id': 'Select an existing club for a Club Advisor.'})
                if club.advisor_id and club.advisor_id != user.pk:
                    return Response({'detail': 'This club already has an advisor. End or transfer the current assignment first.'}, status=status.HTTP_409_CONFLICT)
                club.advisor = user
                club.save(update_fields=['advisor', 'updated_at'])
            elif role == RoleChoices.EVENT_IN_CHARGE:
                club = Club.objects.filter(pk=scope_id).first() if scope_type == 'club' else None
                if not club:
                    raise ValidationError({'scope_id': 'Select an existing club for Event In-Charge.'})
                if club.event_in_charge_id and club.event_in_charge_id != user.pk:
                    return Response({'detail': 'This club already has an Event In-Charge. End or transfer the current assignment first.'}, status=status.HTTP_409_CONFLICT)
                club.event_in_charge = user
                club.save(update_fields=['event_in_charge', 'updated_at'])
            elif role == RoleChoices.VENUE_COORDINATOR:
                venue = Venue.objects.filter(pk=scope_id).first() if scope_type == 'venue' else None
                if not venue:
                    raise ValidationError({'scope_id': 'Select an existing venue for a Venue Coordinator.'})
                if venue.coordinator_id and venue.coordinator_id != user.pk:
                    return Response({'detail': 'This venue already has a coordinator. End or transfer the current assignment first.'}, status=status.HTTP_409_CONFLICT)
                venue.coordinator = user
                venue.save(update_fields=['coordinator', 'updated_at'])
            AdminActionLog.objects.create(admin_user=request.user, action_type='ASSIGN_ROLE', target_type='role_assignment', target_id=str(assignment.pk), reason=reason, previous_state={'role': previous_role}, new_state={'role': role, 'scope_type': scope_type, 'scope_id': scope_id})
        return Response({'id': assignment.pk, 'user_id': user.pk, 'role': role}, status=201)

    @action(detail=True, methods=['post'], url_path='end')
    def end_role_assignment(self, request, pk=None):
        reason = request.data.get('reason', '').strip()
        if not reason:
            raise ValidationError({'reason': 'A reason is required.'})
        with transaction.atomic():
            assignment = RoleAssignment.objects.select_for_update().select_related('user').filter(pk=pk).first()
            if not assignment:
                raise ValidationError('Role assignment not found.')
            if assignment.effective_to:
                return Response({'detail': 'Role assignment has already ended.'}, status=status.HTTP_409_CONFLICT)
            locked_user = User.objects.select_for_update().get(pk=assignment.user_id)
            assignment.effective_to = timezone.now()
            assignment.ended_by = request.user
            assignment.end_reason = reason
            assignment.save(update_fields=['effective_to', 'ended_by', 'end_reason'])
            if locked_user.role == assignment.role:
                locked_user.role = assignment.previous_role or RoleChoices.STUDENT
                locked_user.save(update_fields=['role', 'updated_at'])
            if assignment.scope_type == 'club':
                changes = {RoleChoices.CLUB_ADMIN: 'lead_id', RoleChoices.CLUB_ADVISOR: 'advisor_id', RoleChoices.EVENT_IN_CHARGE: 'event_in_charge_id'}
                field = changes.get(assignment.role)
                if field:
                    club = Club.objects.select_for_update().filter(pk=assignment.scope_id).first()
                    if club and getattr(club, field) == assignment.user_id:
                        setattr(club, field[:-3], None)
                        club.save(update_fields=[field[:-3], 'updated_at'])
            elif assignment.role == RoleChoices.VENUE_COORDINATOR and assignment.scope_type == 'venue':
                venue = Venue.objects.select_for_update().filter(pk=assignment.scope_id).first()
                if venue and venue.coordinator_id == assignment.user_id:
                    venue.coordinator = None
                    venue.save(update_fields=['coordinator', 'updated_at'])
            AdminActionLog.objects.create(admin_user=request.user, action_type='END_ROLE', target_type='role_assignment', target_id=str(assignment.pk), reason=reason, previous_state={'role': assignment.role, 'effective_to': None}, new_state={'role': locked_user.role, 'effective_to': assignment.effective_to.isoformat()})
        return Response({'id': assignment.pk, 'effective_to': assignment.effective_to, 'reason': reason})

    @action(detail=False, methods=['get', 'post'], url_path='academic-years')
    def academic_years(self, request):
        if request.method == 'GET':
            return Response(list(AcademicYear.objects.values()))
        data = request.data
        name = str(data.get('name', '')).strip()
        starts_on = serializers.DateField().run_validation(data.get('starts_on'))
        ends_on = serializers.DateField().run_validation(data.get('ends_on'))
        reason = str(data.get('reason', '')).strip()
        if not name:
            raise ValidationError({'name': 'A name is required.'})
        if not reason:
            raise ValidationError({'reason': 'A reason is required.'})
        if ends_on < starts_on:
            raise ValidationError({'ends_on': 'End date must be on or after the start date.'})
        with transaction.atomic():
            list(AcademicYear.objects.select_for_update().values_list('pk', flat=True))
            if AcademicYear.objects.filter(starts_on__lte=ends_on, ends_on__gte=starts_on).exists():
                raise ValidationError('Academic year date ranges cannot overlap.')
            previous_active = list(AcademicYear.objects.filter(is_active=True).values_list('name', flat=True))
            if data.get('is_active'):
                AcademicYear.objects.filter(is_active=True).update(is_active=False)
            year = AcademicYear.objects.create(name=name, starts_on=starts_on, ends_on=ends_on, is_active=data.get('is_active', False))
            AdminActionLog.objects.create(admin_user=request.user, action_type='CREATE_ACADEMIC_YEAR', target_type='academic_year', target_id=str(year.pk), reason=reason, previous_state={'active_years': previous_active}, new_state={'name': year.name, 'starts_on': year.starts_on.isoformat(), 'ends_on': year.ends_on.isoformat(), 'is_active': year.is_active})
        return Response({'id': year.pk, 'name': year.name, 'starts_on': year.starts_on, 'ends_on': year.ends_on, 'is_active': year.is_active}, status=201)

    @action(detail=False, methods=['get', 'post'], url_path='settings')
    def platform_settings(self, request):
        if request.method == 'GET':
            return Response(list(PlatformSetting.objects.values()))
        key = request.data.get('key')
        if not key:
            raise ValidationError({'key': 'This field is required.'})
        reason = str(request.data.get('reason', '')).strip()
        if not reason:
            raise ValidationError({'reason': 'A reason is required.'})
        with transaction.atomic():
            obj = PlatformSetting.objects.select_for_update().filter(key=key).first()
            previous_value = obj.value if obj else None
            if obj:
                obj.value, obj.updated_by = request.data.get('value', {}), request.user
                obj.save(update_fields=['value', 'updated_by', 'updated_at'])
            else:
                try:
                    with transaction.atomic():
                        obj = PlatformSetting.objects.create(key=key, value=request.data.get('value', {}), updated_by=request.user)
                except IntegrityError:
                    if not PlatformSetting.objects.filter(key=key).exists():
                        raise
                    obj = PlatformSetting.objects.select_for_update().get(key=key)
                    previous_value = obj.value
                    obj.value, obj.updated_by = request.data.get('value', {}), request.user
                    obj.save(update_fields=['value', 'updated_by', 'updated_at'])
            AdminActionLog.objects.create(admin_user=request.user, action_type='UPDATE_SETTING', target_type='platform_setting', target_id=key, reason=reason, previous_state={'value': previous_value}, new_state={'value': obj.value})
        return Response({'key': obj.key, 'value': obj.value})
