from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from .managers import UserManager

class RoleChoices(models.TextChoices):
    STUDENT = 'STUDENT', 'Student'
    CLUB_ADMIN = 'CLUB_ADMIN', 'Club Admin'
    CLUB_ADVISOR = 'CLUB_ADVISOR', 'Club Advisor'
    EVENT_IN_CHARGE = 'EVENT_IN_CHARGE', 'Event In-Charge'
    VENUE_COORDINATOR = 'VENUE_COORDINATOR', 'Venue Coordinator'
    HRD_CELL = 'HRD_CELL', 'HRD Cell'
    PRINCIPAL = 'PRINCIPAL', 'Principal'
    COLLEGE_ADMIN = 'COLLEGE_ADMIN', 'College Admin'


class Role(models.Model):
    """Database role catalogue from the ER diagram.

    Students intentionally do not need a Role row; they remain regular users
    with ``User.role = STUDENT``.
    """
    name = models.CharField(max_length=50, unique=True)

    class Meta:
        db_table = 'role'
        ordering = ['name']

    def __str__(self):
        return self.name

class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True, db_index=True)
    name = models.CharField(max_length=255)
    role = models.CharField(
        max_length=30,
        choices=RoleChoices.choices,
        default=RoleChoices.STUDENT,
        db_index=True
    )
    role_record = models.ForeignKey(
        Role,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='users',
        db_column='role_id',
        help_text='ER diagram role reference; STUDENT users may leave this empty.'
    )
    registration_id = models.CharField(
        max_length=50,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        help_text="Registration/Roll number for students (e.g., TCR24CS024)"
    )
    staff_id = models.CharField(
        max_length=50,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        help_text="Employee/Staff ID for faculty/staff (e.g., FAC-CS-108)"
    )
    department = models.CharField(max_length=150, blank=True, default='')
    designation = models.CharField(max_length=150, blank=True, default='')
    semester = models.CharField(max_length=50, blank=True, default='')
    phone = models.CharField(max_length=20, blank=True, default='')
    avatar = models.URLField(
        blank=True,
        default='https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['-date_joined']

    def __str__(self):
        ident = self.registration_id or self.staff_id or self.email
        return f"{self.name} ({self.get_role_display()}) - {ident}"

    @property
    def identifier(self):
        return self.registration_id or self.staff_id or self.email
