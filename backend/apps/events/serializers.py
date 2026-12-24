from rest_framework import serializers
from django.core.validators import URLValidator
from django.core.exceptions import ValidationError as DjangoValidationError
from datetime import datetime
from .models import EventRequest, ApprovalLog, EventRegistration, EventBroadcastMessage, EventStatusChoices
from apps.users.serializers import UserSerializer
from apps.clubs.serializers import ClubSerializer
from apps.venues.serializers import VenueSerializer

class ApprovalLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source='actor.name', read_only=True, default='System')
    actor_role = serializers.CharField(source='actor.get_role_display', read_only=True, default='')
    delegated_for_name = serializers.CharField(source='delegated_for.delegator.name', read_only=True, default=None)

    class Meta:
        model = ApprovalLog
        fields = [
            'id',
            'stage',
            'actor',
            'actor_name',
            'actor_role',
            'delegated_for',
            'delegated_for_name',
            'action',
            'comments',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

class EventRegistrationSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_registration_id = serializers.CharField(source='user.registration_id', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_department = serializers.CharField(source='user.department', read_only=True)
    event_title = serializers.CharField(source='event_request.title', read_only=True)

    class Meta:
        model = EventRegistration
        fields = [
            'id',
            'event_request',
            'event_title',
            'user',
            'user_name',
            'user_registration_id',
            'user_email',
            'user_department',
            'status',
            'answers',
            'registered_at',
        ]
        read_only_fields = ['id', 'registered_at']

class EventBroadcastMessageSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.name', read_only=True)
    class Meta:
        model = EventBroadcastMessage
        fields = ['id', 'message', 'author_name', 'created_at']
        read_only_fields = fields

class EventRequestSerializer(serializers.ModelSerializer):
    club_name = serializers.CharField(source='club.name', read_only=True)
    club_code = serializers.CharField(source='club.code', read_only=True)
    created_by_name = serializers.CharField(source='created_by.name', read_only=True)
    venue_details = VenueSerializer(source='venue', read_only=True)
    approval_logs = ApprovalLogSerializer(many=True, read_only=True)
    broadcast_messages = EventBroadcastMessageSerializer(many=True, read_only=True)
    is_registered = serializers.SerializerMethodField()
    registrations_count = serializers.SerializerMethodField()

    class Meta:
        model = EventRequest
        fields = [
            'id',
            'club',
            'club_name',
            'club_code',
            'created_by',
            'created_by_name',
            'title',
            'subtitle',
            'category',
            'icon_type',
            'about',
            'date',
            'time_slot',
            'venue',
            'venue_name',
            'venue_details',
            'expected_participants',
            'budget',
            'special_requirements',
            'student_coordinator_name',
            'student_coordinator_contact',
            'status',
            'current_stage',
            'rejection_reason',
            'resubmission_deadline',
            'rejected_by',
            'is_published',
            'banner_image',
            'registration_link',
            'registration_form',
            'approval_logs',
            'broadcast_messages',
            'is_registered',
            'registrations_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'status',
            'current_stage',
            'rejection_reason',
            'resubmission_deadline',
            'rejected_by',
            'is_published',
            'created_at',
            'updated_at'
        ]

    def get_is_registered(self, obj):
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            return obj.registrations.filter(user=request.user).exists()
        return False

    def get_registrations_count(self, obj):
        return obj.registrations.count()


class EventRequestListSerializer(serializers.ModelSerializer):
    """Small dashboard payload; detailed history is fetched on demand."""
    club_name = serializers.CharField(source='club.name', read_only=True)
    registrations_count = serializers.IntegerField(read_only=True)
    broadcast_messages = EventBroadcastMessageSerializer(many=True, read_only=True)
    approval_logs = ApprovalLogSerializer(many=True, read_only=True)

    class Meta:
        model = EventRequest
        fields = [
            'id', 'club', 'club_name', 'title', 'subtitle', 'category',
            'icon_type', 'about', 'date', 'time_slot', 'venue', 'venue_name',
            'expected_participants', 'status', 'current_stage',
            'rejection_reason', 'is_published', 'banner_image',
            'registration_link', 'registration_form', 'broadcast_messages',
            'approval_logs', 'registrations_count', 'created_at', 'updated_at',
        ]


class ApprovalQueueSerializer(serializers.ModelSerializer):
    """Lean payload for approval dashboards; avoids nested audit/tag data."""
    club_name = serializers.CharField(source='club.name', read_only=True)

    class Meta:
        model = EventRequest
        fields = [
            'id', 'club_name', 'title', 'subtitle', 'about', 'date',
            'time_slot', 'venue_name', 'expected_participants',
            'student_coordinator_name', 'student_coordinator_contact',
            'special_requirements', 'status', 'current_stage', 'created_at',
        ]


class WorkflowActionResultSerializer(serializers.ModelSerializer):
    """Small, constant-query response returned after approve/reject/resubmit."""
    class Meta:
        model = EventRequest
        fields = [
            'id', 'status', 'current_stage', 'rejection_reason',
            'is_published', 'updated_at',
        ]


class CampusFeedSerializer(serializers.ModelSerializer):
    """Compact event payload for the student campus feed."""
    club_name = serializers.CharField(source='club.name', read_only=True)
    registrations_count = serializers.IntegerField(read_only=True)
    is_registered = serializers.BooleanField(
        source='is_registered_for_request', read_only=True, default=False
    )
    broadcast_messages = EventBroadcastMessageSerializer(many=True, read_only=True)

    class Meta:
        model = EventRequest
        fields = [
            'id', 'club_name', 'title', 'subtitle', 'about', 'date',
            'venue_name', 'banner_image', 'registration_link', 'registration_form',
            'registrations_count', 'is_registered', 'broadcast_messages', 'created_at',
        ]


class EventRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = EventRequest
        fields = [
            'club',
            'title',
            'subtitle',
            'category',
            'icon_type',
            'about',
            'date',
            'time_slot',
            'venue',
            'venue_name',
            'expected_participants',
            'budget',
            'special_requirements',
            'student_coordinator_name',
            'student_coordinator_contact',
        ]

    def validate_club(self, club):
        user = self.context['request'].user
        if user.is_superuser or club.lead_id == user.id:
            return club
        raise serializers.ValidationError('You can create requests only for your assigned club.')

    def validate_date(self, value):
        """Store dates in the one canonical format required by venue tags."""
        if isinstance(value, str):
            value = value.strip()
        for date_format in ('%Y-%m-%d', '%b %d, %Y', '%B %d, %Y'):
            try:
                return datetime.strptime(value, date_format).date().isoformat()
            except (TypeError, ValueError):
                continue
        raise serializers.ValidationError('Use YYYY-MM-DD or a date such as Sep 15, 2026.')

    def validate(self, attrs):
        attrs = super().validate(attrs)
        duplicate = EventRequest.objects.filter(
            club=attrs['club'],
            title__iexact=attrs['title'].strip(),
            date=attrs['date'],
            time_slot=attrs['time_slot'],
            status=EventStatusChoices.PENDING,
        ).exists()
        if duplicate:
            raise serializers.ValidationError(
                'A pending request for this event, date, and time already exists.'
            )
        return attrs

    def create(self, validated_data):
        user = self.context['request'].user
        club = validated_data['club']
        if club.advisor_id:
            initial_stage = 'CLUB_ADVISOR'
        elif club.event_in_charge_id:
            initial_stage = 'EVENT_IN_CHARGE'
        else:
            raise serializers.ValidationError(
                {'club': 'This club must have a Club Advisor or Event In-Charge assigned.'}
            )
        validated_data['created_by'] = user
        validated_data['current_stage'] = initial_stage
        event = super().create(validated_data)

        # Create initial submission log
        ApprovalLog.objects.create(
            event_request=event,
            stage=initial_stage,
            actor=user,
            action='SUBMITTED',
            comments=f"Event proposal '{event.title}' submitted by {user.name}."
        )
        return event

class ApprovalActionSerializer(serializers.Serializer):
    comments = serializers.CharField(required=False, allow_blank=True, default='')


class EventBroadcastSerializer(serializers.ModelSerializer):
    """Club Admin's public student-facing event announcement."""
    title = serializers.CharField(required=False, allow_blank=False)
    banner_image = serializers.CharField(required=False, allow_blank=True, default='')
    registration_link = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = EventRequest
        fields = ['title', 'banner_image', 'about', 'registration_link', 'registration_form']

    def validate_banner_image(self, value):
        value = (value or '').strip()
        if not value:
            return ''
        if value.startswith('data:image/'):
            return value
        if '://' not in value:
            value = f'https://{value}'
        try:
            URLValidator(schemes=['http', 'https'])(value)
        except DjangoValidationError:
            raise serializers.ValidationError('Enter a valid http(s) poster image URL.')
        return value

    def validate_registration_link(self, value):
        value = (value or '').strip()
        if not value:
            return ''
        if '://' not in value:
            value = f'https://{value}'
        try:
            URLValidator(schemes=['http', 'https'])(value)
        except DjangoValidationError:
            raise serializers.ValidationError('Enter a valid http(s) registration link.')
        return value

class RejectionActionSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, default='', help_text="Optional reason for rejection")
