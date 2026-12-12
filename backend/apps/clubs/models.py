from django.db import models
from django.conf import settings

class Club(models.Model):
    name = models.CharField(max_length=200, unique=True)
    code = models.CharField(max_length=50, unique=True)
    category = models.CharField(max_length=100, default='Technical')
    description = models.TextField(blank=True, default='')
    lead = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='led_clubs',
        help_text="Student Club Admin"
    )
    advisor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='advised_clubs',
        help_text="Faculty Advisor for this club"
    )
    event_in_charge = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='charged_clubs',
        help_text="Faculty Event In-Charge if designated"
    )
    logo_url = models.URLField(blank=True, default='')
    banner_url = models.URLField(blank=True, default='')
    members_count = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.code})"

class ClubMember(models.Model):
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='memberships')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='club_memberships')
    role_in_club = models.CharField(max_length=100, default='Member')
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('club', 'user')
        ordering = ['-joined_at']

    def __str__(self):
        return f"{self.user.name} - {self.club.name} ({self.role_in_club})"
