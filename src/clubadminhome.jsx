import { useState, useEffect } from 'react';

const ClubAdminHome = ({ admin, onLogout }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Modal States: 'closed' | 'open' | 'closing'
  const [createModalState, setCreateModalState] = useState('closed');
  const [profileModalState, setProfileModalState] = useState('closed');
  const [editProfileModalState, setEditProfileModalState] = useState('closed');
  const [passwordModalState, setPasswordModalState] = useState('closed');

  // Club Admin Profile Information
  const [clubAdminInfo, setClubAdminInfo] = useState({
    clubName: admin?.clubName || 'IEEE Student Branch',
    clubCode: 'IEEE-SB-GECT',
    adminName: admin?.name || 'Devan',
    profilePic: admin?.profilePic || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    clubLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100'
  });

  // Editable Profile Form State
  const [editProfileForm, setEditProfileForm] = useState({
    clubName: clubAdminInfo.clubName,
    clubLogo: clubAdminInfo.clubLogo
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Mock Data: Active Events
  const [activeEvents] = useState([
    {
      id: 'act-1',
      title: 'HackHive 2026 - 24hr Hackathon',
      date: 'Tomorrow, 9:00 AM',
      venue: 'Main Auditorium',
      registeredCount: 142,
      status: 'Live Registration',
      bannerBg: 'from-amber-500 to-orange-600'
    }
  ]);

  // Mock Data: Requested Events
  const [requestedEvents, setRequestedEvents] = useState([
    {
      id: 'req-1',
      title: 'AI & Neural Networks Hands-On Workshop',
      submittedDate: 'Submitted 2 days ago',
      requestedDate: 'Oct 12, 2026',
      status: 'Pending Staff Advisor Approval',
      venue: 'CS Lab 1'
    },
    {
      id: 'req-2',
      title: 'Annual TechFest Flagship Keynote',
      submittedDate: 'Submitted 5 days ago',
      requestedDate: 'Nov 05, 2026',
      status: 'Venue Permission Granted',
      venue: 'Auditorium'
    }
  ]);

  // Mock Data: Conducted Events
  const [conductedEvents] = useState([
    {
      id: 'past-1',
      title: 'Web3 & Decentralized Web Summit',
      subTitle: '2026 Edition • 120 Attendees',
      date: 'Aug 12, 2026',
      attendees: 120
    },
    {
      id: 'past-2',
      title: 'Git & Open Source Contribution Bootcamp',
      subTitle: 'FOSS Alliance • 85 Attendees',
      date: 'July 28, 2026',
      attendees: 85
    },
    {
      id: 'past-3',
      title: 'RISC-V Microarchitecture Seminar',
      subTitle: 'Hardware Chapter • 60 Attendees',
      date: 'May 14, 2026',
      attendees: 60
    },
    {
      id: 'past-4',
      title: 'StackOnam Hackathon 2025',
      subTitle: 'Onam Flagship • 210 Attendees',
      date: 'Sept 05, 2025',
      attendees: 210
    }
  ]);

  // Form State for Creating New Event
  const [newEventForm, setNewEventForm] = useState({
    title: '',
    date: '',
    venue: '',
    description: '',
    capacity: ''
  });

  // Dark Mode Sync
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Modal Handlers
  const handleOpenCreateModal = () => setCreateModalState('open');
  const handleCloseCreateModal = () => {
    setCreateModalState('closing');
    setTimeout(() => setCreateModalState('closed'), 280);
  };

  const handleOpenProfileModal = () => setProfileModalState('open');
  const handleCloseProfileModal = () => {
    setProfileModalState('closing');
    setTimeout(() => setProfileModalState('closed'), 280);
  };

  const handleOpenEditProfileModal = () => setEditProfileModalState('open');
  const handleCloseEditProfileModal = () => {
    setEditProfileModalState('closing');
    setTimeout(() => setEditProfileModalState('closed'), 250);
  };

  const handleOpenPasswordModal = () => setPasswordModalState('open');
  const handleClosePasswordModal = () => {
    setPasswordModalState('closing');
    setTimeout(() => setPasswordModalState('closed'), 250);
  };

  const handleCreateEventSubmit = (e) => {
    e.preventDefault();
    if (!newEventForm.title) return;

    const created = {
      id: `req-${Date.now()}`,
      title: newEventForm.title,
      submittedDate: 'Submitted Just Now',
      requestedDate: newEventForm.date || 'TBD',
      status: 'Pending Principal Approval',
      venue: newEventForm.venue || 'TBD'
    };

    setRequestedEvents([created, ...requestedEvents]);
    setNewEventForm({ title: '', date: '', venue: '', description: '', capacity: '' });
    handleCloseCreateModal();
  };

  const CLASSROOM_BANNERS = [
    'https://images.unsplash.com/photo-1633167606207-d840b5070fc2?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800'
  ];

  const getBannerImage = (evt, index) => {
    return evt.bannerImage || CLASSROOM_BANNERS[index % CLASSROOM_BANNERS.length];
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-[#36393E] text-slate-900 dark:text-white transition-colors duration-300 pb-24">

      {/* DYNAMIC MORPH KEYFRAMES */}
      <style>{`
        @keyframes liquidDeform {
          0% { transform: scale(1, 1); }
          30% { transform: scale(1.02, 0.98); }
          60% { transform: scale(0.99, 1.01); }
          100% { transform: scale(1, 1); }
        }

        /* Profile Button Morph (Originates from Top-Left Header) */
        @keyframes profileMorphIn {
          0% {
            opacity: 0.15;
            transform: translate(-30vw, -40vh) scale(0.18);
            border-radius: 9999px;
            filter: blur(4px);
          }
          75% {
            opacity: 1;
            transform: translate(0, 0) scale(1.02);
            border-radius: 1.5rem;
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
            border-radius: 1.5rem;
          }
        }

        @keyframes profileMorphOut {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
            border-radius: 1.5rem;
          }
          100% {
            opacity: 0;
            transform: translate(-30vw, -40vh) scale(0.18);
            border-radius: 9999px;
            filter: blur(4px);
          }
        }

        /* Create Event Button Morph (Desktop: Top Main / Mobile: Bottom-Right Floating Button) */
        @keyframes createMorphInDesktop {
          0% {
            opacity: 0.15;
            transform: translate(-25vw, -28vh) scale(0.18);
            border-radius: 9999px;
            filter: blur(4px);
          }
          75% {
            opacity: 1;
            transform: translate(0, 0) scale(1.02);
            border-radius: 1.5rem;
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
            border-radius: 1.5rem;
          }
        }

        @keyframes createMorphOutDesktop {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
            border-radius: 1.5rem;
          }
          100% {
            opacity: 0;
            transform: translate(-25vw, -28vh) scale(0.18);
            border-radius: 9999px;
            filter: blur(4px);
          }
        }

        @keyframes createMorphInMobile {
          0% {
            opacity: 0.15;
            transform: translate(35vw, 38vh) scale(0.18);
            border-radius: 9999px;
            filter: blur(4px);
          }
          75% {
            opacity: 1;
            transform: translate(0, 0) scale(1.02);
            border-radius: 1.5rem;
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
            border-radius: 1.5rem;
          }
        }

        @keyframes createMorphOutMobile {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
            border-radius: 1.5rem;
          }
          100% {
            opacity: 0;
            transform: translate(35vw, 38vh) scale(0.18);
            border-radius: 9999px;
            filter: blur(4px);
          }
        }

        @keyframes backdropFadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }

        @keyframes backdropFadeOut {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }

        .liquid-tap { transition: transform 0.15s ease-out; }
        .liquid-tap:active { animation: liquidDeform 0.25s cubic-bezier(0.25, 1, 0.5, 1); }

        .anim-profile-in { animation: profileMorphIn 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-profile-out { animation: profileMorphOut 0.28s cubic-bezier(0.4, 0, 1, 1) forwards; }

        @media (min-width: 768px) {
          .anim-create-in { animation: createMorphInDesktop 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .anim-create-out { animation: createMorphOutDesktop 0.28s cubic-bezier(0.4, 0, 1, 1) forwards; }
        }
        @media (max-width: 767px) {
          .anim-create-in { animation: createMorphInMobile 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .anim-create-out { animation: createMorphOutMobile 0.28s cubic-bezier(0.4, 0, 1, 1) forwards; }
        }

        .anim-fade-in { animation: backdropFadeIn 0.25s ease-out forwards; }
        .anim-fade-out { animation: backdropFadeOut 0.25s ease-in forwards; }
      `}</style>

      {/* FIXED STICKY TOP BAR */}
      <header className="sticky top-0 z-40 p-4 max-w-7xl mx-auto flex items-center justify-between pointer-events-none">
        {/* TOP PROFILE BUTTON */}
        <button
          onClick={handleOpenProfileModal}
          className={`liquid-tap pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-3 cursor-pointer transition-all duration-300 ${
            profileModalState !== 'closed' ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'
          }`}
        >
          <img 
            src={clubAdminInfo.clubLogo} 
            alt={clubAdminInfo.clubName} 
            className="w-8 h-8 rounded-full object-cover ring-2 ring-amber-400 shrink-0" 
          />
          <span className="font-black text-sm sm:text-base tracking-tight">{clubAdminInfo.clubName}</span>
        </button>

        <div className="liquid-tap pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-1.5 rounded-full shadow-sm flex items-center gap-2">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-full text-slate-700 dark:text-amber-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Toggle Theme"
          >
            {isDarkMode ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            )}
          </button>

          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 rounded-full text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* MAIN SCROLLABLE CONTENT */}
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">

        {/* CREATE EVENT BUTTON (DESKTOP ONLY) */}
        <div className="hidden md:block">
          <button
            onClick={handleOpenCreateModal}
            className={`liquid-tap flex items-center gap-2.5 bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 px-5 py-2.5 rounded-full font-black text-sm sm:text-base border border-amber-300/60 shadow-[0_8px_25px_rgba(245,158,11,0.35)] dark:shadow-[0_8px_25px_rgba(245,158,11,0.25)] transition-all duration-300 cursor-pointer ${
              createModalState !== 'closed' ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'
            }`}
          >
            <svg className="w-5 h-5 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create Event</span>
          </button>
        </div>

        {/* SECTION 1: ACTIVE EVENTS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="liquid-tap inline-flex items-center bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-sm">
              <h2 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Active Events
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Live & Upcoming</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {activeEvents.map((evt) => (
              <div 
                key={evt.id} 
                className="liquid-tap group bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between hover:border-amber-400 transition-all duration-300"
              >
                <div className="relative h-32 p-4 bg-slate-900 overflow-hidden flex flex-col justify-between">
                  <div className="absolute inset-0 bg-gradient-to-tr from-amber-600 to-orange-600 opacity-80"></div>
                  <div className="relative z-10 flex justify-between items-start">
                    <span className="text-[10px] font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full shadow">
                      {evt.status}
                    </span>
                    <span className="text-xs font-bold text-white bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-md">
                      {evt.registeredCount} Reg
                    </span>
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-extrabold text-white text-base leading-tight truncate">{evt.title}</h3>
                    <p className="text-[11px] text-slate-200 truncate mt-0.5">{evt.date} • {evt.venue}</p>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-end space-y-2">
                  <button className="w-full text-center bg-amber-400 dark:bg-amber-500 text-slate-950 font-bold py-2 rounded-full text-xs hover:bg-amber-500 transition-colors shadow-sm cursor-pointer">
                    Manage
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: REQUESTED EVENTS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="liquid-tap inline-flex items-center bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-sm">
              <h2 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                Requested Events
                <span className="text-xs bg-amber-400/20 text-amber-600 dark:text-amber-400 font-extrabold px-2 py-0.5 rounded-full">
                  {requestedEvents.length}
                </span>
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Approval Workflow</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {requestedEvents.map((req) => (
              <div 
                key={req.id} 
                className="liquid-tap group bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between hover:border-amber-400 transition-all duration-300"
              >
                <div className="relative h-32 p-4 bg-slate-900 overflow-hidden flex flex-col justify-between">
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-800 to-slate-700 opacity-90"></div>
                  <div className="relative z-10 flex justify-between items-start">
                    <span className="text-[10px] font-extrabold bg-amber-400/20 border border-amber-400/30 text-amber-300 px-2 py-0.5 rounded-full backdrop-blur-md truncate max-w-[90%]">
                      {req.status}
                    </span>
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-extrabold text-white text-base leading-tight truncate">{req.title}</h3>
                    <p className="text-[11px] text-slate-300 truncate mt-0.5">Proposed: {req.requestedDate}</p>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div>Venue: <span className="font-bold text-slate-900 dark:text-white">{req.venue}</span></div>
                    <div className="text-[11px] text-slate-400">{req.submittedDate}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: CONDUCTED EVENTS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="liquid-tap inline-flex items-center bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-sm">
              <h2 className="text-base sm:text-lg font-black tracking-tight">Conducted Events</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {conductedEvents.map((evt, index) => (
              <div 
                key={evt.id}
                className="liquid-tap group bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between hover:border-amber-400 transition-all duration-300"
              >
                <div className="relative h-32 p-4 bg-slate-900 overflow-hidden flex flex-col justify-between">
                  <img 
                    src={getBannerImage(evt, index)} 
                    alt={evt.title} 
                    className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"></div>
                  <div className="relative z-10 flex justify-between items-start">
                    <span className="text-[10px] font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full shadow">
                      {evt.date}
                    </span>
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-extrabold text-white text-base leading-tight truncate">{evt.title}</h3>
                    <p className="text-[11px] text-slate-300 truncate mt-0.5">{evt.subTitle}</p>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-end space-y-3">
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    Total Attendance: <span className="font-extrabold text-slate-900 dark:text-white">{evt.attendees}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* FLOATING CREATE EVENT BUTTON (MOBILE ONLY) */}
      <div className="md:hidden fixed bottom-6 right-6 z-50">
        <button
          onClick={handleOpenCreateModal}
          className={`liquid-tap bg-amber-400 dark:bg-amber-500 text-slate-950 px-5 py-3.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_20px_rgba(0,0,0,0.25)] flex items-center gap-2.5 font-black text-sm border border-amber-300/60 transition-all duration-300 cursor-pointer ${
            createModalState !== 'closed' ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
          </svg>
          <span>Create Event</span>
        </button>
      </div>

      {/* CREATE EVENT MODAL */}
      {createModalState !== 'closed' && (
        <div 
          onClick={handleCloseCreateModal}
          className={`fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 ${
            createModalState === 'closing' ? 'anim-fade-out' : 'anim-fade-in'
          }`}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className={`bg-white/90 dark:bg-[#36393E]/90 backdrop-blur-2xl w-full max-w-md rounded-3xl border border-white/60 dark:border-white/20 p-6 space-y-5 shadow-2xl ${
              createModalState === 'closing' ? 'anim-create-out' : 'anim-create-in'
            }`}
          >
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <div>
                <h3 className="font-black text-lg">Request New Event</h3>
                <p className="text-xs text-amber-500 font-bold">{clubAdminInfo.clubName}</p>
              </div>
              <button 
                onClick={handleCloseCreateModal}
                className="liquid-tap text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEventSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Event Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Hackathon 2026"
                  value={newEventForm.title}
                  onChange={(e) => setNewEventForm({ ...newEventForm, title: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Proposed Date</label>
                  <input
                    type="date"
                    required
                    value={newEventForm.date}
                    onChange={(e) => setNewEventForm({ ...newEventForm, date: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Target Venue</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS Lab 2"
                    value={newEventForm.venue}
                    onChange={(e) => setNewEventForm({ ...newEventForm, venue: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Brief Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe the objective and requirements..."
                  value={newEventForm.description}
                  onChange={(e) => setNewEventForm({ ...newEventForm, description: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 text-slate-950 font-extrabold py-3 rounded-full hover:bg-amber-500 transition-colors text-sm shadow-md cursor-pointer"
                >
                  Submit Event Proposal
                </button>
                <button
                  type="button"
                  onClick={handleCloseCreateModal}
                  className="liquid-tap px-5 py-3 rounded-full bg-black/5 dark:bg-white/10 font-bold text-sm hover:bg-black/10 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROFILE MODAL */}
      {profileModalState !== 'closed' && (
        <div 
          onClick={handleCloseProfileModal}
          className={`fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 ${
            profileModalState === 'closing' ? 'anim-fade-out' : 'anim-fade-in'
          }`}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className={`bg-white/90 dark:bg-[#36393E]/90 backdrop-blur-2xl w-full max-w-sm rounded-3xl border border-white/60 dark:border-white/20 p-6 space-y-6 shadow-2xl ${
              profileModalState === 'closing' ? 'anim-profile-out' : 'anim-profile-in'
            }`}
          >
            <div className="flex justify-between items-center border-b border-slate-200/60 dark:border-white/10 pb-3">
              <h3 className="font-black text-base">Club Admin Profile</h3>
              <button 
                onClick={handleCloseProfileModal}
                className="liquid-tap text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-full cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative group">
                <img 
                  src={clubAdminInfo.clubLogo} 
                  alt={clubAdminInfo.clubName} 
                  className="w-20 h-20 rounded-full object-cover ring-4 ring-amber-400 shadow-md"
                />
                <button
                  onClick={() => {
                    setEditProfileForm({ clubName: clubAdminInfo.clubName, clubLogo: clubAdminInfo.clubLogo });
                    handleOpenEditProfileModal();
                  }}
                  className="absolute bottom-0 right-0 bg-amber-400 text-slate-950 p-1.5 rounded-full shadow hover:scale-110 transition-transform cursor-pointer"
                  title="Edit Profile Picture"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </div>
              <div>
                <h4 className="font-black text-lg text-slate-900 dark:text-white">{clubAdminInfo.clubName}</h4>
                <p className="text-xs text-amber-500 font-bold">{clubAdminInfo.clubCode}</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={() => {
                  setEditProfileForm({ clubName: clubAdminInfo.clubName, clubLogo: clubAdminInfo.clubLogo });
                  handleOpenEditProfileModal();
                }}
                className="liquid-tap w-full bg-white/50 dark:bg-white/[0.08] backdrop-blur-xl border border-slate-200/60 dark:border-white/10 px-5 py-3 rounded-2xl flex items-center justify-between font-bold text-sm text-slate-800 dark:text-slate-100 hover:border-amber-400 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  Edit Profile
                </span>
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>

              <button
                onClick={handleOpenPasswordModal}
                className="liquid-tap w-full bg-white/50 dark:bg-white/[0.08] backdrop-blur-xl border border-slate-200/60 dark:border-white/10 px-5 py-3 rounded-2xl flex items-center justify-between font-bold text-sm text-slate-800 dark:text-slate-100 hover:border-amber-400 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  Edit Password
                </span>
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>

              {onLogout && (
                <button
                  onClick={() => {
                    handleCloseProfileModal();
                    onLogout();
                  }}
                  className="liquid-tap w-full bg-red-500/10 border border-red-500/20 px-5 py-3 rounded-2xl flex items-center justify-between font-bold text-sm text-red-500 hover:bg-red-500/20 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Sign Out / Log Out
                  </span>
                  <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE SUB-MODAL */}
      {editProfileModalState !== 'closed' && (
        <div 
          onClick={handleCloseEditProfileModal}
          className={`fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4 ${
            editProfileModalState === 'closing' ? 'anim-fade-out' : 'anim-fade-in'
          }`}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className={`bg-white/90 dark:bg-[#36393E]/90 backdrop-blur-2xl w-full max-w-sm rounded-3xl border border-white/60 dark:border-white/20 p-6 space-y-4 shadow-2xl ${
              editProfileModalState === 'closing' ? 'anim-profile-out' : 'anim-profile-in'
            }`}
          >
            <h3 className="font-black text-base">Edit Profile Information</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              setClubAdminInfo({ ...clubAdminInfo, clubName: editProfileForm.clubName, clubLogo: editProfileForm.clubLogo });
              handleCloseEditProfileModal();
            }} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Club Name</label>
                <input
                  type="text"
                  required
                  value={editProfileForm.clubName}
                  onChange={(e) => setEditProfileForm({ ...editProfileForm, clubName: e.target.value })}
                  className="w-full mt-1 px-4 py-2 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Profile Image URL</label>
                <input
                  type="url"
                  required
                  value={editProfileForm.clubLogo}
                  onChange={(e) => setEditProfileForm({ ...editProfileForm, clubLogo: e.target.value })}
                  className="w-full mt-1 px-4 py-2 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>
              <div className="pt-2 flex gap-2">
                <button type="submit" className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 text-slate-950 font-bold py-2.5 rounded-full text-xs cursor-pointer">
                  Save Changes
                </button>
                <button type="button" onClick={handleCloseEditProfileModal} className="liquid-tap px-4 py-2.5 rounded-full bg-black/5 dark:bg-white/10 font-bold text-xs cursor-pointer">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD SUB-MODAL */}
      {passwordModalState !== 'closed' && (
        <div 
          onClick={handleClosePasswordModal}
          className={`fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4 ${
            passwordModalState === 'closing' ? 'anim-fade-out' : 'anim-fade-in'
          }`}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className={`bg-white/90 dark:bg-[#36393E]/90 backdrop-blur-2xl w-full max-w-sm rounded-3xl border border-white/60 dark:border-white/20 p-6 space-y-4 shadow-2xl ${
              passwordModalState === 'closing' ? 'anim-profile-out' : 'anim-profile-in'
            }`}
          >
            <h3 className="font-black text-base">Change Password</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              handleClosePasswordModal();
              setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            }} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Current Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full mt-1 px-4 py-2 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">New Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full mt-1 px-4 py-2 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                />
              </div>
              <div className="pt-2 flex gap-2">
                <button type="submit" className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 text-slate-950 font-bold py-2.5 rounded-full text-xs cursor-pointer">
                  Update Password
                </button>
                <button type="button" onClick={handleClosePasswordModal} className="liquid-tap px-4 py-2.5 rounded-full bg-black/5 dark:bg-white/10 font-bold text-xs cursor-pointer">
                  Cancel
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