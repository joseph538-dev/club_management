from rest_framework import viewsets, permissions, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import BooleanField, Count, Exists, OuterRef, Q, Value
from .models import (
    EventRequest,
    ApprovalLog,
    EventRegistration,
    EventBroadcastMessage,
    EventStatusChoices,
    ApprovalStageChoices
)
from .serializers import (
    EventRequestSerializer,
    EventRequestListSerializer,
    ApprovalQueueSerializer,
    WorkflowActionResultSerializer,
    EventRequestCreateSerializer,
    CampusFeedSerializer,
    ApprovalLogSerializer,
    EventRegistrationSerializer,
    ApprovalActionSerializer,
    RejectionActionSerializer
    , EventBroadcastSerializer, EventBroadcastMessageSerializer
)
from .services import ApprovalWorkflowService
from apps.users.models import RoleChoices
from apps.users.permissions import IsClubAdmin, IsAnyApprover

class EventRequestViewSet(viewsets.ModelViewSet):
    """
    ViewSet for handling Event proposals / Document letters.
    """
    queryset = EventRequest.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return EventRequestCreateSerializer
        return EventRequestSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated(), IsClubAdmin()]
        if self.action in ['update', 'partial_update', 'resubmit']:
            return [permissions.IsAuthenticated(), IsClubAdmin()]
        return [permission() for permission in self.permission_classes]

    def get_queryset(self):
        user = self.request.user
        queryset = EventRequest.objects.select_related('club', 'venue', 'created_by').all()

        # Filtering parameters
        status_param = self.request.query_params.get('status')
        stage_param = self.request.query_params.get('stage')
        club_id = self.request.query_params.get('club')
        search = self.request.query_params.get('search')

        if status_param:
            queryset = queryset.filter(status__iexact=status_param)
        if stage_param:
            queryset = queryset.filter(current_stage__iexact=stage_param)
        if club_id:
            queryset = queryset.filter(club_id=club_id)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(subtitle__icontains=search) |
                Q(club__name__icontains=search)
            )

        # Role-based scoping for non-college admins
        if user.is_superuser or user.role == RoleChoices.COLLEGE_ADMIN:
            return queryset

        if user.role == RoleChoices.CLUB_ADMIN:
            if self.action in ['update', 'partial_update', 'resubmit']:
                return queryset.filter(club__lead=user)
            # Club Admins see events of their club or public events
            return queryset.filter(Q(club__lead=user) | Q(status=EventStatusChoices.APPROVED))

        if user.role == RoleChoices.STUDENT:
            return queryset.filter(status=EventStatusChoices.APPROVED)

        return queryset

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my(self, request):
        user = request.user
        events = EventRequest.objects.filter(
            Q(created_by=user) | Q(club__lead=user) | Q(club__advisor=user)
        ).select_related('club').prefetch_related('broadcast_messages__author', 'approval_logs__actor').annotate(
            registrations_count=Count('registrations')
        ).distinct()
        # Do not serialize per-event approval logs, venue tags, or registration
        # lookups on the dashboard.  Those are available from the detail and
        # approval-history endpoints when the user opens a specific event.
        serializer = EventRequestListSerializer(events, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated, IsAnyApprover])
    def approve(self, request, pk=None):
        event = self.get_object()
        serializer = ApprovalActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        comments = serializer.validated_data.get('comments', '')

        try:
            updated_event = ApprovalWorkflowService.approve_stage(
                event_request=event,
                user=request.user,
                comments=comments
            )
            return Response({
                "message": f"Event stage approved successfully. Current stage is now: {updated_event.get_current_stage_display()}",
                "event": WorkflowActionResultSerializer(updated_event).data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated, IsAnyApprover])
    def reject(self, request, pk=None):
        event = self.get_object()
        serializer = RejectionActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reason = serializer.validated_data.get('reason')

        try:
            updated_event = ApprovalWorkflowService.reject_stage(
                event_request=event,
                user=request.user,
                reason=reason
            )
            return Response({
                "message": "Event request has been rejected.",
                "event": WorkflowActionResultSerializer(updated_event).data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated, IsClubAdmin])
    def resubmit(self, request, pk=None):
        event = self.get_object()
        try:
            updated_event = ApprovalWorkflowService.resubmit(event, request.user)
            return Response({
                'message': f'Resubmitted to {updated_event.get_current_stage_display()}.',
                'event': WorkflowActionResultSerializer(updated_event).data,
            })
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post', 'delete'], permission_classes=[permissions.IsAuthenticated, IsClubAdmin])
    def broadcast(self, request, pk=None):
        event = self.get_object()
        if not (
            request.user.is_superuser
            or request.user.role == RoleChoices.COLLEGE_ADMIN
            or event.club.lead_id == request.user.id
            or event.created_by_id == request.user.id
        ):
            return Response({'error': 'Only the Club Admin assigned to this event can broadcast it.'}, status=status.HTTP_403_FORBIDDEN)
        if request.method == 'DELETE':
            event.is_published = False
            event.save(update_fields=['is_published', 'updated_at'])
            return Response({
                'message': 'Event removed from the student campus feed.',
                'event': WorkflowActionResultSerializer(event).data,
            })
        if event.status != EventStatusChoices.APPROVED:
            return Response({'error': 'Only Principal-approved events can be published to the student feed.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = EventBroadcastSerializer(event, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(is_published=True)
        return Response({
            'message': 'Event published to the student campus feed.',
            'event': WorkflowActionResultSerializer(event).data,
        })

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated, IsClubAdmin])
    def messages(self, request, pk=None):
        event = self.get_object()
        if event.status != EventStatusChoices.APPROVED:
            return Response({'error': 'Messages open only after Principal approval.'}, status=status.HTTP_400_BAD_REQUEST)
        if not (request.user.is_superuser or request.user.role == RoleChoices.COLLEGE_ADMIN or event.club.lead_id == request.user.id or event.created_by_id == request.user.id):
            return Response({'error': 'Only this event\'s Club Admin can send participant messages.'}, status=status.HTTP_403_FORBIDDEN)
        message = (request.data.get('message') or '').strip()
        if not message:
            return Response({'error': 'Message cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)
        item = EventBroadcastMessage.objects.create(event_request=event, author=request.user, message=message)
        return Response(EventBroadcastMessageSerializer(item).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'], permission_classes=[permissions.IsAuthenticated, IsClubAdmin])
    def registrations(self, request, pk=None):
        event = self.get_object()
        if not (
            request.user.is_superuser
            or request.user.role == RoleChoices.COLLEGE_ADMIN
            or event.club.lead_id == request.user.id
            or event.created_by_id == request.user.id
        ):
            return Response({'error': 'Only this event\'s Club Admin can view registrations.'}, status=status.HTTP_403_FORBIDDEN)
        regs = event.registrations.select_related('user').all()
        return Response(EventRegistrationSerializer(regs, many=True).data)

    @action(detail=True, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def approval_history(self, request, pk=None):
        event = self.get_object()
        logs = event.approval_logs.all()
        serializer = ApprovalLogSerializer(logs, many=True)
        return Response(serializer.data)

class ApprovalsViewSet(viewsets.ViewSet):
    """
    Dedicated viewset for approvers to query their current pending queues and history.
    """
    permission_classes = [permissions.IsAuthenticated, IsAnyApprover]

    @action(detail=False, methods=['get'])
    def pending(self, request):
        user = request.user
        role = user.role

        queryset = EventRequest.objects.filter(
            status=EventStatusChoices.PENDING
        ).select_related('club', 'created_by', 'venue')

        if user.is_superuser or role == RoleChoices.COLLEGE_ADMIN:
            pass  # College Admin sees all pending
        elif role == RoleChoices.CLUB_ADVISOR:
            queryset = queryset.filter(current_stage=ApprovalStageChoices.CLUB_ADVISOR)
            queryset = queryset.filter(club__advisor=user)
        elif role == RoleChoices.EVENT_IN_CHARGE:
            queryset = queryset.filter(
                current_stage=ApprovalStageChoices.EVENT_IN_CHARGE,
                club__event_in_charge=user,
            )
        elif role == RoleChoices.VENUE_COORDINATOR:
            queryset = queryset.filter(
                current_stage=ApprovalStageChoices.VENUE_COORDINATOR,
                venue__coordinator=user,
            )
        elif role == RoleChoices.HRD_CELL:
            queryset = queryset.filter(current_stage=ApprovalStageChoices.HRD_CELL)
        elif role == RoleChoices.PRINCIPAL:
            queryset = queryset.filter(current_stage=ApprovalStageChoices.PRINCIPAL)
        else:
            queryset = queryset.none()

        serializer = ApprovalQueueSerializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def history(self, request):
        user = request.user
        logs = ApprovalLog.objects.filter(actor=user).select_related('event_request')
        serializer = ApprovalLogSerializer(logs, many=True)
        return Response(serializer.data)

class EventFeedViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public Campus Feed for officially sanctioned and approved events.
    """
    serializer_class = CampusFeedSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        """
        The feed only needs display and registration state, not approval logs,
        venue tags, or full event-request details.  Keep this to one query
        regardless of how many approved events are returned.
        """
        queryset = EventRequest.objects.filter(
            status=EventStatusChoices.APPROVED, is_published=True
        ).select_related('club').prefetch_related(
            'broadcast_messages__author'
        ).annotate(
            registrations_count=Count('registrations')
        )

        user = self.request.user
        if user.is_authenticated:
            return queryset.annotate(
                is_registered_for_request=Exists(
                    EventRegistration.objects.filter(
                        event_request_id=OuterRef('pk'), user=user
                    )
                )
            )

        return queryset.annotate(
            is_registered_for_request=Value(False, output_field=BooleanField())
        )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def register(self, request, pk=None):
        if request.user.role != RoleChoices.STUDENT:
            return Response(
                {"error": "Only student accounts can register for campus events."},
                status=status.HTTP_403_FORBIDDEN,
            )
        event = self.get_object()
        answers = request.data.get('answers') or {}
        if not isinstance(answers, dict):
            answers = {}
        registration, created = EventRegistration.objects.get_or_create(
            event_request=event,
            user=request.user,
            defaults={'status': 'Registered', 'answers': answers}
        )
        if not created and answers:
            registration.answers = answers
            registration.save(update_fields=['answers'])
        return Response({
            "message": "Successfully registered for event.",
            "registered": True,
            "registration": EventRegistrationSerializer(registration).data
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=True, methods=['delete'], permission_classes=[permissions.IsAuthenticated])
    def unregister(self, request, pk=None):
        event = self.get_object()
        EventRegistration.objects.filter(event_request=event, user=request.user).delete()
        return Response({"message": "Registration cancelled.", "registered": False}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_registrations(self, request):
        registrations = EventRegistration.objects.filter(user=request.user).select_related(
            'event_request'
        )
        serializer = EventRegistrationSerializer(registrations, many=True)
        return Response(serializer.data)
