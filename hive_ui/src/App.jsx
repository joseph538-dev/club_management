import React, { lazy, Suspense } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import StudentLogin from "./student_login";

const StudentHome = lazy(() => import("./student_home"));
const ClubAdminHome = lazy(() => import("./clubadminhome"));
const FacultyHome = lazy(() => import("./faculty_home"));
const PrincipalHome = lazy(() => import("./principal_home"));
const CollegeAdminHome = lazy(() => import("./college_admin_home"));

function PortalFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9edc1] dark:bg-[#36393E]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-slate-800 dark:text-amber-400 font-bold text-sm tracking-wider">
          Loading portal...
        </span>
      </div>
    </div>
  );
}

function MainApp() {
  const { user, role, isAuthenticated, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9edc1] dark:bg-[#36393E]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-800 dark:text-amber-400 font-bold text-sm tracking-wider">
            Loading Hive...
          </span>
        </div>
      </div>
    );
  }

  // Not logged in -> Show Login / Register Screen
  if (!isAuthenticated || !user) {
    return <StudentLogin />;
  }

  // Helper for role badge display
  const getRoleBadge = () => {
    switch (role) {
      case "COLLEGE_ADMIN":
        return { label: "College Admin", color: "bg-rose-500 text-white" };
      case "PRINCIPAL":
        return { label: "Principal", color: "bg-purple-500 text-white" };
      case "CLUB_ADVISOR":
        return { label: "Club Advisor", color: "bg-blue-500 text-white" };
      case "VENUE_COORDINATOR":
        return {
          label: "Venue Coordinator",
          color: "bg-indigo-500 text-white",
        };
      case "EVENT_IN_CHARGE":
        return { label: "Event In-Charge", color: "bg-cyan-500 text-white" };
      case "HRD_CELL":
        return { label: "HRD Cell", color: "bg-emerald-500 text-white" };
      case "CLUB_ADMIN":
        return {
          label: "Club Admin",
          color: "bg-amber-400 text-slate-950 font-black",
        };
      default:
        return {
          label: "Student",
          color: "bg-amber-400 text-slate-950 font-black",
        };
    }
  };

  const badge = getRoleBadge();

  return (
    <div className="relative min-h-screen">
      {/* AUTHENTICATED USER PILL & LOGOUT BAR */}
      <aside
        aria-label="User session"
        className="fixed top-2.5 right-4 z-[99999] pointer-events-auto"
      >
        <div className="flex items-center gap-2 p-1.5 px-3 bg-slate-900/90 dark:bg-black/90 backdrop-blur-2xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.4)] rounded-full text-xs text-white select-none">
          <span
            className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-black ${badge.color}`}
          >
            {badge.label}
          </span>
          <span className="hidden sm:inline font-bold text-slate-200">
            {user.name}
          </span>
          <button
            onClick={logout}
            className="p-1 px-2 rounded-full bg-white/10 hover:bg-rose-500 text-slate-300 hover:text-white transition-all text-xs font-bold cursor-pointer ml-1"
            title="Sign out of Hive"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* RENDER PORTAL BASED ON AUTHENTICATED BACKEND ROLE */}
      <Suspense fallback={<PortalFallback />}>
        {role === "STUDENT" && <StudentHome student={user} onLogout={logout} />}

        {role === "CLUB_ADMIN" && (
          <ClubAdminHome student={user} onLogout={logout} />
        )}

        {(role === "CLUB_ADVISOR" ||
          role === "EVENT_IN_CHARGE" ||
          role === "VENUE_COORDINATOR" ||
          role === "HRD_CELL") && (
          <FacultyHome faculty={user} onLogout={logout} />
        )}

        {role === "PRINCIPAL" && (
          <PrincipalHome
            principal={user}
            onLogout={logout}
            onSwitchToFaculty={() => {}}
            onSwitchToStudent={() => {}}
          />
        )}

        {role === "COLLEGE_ADMIN" && <CollegeAdminHome onLogout={logout} />}
      </Suspense>

      {![
        "STUDENT",
        "CLUB_ADMIN",
        "CLUB_ADVISOR",
        "EVENT_IN_CHARGE",
        "VENUE_COORDINATOR",
        "HRD_CELL",
        "PRINCIPAL",
        "COLLEGE_ADMIN",
      ].includes(role) && <StudentLogin />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;
