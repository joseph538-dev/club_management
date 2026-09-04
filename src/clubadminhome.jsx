import React, { useState, useEffect, useRef } from 'react';

const appLogo = '/hive_logo.png';
const clubProfilePic = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=200';

// Clean SVG Icon Renderers
const renderEventIcon = (type, className = "w-5 h-5 text-white") => {
  switch (type?.toLowerCase()) {
    case 'hackathon':
    case 'lightning':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case 'workshop':
    case 'robot':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h.01M15 9h.01" />
        </svg>
      );
    case 'conference':
    case 'globe':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      );
    case 'bootcamp':
    case 'terminal':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case 'design':
    case 'palette':
    default:
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      );
  }
};

const renderTagIcon = (tag, className = "w-3.5 h-3.5 shrink-0") => {
  switch (tag?.toLowerCase()) {
    case 'alert':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      );
    case 'schedule':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case 'resource':
    case 'link':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      );
    case 'important':
    case 'star':
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      );
    case 'notice':
    case 'info':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'venue':
    case 'location':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case 'results':
    case 'awards':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z" />
        </svg>
      );
    case 'software':
    case 'code':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      );
    case 'prep':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      );
    case 'brief':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    case 'keynote':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
        </svg>
      );
    case 'general':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.684A1.76 1.76 0 013 12.02v-2.04c0-.752.47-1.42 1.18-1.675l4.303-1.536M18 13l2.848 1.424A1 1 0 0121 15.318V18a1 1 0 01-1 1h-2a1 1 0 01-1-1v-5z" />
        </svg>
      );
    default:
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      );
  }
};

const PinIcon = ({ className = "w-3.5 h-3.5 shrink-0" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v2a2 2 0 01-2 2h-1v7l2 2v1H6v-1l2-2v-7H7a2 2 0 01-2-2V5zM12 17v5" />
  </svg>
);

const renderReactionIcon = (key, className = "w-3 h-3 shrink-0") => {
  switch (key?.toLowerCase()) {
    case 'like':
    case 'thumbsup':
    case '👍':
      return (
        <svg className={`${className} text-amber-500`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
        </svg>
      );
    case 'fire':
    case 'hot':
    case '🔥':
      return (
        <svg className={`${className} text-orange-500`} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.527.82-1.124 2.007-1.47 3.328a6.544 6.544 0 00-.33 1.938A5.993 5.993 0 005 13a6 6 0 1012 0c0-1.442-.51-2.766-1.365-3.805-.333-.404-.712-.767-1.125-1.077a11.026 11.026 0 00-1.636-1.024 1.002 1.002 0 00-.479-.541z" clipRule="evenodd" />
        </svg>
      );
    case 'heart':
    case 'love':
    case '❤️':
      return (
        <svg className={`${className} text-rose-500`} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
        </svg>
      );
    case 'rocket':
    case 'launch':
    case '🚀':
      return (
        <svg className={`${className} text-purple-500`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
        </svg>
      );
    case 'check':
    case 'done':
    case '✅':
      return (
        <svg className={`${className} text-emerald-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'tool':
    case 'hardware':
    case '🛠️':
    case '🔧':
    default:
      return (
        <svg className={`${className} text-blue-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        </svg>
      );
  }
};

const broadcastTemplates = [
  { label: 'Problem Statements', tag: 'Alert', text: 'Hackathon problem statements are officially unlocked! All teams may now begin working on their repositories in Auditorium 1.' },
  { label: '1 Hour Submission Warning', tag: 'Schedule', text: 'Final submission deadline is in 1 hour! Please commit your code, submit your repository link, and upload your demo deck.' },
  { label: 'Food & Refreshments', tag: 'General', text: 'Lunch & refreshments are now being served in Dining Hall 2. Please show your participant ID badge at the counter.' },
  { label: 'Wi-Fi & Tokens', tag: 'Resource', text: 'Campus Wi-Fi credentials: SSID "Hive-Campus-5G", Password available at the registration desk tokens.' },
  { label: 'Venue Update', tag: 'Venue', text: 'Please note the upcoming keynote and evaluation session has relocated to Seminar Hall B (First Floor).' }
];

const initialEventsData = [
  {
    id: 'hackhive-2026',
    title: 'HackHive 2026',
    subtitle: 'Annual 24hr Campus Hackathon',
    category: 'Hackathon',
    iconType: 'lightning',
    status: 'Live',
    participantsCount: 142,
    unreadCount: 0,
    gradient: 'from-amber-900 via-orange-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Yesterday, 10:30 AM',
        date: 'Yesterday',
        tag: 'Important',
        pinned: true,
        message: 'Welcome all 142 registered teams to HackHive 2026! Please ensure all team members have joined the official Discord server using discord.gg/hackhive2026 and finished team verification.',
        reactions: { like: 58, rocket: 44, heart: 26 }
      },
      {
        id: 2,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Today, 9:00 AM',
        date: 'Today',
        tag: 'Alert',
        pinned: false,
        message: 'Hackathon problem statements will be officially unlocked at 11:00 AM in the Main Auditorium. Please assemble 15 minutes before the opening briefing!',
        reactions: { fire: 39, like: 18 }
      },
      {
        id: 3,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Today, 11:30 AM',
        date: 'Today',
        tag: 'Resource',
        pinned: false,
        message: 'API keys, dataset access links, and GitHub classroom template repositories are now live on the resources portal.',
        reactions: { check: 31, tool: 25 }
      }
    ]
  },
  {
    id: 'robowars-2026',
    title: 'RoboWars Workshop',
    subtitle: 'Combat Robotics & Embedded Design',
    category: 'Workshop',
    iconType: 'robot',
    status: 'Upcoming',
    participantsCount: 88,
    unreadCount: 0,
    gradient: 'from-blue-950 via-slate-900 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Aug 28, 2:00 PM',
        date: 'Aug 28',
        tag: 'Notice',
        pinned: true,
        message: 'Hardware component kits (motors, chassis, ESP32 microcontrollers) will be distributed at CS Lab 1 at 1:30 PM. Please bring your college ID card.',
        reactions: { tool: 24, like: 36 }
      },
      {
        id: 2,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Yesterday, 4:45 PM',
        date: 'Yesterday',
        tag: 'Software',
        pinned: false,
        message: 'Please install Arduino IDE v2.2 and CP210x USB Drivers on your laptops prior to attending the hands-on session tomorrow.',
        reactions: { check: 41, like: 15 }
      }
    ]
  },
  {
    id: 'web3-summit',
    title: 'Web3 & AI Summit',
    subtitle: 'Decentralized Apps & LLM Agents',
    category: 'Conference',
    iconType: 'globe',
    status: 'Open',
    participantsCount: 215,
    unreadCount: 0,
    gradient: 'from-purple-950 via-indigo-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Sept 01, 11:00 AM',
        date: 'Sept 01',
        tag: 'Keynote',
        pinned: true,
        message: 'Keynote Speaker Announcement: Dr. Sarah Jenkins from Polygon Labs will deliver an exclusive session on Autonomous AI Agents on Decentralized Networks.',
        reactions: { rocket: 67, heart: 52 }
      },
      {
        id: 2,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Yesterday, 12:15 PM',
        date: 'Yesterday',
        tag: 'Schedule',
        pinned: false,
        message: 'Session track schedules and auditorium seating maps have been published. Check your registered email for track pass QR codes.',
        reactions: { like: 33 }
      }
    ]
  },
  {
    id: 'linux-bootcamp',
    title: 'Linux Kernel Bootcamp',
    subtitle: 'Hands-on System Programming',
    category: 'Bootcamp',
    iconType: 'terminal',
    status: 'Live',
    participantsCount: 64,
    unreadCount: 0,
    gradient: 'from-emerald-950 via-teal-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: '2 days ago',
        date: 'Sept 02',
        tag: 'Prep',
        pinned: false,
        message: 'VirtualBox / UTM machine images with Linux 6.8 kernel source code are ready for download. Please ensure at least 20GB free storage.',
        reactions: { tool: 19, check: 28 }
      }
    ]
  },
  {
    id: 'designathon-2026',
    title: 'Designathon 2.0',
    subtitle: 'UI/UX & Product Design Sprint',
    category: 'Design',
    iconType: 'palette',
    status: 'Upcoming',
    participantsCount: 95,
    unreadCount: 0,
    gradient: 'from-rose-950 via-red-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: '3 days ago',
        date: 'Sept 01',
        tag: 'Brief',
        pinned: true,
        message: 'Figma workspace invitations have been dispatched to all registered participants. The design brief and industry criteria will be unlocked at kickoff!',
        reactions: { heart: 38, check: 22 }
      }
    ]
  }
];

