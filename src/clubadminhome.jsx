import React, { useState, useEffect } from 'react';

const appLogo = '/hive_logo.png';
const clubProfilePic = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=200';

const SidebarNavigation = ({ onCreateEvent }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('announcements');

  // ALL 6 NAVIGATION TABS
  const navItemsLeft = [
    {
      id: 'announcements',
      label: 'Announcement',
      badge: '2',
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

  // ACTIVE INDEX CALCULATIONS FOR SLIDING LIQUID INDICATOR
  const desktopActiveIndex = allNavItems.findIndex(i => i.id === activeTab);
  const mobileLeftIndex = navItemsLeft.findIndex(i => i.id === activeTab);
  const mobileRightIndex = navItemsRight.findIndex(i => i.id === activeTab);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className="min-h-screen w-full bg-[#f2f4f3] dark:bg-[#2a2d32] text-slate-900 dark:text-white transition-colors duration-300 p-4 font-sans">
      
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
          background: rgba(255, 255, 255, 0.85);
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
        
        {/* DESKTOP CREATE EVENT BUTTON (PLACED BETWEEN LOGO & SIDEBAR) */}
        <button
          onClick={onCreateEvent}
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
                  onClick={() => setActiveTab(item.id)}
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
      {/* DESKTOP BOTTOM-LEFT FIXED CONTROLS (THEME TOGGLE + CLUB PROFILE) */}
<div className={`hidden md:flex fixed left-4 bottom-4 z-30 flex-col gap-2 transition-all duration-300 ${isCollapsed ? 'w-14' : 'w-60'}`}>
  <div className="glass-card rounded-3xl p-2 shadow-xl flex flex-col gap-2">
    
    {/* WORKING THEME TOGGLE BUTTON */}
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
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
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

      {/* MOBILE SPLIT DOWNBAR WITH CENTER CREATE EVENT BUTTON */}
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
                onClick={() => setActiveTab(item.id)}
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
          onClick={onCreateEvent}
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
                onClick={() => setActiveTab(item.id)}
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

    </div>
  );
};

export default SidebarNavigation;