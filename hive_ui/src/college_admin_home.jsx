import { useState, useEffect, useMemo, useRef } from 'react';
import MorphModal from './MorphModal';
import LiquidSelect from './LiquidSelect';
import { getInitialDarkMode, persistDarkMode } from './utils/theme';
import adminApi from './api/admin';
import CollegeAdminOperations from './CollegeAdminOperations';

const appLogo = '/hive_logo.png';
const defaultAdminPic = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';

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
    dp: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=200',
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
        status: 'Upcoming',
        about: 'Annual 24-hour campus hackathon solving problems in climate tech, decentralized systems, and smart campus IoT infrastructure with cash prizes and mentor evaluations.'
      },
      {
        id: 'ev-2',
        title: 'AI & Neural Networks Masterclass',
        date: 'Oct 02, 2026',
        timeSlot: '02:00 PM - 05:00 PM',
        venue: 'Seminar Hall A',
        registrations: 95,
        status: 'Upcoming',
        about: 'Intensive deep learning hands-on workshop covering PyTorch, transformers, and local open-weights LLM fine-tuning techniques.'
      },
      {
        id: 'ev-101',
        title: 'Quantum Computing Introduction',
        date: 'Aug 04, 2026',
        timeSlot: '10:00 AM - 01:00 PM',
        venue: 'CS High Performance Lab 1',
        registrations: 110,
        status: 'Conducted',
        about: 'Foundational symposium on qubits, superposition algorithms, and Qiskit cloud quantum circuit simulations.'
      }
    ]
  },
  {
    id: 'club-foss',
    name: 'FOSS Cell',
    dp: 'https://images.unsplash.com/photo-1618401471353-b98aedd04e11?auto=format&fit=crop&q=80&w=200',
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
        status: 'Upcoming',
        about: 'Hands-on kernel compilation, system call tracing with eBPF, and git workflow training for submitting upstream Linux kernel patches.'
      },
      {
        id: 'ev-102',
        title: 'Open Source Day & Git 101',
        date: 'July 25, 2026',
        timeSlot: '09:30 AM - 04:30 PM',
        venue: 'Seminar Hall B',
        registrations: 125,
        status: 'Conducted',
        about: 'Campus-wide installation festival and Git rebasing masterclass preparing students for Google Summer of Code.'
      }
    ]
  },
  {
    id: 'club-robotics',
    name: 'Robotics Club',
    dp: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=200',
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
        status: 'Upcoming',
        about: 'Design and construction of 15kg combat robots, pneumatic flippers, ESC motor controller tuning, and safety interlocks.'
      },
      {
        id: 'ev-103',
        title: 'Autonomous Drone Flight Trials',
        date: 'Aug 10, 2026',
        timeSlot: '02:00 PM - 06:00 PM',
        venue: 'College Football Ground',
        registrations: 70,
        status: 'Conducted',
        about: 'Outdoor autonomous waypoint navigation tests using Pixhawk flight controllers and ROS 2 ArduPilot telemetry.'
      }
    ]
  },
  {
    id: 'club-design',
    name: 'Design Hive',
    dp: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?auto=format&fit=crop&q=80&w=200',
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
        status: 'Upcoming',
        about: 'Fast-paced interface design sprint crafting accessible mobile experiences for campus student utilities.'
      },
      {
        id: 'ev-104',
        title: '3D Blender Prototyping Workshop',
        date: 'July 14, 2026',
        timeSlot: '10:00 AM - 01:00 PM',
        venue: 'CAD/CAM Computer Centre',
        registrations: 82,
        status: 'Conducted',
        about: 'Geometry node procedural modeling and realistic product rendering techniques for industrial design.'
      }
    ]
  },
  {
    id: 'club-acm',
    name: 'ACM Student Chapter',
    dp: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=200',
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
        id: 'ev-105',
        title: 'Algorithmic Duel Q3',
        date: 'Oct 08, 2026',
        timeSlot: '04:00 PM - 07:00 PM',
        venue: 'CS Lab 3',
        registrations: 130,
        status: 'Upcoming',
        about: 'Competitive programming speed contest focused on graph theory algorithms, dynamic programming, and Fenwick trees.'
      },
      {
        id: 'ev-6',
        title: 'Web3 & AI Summit',
        date: 'Aug 15 - 16, 2026',
        timeSlot: '09:00 AM - 05:00 PM',
        venue: 'Main Auditorium & CS Lab 3',
        registrations: 204,
        status: 'Conducted',
        about: 'Two-day symposium bringing industry thought leaders on zero-knowledge proofs, edge AI inference, and decentralized identity.'
      }
    ]
  },
  {
    id: 'club-cultural',
    name: 'Cultural Committee',
    dp: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=200',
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
        id: 'ev-106',
        title: 'Acoustic Unplugged Evening',
        date: 'Oct 14, 2026',
        timeSlot: '05:30 PM - 09:00 PM',
        venue: 'Open Air Amphitheatre',
        registrations: 310,
        status: 'Upcoming',
        about: 'Under-the-stars musical acoustic session celebrating classical and contemporary fusion ensembles.'
      },
      {
        id: 'ev-7',
        title: 'IoT & Embedded Robotics Expo',
        date: 'July 10 - 11, 2026',
        timeSlot: '10:00 AM - 04:00 PM',
        venue: 'Mechanical Seminar Hall & CS Lab 1',
        registrations: 152,
        status: 'Conducted',
        about: 'Interactive hardware exposition showcasing student IoT automation projects, smart sensors, and art installations.'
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
  const [activeTab, setActiveTab] = useState('overview');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  // Dark Mode
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    persistDarkMode(isDarkMode);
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

  // Dedicated Club View & Popups State
  const [selectedClubId, setSelectedClubId] = useState(null);

  // Club Details / Edit Modal State
  const [showClubDetailsModal, setShowClubDetailsModal] = useState(false);
  const [clubDetailsTriggerRect, setClubDetailsTriggerRect] = useState(null);
  const [isEditingClubDetails, setIsEditingClubDetails] = useState(false);
  const [showClubPassword, setShowClubPassword] = useState(false);
  const [editClubForm, setEditClubForm] = useState({
    name: '',
    dp: '',
    clubId: '',
    password: '',
    description: '',
    facultyAdvisor: ''
  });

  // Event Details Modal State
  const [showEventDetailsModal, setShowEventDetailsModal] = useState(false);
  const [selectedEventDetails, setSelectedEventDetails] = useState(null);
  const [eventDetailsTriggerRect, setEventDetailsTriggerRect] = useState(null);

  // Cancel Event Trigger Rect for MorphModal
  const [cancelTriggerRect, setCancelTriggerRect] = useState(null);

  // Primary Action Button Trigger Rect for MorphModal
  const [primaryActionTriggerRect, setPrimaryActionTriggerRect] = useState(null);

  // Generic Action Trigger Rect for MorphModal (Edit, Delete, Assign Role, Block, Password)
  const [actionTriggerRect, setActionTriggerRect] = useState(null);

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
    durationNumber: 4,
    durationUnit: 'days'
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
  // College Admin sections extend the shared sidebar and split mobile navigation pattern.
  const navItems = [
    { id: 'overview', label: 'Overview', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12h8V4H3v8zm10 8h8V10h-8v10zM3 20h8v-6H3v6zm10-12h8V4h-8v4z" /></svg> },
    { id: 'clubs', label: 'Club Manage', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V6l7-3 7 3v15M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" /></svg> },
    { id: 'venues', label: 'Venue Manage', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-5.1 7-12a7 7 0 10-14 0c0 6.9 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg> },
    { id: 'students', label: 'Student Manage', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3 2 8l10 5 10-5-10-5zm-7 8v5c4.7 3.4 9.3 3.4 14 0v-5M22 8v7" /></svg> },
    { id: 'staff', label: 'Staff Manage', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm12 10v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></svg> },
    { id: 'roles', label: 'Role Assignment', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm8-3v6m-3-3h6" /></svg> },
    { id: 'years', label: 'Academic Years', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2" /><path strokeLinecap="round" d="M16 3v4M8 3v4M3 10h18m-13 4h3m-3 4h6" /></svg> },
    { id: 'settings', label: 'Settings', icon: <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1-1.7 2.9-.2-.1a1.7 1.7 0 00-1.8.3 1.7 1.7 0 00-.7 1.5v.2h-3.4v-.2a1.7 1.7 0 00-1.1-1.6 1.7 1.7 0 00-1.8.3l-.2.1-1.7-2.9.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.4-1H6v-3.4h.2a1.7 1.7 0 001.6-1.1 1.7 1.7 0 00-.3-1.8l-.1-.2 2.9-1.7.1.1a1.7 1.7 0 001.9.3 1.7 1.7 0 001-1.4V4h3.4v.2a1.7 1.7 0 001.1 1.6 1.7 1.7 0 001.8-.3l.2-.1 1.7 2.9-.1.1a1.7 1.7 0 00-.3 1.9 1.7 1.7 0 001.4 1h.2v3.4h-.2a1.7 1.7 0 00-1.6 1.1z" /></svg> },
  ];
  const desktopActiveIndex = navItems.findIndex(i => i.id === activeTab);

  // Mobile Downbar split & dynamic refs for pixel-perfect alignment
  const mobileDownbarRef = useRef(null);
  const mobileNavBtnRefs = useRef([]);
  const mobileNavLeft = navItems.slice(0, 2);
  const mobileNavRight = navItems.slice(2, 4);
  const mobileActiveIndex = navItems.findIndex(i => i.id === activeTab);

  const [mobileIndicatorLeft, setMobileIndicatorLeft] = useState(7);
  const [mobileIndicatorTop, setMobileIndicatorTop] = useState(6);
  const [mobileIndicatorWidth, setMobileIndicatorWidth] = useState(44);
  const [mobileIndicatorHeight, setMobileIndicatorHeight] = useState(44);

  useEffect(() => {
    const updatePosition = () => {
      const idx = navItems.findIndex(i => i.id === activeTab);
      if (idx !== -1 && mobileNavBtnRefs.current[idx] && mobileDownbarRef.current) {
        const btnRect = mobileNavBtnRefs.current[idx].getBoundingClientRect();
        const barRect = mobileDownbarRef.current.getBoundingClientRect();
        setMobileIndicatorLeft(btnRect.left - barRect.left);
        setMobileIndicatorTop(btnRect.top - barRect.top);
        setMobileIndicatorWidth(btnRect.width);
        setMobileIndicatorHeight(btnRect.height);
      }
    };
    updatePosition();
    const rafId = requestAnimationFrame(updatePosition);
    const timer = setTimeout(updatePosition, 50);
    window.addEventListener('resize', updatePosition);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
      window.removeEventListener('resize', updatePosition);
    };
  }, [activeTab, mobileMoreOpen]);

  // Primary action button handler
  const handlePrimaryActionClick = (e) => {
    if (e && e.currentTarget) {
      setPrimaryActionTriggerRect(e.currentTarget.getBoundingClientRect());
    }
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
    if (activeTab === 'admin') return 'Admin Operations';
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

  const handleConfirmCancelEvent = async () => {
    const { clubId, eventId, eventTitle, reason } = cancelEventModal;
    if (!reason.trim()) return showToast('A cancellation reason is required.');
    try {
      await adminApi.cancel(eventId, reason.trim());
    } catch (error) {
      showToast(error.message || 'Could not cancel this event request.');
      return;
    }
    setClubs(clubs.map(c => {
      if (c.id === clubId) {
        return { ...c, scheduledEvents: c.scheduledEvents.filter(ev => ev.id !== eventId) };
      }
      return c;
    }));
    showToast(`Event "${eventTitle}" cancelled: ${reason || 'Administrative Order'}`);
    setCancelEventModal({ isOpen: false, clubId: null, eventId: null, eventTitle: '', reason: '' });
    setShowEventDetailsModal(false);
  };

  const selectedClub = useMemo(() => {
    return clubs.find(c => c.id === selectedClubId) || null;
  }, [clubs, selectedClubId]);

  const clubUpcomingEvents = useMemo(() => {
    if (!selectedClub) return [];
    return selectedClub.scheduledEvents.filter(ev => {
      const isUpcoming = ev.status !== 'Conducted';
      if (!searchQuery) return isUpcoming;
      return isUpcoming && (
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ev.venue && ev.venue.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (ev.about && ev.about.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    });
  }, [selectedClub, searchQuery]);

  const clubConductedEvents = useMemo(() => {
    if (!selectedClub) return [];
    return selectedClub.scheduledEvents.filter(ev => {
      const isConducted = ev.status === 'Conducted';
      if (!searchQuery) return isConducted;
      return isConducted && (
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ev.venue && ev.venue.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (ev.about && ev.about.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    });
  }, [selectedClub, searchQuery]);

  const handleOpenClubDetails = (e) => {
    if (!selectedClub) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setClubDetailsTriggerRect({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: '28px'
    });
    setEditClubForm({
      name: selectedClub.name,
      dp: selectedClub.dp || '',
      clubId: selectedClub.clubId,
      password: selectedClub.password,
      description: selectedClub.description || '',
      facultyAdvisor: selectedClub.facultyAdvisor || ''
    });
    setIsEditingClubDetails(false);
    setShowClubPassword(false);
    setShowClubDetailsModal(true);
  };

  const handleSaveClubDetails = (e) => {
    e.preventDefault();
    if (!selectedClub) return;
    setClubs(clubs.map(c => {
      if (c.id === selectedClub.id) {
        return {
          ...c,
          name: editClubForm.name.trim(),
          dp: editClubForm.dp.trim() || c.dp,
          clubId: editClubForm.clubId.trim().toUpperCase(),
          password: editClubForm.password.trim(),
          description: editClubForm.description.trim(),
          facultyAdvisor: editClubForm.facultyAdvisor.trim()
        };
      }
      return c;
    }));
    setIsEditingClubDetails(false);
    showToast(`Updated details for "${editClubForm.name}"!`);
  };

  const handleOpenEventDetails = (event, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setEventDetailsTriggerRect({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: '24px'
    });
    setSelectedEventDetails(event);
    setShowEventDetailsModal(true);
  };

  const handleInitiateCancelEvent = (event, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCancelTriggerRect({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: '16px'
    });
    setCancelEventModal({
      isOpen: true,
      clubId: selectedClubId,
      eventId: event.id,
      eventTitle: event.title,
      reason: 'Administrative Directive / Venue Scheduling Conflict'
    });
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

  const handleToggleBlockVenue = (venue, e) => {
    if (e && e.currentTarget) {
      setActionTriggerRect(e.currentTarget.getBoundingClientRect());
    }
    if (venue.isBlocked) {
      setVenues(venues.map(v => v.id === venue.id ? { ...v, isBlocked: false, blockReason: '', blockDuration: '' } : v));
      showToast(`Venue "${venue.name}" unblocked & active for booking!`);
    } else {
      setBlockVenueModal({
        isOpen: true,
        venue,
        reason: 'Audio-Visual Maintenance & Seating Setup',
        durationNumber: 4,
        durationUnit: 'days'
      });
    }
  };

  const handleConfirmBlockVenue = () => {
    const { venue, reason, durationNumber, durationUnit } = blockVenueModal;
    const num = Number(durationNumber) || 1;
    const unitLabel = num === 1
      ? (durationUnit === 'days' ? 'day' : durationUnit === 'weeks' ? 'week' : 'month')
      : (durationUnit === 'days' ? 'days' : durationUnit === 'weeks' ? 'weeks' : 'months');
    const formattedDuration = `${num} ${unitLabel}`;
    setVenues(venues.map(v => v.id === venue.id ? { ...v, isBlocked: true, blockReason: reason, blockDuration: formattedDuration } : v));
    showToast(`Venue "${venue.name}" temporarily blocked for ${formattedDuration}.`);
    setBlockVenueModal({ isOpen: false, venue: null, reason: '', durationNumber: 4, durationUnit: 'days' });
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
    const target = roleTitle === 'Principal' ? (roleTarget.trim() || 'College Administration') : roleTarget.trim();
    if (!target && roleTitle !== 'Principal') return;
    const newRole = { id: `r-${Date.now()}`, title: roleTitle, target };
    setStaffList(staffList.map(s => s.id === staff.id ? { ...s, roles: [...s.roles, newRole] } : s));
    showToast(`Assigned "${roleTitle}${roleTitle === 'Principal' ? '' : `: ${target}`}" to ${staff.name}`);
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
          transition: left 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), width 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), top 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), height 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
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
        <div className="pointer-events-auto liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 h-11 px-3 md:px-2.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] flex items-center gap-2 md:gap-2.5 w-max transform-gpu">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 hover:text-amber-500 cursor-pointer shrink-0"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label="Toggle Sidebar Menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex items-center gap-2 pr-1 md:pr-2 shrink-0 cursor-pointer select-none"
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
                    setMobileMoreOpen(false);
                  }}
                  className={`liquid-tap h-10 px-2.5 rounded-full flex items-center transition-colors cursor-pointer ${
                    isCollapsed ? 'justify-center' : 'justify-start'
                  } ${isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
                    {!isCollapsed && <span className="text-xs font-black tracking-tight truncate">{item.label}</span>}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* DESKTOP BOTTOM-LEFT FIXED CONTROLS: 2 SEPARATE PILLS (PILL 1: THEME, PILL 2: PROFILE) */}
      <div className={`hidden md:flex fixed left-4 bottom-4 z-30 flex-col gap-2 transition-all duration-300 ${isCollapsed ? 'w-14' : 'w-60'}`}>
        {/* PILL 1: THEME TOGGLE */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] transform-gpu">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`liquid-tap h-9 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer w-full ${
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
      {/* MOBILE DOWNBAR (EXPANDED SIZE & PIXEL-PERFECT ALIGNMENT)              */}
      {/* ===================================================================== */}
      <div
        ref={mobileDownbarRef}
        className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 select-none"
      >
        {/* LEFT DOWNBAR GLASS PILL */}
        <div className="w-[114px] sm:w-[126px] h-14 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_10px_32px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_10px_32px_rgba(0,0,0,0.4)] shrink-0" />

        {/* CENTER MORE SECTIONS BUTTON */}
        <button
          onClick={() => setMobileMoreOpen((open) => !open)}
          aria-expanded={mobileMoreOpen}
          aria-label="More College Admin sections"
          className="relative z-30 w-14 h-14 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(245,158,11,0.5)] flex items-center justify-center shrink-0 cursor-pointer border border-amber-300/60 transition-all active:scale-95 group"
          title="More sections"
        >
          <svg className={`w-6 h-6 transition-transform duration-200 ${mobileMoreOpen ? 'rotate-45' : ''}`} fill="currentColor" viewBox="0 0 24 24">
            <circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>

        {/* RIGHT DOWNBAR GLASS PILL */}
        <div className="w-[114px] sm:w-[126px] h-14 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_10px_32px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_10px_32px_rgba(0,0,0,0.4)] shrink-0" />

        {/* SINGLE UNIFIED AMBER SLIDING INDICATOR */}
        {mobileActiveIndex !== -1 && (
          <div
            className="liquid-slide-horizontal absolute rounded-full bg-amber-400 border border-amber-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_16px_rgba(245,158,11,0.45)] pointer-events-none z-10"
            style={{
              left: `${mobileIndicatorLeft}px`,
              top: `${mobileIndicatorTop}px`,
              width: `${mobileIndicatorWidth}px`,
              height: `${mobileIndicatorHeight}px`,
              opacity: mobileActiveIndex === -1 ? 0 : 1
            }}
          />
        )}

        {/* INTERACTIVE BUTTONS LAYER */}
        <div className="absolute inset-0 z-20 flex items-center pointer-events-none">
          {/* Left 2 Buttons */}
          <div className="w-[114px] sm:w-[126px] h-14 flex items-center justify-around px-1.5 sm:px-2 pointer-events-auto">
            {mobileNavLeft.map((item, idx) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => (mobileNavBtnRefs.current[idx] = el)}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchQuery('');
                    setMobileMoreOpen(false);
                  }}
                  className={`liquid-tap relative z-20 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={item.label}
                >
                  <div className="w-6 h-6 shrink-0 flex items-center justify-center [&>svg]:w-5.5 [&>svg]:h-5.5 sm:[&>svg]:w-6 sm:[&>svg]:h-6">
                    {item.icon}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center Spacer for Action Button: matches gap-2.5 (10px) + button (56px) + gap-2.5 (10px) = 76px */}
          <div className="w-[76px] shrink-0 pointer-events-none" />

          {/* Right 2 Buttons */}
          <div className="w-[114px] sm:w-[126px] h-14 flex items-center justify-around px-1.5 sm:px-2 pointer-events-auto">
            {mobileNavRight.map((item, idx) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => (mobileNavBtnRefs.current[idx + 2] = el)}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchQuery('');
                    setMobileMoreOpen(false);
                  }}
                  className={`liquid-tap relative z-20 w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={item.label}
                >
                  <div className="w-6 h-6 shrink-0 flex items-center justify-center [&>svg]:w-5.5 [&>svg]:h-5.5 sm:[&>svg]:w-6 sm:[&>svg]:h-6">
                    {item.icon}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {mobileMoreOpen && <div className="md:hidden fixed bottom-24 left-1/2 z-50 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 rounded-3xl border border-white/60 bg-white/85 p-2 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#1e2024]/90">
        <div className="grid grid-cols-2 gap-1">{navItems.slice(4).map((item) => <button key={item.id} type="button" onClick={() => { setActiveTab(item.id); setSearchQuery(''); setMobileMoreOpen(false); }} className={`liquid-tap flex min-w-0 items-center gap-2 rounded-2xl px-3 py-3 text-left text-[11px] font-bold ${activeTab === item.id ? 'bg-amber-400 text-slate-950' : 'text-slate-700 hover:bg-amber-400/15 dark:text-slate-200'}`}><span className="shrink-0">{item.icon}</span><span className="truncate">{item.label}</span></button>)}</div>
      </div>}

      {/* ===================================================================== */}
      {/* MAIN CONTENT AREA (MATCHES CLUB ADMIN MARGINS, PADDING, HEADERS)      */}
      {/* ===================================================================== */}
      <main className={`relative z-10 transition-all duration-300 ${isCollapsed ? 'md:ml-20' : 'md:ml-64'} pt-20 md:pt-4 pb-28 md:pb-6 min-h-screen flex flex-col px-4 sm:px-6`}>
        {activeTab !== 'profile' ? (
          <CollegeAdminOperations activeTab={activeTab} />
        ) : activeTab === 'profile' ? (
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
                  setActiveTab('overview');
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

              {/* Option 1: Change Password */}
              <button
                type="button"
                onClick={(e) => {
                  if (e && e.currentTarget) {
                    setPrimaryActionTriggerRect(e.currentTarget.getBoundingClientRect());
                  }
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
              {activeTab === 'clubs' && selectedClub ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedClubId(null);
                      setSearchQuery('');
                    }}
                    className="p-1 -ml-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                    title="Back to All Clubs"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={handleOpenClubDetails}
                    className="flex items-center gap-2 hover:opacity-85 transition-opacity cursor-pointer text-left"
                    title="Click to view & edit club details"
                  >
                    <FadingTitle title={selectedClub.name} />
                    <span className="p-1 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 hover:bg-amber-400/30 transition-colors">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </span>
                  </button>
                </div>
              ) : (
                <FadingTitle
                  title={
                    activeTab === 'clubs'
                      ? 'Club Management'
                      : activeTab === 'venues'
                      ? 'Venue Management'
                      : activeTab === 'students'
                      ? 'Student Directory'
                      : activeTab === 'staff'
                      ? 'Staff Management'
                      : 'Admin Operations'
                  }
                  count={
                    activeTab === 'clubs'
                      ? filteredClubs.length
                      : activeTab === 'venues'
                      ? filteredVenues.length
                      : activeTab === 'students'
                      ? filteredStudents.length
                      : activeTab === 'staff'
                      ? filteredStaff.length
                      : 'Live API'
                  }
                />
              )}
            </div>

            {/* SEARCH BAR */}
            {activeTab !== 'admin' && <div className="relative w-full sm:w-64">
              <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder={
                  activeTab === 'clubs'
                    ? (selectedClub ? `Search events in ${selectedClub.name}...` : 'Search clubs by name, ID...')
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
            </div>}
          </div>

          {/* ================================================================= */}
          {/* TAB 1: CLUBS LIST (STREAMLINED TILES SHOWING ONLY CLUB NAME)       */}
          {/* ================================================================= */}
          {activeTab === 'clubs' && !selectedClubId && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
              {filteredClubs.map((club, idx) => (
                <div
                  key={club.id}
                  onClick={() => {
                    setSelectedClubId(club.id);
                    setSearchQuery('');
                  }}
                  style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                  className="liquid-tap w-full p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 hover:border-amber-400 hover:shadow-lg shadow-sm transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer animate-card-cascade group"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${club.gradient} flex items-center justify-center shadow-md shrink-0 border border-white/20 dark:border-white/10 overflow-hidden ring-2 ring-black/5`}>
                      {club.dp ? (
                        <img src={club.dp} alt={club.name} className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                        {club.name}
                      </h3>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-amber-500 group-hover:bg-amber-400/10 transition-all shrink-0">
                    <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 1: DEDICATED CLUB WINDOW (UPCOMING & CONDUCTED EVENTS)         */}
          {/* ================================================================= */}
          {activeTab === 'clubs' && selectedClub && (
            <div className="space-y-6 w-full animate-card-cascade">
              {/* SECTION 1: GOING TO CONDUCT (UPCOMING EVENTS) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                      Going to Conduct ({clubUpcomingEvents.length})
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">Scheduled Events</span>
                </div>

                {clubUpcomingEvents.length === 0 ? (
                  <div className="p-8 rounded-3xl bg-white/50 dark:bg-[#1e2024]/50 border border-slate-200 dark:border-white/10 text-center text-slate-400">
                    <p className="text-xs font-bold">No upcoming events scheduled for this club</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {clubUpcomingEvents.map(ev => (
                      <div
                        key={ev.id}
                        onClick={(e) => handleOpenEventDetails(ev, e)}
                        className="liquid-tap p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 hover:border-amber-400 hover:shadow-lg shadow-sm transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                              {ev.status || 'Upcoming'}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {ev.date}
                            </span>
                          </div>
                          <h4 className="font-black text-slate-900 dark:text-white text-base group-hover:text-amber-500 transition-colors line-clamp-1">
                            {ev.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {ev.about || 'Official campus event organized under institutional purview.'}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1 truncate max-w-[65%]">
                            <svg className="w-3.5 h-3.5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="truncate">{ev.venue}</span>
                          </span>
                          <span className="text-[11px] font-bold text-amber-500 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                            View Details &rarr;
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION 2: CONDUCTED EVENTS */}
              <div className="space-y-3 pt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                      Conducted Events ({clubConductedEvents.length})
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">Completed</span>
                </div>

                {clubConductedEvents.length === 0 ? (
                  <div className="p-8 rounded-3xl bg-white/50 dark:bg-[#1e2024]/50 border border-slate-200 dark:border-white/10 text-center text-slate-400">
                    <p className="text-xs font-bold">No past conducted events recorded</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {clubConductedEvents.map(ev => (
                      <div
                        key={ev.id}
                        onClick={(e) => handleOpenEventDetails(ev, e)}
                        className="liquid-tap p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 hover:border-emerald-500 hover:shadow-lg shadow-sm transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                              Conducted
                            </span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {ev.date}
                            </span>
                          </div>
                          <h4 className="font-black text-slate-900 dark:text-white text-base group-hover:text-emerald-500 transition-colors line-clamp-1">
                            {ev.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {ev.about || 'Conducted campus event with active student participation and staff advisory.'}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1 truncate max-w-[65%]">
                            <svg className="w-3.5 h-3.5 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="truncate">{ev.venue}</span>
                          </span>
                          <span className="text-[11px] font-bold text-emerald-500 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                            View Summary &rarr;
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
                          <span
                            title={`${venue.blockReason} (${venue.blockDuration})`}
                            className="inline-flex items-center gap-1.5 text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20"
                          >
                            <svg className="w-3 h-3 text-rose-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                            Temporarily Blocked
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
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5 w-full sm:w-auto justify-end">
                    <button
                      onClick={(e) => handleToggleBlockVenue(venue, e)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        venue.isBlocked
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30'
                      }`}
                    >
                      {venue.isBlocked ? 'Unblock' : 'Block Venue'}
                    </button>

                    <button
                      onClick={(e) => {
                        if (e && e.currentTarget) setActionTriggerRect(e.currentTarget.getBoundingClientRect());
                        setEditVenueModal({
                          isOpen: true,
                          venue,
                          name: venue.name,
                          category: venue.category,
                          building: venue.building,
                          floor: venue.floor,
                          capacity: venue.capacity,
                          facilities: venue.facilities.join(', ')
                        });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      onClick={(e) => {
                        if (e && e.currentTarget) setActionTriggerRect(e.currentTarget.getBoundingClientRect());
                        setDeleteModal({ isOpen: true, type: 'venue', item: venue });
                      }}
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
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5 w-full sm:w-auto justify-end">
                      <button
                        onClick={(e) => {
                          if (e && e.currentTarget) setActionTriggerRect(e.currentTarget.getBoundingClientRect());
                          setEditPasswordModal({
                            isOpen: true,
                            entityType: 'student',
                            id: student.id,
                            name: student.name,
                            identifier: student.studentId,
                            newPassword: student.password
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer"
                        title="Edit Password"
                      >
                        Edit Pass
                      </button>

                      <button
                        onClick={(e) => {
                          if (e && e.currentTarget) setActionTriggerRect(e.currentTarget.getBoundingClientRect());
                          setDeleteModal({ isOpen: true, type: 'student', item: student });
                        }}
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
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5 w-full sm:w-auto justify-end">
                    <button
                      onClick={(e) => {
                        if (e && e.currentTarget) setActionTriggerRect(e.currentTarget.getBoundingClientRect());
                        setAssignRoleModal({
                          isOpen: true,
                          staff,
                          roleTitle: 'Venue Coordinator',
                          roleTarget: venues[0]?.name || ''
                        });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      + Assign Role
                    </button>

                    <button
                      onClick={(e) => {
                        if (e && e.currentTarget) setActionTriggerRect(e.currentTarget.getBoundingClientRect());
                        setDeleteModal({ isOpen: true, type: 'staff', item: staff });
                      }}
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
      <MorphModal
        isOpen={isAddClubOpen}
        onClose={() => setIsAddClubOpen(false)}
        triggerRect={primaryActionTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Register New Club</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Campus Organization Directory</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAddClubOpen(false)}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleAddClubSubmit} className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Club Name</label>
            <input
              type="text"
              required
              value={newClubForm.name}
              onChange={(e) => setNewClubForm({ ...newClubForm, name: e.target.value })}
              placeholder="e.g. ACM Chapter"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Category</label>
              <LiquidSelect
                value={newClubForm.category}
                onChange={(val) => setNewClubForm({ ...newClubForm, category: val })}
                options={['Technology', 'Bootcamp', 'Workshop', 'Conference', 'Design']}
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Club ID</label>
              <input
                type="text"
                required
                value={newClubForm.clubId}
                onChange={(e) => setNewClubForm({ ...newClubForm, clubId: e.target.value })}
                placeholder="CLUB_ACM_01"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono uppercase text-slate-900 dark:text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Faculty Advisor</label>
              <LiquidSelect
                value={newClubForm.facultyAdvisor}
                onChange={(val) => setNewClubForm({ ...newClubForm, facultyAdvisor: val })}
                placeholder="-- Select Staff Member --"
                options={[
                  { value: '', label: '-- Select Staff Member --' },
                  ...staffList.map((staff) => ({
                    value: staff.name,
                    label: staff.name,
                    subLabel: staff.department ? staff.department.replace('Engineering', 'Eng.') : staff.designation
                  }))
                ]}
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Save Club
            </button>
          </div>
        </form>
      </MorphModal>

      {/* 2. EDIT PASSWORD MODAL */}
      <MorphModal
        isOpen={editPasswordModal.isOpen}
        onClose={() => setEditPasswordModal({ isOpen: false, entityType: 'club', id: null, name: '', identifier: '', newPassword: '' })}
        triggerRect={actionTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Edit Password</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                For {editPasswordModal.name} ({editPasswordModal.identifier})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditPasswordModal({ isOpen: false, entityType: 'club', id: null, name: '', identifier: '', newPassword: '' })}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">New Password</label>
            <input
              type="text"
              value={editPasswordModal.newPassword}
              onChange={(e) => setEditPasswordModal({ ...editPasswordModal, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono text-slate-900 dark:text-white"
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Save Password
            </button>
          </div>
        </div>
      </MorphModal>

      {/* 3. MESSAGE CLUB MODAL */}
      <MorphModal
        isOpen={messageClubModal.isOpen}
        onClose={() => setMessageClubModal({ isOpen: false, club: null, subject: '', priority: 'Routine Notification', message: '' })}
        triggerRect={actionTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Message Club Leads</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sending to: {messageClubModal.club?.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMessageClubModal({ isOpen: false, club: null, subject: '', priority: 'Routine Notification', message: '' })}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Subject</label>
            <input
              type="text"
              value={messageClubModal.subject}
              onChange={(e) => setMessageClubModal({ ...messageClubModal, subject: e.target.value })}
              placeholder="Official Notice"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Message Content</label>
            <textarea
              rows={4}
              value={messageClubModal.message}
              onChange={(e) => setMessageClubModal({ ...messageClubModal, message: e.target.value })}
              placeholder="Type message here..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Send Notice
            </button>
          </div>
        </div>
      </MorphModal>

      {/* 4. CANCEL EVENT CONFIRMATION MODAL (FLUID MORPH FROM CANCEL BUTTON) */}
      <MorphModal
        isOpen={cancelEventModal.isOpen}
        onClose={() => setCancelEventModal({ isOpen: false, clubId: null, eventId: null, eventTitle: '', reason: '' })}
        triggerRect={cancelTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center gap-3 pb-2 border-b border-slate-200 dark:border-white/10">
          <div className="w-10 h-10 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-black text-rose-600 dark:text-rose-400 leading-tight">
              Confirm Event Cancellation
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Irreversible administrative order
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">
          Are you sure you want to cancel <strong className="text-slate-900 dark:text-white">"{cancelEventModal.eventTitle}"</strong>? The request and approval history remain. Any final permission document is retained and marked void.
        </p>

        <div className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Cancellation Reason</label>
            <input
              type="text"
              value={cancelEventModal.reason}
              onChange={(e) => setCancelEventModal({ ...cancelEventModal, reason: e.target.value })}
              placeholder="e.g. Campus maintenance / Venue rescheduling"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-rose-400 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCancelEventModal({ isOpen: false, clubId: null, eventId: null, eventTitle: '', reason: '' })}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Keep Event
            </button>
            <button
              type="button"
              onClick={handleConfirmCancelEvent}
              className="liquid-tap px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black cursor-pointer shadow-md"
            >
              Yes, Cancel Event
            </button>
          </div>
        </div>
      </MorphModal>

      {/* CLUB DETAILS & EDIT MODAL (FLUID MORPH FROM CLUB TITLE PILL) */}
      <MorphModal
        isOpen={showClubDetailsModal}
        onClose={() => {
          setShowClubDetailsModal(false);
          setIsEditingClubDetails(false);
        }}
        triggerRect={clubDetailsTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                {isEditingClubDetails ? 'Edit Club Details' : 'Club Overview'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {isEditingClubDetails ? 'Update credentials and operational metadata' : 'Institutional Club Profile & Access Key'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowClubDetailsModal(false);
              setIsEditingClubDetails(false);
            }}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {!isEditingClubDetails ? (
          <div className="space-y-4">
            {/* DP & Identity Hero */}
            <div className="flex items-center gap-4 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
              <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-md ring-2 ring-amber-400/50 shrink-0 bg-amber-400/10 flex items-center justify-center">
                {editClubForm.dp ? (
                  <img src={editClubForm.dp} alt={editClubForm.name} className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                  {selectedClub?.category || 'Society'}
                </span>
                <h4 className="text-base font-black text-slate-900 dark:text-white truncate mt-1">
                  {editClubForm.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Advisor: {editClubForm.facultyAdvisor || 'Faculty Dean'}
                </p>
              </div>
            </div>

            {/* Credentials Card */}
            <div className="p-4 rounded-2xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 font-bold">Username / Club ID</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-lg">
                  {editClubForm.clubId}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400 font-bold">Password</span>
                <div className="flex items-center gap-1.5 font-mono text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/10 px-2.5 py-1 rounded-lg">
                  <span>{showClubPassword ? editClubForm.password : '••••••••••••'}</span>
                  <button
                    type="button"
                    onClick={() => setShowClubPassword(!showClubPassword)}
                    className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer ml-1"
                    title={showClubPassword ? "Hide password" : "Show password"}
                  >
                    {showClubPassword ? (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(editClubForm.password, 'Club Password')}
                    className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    title="Copy password"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Description */}
            {editClubForm.description && (
              <div className="p-3 rounded-2xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/5">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">About Society</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {editClubForm.description}
                </p>
              </div>
            )}

            {/* Edit Button */}
            <button
              type="button"
              onClick={() => setIsEditingClubDetails(true)}
              className="liquid-tap w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-2.5 rounded-xl transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2 text-xs"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Club Details
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveClubDetails} className="space-y-3 text-xs font-bold">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Club Name</label>
              <input
                type="text"
                required
                value={editClubForm.name}
                onChange={(e) => setEditClubForm({ ...editClubForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Display Picture / Logo URL</label>
              <input
                type="text"
                value={editClubForm.dp}
                onChange={(e) => setEditClubForm({ ...editClubForm, dp: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Username / Club ID</label>
                <input
                  type="text"
                  required
                  value={editClubForm.clubId}
                  onChange={(e) => setEditClubForm({ ...editClubForm, clubId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono text-slate-900 dark:text-white uppercase"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1">Password</label>
                <input
                  type="text"
                  required
                  value={editClubForm.password}
                  onChange={(e) => setEditClubForm({ ...editClubForm, password: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Faculty Advisor</label>
              <LiquidSelect
                value={editClubForm.facultyAdvisor}
                onChange={(val) => setEditClubForm({ ...editClubForm, facultyAdvisor: val })}
                placeholder="-- Select Faculty Advisor from Staff --"
                options={[
                  { value: '', label: '-- Select Faculty Advisor from Staff --' },
                  ...(editClubForm.facultyAdvisor && !staffList.some(s => s.name === editClubForm.facultyAdvisor)
                    ? [{ value: editClubForm.facultyAdvisor, label: editClubForm.facultyAdvisor }]
                    : []),
                  ...staffList.map((staff) => ({
                    value: staff.name,
                    label: staff.name,
                    subLabel: staff.department ? staff.department.replace('Engineering', 'Eng.') : staff.designation
                  }))
                ]}
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">About Society</label>
              <textarea
                rows={3}
                value={editClubForm.description}
                onChange={(e) => setEditClubForm({ ...editClubForm, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingClubDetails(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </MorphModal>

      {/* EVENT DETAILS MODAL (FLUID MORPH FROM EVENT CARD) */}
      <MorphModal
        isOpen={showEventDetailsModal && !!selectedEventDetails}
        onClose={() => setShowEventDetailsModal(false)}
        triggerRect={eventDetailsTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        {selectedEventDetails && (
          <>
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="min-w-0 flex-1 pr-2">
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                  selectedEventDetails.status === 'Conducted'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30'
                }`}>
                  {selectedEventDetails.status || 'Upcoming'}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug mt-1.5">
                  {selectedEventDetails.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEventDetailsModal(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Event Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                  <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Date
                </p>
                <p className="font-black text-slate-900 dark:text-white truncate">
                  {selectedEventDetails.date}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                  <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Time Slot
                </p>
                <p className="font-black text-slate-900 dark:text-white truncate">
                  {selectedEventDetails.timeSlot || 'All Day'}
                </p>
              </div>

              <div className="col-span-2 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                  <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Venue
                </p>
                <p className="font-black text-slate-900 dark:text-white truncate">
                  {selectedEventDetails.venue || 'Campus Auditorium'}
                </p>
              </div>
            </div>

            {/* About / Description */}
            <div className="p-3.5 rounded-2xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/10 space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">About the Event</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedEventDetails.about || 'Official student activity sanctioned and monitored by faculty advisory board.'}
              </p>
              {selectedEventDetails.registrations && (
                <div className="pt-2 text-[11px] font-bold text-amber-500 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>{selectedEventDetails.registrations} Registered Participants</span>
                </div>
              )}
            </div>

            {/* Action Buttons: Cancel Event for Upcoming events */}
            {selectedEventDetails.status !== 'Conducted' && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={(e) => handleInitiateCancelEvent(selectedEventDetails, e)}
                  className="liquid-tap w-full bg-rose-500 hover:bg-rose-600 text-white font-black py-2.5 rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 text-xs"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Cancel Event
                </button>
              </div>
            )}
          </>
        )}
      </MorphModal>

      {/* 5. ADD VENUE MODAL */}
      <MorphModal
        isOpen={isAddVenueOpen}
        onClose={() => setIsAddVenueOpen(false)}
        triggerRect={primaryActionTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Add New Venue</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Campus Facility & Hall Directory</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAddVenueOpen(false)}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleAddVenueSubmit} className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Venue Name</label>
            <input
              type="text"
              required
              value={newVenueForm.name}
              onChange={(e) => setNewVenueForm({ ...newVenueForm, name: e.target.value })}
              placeholder="e.g. Science Block Seminar Hall C"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Category</label>
              <LiquidSelect
                value={newVenueForm.category}
                onChange={(val) => setNewVenueForm({ ...newVenueForm, category: val })}
                options={['Auditorium', 'Seminar Hall', 'Computer Lab', 'Workshop / Arena', 'Outdoor']}
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
              />
            </div>
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Capacity</label>
              <input
                type="number"
                value={newVenueForm.capacity}
                onChange={(e) => setNewVenueForm({ ...newVenueForm, capacity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Floor</label>
              <input
                type="text"
                value={newVenueForm.floor}
                onChange={(e) => setNewVenueForm({ ...newVenueForm, floor: e.target.value })}
                placeholder="2nd Floor"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Save Venue
            </button>
          </div>
        </form>
      </MorphModal>

      {/* 6. EDIT VENUE MODAL */}
      <MorphModal
        isOpen={editVenueModal.isOpen}
        onClose={() => setEditVenueModal({ isOpen: false, venue: null, name: '', category: '', building: '', floor: '', capacity: 0, facilities: '' })}
        triggerRect={actionTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Edit Venue Details</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Update facility specifications</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditVenueModal({ isOpen: false, venue: null, name: '', category: '', building: '', floor: '', capacity: 0, facilities: '' })}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Venue Name</label>
            <input
              type="text"
              value={editVenueModal.name}
              onChange={(e) => setEditVenueModal({ ...editVenueModal, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Building</label>
              <input
                type="text"
                value={editVenueModal.building}
                onChange={(e) => setEditVenueModal({ ...editVenueModal, building: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Capacity</label>
              <input
                type="number"
                value={editVenueModal.capacity}
                onChange={(e) => setEditVenueModal({ ...editVenueModal, capacity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Save Changes
            </button>
          </div>
        </div>
      </MorphModal>

      {/* 7. BLOCK VENUE MODAL */}
      <MorphModal
        isOpen={blockVenueModal.isOpen}
        onClose={() => setBlockVenueModal({ isOpen: false, venue: null, reason: '', durationNumber: 4, durationUnit: 'days' })}
        triggerRect={actionTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-amber-600 dark:text-amber-400 leading-tight">Block Venue Temporarily</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                For {blockVenueModal.venue?.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBlockVenueModal({ isOpen: false, venue: null, reason: '', durationNumber: 4, durationUnit: 'days' })}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Reason for Block</label>
            <input
              type="text"
              value={blockVenueModal.reason}
              onChange={(e) => setBlockVenueModal({ ...blockVenueModal, reason: e.target.value })}
              placeholder="Exam setup / AC overhaul"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Duration Window</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                max={365}
                value={blockVenueModal.durationNumber}
                onChange={(e) => {
                  const val = Math.max(1, parseInt(e.target.value, 10) || 1);
                  setBlockVenueModal({ ...blockVenueModal, durationNumber: val });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-bold text-slate-900 dark:text-white"
                placeholder="1"
              />
              <LiquidSelect
                value={blockVenueModal.durationUnit}
                onChange={(val) => setBlockVenueModal({ ...blockVenueModal, durationUnit: val })}
                options={[
                  { value: 'days', label: (blockVenueModal.durationNumber || 1) === 1 ? '1 day' : `${blockVenueModal.durationNumber || 1} days` },
                  { value: 'weeks', label: (blockVenueModal.durationNumber || 1) === 1 ? '1 week' : `${blockVenueModal.durationNumber || 1} weeks` },
                  { value: 'months', label: (blockVenueModal.durationNumber || 1) === 1 ? '1 month' : `${blockVenueModal.durationNumber || 1} months` },
                ]}
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10 text-xs font-bold"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBlockVenueModal({ isOpen: false, venue: null, reason: '', durationNumber: 4, durationUnit: 'days' })}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmBlockVenue}
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Confirm Block
            </button>
          </div>
        </div>
      </MorphModal>

      {/* 8. ADD STUDENT MODAL */}
      <MorphModal
        isOpen={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        triggerRect={primaryActionTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Enroll New Student</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Student Directory Management</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAddStudentOpen(false)}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleAddStudentSubmit} className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Student Full Name</label>
            <input
              type="text"
              required
              value={newStudentForm.name}
              onChange={(e) => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
              placeholder="Siddharth Menon"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono uppercase text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Initial Password</label>
              <input
                type="text"
                value={newStudentForm.password}
                onChange={(e) => setNewStudentForm({ ...newStudentForm, password: e.target.value })}
                placeholder="pass#2026"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono text-slate-900 dark:text-white"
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Enroll Student
            </button>
          </div>
        </form>
      </MorphModal>

      {/* 9. ADD STAFF MODAL */}
      <MorphModal
        isOpen={isAddStaffOpen}
        onClose={() => setIsAddStaffOpen(false)}
        triggerRect={primaryActionTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Add Faculty / Staff</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Faculty & Staff Directory</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAddStaffOpen(false)}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleAddStaffSubmit} className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={newStaffForm.name}
              onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
              placeholder="Dr. Ramesh Chander"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 text-slate-900 dark:text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-amber-400 font-mono uppercase text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Designation</label>
              <LiquidSelect
                value={newStaffForm.designation}
                onChange={(val) => setNewStaffForm({ ...newStaffForm, designation: val })}
                options={[
                  'Assistant Professor',
                  'Senior Assistant Professor',
                  'Associate Professor',
                  'Professor',
                  'Professor & Head',
                  'Lecturer',
                  'Lab Instructor',
                  'Visiting Faculty'
                ]}
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Save Staff
            </button>
          </div>
        </form>
      </MorphModal>

      {/* 10. ASSIGN ROLE MODAL */}
      <MorphModal
        isOpen={assignRoleModal.isOpen}
        onClose={() => setAssignRoleModal({ isOpen: false, staff: null, roleTitle: 'Venue Coordinator', roleTarget: '' })}
        triggerRect={actionTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">Assign Supervisory Role</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                For {assignRoleModal.staff?.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssignRoleModal({ isOpen: false, staff: null, roleTitle: 'Venue Coordinator', roleTarget: '' })}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3 text-xs font-bold">
          <div>
            <label className="block text-slate-600 dark:text-slate-300 mb-1">Role Title</label>
            <LiquidSelect
              value={assignRoleModal.roleTitle}
              onChange={(val) => {
                let defaultTarget = '';
                if (val === 'Venue Coordinator') defaultTarget = venues[0]?.name || '';
                else if (val === 'Club Advisor') defaultTarget = clubs[0]?.name || '';
                else if (val === 'Principal') defaultTarget = 'College Administration';
                setAssignRoleModal({ ...assignRoleModal, roleTitle: val, roleTarget: defaultTarget });
              }}
              options={['Principal', 'Venue Coordinator', 'Club Advisor']}
              buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
            />
          </div>

          {assignRoleModal.roleTitle === 'Venue Coordinator' && (
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Target Venue</label>
              <LiquidSelect
                value={assignRoleModal.roleTarget || venues[0]?.name}
                onChange={(val) => setAssignRoleModal({ ...assignRoleModal, roleTarget: val })}
                options={venues.map(v => ({
                  value: v.name,
                  label: v.name,
                  subLabel: `${v.building} (${v.floor}) • ${v.capacity} capacity`
                }))}
                placeholder="Select a venue..."
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
              />
            </div>
          )}

          {assignRoleModal.roleTitle === 'Club Advisor' && (
            <div>
              <label className="block text-slate-600 dark:text-slate-300 mb-1">Target Club</label>
              <LiquidSelect
                value={assignRoleModal.roleTarget || clubs[0]?.name}
                onChange={(val) => setAssignRoleModal({ ...assignRoleModal, roleTarget: val })}
                options={clubs.map(c => ({
                  value: c.name,
                  label: c.name,
                  subLabel: c.category
                }))}
                placeholder="Select a club..."
                buttonClassName="py-2.5 bg-slate-100 dark:bg-black/30 border-slate-200 dark:border-white/10"
              />
            </div>
          )}

          {assignRoleModal.roleTitle === 'Principal' && (
            <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/20 text-xs font-semibold text-amber-700 dark:text-amber-300">
              Assigns College Principal governance & institutional oversight to this faculty member.
            </div>
          )}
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
              className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black cursor-pointer shadow-sm"
            >
              Assign Role
            </button>
          </div>
        </div>
      </MorphModal>

      {/* 11. CONFIRM REMOVE / DELETE MODAL */}
      <MorphModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, type: 'club', item: null })}
        triggerRect={actionTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex items-center gap-3 pb-2 border-b border-slate-200 dark:border-white/10">
          <div className="w-10 h-10 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-black text-rose-600 dark:text-rose-400 leading-tight">Confirm Deletion</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Irreversible administrative removal</p>
          </div>
        </div>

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
            className="liquid-tap px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black cursor-pointer shadow-sm"
          >
            Delete
          </button>
        </div>
      </MorphModal>

      {/* 12. CHANGE ADMIN PASSWORD MODAL */}
      <MorphModal
        isOpen={showChangePassword}
        onClose={() => {
          setShowChangePassword(false);
          setPasswordStatus({ type: '', message: '' });
        }}
        triggerRect={primaryActionTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1e2024]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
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
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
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
      </MorphModal>

    </div>
  );
}