const ClubAdminHome = ({ onCreateEvent, student, onLogout }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('announcements');

  // Multi-Event Announcements State
  const [events, setEvents] = useState(initialEventsData);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Tag & Feed Features State
  const [activeTagFilter, setActiveTagFilter] = useState('All');
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [showTemplatesMenu, setShowTemplatesMenu] = useState(false);
  const [showTagMenu, setShowTagMenu] = useState(false);
  const [showCustomTagInput, setShowCustomTagInput] = useState(false);
  const [customTagValue, setCustomTagValue] = useState('');

  // Inline Message Editing & Copy State
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingMessageText, setEditingMessageText] = useState('');
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  // Type Bar State
  const [announcementText, setAnnouncementText] = useState('');
  const [selectedTag, setSelectedTag] = useState('General');
  const [isPinned, setIsPinned] = useState(false);
  const messagesEndRef = useRef(null);

  // Available Tags Palette
  const [allTags, setAllTags] = useState([
    { label: 'General', type: 'general', color: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700' },
    { label: 'Alert', type: 'alert', color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-300 dark:border-red-800' },
    { label: 'Schedule', type: 'schedule', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-800' },
    { label: 'Resource', type: 'resource', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800' },
    { label: 'Important', type: 'important', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800' },
    { label: 'Venue', type: 'venue', color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-300 dark:border-cyan-800' },
    { label: 'Results', type: 'results', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-300 dark:border-purple-800' }
  ]);

  // Quick Create Event Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEventForm, setNewEventForm] = useState({
    title: '',
    subtitle: '',
    category: 'Hackathon',
    iconType: 'lightning',
    participantsCount: 50,
    initialAnnouncement: ''
  });

  // ALL 6 NAVIGATION TABS
  const navItemsLeft = [
    {
      id: 'announcements',
      label: 'Announcement',
      badge: `${events.reduce((acc, evt) => acc + evt.announcements.length, 0)}`,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.684A1.76 1.76 0 013 12.02v-2.04c0-.752.47-1.42 1.18-1.675l4.303-1.536M18 13l2.848 1.424A1 1 0 0121 15.318V18a1 1 0 01-1 1h-2a1 1 0 01-1-1v-5z" />
        </svg>
      )
    },
    {
      id: 'winners',
      label: 'Winner Selection',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.143-5.714L5 13l6.857-2.286L13 3z" />
        </svg>
      )
    },
    {
      id: 'register-form',
      label: 'Register Form',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    }
  ];

  const navItemsRight = [
    {
      id: 'post',
      label: 'Post',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      )
    },
    {
      id: 'report',
      label: 'Event Report',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      id: 'attendance',
      label: 'Attendance',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    }
  ];

  const allNavItems = [...navItemsLeft, ...navItemsRight];

  const desktopActiveIndex = allNavItems.findIndex((i) => i.id === activeTab);
  const mobileLeftIndex = navItemsLeft.findIndex((i) => i.id === activeTab);
  const mobileRightIndex = navItemsRight.findIndex((i) => i.id === activeTab);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const activeEvent = selectedEventId ? (events.find((e) => e.id === selectedEventId) || null) : null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedEventId, activeEvent?.announcements?.length]);

  // Send announcement handler
  const handleSendAnnouncement = (e) => {
    if (e) e.preventDefault();
    const trimmed = announcementText.trim();
    if (!trimmed || !selectedEventId) return;

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg = {
      id: Date.now(),
      sender: 'IEEE Club Admin',
      role: 'Host',
      time: `Today, ${timeString}`,
      date: 'Today',
      tag: selectedTag,
      pinned: isPinned,
      message: trimmed,
      reactions: { like: 1 }
    };

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: [...evt.announcements, newMsg]
          };
        }
        return evt;
      })
    );

    setAnnouncementText('');
    setIsPinned(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendAnnouncement();
    }
  };

  // Delete Announcement
  const handleDeleteAnnouncement = (msgId) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.filter((m) => m.id !== msgId)
          };
        }
        return evt;
      })
    );
  };

  // Toggle Pin Status
  const handleTogglePin = (msgId) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.map((m) =>
              m.id === msgId ? { ...m, pinned: !m.pinned } : m
            )
          };
        }
        return evt;
      })
    );
  };

  // Toggle Reaction Handler
  const handleToggleReaction = (msgId, reactionKey) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.map((m) => {
              if (m.id === msgId) {
                const currentCount = m.reactions?.[reactionKey] || 0;
                return {
                  ...m,
                  reactions: {
                    ...m.reactions,
                    [reactionKey]: currentCount + 1
                  }
                };
              }
              return m;
            })
          };
        }
        return evt;
      })
    );
  };

  // Copy Announcement Text
  const handleCopyAnnouncement = (msgId, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedMessageId(msgId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Start Inline Edit
  const handleStartEdit = (msg) => {
    setEditingMessageId(msg.id);
    setEditingMessageText(msg.message);
  };

  // Save Inline Edit
  const handleSaveEdit = (msgId) => {
    if (!editingMessageText.trim()) return;
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.map((m) =>
              m.id === msgId ? { ...m, message: editingMessageText.trim() } : m
            )
          };
        }
        return evt;
      })
    );
    setEditingMessageId(null);
    setEditingMessageText('');
  };

  // Add Custom Tag
  const handleAddCustomTag = (e) => {
    e.preventDefault();
    const cleanTag = customTagValue.trim();
    if (!cleanTag) return;

    if (!allTags.some((t) => t.label.toLowerCase() === cleanTag.toLowerCase())) {
      const newTagObj = {
        label: cleanTag,
        type: cleanTag.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800'
      };
      setAllTags((prev) => [...prev, newTagObj]);
    }
    setSelectedTag(cleanTag);
    setCustomTagValue('');
    setShowCustomTagInput(false);
  };

  // Apply Quick Template
  const handleApplyTemplate = (tpl) => {
    setAnnouncementText(tpl.text);
    setSelectedTag(tpl.tag);
    setShowTemplatesMenu(false);
  };

  // Create Event Channel
  const handleCreateNewEvent = (e) => {
    e.preventDefault();
    if (!newEventForm.title.trim()) return;

    const newId = newEventForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const createdEvent = {
      id: newId,
      title: newEventForm.title.trim(),
      subtitle: newEventForm.subtitle.trim() || 'Club Event Channel',
      category: newEventForm.category,
      iconType: newEventForm.iconType || 'lightning',
      status: 'Live',
      participantsCount: Number(newEventForm.participantsCount) || 1,
      unreadCount: 0,
      gradient: 'from-amber-900 via-orange-950 to-neutral-950',
      announcements: newEventForm.initialAnnouncement.trim()
        ? [
            {
              id: Date.now(),
              sender: 'IEEE Club Admin',
              role: 'Host',
              time: 'Today, Just now',
              date: 'Today',
              tag: 'Important',
              pinned: true,
              message: newEventForm.initialAnnouncement.trim(),
              reactions: { rocket: 5 }
            }
          ]
        : []
    };

    setEvents((prev) => [createdEvent, ...prev]);
    setSelectedEventId(newId);
    setMobileShowChat(true);
    setShowCreateModal(false);
    setNewEventForm({
      title: '',
      subtitle: '',
      category: 'Hackathon',
      iconType: 'lightning',
      participantsCount: 50,
      initialAnnouncement: ''
    });
  };

  // Filter events based on search
  const filteredEvents = events.filter((evt) => {
    return (
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.announcements.some((m) => m.message.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Filter announcements by in-chat search query
  const displayedAnnouncements = (activeEvent?.announcements || []).filter((msg) => {
    const matchesChatSearch = !chatSearchQuery.trim() || msg.message.toLowerCase().includes(chatSearchQuery.toLowerCase()) || msg.sender.toLowerCase().includes(chatSearchQuery.toLowerCase());
    return matchesChatSearch;
  });

  return (
    <div className="min-h-screen w-full bg-[#f9edc1] dark:bg-[#2a2d32] text-slate-900 dark:text-white transition-colors duration-300 p-3 sm:p-4 font-sans">
      {/* LIQUID ANIMATION STYLES */}
      <style>{`
        @keyframes liquidDeform {
          0% { transform: scale(1, 1); }
          30% { transform: scale(1.12, 0.88); }
          60% { transform: scale(0.92, 1.08); }
          100% { transform: scale(1, 1); }
        }

        .liquid-tap {
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .liquid-tap:active {
          animation: liquidDeform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .liquid-slide-vertical {
          transition: top 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
        }

        .liquid-slide-horizontal {
          transition: left 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.70);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.6);
        }

        .dark .glass-card {
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.35);
          border-radius: 9999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 0.6);
        }
      `}</style>

      {/* TOP HEADER BAR */}
      <header className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
        {/* BRAND LOGO PILL */}
        <div className="liquid-tap pointer-events-auto glass-card px-4 py-2.5 rounded-full shadow-xl flex items-center gap-3">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex text-slate-700 dark:text-slate-200 hover:text-amber-500 transition-colors cursor-pointer p-0.5 items-center justify-center"
            title="Toggle Sidebar"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <img src={appLogo} alt="Hive" className="w-6 h-6 object-contain" />
            <span className="font-black text-base md:text-lg tracking-tight text-slate-900 dark:text-white">Hive</span>
            <span className="hidden sm:inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
              Club Admin
            </span>
          </div>
        </div>

        {/* MOBILE TOP RIGHT: THEME + PROFILE */}
        <div className="md:hidden pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="liquid-tap glass-card p-2 rounded-full text-slate-700 dark:text-amber-400 shadow-lg cursor-pointer"
            title="Toggle Theme"
          >
            {isDarkMode ? (
              <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>

          <div className="liquid-tap glass-card p-1 rounded-full shadow-lg">
            <img src={clubProfilePic} alt="Club Profile" className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 shrink-0" />
          </div>
        </div>
      </header>

      {/* DESKTOP SIDEBAR CONTAINER */}
      <aside className={`hidden md:flex fixed left-4 top-20 z-30 flex-col gap-3 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-14' : 'w-60'}`}>
        {/* DESKTOP CREATE EVENT BUTTON */}
        <button
          onClick={() => {
            if (onCreateEvent) onCreateEvent();
            else setShowCreateModal(true);
          }}
          className={`liquid-tap w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-2xl p-3 shadow-lg shadow-amber-400/30 flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
            isCollapsed ? 'h-11 px-0' : 'h-11 px-4'
          }`}
          title="Create Event"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M12 4v16m8-8H4" />
          </svg>
          {!isCollapsed && <span className="text-xs font-black tracking-wide truncate">Create Event</span>}
        </button>

        {/* DESKTOP MENU SIDEBAR (6 ITEMS) */}
        <div className="glass-card rounded-3xl p-2 shadow-xl relative flex flex-col">
          {desktopActiveIndex !== -1 && (
            <div
              className="liquid-slide-vertical absolute left-2 right-2 h-10 bg-amber-400 rounded-2xl shadow-[0_4px_14px_rgba(245,158,11,0.45)]"
              style={{ top: `${8 + desktopActiveIndex * 48}px` }}
            />
          )}

          <nav className="flex flex-col gap-2 relative z-10">
            {allNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'announcements') {
                      setSelectedEventId(null);
                      setMobileShowChat(false);
                    }
                  }}
                  className={`liquid-tap h-10 px-2.5 rounded-2xl flex items-center transition-colors cursor-pointer ${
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

      {/* DESKTOP BOTTOM-LEFT FIXED CONTROLS */}
      <div className={`hidden md:flex fixed left-4 bottom-4 z-30 flex-col gap-2 transition-all duration-300 ${isCollapsed ? 'w-14' : 'w-60'}`}>
        <div className="glass-card rounded-3xl p-2 shadow-xl flex flex-col gap-2">
          {/* THEME TOGGLE */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`liquid-tap h-10 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${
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

          {/* CLUB PROFILE BUTTON */}
          <button
            onClick={() => setActiveTab('profile')}
            className={`liquid-tap h-10 px-2 rounded-2xl flex items-center gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${
              isCollapsed ? 'justify-center' : 'justify-start'
            }`}
            title="Club Profile"
          >
            <img
              src={clubProfilePic}
              alt="Club Profile"
              className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
            />
            {!isCollapsed && (
              <div className="flex flex-col text-left truncate">
                <span className="text-xs font-black leading-tight truncate text-slate-900 dark:text-white">
                  IEEE Student Branch
                </span>
                <span className="text-[10px] font-bold text-amber-500 leading-tight">
                  Club Profile
                </span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* MOBILE SPLIT DOWNBAR */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5">
        {/* LEFT DOWNBAR PILL (3 ITEMS) */}
        <nav className="glass-card rounded-full p-1.5 shadow-2xl flex items-center gap-1 border border-white/20 dark:border-white/10 relative">
          {mobileLeftIndex !== -1 && (
            <div
              className="liquid-slide-horizontal absolute top-1.5 bottom-1.5 w-11 bg-amber-400 rounded-full shadow-[0_4px_14px_rgba(245,158,11,0.45)]"
              style={{ left: `${6 + mobileLeftIndex * 48}px` }}
            />
          )}
          {navItemsLeft.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'announcements') {
                    setSelectedEventId(null);
                    setMobileShowChat(false);
                  }
                }}
                className={`liquid-tap relative z-10 w-11 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title={item.label}
              >
                <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
              </button>
            );
          })}
        </nav>

        {/* CENTER FLOATING CREATE EVENT (+) BUTTON */}
        <button
          onClick={() => {
            if (onCreateEvent) onCreateEvent();
            else setShowCreateModal(true);
          }}
          className="liquid-tap w-12 h-12 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full shadow-[0_6px_20px_rgba(245,158,11,0.5)] flex items-center justify-center shrink-0 cursor-pointer border border-amber-300/60"
          title="Create Event"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M12 4v16m8-8H4" />
          </svg>
        </button>

        {/* RIGHT DOWNBAR PILL (3 ITEMS) */}
        <nav className="glass-card rounded-full p-1.5 shadow-2xl flex items-center gap-1 border border-white/20 dark:border-white/10 relative">
          {mobileRightIndex !== -1 && (
            <div
              className="liquid-slide-horizontal absolute top-1.5 bottom-1.5 w-11 bg-amber-400 rounded-full shadow-[0_4px_14px_rgba(245,158,11,0.45)]"
              style={{ left: `${6 + mobileRightIndex * 48}px` }}
            />
          )}
          {navItemsRight.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                }}
                className={`liquid-tap relative z-10 w-11 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title={item.label}
              >
                <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className={`transition-all duration-300 ${isCollapsed ? 'md:ml-20' : 'md:ml-64'} pt-20 md:pt-4 pb-28 md:pb-6 min-h-screen flex flex-col`}>
        {/* TAB 1: ANNOUNCEMENT SECTION (MULTI-EVENT CHANNELS + OPEN STREAM, NO BOX!) */}
        {activeTab === 'announcements' && (
          <div className="flex-1 flex flex-col w-full max-w-5xl mx-auto space-y-4">
            {!selectedEventId || !activeEvent ? (
              /* EVENT BROADCAST CHANNELS LIST VIEW */
              <div className="space-y-4 w-full">
                {/* Floating Header Pill */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] self-start">
                    <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                      <span>Announcement</span>
                      <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                        {events.length}
                      </span>
                    </h2>
                  </div>

                  {/* Search Bar Only (New Channel button and All/Live/Upcoming removed) */}
                  <div className="relative w-full sm:w-64">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      placeholder="Search events or messages..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-7 py-2 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl border border-white/60 dark:border-white/20 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all"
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

                {/* Event Channels List (NO ENCLOSING BOX - LIQUID GLASS KEPT ON CARDS) */}
                <div className="space-y-3 w-full">
                  {filteredEvents.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 bg-white/40 dark:bg-white/[0.08] backdrop-blur-2xl rounded-3xl border border-white/60 dark:border-white/10 shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <p className="font-bold text-sm text-slate-700 dark:text-slate-200">No events found</p>
                      <p className="text-xs text-slate-500 mt-1">Try changing your search keywords.</p>
                    </div>
                  ) : (
                    filteredEvents.map((evt) => {
                      const latestAnnouncement = evt.announcements[evt.announcements.length - 1];
                      return (
                        <button
                          key={evt.id}
                          onClick={() => {
                            setSelectedEventId(evt.id);
                            setActiveTagFilter('All');
                            setChatSearchQuery('');
                          }}
                          className="liquid-tap group w-full text-left p-5 rounded-3xl bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] hover:border-amber-400/60 hover:shadow-lg flex items-center justify-between transition-all box-border cursor-pointer relative"
                        >
                          <div className="flex items-center gap-4 min-w-0 flex-1 pr-4">
                            {/* Darker Profile Pic Badge with Border */}
                            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${evt.gradient} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition-transform border border-white/20 dark:border-white/10 ring-2 ring-black/10 dark:ring-black/40`}>
                              {renderEventIcon(evt.iconType || evt.category, "w-6 h-6 text-white")}
                            </div>

                            <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                                  {evt.category}
                                </span>
                                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                  • {evt.participantsCount} Registered Students
                                </span>
                                {evt.status === 'Live' && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Live
                                  </span>
                                )}
                              </div>

                              <div className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                                {evt.title}
                              </div>

                              <div className="text-xs text-slate-600 dark:text-slate-300 truncate flex items-center gap-1">
                                {latestAnnouncement ? (
                                  <>
                                    <span className="font-bold text-slate-700 dark:text-slate-200">
                                      {latestAnnouncement.sender}:
                                    </span>
                                    <span>{latestAnnouncement.message}</span>
                                  </>
                                ) : (
                                  <span className="italic text-slate-400">No announcements yet. Click to broadcast.</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right side stats & open arrow */}
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right hidden sm:block">
                              <div className="text-[11px] font-bold text-slate-400">
                                {latestAnnouncement ? latestAnnouncement.time.split(',')[1] || latestAnnouncement.time : ''}
                              </div>
                              <div className="text-xs font-black text-amber-500 mt-0.5">
                                {evt.announcements.length} {evt.announcements.length === 1 ? 'broadcast' : 'broadcasts'}
                              </div>
                            </div>
                            <div className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 group-hover:bg-amber-400 group-hover:text-slate-950 flex items-center justify-center text-slate-500 dark:text-slate-300 transition-colors">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                              </svg>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              /* OPENED EVENT VIEW: STREAM & BOTTOM TYPE BAR (LIQUID GLASS REMOVED FROM CHAT!) */
              <div className="flex flex-col w-full min-h-[calc(100vh-10rem)] space-y-4">
                {/* Floating Header Pill (LIQUID GLASS KEPT ON TITLE!) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-3 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] self-start max-w-full">
                    <button
                      onClick={() => setSelectedEventId(null)}
                      className="liquid-tap p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer flex items-center gap-1"
                      title="Back to All Events"
                      aria-label="Back"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${activeEvent.gradient} flex items-center justify-center shadow-md shrink-0 border border-white/20 dark:border-white/10`}>
                      {renderEventIcon(activeEvent.iconType || activeEvent.category, "w-4 h-4 text-white")}
                    </div>

                    <div className="min-w-0 pr-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-sm sm:text-base leading-tight truncate text-slate-900 dark:text-white">
                          {activeEvent.title}
                        </h3>
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shrink-0">
                          Broadcast
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-500 font-bold truncate leading-tight">
                        IEEE Student Branch • {activeEvent.participantsCount} Registered Students
                      </p>
                    </div>
                  </div>

                  {/* Right Controls: Clean Filter Search */}
                  <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                    <div className="relative">
                      <svg className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input
                        type="text"
                        placeholder="Filter announcements..."
                        value={chatSearchQuery}
                        onChange={(e) => setChatSearchQuery(e.target.value)}
                        className="pl-8 pr-6 py-1.5 bg-white dark:bg-[#202328] border border-slate-200 dark:border-white/10 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 w-44 sm:w-56"
                      />
                      {chatSearchQuery && (
                        <button
                          onClick={() => setChatSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* CLEAN CHAT STREAM (NO LIQUID GLASS!) */}
                <div className="flex-1 space-y-3 w-full py-1">
                  {displayedAnnouncements.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 bg-white dark:bg-[#202328] rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.684A1.76 1.76 0 013 12.02v-2.04c0-.752.47-1.42 1.18-1.675l4.303-1.536M18 13l2.848 1.424A1 1 0 0121 15.318V18a1 1 0 01-1 1h-2a1 1 0 01-1-1v-5z" />
                        </svg>
                      </div>
                      <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200">
                        {chatSearchQuery ? `No announcements matching "${chatSearchQuery}"` : 'No announcements posted yet'}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                        {chatSearchQuery ? 'Try clearing your search query.' : `Use the broadcast bar below to post your first announcement to all ${activeEvent.participantsCount} participants!`}
                      </p>
                    </div>
                  ) : (
                    displayedAnnouncements.map((msg) => {
                      const tagConfig = allTags.find((t) => t.label.toLowerCase() === msg.tag?.toLowerCase()) || {
                        label: msg.tag || 'General',
                        type: (msg.tag || 'general').toLowerCase(),
                        color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                      };
                      const isEditing = editingMessageId === msg.id;

                      return (
                        <div
                          key={msg.id}
                          className="group relative p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#202328] border border-slate-200/80 dark:border-white/10 shadow-sm hover:border-amber-400/40 transition-all"
                        >
                          {/* Top line: Profile, Admin Name, Badge, Time, Tag, Pinned, Actions */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <img
                                src={clubProfilePic}
                                alt="Admin"
                                className="w-6 h-6 rounded-full object-cover ring-1 ring-amber-400 shrink-0"
                              />
                              <span className="font-black text-xs text-slate-900 dark:text-white">
                                {msg.sender}
                              </span>
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-400 text-slate-950">
                                ADMIN
                              </span>
                              <span className="text-[11px] text-slate-400 font-medium">
                                • {msg.time}
                              </span>

                              {msg.tag && (
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${tagConfig.color}`}>
                                  {renderTagIcon(msg.tag)}
                                  <span>{msg.tag}</span>
                                </span>
                              )}

                              {msg.pinned && (
                                <span className="text-[10px] font-bold text-amber-500 dark:text-amber-400 flex items-center gap-1">
                                  <PinIcon className="w-3 h-3 text-amber-500" />
                                  <span>Pinned</span>
                                </span>
                              )}
                            </div>

                            {/* Action Controls on Hover (Solid/Clean, No Blur) */}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white dark:bg-[#1a1d21] px-2 py-1 rounded-2xl border border-slate-200 dark:border-white/10 shadow-md">
                              {/* Copy */}
                              <button
                                onClick={() => handleCopyAnnouncement(msg.id, msg.message)}
                                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                                title="Copy Announcement Text"
                              >
                                {copiedMessageId === msg.id ? (
                                  <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                  </svg>
                                ) : (
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                  </svg>
                                )}
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => handleStartEdit(msg)}
                                className="p-1 rounded text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                                title="Edit Announcement"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>

                              {/* Pin */}
                              <button
                                onClick={() => handleTogglePin(msg.id)}
                                className={`p-1 rounded transition-colors cursor-pointer ${
                                  msg.pinned ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
                                }`}
                                title={msg.pinned ? 'Unpin from Top' : 'Pin to Top'}
                              >
                                <PinIcon className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteAnnouncement(msg.id)}
                                className="p-1 rounded text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                title="Delete Announcement"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Announcement Message Content */}
                          {isEditing ? (
                            <div className="mt-2 space-y-2 pl-1 sm:pl-8">
                              <textarea
                                value={editingMessageText}
                                onChange={(e) => setEditingMessageText(e.target.value)}
                                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#16181b] border border-amber-400/60 text-sm text-slate-900 dark:text-white focus:outline-none resize-none"
                                rows={3}
                              />
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => setEditingMessageId(null)}
                                  className="px-3 py-1 rounded-full text-xs font-bold text-slate-500 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleSaveEdit(msg.id)}
                                  className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow cursor-pointer"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap pl-1 sm:pl-8 font-normal">
                              {msg.message}
                            </p>
                          )}

                          {/* Reactions & Delivery Confirmation */}
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-1 sm:pl-8 text-xs">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {msg.reactions &&
                                Object.entries(msg.reactions).map(([reactionKey, count]) => (
                                  <button
                                    key={reactionKey}
                                    onClick={() => handleToggleReaction(msg.id, reactionKey)}
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                                    title="Add reaction"
                                  >
                                    {renderReactionIcon(reactionKey)}
                                    <span>{count}</span>
                                  </button>
                                ))}

                              <button
                                onClick={() => handleToggleReaction(msg.id, 'like')}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                title="Quick Like"
                              >
                                + React
                              </button>
                            </div>

                            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                              <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                              Broadcasted to {activeEvent.participantsCount} participants
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* TYPE BAR (ROUNDED RECTANGULAR, SIMPLE & CLEAN) */}
                <div className="sticky bottom-2 sm:bottom-4 z-20 w-full">
                  {/* Quick Broadcast Templates Dropdown Menu */}
                  {showTemplatesMenu && (
                    <div className="absolute bottom-full right-0 mb-2 p-3 rounded-2xl bg-white dark:bg-[#1a1d21] border border-slate-200 dark:border-slate-700 shadow-2xl z-30 animate-slide-right max-w-md w-full">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          Quick Broadcast Templates
                        </span>
                        <button
                          onClick={() => setShowTemplatesMenu(false)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                        {broadcastTemplates.map((tpl, i) => (
                          <button
                            key={i}
                            onClick={() => handleApplyTemplate(tpl)}
                            className="w-full text-left p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-amber-400/20 dark:hover:bg-amber-400/10 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{tpl.label}</div>
                              <div className="text-[11px] text-slate-500 truncate">{tpl.text}</div>
                            </div>
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shrink-0">
                              {tpl.tag}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Single Sleek Rounded Rectangular Type Bar */}
                  <form
                    onSubmit={handleSendAnnouncement}
                    className="flex items-center gap-2 p-2 sm:p-2.5 rounded-3xl bg-white dark:bg-[#202328] border border-slate-200 dark:border-white/10 shadow-lg relative"
                  >
                    {/* Compact Tag Selector Dropdown Pill */}
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowTagMenu(!showTagMenu)}
                        className="liquid-tap px-3.5 py-1.5 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 border border-slate-200/80 dark:border-white/10 transition-colors cursor-pointer"
                        title="Change Tag"
                      >
                        {renderTagIcon(selectedTag, "w-3.5 h-3.5 text-amber-500")}
                        <span>{selectedTag}</span>
                        <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {/* Tag Dropdown Menu */}
                      {showTagMenu && (
                        <div className="absolute bottom-full left-0 mb-2 w-48 p-1.5 rounded-xl bg-white dark:bg-[#1a1d21] border border-slate-200 dark:border-slate-700 shadow-2xl z-30 space-y-0.5">
                          <div className="text-[10px] font-black uppercase text-slate-400 px-2 py-1">Select Tag</div>
                          <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-0.5">
                            {allTags.map((tag) => (
                              <button
                                key={tag.label}
                                type="button"
                                onClick={() => {
                                  setSelectedTag(tag.label);
                                  setShowTagMenu(false);
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                                  selectedTag === tag.label
                                    ? 'bg-amber-400 text-slate-950 font-black'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                                }`}
                              >
                                {renderTagIcon(tag.type || tag.label, "w-3.5 h-3.5")}
                                <span>{tag.label}</span>
                              </button>
                            ))}
                          </div>

                          {/* Custom Tag Creator inside Dropdown */}
                          <div className="pt-1 border-t border-slate-200 dark:border-slate-700 mt-1">
                            {showCustomTagInput ? (
                              <div className="flex items-center gap-1 p-1">
                                <input
                                  type="text"
                                  autoFocus
                                  placeholder="Tag name..."
                                  value={customTagValue}
                                  onChange={(e) => setCustomTagValue(e.target.value)}
                                  className="w-full px-2 py-1 bg-slate-100 dark:bg-white/10 border border-amber-400 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    handleAddCustomTag(e);
                                    setShowTagMenu(false);
                                  }}
                                  className="text-[10px] font-black px-2 py-1 rounded-lg bg-amber-400 text-slate-950 cursor-pointer shrink-0"
                                >
                                  Add
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setShowCustomTagInput(true)}
                                className="w-full text-left px-2 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                              >
                                + New Custom Tag
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Integrated Textarea */}
                    <textarea
                      rows={1}
                      value={announcementText}
                      onChange={(e) => setAnnouncementText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={`Type an announcement for ${activeEvent.title}... (Enter to send)`}
                      className="flex-1 bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none resize-none px-2 py-2 min-h-[38px] max-h-32"
                    />

                    {/* Quick Templates Toggle Icon */}
                    <button
                      type="button"
                      onClick={() => setShowTemplatesMenu(!showTemplatesMenu)}
                      className="liquid-tap p-2 rounded-2xl text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                      title="Quick Templates"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </button>

                    {/* Pin Announcement Toggle Icon */}
                    <button
                      type="button"
                      onClick={() => setIsPinned(!isPinned)}
                      className={`liquid-tap p-2 rounded-2xl transition-colors cursor-pointer shrink-0 ${
                        isPinned
                          ? 'text-amber-500 bg-amber-400/15'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                      title={isPinned ? 'Pinned to top' : 'Pin to top'}
                    >
                      <PinIcon className="w-4 h-4" />
                    </button>

                    {/* Send Button */}
                    <button
                      type="submit"
                      disabled={!announcementText.trim()}
                      className={`liquid-tap h-10 px-4 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-black transition-all shrink-0 cursor-pointer ${
                        announcementText.trim()
                          ? 'bg-amber-400 hover:bg-amber-500 text-slate-950 shadow-md shadow-amber-400/30'
                          : 'bg-slate-200 dark:bg-white/10 text-slate-400 cursor-not-allowed'
                      }`}
                      title="Broadcast Announcement"
                    >
                      <span className="hidden sm:inline">Broadcast</span>
                      <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                      </svg>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WINNER SELECTION DASHBOARD */}
        {activeTab === 'winners' && (
          <div className="max-w-5xl w-full mx-auto space-y-6">
            <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Winner Selection & Awards</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Finalize judges scoring and declare verified event winners</p>
                </div>
                <button className="liquid-tap px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer">
                  Publish Winners to Feed
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { place: '1st Place Winner', prize: '₹25,000 + Trophy', team: 'Team NeuralByte', project: 'Decentralized Autonomous Mesh', medalColor: 'text-amber-400' },
                  { place: '2nd Place Winner', prize: '₹15,000 + Certificate', team: 'Team QuantumPulse', project: 'Edge AI Vision Assistant', medalColor: 'text-slate-400' },
                  { place: '3rd Place Winner', prize: '₹10,000 + Certificate', team: 'Team CyberGuard', project: 'Zero-Knowledge Campus Identity', medalColor: 'text-amber-700' }
                ].map((w, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center space-y-2">
                    <div className="flex justify-center mb-1">
                      <svg className={`w-10 h-10 ${w.medalColor}`} fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2l2.4 4.8 5.3.8-3.8 3.7.9 5.3L12 16.1l-4.8 2.5.9-5.3-3.8-3.7 5.3-.8L12 2z" />
                      </svg>
                    </div>
                    <span className="text-[10px] font-black uppercase text-amber-500">{w.place}</span>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{w.team}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{w.project}</p>
                    <div className="pt-2 text-xs font-black text-emerald-600 dark:text-emerald-400">{w.prize}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: REGISTER FORM */}
        {activeTab === 'register-form' && (
          <div className="max-w-4xl w-full mx-auto space-y-6">
            <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">Registration Forms</h2>
                <button className="liquid-tap px-4 py-2 rounded-full bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer">
                  + Create New Form
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Manage event participant registration forms, fields, and limits.</p>
              
              <div className="space-y-3">
                {events.map((evt) => (
                  <div key={evt.id} className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center">
                        {renderEventIcon(evt.iconType || evt.category, "w-5 h-5 text-amber-500")}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{evt.title}</h4>
                        <span className="text-xs text-slate-400">{evt.participantsCount} Registered • Form Status: Active</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                        Edit Form
                      </button>
                      <button className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer">
                        View Submissions
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: POST CREATOR */}
        {activeTab === 'post' && (
          <div className="max-w-3xl w-full mx-auto space-y-6">
            <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Create Campus Feed Post</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Share updates, posters, and highlights on the campus student feed.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold mb-1 text-slate-700 dark:text-slate-300">Post Title</label>
                  <input type="text" placeholder="e.g. HackHive 2026 Registrations Now Open!" className="w-full p-3 rounded-2xl bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 text-slate-700 dark:text-slate-300">Description</label>
                  <textarea rows={4} placeholder="Describe the event, registration details, eligibility..." className="w-full p-3 rounded-2xl bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm resize-none"></textarea>
                </div>
                <div className="border-2 border-dashed border-slate-300 dark:border-white/20 rounded-2xl p-6 text-center text-slate-500 hover:border-amber-400 transition-colors cursor-pointer">
                  <p className="text-xs font-bold">Drag & drop poster image, or click to browse</p>
                  <p className="text-[10px] text-slate-400 mt-1">Supports PNG, JPG up to 10MB</p>
                </div>
                <button className="liquid-tap w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-sm shadow-md cursor-pointer">
                  Publish to Student Campus Feed
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: EVENT REPORT */}
        {activeTab === 'report' && (
          <div className="max-w-5xl w-full mx-auto space-y-6">
            <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-1">Event Analytics & Reports</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Real-time statistics on registrations, student turnout, and engagement.</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center">
                  <span className="text-2xl font-black text-amber-500">604</span>
                  <p className="text-[11px] font-bold text-slate-500 mt-0.5">Total Registrations</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center">
                  <span className="text-2xl font-black text-blue-500">92%</span>
                  <p className="text-[11px] font-bold text-slate-500 mt-0.5">Attendance Rate</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center">
                  <span className="text-2xl font-black text-emerald-500">4.8/5</span>
                  <p className="text-[11px] font-bold text-slate-500 mt-0.5">Participant Rating</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center">
                  <span className="text-2xl font-black text-purple-500">5</span>
                  <p className="text-[11px] font-bold text-slate-500 mt-0.5">Active Events</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: ATTENDANCE SCANNER */}
        {activeTab === 'attendance' && (
          <div className="max-w-4xl w-full mx-auto space-y-6">
            <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-1">Student Attendance Check-In</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Scan student event badges or verify registration IDs at the entry desk.</p>

              <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-white/50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <div className="w-32 h-32 rounded-2xl bg-slate-900 flex items-center justify-center text-white text-3xl font-mono shadow-inner border border-amber-400/40">
                  <div className="w-24 h-24 border-2 border-amber-400 border-dashed rounded-xl flex items-center justify-center text-xs font-bold text-amber-400 text-center p-2">
                    QR Camera Live
                  </div>
                </div>
                <div className="space-y-3 flex-1">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Manual Check-In</h3>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Enter Student Registration ID (e.g. TCR24CS024)" className="flex-1 p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs" />
                    <button className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer">Verify</button>
                  </div>
                  <p className="text-[11px] text-slate-400">142 of 142 students checked in for HackHive 2026</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: CLUB PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-3xl w-full mx-auto space-y-6">
            <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 text-center">
              <img src={clubProfilePic} alt="Club Profile" className="w-24 h-24 rounded-full object-cover ring-4 ring-amber-400 mx-auto mb-3 shadow-lg" />
              <h2 className="text-xl font-black text-slate-900 dark:text-white">IEEE Student Branch</h2>
              <p className="text-xs font-bold text-amber-500 mt-0.5">Government Engineering College, Thrissur</p>
              <p className="text-xs text-slate-500 dark:text-slate-300 max-w-md mx-auto mt-2">
                Fostering technological innovation and excellence for the benefit of humanity. Conducting hackathons, robotics bootcamps, and technical conferences.
              </p>

              {onLogout && (
                <button
                  onClick={onLogout}
                  className="mt-6 px-6 py-2.5 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-bold text-xs border border-red-500/30 transition-all cursor-pointer"
                >
                  Sign Out of Club Admin
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* CREATE EVENT CHANNEL MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-white/60 dark:border-white/20 animate-slide-right">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Create Event Broadcast Channel</span>
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreateNewEvent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Prompt Engineering Conclave"
                  value={newEventForm.title}
                  onChange={(e) => setNewEventForm({ ...newEventForm, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={newEventForm.category}
                    onChange={(e) => setNewEventForm({ ...newEventForm, category: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="Hackathon">Hackathon</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Conference">Conference</option>
                    <option value="Bootcamp">Bootcamp</option>
                    <option value="Design">Design</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Channel Icon</label>
                  <select
                    value={newEventForm.iconType}
                    onChange={(e) => setNewEventForm({ ...newEventForm, iconType: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="lightning">Lightning (Hackathon)</option>
                    <option value="robot">Robot (Robotics / Hardware)</option>
                    <option value="globe">Globe (Web3 / AI)</option>
                    <option value="terminal">Terminal (Bootcamp / OS)</option>
                    <option value="palette">Palette (Design / UI)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Tagline / Subtitle</label>
                <input
                  type="text"
                  placeholder="e.g. Generative AI & Multi-Agent Hackathon"
                  value={newEventForm.subtitle}
                  onChange={(e) => setNewEventForm({ ...newEventForm, subtitle: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">First Announcement (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Welcome message broadcasted immediately to registered participants..."
                  value={newEventForm.initialAnnouncement}
                  onChange={(e) => setNewEventForm({ ...newEventForm, initialAnnouncement: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer"
                >
                  Create Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClubAdminHome;