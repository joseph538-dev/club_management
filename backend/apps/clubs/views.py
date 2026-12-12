from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Club, ClubMember
from .serializers import ClubSerializer, ClubMemberSerializer
from apps.users.permissions import ReadOnlyOrCollegeAdmin

class ClubViewSet(viewsets.ModelViewSet):
    queryset = Club.objects.filter(is_active=True)
    serializer_class = ClubSerializer
    permission_classes = [ReadOnlyOrCollegeAdmin]

    def get_queryset(self):
        queryset = Club.objects.select_related('lead', 'advisor', 'event_in_charge').all()
        # Non-college admins only see active clubs
        if not (self.request.user.is_authenticated and (
            self.request.user.role == 'COLLEGE_ADMIN' or self.request.user.is_superuser
        )):
            queryset = queryset.filter(is_active=True)
        return queryset

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my(self, request):
        user = request.user
        clubs = Club.objects.filter(
            Q(lead=user) | Q(advisor=user) | Q(event_in_charge=user) | Q(memberships__user=user)
        ).select_related('lead', 'advisor', 'event_in_charge').distinct()
        serializer = self.get_serializer(clubs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'], permission_classes=[permissions.IsAuthenticated])
    def members(self, request, pk=None):
        club = self.get_object()
        if request.method == 'GET':
            members = club.memberships.all()
            serializer = ClubMemberSerializer(members, many=True)
            return Response(serializer.data)

        # POST: add member
        serializer = ClubMemberSerializer(data={**request.data, 'club': club.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(club=club)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
