import { useState, useEffect, useMemo, useRef } from 'react';
import MorphModal from './MorphModal';

const appLogo = '/hive_logo.png';
const defaultAdminPic = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';

const renderNotificationIcon = (type) => {
  switch (type) {
    case 'club':
      return (
        <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
      );
    case 'venue':
      return (
        <div className="w-8 h-8 rounded-full bg-cyan-500/15 text-cyan-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
      );
    case 'student':
      return (
        <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
          </svg>
        </div>
      );
    case 'staff':
      return (
        <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
      );
    case 'admin':
    default:
      return (
        <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
      );
  }
};

// ============================================================================
// SILK-SMOOTH FADING TITLE COMPONENT (Matches Club Admin)
// ============================================================================
const FadingTitle = ({ title, count }) => {
  const [displayedTitle, setDisplayedTitle] = useState(title);
  const [opacity, setOpacity] = useState(1);
  const [translateY, setTranslateY] = useState(0);

  useEffect(() => {
    if (title !== displayedTitle) {
      setOpacity(0);
      setTranslateY(-5);
      const timer = setTimeout(() => {
        setDisplayedTitle(title);
        setTranslateY(5);
        requestAnimationFrame(() => {
          setOpacity(1);
          setTranslateY(0);
        });
      }, 160);
      return () => clearTimeout(timer);
    }
  }, [title, displayedTitle]);

  return (
    <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
      <span
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          transition: 'opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        className="inline-block will-change-[opacity,transform]"
      >
        {displayedTitle}
      </span>
      {count !== undefined && count !== null && (
        <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 transition-all duration-300">
          {count}
        </span>
      )}
    </h2>
  );
};

// ============================================================================
// INITIAL MOCK DATA
// ============================================================================

const INITIAL_CLUBS = [
  {
    id: 'club-ieee',
    name: 'IEEE Student Branch',
    category: 'Technology',
    clubId: 'CLUB_IEEE_01',
    password: 'ieee@hive2026',
    facultyAdvisor: 'Dr. Sarah Jenkins',
    studentLead: 'Rahul S. (S6 CSE)',
    email: 'ieee@college.edu',
    description: 'Premier technical society fostering innovation through hackathons, technical seminars, and international research.',
    gradient: 'from-amber-900 via-orange-950 to-neutral-950',
    status: 'Active',
    scheduledEvents: [
      {
        id: 'ev-1',
        title: 'HackHive 2026',
        date: 'Sept 15, 2026',
        timeSlot: '09:00 AM - 09:00 AM',
        venue: 'Main Auditorium & CS Labs',
        registrations: 143,
        status: 'Live'
      },
      {
        id: 'ev-2',
        title: 'AI & Neural Networks Masterclass',
        date: 'Oct 02, 2026',
        timeSlot: '02:00 PM - 05:00 PM',
        venue: 'Seminar Hall A',
        registrations: 95,
        status: 'Upcoming'
      }
    ]
  },
  {
    id: 'club-foss',
    name: 'FOSS Cell',
    category: 'Bootcamp',
    clubId: 'CLUB_FOSS_02',
    password: 'foss#open2026',
    facultyAdvisor: 'Prof. Manoj Nair',
    studentLead: 'Sneha K. (S4 CSE)',
    email: 'fosscell@college.edu',
    description: 'Campus open-source movement promoting GNU/Linux adoption, upstream kernel patching, and Hacktoberfest.',
    gradient: 'from-emerald-900 via-teal-950 to-neutral-950',
    status: 'Active',
    scheduledEvents: [
      {
        id: 'ev-3',
        title: 'Linux Kernel Bootcamp',
        date: 'Sept 18, 2026',
        timeSlot: '10:00 AM - 01:00 PM',
        venue: 'CS High Performance Lab 1',
        registrations: 64,
        status: 'Live'
      }
    ]
  },
  {
    id: 'club-robotics',
    name: 'Robotics Club',
    category: 'Workshop',
    clubId: 'CLUB_ROBO_03',
    password: 'robo!volt99',
    facultyAdvisor: 'Dr. K. Venkat',
    studentLead: 'Amit Patel (S6 MECH)',
    email: 'robotics@college.edu',
    description: 'Hardware prototyping, autonomous mobile robotics, drone telemetry, and competitive combat bot engineering.',
    gradient: 'from-blue-950 via-slate-900 to-neutral-950',
    status: 'Active',
    scheduledEvents: [
      {
        id: 'ev-4',
        title: 'RoboWars Workshop',
        date: 'Sept 22, 2026',
        timeSlot: '11:00 AM - 05:30 PM',
        venue: 'Mechanical Workshop Arena',
        registrations: 88,
        status: 'Upcoming'
      }
    ]
  },
  {
    id: 'club-design',
    name: 'Design Hive',
    category: 'Design',
    clubId: 'CLUB_DES_04',
    password: 'figma$hive26',
    facultyAdvisor: 'Prof. David George',
    studentLead: 'Nidhi M. (S4 CSE)',
    email: 'designhive@college.edu',
    description: 'Community for UI/UX designers, visual branding, 3D artists, and creative technologists.',
    gradient: 'from-rose-950 via-pink-950 to-neutral-950',
    status: 'Active',
    scheduledEvents: [
      {
        id: 'ev-5',
        title: 'Designathon 2.0',
        date: 'Sept 28, 2026',
        timeSlot: '01:30 PM - 04:30 PM',
        venue: 'Seminar Hall B',
        registrations: 95,
        status: 'Upcoming'
      }
    ]
  },
  {
    id: 'club-acm',
    name: 'ACM Student Chapter',
    category: 'Conference',
    clubId: 'CLUB_ACM_05',
    password: 'acm*algo2026',
    facultyAdvisor: 'Dr. Anita Roy',
    studentLead: 'Karthik P. (S8 CSE)',
    email: 'acm@college.edu',
    description: 'Dedicated to competitive programming algorithms, ICPC bootcamps, and high-performance computing research.',
    gradient: 'from-violet-950 via-indigo-950 to-neutral-950',
    status: 'Active',
    scheduledEvents: [
      {
        id: 'ev-6',
        title: 'Web3 & AI Summit',
        date: 'Aug 15 - 16, 2026',
        timeSlot: '09:00 AM - 05:00 PM',
        venue: 'Main Auditorium & CS Lab 3',
        registrations: 204,
        status: 'Conducted'
      }
    ]
  },
  {
    id: 'club-cultural',
    name: 'Cultural Committee',
    category: 'Workshop',
    clubId: 'CLUB_CULT_06',
    password: 'echoes&fest26',
    facultyAdvisor: 'Prof. Meenakshi Sundaram',
    studentLead: 'Ananya R. (S4 MECH)',
    email: 'cultural@college.edu',
    description: 'Organizes annual intra and inter-college cultural festivals, music, theatrical productions, and arts exhibitions.',
    gradient: 'from-amber-950 via-red-950 to-neutral-950',
    status: 'Active',
    scheduledEvents: [
      {
        id: 'ev-7',
        title: 'IoT & Embedded Robotics Expo',
        date: 'July 10 - 11, 2026',
        timeSlot: '10:00 AM - 04:00 PM',
        venue: 'Mechanical Seminar Hall & CS Lab 1',
        registrations: 152,
        status: 'Conducted'
      }
    ]
  }
];

