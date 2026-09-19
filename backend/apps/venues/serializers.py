from rest_framework import serializers
from .models import Venue, Tag

class TagSerializer(serializers.ModelSerializer):
    venue_name = serializers.CharField(source='venue.name', read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    event_title = serializers.CharField(source='event_request.title', read_only=True)

    class Meta:
        model = Tag
        fields = [
            'id',
            'venue',
            'venue_name',
            'event_request',
            'event_title',
            'club',
            'club_name',
            'date',
            'time_slot',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

class VenueSerializer(serializers.ModelSerializer):
    coordinator_name = serializers.CharField(source='coordinator.name', read_only=True)
    active_tags = serializers.SerializerMethodField()

    class Meta:
        model = Venue
        fields = [
            'id',
            'name',
            'code',
            'capacity',
            'venue_type',
            'location',
            'coordinator',
            'coordinator_name',
            'amenities',
            'is_available_today',
            'is_active',
            'active_tags',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_active_tags(self, obj):
        tags = obj.tags.filter(status__in=['TAGGED', 'CONFIRMED'])
        return TagSerializer(tags, many=True).data
