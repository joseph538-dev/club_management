from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest import skipUnless
from django.db import close_old_connections, connection
from django.test import TransactionTestCase
from rest_framework import status
from rest_framework.test import APITestCase

from apps.clubs.models import Club
from apps.events.models import ApprovalActionChoices, ApprovalLog, ApprovalStageChoices, DocumentSnapshot, EventRequest, EventStatusChoices
from apps.events.services import ApprovalWorkflowService, WorkflowConflict
from apps.users.models import RoleChoices, User
from apps.notifications.models import Notification
from apps.venues.models import Venue
from .models import AdminActionLog, RoleAssignment


class CollegeAdminWorkflowTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(email='admin@example.edu', name='Admin', password='secret1', role=RoleChoices.COLLEGE_ADMIN)
        self.other_admin = User.objects.create_user(email='admin2@example.edu', name='Admin Two', password='secret1', role=RoleChoices.COLLEGE_ADMIN)
        self.lead = User.objects.create_user(email='lead@example.edu', name='Lead', password='secret1', role=RoleChoices.CLUB_ADMIN)
        self.club = Club.objects.create(name='Robotics', code='ROBO', lead=self.lead)
        self.event = EventRequest.objects.create(club=self.club, created_by=self.lead, title='Workshop', date='2026-12-21')

    def test_cancel_requires_reason_and_creates_state_audit(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post(f'/api/admin/{self.event.pk}/cancel/', {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        response = self.client.post(f'/api/admin/{self.event.pk}/cancel/', {'reason': 'Safety review'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.event.refresh_from_db()
        log = AdminActionLog.objects.get(action_type='CANCEL')
        self.assertEqual(self.event.status, EventStatusChoices.CANCELLED)
        self.assertEqual(log.admin_user, self.admin)
        self.assertEqual(log.previous_state['status'], EventStatusChoices.PENDING)
        self.assertEqual(log.new_state['status'], EventStatusChoices.CANCELLED)
        with self.assertRaises(ValueError):
            log.delete()

    def test_approved_event_cancellation_voids_but_preserves_permission_document(self):
        principal = User.objects.create_user(email='principal@example.edu', name='Principal', password='secret1', role=RoleChoices.PRINCIPAL)
        approval = ApprovalLog.objects.create(event_request=self.event, stage=ApprovalStageChoices.PRINCIPAL, actor=principal, action=ApprovalActionChoices.APPROVED, comments='Permission approved')
        self.event.status = EventStatusChoices.APPROVED
        self.event.current_stage = ApprovalStageChoices.COMPLETED
        self.event.save(update_fields=['status', 'current_stage', 'updated_at'])
        document = DocumentSnapshot.objects.create(event_request=self.event, file_url='https://example.test/permission.pdf')
        self.client.force_authenticate(self.admin)
        response = self.client.post(f'/api/admin/{self.event.pk}/cancel/', {'reason': 'Safety closure'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        document.refresh_from_db()
        self.assertTrue(document.is_void)
        self.assertEqual(document.file_url, 'https://example.test/permission.pdf')
        self.assertTrue(Notification.objects.filter(recipient=self.lead, title='Event request cancelled').exists())
        self.assertTrue(Notification.objects.filter(recipient=principal, title='Event request cancelled').exists())
        self.assertTrue(ApprovalLog.objects.filter(pk=approval.pk, action=ApprovalActionChoices.APPROVED).exists())

    def test_duplicate_cancel_returns_conflict_for_second_admin(self):
        self.client.force_authenticate(self.admin)
        first = self.client.post(f'/api/admin/{self.event.pk}/cancel/', {'reason': 'First decision'}, format='json')
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.client.force_authenticate(self.other_admin)
        second = self.client.post(f'/api/admin/{self.event.pk}/cancel/', {'reason': 'Stale decision'}, format='json')
        self.assertEqual(second.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(AdminActionLog.objects.filter(action_type='CANCEL').count(), 1)

    def test_rollback_requires_existing_approval_and_records_state(self):
        ApprovalLog.objects.create(event_request=self.event, stage=ApprovalStageChoices.CLUB_ADVISOR, actor=self.lead, action=ApprovalActionChoices.APPROVED)
        self.event.status = EventStatusChoices.APPROVED
        self.event.current_stage = ApprovalStageChoices.COMPLETED
        self.event.save(update_fields=['status', 'current_stage', 'updated_at'])
        self.client.force_authenticate(self.admin)
        response = self.client.post(f'/api/admin/{self.event.pk}/rollback/', {'stage': ApprovalStageChoices.CLUB_ADVISOR, 'reason': 'Review required'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.event.refresh_from_db()
        self.assertEqual(self.event.current_stage, ApprovalStageChoices.CLUB_ADVISOR)
        log = AdminActionLog.objects.get(action_type='ROLLBACK')
        self.assertEqual(log.previous_state['status'], EventStatusChoices.APPROVED)
        self.assertEqual(log.new_state['status'], EventStatusChoices.PENDING)

    def test_rollback_is_blocked_after_final_document_exists(self):
        ApprovalLog.objects.create(event_request=self.event, stage=ApprovalStageChoices.PRINCIPAL, actor=self.lead, action=ApprovalActionChoices.APPROVED)
        self.event.status = EventStatusChoices.APPROVED
        self.event.current_stage = ApprovalStageChoices.COMPLETED
        self.event.save(update_fields=['status', 'current_stage', 'updated_at'])
        DocumentSnapshot.objects.create(event_request=self.event)
        self.client.force_authenticate(self.admin)
        response = self.client.post(f'/api/admin/{self.event.pk}/rollback/', {'stage': ApprovalStageChoices.PRINCIPAL, 'reason': 'Review'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.event.refresh_from_db()
        self.assertEqual(self.event.status, EventStatusChoices.APPROVED)

    def test_role_assignment_lifecycle_is_atomic_and_audited(self):
        user = User.objects.create_user(email='faculty@example.edu', name='Faculty', password='secret1', role=RoleChoices.STUDENT, staff_id='FAC-7')
        self.client.force_authenticate(self.admin)
        assigned = self.client.post('/api/admin/role-assignments/', {'user_id': user.pk, 'role': RoleChoices.CLUB_ADVISOR, 'scope_type': 'club', 'scope_id': self.club.pk, 'reason': 'Appointment'}, format='json')
        self.assertEqual(assigned.status_code, status.HTTP_201_CREATED)
        assignment = RoleAssignment.objects.get(pk=assigned.data['id'])
        self.assertEqual(assignment.previous_role, RoleChoices.STUDENT)
        ended = self.client.post(f'/api/admin/{assignment.pk}/end/', {'reason': 'Appointment ended'}, format='json')
        self.assertEqual(ended.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.role, RoleChoices.STUDENT)
        self.assertEqual(AdminActionLog.objects.filter(target_type='role_assignment').count(), 2)

    def test_venue_maintenance_block_reports_approved_booking_conflict(self):
        venue = Venue.objects.create(name='Maintenance Hall', code='MH-1')
        EventRequest.objects.create(club=self.club, created_by=self.lead, title='Approved Event', date='2026-12-21', time_slot='Full Day', venue=venue, status=EventStatusChoices.APPROVED)
        self.client.force_authenticate(self.admin)
        response = self.client.post(f'/api/venues/{venue.pk}/blocked-periods/', {'starts_at': '2026-12-21T09:00:00Z', 'ends_at': '2026-12-21T10:00:00Z', 'reason': 'Repair'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(AdminActionLog.objects.filter(action_type='CREATE_VENUE_BLOCK').count(), 0)

    def test_academic_year_and_setting_writes_require_reasons_and_are_audited(self):
        self.client.force_authenticate(self.admin)
        no_reason = self.client.post('/api/admin/academic-years/', {'name': '2027-28', 'starts_on': '2027-04-01', 'ends_on': '2028-03-31'}, format='json')
        self.assertEqual(no_reason.status_code, status.HTTP_400_BAD_REQUEST)
        year_response = self.client.post('/api/admin/academic-years/', {'name': '2027-28', 'starts_on': '2027-04-01', 'ends_on': '2028-03-31', 'reason': 'Annual calendar approved'}, format='json')
        self.assertEqual(year_response.status_code, status.HTTP_201_CREATED)
        setting_response = self.client.post('/api/admin/settings/', {'key': 'registration_policy', 'value': {'enabled': True}, 'reason': 'Enable registration'}, format='json')
        self.assertEqual(setting_response.status_code, status.HTTP_200_OK)
        self.assertEqual(AdminActionLog.objects.filter(action_type='CREATE_ACADEMIC_YEAR', reason='Annual calendar approved').count(), 1)
        setting_log = AdminActionLog.objects.get(action_type='UPDATE_SETTING')
        self.assertEqual(setting_log.admin_user, self.admin)
        self.assertEqual(setting_log.new_state['value'], {'enabled': True})


@skipUnless(connection.vendor == 'postgresql', 'This test requires PostgreSQL row-level locking.')
class ConcurrentCollegeAdminActionTests(TransactionTestCase):
    reset_sequences = True

    def setUp(self):
        self.admin_a = User.objects.create_user(email='admin-a@example.edu', name='Admin A', password='secret1', role=RoleChoices.COLLEGE_ADMIN)
        self.admin_b = User.objects.create_user(email='admin-b@example.edu', name='Admin B', password='secret1', role=RoleChoices.COLLEGE_ADMIN)
        self.lead = User.objects.create_user(email='lead-concurrent@example.edu', name='Lead', password='secret1', role=RoleChoices.CLUB_ADMIN)
        self.club = Club.objects.create(name='Concurrent Club', code='CONC', lead=self.lead)
        self.event = EventRequest.objects.create(club=self.club, created_by=self.lead, title='Concurrent Event', date='2026-12-21')

    def test_two_admins_cancelling_same_request_only_commit_one_transition(self):
        start_gate = Barrier(2)
        event_id = self.event.pk
        admin_ids = [self.admin_a.pk, self.admin_b.pk]

        def cancel(admin_id):
            close_old_connections()
            try:
                admin = User.objects.get(pk=admin_id)
                event = EventRequest.objects.get(pk=event_id)
                start_gate.wait(timeout=10)
                ApprovalWorkflowService.cancel(event, admin, f'Concurrent cancellation by {admin.name}')
                return 'cancelled'
            except WorkflowConflict:
                return 'conflict'
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            outcomes = list(pool.map(cancel, admin_ids))
        self.assertCountEqual(outcomes, ['cancelled', 'conflict'])
        self.assertEqual(AdminActionLog.objects.filter(action_type='CANCEL', request_id=event_id).count(), 1)
