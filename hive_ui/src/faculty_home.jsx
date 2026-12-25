import { useState, useEffect, useCallback, useMemo } from "react";
import MorphModal from "./MorphModal";
import approvalsApi from "./api/approvals";
import adminApi from "./api/admin";
import notificationsApi from "./api/notifications";
import { getInitialDarkMode, persistDarkMode } from "./utils/theme";

const mapBackendProposal = (event) => ({
  id: event.id,
  clubName: event.club_name,
  eventName: event.title,
  description: event.about || event.subtitle,
  venue: event.venue_name || "Unassigned",
  dateTime: `${event.date} • ${event.time_slot}`,
  studentCoordinator: event.student_coordinator_name || "Not provided",
  studentContact: event.student_coordinator_contact || "Not provided",
  status: event.status === "PENDING" ? "pending" : event.status.toLowerCase(),
});

const mapBackendVenueRequest = (event) => ({
  id: event.id,
  eventName: event.title,
  club: event.club_name,
  requestedVenue: event.venue_name || "Unassigned",
  date: event.date,
  timeSlot: event.time_slot,
  expectedAttendance: `${event.expected_participants} Students`,
  coordinator: event.student_coordinator_name || "Not provided",
  contactPhone: event.student_coordinator_contact || "Not provided",
  equipment: event.special_requirements ? [event.special_requirements] : [],
  status: event.status === "PENDING" ? "pending" : event.status.toLowerCase(),
  submittedDate: event.created_at,
});

const roleLabels = {
  CLUB_ADVISOR: "Club Advisor",
  EVENT_IN_CHARGE: "Event In-Charge",
  VENUE_COORDINATOR: "Venue Coordinator",
  HRD_CELL: "HRD Cell",
};

const nextStageLabels = {
  EVENT_IN_CHARGE: "Event In-Charge",
  VENUE_COORDINATOR: "Venue Coordinator",
  HRD_CELL: "HRD Cell",
  PRINCIPAL: "Principal",
};

// Silk-smooth Fading Title Component (Two-Phase Fade In/Out Animation on Option Switch)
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

