"""
Hive Database Seeder Script
Initializes sample accounts, clubs, venues, initial proposals, and notifications.
Run with: python manage.py shell < seed_data.py (or python seed_data.py with DJANGO_SETTINGS_MODULE)
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.users.models import User, RoleChoices
from apps.clubs.models import Club, ClubMember
from apps.venues.models import Venue, VenueTypeChoices, Tag, TagStatusChoices
from apps.events.models import EventRequest, ApprovalLog, EventStatusChoices, ApprovalStageChoices
from apps.notifications.models import Notification
from datetime import datetime, date

def seed():
    print("🌱 Starting Hive database seeding...")

    # 1. Create Users
    users_data = [
        {
            "name": "Devan M.",
            "email": "devan@college.edu",
            "password": "password123",
            "role": RoleChoices.CLUB_ADMIN,
            "registration_id": "TCR24CS024",
            "department": "Computer Science Engineering",
            "semester": "Semester 4",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300"
        },
        {
            "name": "Dr. Sarah Jenkins",
            "email": "sarah.jenkins@college.edu",
            "password": "password123",
            "role": RoleChoices.CLUB_ADVISOR,
            "staff_id": "FAC-CS-108",
            "department": "Computer Science & Engineering",
            "designation": "Associate Professor & Club Advisor",
            "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300"
        },
        {
            "name": "Prof. Robert Vance",
            "email": "venue.coordinator@college.edu",
            "password": "password123",
            "role": RoleChoices.VENUE_COORDINATOR,
            "staff_id": "FAC-ME-204",
            "department": "Mechanical Engineering",
            "designation": "Venue Coordinator & Assistant Professor",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300"
        },
        {
            "name": "Prof. Elena Rostova",
            "email": "event.incharge@college.edu",
            "password": "password123",
            "role": RoleChoices.EVENT_IN_CHARGE,
            "staff_id": "FAC-EC-102",
            "department": "Electronics & Communication",
            "designation": "Event In-Charge & Associate Professor",
            "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300"
        },
        {
            "name": "Dr. Marcus Aurelius",
            "email": "hrd@college.edu",
            "password": "password123",
            "role": RoleChoices.HRD_CELL,
            "staff_id": "HRD-001",
            "department": "Human Resource Development Cell",
            "designation": "Head of HRD Cell",
            "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300"
        },
        {
            "name": "Dr. Alexander Wright",
            "email": "principal@apextech.edu",
            "password": "password123",
            "role": RoleChoices.PRINCIPAL,
            "staff_id": "PRIN-ADM-001",
            "department": "Administration & Executive Council",
            "designation": "Principal & Head of Institution",
            "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300"
        },
        {
            "name": "Chief Administrator",
            "email": "admin@college.edu",
            "password": "adminpassword123",
            "role": RoleChoices.COLLEGE_ADMIN,
            "staff_id": "ADM-001",
            "department": "College Administration",
            "designation": "Chief Campus Admin",
            "is_staff": True,
            "is_superuser": True,
            "avatar": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300"
        },
        {
            "name": "Ananya Sharma",
            "email": "ananya@college.edu",
            "password": "password123",
            "role": RoleChoices.STUDENT,
            "registration_id": "TCR24CS088",
            "department": "Computer Science Engineering",
            "semester": "Semester 4",
            "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300"
        }
    ]

    created_users = {}
    for u in users_data:
        user, created = User.objects.get_or_create(
            email=u['email'],
            defaults={
                'name': u['name'],
                'role': u['role'],
                'registration_id': u.get('registration_id'),
                'staff_id': u.get('staff_id'),
                'department': u.get('department', ''),
                'designation': u.get('designation', ''),
                'semester': u.get('semester', ''),
                'avatar': u.get('avatar', ''),
                'is_staff': u.get('is_staff', False),
                'is_superuser': u.get('is_superuser', False)
            }
        )
        if created:
            user.set_password(u['password'])
            user.save()
        created_users[u['email']] = user
        print(f"  ✓ User: {user.name} ({user.role})")

    # 2. Create Venues
    venues_data = [
        {"name": "Main Auditorium", "code": "AUD-MAIN", "capacity": 600, "venue_type": VenueTypeChoices.LARGE_HALL, "location": "Main Block 1st Floor"},
        {"name": "Seminar Hall A", "code": "SEM-A", "capacity": 200, "venue_type": VenueTypeChoices.SEMINAR_HALL, "location": "Tech Tower Block A"},
        {"name": "CS Lab 2", "code": "LAB-CS2", "capacity": 70, "venue_type": VenueTypeChoices.COMPUTING_LAB, "location": "CS Dept 2nd Floor"},
        {"name": "Mechanical Seminar Hall", "code": "SEM-MECH", "capacity": 200, "venue_type": VenueTypeChoices.SEMINAR_HALL, "location": "Mechanical Dept Block"},
        {"name": "Open Air Theatre (OAT)", "code": "OAT-CAMPUS", "capacity": 1200, "venue_type": VenueTypeChoices.OUTDOOR, "location": "Central Quadrangle"}
    ]

    created_venues = {}
    for v in venues_data:
        venue, _ = Venue.objects.get_or_create(
            name=v['name'],
            defaults={
                'code': v['code'],
                'capacity': v['capacity'],
                'venue_type': v['venue_type'],
                'location': v['location'],
                'coordinator': created_users['venue.coordinator@college.edu'],
                'amenities': ['High-Speed WiFi', 'Audio-Visual System', 'Air Conditioning']
            }
        )
        created_venues[v['name']] = venue
        print(f"  ✓ Venue: {venue.name} ({venue.capacity} cap)")

    # 3. Create Clubs
    clubs_data = [
        {
            "name": "TinkerHub",
            "code": "TINKER",
            "category": "Technical & Innovation",
            "description": "Fostering technology learning and maker culture on campus.",
            "lead": created_users['devan@college.edu'],
            "advisor": created_users['sarah.jenkins@college.edu'],
            "event_in_charge": created_users['event.incharge@college.edu']
        },
        {
            "name": "FOSS Cell",
            "code": "FOSS",
            "category": "Open Source",
            "description": "Free and Open Source Software advocacy and project development.",
            "lead": created_users['devan@college.edu'],
            "advisor": created_users['sarah.jenkins@college.edu'],
            "event_in_charge": created_users['event.incharge@college.edu']
        },
        {
            "name": "IEEE Student Branch",
            "code": "IEEE",
            "category": "Professional & Engineering",
            "description": "Advancing technology for humanity.",
            "advisor": created_users['sarah.jenkins@college.edu'],
            "event_in_charge": created_users['event.incharge@college.edu']
        },
        {
            "name": "Robotics Club",
            "code": "ROBO",
            "category": "Hardware & Robotics",
            "description": "Autonomous systems, IoT, and embedded electronics.",
            "advisor": created_users['sarah.jenkins@college.edu'],
            "event_in_charge": created_users['event.incharge@college.edu']
        }
    ]

    created_clubs = {}
    for c in clubs_data:
        club, _ = Club.objects.get_or_create(
            name=c['name'],
            defaults={
                'code': c['code'],
                'category': c['category'],
                'description': c['description'],
                'lead': c.get('lead'),
                'advisor': c.get('advisor'),
                'event_in_charge': c.get('event_in_charge')
            }
        )
        club.advisor = c.get('advisor')
        club.event_in_charge = c.get('event_in_charge')
        club.save(update_fields=['advisor', 'event_in_charge'])
        created_clubs[c['name']] = club
        print(f"  ✓ Club: {club.name}")

    # 4. Create Initial Proposals & Events
    # Event 1: At CLUB_ADVISOR stage (Pending Sarah's review)
    e1, _ = EventRequest.objects.get_or_create(
        title="HackHive 2026: 24h AI Hackathon",
        defaults={
            "club": created_clubs['TinkerHub'],
            "created_by": created_users['devan@college.edu'],
            "subtitle": "Flagship 24-hour inter-college AI & Web3 Hackathon",
            "category": "Hackathon",
            "icon_type": "lightning",
            "about": "A national-level 24h hackathon challenging students to build transformative AI agents.",
            "date": "2026-10-15",
            "time_slot": "09:00 AM - 09:00 AM (Next Day)",
            "venue": created_venues['Main Auditorium'],
            "venue_name": "Main Auditorium",
            "expected_participants": 250,
            "budget": 45000.00,
            "status": EventStatusChoices.PENDING,
            "current_stage": ApprovalStageChoices.CLUB_ADVISOR,
            "special_requirements": "High-bandwidth Wi-Fi, 60 power strips, overnight cafeteria access."
        }
    )

    # Event 2: Advisor Approved, Tagged at Venue, now waiting at PRINCIPAL stage
    e2, _ = EventRequest.objects.get_or_create(
        title="National Robotics Conclave 2026",
        defaults={
            "club": created_clubs['Robotics Club'],
            "created_by": created_users['devan@college.edu'],
            "subtitle": "Showcase of autonomous robotics and drone racing",
            "category": "Conclave",
            "icon_type": "cpu",
            "about": "Annual robotics conference with live hardware demos and autonomous bot battle.",
            "date": "2026-11-20",
            "time_slot": "10:00 AM - 04:30 PM",
            "venue": created_venues['Seminar Hall A'],
            "venue_name": "Seminar Hall A",
            "expected_participants": 180,
            "budget": 30000.00,
            "status": EventStatusChoices.PENDING,
            "current_stage": ApprovalStageChoices.PRINCIPAL,
            "special_requirements": "Projector, sound system, arena floor safety mats."
        }
    )
    # Tag for e2 since advisor already approved
    Tag.objects.get_or_create(
        venue=created_venues['Seminar Hall A'],
        event_request=e2,
        date=date(2026, 11, 20),
        time_slot="10:00 AM - 04:30 PM",
        defaults={'club': created_clubs['Robotics Club'], 'status': TagStatusChoices.CONFIRMED}
    )

    # Event 3: Officially APPROVED & Published in Campus Feed
    e3, _ = EventRequest.objects.get_or_create(
        title="Web3 & AI Summit 2026",
        defaults={
            "club": created_clubs['TinkerHub'],
            "created_by": created_users['devan@college.edu'],
            "subtitle": "Keynotes, hands-on workshops, and industry panel discussions",
            "category": "Workshop",
            "icon_type": "globe",
            "about": "Comprehensive summit introducing decentralized apps and generative AI architectures.",
            "date": "2026-08-12",
            "time_slot": "09:30 AM - 04:00 PM",
            "venue": created_venues['Main Auditorium'],
            "venue_name": "Main Auditorium",
            "expected_participants": 320,
            "budget": 20000.00,
            "status": EventStatusChoices.APPROVED,
            "current_stage": ApprovalStageChoices.COMPLETED,
            "is_published": True
        }
    )

    # 5. Create Sample Notifications
    notifications_data = [
        {
            "recipient": created_users['devan@college.edu'],
            "title": "Proposal Received by Advisor",
            "message": "Your proposal 'HackHive 2026' has been submitted to Dr. Sarah Jenkins for review.",
            "category": "approval"
        },
        {
            "recipient": created_users['sarah.jenkins@college.edu'],
            "title": "New Event Proposal Awaiting Review",
            "message": "TinkerHub submitted 'HackHive 2026' requesting your Club Advisor approval.",
            "category": "approval"
        },
        {
            "recipient": created_users['principal@apextech.edu'],
            "title": "Final Sanction Required",
            "message": "National Robotics Conclave 2026 has passed all preliminary stages and awaits your sanction.",
            "category": "approval"
        }
    ]

    for n in notifications_data:
        Notification.objects.get_or_create(
            recipient=n['recipient'],
            title=n['title'],
            defaults={'message': n['message'], 'category': n['category']}
        )

    print("✅ Hive database successfully seeded with demo data!")

if __name__ == '__main__':
    seed()
