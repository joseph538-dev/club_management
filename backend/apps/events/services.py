import time
from django.db import IntegrityError, transaction
from django.core.exceptions import PermissionDenied, ValidationError
from .models import (
    EventRequest,
    ApprovalLog,
    EventStatusChoices,
    ApprovalStageChoices,
    ApprovalActionChoices,
    DocumentSnapshot,
)
from apps.venues.models import Tag, TagStatusChoices, Venue
from apps.users.models import RoleChoices
from datetime import datetime
from datetime import timedelta
from django.utils import timezone
from django.utils.dateparse import parse_date
from apps.adminops.models import AdminActionLog

class WorkflowConflict(Exception):
    """A locked event changed before the requested admin action could apply."""

class ApprovalWorkflowService:
    """
    Backend-driven approval state machine for Event Requests.
    Atomic stage transitions and audit logging.
    """

    # Mapping of stages to authorized roles
    STAGE_ROLE_MAP = {
        ApprovalStageChoices.CLUB_ADVISOR: [RoleChoices.CLUB_ADVISOR, RoleChoices.COLLEGE_ADMIN],
        ApprovalStageChoices.EVENT_IN_CHARGE: [RoleChoices.EVENT_IN_CHARGE, RoleChoices.COLLEGE_ADMIN],
        ApprovalStageChoices.VENUE_COORDINATOR: [RoleChoices.VENUE_COORDINATOR, RoleChoices.COLLEGE_ADMIN],
        ApprovalStageChoices.HRD_CELL: [RoleChoices.HRD_CELL, RoleChoices.COLLEGE_ADMIN],
        ApprovalStageChoices.PRINCIPAL: [RoleChoices.PRINCIPAL, RoleChoices.COLLEGE_ADMIN],
    }

    _last_hold_release_ts = 0.0

    @classmethod
    def release_expired_venue_holds(cls, force=False):
        """Release rejected-request venue holds once their 24-hour window ends."""
        now_ts = time.monotonic()
        if not force and (now_ts - cls._last_hold_release_ts) < 60.0:
            return 0
        cls._last_hold_release_ts = now_ts
        return Tag.objects.filter(
            status__in=[TagStatusChoices.TAGGED, TagStatusChoices.CONFIRMED],
            hold_expires_at__isnull=False,
            hold_expires_at__lte=timezone.now(),
        ).update(status=TagStatusChoices.RELEASED, hold_expires_at=None)

    @staticmethod
    def _event_date(value):
        """Accept the date formats used by the existing event form."""
        parsed = parse_date(value)
        if parsed:
            return parsed
        for date_format in ('%b %d, %Y', '%B %d, %Y'):
            try:
                return datetime.strptime(value, date_format).date()
            except ValueError:
                continue
        raise ValidationError({'date': 'Use YYYY-MM-DD or a date such as Sep 15, 2026.'})

    @classmethod
    def get_next_stage(cls, event_request, current_stage):
        """
        Determines next stage in strict sequence:
        Advisor -> Event In-Charge (only when no advisor is assigned)
        -> Venue Coordinator -> HRD Cell -> Principal -> COMPLETED.

        Event In-Charge is an optional assignment record, not an approval stage.
        """
        if current_stage == ApprovalStageChoices.CLUB_ADVISOR:
            if event_request.club.advisor_id is None and event_request.club.event_in_charge_id:
                return ApprovalStageChoices.EVENT_IN_CHARGE
            return ApprovalStageChoices.VENUE_COORDINATOR

        if current_stage == ApprovalStageChoices.EVENT_IN_CHARGE:
            return ApprovalStageChoices.VENUE_COORDINATOR

        elif current_stage == ApprovalStageChoices.VENUE_COORDINATOR:
            return ApprovalStageChoices.HRD_CELL

        elif current_stage == ApprovalStageChoices.HRD_CELL:
            return ApprovalStageChoices.PRINCIPAL

        elif current_stage == ApprovalStageChoices.PRINCIPAL:
            return ApprovalStageChoices.COMPLETED

        return ApprovalStageChoices.COMPLETED

    @classmethod
    def validate_user_for_stage(cls, user, event_request, stage):
        """
        Ensures user has correct role and rights for this approval stage.
        """
        if user.is_superuser or user.role == RoleChoices.COLLEGE_ADMIN:
            return True

        allowed_roles = cls.STAGE_ROLE_MAP.get(stage, [])
        if user.role not in allowed_roles:
            raise PermissionDenied(f"User with role '{user.get_role_display()}' cannot approve stage '{stage}'.")

        # Specific object-level validations
        if stage == ApprovalStageChoices.CLUB_ADVISOR:
            if event_request.club.advisor_id != user.id:
                raise PermissionDenied('Only the club advisor assigned to this club can approve this request.')

        if stage == ApprovalStageChoices.EVENT_IN_CHARGE:
            if event_request.club.event_in_charge_id != user.id:
                raise PermissionDenied('Only the event in-charge assigned to this club can approve this request.')

        if stage == ApprovalStageChoices.VENUE_COORDINATOR:
            if not event_request.venue or event_request.venue.coordinator_id != user.id:
                raise PermissionDenied('Only the coordinator assigned to this venue can approve this request.')

        return True

    @classmethod
    def approve_stage(cls, event_request, user, comments=''):
        """
        Performs atomic stage approval and handoff.
        """
        with transaction.atomic():
            cls.release_expired_venue_holds()
            # Refresh from DB with lock
            event = EventRequest.objects.select_for_update().get(pk=event_request.pk)

            if event.status != EventStatusChoices.PENDING:
                raise ValidationError(f"Event cannot be approved because current status is '{event.status}'.")

            current_stage = event.current_stage
            cls.validate_user_for_stage(user, event, current_stage)

            # Record in append-only ApprovalLog
            ApprovalLog.objects.create(
                event_request=event,
                stage=current_stage,
                actor=user,
                action=ApprovalActionChoices.APPROVED,
                comments=comments or f"Approved by {user.name} ({user.get_role_display()})"
            )

            # ----------------------------------------------------
            # Business Rule 11: Venue Tagging on Advisor Approval
            # ----------------------------------------------------
            if current_stage == ApprovalStageChoices.CLUB_ADVISOR and event.venue:
                event_date = cls._event_date(event.date)
                matching_tag = Tag.objects.filter(
                    venue=event.venue,
                    date=event_date,
                    time_slot=event.time_slot or 'Full Day',
                    status__in=[TagStatusChoices.TAGGED, TagStatusChoices.CONFIRMED],
                ).exclude(event_request=event).first()
                if matching_tag:
                    raise ValidationError(
                        f"Cannot approve: {event.venue.name} is already locked for {event_date} "
                        f"({event.time_slot}) because {matching_tag.club.name}'s event "
                        f"'{matching_tag.event_request.title}' has already been approved by its Club Advisor. "
                        "Reject this overlapping request or ask the Club Admin to choose another venue or time."
                    )

                # A previously rejected/resubmitted request may already own
                # this tag. Reuse it instead of attempting a duplicate insert.
                existing_own_tag = Tag.objects.filter(event_request=event).first()
                if existing_own_tag:
                    existing_own_tag.hold_expires_at = None
                    existing_own_tag.status = TagStatusChoices.TAGGED
                    existing_own_tag.save(update_fields=['status', 'hold_expires_at'])
                else:
                    try:
                    # The conditional database constraint is the final guard
                    # against two advisors approving competing requests at the
                    # same time.  A nested transaction keeps this outer
                    # approval transaction usable when that guard fires.
                        with transaction.atomic():
                            Tag.objects.create(
                                venue=event.venue,
                                event_request=event,
                                club=event.club,
                                date=event_date,
                                time_slot=event.time_slot or 'Full Day',
                                status=TagStatusChoices.TAGGED,
                                hold_expires_at=None,
                            )
                    except IntegrityError:
                        raise ValidationError(
                            f"Cannot approve: another Club Advisor just approved an overlapping request for "
                            f"{event.venue.name} on {event_date} ({event.time_slot}). "
                            "Reject this request or ask the Club Admin to choose another venue or time."
                        )

            # If Venue Coordinator approved, confirm the tag
            if current_stage == ApprovalStageChoices.VENUE_COORDINATOR and event.venue:
                Tag.objects.filter(event_request=event).update(status=TagStatusChoices.CONFIRMED)

            # Calculate next stage
            next_stage = cls.get_next_stage(event, current_stage)

            if next_stage == ApprovalStageChoices.COMPLETED:
                event.current_stage = ApprovalStageChoices.COMPLETED
                event.status = EventStatusChoices.APPROVED
                # Final approval authorizes the event; Club Admin broadcasts it
                # separately once the student-facing poster and form are ready.
                event.is_published = False
                DocumentSnapshot.objects.get_or_create(event_request=event)
            else:
                event.current_stage = next_stage
                event.status = EventStatusChoices.PENDING

            event.save()
            return event

    @classmethod
    def reject_stage(cls, event_request, user, reason):
        """
        Performs atomic rejection and halts approval pipeline.
        """
        with transaction.atomic():
            event = EventRequest.objects.select_for_update().get(pk=event_request.pk)

            if event.status != EventStatusChoices.PENDING:
                raise ValidationError(f"Event cannot be rejected because current status is '{event.status}'.")

            current_stage = event.current_stage
            cls.validate_user_for_stage(user, event, current_stage)

            # Record in append-only ApprovalLog
            ApprovalLog.objects.create(
                event_request=event,
                stage=current_stage,
                actor=user,
                action=ApprovalActionChoices.REJECTED,
                comments=reason
            )

            # Preserve the advisor-created venue tag for 24 hours.  This gives
            # the Club Admin time to correct and resubmit without losing the slot.
            deadline = timezone.now() + timedelta(days=1)
            Tag.objects.filter(event_request=event).update(hold_expires_at=deadline)

            # Update event status
            event.status = EventStatusChoices.REJECTED
            event.rejection_reason = reason
            event.rejected_by = user
            event.resubmission_deadline = deadline
            event.save()
            return event

    @classmethod
    def resubmit(cls, event_request, user):
        """Return an edited rejected request to the exact stage that rejected it."""
        with transaction.atomic():
            # Do not select_related the nullable venue FK while locking: PostgreSQL
            # cannot apply FOR UPDATE to the nullable side of that outer join.
            event = EventRequest.objects.select_for_update().get(pk=event_request.pk)
            cls.release_expired_venue_holds()
            if event.status != EventStatusChoices.REJECTED:
                raise ValidationError('Only rejected event requests can be resubmitted.')
            if event.resubmission_deadline and event.resubmission_deadline <= timezone.now():
                Tag.objects.filter(event_request=event).update(
                    status=TagStatusChoices.RELEASED, hold_expires_at=None
                )
                raise ValidationError('The 24-hour resubmission window has expired and the venue hold was released.')
            if not (user.is_superuser or user.role == RoleChoices.COLLEGE_ADMIN or event.club.lead_id == user.id):
                raise PermissionDenied('Only the Club Admin assigned to this club can resubmit this request.')

            # current_stage deliberately remains the stage that rejected it.
            event.status = EventStatusChoices.PENDING
            event.rejection_reason = ''
            event.rejected_by = None
            event.resubmission_deadline = None
            Tag.objects.filter(event_request=event).update(hold_expires_at=None)
            event.save(update_fields=['status', 'rejection_reason', 'rejected_by', 'resubmission_deadline', 'updated_at'])
            ApprovalLog.objects.create(
                event_request=event,
                stage=event.current_stage,
                actor=user,
                action=ApprovalActionChoices.SUBMITTED,
                comments='Revised event request resubmitted to the previous rejecting approver.',
            )
            return event

    @classmethod
    def rollback(cls, event_request, admin, stage, reason):
        if admin.role != RoleChoices.COLLEGE_ADMIN and not admin.is_superuser:
            raise PermissionDenied('College Admin permission required.')
        if not reason or not reason.strip():
            raise ValidationError({'reason': 'A reason is required.'})
        with transaction.atomic():
            event = EventRequest.objects.select_for_update().get(pk=event_request.pk)
            if ApprovalLog.objects.filter(event_request=event, stage=ApprovalStageChoices.PRINCIPAL, action=ApprovalActionChoices.APPROVED).exists():
                raise ValidationError('A request with a final permission document cannot be rolled back.')
            stages = [value for value, _ in ApprovalStageChoices.choices if value != ApprovalStageChoices.COMPLETED]
            if stage not in stages:
                raise ValidationError({'stage': 'Unknown approval stage.'})
            if event.status == EventStatusChoices.CANCELLED:
                raise WorkflowConflict('Cancelled requests cannot be rolled back.')
            decision = ApprovalLog.objects.filter(event_request=event, stage=stage, action=ApprovalActionChoices.APPROVED).order_by('-created_at').first()
            latest = ApprovalLog.objects.filter(event_request=event, stage=stage).order_by('-created_at', '-pk').first()
            if not decision or (latest and latest.action == ApprovalActionChoices.ROLLBACK):
                raise WorkflowConflict('The selected approval is no longer active.')
            if event.status == EventStatusChoices.REJECTED and event.current_stage == stage:
                raise ValidationError('A rejected decision cannot be rolled back.')
            previous = {'status': event.status, 'current_stage': event.current_stage, 'is_published': event.is_published}
            idx = stages.index(stage)
            for later in stages[idx + 1:]:
                if ApprovalLog.objects.filter(event_request=event, stage=later, action=ApprovalActionChoices.APPROVED).exists():
                    ApprovalLog.objects.create(event_request=event, stage=later, actor=admin, action=ApprovalActionChoices.WITHDRAWN, comments=f'Withdrawn by rollback at {stage}: {reason.strip()}')
            ApprovalLog.objects.create(event_request=event, stage=stage, actor=admin, action=ApprovalActionChoices.ROLLBACK, comments=reason.strip())
            if stage == ApprovalStageChoices.CLUB_ADVISOR:
                Tag.objects.filter(event_request=event, status__in=[TagStatusChoices.TAGGED, TagStatusChoices.CONFIRMED]).update(status=TagStatusChoices.RELEASED, hold_expires_at=None)
            event.status, event.current_stage = EventStatusChoices.PENDING, stage
            event.rejection_reason, event.rejected_by, event.resubmission_deadline = '', None, None
            event.is_published = False
            event.save(update_fields=['status', 'current_stage', 'rejection_reason', 'rejected_by', 'resubmission_deadline', 'is_published', 'updated_at'])
            AdminActionLog.objects.create(admin_user=admin, action_type='ROLLBACK', request=event, target_type='approval', target_id=stage, reason=reason.strip(), previous_state=previous, new_state={'status': event.status, 'current_stage': event.current_stage, 'is_published': event.is_published})
            return event

    @classmethod
    def cancel(cls, event_request, admin, reason):
        if admin.role != RoleChoices.COLLEGE_ADMIN and not admin.is_superuser:
            raise PermissionDenied('College Admin permission required.')
        if not reason or not reason.strip():
            raise ValidationError({'reason': 'A reason is required.'})
        with transaction.atomic():
            event = EventRequest.objects.select_for_update().get(pk=event_request.pk)
            if event.status in [EventStatusChoices.REJECTED, EventStatusChoices.CANCELLED]:
                raise WorkflowConflict(f'A {event.status.lower()} request cannot be cancelled.')
            previous = {'status': event.status, 'current_stage': event.current_stage, 'is_published': event.is_published}
            event.status = EventStatusChoices.CANCELLED
            event.cancelled_by, event.cancelled_at, event.cancel_reason = admin, timezone.now(), reason.strip()
            event.is_published = False
            event.save(update_fields=['status', 'cancelled_by', 'cancelled_at', 'cancel_reason', 'is_published', 'updated_at'])
            Tag.objects.filter(event_request=event, status__in=[TagStatusChoices.TAGGED, TagStatusChoices.CONFIRMED]).update(status=TagStatusChoices.RELEASED, hold_expires_at=None)
            ApprovalLog.objects.create(event_request=event, stage=event.current_stage, actor=admin, action=ApprovalActionChoices.CANCEL, comments=reason.strip())
            AdminActionLog.objects.create(admin_user=admin, action_type='CANCEL', request=event, target_type='event_request', target_id=str(event.pk), reason=reason.strip(), previous_state=previous, new_state={'status': event.status, 'current_stage': event.current_stage, 'is_published': event.is_published})
            try:
                snapshot = event.document_snapshot
            except DocumentSnapshot.DoesNotExist:
                snapshot = None
            if snapshot:
                snapshot.is_void = True
                snapshot.voided_at = event.cancelled_at
                snapshot.voided_by = admin
                snapshot.void_reason = reason.strip()
                snapshot.save(update_fields=['is_void', 'voided_at', 'voided_by', 'void_reason'])
            cls._notify_cancellation_recipients(event, admin, reason.strip())
            return event

    @staticmethod
    def _notify_cancellation_recipients(event, admin, reason):
        from apps.users.models import User, RoleChoices
        from apps.notifications.models import Notification
        recipient_ids = {event.club.lead_id, event.club.advisor_id, event.club.event_in_charge_id}
        if event.venue_id:
            recipient_ids.add(event.venue.coordinator_id)
        recipient_ids.update(ApprovalLog.objects.filter(event_request=event, actor__isnull=False).values_list('actor_id', flat=True))
        recipient_ids.update(User.objects.filter(role__in=[RoleChoices.HRD_CELL, RoleChoices.PRINCIPAL], is_active=True).values_list('id', flat=True))
        recipient_ids.discard(None)
        Notification.objects.bulk_create([
            Notification(recipient_id=recipient_id, title='Event request cancelled', message=f'{event.title} was cancelled by College Admin {admin.name}: {reason}', category='workflow', link=f'/event-requests/{event.pk}')
            for recipient_id in recipient_ids
        ])
