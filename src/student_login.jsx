import React, { useState, useEffect } from 'react';

const StudentLogin = () => {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLogin = (e) => {
    e.preventDefault();
    console.log('Logging in to Hive with:', studentId, password);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-black transition-colors duration-300 relative overflow-hidden">
      
      {/* THEME TOGGLE BUTTON */}
      <button
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="absolute top-6 right-6 z-50 p-3 rounded-full bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/10 text-slate-700 dark:text-amber-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_8px_24px_rgba(0,0,0,0.6)] hover:scale-105 transition-all duration-200"
        aria-label="Toggle Dark Mode"
      >
        {isDarkMode ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
          </svg>
        )}
      </button>

      {/* LEFT PANEL - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-50 dark:bg-black p-12 flex-col justify-between relative overflow-hidden transition-colors duration-300">
        
        {/* Decorative Background Patterns & Ambient Glow */}
        <div className="absolute inset-0 opacity-[0.05] dark:opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(currentColor 0.5px, transparent 0.5px)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }}></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-400/20 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/20 dark:bg-amber-500/10 rounded-full blur-3xl translate-x-[-30%] translate-y-[30%] pointer-events-none"></div>
        
        {/* TOP SECTION: Logo side-by-side & Heading */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <img src="/hive_logo.png" alt="Hive logo" className="h-10 w-auto object-contain drop-shadow-md" />
            <span className="text-slate-900 dark:text-white text-4xl font-black tracking-tight transition-colors">Hive</span>
          </div>
        </div>
        
        {/* MIDDLE SECTION */}
        <div className="relative z-10 flex-1 flex flex-col justify-center -translate-y-12">
          <h1 className="text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight max-w-lg transition-colors">
            Connect your campus. <br />
            Manage your <span className="text-amber-500 dark:text-amber-400">Hive</span>.
          </h1>

          <p className="mt-6 text-lg text-slate-600 dark:text-slate-300 max-w-md font-light leading-relaxed transition-colors border-l-4 border-amber-400 pl-5">
            The unified platform for college clubs—streamlining event permissions, registration forms, and campus announcements.
          </p>
        </div>

        {/* BOTTOM SECTION: Footer */}
        <div className="relative z-10 text-slate-500 text-sm font-medium transition-colors">
          © {new Date().getFullYear()} Hive technologies. All rights reserved.
        </div>
      </div>

      {/* RIGHT PANEL - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-6 py-12 sm:px-12 xl:px-24 pt-20 lg:pt-12 bg-slate-50 dark:bg-black transition-colors duration-300 relative">
        
        {/* Ambient Glow behind Glass Card */}
        <div className="absolute w-80 h-80 bg-amber-400/20 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Mobile Header */}
        <div className="lg:hidden flex flex-col items-center mb-8 mt-2 relative z-10">
          <img src="/hive_logo.png" alt="Hive logo" className="h-16 w-auto object-contain mb-2 drop-shadow-sm" />
          <h2 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">Hive</h2>
        </div>

        {/* LIQUID GLASS FORM CONTAINER BOX */}
        <div className="mx-auto w-full max-w-sm lg:max-w-md relative z-10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/10 p-8 sm:p-10 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_12px_32px_rgba(0,0,0,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_12px_32px_rgba(0,0,0,0.7)]">
          <div className="mb-8 text-left">
            <h2 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white">
              Student Login
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 font-medium">
              Enter your credentials to access the Hive portal.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="studentId" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 ml-1">
                Student Registration ID
              </label>
              <div>
                <input
                  id="studentId"
                  name="studentId"
                  type="text"
                  required
                  placeholder="e.g. TCR24CS024"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="block w-full rounded-full border-0 py-3.5 px-5 text-slate-950 dark:text-white bg-white/60 dark:bg-slate-950/60 shadow-inner ring-1 ring-inset ring-slate-200 dark:ring-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-inset focus:ring-amber-400 dark:focus:ring-amber-500 sm:text-sm transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2 ml-1 pr-1">
                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <a href="#" className="text-xs font-bold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Forgot password?
                </a>
              </div>
              <div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-full border-0 py-3.5 px-5 text-slate-950 dark:text-white bg-white/60 dark:bg-slate-950/60 shadow-inner ring-1 ring-inset ring-slate-200 dark:ring-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-inset focus:ring-amber-400 dark:focus:ring-amber-500 sm:text-sm transition-all outline-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="flex w-full justify-center rounded-full bg-amber-400 dark:bg-amber-500 px-5 py-4 text-sm font-black text-slate-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.35)] hover:bg-amber-500 dark:hover:bg-amber-400 active:scale-[0.98] transition-all duration-200"
              >
                Sign in to Hive
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;