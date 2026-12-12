import { useState, useEffect } from "react";
import MorphModal from "./MorphModal";
import approvalsApi from "./api/approvals";
import { getInitialDarkMode, persistDarkMode } from "./utils/theme";

const mapPrincipalProposal = (event) => ({
  id: event.id,
  clubName: event.club_name,
  eventName: event.title,
  description: event.about || event.subtitle,
  venue: event.venue_name || "Unassigned",
  dateTime: `${event.date} • ${event.time_slot}`,
  studentCoordinator: event.student_coordinator_name || "Not provided",
  studentContact: event.student_coordinator_contact || "Not provided",
  clubAdvisor: "Club Advisor",
  status: event.status === "PENDING" ? "pending" : event.status.toLowerCase(),
});

// Silk-smooth Fading Title Component (matches Hive design system)
const FadingTitle = ({ title, count }) => {
  const [displayedTitle, setDisplayedTitle] = useState(title);
  const [opacity, setOpacity] = useState(1);
  const [translateY, setTranslateY] = useState(0);

  useEffect(() => {
    if (title !== displayedTitle) {
      setOpacity(0);
      setTranslateY(-5);
      const timer = setTimeout(() => {
        setDisplayedTitle(title);
        setTranslateY(5);
        requestAnimationFrame(() => {
          setOpacity(1);
          setTranslateY(0);
        });
      }, 160);
      return () => clearTimeout(timer);
    }
  }, [title, displayedTitle]);

  return (
    <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
      <span
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          transition:
            "opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className="inline-block will-change-[opacity,transform]"
      >
        {displayedTitle}
      </span>
      {count !== undefined && count !== null && (
        <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 transition-all duration-300">
          {count}
        </span>
      )}
    </h2>
  );
};

const NAV_TABS = ["proposals", "notifications", "history"];