const FacultyHome = ({ faculty, onLogout }) => {
  // Active Navigation State:
  // Core tabs: 'notifications' | 'history' | 'profile'
  // Role tabs: 'venue_coordinator' | 'club_advisor' | 'event_in_charge'
  const roleToTab = {
    CLUB_ADVISOR: "club_advisor",
    EVENT_IN_CHARGE: "event_in_charge",
    VENUE_COORDINATOR: "venue_coordinator",
    HRD_CELL: "hrd_cell",
  };
  const assignedRoleTab = roleToTab[faculty?.role] || "notifications";
  const currentRoleLabel = roleLabels[faculty?.role] || "Faculty";
  const [activeTab, setActiveTab] = useState(assignedRoleTab);
  const [slideDirection, setSlideDirection] = useState("animate-slide-right");
  const [pageAnimation, setPageAnimation] = useState("animate-page-from-right");
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  const [myDelegations, setMyDelegations] = useState([]);

  // Faculty Roles State: combines permanently assigned role with active accepted delegations
  const roles = useMemo(() => {
    const nowMs = Date.now();
    const activeDelegatedRoles = new Set(
      myDelegations
        .filter((d) => {
          if (d.status !== "ACCEPTED" || d.revoked_at) return false;
          const startMs = d.starts_at ? new Date(d.starts_at).getTime() : 0;
          const endMs = d.ends_at ? new Date(d.ends_at).getTime() : Infinity;
          return startMs <= nowMs && nowMs < endMs;
        })
        .map((d) => d.role),
    );
    return {
      isVenueCoordinator:
        faculty?.role === "VENUE_COORDINATOR" ||
        activeDelegatedRoles.has("VENUE_COORDINATOR"),
      isClubAdvisor:
        faculty?.role === "CLUB_ADVISOR" ||
        activeDelegatedRoles.has("CLUB_ADVISOR"),
      isEventInCharge:
        faculty?.role === "EVENT_IN_CHARGE" ||
        activeDelegatedRoles.has("EVENT_IN_CHARGE"),
      isHrdCell:
        faculty?.role === "HRD_CELL" || activeDelegatedRoles.has("HRD_CELL"),
    };
  }, [faculty?.role, myDelegations]);

  // Modal & Detail States
  const [showRoleConfigModal, setShowRoleConfigModal] = useState(false);
  const [roleConfigTriggerRect] = useState(null);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [passwordTriggerRect, setPasswordTriggerRect] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [isLoadingApprovals, setIsLoadingApprovals] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    setActiveTab(assignedRoleTab);
  }, [assignedRoleTab]);

  // Core navigation tabs (No Campus Feed for faculty)
  const CORE_TABS = ["notifications", "history"];
  const ALL_FACULTY_TABS = [
    "notifications",
    "history",
    "venue_coordinator",
    "club_advisor",
    "hrd_cell",
    "event_in_charge",
    "profile",
  ];

  // Check if faculty has at least one special administrative role
  const hasSpecialRoles =
    roles.isVenueCoordinator ||
    roles.isClubAdvisor ||
    roles.isEventInCharge ||
    roles.isHrdCell;

  // Active role tabs list based on enabled roles
  const activeRoleTabs = [];
  if (roles.isVenueCoordinator) activeRoleTabs.push("venue_coordinator");
  if (roles.isClubAdvisor) activeRoleTabs.push("club_advisor");
  if (roles.isHrdCell) activeRoleTabs.push("hrd_cell");
  if (roles.isEventInCharge) activeRoleTabs.push("event_in_charge");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync Dark Mode with document
  useEffect(() => {
    persistDarkMode(isDarkMode);
  }, [isDarkMode]);

  const handleTabSwitch = (newTab, context) => {
    if (newTab === activeTab) return;

    // Safeguard: Ensure role is actually enabled
    if (newTab === "venue_coordinator" && !roles.isVenueCoordinator) {
      showToast("Venue Coordinator role is not assigned.");
      return;
    }
    if (newTab === "club_advisor" && !roles.isClubAdvisor) {
      showToast("Club Advisor role is not assigned.");
      return;
    }
    if (newTab === "hrd_cell" && !roles.isHrdCell) {
      showToast("HRD Cell role is not assigned.");
      return;
    }
    if (newTab === "event_in_charge" && !roles.isEventInCharge) {
      showToast("Event In-Charge role is not assigned.");
      return;
    }

    const prevIdx = ALL_FACULTY_TABS.indexOf(activeTab);
    const nextIdx = ALL_FACULTY_TABS.indexOf(newTab);
    const isMobile = context
      ? context === "mobile"
      : typeof window !== "undefined"
        ? window.innerWidth < 1024
        : false;

    if (isMobile) {
      // Phone mode: horizontal left & right move animation
      if (nextIdx >= prevIdx) {
        setPageAnimation("animate-page-from-right");
      } else {
        setPageAnimation("animate-page-from-left");
      }
    } else {
      // Desktop mode: vertical up & down move animation
      if (nextIdx >= prevIdx) {
        setPageAnimation("animate-page-from-bottom");
      } else {
        setPageAnimation("animate-page-from-top");
      }
    }

    if (nextIdx > prevIdx) {
      setSlideDirection("animate-slide-right");
    } else {
      setSlideDirection("animate-slide-left");
    }
    setActiveTab(newTab);
  };

  // Toggle Role Helper (instantly reflects in UI)
  // Profile Data
  const facultyInfo = {
    name: faculty?.name || "Dr. Sarah Jenkins",
    facultyId: faculty?.facultyId || "FAC-CS-1042",
    designation: faculty?.designation || "Associate Professor",
    department: faculty?.department || "Computer Science & Engineering",
    avatar:
      faculty?.avatar ||
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300",
  };

  // Mock Data: Venue Booking Requests (For Venue Coordinator role)
  const [venueRequests, setVenueRequests] = useState([
    {
      id: "vr-1",
      eventName: "HackHive 2026 - 24hr Hackathon",
      club: "IEEE Student Branch",
      requestedVenue: "Main Auditorium",
      date: "Sept 15, 2026",
      timeSlot: "08:00 AM - Next Day 09:00 AM",
      expectedAttendance: "450 Students",
      coordinator: "Devan (S4 CSE)",
      contactPhone: "+91 98765 43210",
      equipment: [
        "Dual Projectors",
        "PA Audio System (4 Mics)",
        "High-speed 1Gbps LAN",
        "Backup Generator Support",
      ],
      status: "pending",
      submittedDate: "Today at 10:15 AM",
    },
    {
      id: "vr-2",
      eventName: "Linux Kernel Development Workshop",
      club: "FOSS Cell",
      requestedVenue: "CS Lab 2",
      date: "Sept 10, 2026",
      timeSlot: "01:30 PM - 05:30 PM",
      expectedAttendance: "65 Students",
      coordinator: "Arjun K (S6 CSE)",
      contactPhone: "+91 98451 12345",
      equipment: ["Projector", "LAN & Workstation Boot Access"],
      status: "approved",
      submittedDate: "Yesterday at 04:30 PM",
    },
  ]);

  // Mock Data: Venue Matrix
  const venuesList = [
    {
      name: "Main Auditorium",
      capacity: 600,
      status: "Booked (Sept 15)",
      isAvailableToday: true,
      type: "Large Hall",
    },
    {
      name: "CS Lab 2",
      capacity: 70,
      status: "Booked (Sept 10)",
      isAvailableToday: false,
      type: "Computing Lab",
    },
    {
      name: "Mechanical Seminar Hall",
      capacity: 200,
      status: "Available",
      isAvailableToday: true,
      type: "Seminar Hall",
    },
    {
      name: "Open Air Theatre (OAT)",
      capacity: 1200,
      status: "Available",
      isAvailableToday: true,
      type: "Outdoor Amphitheatre",
    },
  ];

  // Mock Data: Club Advisor Event Proposals to be approved
  // Specific format requested:
  // Club Name -- Event Name | Event Description | Venue | Date & Time | Name of Student Co-ordinator and Contact | Name of Event in-charge
  const [clubProposals, setClubProposals] = useState([
    {
      id: "cp-1",
      clubName: "IEEE Student Branch",
      eventName: "HackHive 2026",
      description:
        "24-hour national hackathon focused on AI and sustainable tech solutions. Requires faculty endorsement for official college permissions and certificates.",
      venue: "Main Auditorium & CS Labs",
      dateTime: "Sept 15, 2026 • 08:00 AM - Sept 16, 09:00 AM",
      studentCoordinator: "Devan (S4 CSE)",
      studentContact: "+91 98765 43210",
      eventInCharge: "Dr. K. R. Sharma (Dept of CS)",
      status: "pending",
    },
    {
      id: "cp-2",
      clubName: "TinkerHub Campus Chapter",
      eventName: "Web3 & AI Hands-on Bootcamp Series",
      description:
        "3-weekend hands-on development series with guest industry mentors covering smart contract fundamentals and LLM orchestration.",
      venue: "Seminar Complex A",
      dateTime: "Sept 22, 2026 • 10:00 AM - 04:30 PM",
      studentCoordinator: "Ananya S (S6 CSE)",
      studentContact: "+91 94451 67890",
      eventInCharge: "Prof. Geetha Nair (Dept of ECE)",
      status: "pending",
    },
    {
      id: "cp-3",
      clubName: "IEEE Student Branch",
      eventName: "Annual IEEE Tech Day & Paper Presentation",
      description:
        "Student research paper track with IEEE Xplore publishing assistance and keynote talks by distinguished ACM/IEEE fellows.",
      venue: "Mechanical Seminar Hall",
      dateTime: "Oct 04, 2026 • 09:30 AM - 05:00 PM",
      studentCoordinator: "Rahul M (S7 EEE)",
      studentContact: "+91 91234 56780",
      eventInCharge: "Dr. Joseph Thomas (Dept of ME)",
      status: "approved",
    },
  ]);

  // Mock Data: Event In-Charge Event Proposals to be approved
  // Specific format requested:
  // Club Name -- Event Name | Event Description | Venue | Date & Time | Name of Student Co-ordinator and Contact | Name of Club Advisor
  const [eventInChargeProposals, setEventInChargeProposals] = useState([
    {
      id: "eic-1",
      clubName: "Robotics Club",
      eventName: "RoboWars & Drone Obstacle Arena",
      description:
        "Inter-college combat robotics competition featuring 15kg/30kg weight classes and autonomous drone maze navigation challenge.",
      venue: "Mechanical Seminar Hall & Courtyard",
      dateTime: "Sept 18, 2026 • 09:00 AM - 04:00 PM",
      studentCoordinator: "Pooja R (S5 ME)",
      studentContact: "+91 97123 99881",
      clubAdvisor: "Dr. Alex Varghese (Dept of ME)",
      status: "pending",
    },
    {
      id: "eic-2",
      clubName: "FOSS Cell",
      eventName: "Linux Kernel Development Workshop",
      description:
        "Hands-on session on Linux architecture, custom kernel building, and open-source contribution guidelines.",
      venue: "CS Lab 2",
      dateTime: "Sept 10, 2026 • 01:30 PM - 05:30 PM",
      studentCoordinator: "Arjun K (S6 CSE)",
      studentContact: "+91 98451 12345",
      clubAdvisor: "Dr. Sarah Jenkins (Dept of CSE)",
      status: "pending",
    },
    {
      id: "eic-3",
      clubName: "FOSS Cell",
      eventName: "Software Freedom Day Hack & Install Fest",
      description:
        "Annual celebration of free & open source software with distro installations, open-source hardware demos, and community workshops.",
      venue: "Central Seminar Hall",
      dateTime: "Sept 20, 2026 • 09:00 AM - 05:00 PM",
      studentCoordinator: "Siddharth P (S4 CS)",
      studentContact: "+91 98980 11223",
      clubAdvisor: "Prof. Rekha Mathew (Dept of IT)",
      status: "approved",
    },
  ]);

  // Real Notifications & Incoming Delegation Requests
  const [notifications, setNotifications] = useState([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [delegationModal, setDelegationModal] = useState(null);
  const [delegationRejectMode, setDelegationRejectMode] = useState(false);
  const [delegationRejectReason, setDelegationRejectReason] = useState("");
  const [delegationBusy, setDelegationBusy] = useState(false);

  const loadNotificationsAndDelegations = useCallback(async () => {
    setIsLoadingNotifications(true);
    try {
      const [notifRes, delegRes] = await Promise.all([
        notificationsApi.getNotifications().catch(() => []),
        adminApi.getMyDelegations().catch(() => []),
      ]);
      const notifRows = Array.isArray(notifRes)
        ? notifRes
        : notifRes?.results || [];
      const delegRows = Array.isArray(delegRes)
        ? delegRes
        : delegRes?.results || [];
      setNotifications(
        notifRows.map((n) => ({
          id: n.id,
          title: n.title,
          desc: n.message || n.desc || "",
          time: n.created_at
            ? new Date(n.created_at).toLocaleString()
            : "",
          category: n.category || "general",
          is_read: Boolean(n.is_read),
          link: n.link || "",
        })),
      );
      setMyDelegations(delegRows);
    } finally {
      setIsLoadingNotifications(false);
    }
  }, []);

  useEffect(() => {
    loadNotificationsAndDelegations();
  }, [loadNotificationsAndDelegations]);

  const getLinkedDelegation = (notification) => {
    if (!notification?.link) return null;
    const match = notification.link.match(/\/delegations\/(\d+)/);
    if (!match) return null;
    const delegId = Number(match[1]);
    return myDelegations.find((d) => d.id === delegId) || null;
  };

  const handleOpenNotification = async (n) => {
    const linked = getLinkedDelegation(n);
    if (!n.is_read && n.id) {
      try {
        await notificationsApi.markRead(n.id);
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === n.id ? { ...item, is_read: true } : item,
          ),
        );
      } catch {
        // ignore read-mark errors
      }
    }
    if (linked) {
      setDelegationModal(linked);
      setDelegationRejectMode(false);
      setDelegationRejectReason("");
    } else if (n.category === "delegation_request") {
      showToast("Loading delegation request details...");
      await loadNotificationsAndDelegations();
    }
  };

  const handleRespondDelegation = async (decision) => {
    if (!delegationModal) return;
    if (decision === "reject" && !delegationRejectReason.trim()) {
      showToast("Please provide a reason before rejecting.");
      return;
    }
    setDelegationBusy(true);
    try {
      await adminApi.respondDelegation(
        delegationModal.id,
        decision,
        decision === "reject" ? delegationRejectReason.trim() : "",
      );
      showToast(
        decision === "accept"
          ? "Delegation accepted. College Admin has been notified."
          : "Delegation rejected. Your reason was sent to College Admin.",
      );
      setDelegationModal(null);
      setDelegationRejectMode(false);
      setDelegationRejectReason("");
      await loadNotificationsAndDelegations();
      if (decision === "accept") {
        await loadPendingApprovals();
      }
    } catch (err) {
      showToast(err?.message || "Could not submit your response.");
    } finally {
      setDelegationBusy(false);
    }
  };

  // Mock Data: Event History
  const [eventHistory] = useState([
    {
      id: 1,
      title: "Web3 & AI Summit",
      role: "Faculty Presiding Officer",
      date: "August 12, 2026",
      club: "TinkerHub",
      status: "Completed",
      attendees: 320,
    },
    {
      id: 2,
      title: "Git & GitHub Bootcamp",
      role: "Lab Supervisor",
      date: "July 28, 2026",
      club: "FOSS Cell",
      status: "Completed",
      attendees: 85,
    },
    {
      id: 3,
      title: "National Robotics Conclave",
      role: "Venue Coordinator",
      date: "April 14, 2026",
      club: "Robotics Club",
      status: "Completed",
      attendees: 210,
    },
  ]);

  const loadPendingApprovals = useCallback(async () => {
    setIsLoadingApprovals(true);
    try {
      const pending = await Promise.race([
        approvalsApi.getPendingApprovals(),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Approval request timed out.")),
            30000,
          ),
        ),
      ]);
      const rows = Array.isArray(pending) ? pending : pending?.results || [];
      setClubProposals(
        rows
          .filter(
            (event) =>
              event.current_stage === "CLUB_ADVISOR" ||
              event.current_stage === "HRD_CELL",
          )
          .map(mapBackendProposal),
      );
      setVenueRequests(
        rows
          .filter((event) => event.current_stage === "VENUE_COORDINATOR")
          .map(mapBackendVenueRequest),
      );
      setEventInChargeProposals(
        rows
          .filter((event) => event.current_stage === "EVENT_IN_CHARGE")
          .map(mapBackendProposal),
      );
    } catch (error) {
      setClubProposals([]);
      setVenueRequests([]);
      setEventInChargeProposals([]);
      showToast(
        error.message || "Could not load approvals from the backend.",
      );
    } finally {
      setIsLoadingApprovals(false);
    }
  }, []);

  useEffect(() => {
    loadPendingApprovals();
  }, [loadPendingApprovals]);

  // Venue Coordinator Actions
  const handleApproveVenue = async (requestId) => {
    try {
      const result = await approvalsApi.approveProposal(requestId);
      setVenueRequests((prev) => prev.filter((req) => req.id !== requestId));
      showToast(
        `Venue booking approved and sent to ${nextStageLabels[result?.event?.current_stage] || "the next approval stage"}.`,
      );
    } catch (error) {
      showToast(error.message || "Venue approval failed.");
    }
  };

  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [isSubmittingReject, setIsSubmittingReject] = useState(false);

  const handleRejectVenue = (requestId) => {
    setRejectReason("");
    setRejectModal({
      id: requestId,
      type: "venue",
      title: "Decline Venue Request",
      subtitle: "Add an optional reason for declining this venue booking.",
    });
  };

  // Club Advisor Actions
  const handleApproveClubProposal = async (proposalId) => {
    try {
      const result = await approvalsApi.approveProposal(proposalId);
      setClubProposals((prev) => prev.filter((prop) => prop.id !== proposalId));
      showToast(
        `Event proposal approved and sent to ${nextStageLabels[result?.event?.current_stage] || "the next approval stage"}.`,
      );
    } catch (error) {
      showToast(error.message || "Event approval failed.");
    }
  };

  const handleRejectClubProposal = (proposalId) => {
    setRejectReason("");
    setRejectModal({
      id: proposalId,
      type: "advisor",
      title: "Reject Event Proposal",
      subtitle: "Add an optional reason so the Club Admin can revise and resubmit.",
    });
  };

  // Event In-Charge Actions
  const handleApproveAsInCharge = async (proposalId) => {
    try {
      const result = await approvalsApi.approveProposal(proposalId);
      setEventInChargeProposals((prev) =>
        prev.filter((prop) => prop.id !== proposalId),
      );
      showToast(
        `Event In-Charge approval saved and sent to ${nextStageLabels[result?.event?.current_stage] || "the next approval stage"}.`,
      );
    } catch (error) {
      showToast(error.message || "Event In-Charge approval failed.");
    }
  };

  const handleRejectAsInCharge = (proposalId) => {
    setRejectReason("");
    setRejectModal({
      id: proposalId,
      type: "in_charge",
      title: "Reject Event Proposal",
      subtitle: "Add an optional reason for rejecting this event request.",
    });
  };

  const handleConfirmReject = async (e) => {
    if (e) e.preventDefault();
    if (!rejectModal || isSubmittingReject) return;
    setIsSubmittingReject(true);
    try {
      await approvalsApi.rejectProposal(rejectModal.id, rejectReason.trim());
      if (rejectModal.type === "venue") {
        setVenueRequests((prev) => prev.filter((req) => req.id !== rejectModal.id));
        showToast("Venue request rejected and saved.");
      } else if (rejectModal.type === "advisor") {
        setClubProposals((prev) => prev.filter((prop) => prop.id !== rejectModal.id));
        showToast("Event proposal rejected and saved.");
      } else {
        setEventInChargeProposals((prev) =>
          prev.filter((prop) => prop.id !== rejectModal.id),
        );
        showToast("Event In-Charge rejection saved.");
      }
      setRejectModal(null);
      setRejectReason("");
    } catch (error) {
      showToast(error.message || "Rejection failed.");
    } finally {
      setIsSubmittingReject(false);
    }
  };

  // Indices for sliding active indicators
  const coreActiveIndex = CORE_TABS.indexOf(activeTab);
  const roleActiveIndex = activeRoleTabs.indexOf(activeTab);

  // Pending count badges
  const pendingVenueCount = venueRequests.filter(
    (r) => r.status === "pending" && Number.isInteger(r.id),
  ).length;
  const pendingClubProposalCount = clubProposals.filter(
    (p) => p.status === "pending" && Number.isInteger(p.id),
  ).length;
  const pendingEventInChargeCount = eventInChargeProposals.filter(
    (p) => p.status === "pending" && Number.isInteger(p.id),
  ).length;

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
      {/* DESKTOP FLOATING LIQUID GLASS SIDEBAR WITH CONDITIONAL ROLE PANEL */}
      {/* ========================================================================= */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-40 p-4 transition-all duration-300 gap-3 ${isSidebarExpanded ? "w-64" : "w-20"}`}
      >
        {/* PANEL 1: HAMBURGER TOGGLE + HIVE LOGO */}
        <div className="liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-2.5 w-max cursor-pointer">
          <button
            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0"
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
            className="flex items-center gap-2 pr-2 shrink-0"
          >
            <img
              src="/hive_logo.png"
              alt="Hive logo"
              className="h-5 w-auto object-contain shrink-0"
            />
            <span className="text-lg font-black tracking-tight">Hive</span>
            <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-500 dark:text-amber-400 border border-amber-400/30">
              Faculty
            </span>
          </div>
        </div>

        {/* PANEL 2: CORE FACULTY FLOATING PANEL (Notifications, Event History ONLY) */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col gap-1.5 relative overflow-hidden">
          {/* Fluid Spring Sliding Active Pill Indicator */}
          {coreActiveIndex !== -1 && (
            <div
              className="liquid-pill-slide absolute left-2 right-2 rounded-full bg-amber-400/90 dark:bg-amber-500/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(245,158,11,0.35)] pointer-events-none"
              style={{
                height: "44px",
                top: `calc(8px + ${coreActiveIndex * 50}px)`,
              }}
            />
          )}

          {/* Notifications */}
          <button
            onClick={() => handleTabSwitch("notifications")}
            title="Notifications"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-between gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-colors duration-300 relative z-10 ${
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
                className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 transition-colors ${activeTab === "notifications" ? "bg-slate-950/20 text-slate-950" : "bg-slate-950/10 dark:bg-white/10 text-slate-900 dark:text-white"}`}
              >
                3
              </span>
            ) : (
              <span
                className={`absolute top-2 right-2.5 w-2 h-2 rounded-full ${activeTab === "notifications" ? "bg-slate-950" : "bg-amber-500 animate-pulse"}`}
              ></span>
            )}
          </button>

          {/* Event History */}
          <button
            onClick={() => handleTabSwitch("history")}
            title="Event History"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-start gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-colors duration-300 relative z-10 ${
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
              <span className="truncate">Event History</span>
            )}
          </button>
        </div>

        {/* PANEL 3: SECOND FLOATING PANEL JUST BELOW PANEL 2 */}
        {/* COMPLETELY INVISIBLE if faculty has none of the 3 special roles */}
        {hasSpecialRoles && (
          <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col gap-1.5 relative overflow-hidden transition-all animate-slide-right">
            {/* Small label when expanded */}
            {isSidebarExpanded && (
              <div className="px-3 pt-1 pb-0.5 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-300">
                <span>Special Roles</span>
              </div>
            )}

            {/* Fluid Sliding Active Pill for Role Panel */}
            {roleActiveIndex !== -1 && (
              <div
                className="liquid-pill-slide absolute left-2 right-2 rounded-full bg-amber-400/90 dark:bg-amber-500/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(245,158,11,0.35)] pointer-events-none"
                style={{
                  height: "44px",
                  top: `calc(${isSidebarExpanded ? "28px" : "8px"} + ${roleActiveIndex * 50}px)`,
                }}
              />
            )}

            {/* Role 1: Venue Coordinator Tab */}
            {roles.isVenueCoordinator && (
              <button
                onClick={() => handleTabSwitch("venue_coordinator")}
                title="Venue Coordinator Portal"
                className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-between gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-all duration-300 relative z-10 ${
                  activeTab === "venue_coordinator"
                    ? "text-slate-950 font-black"
                    : "text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Building/Hall Icon */}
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
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  {isSidebarExpanded && (
                    <span className="truncate">Venue Coordinator</span>
                  )}
                </div>

                {isSidebarExpanded ? (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 transition-colors ${
                      activeTab === "venue_coordinator"
                        ? "bg-slate-950/20 text-slate-950"
                        : "bg-amber-400 text-slate-950"
                    }`}
                  >
                    {pendingVenueCount}
                  </span>
                ) : (
                  pendingVenueCount > 0 && (
                    <span
                      className={`absolute top-2 right-2.5 w-2 h-2 rounded-full ${activeTab === "venue_coordinator" ? "bg-slate-950" : "bg-amber-500 animate-pulse"}`}
                    ></span>
                  )
                )}
              </button>
            )}

            {/* Role 2: Club Advisor Tab */}
            {roles.isClubAdvisor && (
              <button
                onClick={() => handleTabSwitch("club_advisor")}
                title="Club Advisor Portal"
                className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-between gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-all duration-300 relative z-10 ${
                  activeTab === "club_advisor"
                    ? "text-slate-950 font-black"
                    : "text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Advisor / Shield Badge Icon */}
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
                  {isSidebarExpanded && (
                    <span className="truncate">Club Advisor</span>
                  )}
                </div>

                {isSidebarExpanded ? (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 transition-colors ${
                      activeTab === "club_advisor"
                        ? "bg-slate-950/20 text-slate-950"
                        : "bg-amber-400 text-slate-950"
                    }`}
                  >
                    {pendingClubProposalCount}
                  </span>
                ) : (
                  pendingClubProposalCount > 0 && (
                    <span
                      className={`absolute top-2 right-2.5 w-2 h-2 rounded-full ${activeTab === "club_advisor" ? "bg-slate-950" : "bg-amber-500 animate-pulse"}`}
                    ></span>
                  )
                )}
              </button>
            )}

            {roles.isHrdCell && (
              <button
                onClick={() => handleTabSwitch("hrd_cell")}
                title="HRD Cell Portal"
                className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-between gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-all duration-300 relative z-10 ${
                  activeTab === "hrd_cell"
                    ? "text-slate-950 font-black"
                    : "text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-lg">✓</span>
                  {isSidebarExpanded && (
                    <span className="truncate">HRD Cell</span>
                  )}
                </div>
                {isSidebarExpanded && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold">
                    {pendingClubProposalCount}
                  </span>
                )}
              </button>
            )}

            {/* Role 3: Event In-Charge Tab */}
            {roles.isEventInCharge && (
              <button
                onClick={() => handleTabSwitch("event_in_charge")}
                title="Event In-Charge Portal"
                className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-between gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-all duration-300 relative z-10 ${
                  activeTab === "event_in_charge"
                    ? "text-slate-950 font-black"
                    : "text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Event In-Charge Checklist/UserCheck Icon */}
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
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                  {isSidebarExpanded && (
                    <span className="truncate">Event In-Charge</span>
                  )}
                </div>

                {isSidebarExpanded ? (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 transition-colors ${
                      activeTab === "event_in_charge"
                        ? "bg-slate-950/20 text-slate-950"
                        : "bg-amber-400 text-slate-950"
                    }`}
                  >
                    {pendingEventInChargeCount}
                  </span>
                ) : (
                  pendingEventInChargeCount > 0 && (
                    <span
                      className={`absolute top-2 right-2.5 w-2 h-2 rounded-full ${activeTab === "event_in_charge" ? "bg-slate-950" : "bg-amber-500 animate-pulse"}`}
                    ></span>
                  )
                )}
              </button>
            )}
          </div>
        )}

        {/* PANEL 4: THEME TOGGLE & FACULTY PROFILE CARD (PINNED TO BOTTOM) */}
        <div className="mt-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col gap-2 relative overflow-hidden">
          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            title="Toggle Theme"
            className={`liquid-tap w-full flex items-center ${isSidebarExpanded ? "justify-between px-3.5 py-2.5" : "justify-center py-2.5"} rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-slate-700 dark:text-amber-400 transition-colors font-bold text-xs`}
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
            title="Faculty Profile & Role Settings"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "gap-3 p-2 text-left" : "justify-center p-1"} rounded-full transition-colors relative z-10 ${
              activeTab === "profile"
                ? "text-slate-950 font-black"
                : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
            }`}
          >
            <img
              src={facultyInfo.avatar}
              alt="Faculty Profile"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
            />
            {isSidebarExpanded && (
              <div className="overflow-hidden min-w-0">
                <h4
                  className={`font-bold text-xs truncate leading-tight ${activeTab === "profile" ? "text-slate-950" : "text-slate-900 dark:text-white"}`}
                >
                  {facultyInfo.name}
                </h4>
                <p
                  className={`text-[10px] font-semibold truncate leading-tight ${activeTab === "profile" ? "text-slate-900" : "text-amber-500"}`}
                >
                  {facultyInfo.facultyId}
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
        className={`flex-1 transition-all duration-300 ${isSidebarExpanded ? "lg:pl-64" : "lg:pl-24"} lg:pr-80 w-full min-h-screen flex flex-col pt-18 pb-28 lg:py-6 overflow-x-hidden relative z-10`}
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
              {activeTab === "venue_coordinator"
                ? "Venue Coordinator"
                : activeTab === "club_advisor"
                  ? "Club Advisor"
                  : activeTab === "event_in_charge"
                    ? "Event In-Charge"
                    : activeTab === "notifications"
                      ? "Notifications"
                      : activeTab === "history"
                        ? "Event History"
                        : "Faculty Profile"}
            </span>
          </div>

          <div className="liquid-tap pointer-events-auto bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-2.5 py-1.5 rounded-full shadow-sm flex items-center gap-1">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1.5 rounded-full text-slate-700 dark:text-amber-400 hover:bg-black/5 dark:hover:bg-white/10 transition-all"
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
            {/* TAB 1: NOTIFICATIONS VIEW (DEFAULT VIEW FOR REGULAR FACULTY) */}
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
                      title="Faculty Notifications"
                      count={notifications.length}
                    />
                  </div>

                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Dept of CS
                  </span>
                </div>

                <div className="space-y-3">
                  {isLoadingNotifications ? (
                    <div className="p-6 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Loading notifications...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl text-center space-y-1">
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        No notifications yet
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Delegation requests and workflow updates will appear here.
                      </p>
                    </div>
                  ) : (
                    notifications.map((n) => {
                      const linked = getLinkedDelegation(n);
                      const isPendingDelegation =
                        linked && linked.status === "PENDING";
                      return (
                        <div
                          key={n.id}
                          onClick={() => handleOpenNotification(n)}
                          className={`p-5 bg-white dark:bg-[#202225] border rounded-3xl shadow-sm transition-all w-full flex items-start justify-between gap-3 ${
                            linked
                              ? "cursor-pointer hover:border-amber-400"
                              : ""
                          } ${
                            isPendingDelegation
                              ? "border-amber-400/70 ring-1 ring-amber-400/30"
                              : !n.is_read
                                ? "border-amber-400/40"
                                : "border-slate-200 dark:border-white/10"
                          }`}
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {!n.is_read && (
                                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                              )}
                              <span className="font-bold text-base text-slate-900 dark:text-slate-100">
                                {n.title}
                              </span>
                              <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                                {n.category.replace(/_/g, " ")}
                              </span>
                              {linked && (
                                <span
                                  className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full border ${
                                    linked.status === "PENDING"
                                      ? "bg-amber-400/20 text-amber-600 dark:text-amber-300 border-amber-400/40"
                                      : linked.status === "ACCEPTED"
                                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                                        : "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30"
                                  }`}
                                >
                                  {linked.status}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {n.desc}
                            </p>
                            {isPendingDelegation && (
                              <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                                Tap to Accept or Reject this delegation request →
                              </p>
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-amber-500 shrink-0 text-right">
                            {n.time}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 2: EVENT HISTORY (CORE FACULTY TAB) */}
            {/* =============================================================== */}
            {activeTab === "history" && (
              <div className="space-y-4 w-full">
                <div className="liquid-tap inline-flex items-center gap-2 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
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
                    title="Faculty Event History"
                    count={eventHistory.length}
                  />
                </div>

                <div className="space-y-3">
                  {eventHistory.map((h) => (
                    <div
                      key={h.id}
                      className="p-5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all w-full"
                    >
                      <div className="space-y-1">
                        <h4 className="font-bold text-lg text-slate-900 dark:text-white">
                          {h.title}
                        </h4>
                        <p className="text-xs text-amber-500 font-semibold">
                          {h.role}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                          Organized by {h.club} • {h.date} • {h.attendees}{" "}
                          attendees
                        </p>
                      </div>
                      <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold px-3 py-1.5 rounded-full shadow-sm self-start sm:self-center">
                        {h.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 3: VENUE COORDINATOR WORKSPACE (SPECIAL ROLE VIEW) */}
            {/* =============================================================== */}
            {activeTab === "venue_coordinator" && roles.isVenueCoordinator && (
              <div className="space-y-6 w-full">
                {/* Header Pill */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="liquid-tap inline-flex items-center gap-2.5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm">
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
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                    <FadingTitle
                      title="Venue Coordinator Portal"
                      count={pendingVenueCount}
                    />
                  </div>

                  <span className="text-xs px-3 py-1.5 rounded-full bg-amber-400/20 text-amber-500 dark:text-amber-400 font-bold border border-amber-400/30">
                    {pendingVenueCount} Pending Requests
                  </span>
                </div>

                {/* Venue Booking Requests */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Club Venue Booking Requests
                    </h3>
                  </div>

                  {venueRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-sm space-y-4 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/5 dark:border-white/10 pb-3">
                        <div>
                          <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                            {req.club}
                          </span>
                          <h4 className="text-lg font-black text-slate-900 dark:text-white">
                            {req.eventName}
                          </h4>
                        </div>
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-bold self-start sm:self-center uppercase ${
                            req.status === "approved"
                              ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                              : req.status === "rejected"
                                ? "bg-rose-500/20 text-rose-500 border border-rose-500/30"
                                : "bg-amber-400 text-slate-950"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1">
                          <span className="text-slate-500 dark:text-slate-400 font-semibold">
                            Requested Hall / Space:
                          </span>
                          <p className="font-extrabold text-sm text-slate-900 dark:text-amber-400">
                            {req.requestedVenue}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">
                            {req.date} • {req.timeSlot}
                          </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1">
                          <span className="text-slate-500 dark:text-slate-400 font-semibold">
                            Student Organizer & Footfall:
                          </span>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {req.coordinator}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">
                            Expected: {req.expectedAttendance}
                          </p>
                        </div>
                      </div>

                      {req.status === "pending" ? (
                        <div className="pt-2 flex flex-wrap gap-3">
                          <button
                            onClick={() => handleApproveVenue(req.id)}
                            className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 font-black py-3 rounded-full text-xs transition-all shadow-md flex items-center justify-center gap-2"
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
                            Approve Venue Booking
                          </button>

                          <button
                            onClick={() => handleRejectVenue(req.id)}
                            className="liquid-tap px-5 py-3 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 font-bold text-xs transition-colors border border-rose-500/20"
                          >
                            Decline
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 dark:text-slate-400 italic">
                          Action completed on {req.submittedDate}. Status:{" "}
                          <span className="font-bold capitalize">
                            {req.status}
                          </span>
                          .
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Venue Availability Matrix */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Campus Venues
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {venuesList.map((venue, idx) => (
                      <div
                        key={idx}
                        className="liquid-tap p-4 rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between"
                      >
                        <div className="space-y-0.5">
                          <h5 className="font-bold text-sm text-slate-900 dark:text-white">
                            {venue.name}
                          </h5>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {venue.type} • Capacity {venue.capacity}
                          </p>
                          <span className="text-[11px] font-semibold text-amber-500">
                            {venue.status}
                          </span>
                        </div>
                        <span
                          className={`w-3 h-3 rounded-full ${venue.isAvailableToday ? "bg-emerald-500 ring-4 ring-emerald-500/20" : "bg-rose-500 ring-4 ring-rose-500/20"}`}
                          title={
                            venue.isAvailableToday
                              ? "Available Today"
                              : "Occupied"
                          }
                        ></span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 4: CLUB ADVISOR WORKSPACE (SPECIAL ROLE VIEW) */}
            {/* =============================================================== */}
            {/* Statistics removed as requested. Shows only proposals with specified fields */}
            {(activeTab === "club_advisor" ||
              activeTab === "hrd_cell" ||
              activeTab === "event_in_charge") &&
              (roles.isClubAdvisor ||
                roles.isHrdCell ||
                roles.isEventInCharge) && (
                <div className="space-y-6 w-full">
                  {/* Header Pill */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="liquid-tap inline-flex items-center gap-2.5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm">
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
                        title={`${currentRoleLabel} Portal`}
                        count={pendingClubProposalCount}
                      />
                    </div>

                    <span className="text-xs px-3 py-1.5 rounded-full bg-amber-400/20 text-amber-500 dark:text-amber-400 font-bold border border-amber-400/30">
                      {faculty?.role === "CLUB_ADVISOR"
                        ? "Advised Clubs: IEEE & TinkerHub"
                        : `${currentRoleLabel} Approval Queue`}
                    </span>
                  </div>

                  {/* Section: Proposals Awaiting Faculty Advisor Endorsement */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Event Proposals & Approvals
                      </h3>
                      <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="text-xs text-slate-500 hover:text-amber-500 font-bold"
                      >
                        Refresh from backend
                      </button>
                    </div>

                    {isLoadingApprovals ? (
                      <p className="text-sm text-slate-500">
                        Loading event requests...
                      </p>
                    ) : clubProposals.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No event requests are currently waiting for your
                        approval.
                      </p>
                    ) : (
                      clubProposals
                        .filter((prop) => Number.isInteger(prop.id))
                        .map((prop) => (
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
                                    ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                                    : prop.status === "rejected"
                                      ? "bg-rose-500/20 text-rose-500 border border-rose-500/30"
                                      : "bg-amber-400 text-slate-950"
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

                            {/* Details Grid: Venue, Date & Time, Student Coordinator & Contact, Name of Event in-charge */}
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
                                <span className="text-amber-500 font-semibold block">
                                  {prop.studentContact}
                                </span>
                              </div>

                              <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1">
                                <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                                  Name of Event In-Charge
                                </span>
                                <span className="font-bold text-slate-900 dark:text-white block">
                                  {prop.eventInCharge}
                                </span>
                              </div>
                            </div>

                            {/* Actions */}
                            {prop.status === "pending" ? (
                              <div className="pt-2 flex flex-wrap gap-3">
                                <button
                                  onClick={() =>
                                    handleApproveClubProposal(prop.id)
                                  }
                                  className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 font-black py-3 rounded-full text-xs transition-all shadow-md flex items-center justify-center gap-2"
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
                                  onClick={() =>
                                    handleRejectClubProposal(prop.id)
                                  }
                                  className="liquid-tap px-6 py-3 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 font-bold text-xs transition-colors border border-rose-500/20"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <div
                                className={`text-xs font-bold flex items-center gap-1.5 ${
                                  prop.status === "approved"
                                    ? "text-emerald-500"
                                    : "text-rose-500"
                                }`}
                              >
                                {prop.status === "approved"
                                  ? "✓ Event proposal approved."
                                  : "✕ Event proposal rejected."}
                              </div>
                            )}
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}

            {/* =============================================================== */}
            {/* TAB 5: EVENT IN-CHARGE WORKSPACE (THIRD ROLE VIEW) */}
            {/* =============================================================== */}
            {/* Specific format requested:
                Club Name -- Event Name | Event Description | Venue | Date & Time | Name of Student Co-ordinator and Contact | Name of Club Advisor */}
            {activeTab === "event_in_charge" && roles.isEventInCharge && (
              <div className="space-y-6 w-full">
                {/* Header Pill */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="liquid-tap inline-flex items-center gap-2.5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm">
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
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                      />
                    </svg>
                    <FadingTitle
                      title="Event In-Charge Portal"
                      count={pendingEventInChargeCount}
                    />
                  </div>

                  <span className="text-xs px-3 py-1.5 rounded-full bg-amber-400/20 text-amber-500 dark:text-amber-400 font-bold border border-amber-400/30">
                    {pendingEventInChargeCount} Proposals Awaiting In-Charge
                    Approval
                  </span>
                </div>

                {/* Section: Proposals Awaiting Event In-Charge Approval */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Assigned Event Proposals
                    </h3>
                    <span className="text-xs text-slate-500">
                      In-Charge Clearance
                    </span>
                  </div>

                  {eventInChargeProposals.map((prop) => (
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
                              ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                              : prop.status === "rejected"
                                ? "bg-rose-500/20 text-rose-500 border border-rose-500/30"
                                : "bg-amber-400 text-slate-950"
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

                      {/* Details Grid: Venue, Date & Time, Student Coordinator & Contact, Name of Club Advisor */}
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
                          <span className="text-amber-500 font-semibold block">
                            {prop.studentContact}
                          </span>
                        </div>

                        <div className="p-3 rounded-2xl bg-black/5 dark:bg-black/20 space-y-1">
                          <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                            Name of Club Advisor
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white block">
                            {prop.clubAdvisor}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      {prop.status === "pending" ? (
                        <div className="pt-2 flex flex-wrap gap-3">
                          <button
                            onClick={() => handleApproveAsInCharge(prop.id)}
                            className="liquid-tap flex-1 bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 font-black py-3 rounded-full text-xs transition-all shadow-md flex items-center justify-center gap-2"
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
                            onClick={() => handleRejectAsInCharge(prop.id)}
                            className="liquid-tap px-6 py-3 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 font-bold text-xs transition-colors border border-rose-500/20"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`text-xs font-bold flex items-center gap-1.5 ${
                            prop.status === "approved"
                              ? "text-emerald-500"
                              : "text-rose-500"
                          }`}
                        >
                          {prop.status === "approved"
                            ? "✓ Event proposal approved."
                            : "✕ Event proposal rejected."}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* TAB 6: FACULTY PROFILE VIEW */}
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
                  <FadingTitle title="Faculty Profile" />
                </div>

                {/* Profile Card */}
                <div className="liquid-tap flex flex-col items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 p-8 rounded-3xl shadow-sm text-center relative w-full">
                  <div className="relative mb-4">
                    <img
                      src={facultyInfo.avatar}
                      alt="Faculty"
                      className="w-28 h-28 rounded-full object-cover ring-4 ring-amber-400"
                    />
                  </div>
                  <h2 className="text-2xl font-bold">{facultyInfo.name}</h2>
                  <p className="text-sm text-amber-500 font-semibold mt-1">
                    {facultyInfo.facultyId} • {facultyInfo.designation}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {facultyInfo.department}
                  </p>

                  <div className="flex flex-wrap justify-center gap-2 mt-4">
                    <span className="text-xs px-3 py-1 rounded-full bg-slate-200 dark:bg-white/10 font-bold">
                      Regular Faculty
                    </span>
                    {roles.isVenueCoordinator && (
                      <span className="text-xs px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black">
                        Venue Coordinator
                      </span>
                    )}
                    {roles.isClubAdvisor && (
                      <span className="text-xs px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black">
                        Club Advisor
                      </span>
                    )}
                    {roles.isEventInCharge && (
                      <span className="text-xs px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black">
                        Event In-Charge
                      </span>
                    )}
                  </div>
                </div>

                {/* Profile Action Buttons */}
                <div className="space-y-3 w-full">
                  <button
                    onClick={(e) => {
                      setPasswordTriggerRect(
                        e.currentTarget.getBoundingClientRect(),
                      );
                      setShowEditPassword(true);
                    }}
                    className={`liquid-tap w-full bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-6 py-4.5 rounded-full flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all duration-300 box-border ${
                      showEditPassword
                        ? "opacity-0 scale-95 pointer-events-none"
                        : "opacity-100 scale-100"
                    }`}
                  >
                    <span className="flex items-center gap-3">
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
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      Change Faculty Password
                    </span>
                    <svg
                      className="w-5 h-5 text-slate-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>

                  {onLogout && (
                    <button
                      onClick={onLogout}
                      className="liquid-tap w-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 px-6 py-4.5 rounded-full flex items-center justify-between font-semibold text-sm hover:bg-rose-500/20 shadow-sm transition-all box-border"
                    >
                      <span className="flex items-center gap-3">
                        <svg
                          className="w-5 h-5 text-rose-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                          />
                        </svg>
                        Sign Out / Log Out
                      </span>
                      <svg
                        className="w-5 h-5 text-rose-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP RIGHT WIDGET PANEL (EXACT NOTIFICATIONS FROM SCREENSHOT) */}
      {/* ========================================================================= */}
      <aside className="hidden lg:flex flex-col w-80 fixed inset-y-0 right-0 bg-[#f9edc1] dark:bg-[#36393E] border-l border-amber-900/10 dark:border-white/5 p-6 z-40 space-y-6 overflow-y-auto">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-white mb-4">
            Recent Notifications
          </h3>

          <div className="space-y-3">
            {notifications.length === 0 ? (
              <div className="p-4 rounded-3xl bg-white/40 dark:bg-white/5 border border-white/55 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                No recent notifications.
              </div>
            ) : (
              notifications.slice(0, 6).map((n) => {
                const linked = getLinkedDelegation(n);
                const isPendingDelegation =
                  linked && linked.status === "PENDING";
                return (
                  <div
                    key={n.id}
                    onClick={() => handleOpenNotification(n)}
                    className={`liquid-tap p-4 rounded-3xl bg-white/40 dark:bg-white/5 backdrop-blur-[7px] backdrop-saturate-150 border shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_16px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.04),0_4px_16px_rgba(0,0,0,0.2)] text-xs space-y-1 cursor-pointer hover:border-amber-500 transition-colors ${
                      isPendingDelegation
                        ? "border-amber-400 ring-1 ring-amber-400/40"
                        : "border-white/55 dark:border-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                        {n.title}
                      </div>
                      {linked && (
                        <span
                          className={`text-[9px] uppercase font-black px-1.5 py-0.5 rounded-full shrink-0 ${
                            linked.status === "PENDING"
                              ? "bg-amber-400 text-slate-950"
                              : linked.status === "ACCEPTED"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-rose-500/20 text-rose-300"
                          }`}
                        >
                          {linked.status}
                        </span>
                      )}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 line-clamp-3">
                      {n.desc}
                    </div>
                    {isPendingDelegation && (
                      <div className="pt-1 text-[10px] font-black text-amber-500 dark:text-amber-400">
                        Tap to respond (Accept / Reject)
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Faculty Special Action Shortcuts in Right Sidebar: Completely hidden if no special roles */}
        {hasSpecialRoles && (
          <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3 animate-slide-right">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Quick Faculty Actions
            </h4>
            <div className="space-y-2">
              {roles.isVenueCoordinator && (
                <button
                  onClick={() => handleTabSwitch("venue_coordinator")}
                  className="liquid-tap w-full p-3 rounded-2xl flex items-center justify-between text-xs font-bold bg-black/5 dark:bg-white/5 hover:bg-amber-400/20 text-slate-900 dark:text-slate-200 transition-all"
                >
                  <span>Review Venue Requests</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                    {pendingVenueCount}
                  </span>
                </button>
              )}

              {roles.isClubAdvisor && (
                <button
                  onClick={() => handleTabSwitch("club_advisor")}
                  className="liquid-tap w-full p-3 rounded-2xl flex items-center justify-between text-xs font-bold bg-black/5 dark:bg-white/5 hover:bg-amber-400/20 text-slate-950 dark:text-slate-200 transition-all"
                >
                  <span>Endorse Club Proposals</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                    {pendingClubProposalCount}
                  </span>
                </button>
              )}

              {roles.isEventInCharge && (
                <button
                  onClick={() => handleTabSwitch("event_in_charge")}
                  className="liquid-tap w-full p-3 rounded-2xl flex items-center justify-between text-xs font-bold bg-black/5 dark:bg-white/5 hover:bg-amber-400/20 text-slate-950 dark:text-slate-200 transition-all"
                >
                  <span>Review In-Charge Approvals</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black">
                    {pendingEventInChargeCount}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* ========================================================================= */}
      {/* ROLE CONFIGURATION MODAL (FOR TESTING COMBINATIONS) */}
      {/* ========================================================================= */}
      <MorphModal
        isOpen={showRoleConfigModal}
        onClose={() => setShowRoleConfigModal(false)}
        triggerRect={roleConfigTriggerRect}
        maxWidth="max-w-md"
        className="bg-[#f9edc1]/95 dark:bg-[#36393E]/95 backdrop-blur-2xl rounded-3xl border border-amber-900/15 dark:border-white/20 p-6 space-y-5"
      >
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
          <div>
            <h3 className="font-black text-lg">Faculty Role Manager</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toggle roles to test UI changes dynamically
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRoleConfigModal(false)}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Role 1: Regular Faculty */}
          <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Regular Faculty
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Standard view: Notifications, Event History
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">
              Always Active
            </span>
          </div>

          {/* Role 2: Venue Coordinator Toggle */}
          <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Venue Coordinator
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enables second floating panel tab & venue approvals
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={roles.isVenueCoordinator}
                onChange={() => {}}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 dark:bg-black/40 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
            </label>
          </div>

          {/* Role 3: Club Advisor Toggle */}
          <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Club Advisor
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enables second floating panel tab & proposal endorsements
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={roles.isClubAdvisor}
                onChange={() => {}}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 dark:bg-black/40 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
            </label>
          </div>

          {/* Role 4: Event In-Charge Toggle */}
          <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Event In-Charge
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enables second floating panel tab & in-charge approvals
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={roles.isEventInCharge}
                onChange={() => {}}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 dark:bg-black/40 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
            </label>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowRoleConfigModal(false)}
            className="liquid-tap w-full bg-amber-400 dark:bg-amber-500 text-slate-950 font-black py-3 rounded-full hover:bg-amber-500 transition-colors shadow-md text-sm cursor-pointer"
          >
            Done
          </button>
        </div>
      </MorphModal>

      {/* ========================================================================= */}
      {/* EDIT PASSWORD MODAL */}
      {/* ========================================================================= */}
      <MorphModal
        isOpen={showEditPassword}
        onClose={() => setShowEditPassword(false)}
        triggerRect={passwordTriggerRect}
        maxWidth="max-w-sm"
        className="bg-[#f9edc1]/95 dark:bg-[#36393E]/90 backdrop-blur-xl rounded-3xl border border-amber-900/15 dark:border-white/20 p-6 space-y-4"
      >
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
          <h3 className="font-bold text-lg">Change Faculty Password</h3>
          <button
            type="button"
            onClick={() => setShowEditPassword(false)}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setShowEditPassword(false);
            showToast("Password successfully updated.");
          }}
          className="space-y-4 mt-2"
        >
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.oldPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  oldPassword: e.target.value,
                })
              }
              className="w-full mt-1 px-4 py-2.5 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-amber-400 outline-none transition-shadow"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              New Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  newPassword: e.target.value,
                })
              }
              className="w-full mt-1 px-4 py-2.5 rounded-full bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm focus:ring-2 focus:ring-amber-400 outline-none transition-shadow"
            />
          </div>

          <button
            type="submit"
            className="liquid-tap w-full bg-amber-400 dark:bg-amber-500 text-slate-950 font-bold py-3 rounded-full hover:bg-amber-500 transition-colors mt-2 cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </MorphModal>

      {/* ========================================================================= */}
      {/* APPLE LIQUID GLASS FLOATING MOBILE NAVIGATION BAR */}
      {/* ========================================================================= */}
      <div className="lg:hidden fixed bottom-5 left-0 right-0 z-50 flex justify-center pointer-events-none w-full px-4">
        <nav className="relative w-full max-w-sm pointer-events-auto bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 p-1.5 flex items-center justify-around rounded-full shadow-lg overflow-hidden">
          {/* Notifications */}
          <button
            onClick={() => handleTabSwitch("notifications", "mobile")}
            className={`liquid-tap p-2.5 rounded-full transition-colors ${activeTab === "notifications" ? "text-amber-500 bg-black/10 dark:bg-white/10" : "text-slate-500"}`}
            title="Notifications"
          >
            <svg
              className="w-5 h-5"
              fill={activeTab === "notifications" ? "currentColor" : "none"}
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
          </button>

          {/* Event History */}
          <button
            onClick={() => handleTabSwitch("history", "mobile")}
            className={`liquid-tap p-2.5 rounded-full transition-colors ${activeTab === "history" ? "text-amber-500 bg-black/10 dark:bg-white/10" : "text-slate-500"}`}
            title="Event History"
          >
            <svg
              className="w-5 h-5"
              fill={activeTab === "history" ? "currentColor" : "none"}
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

          {/* Venue Coordinator (if enabled) */}
          {roles.isVenueCoordinator && (
            <button
              onClick={() => handleTabSwitch("venue_coordinator", "mobile")}
              className={`liquid-tap p-2.5 rounded-full transition-colors relative ${activeTab === "venue_coordinator" ? "text-amber-500 bg-black/10 dark:bg-white/10" : "text-slate-500"}`}
              title="Venue Coordinator"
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
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              {pendingVenueCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500"></span>
              )}
            </button>
          )}

          {/* Club Advisor (if enabled) */}
          {roles.isClubAdvisor && (
            <button
              onClick={() => handleTabSwitch("club_advisor", "mobile")}
              className={`liquid-tap p-2.5 rounded-full transition-colors relative ${activeTab === "club_advisor" ? "text-amber-500 bg-black/10 dark:bg-white/10" : "text-slate-500"}`}
              title="Club Advisor"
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
              {pendingClubProposalCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500"></span>
              )}
            </button>
          )}

          {/* Event In-Charge (if enabled) */}
          {roles.isEventInCharge && (
            <button
              onClick={() => handleTabSwitch("event_in_charge", "mobile")}
              className={`liquid-tap p-2.5 rounded-full transition-colors relative ${activeTab === "event_in_charge" ? "text-amber-500 bg-black/10 dark:bg-white/10" : "text-slate-500"}`}
              title="Event In-Charge"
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
              {pendingEventInChargeCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500"></span>
              )}
            </button>
          )}

          {/* Profile */}
          <button
            onClick={() => handleTabSwitch("profile", "mobile")}
            className={`liquid-tap p-2.5 rounded-full transition-colors ${activeTab === "profile" ? "text-amber-500 bg-black/10 dark:bg-white/10" : "text-slate-500"}`}
            title="Profile"
          >
            <svg
              className="w-5 h-5"
              fill={activeTab === "profile" ? "currentColor" : "none"}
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
      </div>

      {/* DELEGATION REQUEST ACCEPT / REJECT MODAL */}
      <MorphModal
        isOpen={Boolean(delegationModal)}
        onClose={() => {
          if (!delegationBusy) {
            setDelegationModal(null);
            setDelegationRejectMode(false);
            setDelegationRejectReason("");
          }
        }}
        triggerRect={null}
        maxWidth="max-w-md"
        className="rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-2xl p-5 sm:p-6 space-y-4"
      >
        {delegationModal && (
          <>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Delegation Request
                </h3>
                <span
                  className={`text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full border ${
                    delegationModal.status === "PENDING"
                      ? "bg-amber-400/20 text-amber-600 dark:text-amber-300 border-amber-400/40"
                      : delegationModal.status === "ACCEPTED"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                        : "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30"
                  }`}
                >
                  {delegationModal.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review the temporary approval duty requested by{" "}
                {delegationModal.created_by_name || "College Admin"}.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10 p-3.5 text-xs space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  Role
                </span>
                <span className="font-black text-slate-900 dark:text-white">
                  {delegationModal.role?.replace(/_/g, " ")}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  Covering for
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {delegationModal.delegator_name}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  Window
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200 text-right">
                  {new Date(delegationModal.starts_at).toLocaleString()} –{" "}
                  {new Date(delegationModal.ends_at).toLocaleString()}
                </span>
              </div>
              <div className="pt-1.5 border-t border-slate-200/70 dark:border-white/10">
                <span className="block text-slate-500 dark:text-slate-400 font-semibold mb-0.5">
                  Reason
                </span>
                <p className="text-slate-700 dark:text-slate-200">
                  {delegationModal.reason}
                </p>
              </div>
            </div>

            {delegationModal.status === "PENDING" ? (
              delegationRejectMode ? (
                <div className="space-y-3">
                  <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>
                      Reason for rejecting{" "}
                      <span className="text-rose-500">*</span>
                    </span>
                    <textarea
                      rows={3}
                      autoFocus
                      required
                      value={delegationRejectReason}
                      onChange={(e) =>
                        setDelegationRejectReason(e.target.value)
                      }
                      placeholder="Explain why you cannot take on this delegation..."
                      className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                    />
                  </label>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={delegationBusy}
                      onClick={() => setDelegationRejectMode(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={delegationBusy || !delegationRejectReason.trim()}
                      onClick={() => handleRespondDelegation("reject")}
                      className="px-5 py-2 rounded-xl text-xs font-black bg-rose-500 hover:bg-rose-600 text-white shadow-md transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {delegationBusy ? "Submitting..." : "Confirm Reject"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={delegationBusy}
                    onClick={() => setDelegationRejectMode(true)}
                    className="px-4 py-2 rounded-xl text-xs font-black bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 border border-rose-500/30 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={delegationBusy}
                    onClick={() => handleRespondDelegation("accept")}
                    className="px-5 py-2 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {delegationBusy ? "Accepting..." : "Accept"}
                  </button>
                </div>
              )
            ) : (
              <div className="space-y-3">
                {delegationModal.status === "REJECTED" &&
                  delegationModal.response_reason && (
                    <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-3 text-xs text-rose-700 dark:text-rose-200">
                      <span className="font-black block mb-0.5">
                        Your rejection reason:
                      </span>
                      {delegationModal.response_reason}
                    </div>
                  )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setDelegationModal(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </MorphModal>

      {/* REJECTION REASON POPUP MODAL */}
      <MorphModal
        isOpen={Boolean(rejectModal)}
        onClose={() => {
          if (!isSubmittingReject) setRejectModal(null);
        }}
        triggerRect={null}
        maxWidth="max-w-md"
        className="rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-2xl p-5 sm:p-6 space-y-4"
      >
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            {rejectModal?.title || "Reject Request"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {rejectModal?.subtitle || "Reason for rejecting this request (optional)."}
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
              onClick={() => setRejectModal(null)}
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
};

export default FacultyHome;
