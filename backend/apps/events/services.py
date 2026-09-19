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
from django.utils.dateparse import parse_date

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
            if event_request.venue and event_request.venue.coordinator_id not in (None, user.id):
                raise PermissionDenied('Only the coordinator assigned to this venue can approve this request.')

        return True

    @classmethod
    def approve_stage(cls, event_request, user, comments=''):
        """
        Performs atomic stage approval and handoff.
        """
        with transaction.atomic():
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
                        f"{event.venue.name} is already tagged for this slot by {matching_tag.club.name}."
                    )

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
                        )
                except IntegrityError:
                    raise ValidationError(
                        f"{event.venue.name} was just tagged for this slot by another approved request."
                    )

            # If Venue Coordinator approved, confirm the tag
            if current_stage == ApprovalStageChoices.VENUE_COORDINATOR and event.venue:
                Tag.objects.filter(event_request=event).update(status=TagStatusChoices.CONFIRMED)

            # Calculate next stage
            next_stage = cls.get_next_stage(event, current_stage)

            if next_stage == ApprovalStageChoices.COMPLETED:
                event.current_stage = ApprovalStageChoices.COMPLETED
                event.status = EventStatusChoices.APPROVED
                event.is_published = True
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

            # Release any venue tags
            Tag.objects.filter(event_request=event).update(status=TagStatusChoices.RELEASED)

            # Update event status
            event.status = EventStatusChoices.REJECTED
            event.rejection_reason = reason
            event.rejected_by = user
            event.save()
            return event
