import { useState, useEffect } from 'react';

const ClubAdminHome = ({ admin, onLogout }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Club Admin Profile Information
  const [clubAdminInfo] = useState({
    clubName: admin?.clubName || 'IEEE Student Branch',
    clubCode: 'IEEE-SB-GECT',
    adminName: admin?.name || 'Devan',
    profilePic: admin?.profilePic || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    clubLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100'
  });

  // Mock Data: Active Events (Due soon)
  const [activeEvents, setActiveEvents] = useState([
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

  // Mock Data: Requested Events (Class learning tools / Approvals)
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

  // Mock Data: Conducted Events (Google Classroom Style Tiles)
  const [conductedEvents, setConductedEvents] = useState([
    {
      id: 'past-1',
      title: 'Web3 & Decentralized Web Summit',
      subTitle: '2026 Edition • 120 Attendees',
      date: 'Aug 12, 2026',
      bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600',
      bgColor: 'bg-emerald-600',
      attendees: 120
    },
    {
      id: 'past-2',
      title: 'Git & Open Source Contribution Bootcamp',
      subTitle: 'FOSS Alliance • 85 Attendees',
      date: 'July 28, 2026',
      bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=600',
      bgColor: 'bg-indigo-600',
      attendees: 85
    },
    {
      id: 'past-3',
      title: 'RISC-V Microarchitecture Seminar',
      subTitle: 'Hardware Chapter • 60 Attendees',
      date: 'May 14, 2026',
      bannerImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600',
      bgColor: 'bg-purple-600',
      attendees: 60
    },
    {
      id: 'past-4',
      title: 'StackOnam Hackathon 2025',
      subTitle: 'Onam Flagship • 210 Attendees',
      date: 'Sept 05, 2025',
      bannerImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
      bgColor: 'bg-rose-600',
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
    setShowCreateModal(false);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-[#36393E] text-slate-900 dark:text-white transition-colors duration-300 pb-28">
      
      {/* LIQUID ANIMATION CSS STYLES */}
      <style>{`
        @keyframes liquidDeform {
          0% { transform: scale(1, 1); }
          30% { transform: scale(1.1, 0.9); }
          60% { transform: scale(0.92, 1.08); }
          100% { transform: scale(1, 1); }
        }
        .liquid-tap {
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .liquid-tap:active {
          animation: liquidDeform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>

      {/* TOP HEADER BAR (CLUB NAME & PROFILE PIC) */}
      <header className="sticky top-0 z-40 p-4 max-w-7xl mx-auto flex items-center justify-between pointer-events-none">
        
        {/* TOP LEFT: CLUB ADMIN NAME & LOGO BUBBLE */}
        <div className="liquid-tap pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-3">
          <img 
            src={clubAdminInfo.clubLogo} 
            alt={clubAdminInfo.clubName} 
            className="w-9 h-9 rounded-full object-cover ring-2 ring-amber-400 shrink-0" 
          />
          <div className="min-w-0 pr-1">
            <h1 className="font-black text-sm sm:text-base leading-tight truncate">{clubAdminInfo.clubName}</h1>
            <p className="text-[11px] font-bold text-amber-500 truncate leading-tight">Admin: {clubAdminInfo.adminName}</p>
          </div>
        </div>

        {/* TOP RIGHT: THEME TOGGLE & PROFILE BUBBLE */}
        <div className="liquid-tap pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-1.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-2">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-full text-slate-700 dark:text-amber-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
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

          <div className="relative">
            <img 
              src={clubAdminInfo.profilePic} 
              alt="Admin Profile" 
              className="w-8 h-8 rounded-full object-cover ring-2 ring-amber-400" 
            />
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 rounded-full text-red-500 hover:bg-red-500/10 transition-colors"
              title="Sign Out"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* DASHBOARD MAIN CONTENT */}
      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
        
        {/* SECTION 1: ACTIVE EVENTS (GOOGLE CLASSROOM "DUE SOON" ANALOG) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="liquid-tap inline-flex items-center bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)]">
              <h2 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Active Events
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Live & Upcoming</span>
          </div>

          <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-3xl p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)]">
            {activeEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeEvents.map((evt) => (
                  <div 
                    key={evt.id} 
                    className="liquid-tap p-5 rounded-2xl bg-white/60 dark:bg-black/20 border border-white/80 dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-black uppercase text-amber-500 tracking-wider">{evt.status}</span>
                        <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold px-2.5 py-1 rounded-full">
                          {evt.registeredCount} Registered
                        </span>
                      </div>
                      <h3 className="text-lg font-black mt-2 text-slate-900 dark:text-white leading-snug">{evt.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-semibold">{evt.date} • {evt.venue}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/50 dark:border-white/10">
                      <button className="flex-1 text-center bg-amber-400 dark:bg-amber-500 text-slate-950 font-bold py-2.5 rounded-full text-xs hover:bg-amber-500 transition-colors">
                        Manage Registrations
                      </button>
                      <button className="px-4 py-2.5 rounded-full bg-black/5 dark:bg-white/10 font-bold text-xs hover:bg-black/10 transition-colors">
                        Announce
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm font-semibold">
                You don't have any active events scheduled right now.
              </div>
            )}
          </div>
        </section>

        {/* SECTION 2: REQUESTED EVENTS (GOOGLE CLASSROOM "CLASS LEARNING TOOLS" ANALOG) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="liquid-tap inline-flex items-center bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)]">
              <h2 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                Requested Events
                <span className="text-xs bg-amber-400/20 text-amber-600 dark:text-amber-400 font-extrabold px-2 py-0.5 rounded-full">
                  {requestedEvents.length}
                </span>
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Approval Workflow</span>
          </div>

          <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-3xl p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)]">
            {requestedEvents.length > 0 ? (
              <div className="space-y-3">
                {requestedEvents.map((req) => (
                  <div 
                    key={req.id} 
                    className="liquid-tap p-4 sm:p-5 rounded-2xl bg-white/60 dark:bg-black/20 border border-white/80 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-amber-500">{req.submittedDate}</span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{req.venue}</span>
                      </div>
                      <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{req.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">Proposed Date: {req.requestedDate}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-bold bg-amber-400/10 border border-amber-400/30 text-amber-600 dark:text-amber-400 px-3.5 py-1.5 rounded-full">
                        {req.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm font-semibold">
                You don't have any assigned class learning tools or pending requested events.
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: CONDUCTED / PAST EVENTS (GOOGLE CLASSROOM "CLASSES" TILES GRID) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="liquid-tap inline-flex items-center bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)]">
              <h2 className="text-base sm:text-lg font-black tracking-tight">Conducted Events</h2>
            </div>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="liquid-tap text-xs font-extrabold text-amber-500 hover:text-amber-600 flex items-center gap-1"
            >
              + Add Event
            </button>
          </div>

          {/* CLASSROOM-STYLE TILES GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {conductedEvents.map((evt) => (
              <div 
                key={evt.id}
                className="liquid-tap group bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-3xl overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col justify-between hover:border-amber-400 transition-all duration-300"
              >
                {/* CLASSROOM TOP HEADER BANNER */}
                <div className="relative h-32 p-4 bg-slate-900 overflow-hidden flex flex-col justify-between">
                  <img 
                    src={evt.bannerImage} 
                    alt={evt.title} 
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"></div>

                  <div className="relative z-10 flex justify-between items-start">
                    <span className="text-[10px] font-extrabold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full shadow">
                      {evt.date}
                    </span>
                    <button className="text-white/80 hover:text-white p-1">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
                    </button>
                  </div>

                  <div className="relative z-10 pr-10">
                    <h3 className="font-extrabold text-white text-base leading-tight truncate">{evt.title}</h3>
                    <p className="text-[11px] text-slate-300 truncate mt-0.5">{evt.subTitle}</p>
                  </div>

                  {/* OVERLAPPING AVATAR BADGE */}
                  <div className="absolute bottom-2 right-3 z-10 w-11 h-11 rounded-full border-2 border-white dark:border-slate-800 bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-md">
                    {clubAdminInfo.clubName.charAt(0)}
                  </div>
                </div>

                {/* CLASSROOM INNER BODY AREA */}
                <div className="p-4 flex-1 flex flex-col justify-end space-y-3 min-h-[80px]">
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    Total Attendance: <span className="font-extrabold text-slate-900 dark:text-white">{evt.attendees}</span>
                  </div>
                </div>

                {/* CLASSROOM BOTTOM FOOTER ACTIONS */}
                <div className="px-4 py-3 border-t border-white/40 dark:border-white/10 flex items-center justify-end gap-3 text-slate-600 dark:text-slate-300">
                  <button title="View Attendance" className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                  </button>
                  <button title="Event Resources & Certificates" className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </button>
                  <button title="More Options" className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* FLOATING CREATE EVENT LIQUID GLASS BUTTON (BOTTOM RIGHT) */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setShowCreateModal(true)}
          className="liquid-tap bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 px-5 py-3.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_12px_32px_rgba(245,158,11,0.4)] flex items-center gap-2.5 font-black text-sm border border-amber-300/60 transition-all cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
          </svg>
          <span>Create Event</span>
        </button>
      </div>

      {/* CREATE NEW EVENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white/90 dark:bg-[#36393E]/90 backdrop-blur-2xl w-full max-w-md rounded-3xl border border-white/60 dark:border-white/20 p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <div>
                <h3 className="font-black text-lg">Request New Event</h3>
                <p className="text-xs text-amber-500 font-bold">{clubAdminInfo.clubName}</p>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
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
                  className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 text-slate-950 font-extrabold py-3 rounded-full hover:bg-amber-500 transition-colors text-sm shadow-md"
                >
                  Submit Event Proposal
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="liquid-tap px-5 py-3 rounded-full bg-black/5 dark:bg-white/10 font-bold text-sm hover:bg-black/10 transition-colors"
                >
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