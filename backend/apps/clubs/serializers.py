from rest_framework import serializers
from .models import Club, ClubMember
from apps.users.serializers import UserSerializer
from apps.users.models import RoleChoices

class ClubMemberSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=ClubMember._meta.get_field('user').remote_field.model.objects.all(),
        source='user',
        write_only=True
    )

    class Meta:
        model = ClubMember
        fields = ['id', 'club', 'user', 'user_id', 'role_in_club', 'joined_at']
        read_only_fields = ['id', 'joined_at']

class ClubSerializer(serializers.ModelSerializer):
    lead_details = UserSerializer(source='lead', read_only=True)
    advisor_details = UserSerializer(source='advisor', read_only=True)
    event_in_charge_details = UserSerializer(source='event_in_charge', read_only=True)
    members_count = serializers.SerializerMethodField()

    class Meta:
        model = Club
        fields = [
            'id',
            'name',
            'code',
            'category',
            'description',
            'lead',
            'lead_details',
            'advisor',
            'advisor_details',
            'event_in_charge',
            'event_in_charge_details',
            'logo_url',
            'banner_url',
            'members_count',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_members_count(self, obj):
        return obj.memberships.count()

    def validate_lead(self, user):
        if user is None:
            return user
        if user.role != RoleChoices.CLUB_ADMIN:
            raise serializers.ValidationError('The club admin must have the CLUB_ADMIN role.')
        return user

    def validate_advisor(self, user):
        if user is None:
            return user
        if user.role != RoleChoices.CLUB_ADVISOR:
            raise serializers.ValidationError('The advisor must have the CLUB_ADVISOR role.')
        return user

    def validate_event_in_charge(self, user):
        if user is None:
            return user
        if user.role != RoleChoices.EVENT_IN_CHARGE:
            raise serializers.ValidationError('The event in-charge must have the EVENT_IN_CHARGE role.')
        return user
