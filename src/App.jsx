import { useState } from 'react';
import StudentLogin from './student_login';
import StudentHome from './student_home';
import ClubAdminHome from './clubadminhome';
import FacultyHome from './faculty_home';

function App() {
  // Portal View State: 'faculty' | 'student'
  // Default to 'faculty' so the user immediately sees the requested Faculty Home UI
  const [portalView, setPortalView] = useState('faculty');
  const [isStudentAuthenticated, setIsStudentAuthenticated] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);

  const handleStudentLoginSuccess = (studentData) => {
    setCurrentStudent(studentData);
    setIsStudentAuthenticated(true);
  };

  const handleStudentLogout = () => {
    setIsStudentAuthenticated(false);
    setCurrentStudent(null);
  };

  return (
    <>
      {portalView === 'faculty' ? (
        <FacultyHome
          onLogout={() => setPortalView('student')}
          onSwitchToStudent={() => setPortalView('student')}
        />
      ) : (
        <div className="relative">
          {/* Quick Switch Button to return to Faculty Portal */}
          <div className="fixed top-4 right-4 z-50">
            <button
              onClick={() => setPortalView('faculty')}
              className="px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-xl transition-all flex items-center gap-1.5 border border-amber-300"
            >
              <span>Switch to Faculty Portal</span>
              <span>→</span>
            </button>
          </div>

          {!isStudentAuthenticated ? (
            <StudentLogin onLoginSuccess={handleStudentLoginSuccess} />
          ) : (
            <StudentHome student={currentStudent} onLogout={handleStudentLogout} />
          )}
        </div>
      )}
    </>
  );
}

export default App;


