import { useState } from 'react';
import StudentLogin from './student_login';
import StudentHome from './student_home';
import ClubAdminHome from './clubadminhome';

function App() {
  // Authentication & Flow State:
  // Step n: Starts at Login screen (isAuthenticated = false)
  // Step n+1: Login component performs server verification
  // Step n+2: On verification confirmation, state updates and renders StudentHome
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);

  const handleLoginSuccess = (studentData) => {
    setCurrentStudent(studentData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentStudent(null);
  };

  return (
    <>
      {!isAuthenticated ? (
        // Step n: Show student login & trigger backend verification on submit
        <StudentLogin onLoginSuccess={handleLoginSuccess} />
      ) : (
        // Step n+2: Navigate to student home dashboard
        <ClubAdminHome student={currentStudent} onLogout={handleLogout} />
      )}
    </>
  );
}

export default App;

