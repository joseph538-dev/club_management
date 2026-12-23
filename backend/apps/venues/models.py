from django.db import models
from django.conf import settings

class VenueTypeChoices(models.TextChoices):
    LARGE_HALL = 'Large Hall', 'Large Hall'
    SEMINAR_HALL = 'Seminar Hall', 'Seminar Hall'
    COMPUTING_LAB = 'Computing Lab', 'Computing Lab'
    OUTDOOR = 'Outdoor Amphitheatre', 'Outdoor Amphitheatre'
    WORKSHOP = 'Workshop Arena', 'Workshop Arena'
    CONFERENCE = 'Conference Room', 'Conference Room'

class TagStatusChoices(models.TextChoices):
    TAGGED = 'TAGGED', 'Tagged (Advisor Approved)'
    CONFIRMED = 'CONFIRMED', 'Confirmed (Sanctioned)'
    RELEASED = 'RELEASED', 'Released'

class Venue(models.Model):
    name = models.CharField(max_length=200, unique=True)
    code = models.CharField(max_length=50, unique=True)
    capacity = models.PositiveIntegerField(default=100)
    venue_type = models.CharField(
        max_length=50,
        choices=VenueTypeChoices.choices,
        default=VenueTypeChoices.SEMINAR_HALL
    )
    location = models.CharField(max_length=200, blank=True, default='')
    coordinator = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='coordinated_venues',
        help_text="Designated Venue Coordinator"
    )
    amenities = models.JSONField(default=list, blank=True)
    is_available_today = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.capacity} seats)"


class VenueBlock(models.Model):
    venue = models.ForeignKey(Venue, on_delete=models.PROTECT, related_name='blocked_periods')
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    reason = models.TextField()
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='venue_blocks_created')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['starts_at']
        constraints = [models.CheckConstraint(condition=models.Q(ends_at__gt=models.F('starts_at')), name='venue_block_end_after_start')]

class Tag(models.Model):
    """
    Venue Tag created ONLY after Club Advisor approves an EventRequest.
    (Enforcing Venue Tagging Rule - Requirement 11 of SKILL.md)
    """
    venue = models.ForeignKey(Venue, on_delete=models.PROTECT, related_name='tags')
    event_request = models.ForeignKey(
        'events.EventRequest',
        on_delete=models.PROTECT,
        related_name='venue_tags'
    )
    club = models.ForeignKey(
        'clubs.Club',
        on_delete=models.PROTECT,
        related_name='venue_tags'
    )
    date = models.DateField()
    time_slot = models.CharField(max_length=100, default='Full Day')
    status = models.CharField(
        max_length=30,
        choices=TagStatusChoices.choices,
        default=TagStatusChoices.TAGGED
    )
    hold_expires_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='Temporary hold expiry after a later-stage rejection.'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date', 'time_slot']
        # A released tag is historical data, not a current reservation.  It
        # must not prevent another request from being tagged for that slot.
        constraints = [
            models.UniqueConstraint(
                fields=['venue', 'date', 'time_slot'],
                condition=models.Q(status__in=[TagStatusChoices.TAGGED, TagStatusChoices.CONFIRMED]),
                name='unique_active_venue_tag_per_slot',
            ),
        ]

    def __str__(self):
        return f"Tag on {self.venue.name} by {self.club.name} on {self.date} ({self.time_slot})"
