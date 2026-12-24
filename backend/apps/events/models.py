from django.db import models
from django.conf import settings

class EventStatusChoices(models.TextChoices):
    DRAFT = 'DRAFT', 'Draft'
    PENDING = 'PENDING', 'Pending Approval'
    APPROVED = 'APPROVED', 'Officially Approved'
    REJECTED = 'REJECTED', 'Rejected'
    CANCELLED = 'CANCELLED', 'Cancelled'

class ApprovalStageChoices(models.TextChoices):
    CLUB_ADVISOR = 'CLUB_ADVISOR', 'Club Advisor'
    EVENT_IN_CHARGE = 'EVENT_IN_CHARGE', 'Event In-Charge'
    VENUE_COORDINATOR = 'VENUE_COORDINATOR', 'Venue Coordinator'
    HRD_CELL = 'HRD_CELL', 'HRD Cell'
    PRINCIPAL = 'PRINCIPAL', 'Principal'
    COMPLETED = 'COMPLETED', 'Completed'

class ApprovalActionChoices(models.TextChoices):
    SUBMITTED = 'SUBMITTED', 'Submitted'
    APPROVED = 'APPROVED', 'Approved'
    REJECTED = 'REJECTED', 'Rejected'
    COMMENTED = 'COMMENTED', 'Commented'
    ROLLBACK = 'ROLLBACK', 'Rolled back'
    WITHDRAWN = 'WITHDRAWN', 'Withdrawn'
    CANCEL = 'CANCEL', 'Cancelled'

class EventRequest(models.Model):
    """
    Single evolving Document / EventRequest model instance.
    Fields get filled in progressively as it moves through stages.
    """
    club = models.ForeignKey(
        'clubs.Club',
        on_delete=models.CASCADE,
        related_name='event_requests'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_events'
    )
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=255, blank=True, default='')
    category = models.CharField(max_length=100, default='Hackathon')
    icon_type = models.CharField(max_length=50, default='lightning')
    about = models.TextField(blank=True, default='', help_text="Detailed event description/about")

    date = models.CharField(max_length=100, help_text="Event date, e.g. 'Sept 15, 2026' or '2026-09-15'")
    time_slot = models.CharField(max_length=100, default='09:00 AM - 05:00 PM')
    
    venue = models.ForeignKey(
        'venues.Venue',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='event_requests'
    )
    venue_name = models.CharField(max_length=200, blank=True, default='')

    expected_participants = models.PositiveIntegerField(default=100)
    budget = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    special_requirements = models.TextField(blank=True, default='')
    student_coordinator_name = models.CharField(max_length=255, blank=True, default='')
    student_coordinator_contact = models.CharField(max_length=50, blank=True, default='')

    # Progressive Approval Pipeline
    status = models.CharField(
        max_length=30,
        choices=EventStatusChoices.choices,
        default=EventStatusChoices.PENDING,
        db_index=True
    )
    current_stage = models.CharField(
        max_length=30,
        choices=ApprovalStageChoices.choices,
        default=ApprovalStageChoices.CLUB_ADVISOR,
        db_index=True
    )
    
    rejection_reason = models.TextField(blank=True, default='')
    resubmission_deadline = models.DateTimeField(
        null=True,
        blank=True,
        help_text='The Club Admin may revise and resubmit until this time after rejection.'
    )
    rejected_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='rejected_events'
    )
    cancelled_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='cancelled_events')
    cancelled_at = models.DateTimeField(null=True, blank=True)
    cancel_reason = models.TextField(blank=True, default='')

    is_published = models.BooleanField(default=False)
    banner_image = models.TextField(blank=True, default='')
    registration_link = models.URLField(blank=True, default='')
    registration_form = models.JSONField(null=True, blank=True, default=None)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.club.name}) - {self.get_status_display()} [{self.get_current_stage_display()}]"

class ApprovalLog(models.Model):
    """
    Append-only audit trail tracking every step in the approval state machine.
    """
    event_request = models.ForeignKey(
        EventRequest,
        on_delete=models.CASCADE,
        related_name='approval_logs'
    )
    stage = models.CharField(
        max_length=30,
        choices=ApprovalStageChoices.choices
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='approval_actions'
    )
    delegated_for = models.ForeignKey(
        'adminops.RoleDelegation', null=True, blank=True,
        on_delete=models.PROTECT, related_name='approval_decisions',
    )
    action = models.CharField(
        max_length=30,
        choices=ApprovalActionChoices.choices
    )
    comments = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'approval_step'
        ordering = ['created_at']

    def __str__(self):
        actor_name = self.actor.name if self.actor else 'System'
        return f"[{self.created_at.strftime('%Y-%m-%d %H:%M')}] {self.stage} - {self.action} by {actor_name}"

class EventRegistration(models.Model):
    """
    Student registration / RSVP for officially approved events.
    """
    event_request = models.ForeignKey(
        EventRequest,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='event_registrations'
    )
    status = models.CharField(
        max_length=30,
        default='Registered'
    )
    answers = models.JSONField(default=dict, blank=True)
    registered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('event_request', 'user')
        ordering = ['-registered_at']

    def __str__(self):
        return f"{self.user.name} registered for {self.event_request.title}"


class EventBroadcastMessage(models.Model):
    event_request = models.ForeignKey(EventRequest, on_delete=models.CASCADE, related_name='broadcast_messages')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='event_broadcast_messages')
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class VenueInChargeRequest(models.Model):
    """Optional faculty assignment requested for an event, separate from approval."""
    event_request = models.OneToOneField(
        EventRequest,
        on_delete=models.CASCADE,
        related_name='venue_in_charge_request'
    )
    faculty_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='venue_in_charge_requests'
    )
    status = models.CharField(max_length=30, default='PENDING')
    confirmed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Venue in-charge for {self.event_request.title}: {self.faculty_user.name}"


class EventReport(models.Model):
    """Post-event report submitted by the club advisor."""
    event_request = models.ForeignKey(
        EventRequest,
        on_delete=models.CASCADE,
        related_name='reports'
    )
    club = models.ForeignKey('clubs.Club', on_delete=models.CASCADE, related_name='event_reports')
    advisor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='submitted_event_reports'
    )
    file_url = models.URLField()
    submitted_at = models.DateTimeField(auto_now_add=True)


class DocumentSnapshot(models.Model):
    """Final generated document snapshot created after Principal approval."""
    event_request = models.OneToOneField(
        EventRequest,
        on_delete=models.CASCADE,
        related_name='document_snapshot'
    )
    file_url = models.URLField(blank=True, default='')
    generated_at = models.DateTimeField(auto_now_add=True)
    is_void = models.BooleanField(default=False)
    voided_at = models.DateTimeField(null=True, blank=True)
    voided_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='voided_event_documents')
    void_reason = models.TextField(blank=True, default='')