export default function PrincipalHome({
  principal,
  onLogout,
  onSwitchToFaculty,
  onSwitchToStudent,
}) {
  const [activeTab, setActiveTab] = useState("proposals");
  const [previousTab, setPreviousTab] = useState("proposals");
  const [proposalFilter, setProposalFilter] = useState("all"); // 'all' | 'pending' | 'approved' | 'rejected'
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Theme support
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    persistDarkMode(isDarkMode);
  }, [isDarkMode]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleTabSwitch = (newTab) => {
    if (newTab === activeTab) return;
    setPreviousTab(activeTab);
    setActiveTab(newTab);
  };

  // Principal Profile
  const principalInfo = {
    name: principal?.name || "Dr. Alexander Wright",
    principalId: principal?.principalId || "PRIN-ADM-001",
    designation: principal?.designation || "Principal & Head of Institution",
    office:
      principal?.office ||
      "Office of the Principal, Apex Institute of Technology",
    email: principal?.email || "principal@apextech.edu",
    avatar:
      principal?.avatar ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300",
  };

  // Mock Proposals Awaiting Principal Sanction
  const [proposals, setProposals] = useState([
    {
      id: "pr-prop-1",
      clubName: "IEEE Student Branch",
      eventName: "HackHive 2026",
      description:
        "24-hour national hackathon focused on AI and sustainable tech solutions. Requires final executive sanction from the Principal for 24-hour campus overnight access, certificate distribution, and college auditorium usage.",
      venue: "Main Auditorium & CS Labs",
      dateTime: "Sept 15, 2026 • 08:00 AM - Sept 16, 09:00 AM",
      studentCoordinator: "Devan (S4 CSE)",
      studentContact: "+91 98765 43210",
      clubAdvisor: "Dr. Sarah Jenkins (Dept of CS)",
      eventInCharge: "Dr. K. R. Sharma (Dept of CS)",
      status: "pending",
    },
    {
      id: "pr-prop-2",
      clubName: "TinkerHub Campus Chapter",
      eventName: "Web3 & AI Hands-on Bootcamp Series",
      description:
        "3-weekend hands-on development series with guest industry mentors covering smart contract fundamentals and LLM orchestration. Requires approval for weekend lab access.",
      venue: "Seminar Complex A",
      dateTime: "Sept 22, 2026 • 10:00 AM - 04:30 PM",
      studentCoordinator: "Ananya S (S6 CSE)",
      studentContact: "+91 94451 67890",
      clubAdvisor: "Prof. Geetha Nair (Dept of ECE)",
      eventInCharge: "Dr. Alex Varghese (Dept of ME)",
      status: "pending",
    },
    {
      id: "pr-prop-3",
      clubName: "Robotics Club",
      eventName: "RoboWars & Drone Obstacle Arena",
      description:
        "Inter-college combat robotics competition featuring 15kg/30kg weight classes and autonomous drone maze navigation challenge. Requires campus courtyard clearance and emergency medical staff standby.",
      venue: "Mechanical Seminar Hall & Courtyard",
      dateTime: "Sept 18, 2026 • 09:00 AM - 04:00 PM",
      studentCoordinator: "Pooja R (S5 ME)",
      studentContact: "+91 97123 99881",
      clubAdvisor: "Dr. Alex Varghese (Dept of ME)",
      eventInCharge: "Prof. Rekha Mathew (Dept of IT)",
      status: "pending",
    },
    {
      id: "pr-prop-4",
      clubName: "FOSS Cell",
      eventName: "Software Freedom Day Hack & Install Fest",
      description:
        "Annual celebration of free & open source software with distro installations, open-source hardware demos, and community workshops across departments.",
      venue: "Central Seminar Hall",
      dateTime: "Sept 20, 2026 • 09:00 AM - 05:00 PM",
      studentCoordinator: "Siddharth P (S4 CS)",
      studentContact: "+91 98980 11223",
      clubAdvisor: "Prof. Rekha Mathew (Dept of IT)",
      eventInCharge: "Dr. Sarah Jenkins (Dept of CSE)",
      status: "approved",
    },
  ]);

  // Notifications relevant to institutional affairs
  const [notifications] = useState([
    {
      id: 1,
      title: "Proposal Clearance Request",
      desc: "IEEE Student Branch submitted HackHive 2026 for final Principal sanction.",
      time: "25m ago",
      category: "clearance",
    },
    {
      id: 2,
      title: "Advisor Endorsement Received",
      desc: "Dr. Sarah Jenkins endorsed TinkerHub Bootcamp proposal.",
      time: "2h ago",
      category: "endorsement",
    },
    {
      id: 3,
      title: "Overnight Security Protocol",
      desc: "Campus Security Office cleared the overnight protocol for HackHive 2026.",
      time: "4h ago",
      category: "security",
    },
    {
      id: 4,
      title: "Auditorium Booking Confirmed",
      desc: "Main Auditorium venue verified by Venue Coordinator for Sept 15.",
      time: "1d ago",
      category: "venue",
    },
    {
      id: 5,
      title: "Audit & Completion Report",
      desc: "Annual Technical Symposium completion report archived for academic audit.",
      time: "3d ago",
      category: "report",
    },
  ]);

  // Historical cleared events
  const [eventHistory] = useState([
    {
      id: 1,
      title: "National Robotics Conclave 2026",
      club: "Robotics Club",
      date: "Aug 20, 2026",
      venue: "Auditorium & Courtyard",
      status: "Sanctioned & Completed",
      attendees: 520,
    },
    {
      id: 2,
      title: "Global Open Source Summit",
      club: "FOSS Cell",
      date: "July 14, 2026",
      venue: "Central Seminar Hall",
      status: "Sanctioned & Completed",
      attendees: 340,
    },
    {
      id: 3,
      title: "Inter-College Coding Olympiad",
      club: "IEEE Student Branch",
      date: "May 02, 2026",
      venue: "CS Labs 1, 2 & 3",
      status: "Sanctioned & Completed",
      attendees: 280,
    },
  ]);

  useEffect(() => {
    let cancelled = false;
    const loadPending = async () => {
      setProposals([]);
      try {
        const pending = await approvalsApi.getPendingApprovals();
        if (!cancelled)
          setProposals(
            pending
              .filter((event) => event.current_stage === "PRINCIPAL")
              .map(mapPrincipalProposal),
          );
      } catch (error) {
        if (!cancelled) {
          setProposals([]);
          showToast(error.message || "Could not load Principal approvals.");
        }
      }
    };
    loadPending();
    return () => {
      cancelled = true;
    };
  }, []);

  // Principal Actions: Approve & Reject
  const handleApproveProposal = async (proposalId) => {
    try {
      await approvalsApi.approveProposal(proposalId);
      setProposals((prev) => prev.filter((prop) => prop.id !== proposalId));
      showToast("Event proposal approved and completed.");
    } catch (error) {
      showToast(error.message || "Principal approval failed.");
    }
  };

  const [rejectModalId, setRejectModalId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [isSubmittingReject, setIsSubmittingReject] = useState(false);

  const handleRejectProposal = (proposalId) => {
    setRejectReason("");
    setRejectModalId(proposalId);
  };

  const handleConfirmReject = async (e) => {
    if (e) e.preventDefault();
    if (!rejectModalId || isSubmittingReject) return;
    setIsSubmittingReject(true);
    try {
      await approvalsApi.rejectProposal(rejectModalId, rejectReason.trim());
      setProposals((prev) => prev.filter((prop) => prop.id !== rejectModalId));
      setRejectModalId(null);
      setRejectReason("");
      showToast("Event proposal rejected and saved.");
    } catch (error) {
      showToast(error.message || "Principal rejection failed.");
    } finally {
      setIsSubmittingReject(false);
    }
  };

  // Counts
  const pendingCount = proposals.filter((p) => p.status === "pending").length;
  const approvedCount = proposals.filter((p) => p.status === "approved").length;
  const rejectedCount = proposals.filter((p) => p.status === "rejected").length;

  const filteredProposals = proposals.filter((prop) => {
    if (proposalFilter === "pending") return prop.status === "pending";
    if (proposalFilter === "approved") return prop.status === "approved";
    if (proposalFilter === "rejected") return prop.status === "rejected";
    return true;
  });

  const activeNavIndex = NAV_TABS.indexOf(activeTab);

  const pageAnimation =
    activeNavIndex > NAV_TABS.indexOf(previousTab)
      ? "animate-slide-right"
      : "animate-slide-left";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f9edc1] dark:bg-[#36393E] text-slate-900 dark:text-white transition-colors duration-300 flex relative">
      {/* DIRECTIONAL SLIDE & LIQUID ANIMATIONS */}
      <style>{`
        @keyframes slideInFromRight {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInFromLeft {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-right { animation: slideInFromRight 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slide-left { animation: slideInFromLeft 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        @keyframes liquidDeform {
          0% { transform: scale(1); }
          40% { transform: scale(0.985); }
          75% { transform: scale(1.008); }
          100% { transform: scale(1); }
        }
        .liquid-tap {
          transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .liquid-tap:active {
          animation: liquidDeform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .liquid-pill-slide {
          transition: top 0.25s cubic-bezier(0.22, 1, 0.36, 1), left 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      {/* TOAST NOTIFICATION POPUP */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 animate-ios-menu">
          <div className="bg-amber-400 dark:bg-amber-500 text-slate-950 font-extrabold px-5 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-amber-300 text-sm">
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DESKTOP FLOATING LIQUID GLASS SIDEBAR */}
      {/* ========================================================================= */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-40 p-4 transition-all duration-300 gap-3 ${
          isSidebarExpanded ? "w-64" : "w-20"
        }`}
      >
        {/* PANEL 1: HAMBURGER TOGGLE + HIVE PRINCIPAL LOGO */}
        <div className="liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-2.5 w-max cursor-pointer">
          <button
            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
            aria-label="Toggle Sidebar Menu"
            title="Toggle Menu"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <div
            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
            className="flex items-center gap-2 pr-2 shrink-0 cursor-pointer"
          >
            <img
              src="/hive_logo.png"
              alt="Hive logo"
              className="h-5 w-auto object-contain shrink-0"
            />
            <span className="text-lg font-black tracking-tight">Hive</span>
            <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-500 dark:text-amber-400 border border-amber-400/30">
              Principal
            </span>
          </div>
        </div>

        {/* PANEL 2: NAVIGATION TABS */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col gap-1.5 relative overflow-hidden">
          {/* Spring Sliding Active Pill Indicator */}
          {activeNavIndex !== -1 && (
            <div
              className="liquid-pill-slide absolute left-2 right-2 rounded-full bg-amber-400/90 dark:bg-amber-500/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(245,158,11,0.35)] pointer-events-none"
              style={{
                height: "44px",
                top: `calc(8px + ${activeNavIndex * 50}px)`,
              }}
            />
          )}

          {/* Tab 1: Event Proposals (Principal Clearance) */}
          <button
            onClick={() => handleTabSwitch("proposals")}
            title="Event Proposals & Approvals"
            className={`liquid-tap w-full h-11 flex items-center ${
              isSidebarExpanded
                ? "px-3.5 justify-between gap-3.5"
                : "justify-center"
            } rounded-full font-bold text-sm transition-colors duration-300 relative z-10 cursor-pointer ${
              activeTab === "proposals"
                ? "text-slate-950 font-black"
                : "text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              {/* Institution Seal / Gavel / Shield Check Icon */}
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              {isSidebarExpanded && <span className="truncate">Proposals</span>}
            </div>
            {isSidebarExpanded ? (
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 transition-colors ${
                  activeTab === "proposals"
                    ? "bg-slate-950/20 text-slate-950"
                    : "bg-amber-400 text-slate-950"
                }`}
              >
                {pendingCount}
              </span>
            ) : (
              pendingCount > 0 && (
                <span
                  className={`absolute top-2 right-2.5 w-2 h-2 rounded-full ${
                    activeTab === "proposals"
                      ? "bg-slate-950"
                      : "bg-amber-500 animate-pulse"
                  }`}
                />
              )
            )}
          </button>

          {/* Tab 2: Notifications */}
          <button
            onClick={() => handleTabSwitch("notifications")}
            title="Notifications"
            className={`liquid-tap w-full h-11 flex items-center ${
              isSidebarExpanded
                ? "px-3.5 justify-between gap-3.5"
                : "justify-center"
            } rounded-full font-bold text-sm transition-colors duration-300 relative z-10 cursor-pointer ${
              activeTab === "notifications"
                ? "text-slate-950 font-black"
                : "text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              {isSidebarExpanded && (
                <span className="truncate">Notifications</span>
              )}
            </div>
            {isSidebarExpanded ? (
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 transition-colors ${
                  activeTab === "notifications"
                    ? "bg-slate-950/20 text-slate-950"
                    : "bg-slate-950/10 dark:bg-white/10 text-slate-900 dark:text-white"
                }`}
              >
                {notifications.length}
              </span>
            ) : (
              <span
                className={`absolute top-2 right-2.5 w-2 h-2 rounded-full ${
                  activeTab === "notifications"
                    ? "bg-slate-950"
                    : "bg-amber-500 animate-pulse"
                }`}
              />
            )}
          </button>

          {/* Tab 3: Institutional History */}
          <button
            onClick={() => handleTabSwitch("history")}
            title="Institutional Archives"
            className={`liquid-tap w-full h-11 flex items-center ${
              isSidebarExpanded
                ? "px-3.5 justify-start gap-3.5"
                : "justify-center"
            } rounded-full font-bold text-sm transition-colors duration-300 relative z-10 cursor-pointer ${
              activeTab === "history"
                ? "text-slate-950 font-black"
                : "text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {isSidebarExpanded && (
              <span className="truncate">Archives & History</span>
            )}
          </button>
        </div>

        {/* PANEL 4: THEME TOGGLE & PRINCIPAL PROFILE CARD */}
        <div className="mt-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col gap-2 relative overflow-hidden">
          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            title="Toggle Theme"
            className={`liquid-tap w-full flex items-center ${
              isSidebarExpanded
                ? "justify-between px-3.5 py-2.5"
                : "justify-center py-2.5"
            } rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-slate-700 dark:text-amber-400 transition-colors font-bold text-xs cursor-pointer`}
          >
            <div className="flex items-center gap-2">
              {isDarkMode ? (
                <svg
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
                  />
                </svg>
              )}
              {isSidebarExpanded && (
                <span>{isDarkMode ? "Light Mode" : "Dark Mode"}</span>
              )}
            </div>
          </button>

          {/* Profile Button */}
          {activeTab === "profile" && (
            <div
              className="absolute left-2 right-2 bottom-2 rounded-full bg-amber-400/90 dark:bg-amber-500/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(245,158,11,0.35)] pointer-events-none"
              style={{ height: "44px" }}
            />
          )}

          <button
            onClick={() => handleTabSwitch("profile")}
            title="Principal Profile"
            className={`liquid-tap w-full h-11 flex items-center ${
              isSidebarExpanded ? "gap-3 p-2 text-left" : "justify-center p-1"
            } rounded-full transition-colors relative z-10 cursor-pointer ${
              activeTab === "profile"
                ? "text-slate-950 font-black"
                : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
            }`}
          >
            <img
              src={principalInfo.avatar}
              alt="Principal Profile"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
            />
            {isSidebarExpanded && (
              <div className="overflow-hidden min-w-0">
                <h4
                  className={`font-bold text-xs truncate leading-tight ${
                    activeTab === "profile"
                      ? "text-slate-950"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  {principalInfo.name}
                </h4>
                <p
                  className={`text-[10px] font-semibold truncate leading-tight ${
                    activeTab === "profile"
                      ? "text-slate-900"
                      : "text-amber-500"
                  }`}
                >
                  {principalInfo.principalId}
                </p>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* CENTER MAIN WRAPPER */}
      {/* ========================================================================= */}
      <div
        className={`flex-1 transition-all duration-300 ${
          isSidebarExpanded ? "lg:pl-64" : "lg:pl-24"
        } lg:pr-80 w-full min-h-screen flex flex-col pt-18 pb-28 lg:py-6 overflow-x-hidden relative z-10`}
      >
        {/* APPLE LIQUID GLASS FLOATING MOBILE TOP BAR */}
        <header className="lg:hidden fixed top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
          <div className="liquid-tap pointer-events-auto bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-3.5 py-2 rounded-full shadow-sm flex items-center gap-2 max-w-[80%] min-w-0">
            <img
              src="/hive_logo.png"
              alt="Hive logo"
              className="h-5 w-auto object-contain shrink-0"
            />
            <span className="text-sm font-black tracking-tight truncate">
              {activeTab === "proposals"
                ? "Principal Portal"
                : activeTab === "notifications"
                  ? "Notifications"
                  : activeTab === "history"
                    ? "Archives"
                    : "Principal Profile"}
            </span>
          </div>

          <div className="liquid-tap pointer-events-auto bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-2.5 py-1.5 rounded-full shadow-sm flex items-center gap-1">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1.5 rounded-full text-slate-700 dark:text-amber-400 hover:bg-black/5 dark:hover:bg-white/10 transition-all cursor-pointer"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
                  />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* MAIN DYNAMIC CONTENT AREA */}
        <main className="flex-1 p-4 lg:px-8 lg:py-2 max-w-3xl mx-auto w-full box-border overflow-x-hidden">
          <div key={activeTab} className={`${pageAnimation} w-full`}>
            {/* =============================================================== */}
            {/* TAB 1: PRINCIPAL PROPOSALS (CLEARANCE & ACTION VIEW) */}
            {/* =============================================================== */}
            {activeTab === "proposals" && (
              <div className="space-y-6 w-full">
                {/* Header Pill */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="liquid-tap inline-flex items-center gap-2.5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm">
                    {/* Executive Building / Shield Icon */}
                    <svg
                      className="w-5 h-5 text-amber-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                    <FadingTitle
                      title="Principal Portal"
                      count={pendingCount}
                    />
                  </div>

                  <span className="text-xs px-3 py-1.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 font-bold border border-amber-400/30">
                    Institutional Clearance & Sanction Authority
                  </span>
                </div>

                {/* Section Header with Quick Status Filters */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Event Proposals & Approvals
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Proposals submitted for final Principal sanction
                      </p>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-1.5 self-start sm:self-auto bg-black/5 dark:bg-white/5 p-1 rounded-full text-xs">
                      <button
                        onClick={() => setProposalFilter("all")}
                        className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                          proposalFilter === "all"
                            ? "bg-amber-400 text-slate-950 shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        All ({proposals.length})
                      </button>
                      <button
                        onClick={() => setProposalFilter("pending")}
                        className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                          proposalFilter === "pending"
                            ? "bg-amber-400 text-slate-950 shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        Pending ({pendingCount})
                      </button>
                      <button
                        onClick={() => setProposalFilter("approved")}
                        className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                          proposalFilter === "approved"
                            ? "bg-emerald-500 text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        Approved ({approvedCount})
                      </button>
                      <button
                        onClick={() => setProposalFilter("rejected")}
                        className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                          proposalFilter === "rejected"
                            ? "bg-rose-500 text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        Rejected ({rejectedCount})
                      </button>
                    </div>
                  </div>

                  {/* Proposal Cards List */}
                  <div className="space-y-4">
                    {filteredProposals.length === 0 ? (
                      <div className="p-8 text-center rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 text-slate-500">
                        No proposals found matching this filter.
                      </div>
                    ) : (
                      filteredProposals.map((prop) => (
                        <div
                          key={prop.id}
                          className="p-5 rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-sm space-y-4"
                        >
                          {/* Format Header: Club Name -- Event Name */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/5 dark:border-white/10 pb-3">
                            <div>
                              <h4 className="text-lg font-black text-slate-900 dark:text-white">
                                {prop.clubName} -- {prop.eventName}
                              </h4>
                            </div>
                            <span
                              className={`text-xs px-3 py-1 rounded-full font-bold self-start sm:self-center uppercase ${
                                prop.status === "approved"
                                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                  : prop.status === "rejected"
                                    ? "bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                                    : "bg-amber-400 text-slate-950 font-black"
                              }`}
                            >
                              {prop.status}
                            </span>
                          </div>

                          {/* Event Description */}
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                              Event Description
                            </span>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {prop.description}
                            </p>
                          </div>

                          {/* Details Grid: Venue, Date & Time, Student Coordinator & Contact, Endorsements */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                            <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1">
                              <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                                Venue
                              </span>
                              <span className="font-extrabold text-sm text-slate-900 dark:text-amber-400 block">
                                {prop.venue}
                              </span>
                            </div>

                            <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1">
                              <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                                Date & Time
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white block">
                                {prop.dateTime}
                              </span>
                            </div>

                            <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1">
                              <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                                Student Co-ordinator & Contact
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white block">
                                {prop.studentCoordinator}
                              </span>
                              <span className="text-amber-600 dark:text-amber-400 font-semibold block">
                                {prop.studentContact}
                              </span>
                            </div>

                            <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1.5">
                              <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                                Faculty Endorsements
                              </span>
                              <div className="space-y-1 text-[11px]">
                                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                                  <span>Advisor:</span>
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                    ✓ {prop.clubAdvisor}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                                  <span>In-Charge:</span>
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                    ✓ {prop.eventInCharge}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons: Approve & Reject */}
                          {prop.status === "pending" ? (
                            <div className="pt-2 flex flex-wrap gap-3">
                              <button
                                onClick={() => handleApproveProposal(prop.id)}
                                className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 font-black py-3 rounded-full text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2.5}
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                                Approve
                              </button>

                              <button
                                onClick={() => handleRejectProposal(prop.id)}
                                className="liquid-tap px-6 py-3 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 font-bold text-xs transition-colors border border-rose-500/20 cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <div
                              className={`text-xs font-bold flex items-center gap-1.5 ${
                                prop.status === "approved"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-rose-600 dark:text-rose-400"
                              }`}
                            >
                              {prop.status === "approved"
                                ? "✓ Event proposal approved with Principal clearance."
                                : "✕ Event proposal rejected."}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 2: NOTIFICATIONS VIEW */}
            {/* =============================================================== */}
            {activeTab === "notifications" && (
              <div className="space-y-4 w-full">
                <div className="flex items-center justify-between">
                  <div className="liquid-tap inline-flex items-center gap-2 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm">
                    <svg
                      className="w-5 h-5 text-amber-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                      />
                    </svg>
                    <FadingTitle
                      title="Principal Notifications"
                      count={notifications.length}
                    />
                  </div>

                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Office of the Principal
                  </span>
                </div>

                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl shadow-sm transition-all w-full flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-base text-slate-900 dark:text-slate-100">
                            {n.title}
                          </span>
                          <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                            {n.category}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {n.desc}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-amber-500 shrink-0">
                        {n.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 3: INSTITUTIONAL HISTORY / ARCHIVES */}
            {/* =============================================================== */}
            {activeTab === "history" && (
              <div className="space-y-4 w-full">
                <div className="flex items-center justify-between">
                  <div className="liquid-tap inline-flex items-center gap-2 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm">
                    <svg
                      className="w-5 h-5 text-amber-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <FadingTitle
                      title="Cleared Event Archives"
                      count={eventHistory.length}
                    />
                  </div>

                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Academic Year 2026-27
                  </span>
                </div>

                <div className="space-y-3">
                  {eventHistory.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl shadow-sm w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-base text-slate-900 dark:text-white">
                            {item.title}
                          </h4>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30">
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.club} • Venue: {item.venue} • {item.attendees}{" "}
                          Attendees
                        </p>
                      </div>
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0">
                        {item.date}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 4: PRINCIPAL PROFILE */}
            {/* =============================================================== */}
            {activeTab === "profile" && (
              <div className="space-y-6 w-full">
                <div className="liquid-tap inline-flex items-center gap-2.5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
                  <svg
                    className="w-5 h-5 text-amber-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <FadingTitle title="Principal Profile" />
                </div>

                <div className="flex flex-col items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 p-8 rounded-3xl shadow-sm text-center relative w-full">
                  <div className="relative mb-4">
                    <img
                      src={principalInfo.avatar}
                      alt="Principal"
                      className="w-28 h-28 rounded-full object-cover ring-4 ring-amber-400"
                    />
                  </div>
                  <h2 className="text-2xl font-bold">{principalInfo.name}</h2>
                  <p className="text-amber-500 font-bold text-sm mt-1">
                    {principalInfo.designation}
                  </p>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {principalInfo.office}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-6 text-xs text-left">
                    <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
                      <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">
                        Authority ID
                      </span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {principalInfo.principalId}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
                      <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">
                        Official Email
                      </span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {principalInfo.email}
                      </span>
                    </div>
                  </div>

                  {/* Navigation switches if provided */}
                  <div className="mt-6 flex flex-wrap gap-2 justify-center">
                    {onSwitchToFaculty && (
                      <button
                        onClick={onSwitchToFaculty}
                        className="liquid-tap px-4 py-2 rounded-full bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        Faculty Portal →
                      </button>
                    )}
                    {onSwitchToStudent && (
                      <button
                        onClick={onSwitchToStudent}
                        className="liquid-tap px-4 py-2 rounded-full bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer"
                      >
                        Student Portal →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP RIGHT WIDGET PANEL (RECENT NOTIFICATIONS ONLY - NO QUICK ACTIONS) */}
      {/* ========================================================================= */}
      <aside className="hidden lg:flex flex-col w-80 fixed inset-y-0 right-0 bg-[#f9edc1] dark:bg-[#36393E] border-l border-amber-900/10 dark:border-white/5 p-6 z-40 space-y-6 overflow-y-auto">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-white mb-4">
            Recent Notifications
          </h3>

          <div className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className="liquid-tap p-4 rounded-3xl bg-white/40 dark:bg-white/5 backdrop-blur-[7px] backdrop-saturate-150 border border-white/55 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_16px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.04),0_4px_16px_rgba(0,0,0,0.2)] text-xs space-y-1 cursor-pointer hover:border-amber-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                    {item.time}
                  </span>
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* MOBILE BOTTOM NAVIGATION DOCK */}
      {/* ========================================================================= */}
      <nav className="lg:hidden fixed bottom-4 left-4 right-4 z-40 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-full shadow-lg flex items-center justify-around">
        {/* Proposals */}
        <button
          onClick={() => handleTabSwitch("proposals")}
          className={`liquid-tap p-2.5 rounded-full transition-colors relative cursor-pointer ${
            activeTab === "proposals"
              ? "text-amber-500 bg-black/10 dark:bg-white/10"
              : "text-slate-500"
          }`}
          title="Proposals"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
          {pendingCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
          )}
        </button>

        {/* Notifications */}
        <button
          onClick={() => handleTabSwitch("notifications")}
          className={`liquid-tap p-2.5 rounded-full transition-colors relative cursor-pointer ${
            activeTab === "notifications"
              ? "text-amber-500 bg-black/10 dark:bg-white/10"
              : "text-slate-500"
          }`}
          title="Notifications"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
        </button>

        {/* History */}
        <button
          onClick={() => handleTabSwitch("history")}
          className={`liquid-tap p-2.5 rounded-full transition-colors cursor-pointer ${
            activeTab === "history"
              ? "text-amber-500 bg-black/10 dark:bg-white/10"
              : "text-slate-500"
          }`}
          title="Archives"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>

        {/* Profile */}
        <button
          onClick={() => handleTabSwitch("profile")}
          className={`liquid-tap p-2.5 rounded-full transition-colors cursor-pointer ${
            activeTab === "profile"
              ? "text-amber-500 bg-black/10 dark:bg-white/10"
              : "text-slate-500"
          }`}
          title="Profile"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </button>
      </nav>

      {/* REJECTION REASON POPUP MODAL */}
      <MorphModal
        isOpen={Boolean(rejectModalId)}
        onClose={() => {
          if (!isSubmittingReject) setRejectModalId(null);
        }}
        triggerRect={null}
        maxWidth="max-w-md"
        className="rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-2xl p-5 sm:p-6 space-y-4"
      >
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            Reject Event Proposal
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Add an optional reason so the Club Admin can revise and resubmit.
          </p>
        </div>

        <form onSubmit={handleConfirmReject} className="space-y-4">
          <textarea
            rows={4}
            autoFocus
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Enter reason for rejection (optional)..."
            className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
          />

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isSubmittingReject}
              onClick={() => setRejectModalId(null)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingReject}
              className="px-5 py-2 rounded-xl text-xs font-black bg-rose-500 hover:bg-rose-600 text-white shadow-md transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmittingReject ? "Rejecting..." : "Confirm Reject"}
            </button>
          </div>
        </form>
      </MorphModal>
    </div>
  );
}