const INITIAL_VENUES = [
  {
    id: 'venue-main-auditorium',
    name: 'Main Auditorium',
    category: 'Auditorium',
    building: 'Dr. APJ Abdul Kalam Block',
    floor: 'Ground Floor',
    capacity: 650,
    facilities: ['Dual 4K Laser Projectors', 'Dolby Atmos Sound', 'Motorized Stage Lighting', 'Central AC', 'VIP Green Rooms'],
    image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=600',
    gradient: 'from-amber-900 via-orange-950 to-neutral-950',
    isBlocked: false,
    blockReason: '',
    blockDuration: ''
  },
  {
    id: 'venue-seminar-hall-a',
    name: 'Seminar Hall A',
    category: 'Seminar Hall',
    building: 'Sir MV Science Complex',
    floor: '2nd Floor',
    capacity: 180,
    facilities: ['Laser Projector', 'Collar & Handheld Mics', 'Podium Smart Screen', 'Dual Split AC', 'Wi-Fi 6 High Density'],
    image: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&q=80&w=600',
    gradient: 'from-blue-950 via-slate-900 to-neutral-950',
    isBlocked: false,
    blockReason: '',
    blockDuration: ''
  },
  {
    id: 'venue-seminar-hall-b',
    name: 'Seminar Hall B',
    category: 'Seminar Hall',
    building: 'Sir MV Science Complex',
    floor: '1st Floor',
    capacity: 120,
    facilities: ['Full HD Projector', 'Wireless Microphone System', 'Acoustic Wall Panels', 'Split AC', 'HDMI & AirPlay'],
    image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=600',
    gradient: 'from-rose-950 via-red-950 to-neutral-950',
    isBlocked: true,
    blockReason: 'Annual University Exam Hall Preparation & Acoustic Panel Maintenance',
    blockDuration: 'Sept 10 - Sept 16, 2026'
  },
  {
    id: 'venue-cs-lab-1',
    name: 'CS High Performance Lab 1',
    category: 'Computer Lab',
    building: 'Alan Turing Computing Center',
    floor: '3rd Floor',
    capacity: 90,
    facilities: ['90 RTX 4080 Workstations', 'Gigabit Fiber LAN', 'Dual 27-inch Displays', 'High-Speed Proxy', 'Central AC'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=600',
    gradient: 'from-emerald-950 via-teal-950 to-neutral-950',
    isBlocked: false,
    blockReason: '',
    blockDuration: ''
  },
  {
    id: 'venue-mech-workshop',
    name: 'Mechanical Workshop Arena',
    category: 'Workshop / Arena',
    building: 'Visvesvaraya Mechanical Block',
    floor: 'Ground Floor',
    capacity: 250,
    facilities: ['Heavy 3-Phase Power', 'Pneumatic Actuator Lines', 'Safety Guard Rails', 'Exhaust Ventilation'],
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=600',
    gradient: 'from-amber-950 via-yellow-950 to-neutral-950',
    isBlocked: false,
    blockReason: '',
    blockDuration: ''
  },
  {
    id: 'venue-amphitheatre',
    name: 'Open Air Amphitheatre',
    category: 'Outdoor',
    building: 'Central Campus Quadrangle',
    floor: 'Ground Level',
    capacity: 1200,
    facilities: ['Tiered Stone Seating', 'Stage Lighting Rig', 'High Output Concert Speakers', 'Green Room Tents'],
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=600',
    gradient: 'from-purple-950 via-indigo-950 to-neutral-950',
    isBlocked: false,
    blockReason: '',
    blockDuration: ''
  }
];

const INITIAL_STUDENTS = [
  {
    id: 'stu-1',
    name: 'Devan M.',
    studentId: 'TCR24CS024',
    email: 'devan.m@college.edu',
    department: 'Computer Science Engineering',
    semester: 'Semester 4',
    password: 'devan#2026',
    gradient: 'from-amber-900 via-orange-950 to-neutral-950',
    registeredCount: 3
  },
  {
    id: 'stu-2',
    name: 'Priya Sharma',
    studentId: 'TCR24CS042',
    email: 'priya.s@college.edu',
    department: 'Computer Science Engineering',
    semester: 'Semester 4',
    password: 'priya*s4!',
    gradient: 'from-emerald-950 via-teal-950 to-neutral-950',
    registeredCount: 5
  },
  {
    id: 'stu-3',
    name: 'Rohan Kumar',
    studentId: 'TCR23EC015',
    email: 'rohan.k@college.edu',
    department: 'Electronics & Communication',
    semester: 'Semester 6',
    password: 'rohan@ece23',
    gradient: 'from-blue-950 via-slate-900 to-neutral-950',
    registeredCount: 2
  },
  {
    id: 'stu-4',
    name: 'Ananya Ramesh',
    studentId: 'TCR24ME088',
    email: 'ananya.r@college.edu',
    department: 'Mechanical Engineering',
    semester: 'Semester 4',
    password: 'ananya!mech',
    gradient: 'from-fuchsia-950 via-pink-950 to-neutral-950',
    registeredCount: 4
  },
  {
    id: 'stu-5',
    name: 'Karthik Panicker',
    studentId: 'TCR22CS102',
    email: 'karthik.p@college.edu',
    department: 'Computer Science Engineering',
    semester: 'Semester 8',
    password: 'karthik#final',
    gradient: 'from-violet-950 via-indigo-950 to-neutral-950',
    registeredCount: 6
  }
];

const INITIAL_STAFF = [
  {
    id: 'staff-1',
    name: 'Dr. Sarah Jenkins',
    staffId: 'FAC-CS-108',
    designation: 'Associate Professor',
    department: 'Computer Science Engineering',
    email: 'sarah.jenkins@college.edu',
    gradient: 'from-amber-900 via-orange-950 to-neutral-950',
    roles: [
      { id: 'r-1', title: 'Club Advisor', target: 'IEEE Student Branch' },
      { id: 'r-2', title: 'Venue Coordinator', target: 'Seminar Hall A' }
    ]
  },
  {
    id: 'staff-2',
    name: 'Dr. K. Venkat',
    staffId: 'FAC-ME-045',
    designation: 'Professor & Head',
    department: 'Mechanical Engineering',
    email: 'k.venkat@college.edu',
    gradient: 'from-blue-950 via-slate-900 to-neutral-950',
    roles: [
      { id: 'r-3', title: 'Club Advisor', target: 'Robotics Club' },
      { id: 'r-4', title: 'Venue Coordinator', target: 'Mechanical Workshop Arena' }
    ]
  },
  {
    id: 'staff-3',
    name: 'Prof. Manoj Nair',
    staffId: 'FAC-CS-214',
    designation: 'Assistant Professor',
    department: 'Computer Science Engineering',
    email: 'manoj.nair@college.edu',
    gradient: 'from-emerald-950 via-teal-950 to-neutral-950',
    roles: [
      { id: 'r-5', title: 'Club Advisor', target: 'FOSS Cell' }
    ]
  },
  {
    id: 'staff-4',
    name: 'Prof. Meenakshi Sundaram',
    staffId: 'FAC-HUM-012',
    designation: 'Senior Assistant Professor',
    department: 'Humanities & Sciences',
    email: 'meenakshi.s@college.edu',
    gradient: 'from-purple-950 via-indigo-950 to-neutral-950',
    roles: [
      { id: 'r-6', title: 'Club Advisor', target: 'Cultural Committee' },
      { id: 'r-7', title: 'Venue Coordinator', target: 'Open Air Amphitheatre' }
    ]
  },
  {
    id: 'staff-5',
    name: 'Dr. Alan Joseph',
    staffId: 'FAC-EC-089',
    designation: 'Associate Professor',
    department: 'Electronics & Communication',
    email: 'alan.j@college.edu',
    gradient: 'from-rose-950 via-red-950 to-neutral-950',
    roles: [
      { id: 'r-8', title: 'Venue Coordinator', target: 'Main Auditorium' }
    ]
  }
];

export default function CollegeAdminHome({ onLogout }) {
  // Navigation active tab: 'clubs' | 'venues' | 'students' | 'staff'
  const [activeTab, setActiveTab] = useState('clubs');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Dark Mode
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  // Password Visibility Toggle: { [id]: boolean }
  const [showPasswordMap, setShowPasswordMap] = useState({});
  const togglePasswordVisibility = (id) => {
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard?.writeText(text);
    showToast(`${label} copied to clipboard!`);
  };

  // --------------------------------------------------------------------------
  // STATE MANAGEMENT
  // --------------------------------------------------------------------------
  const [clubs, setClubs] = useState(INITIAL_CLUBS);
  const [venues, setVenues] = useState(INITIAL_VENUES);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [staffList, setStaffList] = useState(INITIAL_STAFF);

  // College Admin Profile & Password States
  const [adminProfilePic, setAdminProfilePic] = useState(defaultAdminPic);
  const profilePicInputRef = useRef(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const handleProfilePicChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAdminProfilePic(url);
      showToast('Profile photo updated!');
    }
  };

  const handleAdminPasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwordForm.oldPassword) {
      setPasswordStatus({ type: 'error', message: 'Please enter your current password' });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({ type: 'error', message: 'New password must be at least 6 characters' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ type: 'error', message: 'New password and confirmation do not match' });
      return;
    }
    setPasswordStatus({ type: 'success', message: 'Admin password updated successfully!' });
    showToast('Admin password updated successfully!');
    setTimeout(() => {
      setShowChangePassword(false);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordStatus({ type: '', message: '' });
    }, 1200);
  };

  // Notifications State & Modal (Matches Club Admin)
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notificationTriggerRect, setNotificationTriggerRect] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      type: 'club',
      title: 'New Club Approval Request',
      message: 'Design Hive submitted registration dossier & faculty advisor clearances for sanction.',
      time: '12m ago',
      unread: true,
      category: 'Clubs'
    },
    {
      id: 'notif-2',
      type: 'venue',
      title: 'Auditorium Maintenance Alert',
      message: 'APJ Abdul Kalam Block AV setup scheduled for maintenance window tomorrow.',
      time: '35m ago',
      unread: true,
      category: 'Venues'
    },
    {
      id: 'notif-3',
      type: 'student',
      title: 'Student Batch Verification Completed',
      message: '142 incoming engineering scholars successfully imported & assigned default credentials.',
      time: '2h ago',
      unread: true,
      category: 'Students'
    },
    {
      id: 'notif-4',
      type: 'staff',
      title: 'Faculty Role Delegated',
      message: 'Dr. Sarah Jenkins confirmed appointment as Chief Club Advisor for Robotics Society.',
      time: '5h ago',
      unread: false,
      category: 'Staff'
    },
    {
      id: 'notif-5',
      type: 'admin',
      title: 'Semester Master Calendar Cleared',
      message: 'Office of the Principal cleared the unified institutional campus calendar for Q1 2026.',
      time: '1d ago',
      unread: false,
      category: 'Institution'
    }
  ]);

  const unreadNotifsCount = notifications.filter(n => n.unread).length;

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const toggleNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: !n.unread } : n));
  };

  const handleOpenNotifications = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setNotificationTriggerRect({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: '9999px'
    });
    setShowNotificationsModal(true);
  };

  // Modals state
  const [isAddClubOpen, setIsAddClubOpen] = useState(false);
  const [newClubForm, setNewClubForm] = useState({
    name: '',
    category: 'Technology',
    clubId: '',
    password: '',
    facultyAdvisor: '',
    studentLead: '',
    email: ''
  });

  const [editPasswordModal, setEditPasswordModal] = useState({
    isOpen: false,
    entityType: 'club', // 'club' | 'student'
    id: null,
    name: '',
    identifier: '',
    newPassword: ''
  });

  const [messageClubModal, setMessageClubModal] = useState({
    isOpen: false,
    club: null,
    subject: '',
    priority: 'Routine Notification',
    message: ''
  });

  const [cancelEventModal, setCancelEventModal] = useState({
    isOpen: false,
    clubId: null,
    eventId: null,
    eventTitle: '',
    reason: ''
  });

  const [isAddVenueOpen, setIsAddVenueOpen] = useState(false);
  const [newVenueForm, setNewVenueForm] = useState({
    name: '',
    category: 'Auditorium',
    building: '',
    floor: 'Ground Floor',
    capacity: 200,
    facilities: 'Laser Projector, Central AC, High Speed Wi-Fi'
  });

  const [editVenueModal, setEditVenueModal] = useState({
    isOpen: false,
    venue: null,
    name: '',
    category: '',
    building: '',
    floor: '',
    capacity: 0,
    facilities: ''
  });

  const [blockVenueModal, setBlockVenueModal] = useState({
    isOpen: false,
    venue: null,
    reason: 'Campus Maintenance & Audio-Visual Overhaul',
    duration: 'Next 5 Days'
  });

  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    studentId: '',
    department: 'Computer Science Engineering',
    semester: 'Semester 4',
    password: '',
    email: ''
  });

  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [newStaffForm, setNewStaffForm] = useState({
    name: '',
    staffId: '',
    designation: 'Assistant Professor',
    department: 'Computer Science Engineering',
    email: '',
    initialRoleType: 'None',
    initialRoleTarget: ''
  });

  const [assignRoleModal, setAssignRoleModal] = useState({
    isOpen: false,
    staff: null,
    roleTitle: 'Venue Coordinator',
    roleTarget: ''
  });

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: 'club', // 'club' | 'venue' | 'student' | 'staff'
    item: null
  });

  // --------------------------------------------------------------------------
  // NAVIGATION ITEMS (MATCHING CLUB ADMIN SIDEBAR STYLE)
  // --------------------------------------------------------------------------
  const navItems = [
    {
      id: 'clubs',
      label: 'Club Manage',
      badge: `${clubs.length}`,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    },
    {
      id: 'venues',
      label: 'Venue Manage',
      badge: `${venues.length}`,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
    {
      id: 'students',
      label: 'Student Manage',
      badge: `${students.length}`,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
        </svg>
      )
    },
    {
      id: 'staff',
      label: 'Staff Manage',
      badge: `${staffList.length}`,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    }
  ];

  const desktopActiveIndex = navItems.findIndex(i => i.id === activeTab);

  // Mobile Downbar split
  const mobileNavLeft = [navItems[0], navItems[1]];
  const mobileNavRight = [navItems[2], navItems[3]];
  const mobileActiveIndex = navItems.findIndex(i => i.id === activeTab);

  const MOBILE_OFFSETS = [6, 48, 162, 204];
  const [mobileIndicatorLeft, setMobileIndicatorLeft] = useState(() => {
    return mobileActiveIndex >= 0 && mobileActiveIndex < MOBILE_OFFSETS.length ? MOBILE_OFFSETS[mobileActiveIndex] : 6;
  });

  useEffect(() => {
    if (mobileActiveIndex >= 0 && mobileActiveIndex < MOBILE_OFFSETS.length) {
      setMobileIndicatorLeft(MOBILE_OFFSETS[mobileActiveIndex]);
    }
  }, [mobileActiveIndex]);

  // Primary action button handler
  const handlePrimaryActionClick = () => {
    if (activeTab === 'clubs') setIsAddClubOpen(true);
    else if (activeTab === 'venues') setIsAddVenueOpen(true);
    else if (activeTab === 'students') setIsAddStudentOpen(true);
    else if (activeTab === 'staff') setIsAddStaffOpen(true);
    else if (activeTab === 'profile') {
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordStatus({ type: '', message: '' });
      setShowChangePassword(true);
    }
  };

  const getPrimaryActionLabel = () => {
    if (activeTab === 'clubs') return 'Add Club';
    if (activeTab === 'venues') return 'Add Venue';
    if (activeTab === 'students') return 'Add Student';
    if (activeTab === 'staff') return 'Add Staff';
    return 'Change Password';
  };

  // --------------------------------------------------------------------------
  // ACTIONS HANDLERS
  // --------------------------------------------------------------------------
  const handleAddClubSubmit = (e) => {
    e.preventDefault();
    if (!newClubForm.name.trim() || !newClubForm.clubId.trim()) return;
    const newClub = {
      id: `club-${Date.now()}`,
      name: newClubForm.name.trim(),
      category: newClubForm.category || 'Technology',
      clubId: newClubForm.clubId.trim().toUpperCase(),
      password: newClubForm.password.trim() || 'pass@hive2026',
      facultyAdvisor: newClubForm.facultyAdvisor.trim() || 'Dean Appointed',
      studentLead: newClubForm.studentLead.trim() || 'Student Head',
      email: newClubForm.email.trim() || `${newClubForm.clubId.toLowerCase()}@college.edu`,
      description: 'Registered official college student society.',
      gradient: 'from-amber-900 via-orange-950 to-neutral-950',
      status: 'Active',
      scheduledEvents: []
    };
    setClubs([newClub, ...clubs]);
    setIsAddClubOpen(false);
    setNewClubForm({ name: '', category: 'Technology', clubId: '', password: '', facultyAdvisor: '', studentLead: '', email: '' });
    showToast(`Club "${newClub.name}" registered!`);
  };

  const handleUpdatePassword = () => {
    if (!editPasswordModal.newPassword.trim()) return;
    if (editPasswordModal.entityType === 'club') {
      setClubs(clubs.map(c => c.id === editPasswordModal.id ? { ...c, password: editPasswordModal.newPassword.trim() } : c));
    } else {
      setStudents(students.map(s => s.id === editPasswordModal.id ? { ...s, password: editPasswordModal.newPassword.trim() } : s));
    }
    showToast(`Password updated for ${editPasswordModal.name}`);
    setEditPasswordModal({ isOpen: false, entityType: 'club', id: null, name: '', identifier: '', newPassword: '' });
  };

  const handleConfirmCancelEvent = () => {
    const { clubId, eventId, eventTitle, reason } = cancelEventModal;
    setClubs(clubs.map(c => {
      if (c.id === clubId) {
        return { ...c, scheduledEvents: c.scheduledEvents.filter(ev => ev.id !== eventId) };
      }
      return c;
    }));
    showToast(`Event "${eventTitle}" cancelled: ${reason || 'Administrative Order'}`);
    setCancelEventModal({ isOpen: false, clubId: null, eventId: null, eventTitle: '', reason: '' });
  };

  const handleSendMessageClub = () => {
    if (!messageClubModal.subject.trim() || !messageClubModal.message.trim()) return;
    showToast(`Official Notice dispatched to ${messageClubModal.club?.name}`);
    setMessageClubModal({ isOpen: false, club: null, subject: '', priority: 'Routine Notification', message: '' });
  };

  const handleAddVenueSubmit = (e) => {
    e.preventDefault();
    if (!newVenueForm.name.trim() || !newVenueForm.building.trim()) return;
    const facArray = newVenueForm.facilities.split(',').map(f => f.trim()).filter(Boolean);
    const newVenue = {
      id: `venue-${Date.now()}`,
      name: newVenueForm.name.trim(),
      category: newVenueForm.category,
      building: newVenueForm.building.trim(),
      floor: newVenueForm.floor.trim(),
      capacity: Number(newVenueForm.capacity) || 150,
      facilities: facArray.length > 0 ? facArray : ['Standard Projector', 'AC'],
      image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=600',
      gradient: 'from-amber-900 via-orange-950 to-neutral-950',
      isBlocked: false,
      blockReason: '',
      blockDuration: ''
    };
    setVenues([newVenue, ...venues]);
    setIsAddVenueOpen(false);
    setNewVenueForm({ name: '', category: 'Auditorium', building: '', floor: 'Ground Floor', capacity: 200, facilities: 'Laser Projector, Central AC, High Speed Wi-Fi' });
    showToast(`Venue "${newVenue.name}" added!`);
  };

  const handleSaveEditVenue = () => {
    if (!editVenueModal.name.trim()) return;
    const facArray = editVenueModal.facilities.split(',').map(f => f.trim()).filter(Boolean);
    setVenues(venues.map(v => 
      v.id === editVenueModal.venue.id
        ? {
            ...v,
            name: editVenueModal.name.trim(),
            category: editVenueModal.category,
            building: editVenueModal.building.trim(),
            floor: editVenueModal.floor.trim(),
            capacity: Number(editVenueModal.capacity) || v.capacity,
            facilities: facArray.length > 0 ? facArray : v.facilities
          }
        : v
    ));
    showToast(`Venue "${editVenueModal.name}" updated!`);
    setEditVenueModal({ isOpen: false, venue: null, name: '', category: '', building: '', floor: '', capacity: 0, facilities: '' });
  };

  const handleToggleBlockVenue = (venue) => {
    if (venue.isBlocked) {
      setVenues(venues.map(v => v.id === venue.id ? { ...v, isBlocked: false, blockReason: '', blockDuration: '' } : v));
      showToast(`Venue "${venue.name}" unblocked & active for booking!`);
    } else {
      setBlockVenueModal({
        isOpen: true,
        venue,
        reason: 'Audio-Visual Maintenance & Seating Setup',
        duration: 'Next 4 Days'
      });
    }
  };

  const handleConfirmBlockVenue = () => {
    const { venue, reason, duration } = blockVenueModal;
    setVenues(venues.map(v => v.id === venue.id ? { ...v, isBlocked: true, blockReason: reason, blockDuration: duration } : v));
    showToast(`Venue "${venue.name}" temporarily blocked.`);
    setBlockVenueModal({ isOpen: false, venue: null, reason: '', duration: '' });
  };

  const handleAddStudentSubmit = (e) => {
    e.preventDefault();
    if (!newStudentForm.name.trim() || !newStudentForm.studentId.trim()) return;
    const newStudent = {
      id: `stu-${Date.now()}`,
      name: newStudentForm.name.trim(),
      studentId: newStudentForm.studentId.trim().toUpperCase(),
      department: newStudentForm.department,
      semester: newStudentForm.semester,
      password: newStudentForm.password.trim() || 'pass#2026',
      email: newStudentForm.email.trim() || `${newStudentForm.studentId.toLowerCase()}@college.edu`,
      gradient: 'from-amber-900 via-orange-950 to-neutral-950',
      registeredCount: 0
    };
    setStudents([newStudent, ...students]);
    setIsAddStudentOpen(false);
    setNewStudentForm({ name: '', studentId: '', department: 'Computer Science Engineering', semester: 'Semester 4', password: '', email: '' });
    showToast(`Student ${newStudent.name} (${newStudent.studentId}) enrolled!`);
  };

  const handleAddStaffSubmit = (e) => {
    e.preventDefault();
    if (!newStaffForm.name.trim() || !newStaffForm.staffId.trim()) return;
    const initRoles = [];
    if (newStaffForm.initialRoleType !== 'None' && newStaffForm.initialRoleTarget.trim()) {
      initRoles.push({
        id: `r-${Date.now()}`,
        title: newStaffForm.initialRoleType,
        target: newStaffForm.initialRoleTarget.trim()
      });
    }
    const newStaff = {
      id: `staff-${Date.now()}`,
      name: newStaffForm.name.trim(),
      staffId: newStaffForm.staffId.trim().toUpperCase(),
      designation: newStaffForm.designation.trim() || 'Assistant Professor',
      department: newStaffForm.department,
      email: newStaffForm.email.trim() || `${newStaffForm.staffId.toLowerCase()}@college.edu`,
      gradient: 'from-blue-950 via-slate-900 to-neutral-950',
      roles: initRoles
    };
    setStaffList([newStaff, ...staffList]);
    setIsAddStaffOpen(false);
    setNewStaffForm({ name: '', staffId: '', designation: 'Assistant Professor', department: 'Computer Science Engineering', email: '', initialRoleType: 'None', initialRoleTarget: '' });
    showToast(`Staff member ${newStaff.name} added!`);
  };

  const handleAssignRoleSubmit = () => {
    const { staff, roleTitle, roleTarget } = assignRoleModal;
    if (!roleTarget.trim()) return;
    const newRole = { id: `r-${Date.now()}`, title: roleTitle, target: roleTarget.trim() };
    setStaffList(staffList.map(s => s.id === staff.id ? { ...s, roles: [...s.roles, newRole] } : s));
    showToast(`Assigned "${roleTitle}: ${roleTarget}" to ${staff.name}`);
    setAssignRoleModal({ isOpen: false, staff: null, roleTitle: 'Venue Coordinator', roleTarget: '' });
  };

  const handleRemoveRole = (staffId, roleId, roleTitle, roleTarget) => {
    setStaffList(staffList.map(s => s.id === staffId ? { ...s, roles: s.roles.filter(r => r.id !== roleId) } : s));
    showToast(`Revoked "${roleTitle}: ${roleTarget}"`);
  };

  const handleConfirmDelete = () => {
    const { type, item } = deleteModal;
    if (!item) return;
    if (type === 'club') setClubs(clubs.filter(c => c.id !== item.id));
    else if (type === 'venue') setVenues(venues.filter(v => v.id !== item.id));
    else if (type === 'student') setStudents(students.filter(s => s.id !== item.id));
    else if (type === 'staff') setStaffList(staffList.filter(s => s.id !== item.id));
    showToast(`${item.name} removed successfully.`);
    setDeleteModal({ isOpen: false, type: 'club', item: null });
  };

  // Filter lists based on searchQuery
  const filteredClubs = useMemo(() => {
    return clubs.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clubId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.facultyAdvisor.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [clubs, searchQuery]);

  const filteredVenues = useMemo(() => {
    return venues.filter(v => 
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.building.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [venues, searchQuery]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.department.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  const filteredStaff = useMemo(() => {
    return staffList.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.staffId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.roles.some(r => r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.target.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [staffList, searchQuery]);

  return (
    <div className="min-h-screen bg-[#f9edc1] dark:bg-[#36393E] text-slate-900 dark:text-white font-sans transition-colors duration-300 relative overflow-x-hidden selection:bg-amber-400 selection:text-slate-950">
      
      {/* INJECT EXACT SAME THEME ANIMATIONS & SCROLLBAR FROM CLUB ADMIN */}
      <style>{`
        .liquid-tap {
          transition: transform 0.15s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .liquid-tap:active {
          transform: scale(0.97);
        }

        .liquid-slide-vertical {
          transition: top 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
        }

        .liquid-slide-horizontal {
          transition: left 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), width 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
        }

        @keyframes cardCascade {
          0% {
            opacity: 0;
            transform: translate3d(0, 14px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .animate-card-cascade {
          animation: cardCascade 0.32s cubic-bezier(0.16, 1, 0.3, 1) backwards;
          will-change: transform, opacity;
        }

        .glass-card {
          background: #ffffff;
          border: 1px solid rgba(0, 0, 0, 0.08);
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.06);
        }

        .dark .glass-card {
          background: #1e2024;
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.25);
        }

        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(217, 119, 6, 0.35) transparent;
        }
        .dark .custom-scrollbar {
          scrollbar-color: rgba(245, 158, 11, 0.45) transparent;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(180, 83, 9, 0.28);
          border-radius: 9999px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
        }
      `}</style>

      {/* FLOATING TOAST FEEDBACK */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] pointer-events-none animate-ios-pop">
          <div className="bg-slate-900/90 dark:bg-black/90 text-white border border-white/20 backdrop-blur-2xl px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>{toast}</span>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TOP HEADER BAR (EXACT CLUB ADMIN LIQUID GLASS PILL)                   */}
      {/* ===================================================================== */}
      <header className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
        {/* BRAND LOGO PILL (FIXED & ROUNDED-FULL LIKE STUDENT HOME) */}
        <div className="pointer-events-auto liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 h-11 px-2.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] flex items-center gap-2.5 w-max transform-gpu">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 hover:text-amber-500 cursor-pointer shrink-0"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label="Toggle Sidebar Menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex items-center gap-2 pr-2 shrink-0 cursor-pointer select-none"
          >
            <img src={appLogo} alt="Hive" className="w-5 h-5 object-contain shrink-0" />
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Hive</span>
          </div>
        </div>

        {/* MOBILE TOP RIGHT: THEME & PROFILE */}
        <div className="md:hidden pointer-events-auto flex items-center gap-2">
          <div className="liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 px-2 py-1.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_24px_rgba(0,0,0,0.12)] flex items-center gap-1.5">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1 rounded-full text-slate-700 dark:text-amber-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Toggle Theme"
            >
              {isDarkMode ? (
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* VERTICAL DIVIDER */}
            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-white/20" />

            {/* NOTIFICATION BELL */}
            <button
              onClick={handleOpenNotifications}
              className="p-1 rounded-full text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors relative cursor-pointer"
              title="Notifications"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadNotifsCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
              )}
            </button>
          </div>

          {/* PROFILE PILL */}
          <button
            onClick={() => {
              setActiveTab('profile');
              setSearchQuery('');
            }}
            className={`liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 p-1 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] cursor-pointer transform-gpu ${
              activeTab === 'profile' ? 'ring-2 ring-amber-400' : ''
            }`}
            title="Admin Profile"
          >
            <img src={adminProfilePic} alt="Admin Profile" className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 shrink-0" />
          </button>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* DESKTOP SIDEBAR CONTAINER (EXACT CLUB ADMIN FLOATING PILLS)           */}
      {/* ===================================================================== */}
      <aside className={`hidden md:flex fixed left-4 top-20 z-30 flex-col gap-3 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-14' : 'w-60'}`}>
        
        {/* PRIMARY ACTION BUTTON (AMBER PILL BUTTON) */}
        <button
          onClick={handlePrimaryActionClick}
          className={`w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-full p-3 border border-amber-300/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2.5 transition-all duration-300 cursor-pointer ${
            isCollapsed ? 'h-11 px-0' : 'h-11 px-4'
          }`}
          title={getPrimaryActionLabel()}
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M12 4v16m8-8H4" />
          </svg>
          {!isCollapsed && <span className="text-xs font-black tracking-wide truncate">{getPrimaryActionLabel()}</span>}
        </button>


        {/* MENU SIDEBAR (LIQUID GLASS PILL WITH VERTICAL SLIDING AMBER INDICATOR) */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-2 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] relative flex flex-col transform-gpu">
          {desktopActiveIndex !== -1 && (
            <div
              className="liquid-slide-vertical absolute left-2 right-2 h-10 bg-amber-400 rounded-full border border-amber-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_14px_rgba(245,158,11,0.45)]"
              style={{ top: `${8 + desktopActiveIndex * 48}px` }}
            />
          )}

          <nav className="flex flex-col gap-2 relative z-10">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchQuery('');
                  }}
                  className={`liquid-tap h-10 px-2.5 rounded-full flex items-center transition-colors cursor-pointer ${
                    isCollapsed ? 'justify-center' : 'justify-between'
                  } ${isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
                    {!isCollapsed && <span className="text-xs font-black tracking-tight truncate">{item.label}</span>}
                  </div>
                  {!isCollapsed && item.badge && (
                    <span className="bg-slate-950 text-white dark:bg-slate-950 dark:text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* DESKTOP BOTTOM-LEFT FIXED CONTROLS: 2 SEPARATE PILLS (PILL 1: THEME, PILL 2: PROFILE) */}
      <div className={`hidden md:flex fixed left-4 bottom-4 z-30 flex-col gap-2 transition-all duration-300 ${isCollapsed ? 'w-14' : 'w-60'}`}>
        {/* PILL 1: THEME TOGGLE & NOTIFICATIONS */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] flex flex-col gap-1 transform-gpu">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`liquid-tap h-9 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${
              isCollapsed ? 'justify-center' : 'justify-start'
            }`}
            title="Toggle Theme"
          >
            <div className="w-5 h-5 shrink-0 flex items-center justify-center">
              {isDarkMode ? (
                <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </div>
            {!isCollapsed && (
              <span className="text-xs font-black tracking-tight truncate">
                {isDarkMode ? 'Light Mode' : 'Dark Mode'}
              </span>
            )}
          </button>

          {/* NOTIFICATION BUTTON */}
          <button
            onClick={handleOpenNotifications}
            className={`liquid-tap h-9 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer relative ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
            title="Notifications"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-5 h-5 shrink-0 flex items-center justify-center relative">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
                )}
              </div>
              {!isCollapsed && (
                <span className="text-xs font-black tracking-tight truncate">
                  Notifications
                </span>
              )}
            </div>
            {!isCollapsed && unreadNotifsCount > 0 && (
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
                {unreadNotifsCount}
              </span>
            )}
          </button>
        </div>

        {/* PILL 2: COLLEGE ADMIN PROFILE SEPARATE PILL */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] transform-gpu">
          <button
            onClick={() => {
              setActiveTab('profile');
              setSearchQuery('');
            }}
            className={`liquid-tap h-10 px-2 rounded-2xl flex items-center gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 transition-colors w-full ${
              isCollapsed ? 'justify-center' : 'justify-start'
            } ${activeTab === 'profile' ? 'bg-amber-400/20 dark:bg-amber-400/25 ring-1 ring-amber-400/50' : ''}`}
            title="College Admin Profile"
          >
            <img
              src={adminProfilePic}
              alt="Admin Profile"
              className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
            />
            {!isCollapsed && (
              <div className="flex flex-col text-left overflow-hidden min-w-0">
                <span className="text-xs font-black text-slate-900 dark:text-white leading-tight truncate">
                  College Admin
                </span>
                <span className="text-[10px] font-bold text-amber-500 leading-tight">
                  Admin Profile
                </span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE DOWNBAR (EXACT CLUB ADMIN SYMMETRICAL LIQUID GLASS PILLS)      */}
      {/* ===================================================================== */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 select-none">
        {/* LEFT DOWNBAR GLASS PILL */}
        <div className="w-[92px] sm:w-[104px] h-12 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.15)] shrink-0" />

        {/* CENTER FLOATING (+) BUTTON */}
        <button
          onClick={handlePrimaryActionClick}
          className="relative z-30 w-12 h-12 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.5)] flex items-center justify-center shrink-0 cursor-pointer border border-amber-300/60 transition-all active:scale-95"
          title={getPrimaryActionLabel()}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M12 4v16m8-8H4" />
          </svg>
        </button>

        {/* RIGHT DOWNBAR GLASS PILL */}
        <div className="w-[92px] sm:w-[104px] h-12 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.15)] shrink-0" />

        {/* SINGLE UNIFIED AMBER SLIDING INDICATOR */}
        {mobileActiveIndex !== -1 && (
          <div
            className="liquid-slide-horizontal absolute top-1.5 h-9 bg-amber-400 rounded-full border border-amber-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_14px_rgba(245,158,11,0.45)] pointer-events-none z-10"
            style={{
              left: `${mobileIndicatorLeft}px`,
              width: '36px'
            }}
          />
        )}

        {/* INTERACTIVE BUTTONS LAYER */}
        <div className="absolute inset-0 z-20 flex items-center pointer-events-none">
          {/* Left 2 Buttons */}
          <div className="w-[92px] sm:w-[104px] flex items-center justify-around gap-0.5 sm:gap-1 p-1 sm:p-1.5 pointer-events-auto">
            {mobileNavLeft.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchQuery('');
                  }}
                  className={`liquid-tap relative z-20 w-9 sm:w-10 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title={item.label}
                >
                  <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
                </button>
              );
            })}
          </div>

          <div className="w-12 shrink-0" />

          {/* Right 2 Buttons */}
          <div className="w-[92px] sm:w-[104px] flex items-center justify-around gap-0.5 sm:gap-1 p-1 sm:p-1.5 pointer-events-auto">
            {mobileNavRight.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchQuery('');
                  }}
                  className={`liquid-tap relative z-20 w-9 sm:w-10 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title={item.label}
                >
                  <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MAIN CONTENT AREA (MATCHES CLUB ADMIN MARGINS, PADDING, HEADERS)      */}
      {/* ===================================================================== */}
      <main className={`relative z-10 transition-all duration-300 ${isCollapsed ? 'md:ml-20' : 'md:ml-64'} pt-20 md:pt-4 pb-28 md:pb-6 min-h-screen flex flex-col px-4 sm:px-6`}>
        {activeTab === 'profile' ? (
          /* DEDICATED COLLEGE ADMIN PROFILE VIEW (EXACT MATCH TO CLUB ADMIN) */
          <div key="profile-tab" className="w-full flex-1 flex flex-col space-y-4 max-w-3xl mx-auto pb-8 animate-card-cascade">
            {/* Header Pill & Back Action */}
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm self-start transition-all duration-300">
                <FadingTitle title="College Admin Profile" count="Super Admin" />
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('clubs');
                  setSearchQuery('');
                }}
                className="liquid-tap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] border border-white/60 dark:border-white/20 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-amber-500 transition-colors cursor-pointer shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Dashboard
              </button>
            </div>

            {/* Profile Hero Card */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-white/60 dark:border-white/10 text-center relative overflow-hidden bg-white dark:bg-[#1e2024]">
              {/* Soft ambient yellow blur glow */}
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-400/15 dark:bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

              {/* Profile Avatar with Edit Overlay Button */}
              <div className="relative inline-block mx-auto mb-4 group">
                <img
                  src={adminProfilePic}
                  alt="Admin Profile"
                  className="w-28 h-28 rounded-full object-cover ring-4 ring-amber-400 mx-auto shadow-xl transition-all duration-300 group-hover:brightness-95"
                />
                <label
                  htmlFor="admin-pic-upload"
                  className="liquid-tap absolute bottom-0 right-0 p-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full cursor-pointer shadow-lg transition-all active:scale-95 border-2 border-white dark:border-slate-900"
                  title="Change Profile Picture"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </label>
                <input
                  id="admin-pic-upload"
                  ref={profilePicInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleProfilePicChange}
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    College Administration
                  </h2>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                    Super Admin
                  </span>
                </div>
                <p className="text-xs font-bold text-amber-500">
                  Government Engineering College, Thrissur
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-300 max-w-md mx-auto pt-1 leading-relaxed">
                  Central supervisory administrator portal. Complete operational jurisdiction over institutional student organizations, campus auditorium allocations, and faculty advisories.
                </p>
              </div>

              {/* Institutional Stats Counters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-200/60 dark:border-white/10">
                <div className="px-4 py-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5 text-center shadow-sm">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{clubs.length}</p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Clubs</p>
                </div>
                <div className="px-4 py-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5 text-center shadow-sm">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{venues.length}</p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Venues</p>
                </div>
                <div className="px-4 py-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5 text-center shadow-sm">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{students.length}</p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Students</p>
                </div>
                <div className="px-4 py-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5 text-center shadow-sm">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{staffList.length}</p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Staff</p>
                </div>
              </div>
            </div>

            {/* Profile Options / Actions List (Account Settings) */}
            <div className="space-y-3 w-full">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 pt-2">
                Account Settings
              </h3>

              {/* Option 0: Notifications */}
              <button
                type="button"
                onClick={handleOpenNotifications}
                className="liquid-tap w-full bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all duration-300 cursor-pointer group"
              >
                <span className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform relative">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadNotifsCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#1e2024]" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-900 dark:text-white leading-tight">Notifications</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      {unreadNotifsCount > 0 ? `${unreadNotifsCount} pending administrative update${unreadNotifsCount > 1 ? 's' : ''}` : 'System notices, venue alerts & club updates'}
                    </p>
                  </div>
                </span>
                <div className="flex items-center gap-2">
                  {unreadNotifsCount > 0 && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                      {unreadNotifsCount} new
                    </span>
                  )}
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>

              {/* Option 1: Change Password */}
              <button
                type="button"
                onClick={() => {
                  setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
                  setPasswordStatus({ type: '', message: '' });
                  setShowChangePassword(true);
                }}
                className="liquid-tap w-full bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all duration-300 cursor-pointer group"
              >
                <span className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-900 dark:text-white leading-tight">Change Password</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">Update super-admin security credentials</p>
                  </div>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-500 hidden sm:inline">Modify</span>
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>

              {/* Option 2: Sign Out / Log Out */}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="liquid-tap w-full bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm hover:bg-red-500/20 shadow-sm transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-black leading-tight">Sign Out of College Admin</p>
                      <p className="text-[11px] opacity-75 font-normal">Safely exit administrative portal and return to login</p>
                    </div>
                  </span>
                  <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 w-full max-w-5xl mx-auto">
          
          {/* FLOATING HEADER PILL & SEARCH BAR */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm self-start transition-all duration-300">
              <FadingTitle
                title={
                  activeTab === 'clubs'
                    ? 'Club Management'
                    : activeTab === 'venues'
                    ? 'Venue Management'
                    : activeTab === 'students'
                    ? 'Student Directory'
                    : 'Staff Management'
                }
                count={
                  activeTab === 'clubs'
                    ? filteredClubs.length
                    : activeTab === 'venues'
                    ? filteredVenues.length
                    : activeTab === 'students'
                    ? filteredStudents.length
                    : filteredStaff.length
                }
              />
            </div>

            {/* SEARCH BAR */}
            <div className="relative w-full sm:w-64">
              <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder={
                  activeTab === 'clubs'
                    ? 'Search clubs by name, ID...'
                    : activeTab === 'venues'
                    ? 'Search venues, building...'
                    : activeTab === 'students'
                    ? 'Search students, roll no...'
                    : 'Search staff, designation...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-7 py-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* ================================================================= */}
          {/* TAB 1: CLUBS LIST (MATCHES SCREENSHOT CARD ARCHITECTURE)           */}
          {/* ================================================================= */}
          {activeTab === 'clubs' && (
            <div className="space-y-3 w-full">
              {filteredClubs.map((club, idx) => {
                const isPassVisible = !!showPasswordMap[club.id];
                return (
                  <div
                    key={club.id}
                    style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                    className="w-full p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 hover:border-amber-400/70 hover:shadow-md shadow-sm transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 animate-card-cascade group"
                  >
                    {/* Left Icon + Info */}
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      {/* Squircle gradient badge */}
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${club.gradient} flex items-center justify-center shadow-lg shrink-0 border border-white/20 dark:border-white/10 ring-2 ring-black/10`}>
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>

                      <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                        {/* Tags Row */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                            {club.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            {club.status}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                            • Advisor: <span className="text-slate-700 dark:text-slate-200">{club.facultyAdvisor}</span>
                          </span>
                        </div>

                        {/* Title */}
                        <div className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                          {club.name}
                        </div>

                        {/* Sub-row: ID, Password & Scheduled Events */}
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap pt-0.5">
                          <span className="font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md">
                            ID: {club.clubId}
                          </span>

                          <span className="inline-flex items-center gap-1 font-mono text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                            <span>Pass: {isPassVisible ? club.password : '••••••••'}</span>
                            <button
                              onClick={() => togglePasswordVisibility(club.id)}
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5 cursor-pointer"
                              title={isPassVisible ? "Hide password" : "Show password"}
                            >
                              {isPassVisible ? '👁️' : '🔒'}
                            </button>
                            <button
                              onClick={() => copyToClipboard(club.password, 'Password')}
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5 cursor-pointer"
                              title="Copy password"
                            >
                              📋
                            </button>
                          </span>

                          <span className="text-slate-400">
                            • {club.scheduledEvents.length} Event{club.scheduledEvents.length !== 1 ? 's' : ''} Scheduled
                          </span>
                        </div>

                        {/* Conducted / Scheduled Events list inline */}
                        {club.scheduledEvents.length > 0 && (
                          <div className="pt-2 space-y-1.5">
                            {club.scheduledEvents.map(ev => (
                              <div
                                key={ev.id}
                                className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200/60 dark:border-white/5 text-xs"
                              >
                                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                  {ev.title} ({ev.date})
                                </span>
                                <button
                                  onClick={() => setCancelEventModal({
                                    isOpen: true,
                                    clubId: club.id,
                                    eventId: ev.id,
                                    eventTitle: ev.title,
                                    reason: ''
                                  })}
                                  className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer shrink-0"
                                >
                                  Cancel Event
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Action Buttons */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => setMessageClubModal({ isOpen: true, club, subject: '', priority: 'Routine Notification', message: '' })}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                        title="Send Official Message"
                      >
                        Message
                      </button>

                      <button
                        onClick={() => setEditPasswordModal({
                          isOpen: true,
                          entityType: 'club',
                          id: club.id,
                          name: club.name,
                          identifier: club.clubId,
                          newPassword: club.password
                        })}
                        className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer"
                        title="Edit Password"
                      >
                        Edit Pass
                      </button>

                      <button
                        onClick={() => setDeleteModal({ isOpen: true, type: 'club', item: club })}
                        className="p-1.5 rounded-xl hover:bg-rose-500/20 text-rose-500 transition-colors cursor-pointer"
                        title="Remove Club"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: VENUES LIST (MATCHES SCREENSHOT CARD ARCHITECTURE)          */}
          {/* ================================================================= */}
          {activeTab === 'venues' && (
            <div className="space-y-3 w-full">
              {filteredVenues.map((venue, idx) => (
                <div
                  key={venue.id}
                  style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                  className="w-full p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 hover:border-amber-400/70 hover:shadow-md shadow-sm transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 animate-card-cascade group"
                >
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${venue.gradient} flex items-center justify-center shadow-lg shrink-0 border border-white/20 dark:border-white/10 ring-2 ring-black/10`}>
                      <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>

                    <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                          {venue.category}
                        </span>

                        {venue.isBlocked ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                            ⛔ Temporarily Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active for Booking
                          </span>
                        )}

                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                          • {venue.capacity} Capacity • {venue.building} ({venue.floor})
                        </span>
                      </div>

                      <div className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                        {venue.name}
                      </div>

                      {venue.isBlocked ? (
                        <div className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                          ⚠️ {venue.blockReason} ({venue.blockDuration})
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          Facilities: {venue.facilities.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => handleToggleBlockVenue(venue)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        venue.isBlocked
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30'
                      }`}
                    >
                      {venue.isBlocked ? 'Unblock' : 'Block Venue'}
                    </button>

                    <button
                      onClick={() => setEditVenueModal({
                        isOpen: true,
                        venue,
                        name: venue.name,
                        category: venue.category,
                        building: venue.building,
                        floor: venue.floor,
                        capacity: venue.capacity,
                        facilities: venue.facilities.join(', ')
                      })}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteModal({ isOpen: true, type: 'venue', item: venue })}
                      className="p-1.5 rounded-xl hover:bg-rose-500/20 text-rose-500 transition-colors cursor-pointer"
                      title="Delete Venue"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: STUDENTS LIST (MATCHES SCREENSHOT CARD ARCHITECTURE)        */}
          {/* ================================================================= */}
          {activeTab === 'students' && (
            <div className="space-y-3 w-full">
              {filteredStudents.map((student, idx) => {
                const isPassVisible = !!showPasswordMap[student.id];
                return (
                  <div
                    key={student.id}
                    style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                    className="w-full p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 hover:border-amber-400/70 hover:shadow-md shadow-sm transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 animate-card-cascade group"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${student.gradient} flex items-center justify-center shadow-lg shrink-0 border border-white/20 dark:border-white/10 ring-2 ring-black/10`}>
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                        </svg>
                      </div>

                      <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                            {student.semester}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                            • {student.department} • {student.email}
                          </span>
                        </div>

                        <div className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                          {student.name}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap pt-0.5">
                          <span className="font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md">
                            Roll: {student.studentId}
                          </span>

                          <span className="inline-flex items-center gap-1 font-mono text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                            <span>Pass: {isPassVisible ? student.password : '••••••••'}</span>
                            <button
                              onClick={() => togglePasswordVisibility(student.id)}
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5 cursor-pointer"
                              title={isPassVisible ? "Hide password" : "Show password"}
                            >
                              {isPassVisible ? '👁️' : '🔒'}
                            </button>
                            <button
                              onClick={() => copyToClipboard(student.password, 'Password')}
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5 cursor-pointer"
                              title="Copy password"
                            >
                              📋
                            </button>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => setEditPasswordModal({
                          isOpen: true,
                          entityType: 'student',
                          id: student.id,
                          name: student.name,
                          identifier: student.studentId,
                          newPassword: student.password
                        })}
                        className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer"
                        title="Edit Password"
                      >
                        Edit Pass
                      </button>

                      <button
                        onClick={() => setDeleteModal({ isOpen: true, type: 'student', item: student })}
                        className="p-1.5 rounded-xl hover:bg-rose-500/20 text-rose-500 transition-colors cursor-pointer"
                        title="Remove Student"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 4: STAFF LIST (MATCHES SCREENSHOT CARD ARCHITECTURE)           */}
          {/* ================================================================= */}
          {activeTab === 'staff' && (
            <div className="space-y-3 w-full">
              {filteredStaff.map((staff, idx) => (
                <div
                  key={staff.id}
                  style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                  className="w-full p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 hover:border-amber-400/70 hover:shadow-md shadow-sm transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 animate-card-cascade group"
                >
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${staff.gradient} flex items-center justify-center shadow-lg shrink-0 border border-white/20 dark:border-white/10 ring-2 ring-black/10`}>
                      <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>

                    <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                          {staff.designation}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                          • {staff.department} • <span className="font-mono">{staff.staffId}</span>
                        </span>
                      </div>

                      <div className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                        {staff.name}
                      </div>

                      {/* Delegated Roles Badges with inline Remove [X] */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {staff.roles.length === 0 ? (
                          <span className="text-xs text-slate-400 italic">No delegated roles assigned</span>
                        ) : (
                          staff.roles.map(role => (
                            <span
                              key={role.id}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              <span>{role.title}: <strong className="text-slate-900 dark:text-white">{role.target}</strong></span>
                              <button
                                onClick={() => handleRemoveRole(staff.id, role.id, role.title, role.target)}
                                className="ml-0.5 text-rose-500 hover:text-rose-700 cursor-pointer p-0.5"
                                title="Remove Role"
                              >
                                ✕
                              </button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => setAssignRoleModal({
                        isOpen: true,
                        staff,
                        roleTitle: 'Venue Coordinator',
                        roleTarget: ''
                      })}
                      className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      + Assign Role
                    </button>

                    <button
                      onClick={() => setDeleteModal({ isOpen: true, type: 'staff', item: staff })}
                      className="p-1.5 rounded-xl hover:bg-rose-500/20 text-rose-500 transition-colors cursor-pointer"
                      title="Remove Staff"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
        )}
      </main>

      {/* ===================================================================== */}
      {/* MODALS SECTION (APPLE IOS SPRING POPUPS)                              */}
      {/* ===================================================================== */}

      {/* 1. ADD CLUB MODAL */}
      {isAddClubOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Register New Club</h3>
            <form onSubmit={handleAddClubSubmit} className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Club Name</label>
                <input
                  type="text"
                  required
                  value={newClubForm.name}
                  onChange={(e) => setNewClubForm({ ...newClubForm, name: e.target.value })}
                  placeholder="e.g. ACM Chapter"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={newClubForm.category}
                    onChange={(e) => setNewClubForm({ ...newClubForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    <option value="Technology">Technology</option>
                    <option value="Bootcamp">Bootcamp</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Conference">Conference</option>
                    <option value="Design">Design</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Club ID</label>
                  <input
                    type="text"
                    required
                    value={newClubForm.clubId}
                    onChange={(e) => setNewClubForm({ ...newClubForm, clubId: e.target.value })}
                    placeholder="CLUB_ACM_01"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono uppercase"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Login Password</label>
                  <input
                    type="text"
                    value={newClubForm.password}
                    onChange={(e) => setNewClubForm({ ...newClubForm, password: e.target.value })}
                    placeholder="pass@hive2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Faculty Advisor</label>
                  <input
                    type="text"
                    value={newClubForm.facultyAdvisor}
                    onChange={(e) => setNewClubForm({ ...newClubForm, facultyAdvisor: e.target.value })}
                    placeholder="Dr. S. Nair"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddClubOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Save Club
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. EDIT PASSWORD MODAL */}
      {editPasswordModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Edit Password</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              For <span className="font-bold text-slate-800 dark:text-slate-200">{editPasswordModal.name}</span> ({editPasswordModal.identifier})
            </p>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">New Password</label>
                <input
                  type="text"
                  value={editPasswordModal.newPassword}
                  onChange={(e) => setEditPasswordModal({ ...editPasswordModal, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditPasswordModal({ isOpen: false, entityType: 'club', id: null, name: '', identifier: '', newPassword: '' })}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdatePassword}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Save Password
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MESSAGE CLUB MODAL */}
      {messageClubModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Message Club Leads</h3>
            <p className="text-xs text-slate-500">
              Sending to: <span className="font-bold text-slate-800 dark:text-slate-200">{messageClubModal.club?.name}</span>
            </p>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Subject</label>
                <input
                  type="text"
                  value={messageClubModal.subject}
                  onChange={(e) => setMessageClubModal({ ...messageClubModal, subject: e.target.value })}
                  placeholder="Official Notice"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Message Content</label>
                <textarea
                  rows={4}
                  value={messageClubModal.message}
                  onChange={(e) => setMessageClubModal({ ...messageClubModal, message: e.target.value })}
                  placeholder="Type message here..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMessageClubModal({ isOpen: false, club: null, subject: '', priority: 'Routine Notification', message: '' })}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendMessageClub}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Send Notice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. CANCEL EVENT MODAL */}
      {cancelEventModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-rose-600 dark:text-rose-400">Cancel Conducted Event</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Cancel <span className="font-bold text-slate-900 dark:text-white">"{cancelEventModal.eventTitle}"</span>?
            </p>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Cancellation Reason</label>
                <input
                  type="text"
                  value={cancelEventModal.reason}
                  onChange={(e) => setCancelEventModal({ ...cancelEventModal, reason: e.target.value })}
                  placeholder="Venue conflict / Policy directive"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelEventModal({ isOpen: false, clubId: null, eventId: null, eventTitle: '', reason: '' })}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancelEvent}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black cursor-pointer shadow-sm"
                >
                  Confirm Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. ADD VENUE MODAL */}
      {isAddVenueOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Add New Venue</h3>
            <form onSubmit={handleAddVenueSubmit} className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Venue Name</label>
                <input
                  type="text"
                  required
                  value={newVenueForm.name}
                  onChange={(e) => setNewVenueForm({ ...newVenueForm, name: e.target.value })}
                  placeholder="e.g. Science Block Seminar Hall C"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={newVenueForm.category}
                    onChange={(e) => setNewVenueForm({ ...newVenueForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    <option value="Auditorium">Auditorium</option>
                    <option value="Seminar Hall">Seminar Hall</option>
                    <option value="Computer Lab">Computer Lab</option>
                    <option value="Workshop / Arena">Workshop / Arena</option>
                    <option value="Outdoor">Outdoor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Capacity</label>
                  <input
                    type="number"
                    value={newVenueForm.capacity}
                    onChange={(e) => setNewVenueForm({ ...newVenueForm, capacity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Building Block</label>
                  <input
                    type="text"
                    required
                    value={newVenueForm.building}
                    onChange={(e) => setNewVenueForm({ ...newVenueForm, building: e.target.value })}
                    placeholder="Sir MV Science Block"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Floor</label>
                  <input
                    type="text"
                    value={newVenueForm.floor}
                    onChange={(e) => setNewVenueForm({ ...newVenueForm, floor: e.target.value })}
                    placeholder="2nd Floor"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddVenueOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Save Venue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. EDIT VENUE MODAL */}
      {editVenueModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Edit Venue Details</h3>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Venue Name</label>
                <input
                  type="text"
                  value={editVenueModal.name}
                  onChange={(e) => setEditVenueModal({ ...editVenueModal, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Building</label>
                  <input
                    type="text"
                    value={editVenueModal.building}
                    onChange={(e) => setEditVenueModal({ ...editVenueModal, building: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Capacity</label>
                  <input
                    type="number"
                    value={editVenueModal.capacity}
                    onChange={(e) => setEditVenueModal({ ...editVenueModal, capacity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditVenueModal({ isOpen: false, venue: null, name: '', category: '', building: '', floor: '', capacity: 0, facilities: '' })}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditVenue}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. BLOCK VENUE MODAL */}
      {blockVenueModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-amber-500">Block Venue Temporarily</h3>
            <p className="text-xs text-slate-500">
              For <span className="font-bold text-slate-900 dark:text-white">{blockVenueModal.venue?.name}</span>
            </p>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Reason for Block</label>
                <input
                  type="text"
                  value={blockVenueModal.reason}
                  onChange={(e) => setBlockVenueModal({ ...blockVenueModal, reason: e.target.value })}
                  placeholder="Exam setup / AC overhaul"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Duration Window</label>
                <input
                  type="text"
                  value={blockVenueModal.duration}
                  onChange={(e) => setBlockVenueModal({ ...blockVenueModal, duration: e.target.value })}
                  placeholder="Sept 10 - Sept 15, 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBlockVenueModal({ isOpen: false, venue: null, reason: '', duration: '' })}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBlockVenue}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Confirm Block
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. ADD STUDENT MODAL */}
      {isAddStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Enroll New Student</h3>
            <form onSubmit={handleAddStudentSubmit} className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={newStudentForm.name}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
                  placeholder="Siddharth Menon"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Roll / Student ID</label>
                  <input
                    type="text"
                    required
                    value={newStudentForm.studentId}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, studentId: e.target.value })}
                    placeholder="TCR24CS099"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Initial Password</label>
                  <input
                    type="text"
                    value={newStudentForm.password}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, password: e.target.value })}
                    placeholder="pass#2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddStudentOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Enroll Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 9. ADD STAFF MODAL */}
      {isAddStaffOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Add Faculty / Staff</h3>
            <form onSubmit={handleAddStaffSubmit} className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newStaffForm.name}
                  onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                  placeholder="Dr. Ramesh Chander"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Staff ID</label>
                  <input
                    type="text"
                    required
                    value={newStaffForm.staffId}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, staffId: e.target.value })}
                    placeholder="FAC-CS-402"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1">Designation</label>
                  <input
                    type="text"
                    value={newStaffForm.designation}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, designation: e.target.value })}
                    placeholder="Associate Professor"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddStaffOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Save Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. ASSIGN ROLE MODAL */}
      {assignRoleModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-slate-900 dark:text-white">Assign Supervisory Role</h3>
            <p className="text-xs text-slate-500">
              For <span className="font-bold text-slate-800 dark:text-slate-200">{assignRoleModal.staff?.name}</span>
            </p>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Role Title</label>
                <select
                  value={assignRoleModal.roleTitle}
                  onChange={(e) => setAssignRoleModal({ ...assignRoleModal, roleTitle: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                >
                  <option value="Venue Coordinator">Venue Coordinator</option>
                  <option value="Club Advisor">Club Advisor</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Target Venue / Club</label>
                <input
                  type="text"
                  value={assignRoleModal.roleTarget}
                  onChange={(e) => setAssignRoleModal({ ...assignRoleModal, roleTarget: e.target.value })}
                  placeholder={assignRoleModal.roleTitle === 'Venue Coordinator' ? 'e.g. Main Auditorium' : 'e.g. IEEE Branch'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignRoleModal({ isOpen: false, staff: null, roleTitle: 'Venue Coordinator', roleTarget: '' })}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAssignRoleSubmit}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Assign Role
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 11. CONFIRM REMOVE / DELETE MODAL */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <h3 className="text-base font-black text-rose-600 dark:text-rose-400">Confirm Deletion</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Are you sure you want to permanently delete <span className="font-bold text-slate-900 dark:text-white">{deleteModal.item?.name}</span>?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, type: 'club', item: null })}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black cursor-pointer shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 12. CHANGE ADMIN PASSWORD MODAL */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-ios-backdrop">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-2xl animate-ios-pop">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white leading-tight">Change Password</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Update super-admin access key</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowChangePassword(false);
                  setPasswordStatus({ type: '', message: '' });
                }}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {passwordStatus.message && (
              <div className={`p-2.5 rounded-xl text-xs font-bold ${
                passwordStatus.type === 'success'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30'
              }`}>
                {passwordStatus.message}
              </div>
            )}

            <form onSubmit={handleAdminPasswordSubmit} className="space-y-3.5 mt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    required
                    value={passwordForm.oldPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 pr-12 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    {showCurrentPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    required
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 pr-12 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    {showNewPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPw ? 'text' : 'password'}
                    required
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 pr-12 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw(!showConfirmPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    {showConfirmPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 pt-1">
                Must be at least 6 characters
              </div>

              <button
                type="submit"
                className="liquid-tap w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-3 rounded-xl transition-all mt-2 cursor-pointer shadow-md"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS MODAL (FLUID MORPH FROM NOTIFICATION BELL) */}
      <MorphModal
        isOpen={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        triggerRect={notificationTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-5 border border-white/60 dark:border-white/20 bg-white/90 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                Notifications
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {unreadNotifsCount > 0 ? `${unreadNotifsCount} unread notification${unreadNotifsCount > 1 ? 's' : ''}` : 'All caught up!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadNotifsCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsAsRead}
                className="text-[11px] font-bold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 px-2 py-1 rounded-lg hover:bg-amber-400/10 transition-colors cursor-pointer"
              >
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowNotificationsModal(false)}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-2 max-h-[60vh] overflow-y-auto overscroll-contain custom-scrollbar pr-1">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <svg className="w-10 h-10 mx-auto mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-xs font-semibold">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => toggleNotificationRead(notif.id)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 relative ${
                  notif.unread
                    ? 'bg-amber-500/5 dark:bg-amber-400/5 border-amber-400/30 hover:border-amber-400/50'
                    : 'bg-white/50 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10'
                }`}
              >
                {renderNotificationIcon(notif.type)}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                      {notif.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {notif.message}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                      {notif.category}
                    </span>
                    {notif.unread && (
                      <span className="text-[9px] font-bold text-amber-500 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                        Unread
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </MorphModal>

    </div>
  );
}
