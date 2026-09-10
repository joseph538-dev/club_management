import { useState, useEffect } from 'react';
import StudentLogin from './student_login';
import StudentHome from './student_home';
import ClubAdminHome from './clubadminhome';
import FacultyHome from './faculty_home';
import PrincipalHome from './principal_home';
import CollegeAdminHome from './college_admin_home';

const MOCK_STUDENT = {
  name: 'Devan M.',
  studentId: 'TCR24CS024',
  department: 'Computer Science Engineering',
  semester: 'Semester 4',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
};

const MOCK_FACULTY = {
  name: 'Dr. Sarah Jenkins',
  facultyId: 'FAC-CS-108',
  department: 'Computer Science & Engineering',
  designation: 'Associate Professor & Club Advisor',
  email: 'sarah.jenkins@college.edu'
};

const MOCK_PRINCIPAL = {
  name: 'Dr. Alexander Wright',
  principalId: 'PRIN-ADM-001',
  department: 'Administration & Executive Council',
  designation: 'Principal & Head of Institution',
  office: 'Office of the Principal, Apex Institute of Technology',
  email: 'principal@apextech.edu',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
};

const PAGES = [
  {
    id: 'club_admin',
    label: 'Club Admin',
    shortLabel: 'Admin',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    )
  },
  {
    id: 'faculty',
    label: 'Faculty Portal',
    shortLabel: 'Faculty',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
      </svg>
    )
  },
  {
    id: 'principal',
    label: 'Principal Portal',
    shortLabel: 'Principal',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
      </svg>
    )
  },
  {
    id: 'college_admin',
    label: 'College Admin',
    shortLabel: 'Col Admin',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    )
  },
  {
    id: 'student_home',
    label: 'Student Home',
    shortLabel: 'Student',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )
  },
  {
    id: 'student_login',
    label: 'Student Login',
    shortLabel: 'Login',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
    )
  }
];

function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    return localStorage.getItem('hive_debug_page') || 'college_admin';
  });
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(true);
  const [currentStudent, setCurrentStudent] = useState(MOCK_STUDENT);

  useEffect(() => {
    localStorage.setItem('hive_debug_page', currentPage);
  }, [currentPage]);

  const handleStudentLoginSuccess = (studentData) => {
    setCurrentStudent(studentData || MOCK_STUDENT);
    setCurrentPage('student_home');
  };

  const handleLogout = () => {
    setCurrentPage('student_login');
  };

  const activePageObj = PAGES.find((p) => p.id === currentPage) || PAGES[0];

  return (
    <div className="relative min-h-screen">
      {/* FLOATING DEBUG SWITCHER (VISIBLE AT THE TOP OF ALL PAGES) */}
      <aside aria-label="Debug navigation" className="fixed top-2.5 left-1/2 -translate-x-1/2 z-[99999] pointer-events-auto">
        {isSwitcherOpen ? (
          <div className="flex items-center gap-1.5 p-1.5 bg-slate-900/90 dark:bg-black/90 backdrop-blur-2xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.4)] rounded-full text-xs font-bold text-white transition-all select-none animate-ios-menu">
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 text-amber-400 flex items-center gap-1 shrink-0">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              DEBUG
            </span>

            <div className="flex items-center gap-1">
              {PAGES.map((page) => {
                const isActive = currentPage === page.id;
                return (
                  <button
                    key={page.id}
                    onClick={() => setCurrentPage(page.id)}
                    className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all text-xs cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 font-black shadow-md scale-105'
                        : 'text-slate-300 hover:text-white hover:bg-white/10 font-bold'
                    }`}
                    title={`Switch to ${page.label}`}
                  >
                    {page.icon}
                    <span className="hidden sm:inline">{page.label}</span>
                    <span className="sm:hidden">{page.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setIsSwitcherOpen(false)}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors ml-1 cursor-pointer shrink-0"
              title="Minimize debug bar"
              aria-label="Minimize"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsSwitcherOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 dark:bg-black/90 backdrop-blur-2xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.4)] rounded-full text-xs font-black text-amber-400 hover:text-amber-300 hover:scale-105 transition-all cursor-pointer select-none"
            title="Open debug page switcher"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>Switch: {activePageObj.shortLabel}</span>
            <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        )}
      </aside>

      {/* RENDER CURRENT PAGE */}
      {currentPage === 'club_admin' && (
        <ClubAdminHome
          student={currentStudent}
          onLogout={handleLogout}
        />
      )}

      {currentPage === 'faculty' && (
        <FacultyHome
          faculty={MOCK_FACULTY}
          onLogout={handleLogout}
          onSwitchToStudent={() => setCurrentPage('student_home')}
        />
      )}

      {currentPage === 'principal' && (
        <PrincipalHome
          principal={MOCK_PRINCIPAL}
          onLogout={handleLogout}
          onSwitchToFaculty={() => setCurrentPage('faculty')}
          onSwitchToStudent={() => setCurrentPage('student_home')}
        />
      )}

      {currentPage === 'college_admin' && (
        <CollegeAdminHome
          onLogout={handleLogout}
        />
      )}

      {currentPage === 'student_home' && (
        <StudentHome
          student={currentStudent}
          onLogout={handleLogout}
        />
      )}

      {currentPage === 'student_login' && (
        <StudentLogin
          onLoginSuccess={handleStudentLoginSuccess}
        />
      )}
    </div>
  );
}

export default App;


