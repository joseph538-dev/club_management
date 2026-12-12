from django.db.models import Prefetch
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Venue, Tag
from .serializers import VenueSerializer, TagSerializer
from apps.users.permissions import ReadOnlyOrCollegeAdmin
from apps.events.services import ApprovalWorkflowService

class VenueViewSet(viewsets.ModelViewSet):
    queryset = Venue.objects.filter(is_active=True)
    serializer_class = VenueSerializer
    permission_classes = [ReadOnlyOrCollegeAdmin]

    def get_queryset(self):
        ApprovalWorkflowService.release_expired_venue_holds()
        active_tags_qs = Tag.objects.filter(
            status__in=['TAGGED', 'CONFIRMED']
        ).select_related('venue', 'club', 'event_request')
        queryset = Venue.objects.select_related('coordinator').prefetch_related(
            Prefetch('tags', queryset=active_tags_qs, to_attr='prefetched_active_tags')
        )
        # College Admin can see inactive venues too
        if not (self.request.user.is_authenticated and (
            self.request.user.role == 'COLLEGE_ADMIN' or self.request.user.is_superuser
        )):
            queryset = queryset.filter(is_active=True)
        return queryset

    @action(detail=True, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def tags(self, request, pk=None):
        ApprovalWorkflowService.release_expired_venue_holds()
        venue = self.get_object()
        tags = venue.tags.filter(status__in=['TAGGED', 'CONFIRMED'])
        serializer = TagSerializer(tags, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def check_availability(self, request):
        ApprovalWorkflowService.release_expired_venue_holds()
        venue_id = request.data.get('venue_id')
        date = request.data.get('date')
        time_slot = request.data.get('time_slot', 'Full Day')

        if not venue_id or not date:
            return Response(
                {"error": "venue_id and date are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            resolved_venue_id = int(venue_id)
        except (TypeError, ValueError):
            slug_name = str(venue_id).replace('-', ' ').strip()
            matched_venue = Venue.objects.filter(name__iexact=slug_name).first()
            if not matched_venue:
                return Response(
                    {"error": "Invalid venue_id. Please select a valid venue."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            resolved_venue_id = matched_venue.id

        existing_tag = Tag.objects.filter(
            venue_id=resolved_venue_id,
            date=date,
            time_slot=time_slot,
            status__in=['TAGGED', 'CONFIRMED']
        ).first()

        if existing_tag:
            return Response({
                "available": False,
                "message": f"Venue is already tagged/reserved by {existing_tag.club.name}.",
                "tag": TagSerializer(existing_tag).data
            })

        return Response({
            "available": True,
            "message": "Venue is available for the requested slot."
        })

class TagViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tag.objects.filter(status__in=['TAGGED', 'CONFIRMED'])
    serializer_class = TagSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        ApprovalWorkflowService.release_expired_venue_holds()
        queryset = Tag.objects.filter(status__in=['TAGGED', 'CONFIRMED']).select_related(
            'venue', 'club', 'event_request'
        )
        date = self.request.query_params.get('date')
        venue_id = self.request.query_params.get('venue_id')
        if date:
            queryset = queryset.filter(date=date)
        if venue_id:
            queryset = queryset.filter(venue_id=venue_id)
        return queryset
