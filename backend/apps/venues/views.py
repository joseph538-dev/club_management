from django.db.models import Prefetch
from django.db import transaction
from rest_framework import viewsets, permissions, status, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Venue, Tag, VenueBlock
from .serializers import VenueSerializer, TagSerializer
from apps.users.permissions import ReadOnlyOrCollegeAdmin, IsCollegeAdmin
from apps.events.services import ApprovalWorkflowService

class VenueViewSet(viewsets.ModelViewSet):
    queryset = Venue.objects.filter(is_active=True)
    serializer_class = VenueSerializer
    permission_classes = [ReadOnlyOrCollegeAdmin]

    def destroy(self, request, *args, **kwargs):
        return Response({'detail': 'Venues with booking history cannot be deleted. Deactivate the venue instead.'}, status=status.HTTP_405_METHOD_NOT_ALLOWED)

    @action(detail=True, methods=['get', 'post'], permission_classes=[permissions.IsAuthenticated, IsCollegeAdmin], url_path='blocked-periods')
    @transaction.atomic
    def blocked_periods(self, request, pk=None):
        venue = self.get_object()
        if request.method == 'GET':
            return Response([{'id': b.id, 'starts_at': b.starts_at, 'ends_at': b.ends_at, 'reason': b.reason} for b in venue.blocked_periods.all()])
        start = serializers.DateTimeField().run_validation(request.data.get('starts_at'))
        end = serializers.DateTimeField().run_validation(request.data.get('ends_at'))
        reason = str(request.data.get('reason', '')).strip()
        if end <= start or not reason:
            raise serializers.ValidationError({'detail': 'Provide a valid period and a reason.'})
        venue = Venue.objects.select_for_update().get(pk=venue.pk)
        from apps.events.models import EventRequest, EventStatusChoices
        from .availability import parse_event_date, event_interval
        conflicts = {'approved': [], 'pending': []}
        events = EventRequest.objects.filter(venue=venue, status__in=[EventStatusChoices.APPROVED, EventStatusChoices.PENDING]).select_related('club')
        for event in events:
            try:
                day = parse_event_date(event.date)
                starts, ends = event_interval(day, event.time_slot)
            except (ValueError, TypeError):
                continue
            if starts < end and ends > start:
                conflicts['approved' if event.status == EventStatusChoices.APPROVED else 'pending'].append({'id': event.pk, 'title': event.title, 'club': event.club.name})
        if conflicts['approved']:
            return Response({'detail': 'Maintenance period overlaps approved bookings.', 'conflicts': conflicts}, status=status.HTTP_409_CONFLICT)
        block = VenueBlock.objects.create(venue=venue, starts_at=start, ends_at=end, reason=reason, created_by=request.user)
        from apps.adminops.models import AdminActionLog
        AdminActionLog.objects.create(admin_user=request.user, action_type='CREATE_VENUE_BLOCK', target_type='venue_block', target_id=str(block.pk), reason=reason, new_state={'venue_id': venue.pk, 'starts_at': start.isoformat(), 'ends_at': end.isoformat()})
        return Response({'id': block.pk, 'starts_at': block.starts_at, 'ends_at': block.ends_at, 'reason': block.reason, 'pending_conflicts': conflicts['pending']}, status=status.HTTP_201_CREATED)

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
