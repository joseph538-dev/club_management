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
    console.log('Logging in to hive with:', studentId, password);
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-black transition-colors duration-300 relative">
      
      {/* THEME TOGGLE BUTTON */}
      <button
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="absolute top-6 right-6 z-50 p-2.5 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-amber-400 shadow-sm hover:ring-2 ring-amber-400 transition-all duration-200"
        aria-label="Toggle Dark Mode"
      >
        {isDarkMode ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
          </svg>
        )}
      </button>

      {/* LEFT PANEL - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-100 via-white to-slate-50 dark:from-black dark:via-black dark:to-black p-12 flex-col justify-between relative overflow-hidden transition-colors duration-300">
        
        {/* Decorative Background Patterns */}
        <div className="absolute inset-0 opacity-[0.05] dark:opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(currentColor 0.5px, transparent 0.5px)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }}></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-400 opacity-[0.15] dark:opacity-[0.08] rounded-full blur-3xl translate-x-[-30%] translate-y-[30%]"></div>
        
        {/* TOP SECTION: Logo side-by-side & Heading */}
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-10">
            <img src="/hive_logo.png" alt="hive logo" className="h-25 w-auto object-contain drop-shadow-md" />
            <span className="text-slate-900 dark:text-white text-4xl font-extrabold tracking-tight transition-colors">Hive</span>
          </div>
        </div>
        
        {/* MIDDLE SECTION */}
        <div className="relative z-10 flex-1 flex flex-col justify-center -translate-y-12">
          <h1 className="text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight max-w-lg transition-colors">
            Connect your campus. <br />
            Manage your <span className="text-amber-500 dark:text-amber-400">hive</span>.
          </h1>

          <p className="mt-6 text-lg text-slate-600 dark:text-slate-300 max-w-md font-light leading-relaxed transition-colors border-l-4 border-amber-400 pl-5">
            The unified platform for college clubs—streamlining event permissions, registration forms, and campus announcements.
          </p>
        </div>

        {/* BOTTOM SECTION: Footer */}
        <div className="relative z-10 text-slate-500 text-sm font-medium transition-colors">
          © {new Date().getFullYear()} hive technologies. All rights reserved.
        </div>
      </div>

      {/* RIGHT PANEL - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 sm:px-12 xl:px-24 pt-20 lg:pt-12 bg-white dark:bg-black transition-colors duration-300">
        
        {/* Mobile Header */}
        <div className="lg:hidden flex flex-col items-center mb-10 mt-4">
          <img src="/hive_logo.png" alt="hive logo" className="h-20 w-auto object-contain mb-4 drop-shadow-sm" />
          <h2 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">Hive</h2>
        </div>

        <div className="mx-auto w-full max-w-sm lg:max-w-md">
          <div className="mb-8 text-left">
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Student Login
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
              Enter your credentials to access the hive portal.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="studentId" className="block text-sm font-semibold leading-6 text-slate-900 dark:text-slate-200">
                Student Registration ID
              </label>
              <div className="mt-2">
                <input
                  id="studentId"
                  name="studentId"
                  type="text"
                  required
                  placeholder="e.g. TCR24CS024"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="block w-full rounded-xl border-0 py-3.5 px-4 text-slate-950 dark:text-white bg-slate-50 dark:bg-slate-900 shadow-inner ring-1 ring-inset ring-slate-200 dark:ring-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-inset focus:ring-amber-400 dark:focus:ring-amber-500 sm:text-sm sm:leading-6 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-semibold leading-6 text-slate-900 dark:text-slate-200">
                  Password
                </label>
                <div className="text-sm">
                  <a href="#" className="font-semibold text-slate-600 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 transition-colors">
                    Forgot password?
                  </a>
                </div>
              </div>
              <div className="mt-2">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border-0 py-3.5 px-4 text-slate-950 dark:text-white bg-slate-50 dark:bg-slate-900 shadow-inner ring-1 ring-inset ring-slate-200 dark:ring-slate-800 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-inset focus:ring-amber-400 dark:focus:ring-amber-500 sm:text-sm sm:leading-6 transition-all"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="flex w-full justify-center rounded-xl bg-amber-400 dark:bg-amber-500 px-3 py-4 text-sm font-extrabold leading-6 text-slate-950 shadow-amber-900/10 shadow-lg hover:bg-amber-500 dark:hover:bg-amber-400 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 transition-all duration-200"
              >
                Sign in to hive
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;