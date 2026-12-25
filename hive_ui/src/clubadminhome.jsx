import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import MorphModal from "./MorphModal";
import LiquidSelect from "./LiquidSelect";
import eventsApi from "./api/events";
import clubsApi from "./api/clubs";
import venuesApi from "./api/venues";
import { getInitialDarkMode, persistDarkMode } from "./utils/theme";

const appLogo = "/hive_logo.png";
const clubProfilePic =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=200";

const approvalStageLabels = {
  CLUB_ADVISOR: "Club Advisor",
  EVENT_IN_CHARGE: "Event In-Charge",
  VENUE_COORDINATOR: "Venue Coordinator",
  HRD_CELL: "HRD Cell",
  PRINCIPAL: "Principal",
};

const APPROVAL_PIPELINE_STAGES = [
  { id: "CLUB_ADVISOR", label: "Club Advisor", role: "Faculty Advisor" },
  { id: "EVENT_IN_CHARGE", label: "Event In-Charge", role: "Department / Event Lead" },
  { id: "VENUE_COORDINATOR", label: "Venue Coordinator", role: "Facility & Slot Clearance" },
  { id: "HRD_CELL", label: "HRD Cell", role: "Institutional Review" },
  { id: "PRINCIPAL", label: "Principal Clearance", role: "Head of Institution" },
];

const formatTrackTimestamp = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const mapBackendProposalToEvent = (event) => ({
  id: event.id,
  title: event.title,
  subtitle: event.subtitle || "Club Event",
  summary: event.about || event.subtitle || "Event request",
  about: event.about || "",
  category: event.category || "Event",
  iconType: event.icon_type || "lightning",
  status:
    event.status === "PENDING"
      ? "Pending Approval"
      : event.status === "REJECTED"
        ? "Rejected"
        : event.status,
  backendStatus: event.status,
  isPublished: event.is_published,
  bannerImage: event.banner_image || "",
  registrationLink: event.registration_link || "",
  currentStage: event.current_stage,
  rejectionReason: event.rejection_reason || "No reason was provided.",
  resubmissionDeadline: event.resubmission_deadline,
  venue: event.venue_name || event.venue_details?.name || "Venue pending",
  venueId: event.venue,
  eventDate: event.date,
  timeSlot: event.time_slot,
  expectedParticipants: event.expected_participants,
  budget: event.budget || 0,
  specialRequirements: event.special_requirements || "",
  participantsCount: event.registrations_count || 0,
  unreadCount: 0,
  gradient: "from-amber-900 via-orange-950 to-neutral-950",
  registrationForm: event.registration_form || null,
  announcements: Array.isArray(event.broadcast_messages)
    ? [...event.broadcast_messages]
        .sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0))
        .map((msg) => ({
          id: msg.id,
          sender: msg.author_name || event.club_name || "Club Admin",
          role: "Club Admin",
          time: msg.created_at ? formatTrackTimestamp(msg.created_at) : "Sent",
          date: "Broadcast",
          message: msg.message,
          reactions: {},
        }))
    : [],
  messagesOpen: event.status === "APPROVED" && event.is_published,
  approvalLogs: Array.isArray(event.approval_logs) ? event.approval_logs : [],
  createdAt: event.created_at || null,
  createdByName: event.created_by_name || "",
  clubName: event.club_name || "",
});

const mapEventToTrackedRequest = (event) => {
  const logs = Array.isArray(event.approvalLogs) ? event.approvalLogs : [];
  const backendStatus = event.backendStatus || "PENDING";
  const currentStageKey = event.currentStage || "CLUB_ADVISOR";
  const currentStageIdx = APPROVAL_PIPELINE_STAGES.findIndex(
    (s) => s.id === currentStageKey,
  );
  const overallStatus =
    backendStatus === "APPROVED"
      ? "approved"
      : backendStatus === "REJECTED"
        ? "rejected"
        : "in_progress";

  const submittedStage = {
    id: "submitted",
    label: "Request Submitted",
    role: "Club Admin",
    approver: event.createdByName || event.clubName || "Club Admin",
    status: "approved",
    timestamp: event.createdAt ? formatTrackTimestamp(event.createdAt) : "Submitted",
    remark: event.subtitle || event.about || "Submitted event proposal for approval.",
  };

  const pipelineStages = APPROVAL_PIPELINE_STAGES.map((stage, idx) => {
    const stageLogs = logs.filter((l) => l.stage === stage.id);
    const latestLog = stageLogs[stageLogs.length - 1];

    if (
      backendStatus === "APPROVED" ||
      currentStageKey === "COMPLETED" ||
      (currentStageIdx !== -1 && idx < currentStageIdx) ||
      latestLog?.action === "APPROVED"
    ) {
      return {
        id: stage.id,
        label: stage.label,
        role: latestLog?.actor_role || stage.role,
        approver: latestLog?.actor_name
          ? latestLog.delegated_for_name
            ? `${latestLog.actor_name} (Delegate for ${latestLog.delegated_for_name})`
            : latestLog.actor_name
          : approvalStageLabels[stage.id] || stage.label,
        status: "approved",
        timestamp: latestLog?.created_at ? formatTrackTimestamp(latestLog.created_at) : "Cleared",
        remark: latestLog?.comments || "Approved at this stage.",
      };
    }

    if (
      backendStatus === "REJECTED" &&
      (currentStageKey === stage.id || latestLog?.action === "REJECTED")
    ) {
      return {
        id: stage.id,
        label: stage.label,
        role: latestLog?.actor_role || stage.role,
        approver: latestLog?.actor_name
          ? latestLog.delegated_for_name
            ? `${latestLog.actor_name} (Delegate for ${latestLog.delegated_for_name})`
            : latestLog.actor_name
          : approvalStageLabels[stage.id] || stage.label,
        status: "rejected",
        timestamp: latestLog?.created_at ? formatTrackTimestamp(latestLog.created_at) : "Returned",
        remark: latestLog?.comments || event.rejectionReason || "Returned for revision.",
      };
    }

    if (backendStatus === "PENDING" && currentStageKey === stage.id) {
      return {
        id: stage.id,
        label: stage.label,
        role: stage.role,
        approver: approvalStageLabels[stage.id] || stage.label,
        status: "current",
        timestamp: "Awaiting review",
        remark: `Currently at ${stage.label} desk for approval.`,
      };
    }

    return {
      id: stage.id,
      label: stage.label,
      role: stage.role,
      approver: approvalStageLabels[stage.id] || stage.label,
      status: "pending",
      timestamp: "Upcoming",
      remark: "Pending earlier stage clearance.",
    };
  });

  const liveStage = {
    id: "live",
    label: "Event Live",
    role: "HIVE Portal",
    approver: event.isPublished ? "Published" : "Auto-Published",
    status: backendStatus === "APPROVED" ? "approved" : "pending",
    timestamp:
      backendStatus === "APPROVED"
        ? event.isPublished
          ? "Published to Campus Feed"
          : "Cleared for Broadcast"
        : "Pending Principal Clearance",
    remark:
      backendStatus === "APPROVED"
        ? "All approvals cleared. Ready for student registration & announcements."
        : "Will unlock public registration and student feed announcements.",
  };

  return {
    id: `REQ-${event.id}`,
    rawId: event.id,
    title: event.title,
    type: event.category || "Event Proposal",
    submittedAt: event.createdAt ? formatTrackTimestamp(event.createdAt) : event.eventDate || "Recent",
    venue: event.venue || "Venue pending",
    eventDate: event.timeSlot ? `${event.eventDate} • ${event.timeSlot}` : event.eventDate || "TBD",
    overallStatus,
    stages: [submittedStage, ...pipelineStages, liveStage],
  };
};

// Clean SVG Icon Renderers
const renderEventIcon = (type, className = "w-5 h-5 text-white") => {
  switch (type?.toLowerCase()) {
    case "hackathon":
    case "lightning":
      return (
        <svg
          className={className}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      );
    case "workshop":
    case "robot":
      return (
        <svg
          className={className}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h.01M15 9h.01"
          />
        </svg>
      );
    case "conference":
    case "globe":
      return (
        <svg
          className={className}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
          />
        </svg>
      );
    case "bootcamp":
    case "terminal":
      return (
        <svg
          className={className}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      );
    case "design":
    case "palette":
    default:
      return (
        <svg
          className={className}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
          />
        </svg>
      );
  }
};

const renderNotificationIcon = (type) => {
  switch (type) {
    case "venue":
      return (
        <div className="w-8 h-8 rounded-full bg-cyan-500/15 text-cyan-500 flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </div>
      );
    case "milestone":
      return (
        <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
        </div>
      );
    case "broadcast":
      return (
        <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M3 11l14-5v12L3 13v-2z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10"
            />
          </svg>
        </div>
      );
    case "finance":
      return (
        <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
      );
    case "advisor":
    default:
      return (
        <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-500 flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
        </div>
      );
  }
};

const PinIcon = ({ className = "w-3.5 h-3.5 shrink-0" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2.2}
      d="M5 5a2 2 0 012-2h10a2 2 0 012 2v2a2 2 0 01-2 2h-1v7l2 2v1H6v-1l2-2v-7H7a2 2 0 01-2-2V5zM12 17v5"
    />
  </svg>
);

const renderReactionIcon = (key, className = "w-3 h-3 shrink-0") => {
  switch (key?.toLowerCase()) {
    case "like":
    case "thumbsup":
    case "👍":
      return (
        <svg
          className={`${className} text-amber-500`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
        </svg>
      );
    case "fire":
    case "hot":
    case "🔥":
      return (
        <svg
          className={`${className} text-orange-500`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.527.82-1.124 2.007-1.47 3.328a6.544 6.544 0 00-.33 1.938A5.993 5.993 0 005 13a6 6 0 1012 0c0-1.442-.51-2.766-1.365-3.805-.333-.404-.712-.767-1.125-1.077a11.026 11.026 0 00-1.636-1.024 1.002 1.002 0 00-.479-.541z"
            clipRule="evenodd"
          />
        </svg>
      );
    case "heart":
    case "love":
    case "❤️":
      return (
        <svg
          className={`${className} text-rose-500`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
            clipRule="evenodd"
          />
        </svg>
      );
    case "rocket":
    case "launch":
    case "🚀":
      return (
        <svg
          className={`${className} text-purple-500`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
        </svg>
      );
    case "check":
    case "done":
    case "✅":
      return (
        <svg
          className={`${className} text-emerald-500`}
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
      );
    case "tool":
    case "hardware":
    case "🛠️":
    case "🔧":
    default:
      return (
        <svg
          className={`${className} text-blue-500`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
        </svg>
      );
  }
};

// Campus Venues & Reservations Mock Data
const initialVenuesData = [
  {
    id: "auditorium-main",
    name: "Main Auditorium",
    category: "Auditorium",
    building: "Dr. APJ Abdul Kalam Block",
    floor: "Ground Floor",
    capacity: 650,
    facilities: [
      "Dual 4K Laser Projectors",
      "Dolby Atmos Sound",
      "Motorized Stage Lighting",
      "Central AC",
      "VIP Green Rooms",
    ],
    image:
      "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=600",
    bookings: [
      {
        id: 101,
        date: "2026-09-08",
        timeSlot: "09:00 - 13:00",
        bookedBy: "Robotics Club",
        eventTitle: "RoboWars Opening Arena",
      },
      {
        id: 102,
        date: "2026-09-09",
        timeSlot: "14:00 - 18:00",
        bookedBy: "Cultural Committee",
        eventTitle: "Annual Drama Rehearsals",
      },
      {
        id: 103,
        date: "2026-09-10",
        timeSlot: "10:00 - 16:00",
        bookedBy: "Training & Placement",
        eventTitle: "Campus Placement Day 1",
      },
    ],
  },
  {
    id: "seminar-hall-a",
    name: "Seminar Hall A",
    category: "Seminar Hall",
    building: "Sir MV Science Complex",
    floor: "2nd Floor",
    capacity: 180,
    facilities: [
      "Laser Projector",
      "Collar & Handheld Mics",
      "Podium Smart Screen",
      "Dual Split AC",
      "Wi-Fi 6 High Density",
    ],
    image:
      "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&q=80&w=600",
    bookings: [
      {
        id: 104,
        date: "2026-09-08",
        timeSlot: "14:00 - 17:00",
        bookedBy: "ACM Student Chapter",
        eventTitle: "Competitive Coding Sprint",
      },
    ],
  },
  {
    id: "seminar-hall-b",
    name: "Seminar Hall B",
    category: "Seminar Hall",
    building: "Sir MV Science Complex",
    floor: "1st Floor",
    capacity: 120,
    facilities: [
      "Full HD Projector",
      "Wireless Microphone System",
      "Acoustic Wall Panels",
      "Split AC",
      "HDMI & AirPlay",
    ],
    image:
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=600",
    bookings: [
      {
        id: 105,
        date: "2026-09-09",
        timeSlot: "09:00 - 12:00",
        bookedBy: "Design Hive",
        eventTitle: "Figma UI/UX Workshop",
      },
    ],
  },
  {
    id: "cs-lab-1",
    name: "CS High Performance Lab 1",
    category: "Computer Lab",
    building: "Alan Turing Computing Center",
    floor: "3rd Floor",
    capacity: 90,
    facilities: [
      "90 RTX 4080 Workstations",
      "Gigabit Fiber LAN",
      "Dual 27-inch Monitors",
      "High-Speed Proxy",
      "Central AC",
    ],
    image:
      "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=600",
    bookings: [
      {
        id: 106,
        date: "2026-09-08",
        timeSlot: "10:00 - 13:00",
        bookedBy: "Linux Kernel Club",
        eventTitle: "Kernel Compilation Lab",
      },
    ],
  },
  {
    id: "cs-lab-3",
    name: "CS Cloud & AI Lab 3",
    category: "Computer Lab",
    building: "Alan Turing Computing Center",
    floor: "2nd Floor",
    capacity: 75,
    facilities: [
      "75 Apple M2 Macs",
      "Local LLM Inference Cluster",
      "Smart Interactive Whiteboard",
      "Gigabit Ethernet",
      "AC",
    ],
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=600",
    bookings: [
      {
        id: 108,
        date: "2026-09-08",
        timeSlot: "14:00 - 17:00",
        bookedBy: "IEEE Club Admin",
        eventTitle: "AI Prompt Engineering Conclave",
        expectedCount: 75,
        timestamp: 1788870000000,
      },
    ],
  },
  {
    id: "open-amphitheatre",
    name: "Open Air Amphitheatre",
    category: "Outdoor",
    building: "Central Campus Quadrangle",
    floor: "Ground",
    capacity: 900,
    facilities: [
      "Acoustic Shell Stage",
      "High-Lumen Floodlight Array",
      "Tiered Amphitheatre Steps",
      "PA Sound Tower",
    ],
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=600",
    bookings: [
      {
        id: 107,
        date: "2026-09-12",
        timeSlot: "17:00 - 21:00",
        bookedBy: "Campus Music Society",
        eventTitle: "Acoustic Sunset Jam",
      },
    ],
  },
  {
    id: "innovation-hub",
    name: "Innovation & Incubation Hub",
    category: "Collaborative Space",
    building: "R&D Technology Park",
    floor: "4th Floor",
    capacity: 65,
    facilities: [
      "Modular Discussion Pods",
      "Rapid 3D Printers",
      "Movable Glass Boards",
      "Espresso Lounge",
      "Campus Wi-Fi 6",
    ],
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600",
    bookings: [],
  },
];

// Helper to check whether two time slots overlap
const checkTimeOverlap = (slotA, slotB) => {
  if (!slotA || !slotB) return false;
  if (slotA === slotB) return true;
  const parseMin = (s) => {
    const parts = s.trim().split(":");
    return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
  };
  const [startAStr, endAStr] = slotA.split("-").map((s) => s.trim());
  const [startBStr, endBStr] = slotB.split("-").map((s) => s.trim());
  if (!startAStr || !endAStr || !startBStr || !endBStr) return slotA === slotB;
  const startA = parseMin(startAStr);
  const endA = parseMin(endAStr);
  const startB = parseMin(startBStr);
  const endB = parseMin(endBStr);
  return Math.max(startA, startB) < Math.min(endA, endB);
};

const initialEventsData = [
  {
    id: "hackhive-2026",
    title: "HackHive 2026",
    subtitle: "Annual 24hr Campus Hackathon",
    category: "Hackathon",
    iconType: "lightning",
    status: "Live",
    participantsCount: 142,
    unreadCount: 0,
    gradient: "from-amber-900 via-orange-950 to-neutral-950",
    registrationForm: {
      isCreated: true,
      status: "accepting",
      capacity: 250,
      fields: [
        {
          id: "f-1",
          name: "Full Student Name",
          type: "Short Text",
          required: true,
          options: [],
        },
        {
          id: "f-2",
          name: "College Email ID (@gectcr.ac.in)",
          type: "Email",
          required: true,
          options: [],
        },
        {
          id: "f-3",
          name: "University Roll Number",
          type: "Text / ID",
          required: true,
          options: [],
        },
        {
          id: "f-4",
          name: "Department & Semester",
          type: "Dropdown",
          required: true,
          options: [
            "CSE - S4",
            "ECE - S4",
            "EEE - S6",
            "ME - S6",
            "CE - S4",
            "Other",
          ],
        },
        {
          id: "f-5",
          name: "GitHub Profile or Portfolio Link",
          type: "URL",
          required: false,
          options: [],
        },
        {
          id: "f-6",
          name: "Team Name & Member IDs",
          type: "Multi-line",
          required: true,
          options: [],
        },
      ],
      submissions: [
        {
          id: "REG-1001",
          studentId: "TCR24CS024",
          studentName: "Devan M.",
          email: "devan.m@gectcr.ac.in",
          submittedAt: "2026-09-07 14:32",
          answers: {
            "f-1": "Devan M.",
            "f-2": "devan.m@gectcr.ac.in",
            "f-3": "TCR24CS024",
            "f-4": "CSE - S4",
            "f-5": "https://github.com/devan-code",
            "f-6": "Team NeuralByte (Devan, Arjun, Sneha)",
          },
        },
        {
          id: "REG-1002",
          studentId: "TCR24EC018",
          studentName: "Sneha Roy",
          email: "sneha.roy@gectcr.ac.in",
          submittedAt: "2026-09-07 15:10",
          answers: {
            "f-1": "Sneha Roy",
            "f-2": "sneha.roy@gectcr.ac.in",
            "f-3": "TCR24EC018",
            "f-4": "ECE - S4",
            "f-5": "https://github.com/sneha-ai",
            "f-6": "Team QuantumPulse (Sneha, Rahul, Meera)",
          },
        },
        {
          id: "REG-1003",
          studentId: "TCR24EE042",
          studentName: "Karthik V.",
          email: "karthik.v@gectcr.ac.in",
          submittedAt: "2026-09-07 16:45",
          answers: {
            "f-1": "Karthik V.",
            "f-2": "karthik.v@gectcr.ac.in",
            "f-3": "TCR24EE042",
            "f-4": "EEE - S6",
            "f-5": "https://github.com/karthik-iot",
            "f-6": "Team CyberGuard (Karthik, Priya)",
          },
        },
        {
          id: "REG-1004",
          studentId: "TCR24CS012",
          studentName: "Ananya Nair",
          email: "ananya.nair@gectcr.ac.in",
          submittedAt: "2026-09-08 09:15",
          answers: {
            "f-1": "Ananya Nair",
            "f-2": "ananya.nair@gectcr.ac.in",
            "f-3": "TCR24CS012",
            "f-4": "CSE - S4",
            "f-5": "https://github.com/ananya-web",
            "f-6": "Team CloudMatrix (Ananya, Rohan, Pooja)",
          },
        },
        {
          id: "REG-1005",
          studentId: "TCR24ME035",
          studentName: "Arjun Das",
          email: "arjun.das@gectcr.ac.in",
          submittedAt: "2026-09-08 11:20",
          answers: {
            "f-1": "Arjun Das",
            "f-2": "arjun.das@gectcr.ac.in",
            "f-3": "TCR24ME035",
            "f-4": "ME - S6",
            "f-5": "https://github.com/arjun-robotics",
            "f-6": "Team MechMorph (Arjun, Vishnu)",
          },
        },
      ],
    },
    announcements: [
      {
        id: 1,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "Yesterday, 10:30 AM",
        date: "Yesterday",
        pinned: true,
        message:
          "Welcome all 142 registered teams to HackHive 2026! Please ensure all team members have joined the official Discord server using discord.gg/hackhive2026 and finished team verification.",
        reactions: { like: 58, rocket: 44, heart: 26 },
      },
      {
        id: 2,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "Today, 9:00 AM",
        date: "Today",
        pinned: false,
        message:
          "Hackathon problem statements will be officially unlocked at 11:00 AM in the Main Auditorium. Please assemble 15 minutes before the opening briefing!",
        reactions: { fire: 39, like: 18 },
      },
      {
        id: 3,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "Today, 11:30 AM",
        date: "Today",
        pinned: false,
        message:
          "API keys, dataset access links, and GitHub classroom template repositories are now live on the resources portal.",
        reactions: { check: 31, tool: 25 },
      },
    ],
  },
  {
    id: "robowars-2026",
    title: "RoboWars Workshop",
    subtitle: "Combat Robotics & Embedded Design",
    category: "Workshop",
    iconType: "robot",
    status: "Upcoming",
    participantsCount: 88,
    unreadCount: 0,
    gradient: "from-blue-950 via-slate-900 to-neutral-950",
    announcements: [
      {
        id: 1,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "Aug 28, 2:00 PM",
        date: "Aug 28",
        pinned: true,
        message:
          "Hardware component kits (motors, chassis, ESP32 microcontrollers) will be distributed at CS Lab 1 at 1:30 PM. Please bring your college ID card.",
        reactions: { tool: 24, like: 36 },
      },
      {
        id: 2,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "Yesterday, 4:45 PM",
        date: "Yesterday",
        pinned: false,
        message:
          "Please install Arduino IDE v2.2 and CP210x USB Drivers on your laptops prior to attending the hands-on session tomorrow.",
        reactions: { check: 41, like: 15 },
      },
    ],
  },
  {
    id: "web3-summit",
    title: "Web3 & AI Summit",
    subtitle: "Decentralized Apps & LLM Agents",
    category: "Conference",
    iconType: "globe",
    status: "Conducted",
    conductedDate: "Aug 15 - 16, 2026",
    conductedTimestamp: 1786960000000,
    venue: "Main Auditorium & CS Lab 3",
    participantsCount: 215,
    attendeesCount: 204,
    rating: 4.9,
    certificatesIssued: 204,
    summary:
      "Two-day flagship conference covering autonomous AI agents on decentralized networks. Featured keynotes from industry pioneers, live hack demos, and verified credential issuance for 204 attendees.",
    highlights: [
      "Keynote by Dr. Sarah Jenkins (Polygon Labs)",
      "Smart Contract Security Live Audit Battle",
      "Over 35 working decentralized prototypes submitted",
    ],
    winners: [
      {
        rank: "1st Place",
        team: "BlockForge",
        project: "Zero-Knowledge Credential Issuer",
        prize: "₹25,000",
      },
      {
        rank: "2nd Place",
        team: "AetherAI",
        project: "Autonomous DeFi Agent Swarm",
        prize: "₹15,000",
      },
      {
        rank: "3rd Place",
        team: "PolygonPulse",
        project: "On-Chain Campus Voting System",
        prize: "₹10,000",
      },
    ],
    unreadCount: 0,
    gradient: "from-purple-950 via-indigo-950 to-neutral-950",
    announcements: [
      {
        id: 1,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "Aug 15, 11:00 AM",
        date: "Aug 15",
        pinned: true,
        message:
          "Keynote Speaker Announcement: Dr. Sarah Jenkins from Polygon Labs will deliver an exclusive session on Autonomous AI Agents on Decentralized Networks.",
        reactions: { rocket: 67, heart: 52 },
      },
      {
        id: 2,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "Aug 16, 4:30 PM",
        date: "Aug 16",
        pinned: false,
        message:
          "Valedictory ceremony concluded! Verified blockchain participation certificates have been dispatched to all 204 attendees.",
        reactions: { like: 82, check: 64 },
      },
    ],
  },
  {
    id: "iot-robotics-summit",
    title: "IoT & Embedded Robotics Expo",
    subtitle: "Hands-on Telemetry & Autonomous Hardware",
    category: "Workshop",
    iconType: "robot",
    status: "Conducted",
    conductedDate: "July 10 - 11, 2026",
    conductedTimestamp: 1783850000000,
    venue: "Mechanical Seminar Hall & CS Lab 1",
    participantsCount: 160,
    attendeesCount: 152,
    rating: 4.8,
    certificatesIssued: 152,
    summary:
      "Hands-on embedded systems and robotics sprint. Students built custom PCB circuits and programmed ESP32 telemetry nodes in real-time.",
    highlights: [
      "40 hardware development kits distributed",
      "Hands-on live obstacle navigation course",
      "Guest evaluation & critique from ISRO scientist",
    ],
    winners: [
      {
        rank: "Best Hardware Hack",
        team: "RoboKnights",
        project: "Autonomous Quadruped Scout Robot",
        prize: "₹15,000",
      },
      {
        rank: "Best Embedded UI",
        team: "PulseSensors",
        project: "LoRa-based Disaster Early Warning Mesh",
        prize: "₹10,000",
      },
    ],
    unreadCount: 0,
    gradient: "from-cyan-950 via-blue-950 to-neutral-950",
    announcements: [
      {
        id: 1,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "July 10, 10:00 AM",
        date: "July 10",
        pinned: true,
        message:
          "Welcome to the IoT & Embedded Robotics Expo! Hardware toolkits are available for collection at Bench 4.",
        reactions: { check: 34 },
      },
      {
        id: 2,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "July 11, 5:00 PM",
        date: "July 11",
        pinned: false,
        message:
          "Final track evaluations complete! Congratulations to RoboKnights and PulseSensors for winning top honors.",
        reactions: { rocket: 48, like: 29 },
      },
    ],
  },
  {
    id: "linux-bootcamp",
    title: "Linux Kernel Bootcamp",
    subtitle: "Hands-on System Programming",
    category: "Bootcamp",
    iconType: "terminal",
    status: "Live",
    participantsCount: 64,
    unreadCount: 0,
    gradient: "from-emerald-950 via-teal-950 to-neutral-950",
    announcements: [
      {
        id: 1,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "2 days ago",
        date: "Sept 02",
        pinned: false,
        message:
          "VirtualBox / UTM machine images with Linux 6.8 kernel source code are ready for download. Please ensure at least 20GB free storage.",
        reactions: { tool: 19, check: 28 },
      },
    ],
  },
  {
    id: "designathon-2026",
    title: "Designathon 2.0",
    subtitle: "UI/UX & Product Design Sprint",
    category: "Design",
    iconType: "palette",
    status: "Upcoming",
    participantsCount: 95,
    unreadCount: 0,
    gradient: "from-rose-950 via-red-950 to-neutral-950",
    announcements: [
      {
        id: 1,
        sender: "IEEE Club Admin",
        role: "Host",
        time: "3 days ago",
        date: "Sept 01",
        pinned: true,
        message:
          "Figma workspace invitations have been dispatched to all registered participants. The design brief and industry criteria will be unlocked at kickoff!",
        reactions: { heart: 38, check: 22 },
      },
    ],
  },
];

// Silk-smooth Fading Title Component (Two-Phase Fade In/Out Animation on Option Switch)
const FadingTitle = ({ title, count }) => {
  const [displayedTitle, setDisplayedTitle] = useState(title);
  const [opacity, setOpacity] = useState(1);
  const [translateY, setTranslateY] = useState(0);

  useEffect(() => {
    if (title !== displayedTitle) {
      // Step 1: Smoothly fade out and float upward
      setOpacity(0);
      setTranslateY(-5);
      const timer = setTimeout(() => {
        // Step 2: Swap text & position below
        setDisplayedTitle(title);
        setTranslateY(5);
        requestAnimationFrame(() => {
          // Step 3: Smoothly fade in to neutral position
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
      <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 transition-all duration-300">
        {count}
      </span>
    </h2>
  );
};

/**
 * LiquidDatePicker - Apple Liquid Glass Custom Date Picker Dropdown
 * Replaces raw native HTML5 <input type="date"> with a frosted glass calendar.
 */
const LiquidDatePicker = ({ value, onChange, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parse current selected date or fallback to 2026-09-08
  const selectedDateObj = value ? new Date(value + "T00:00:00") : new Date();
  const isValidDate = !isNaN(selectedDateObj.getTime());

  // Browsing month/year state
  const [viewYear, setViewYear] = useState(
    isValidDate ? selectedDateObj.getFullYear() : 2026,
  );
  const [viewMonth, setViewMonth] = useState(
    isValidDate ? selectedDateObj.getMonth() : 8,
  ); // 0-indexed

  useEffect(() => {
    if (value) {
      const d = new Date(value + "T00:00:00");
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const handleSelectDay = (day, isCurrentMonth) => {
    if (!isCurrentMonth) return;
    const y = viewYear;
    const m = String(viewMonth + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    const dateStr = `${y}-${m}-${d}`;
    onChange(dateStr);
    setIsOpen(false);
  };

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const calendarCells = [];

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    calendarCells.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      dateStr: null,
    });
  }

  for (let d = 1; d <= daysInCurrentMonth; d++) {
    const m = String(viewMonth + 1).padStart(2, "0");
    const dayPadded = String(d).padStart(2, "0");
    const dateStr = `${viewYear}-${m}-${dayPadded}`;
    calendarCells.push({
      day: d,
      isCurrentMonth: true,
      dateStr,
    });
  }

  const totalCellsNeeded = calendarCells.length > 35 ? 42 : 35;
  const remaining = totalCellsNeeded - calendarCells.length;
  for (let d = 1; d <= remaining; d++) {
    calendarCells.push({
      day: d,
      isCurrentMonth: false,
      dateStr: null,
    });
  }

  const formattedDisplay = isValidDate
    ? selectedDateObj.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Select Date";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-2.5 px-3 rounded-xl bg-white dark:bg-[#202328] backdrop-blur-[8px] border transition-all duration-200 flex items-center justify-between text-xs font-bold cursor-pointer text-left ${
          isOpen
            ? "border-amber-400 ring-2 ring-amber-400/20 shadow-md text-slate-900 dark:text-white"
            : "border-slate-300 dark:border-white/10 hover:border-amber-400/60 text-slate-900 dark:text-white"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <svg
            className="w-4 h-4 text-amber-500 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="truncate">{formattedDisplay}</span>
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-amber-500" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 left-0 z-50 w-72 sm:w-80 p-4 rounded-2xl bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.18)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)] animate-ios-menu select-none">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Previous Month"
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <span className="font-black text-xs sm:text-sm text-slate-900 dark:text-white">
              {monthNames[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Next Month"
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 text-center mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <span
                key={d}
                className="text-[10px] font-black uppercase text-slate-400 py-1"
              >
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {calendarCells.map((cell, idx) => {
              const isSelected = cell.dateStr && cell.dateStr === value;
              const isToday = cell.dateStr === "2026-09-08";

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!cell.isCurrentMonth}
                  onClick={() => handleSelectDay(cell.day, cell.isCurrentMonth)}
                  className={`h-8 w-8 mx-auto rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                    !cell.isCurrentMonth
                      ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                      : isSelected
                        ? "bg-amber-400 text-slate-950 font-black shadow-md shadow-amber-400/40 scale-105 cursor-pointer"
                        : isToday
                          ? "bg-amber-400/15 text-amber-600 dark:text-amber-400 border border-amber-400/40 hover:bg-amber-400 hover:text-slate-950 cursor-pointer"
                          : "text-slate-700 dark:text-slate-200 hover:bg-amber-400/20 hover:text-amber-500 cursor-pointer"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => {
                onChange("2026-09-08");
                setIsOpen(false);
              }}
              className="text-amber-500 hover:underline font-black cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                onChange("2026-09-09");
                setIsOpen(false);
              }}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold cursor-pointer"
            >
              Tomorrow
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Registration Form Field Type Options for LiquidSelect
const FIELD_TYPE_OPTIONS = [
  {
    value: "Short Text",
    label: "Short Text",
    subLabel: "Single line text response",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M4 6h16M4 12h10M4 18h14"
        />
      </svg>
    ),
  },
  {
    value: "Email",
    label: "Email",
    subLabel: "Validated college email address",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
        />
      </svg>
    ),
  },
  {
    value: "Text / ID",
    label: "Text / ID",
    subLabel: "University roll number or student ID",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
        />
      </svg>
    ),
  },
  {
    value: "Dropdown",
    label: "Dropdown (Select Option)",
    subLabel: "Custom choices list for students",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M8 9l4-4 4 4m0 6l-4 4-4-4"
        />
      </svg>
    ),
  },
  {
    value: "Multi-line",
    label: "Multi-line (Paragraph)",
    subLabel: "Longer answer or member list",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M4 6h16M4 10h16M4 14h16M4 18h10"
        />
      </svg>
    ),
  },
  {
    value: "Image Upload",
    label: "Image Upload",
    subLabel: "Photo, ID proof, or screenshot",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    value: "URL",
    label: "URL / Portfolio",
    subLabel: "GitHub, portfolio, or web link",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
        />
      </svg>
    ),
  },
  {
    value: "Phone Number",
    label: "Phone Number",
    subLabel: "Mobile or WhatsApp number",
    icon: (
      <svg
        className="w-4 h-4 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.2}
          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
        />
      </svg>
    ),
  },
];

// Initial Campus Feed Posts Data
const DEFAULT_CAMPUS_POSTS = [
  {
    id: "post-1",
    clubName: "IEEE Student Branch",
    clubLogo:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100",
    timeAgo: "2 hours ago",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800",
    title: "HackHive 2026 - 24hr Campus Hackathon",
    caption:
      "Gear up for the biggest annual hackathon on campus! Build solutions, compete with top teams, and win cash prizes worth ₹50,000. Mentorship and food provided throughout.",
    description:
      "Gear up for the biggest annual hackathon on campus! Build solutions, compete with top teams, and win cash prizes worth ₹50,000. Mentorship and food provided throughout.",
    eventDate: "Sept 15, 2026 • Main Auditorium",
    attachedEventId: "hackhive-2026",
    publishedAt: "Sept 8, 2026 • 02:30 PM",
  },
  {
    id: "post-2",
    clubName: "FOSS Cell",
    clubLogo:
      "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&q=80&w=100",
    timeAgo: "5 hours ago",
    image:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=800",
    title: "Linux Kernel Development Workshop",
    caption:
      "Hands-on session on Linux architecture, custom kernel building, and open-source contribution guidelines. Microcontroller debugging and kernel patch submission included!",
    description:
      "Hands-on session on Linux architecture, custom kernel building, and open-source contribution guidelines. Microcontroller debugging and kernel patch submission included!",
    eventDate: "Sept 10, 2026 • CS Lab 2",
    attachedEventId: "linux-kernel-bootcamp",
    publishedAt: "Sept 8, 2026 • 11:15 AM",
  },
  {
    id: "post-3",
    clubName: "Robotics Club",
    clubLogo:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=100",
    timeAgo: "1 day ago",
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=800",
    title: "RoboWars 2026: Combat Bot Engineering",
    caption:
      "Learn pneumatic actuators, motor drivers, and weapon systems design for combat battle bots. Final builds compete in the college arena next month!",
    description:
      "Learn pneumatic actuators, motor drivers, and weapon systems design for combat battle bots. Final builds compete in the college arena next month!",
    eventDate: "Sept 22, 2026 • Mechanical Workshop",
    attachedEventId: "robowars-workshop",
    publishedAt: "Sept 7, 2026 • 04:45 PM",
  },
];

const ClubAdminHome = ({ onCreateEvent, student, onLogout }) => {
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("announcements");
  const [slideDirection, setSlideDirection] = useState("animate-slide-right");
  const [pageAnimation, setPageAnimation] = useState("animate-page-from-right");

  const TAB_ORDER = [
    "announcements",
    "register-form",
    "post",
    "report",
    "history",
    "track-request",
    "profile",
  ];

  const TAB_TITLES = {
    announcements: "Announcement",
    "register-form": "Registration Forms",
    post: "Campus Feed Posts",
    report: "Event Report",
    history: "Event History",
    "track-request": "Track Requests",
    profile: "Club Profile",
  };

  const handleTabSwitch = (newTabId, context) => {
    if (newTabId === activeTab) {
      setSelectedEventId(null);
      setMobileShowChat(false);
      setSlideDirection("animate-slide-left");
      return;
    }

    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(newTabId);
    const isMobile = context
      ? context === "mobile"
      : typeof window !== "undefined"
        ? window.innerWidth < 768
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

    setActiveTab(newTabId);
    setSelectedEventId(null);
    setMobileShowChat(false);
    setSlideDirection("animate-slide-left");
  };

  // Multi-Event Announcements State
  const [events, setEvents] = useState([]);

  const hasLoadedInitialRequestsRef = useRef(false);
  const prevActiveTabRef = useRef(activeTab);

  useEffect(() => {
    const enteringTrackRequest =
      activeTab === "track-request" &&
      prevActiveTabRef.current !== "track-request";
    prevActiveTabRef.current = activeTab;

    if (hasLoadedInitialRequestsRef.current && !enteringTrackRequest) {
      return;
    }

    let cancelled = false;
    const loadMyRequests = async () => {
      try {
        const proposals = await eventsApi.getMyProposals();
        const sortedProposals = [...proposals].sort((a, b) => {
          const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
          if (timeB !== timeA) return timeB - timeA;
          return (Number(b.id) || 0) - (Number(a.id) || 0);
        });
        if (!cancelled) {
          hasLoadedInitialRequestsRef.current = true;
          setEvents(sortedProposals.map(mapBackendProposalToEvent));
        }
      } catch (error) {
        if (!cancelled) console.error("Could not load event requests:", error);
      }
    };
    loadMyRequests();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Track Requests (Railway-Style Approval Progress) State — derived from live backend proposals
  const trackedRequests = useMemo(
    () => events.map(mapEventToTrackedRequest),
    [events],
  );
  const [trackSearchQuery, setTrackSearchQuery] = useState("");
  const [trackStatusFilter, setTrackStatusFilter] = useState("All");
  const [expandedRequestId, setExpandedRequestId] = useState(null);

  // Feed Features State
  const [chatSearchQuery, setChatSearchQuery] = useState("");

  // Inline Message Editing & Copy State
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingMessageText, setEditingMessageText] = useState("");
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  // Type Bar State
  const [announcementText, setAnnouncementText] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const messagesEndRef = useRef(null);
  const chatScrollContainerRef = useRef(null);
  const chatTextareaRef = useRef(null);
  const mobileDownbarRef = useRef(null);
  const mobileNavBtnRefs = useRef([]);

  // Quick Create Event Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRejectedEventId, setEditingRejectedEventId] = useState(null);
  const [broadcastEvent, setBroadcastEvent] = useState(null);
  const [broadcastForm, setBroadcastForm] = useState({ poster: "", description: "", registrationLink: "" });
  const [broadcastError, setBroadcastError] = useState("");
  const [createModalTriggerRect, setCreateModalTriggerRect] = useState(null);
  const [newEventForm, setNewEventForm] = useState({
    title: "",
    subtitle: "",
    category: "Hackathon",
    iconType: "lightning",
    venue: "CS Cloud & AI Lab 3",
    date: "2026-09-08",
    timeSlot: "14:00 - 17:00",
    participantsCount: 50,
    about: "",
    initialAnnouncement: "",
  });
  const [backendClubId, setBackendClubId] = useState(null);
  const [backendVenues, setBackendVenues] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const loadBackendData = async () => {
      try {
        const [clubs, venues] = await Promise.all([
          clubsApi.getMyClubs(),
          venuesApi.getVenues(),
        ]);
        if (cancelled) return;
        const club =
          clubs.find((item) => item.lead === student?.id) || clubs[0];
        setBackendClubId(club?.id || null);
        setBackendVenues(venues);
        setVenuesList(
          venues.map((venue) => ({
            id: venue.id,
            name: venue.name,
            category: venue.venue_type,
            building: venue.location || "Campus",
            floor: "",
            capacity: venue.capacity,
            facilities: venue.amenities || [],
            // These records are returned by the backend only after advisor approval.
            bookings: (venue.active_tags || []).map((tag) => ({
              id: `tag-${tag.id}`,
              date: tag.date,
              timeSlot: tag.time_slot,
              bookedBy: tag.club_name,
              eventTitle: tag.event_title,
              tagStatus: tag.status,
              isBackendTag: true,
            })),
          })),
        );
      } catch (error) {
        if (!cancelled)
          setReservationNotice(
            error.message || "Could not load backend clubs and venues.",
          );
      }
    };
    loadBackendData();
    return () => {
      cancelled = true;
    };
  }, [student?.id]);

  // View Venue & Reservation Modal State
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [venueModalTriggerRect, setVenueModalTriggerRect] = useState(null);
  const [venuesList, setVenuesList] = useState(initialVenuesData);
  const [venueDate, setVenueDate] = useState("2026-09-08");
  const [venueTimeSlot, setVenueTimeSlot] = useState("14:00 - 17:00");
  const [venueCategoryFilter, setVenueCategoryFilter] = useState("All");
  const [venueSearchQuery, setVenueSearchQuery] = useState("");
  const [venueActiveTab, setVenueActiveTab] = useState("explore"); // 'explore' | 'my-bookings'
  const [reservingVenueId, setReservingVenueId] = useState(null);
  const [reservationPurpose, setReservationPurpose] = useState("");
  const [reservationExpectedCount, setReservationExpectedCount] = useState(50);
  const [reservationNotice, setReservationNotice] = useState(null);
  // This is a form choice only.  It is intentionally not added to a venue's
  // bookings list: a real backend tag is created after advisor approval.
  const [selectedVenueSelection, setSelectedVenueSelection] = useState(null);

  // Redirect from Create Event modal to View Venue modal
  const handleRedirectToReserveVenue = () => {
    if (newEventForm.date) setVenueDate(newEventForm.date);
    if (newEventForm.timeSlot) setVenueTimeSlot(newEventForm.timeSlot);
    if (newEventForm.title.trim())
      setReservationPurpose(newEventForm.title.trim());
    setVenueActiveTab("explore");
    setShowCreateModal(false);
    setShowVenueModal(true);
  };

  const handleReserveVenue = async (venueId) => {
    const targetVenue = venuesList.find((v) => v.id === venueId);
    if (!targetVenue) return;
    const matchedBackendVenue = backendVenues.find(
      (v) =>
        v.id === venueId ||
        v.name?.toLowerCase() === targetVenue.name?.toLowerCase(),
    );
    const resolvedVenueId = matchedBackendVenue?.id ?? venueId;
    try {
      const availability = await venuesApi.checkAvailability(
        resolvedVenueId,
        venueDate,
        venueTimeSlot,
      );
      if (!availability.available) {
        setReservationNotice(availability.message || "This venue is already tagged for the selected slot.");
        return;
      }
    } catch (error) {
      setReservationNotice(error.message || "Could not verify venue availability.");
      return;
    }
    // Selecting a venue is deliberately not a reservation.  The backend
    // creates the first visible tag only after Club Advisor approval.
    setNewEventForm((prev) => ({
      ...prev,
      venue: targetVenue.name,
      date: venueDate,
      timeSlot: venueTimeSlot,
    }));
    setSelectedVenueSelection({
      id: targetVenue.id,
      name: targetVenue.name,
      date: venueDate,
      timeSlot: venueTimeSlot,
      building: targetVenue.building,
    });
    setReservationNotice(
      `${targetVenue.name} selected for this request. It will be tagged only after Club Advisor approval.`,
    );
    setTimeout(() => setReservationNotice(null), 6000);
    setReservingVenueId(null);
    setReservationPurpose("");
  };

  const handleCancelReservation = (venueId, bookingId) => {
    setVenuesList((prev) =>
      prev.map((v) => {
        if (v.id === venueId) {
          return {
            ...v,
            bookings: v.bookings.filter((b) => b.id !== bookingId),
          };
        }
        return v;
      }),
    );
    setReservationNotice("Venue reservation cancelled successfully.");
  };

  // Venue Filtered & Booking Computations
  const allBookingsForClub = venuesList.flatMap((v) =>
    v.bookings
      .filter((b) => b.isSelection)
      .map((b) => ({
        ...b,
        venueName: v.name,
        venueId: v.id,
        category: v.category,
        building: v.building,
      })),
  );
  const eventVenueChoices = selectedVenueSelection
    ? [
        {
          venueName: selectedVenueSelection.name,
          venueId: selectedVenueSelection.id,
          date: selectedVenueSelection.date,
          timeSlot: selectedVenueSelection.timeSlot,
          building: selectedVenueSelection.building,
        },
      ]
    : [];
  const myClubReservationsCount = allBookingsForClub.length;

  const filteredVenues = venuesList.filter((v) => {
    if (venueCategoryFilter !== "All" && v.category !== venueCategoryFilter)
      return false;
    if (venueSearchQuery.trim()) {
      const q = venueSearchQuery.toLowerCase();
      const matchName = v.name.toLowerCase().includes(q);
      const matchBuilding = v.building.toLowerCase().includes(q);
      const matchFacility = v.facilities.some((f) =>
        f.toLowerCase().includes(q),
      );
      if (!matchName && !matchBuilding && !matchFacility) return false;
    }
    return true;
  });

  const availableVenuesCount = filteredVenues.filter(
    (v) =>
      !v.bookings.some(
        (b) =>
          b.date === venueDate && checkTimeOverlap(b.timeSlot, venueTimeSlot),
      ),
  ).length;

  // Profile Settings & Change Password Modal State
  const [adminProfilePic, setAdminProfilePic] = useState(clubProfilePic);
  const profilePicInputRef = useRef(null);
  const venueListScrollRef = useRef(null);
  const myBookingsScrollRef = useRef(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordTriggerRect, setPasswordTriggerRect] = useState(null);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordStatus, setPasswordStatus] = useState({
    type: "",
    message: "",
  });

  const handleProfilePicChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setAdminProfilePic(imageUrl);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwordForm.oldPassword || !passwordForm.newPassword) return;
    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({
        type: "error",
        message: "New password must be at least 6 characters.",
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({
        type: "error",
        message: "New passwords do not match.",
      });
      return;
    }
    setPasswordStatus({
      type: "success",
      message: "Password updated successfully!",
    });
    setTimeout(() => {
      setShowChangePassword(false);
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordStatus({ type: "", message: "" });
    }, 1200);
  };

  // Notifications State & Modal
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notificationTriggerRect, setNotificationTriggerRect] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: "notif-1",
      type: "venue",
      title: "Auditorium Hall A Approved",
      message:
        "Faculty Administration approved your venue booking request for Web3 & AI Summit.",
      time: "10m ago",
      unread: true,
      category: "Venue",
    },
    {
      id: "notif-2",
      type: "milestone",
      title: "Registration Milestone: 215 Participants",
      message:
        "Web3 & AI Summit crossed the 200 participants milestone! Early registrations closed.",
      time: "45m ago",
      unread: true,
      category: "Milestone",
    },
    {
      id: "notif-3",
      type: "broadcast",
      title: "Broadcast Delivered Successfully",
      message:
        "'Keynote Speaker Announcement' delivered to 215 students via Hive push notification.",
      time: "2h ago",
      unread: false,
      category: "Broadcast",
    },
    {
      id: "notif-4",
      type: "finance",
      title: "Budget Allocation Credited",
      message:
        "Student Affairs disbursed ₹15,000 sponsorship grant for HackCon 2026 kits & swag.",
      time: "5h ago",
      unread: false,
      category: "Finance",
    },
    {
      id: "notif-5",
      type: "advisor",
      title: "Faculty Advisor Endorsement",
      message:
        "Dr. Ramanathan reviewed and endorsed the RoboSprint 2026 rulebook and schedule.",
      time: "1d ago",
      unread: false,
      category: "Advisory",
    },
  ]);

  const unreadNotifsCount = notifications.filter((n) => n.unread).length;

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const toggleNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n)),
    );
  };

  const handleOpenNotifications = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setNotificationTriggerRect({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: "9999px",
    });
    setShowNotificationsModal(true);
  };

  // Registration Form Builder & Student Registration Portal State
  const [isEditingForm, setIsEditingForm] = useState(false);
  const [formDraft, setFormDraft] = useState({
    capacity: 250,
    status: "accepting",
    fields: [],
  });
  const [copyLinkToast, setCopyLinkToast] = useState(null);
  const [showStudentFormModal, setShowStudentFormModal] = useState(false);
  const [studentModalEventId, setStudentModalEventId] = useState(null);
  const [activeStudentUser, setActiveStudentUser] = useState(student || null);
  const [studentLoginForm, setStudentLoginForm] = useState({
    studentId: "TCR24CS024",
    password: "password",
  });
  const [studentLoginError, setStudentLoginError] = useState("");
  const [studentFormAnswers, setStudentFormAnswers] = useState({});
  const [studentFormErrors, setStudentFormErrors] = useState({});
  const [registrationConfirmed, setRegistrationConfirmed] = useState(null);
  const [newOptionInputMap, setNewOptionInputMap] = useState({});
  const [openDropdownFieldId, setOpenDropdownFieldId] = useState(null);

  // Campus Feed Posts State (synced with backend-published events)
  const [campusPosts, setCampusPosts] = useState([]);
  const [postSearchQuery, setPostSearchQuery] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);
  const [postModalTriggerRect, setPostModalTriggerRect] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [postFormDraft, setPostFormDraft] = useState({
    title: "",
    caption: "",
    image: "",
    attachedEventId: "",
    eventDate: "",
  });

  useEffect(() => {
    const publishedPosts = events
      .filter((evt) => evt.backendStatus === "APPROVED" && evt.isPublished)
      .map((evt) => ({
        id: `event-${evt.id}`,
        clubName: evt.clubName || "Club",
        clubLogo: clubProfilePic,
        timeAgo: "Published",
        publishedAt: evt.createdAt
          ? formatTrackTimestamp(evt.createdAt)
          : evt.eventDate || "Published",
        title: evt.title,
        caption: evt.about || evt.subtitle || "Approved campus event",
        description: evt.about || evt.subtitle || "Approved campus event",
        image: evt.bannerImage || "",
        attachedEventId: evt.id,
        eventDate: `${evt.eventDate || "Upcoming"} • ${evt.venue || "Campus"}`,
        registrationsCount: evt.participantsCount || 0,
      }));
    setCampusPosts(publishedPosts);
  }, [events]);

  // Feed Post Handlers
  const handleOpenCreatePost = (e) => {
    if (e?.currentTarget) {
      const rect = e.currentTarget.getBoundingClientRect();
      setPostModalTriggerRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        borderRadius: "9999px",
      });
    }
    const defaultApprovedEvent =
      events.find((evt) => evt.backendStatus === "APPROVED" && !evt.isPublished) ||
      events.find((evt) => evt.backendStatus === "APPROVED");
    setEditingPostId(null);
    setPostFormDraft({
      title: defaultApprovedEvent?.title || "",
      caption: defaultApprovedEvent?.about || "",
      image: defaultApprovedEvent?.bannerImage || "",
      attachedEventId: defaultApprovedEvent?.id || "",
      eventDate: defaultApprovedEvent
        ? `${defaultApprovedEvent.eventDate || "Upcoming"} • ${defaultApprovedEvent.venue || "Campus"}`
        : "",
    });
    setShowPostModal(true);
  };

  const handleOpenEditPost = (e, post) => {
    if (e?.currentTarget) {
      const rect = e.currentTarget.getBoundingClientRect();
      setPostModalTriggerRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        borderRadius: "12px",
      });
    }
    setEditingPostId(post.id);
    setPostFormDraft({
      title: post.title,
      caption: post.caption || post.description || "",
      image: post.image || "",
      attachedEventId: post.attachedEventId || "",
      eventDate: post.eventDate || "",
    });
    setShowPostModal(true);
  };

  const handleDeletePost = async (postId) => {
    if (
      !window.confirm(
        "Are you sure you want to remove this post from the student campus feed?",
      )
    ) {
      return;
    }
    const targetPost = campusPosts.find((p) => p.id === postId);
    if (targetPost?.attachedEventId) {
      try {
        await eventsApi.unpublishProposal(targetPost.attachedEventId);
        setEvents((prev) =>
          prev.map((evt) =>
            evt.id === targetPost.attachedEventId
              ? { ...evt, isPublished: false, messagesOpen: false }
              : evt,
          ),
        );
      } catch (error) {
        setReservationNotice(
          error.message || "Could not remove this post from the student feed.",
        );
        return;
      }
    }
    setCampusPosts((prev) => prev.filter((p) => p.id !== postId));
    setCopyLinkToast("✓ Post removed from student campus feed");
    setTimeout(() => setCopyLinkToast(null), 3000);
  };

  const handleSavePost = async (e) => {
    if (e) e.preventDefault();
    if (!postFormDraft.title.trim()) {
      alert("Please enter a post title.");
      return;
    }
    if (!postFormDraft.caption.trim()) {
      alert("Please enter a caption or description for the post.");
      return;
    }

    const matchedEvent = events.find(
      (evt) => String(evt.id) === String(postFormDraft.attachedEventId),
    );
    if (!matchedEvent) {
      alert("Please select an approved event to publish to the student feed.");
      return;
    }
    if (matchedEvent.backendStatus !== "APPROVED") {
      alert(
        "Only Principal-approved events can be published to the student feed. Once approved, you can publish it here.",
      );
      return;
    }

    try {
      const result = await eventsApi.broadcastProposal(matchedEvent.id, {
        title: postFormDraft.title.trim(),
        about: postFormDraft.caption.trim(),
        banner_image: postFormDraft.image || "",
        registration_link: matchedEvent.registrationLink || "",
        registration_form: matchedEvent.registrationForm || null,
      });

      const updatedEvent = result?.event || {};
      setEvents((prev) =>
        prev.map((evt) =>
          evt.id === matchedEvent.id
            ? {
                ...evt,
                title: updatedEvent.title || postFormDraft.title.trim(),
                about: updatedEvent.about || postFormDraft.caption.trim(),
                summary: updatedEvent.about || postFormDraft.caption.trim(),
                bannerImage:
                  updatedEvent.banner_image ?? (postFormDraft.image || ""),
                isPublished: true,
                messagesOpen: true,
              }
            : evt,
        ),
      );

      setCopyLinkToast(
        editingPostId
          ? "✓ Post updated on student campus feed!"
          : "✓ Published post to student campus feed!",
      );
      setShowPostModal(false);
      setTimeout(() => setCopyLinkToast(null), 3000);
    } catch (error) {
      setReservationNotice(
        error.message || "Could not publish post to student campus feed.",
      );
    }
  };

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostFormDraft((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // URL Query Parameter Listener (Opens Registration Modal directly if ?register=eventId is in URL)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const regId = params.get("register") || params.get("form");
      if (regId) {
        const targetEvt = events.find((e) => e.id === regId);
        if (targetEvt && targetEvt.registrationForm?.isCreated) {
          handleOpenStudentModal(targetEvt);
        }
      }
    }
  }, []);

  // Form Builder Handlers
  const handleOpenFormBuilder = (event) => {
    if (event.registrationForm && event.registrationForm.isCreated) {
      setFormDraft({
        capacity: event.registrationForm.capacity || 250,
        status: event.registrationForm.status || "accepting",
        fields: JSON.parse(JSON.stringify(event.registrationForm.fields || [])),
      });
    } else {
      // Clean starter template with standard college fields
      setFormDraft({
        capacity: 250,
        status: "accepting",
        fields: [
          {
            id: "f-" + Date.now() + "-1",
            name: "Full Student Name",
            type: "Short Text",
            required: true,
            options: [],
          },
          {
            id: "f-" + Date.now() + "-2",
            name: "College Email ID (@gectcr.ac.in)",
            type: "Email",
            required: true,
            options: [],
          },
          {
            id: "f-" + Date.now() + "-3",
            name: "University Roll Number",
            type: "Text / ID",
            required: true,
            options: [],
          },
          {
            id: "f-" + Date.now() + "-4",
            name: "Department & Semester",
            type: "Dropdown",
            required: true,
            options: [
              "CSE - S4",
              "ECE - S4",
              "EEE - S6",
              "ME - S6",
              "CE - S4",
              "Other",
            ],
          },
        ],
      });
    }
    setIsEditingForm(true);
  };

  const handleAddField = () => {
    const newField = {
      id: "f-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      name: "",
      type: "Short Text",
      required: true,
      options: [],
    };
    setFormDraft((prev) => ({
      ...prev,
      fields: [...prev.fields, newField],
    }));
  };

  const handleUpdateField = (fieldId, updates) => {
    setFormDraft((prev) => ({
      ...prev,
      fields: prev.fields.map((f) =>
        f.id === fieldId ? { ...f, ...updates } : f,
      ),
    }));
  };

  const handleRemoveField = (fieldId) => {
    setFormDraft((prev) => ({
      ...prev,
      fields: prev.fields.filter((f) => f.id !== fieldId),
    }));
  };

  const handleMoveField = (index, direction) => {
    setFormDraft((prev) => {
      const newFields = [...prev.fields];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= newFields.length) return prev;
      const temp = newFields[index];
      newFields[index] = newFields[targetIndex];
      newFields[targetIndex] = temp;
      return { ...prev, fields: newFields };
    });
  };

  const handleAddDropdownOption = (fieldId) => {
    const optionText = (newOptionInputMap[fieldId] || "").trim();
    if (!optionText) return;
    setFormDraft((prev) => ({
      ...prev,
      fields: prev.fields.map((f) => {
        if (f.id === fieldId) {
          const currentOptions = f.options || [];
          if (currentOptions.includes(optionText)) return f;
          return { ...f, options: [...currentOptions, optionText] };
        }
        return f;
      }),
    }));
    setNewOptionInputMap((prev) => ({ ...prev, [fieldId]: "" }));
  };

  const handleRemoveDropdownOption = (fieldId, optionToRemove) => {
    setFormDraft((prev) => ({
      ...prev,
      fields: prev.fields.map((f) => {
        if (f.id === fieldId) {
          return {
            ...f,
            options: (f.options || []).filter((opt) => opt !== optionToRemove),
          };
        }
        return f;
      }),
    }));
  };

  const handleSaveForm = async (eventId) => {
    if (formDraft.fields.length === 0) {
      alert("Please add at least 1 field to the registration form.");
      return;
    }
    const emptyField = formDraft.fields.find((f) => !f.name.trim());
    if (emptyField) {
      alert("Please enter a question / field name for all fields.");
      return;
    }

    const currentEvent = events.find((evt) => evt.id === eventId);
    const existingSubmissions = currentEvent?.registrationForm?.submissions || [];
    const nextForm = {
      isCreated: true,
      status: formDraft.status || "accepting",
      capacity: Number(formDraft.capacity) || 250,
      fields: formDraft.fields,
      submissions: existingSubmissions,
    };

    try {
      await eventsApi.updateProposal(eventId, {
        registration_form: nextForm,
      });
    } catch (error) {
      setReservationNotice(
        error.message || "Could not save registration form to backend.",
      );
      return;
    }

    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === eventId
          ? {
              ...evt,
              registrationForm: nextForm,
            }
          : evt,
      ),
    );
    setIsEditingForm(false);
    setCopyLinkToast("Registration form configuration saved!");
    setTimeout(() => setCopyLinkToast(null), 3000);
  };

  const handleToggleFormAccepting = async (eventId) => {
    const targetEvt = events.find((evt) => evt.id === eventId);
    if (!targetEvt?.registrationForm) return;
    const current = targetEvt.registrationForm.status;
    const nextForm = {
      ...targetEvt.registrationForm,
      status: current === "accepting" ? "closed" : "accepting",
    };

    try {
      await eventsApi.updateProposal(eventId, {
        registration_form: nextForm,
      });
    } catch (error) {
      setReservationNotice(
        error.message || "Could not update registration form status.",
      );
      return;
    }

    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === eventId
          ? {
              ...evt,
              registrationForm: nextForm,
            }
          : evt,
      ),
    );
  };

  // Copy Form Link
  const handleCopyFormLink = (event) => {
    const url = `${window.location.origin}${window.location.pathname}?register=${event.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    setCopyLinkToast("Registration link copied to clipboard!");
    setTimeout(() => setCopyLinkToast(null), 3500);
  };

  // Export Responses as Excel (.csv)
  const handleExportExcel = async (event) => {
    if (!event?.registrationForm) return;
    const form = event.registrationForm;
    const fields = form.fields || [];
    let submissions = form.submissions || [];

    if (Number.isInteger(event.id)) {
      try {
        const backendRegs = await eventsApi.getEventRegistrations(event.id);
        if (Array.isArray(backendRegs)) {
          submissions = backendRegs.map((reg) => ({
            id: `REG-${reg.id}`,
            submittedAt: reg.registered_at
              ? new Date(reg.registered_at).toLocaleString()
              : "",
            studentName: reg.user_name || "Student",
            studentId: reg.user_registration_id || "N/A",
            email:
              reg.user_email ||
              `${(reg.user_registration_id || "student").toLowerCase()}@gectcr.ac.in`,
            answers: reg.answers || {},
          }));
        }
      } catch (error) {
        setReservationNotice(
          error.message || "Could not fetch latest registrations from server.",
        );
      }
    }

    const headers = [
      "Submission ID",
      "Submission Timestamp",
      "Student Name",
      "Student ID",
      "College Email",
      ...fields.map((f) => f.name),
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      if (typeof val === "string" && val.startsWith("data:image")) {
        return '"[Uploaded Image]"';
      }
      const s = String(val).replace(/"/g, '""');
      return `"${s}"`;
    };

    const rows = submissions.map((sub, idx) => {
      const row = [
        sub.id || `REG-${1000 + idx + 1}`,
        sub.submittedAt || "2026-09-08 12:00",
        sub.studentName || "Student",
        sub.studentId || "N/A",
        sub.email ||
          `${(sub.studentId || "student").toLowerCase()}@gectcr.ac.in`,
        ...fields.map(
          (f) => sub.answers?.[f.id] || sub.answers?.[f.name] || "N/A",
        ),
      ];
      return row.map(escapeCsv).join(",");
    });

    const csvContent =
      "\uFEFF" + [headers.map(escapeCsv).join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const cleanTitle = (event.title || "Event").replace(/[^a-zA-Z0-9_-]/g, "_");
    link.download = `${cleanTitle}_Registration_Responses.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setCopyLinkToast(
      `Exported ${submissions.length} responses to Excel (.csv)!`,
    );
    setTimeout(() => setCopyLinkToast(null), 3000);
  };

  // Open Student Registration Modal
  const handleOpenStudentModal = (event) => {
    if (!event?.allowAdminRegistrationPreview) {
      setReservationNotice(
        "Student registration is available only from the Student portal after Principal approval.",
      );
      setTimeout(() => setReservationNotice(null), 3500);
      return;
    }

    // Initial prefill if student is logged in
    const initialAnswers = {};
    if (activeStudentUser && event.registrationForm?.fields) {
      event.registrationForm.fields.forEach((f) => {
        const lowerName = f.name.toLowerCase();
        if (lowerName.includes("name") && !lowerName.includes("team")) {
          initialAnswers[f.id] = activeStudentUser.name;
        } else if (lowerName.includes("email")) {
          initialAnswers[f.id] =
            `${activeStudentUser.studentId.toLowerCase()}@gectcr.ac.in`;
        } else if (
          lowerName.includes("roll") ||
          lowerName.includes("id") ||
          lowerName.includes("student id")
        ) {
          initialAnswers[f.id] = activeStudentUser.studentId;
        } else if (
          lowerName.includes("department") ||
          lowerName.includes("branch")
        ) {
          initialAnswers[f.id] = f.options?.[0] || "CSE - S4";
        }
      });
    }
    setStudentFormAnswers(initialAnswers);
    setShowStudentFormModal(true);
  };

  // Student Login in Modal
  const handleStudentModalLogin = (e) => {
    if (e) e.preventDefault();
    const id = (studentLoginForm.studentId || "").trim();
    if (!id) {
      setStudentLoginError("Please enter your Student Roll Number / ID.");
      return;
    }
    const loggedInUser = {
      name: id === "TCR24CS024" ? "Devan M." : "Student " + id,
      studentId: id,
      department: "Computer Science Engineering",
      semester: "Semester 4",
    };
    setActiveStudentUser(loggedInUser);
    setStudentLoginError("");

    // Pre-populate fields for newly logged-in student
    const targetEvt = events.find((ev) => ev.id === studentModalEventId);
    if (targetEvt?.registrationForm?.fields) {
      const answers = { ...studentFormAnswers };
      targetEvt.registrationForm.fields.forEach((f) => {
        const lowerName = f.name.toLowerCase();
        if (
          lowerName.includes("name") &&
          !lowerName.includes("team") &&
          !answers[f.id]
        ) {
          answers[f.id] = loggedInUser.name;
        } else if (lowerName.includes("email") && !answers[f.id]) {
          answers[f.id] =
            `${loggedInUser.studentId.toLowerCase()}@gectcr.ac.in`;
        } else if (
          (lowerName.includes("roll") || lowerName.includes("id")) &&
          !answers[f.id]
        ) {
          answers[f.id] = loggedInUser.studentId;
        }
      });
      setStudentFormAnswers(answers);
    }
  };

  // Submit Student Form
  const handleSubmitStudentForm = (e, targetEvent) => {
    if (e) e.preventDefault();
    if (!targetEvent?.registrationForm) return;

    // Validate compulsory fields
    const errors = {};
    (targetEvent.registrationForm.fields || []).forEach((f) => {
      if (f.required) {
        const val = (studentFormAnswers[f.id] || "").trim();
        if (!val) {
          errors[f.id] = `${f.name} is compulsory.`;
        }
      }
    });

    if (Object.keys(errors).length > 0) {
      setStudentFormErrors(errors);
      return;
    }

    const newSubId = "REG-" + Math.floor(1000 + Math.random() * 9000);
    const newSubmission = {
      id: newSubId,
      studentId: activeStudentUser?.studentId || "TCR24CS024",
      studentName: activeStudentUser?.name || "Devan M.",
      email: `${(activeStudentUser?.studentId || "TCR24CS024").toLowerCase()}@gectcr.ac.in`,
      submittedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      answers: { ...studentFormAnswers },
    };

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === targetEvent.id) {
          const prevSubs = evt.registrationForm?.submissions || [];
          return {
            ...evt,
            participantsCount: (evt.participantsCount || 0) + 1,
            registrationForm: {
              ...evt.registrationForm,
              submissions: [newSubmission, ...prevSubs],
            },
          };
        }
        return evt;
      }),
    );

    setRegistrationConfirmed(newSubmission);
  };

  // EVENT REPORT TO AUTHORITIES HANDLERS
  const getEventReport = (evt) => {
    if (!evt)
      return {
        isUploaded: false,
        fileName: "",
        fileSize: "",
        uploadedAt: "",
        status: "Not Uploaded",
      };
    if (evt.eventReport) return evt.eventReport;
    if (evt.status === "Conducted" || evt.status === "Completed") {
      return {
        isUploaded: true,
        fileName: `${evt.title.replace(/[^a-zA-Z0-9]/g, "_")}_Official_Report.pdf`,
        fileSize: "3.4 MB",
        uploadedAt: evt.conductedDate || "Aug 18, 2026",
        status: "Submitted to Authorities",
        submittedTo: "College Activity Council & IQAC",
      };
    }
    return {
      isUploaded: false,
      fileName: "",
      fileSize: "",
      uploadedAt: "",
      status: "Not Uploaded",
    };
  };

  const handleUploadReport = (eventId, file) => {
    if (!file) return;

    // Validate PDF format
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setCopyLinkToast(
        "⚠️ Invalid file format: Please select an official PDF (.pdf) report!",
      );
      setTimeout(() => setCopyLinkToast(null), 3500);
      return;
    }

    if (file.size > 30 * 1024 * 1024) {
      setCopyLinkToast("⚠️ PDF file size exceeds 30MB limit.");
      setTimeout(() => setCopyLinkToast(null), 3500);
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvt) => {
      const base64Data = uploadEvt.target?.result;
      const formattedSize =
        file.size < 1024 * 1024
          ? `${Math.max(1, Math.round(file.size / 1024))} KB`
          : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

      const now = new Date();
      const formattedDate =
        now.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) +
        " • " +
        now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id === eventId) {
            return {
              ...ev,
              eventReport: {
                isUploaded: true,
                fileName: file.name,
                fileSize: formattedSize,
                uploadedAt: formattedDate,
                status: "Submitted to Authorities",
                submittedTo: "College Activity Council & IQAC",
                fileData: base64Data,
              },
            };
          }
          return ev;
        }),
      );

      const targetEvent = events.find((e) => e.id === eventId);
      setCopyLinkToast(
        `✓ Event report for "${targetEvent?.title || "Event"}" submitted to authorities!`,
      );
      setTimeout(() => setCopyLinkToast(null), 3500);
    };

    reader.readAsDataURL(file);
  };

  const handleDownloadReport = (report, eventTitle) => {
    if (report?.fileData) {
      const link = document.createElement("a");
      link.href = report.fileData;
      link.download =
        report.fileName ||
        `${(eventTitle || "Event").replace(/[^a-zA-Z0-9]/g, "_")}_Official_Report.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Create valid downloadable sample PDF for mock reports
      const safeTitle = eventTitle || "Event";
      const dummyPdf = `%PDF-1.4\n%âãÏÓ\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>/Contents 4 0 R>>endobj\n4 0 obj<</Length 68>>stream\nBT /F1 20 Tf 50 720 Td (OFFICIAL EVENT REPORT - ${safeTitle}) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000015 00000 n \n0000000068 00000 n \n0000000125 00000 n \n0000000222 00000 n \ntrailer<</Size 5/Root 1 0 R>>\nstartxref\n341\n%%EOF`;
      const blob = new Blob([dummyPdf], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        report?.fileName ||
        `${safeTitle.replace(/[^a-zA-Z0-9]/g, "_")}_Official_Report.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    setCopyLinkToast(
      `✓ Downloading "${report?.fileName || "Event_Report.pdf"}"...`,
    );
    setTimeout(() => setCopyLinkToast(null), 2500);
  };

  const handleDeleteReport = (eventId, eventTitle) => {
    if (
      window.confirm(
        `Are you sure you want to remove the uploaded report for "${eventTitle}"?`,
      )
    ) {
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id === eventId) {
            return {
              ...ev,
              eventReport: {
                isUploaded: false,
                fileName: "",
                fileSize: "",
                uploadedAt: "",
                status: "Not Uploaded",
              },
            };
          }
          return ev;
        }),
      );
      setCopyLinkToast(`Report for "${eventTitle}" removed.`);
      setTimeout(() => setCopyLinkToast(null), 3000);
    }
  };

  // NAVIGATION TABS
  const navItemsLeft = [
    {
      id: "announcements",
      label: "Announcement",
      badge: `${events.reduce((acc, evt) => acc + evt.announcements.length, 0)}`,
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M3 11l14-5v12L3 13v-2z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10"
          />
        </svg>
      ),
    },
    {
      id: "register-form",
      label: "Register Form",
      badge: null,
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4m-6-4h6m-6 8h6"
          />
        </svg>
      ),
    },
  ];

  const navItemsRight = [
    {
      id: "post",
      label: "Post",
      badge: null,
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
      ),
    },
    {
      id: "report",
      label: "Event Report",
      badge: null,
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
    {
      id: "history",
      label: "Event History",
      badge: `${events.filter((e) => e.status === "Conducted" || e.status === "Completed").length}`,
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      id: "track-request",
      label: "Track Request",
      badge: `${trackedRequests.filter((r) => r.overallStatus === "in_progress" || r.overallStatus === "rejected").length || ""}`,
      icon: (
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
          />
        </svg>
      ),
    },
  ];

  const allNavItems = [...navItemsLeft, ...navItemsRight];
  const mobileNavItemsRight = navItemsRight.filter(
    (i) => i.id !== "history" && i.id !== "track-request",
  );
  const mobileNavItems = [...navItemsLeft, ...mobileNavItemsRight];

  const desktopActiveIndex = allNavItems.findIndex((i) => i.id === activeTab);
  const mobileActiveIndex = mobileNavItems.findIndex((i) => i.id === activeTab);

  // Default coordinate offsets for all 4 mobile tabs across the symmetrical split downbars (2 on left, 2 on right)
  const MOBILE_TAB_OFFSETS = [7, 63, 197, 254];
  const [mobileIndicatorLeft, setMobileIndicatorLeft] = useState(() => {
    const idx = mobileNavItems.findIndex((i) => i.id === activeTab);
    return idx >= 0 && idx < MOBILE_TAB_OFFSETS.length
      ? MOBILE_TAB_OFFSETS[idx]
      : 7;
  });
  const [mobileIndicatorTop, setMobileIndicatorTop] = useState(6);
  const [mobileIndicatorWidth, setMobileIndicatorWidth] = useState(44);
  const [mobileIndicatorHeight, setMobileIndicatorHeight] = useState(44);

  useLayoutEffect(() => {
    const updatePosition = () => {
      const idx = mobileNavItems.findIndex((i) => i.id === activeTab);
      if (idx !== -1 && idx < mobileNavItems.length) {
        const btn = mobileNavBtnRefs.current[idx];
        const bar = mobileDownbarRef.current;
        if (btn && bar) {
          const btnRect = btn.getBoundingClientRect();
          const barRect = bar.getBoundingClientRect();
          setMobileIndicatorLeft(btnRect.left - barRect.left);
          setMobileIndicatorTop(btnRect.top - barRect.top);
          setMobileIndicatorWidth(btnRect.width);
          setMobileIndicatorHeight(btnRect.height);
        } else if (idx < MOBILE_TAB_OFFSETS.length) {
          setMobileIndicatorLeft(MOBILE_TAB_OFFSETS[idx]);
        }
      }
    };
    updatePosition();
    const rafId = requestAnimationFrame(updatePosition);
    const timer = setTimeout(updatePosition, 50);
    window.addEventListener("resize", updatePosition);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
      window.removeEventListener("resize", updatePosition);
    };
  }, [activeTab]);

  useEffect(() => {
    persistDarkMode(isDarkMode);
  }, [isDarkMode]);

  const activeEvent = selectedEventId
    ? events.find((e) => e.id === selectedEventId) || null
    : null;

  const scrollToBottom = () => {
    const container = chatScrollContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedEventId, activeEvent?.announcements?.length]);

  // Dynamic Auto-Grow Textarea (Up & Down only, according to text content)
  const resizeChatTextarea = () => {
    const textarea = chatTextareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const minHeight = 36;
    const maxHeight = 160;
    const nextHeight = Math.min(
      Math.max(textarea.scrollHeight, minHeight),
      maxHeight,
    );
    textarea.style.height = `${nextHeight}px`;
  };

  useEffect(() => {
    resizeChatTextarea();
  }, [announcementText]);

  const handleAnnouncementChange = (e) => {
    setAnnouncementText(e.target.value);
    const textarea = e.target;
    textarea.style.height = "auto";
    const nextHeight = Math.min(Math.max(textarea.scrollHeight, 36), 160);
    textarea.style.height = `${nextHeight}px`;
  };

  // Send announcement handler (optimistic UI for instant feedback)
  const handleSendAnnouncement = (e) => {
    if (e) e.preventDefault();
    const trimmed = announcementText.trim();
    if (
      !trimmed ||
      !selectedEventId ||
      activeEvent?.backendStatus !== "APPROVED"
    ) return;

    const targetEventId = selectedEventId;
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
      id: tempId,
      sender: student?.name || "Club Admin",
      role: "Club Admin",
      time: "Sending...",
      date: "Today",
      message: trimmed,
      reactions: {},
    };

    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === targetEventId
          ? { ...evt, announcements: [...evt.announcements, optimisticMsg] }
          : evt,
      ),
    );

    setAnnouncementText("");
    setIsPinned(false);
    if (chatTextareaRef.current) {
      chatTextareaRef.current.style.height = "36px";
    }

    eventsApi
      .sendBroadcastMessage(targetEventId, trimmed)
      .then((saved) => {
        setEvents((prev) =>
          prev.map((evt) =>
            evt.id === targetEventId
              ? {
                  ...evt,
                  announcements: evt.announcements.map((m) =>
                    m.id === tempId
                      ? {
                          ...m,
                          id: saved.id,
                          sender: saved.author_name || m.sender,
                          time: "Just now",
                          message: saved.message,
                        }
                      : m,
                  ),
                }
              : evt,
          ),
        );
      })
      .catch((error) => {
        setEvents((prev) =>
          prev.map((evt) =>
            evt.id === targetEventId
              ? {
                  ...evt,
                  announcements: evt.announcements.filter(
                    (m) => m.id !== tempId,
                  ),
                }
              : evt,
          ),
        );
        setReservationNotice(
          error.message || "Could not broadcast the message.",
        );
      });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendAnnouncement();
    }
  };

  // Delete Announcement
  const handleDeleteAnnouncement = (msgId) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.filter((m) => m.id !== msgId),
          };
        }
        return evt;
      }),
    );
  };

  // Toggle Pin Status
  const handleTogglePin = (msgId) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.map((m) =>
              m.id === msgId ? { ...m, pinned: !m.pinned } : m,
            ),
          };
        }
        return evt;
      }),
    );
  };

  // Toggle Reaction Handler
  const handleToggleReaction = (msgId, reactionKey) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.map((m) => {
              if (m.id === msgId) {
                const currentCount = m.reactions?.[reactionKey] || 0;
                return {
                  ...m,
                  reactions: {
                    ...m.reactions,
                    [reactionKey]: currentCount + 1,
                  },
                };
              }
              return m;
            }),
          };
        }
        return evt;
      }),
    );
  };

  // Copy Announcement Text
  const handleCopyAnnouncement = (msgId, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedMessageId(msgId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Start Inline Edit
  const handleStartEdit = (msg) => {
    setEditingMessageId(msg.id);
    setEditingMessageText(msg.message);
  };

  // Save Inline Edit
  const handleSaveEdit = (msgId) => {
    if (!editingMessageText.trim()) return;
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: evt.announcements.map((m) =>
              m.id === msgId ? { ...m, message: editingMessageText.trim() } : m,
            ),
          };
        }
        return evt;
      }),
    );
    setEditingMessageId(null);
    setEditingMessageText("");
  };

  // Create Event Channel
  const handleCreateNewEvent = async (e) => {
    e.preventDefault();
    if (!newEventForm.title.trim()) return;

    if (!backendClubId) {
      setReservationNotice(
        "No club is assigned to this account. Ask College Admin to assign your club first.",
      );
      return;
    }

    if (!selectedVenueSelection) {
      setReservationNotice("Select an available venue before creating the event request.");
      return;
    }
    const chosenVenue = selectedVenueSelection.name;
    const chosenDate = selectedVenueSelection.date;
    const chosenTimeSlot = selectedVenueSelection.timeSlot;

    const backendVenue = backendVenues.find(
      (venue) => venue.name === chosenVenue,
    );
    try {
      const proposalData = {
        club: backendClubId,
        title: newEventForm.title.trim(),
        subtitle: newEventForm.subtitle.trim(),
        category: newEventForm.category || "Hackathon",
        icon_type: newEventForm.iconType || "lightning",
        about: (
          newEventForm.about ||
          newEventForm.initialAnnouncement ||
          ""
        ).trim(),
        date: chosenDate,
        time_slot: chosenTimeSlot,
        venue: backendVenue?.id || selectedVenueSelection.id,
        venue_name: chosenVenue,
        expected_participants: Number(newEventForm.participantsCount) || 1,
        budget: 0,
        special_requirements: "",
      };
      const savedEvent = editingRejectedEventId
        ? await eventsApi.updateProposal(editingRejectedEventId, proposalData)
        : await eventsApi.createProposal(proposalData);
      const workflowEvent = editingRejectedEventId
        ? (await eventsApi.resubmitProposal(editingRejectedEventId)).event
        : savedEvent;

      const createdEvent = mapBackendProposalToEvent({
        ...savedEvent,
        ...workflowEvent,
      });

      setEvents((prev) =>
        editingRejectedEventId
          ? prev.map((event) =>
              event.id === editingRejectedEventId
                ? mapBackendProposalToEvent({ ...savedEvent, ...workflowEvent })
                : event,
            )
          : [createdEvent, ...prev],
      );
      setSlideDirection("animate-slide-right");
      setSelectedEventId(createdEvent.id);
      setMobileShowChat(true);
      setShowCreateModal(false);
      const initialStageLabels = {
        CLUB_ADVISOR: "Club Advisor",
        EVENT_IN_CHARGE: "Event In-Charge",
      };
      setReservationNotice(
        `Event request ${editingRejectedEventId ? "updated and resubmitted" : "saved"} and sent to ${initialStageLabels[workflowEvent.current_stage] || approvalStageLabels[workflowEvent.current_stage] || "the assigned approver"}.`,
      );
      setNewEventForm({
        title: "",
        subtitle: "",
        category: "Hackathon",
        iconType: "lightning",
        venue: "",
        date: "2026-09-08",
        timeSlot: "14:00 - 17:00",
        participantsCount: 50,
        about: "",
        initialAnnouncement: "",
      });
      setSelectedVenueSelection(null);
      setEditingRejectedEventId(null);
    } catch (error) {
      setReservationNotice(
        error.message || "Could not save event request to the backend.",
      );
    }
  };

  // Status Priority: 1. Live, 2. Upcoming/Open, 3. Conducted/Completed
  const getEventStatusPriority = (status) => {
    if (status === "Live") return 1;
    if (status === "Upcoming" || status === "Open") return 2;
    if (status === "Conducted" || status === "Completed") return 3;
    if (status === "Rejected") return 4;
    return 5;
  };

  // Filter & Sort events: Live first, then upcoming, then conducted
  const filteredEvents = events
    .filter((evt) => {
      const matchesSearch =
        evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.announcements.some((m) =>
          m.message.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      if (activeTab === "history") {
        return (
          (evt.status === "Conducted" || evt.status === "Completed") &&
          matchesSearch
        );
      }
      if (
        (activeTab === "announcements" ||
          activeTab === "register-form" ||
          activeTab === "report") &&
        (evt.backendStatus === "REJECTED" || evt.status === "Rejected")
      ) {
        return false;
      }
      return matchesSearch;
    })
    .sort((a, b) => {
      if (activeTab === "history") {
        return (b.conductedTimestamp || 0) - (a.conductedTimestamp || 0);
      }
      if (activeTab === "announcements") {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (timeB !== timeA) return timeB - timeA;
        return (Number(b.id) || 0) - (Number(a.id) || 0);
      }
      const pA = getEventStatusPriority(a.status);
      const pB = getEventStatusPriority(b.status);
      if (pA !== pB) return pA - pB;
      return 0;
    });

  // Filter announcements by in-chat search query
  const displayedAnnouncements = (activeEvent?.announcements || []).filter(
    (msg) => {
      const matchesChatSearch =
        !chatSearchQuery.trim() ||
        msg.message.toLowerCase().includes(chatSearchQuery.toLowerCase()) ||
        msg.sender.toLowerCase().includes(chatSearchQuery.toLowerCase());
      return matchesChatSearch;
    },
  );

  // Helper to check if event announcement chat stream is currently open
  const isChatOpen = activeTab === "announcements" && Boolean(selectedEventId);

  // Lock outer window scroll when chat view is active, ensuring only 1 clean scrollbar exists
  useEffect(() => {
    if (isChatOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isChatOpen]);

  // Track Requests View (Railway-Track Style Multi-Level Approval Progress)
  const renderTrackRequestView = () => {
    const filteredRequests = trackedRequests.filter((req) => {
      if (trackStatusFilter !== "All" && req.overallStatus !== trackStatusFilter)
        return false;
      if (trackSearchQuery.trim()) {
        const q = trackSearchQuery.toLowerCase();
        return (
          req.title.toLowerCase().includes(q) ||
          req.id.toLowerCase().includes(q) ||
          req.type.toLowerCase().includes(q) ||
          req.venue.toLowerCase().includes(q) ||
          req.stages.some(
            (s) =>
              s.label.toLowerCase().includes(q) ||
              s.approver.toLowerCase().includes(q) ||
              s.role.toLowerCase().includes(q),
          )
        );
      }
      return true;
    });

    const inProgressCount = trackedRequests.filter(
      (r) => r.overallStatus === "in_progress",
    ).length;
    const approvedCount = trackedRequests.filter(
      (r) => r.overallStatus === "approved",
    ).length;
    const rejectedCount = trackedRequests.filter(
      (r) => r.overallStatus === "rejected",
    ).length;

    const filterTabs = [
      { id: "All", label: "All", count: trackedRequests.length },
      { id: "in_progress", label: "In Transit", count: inProgressCount },
      { id: "approved", label: "Cleared", count: approvedCount },
      { id: "rejected", label: "Action Needed", count: rejectedCount },
    ];

    return (
      <div className="space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm self-start">
            <FadingTitle title="Track Requests" count={filteredRequests.length} />
          </div>

          <div className="relative w-full sm:w-72">
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={trackSearchQuery}
              onChange={(e) => setTrackSearchQuery(e.target.value)}
              placeholder="Search request, ID, approver..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-sm"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {filterTabs.map((tab) => {
            const isSelected = trackStatusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTrackStatusFilter(tab.id)}
                className={`liquid-tap px-3.5 py-1.5 rounded-full text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer border ${
                  isSelected
                    ? "bg-amber-400 text-slate-950 border-amber-300 shadow-sm"
                    : "bg-white dark:bg-[#1e2024] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-amber-400/50"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected
                      ? "bg-slate-950 text-white"
                      : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tracked Requests List */}
        {filteredRequests.length === 0 ? (
          <div className="bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 rounded-3xl p-10 text-center space-y-2 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/15 text-amber-500 flex items-center justify-center mx-auto">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                />
              </svg>
            </div>
            <p className="text-sm font-black text-slate-900 dark:text-white">
              No matching requests found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try clearing your search or switching status filters.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredRequests.map((req) => {
              const isExpanded = expandedRequestId === req.id;
              const currentStage =
                req.stages.find((s) => s.status === "current") ||
                req.stages.find((s) => s.status === "rejected") ||
                req.stages[req.stages.length - 1];
              const approvedStagesCount = req.stages.filter(
                (s) => s.status === "approved",
              ).length;

              const statusBadgeConfig =
                req.overallStatus === "approved"
                  ? {
                      text: "All Cleared",
                      cls: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
                    }
                  : req.overallStatus === "rejected"
                    ? {
                        text: "Action Needed",
                        cls: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
                      }
                    : {
                        text: `At ${currentStage?.label || "Review"}`,
                        cls: "bg-amber-400/20 text-amber-700 dark:text-amber-300 border-amber-400/40",
                      };

              return (
                <div
                  key={req.id}
                  className={`rounded-3xl bg-white dark:bg-[#1e2024] border transition-all duration-200 overflow-hidden shadow-sm ${
                    isExpanded
                      ? "border-amber-400/70 dark:border-amber-400/50 shadow-[0_8px_28px_rgba(245,158,11,0.12)]"
                      : "border-slate-200 dark:border-white/10 hover:border-amber-400/40"
                  }`}
                >
                  {/* Request Summary Header (Click to Expand / Collapse Railway Track) */}
                  <button
                    type="button"
                    onClick={() => setExpandedRequestId(isExpanded ? null : req.id)}
                    className="w-full text-left p-4 sm:p-5 flex flex-col gap-3 cursor-pointer"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                            {req.type}
                          </span>
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${statusBadgeConfig.cls}`}
                          >
                            {req.overallStatus === "in_progress" && (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            )}
                            {statusBadgeConfig.text}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug truncate">
                          {req.title}
                        </h3>
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                          <span>{req.venue}</span>
                          <span>•</span>
                          <span>{req.eventDate}</span>
                          <span>•</span>
                          <span>Submitted {req.submittedAt}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                        <div className="text-left sm:text-right">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Progress
                          </p>
                          <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                            {approvedStagesCount} / {req.stages.length} Stations
                          </p>
                        </div>
                        <div
                          className={`w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-transform duration-200 ${
                            isExpanded
                              ? "rotate-180 bg-amber-400/20 text-amber-600 dark:text-amber-400"
                              : ""
                          }`}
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
                              strokeWidth={2.4}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Mini 1-Line Horizontal Railway Preview (Always Visible) */}
                    <div className="flex items-center w-full pt-1">
                      {req.stages.map((stage, idx) => {
                        const isLast = idx === req.stages.length - 1;
                        const nextStage = req.stages[idx + 1];
                        const linePassed =
                          stage.status === "approved" &&
                          (nextStage?.status === "approved" ||
                            nextStage?.status === "current");
                        const lineRejected =
                          stage.status === "approved" &&
                          nextStage?.status === "rejected";

                        return (
                          <React.Fragment key={stage.id}>
                            <div
                              className="relative flex items-center justify-center shrink-0"
                              title={`${stage.label} (${stage.approver})`}
                            >
                              {stage.status === "current" && (
                                <span className="absolute w-4 h-4 rounded-full bg-amber-400/50 animate-ping" />
                              )}
                              <span
                                className={`relative z-10 w-3 h-3 rounded-full border-2 ${
                                  stage.status === "approved"
                                    ? "bg-emerald-500 border-emerald-500"
                                    : stage.status === "current"
                                      ? "bg-amber-400 border-amber-500"
                                      : stage.status === "rejected"
                                        ? "bg-rose-500 border-rose-500"
                                        : "bg-white dark:bg-[#1e2024] border-slate-300 dark:border-white/25"
                                }`}
                              />
                            </div>
                            {!isLast && (
                              <div
                                className={`flex-1 h-0.5 mx-1 rounded-full ${
                                  linePassed
                                    ? "bg-emerald-500"
                                    : lineRejected
                                      ? "bg-rose-500"
                                      : "bg-slate-200 dark:bg-white/10"
                                }`}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </button>

                  {/* Expanded Railway-Track Single-Line Vertical Timeline */}
                  {isExpanded && (
                    <div className="px-4 sm:px-6 pb-5 pt-2 border-t border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-black/20">
                      <div className="flex items-center justify-between mb-4 pt-1">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <svg
                            className="w-3.5 h-3.5 text-amber-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2.4}
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                          Live Approval Route
                        </span>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          Current Stop:{" "}
                          <span className="text-slate-900 dark:text-white font-black">
                            {currentStage?.label} ({currentStage?.approver})
                          </span>
                        </span>
                      </div>

                      {/* 1 Continuous Vertical Railway Line with Station Nodes */}
                      <div className="relative pl-1">
                        {req.stages.map((stage, idx) => {
                          const isLast = idx === req.stages.length - 1;
                          const nextStage = req.stages[idx + 1];
                          const isApproved = stage.status === "approved";
                          const isCurrent = stage.status === "current";
                          const isRejected = stage.status === "rejected";

                          const railSegmentPassed =
                            isApproved &&
                            (nextStage?.status === "approved" ||
                              nextStage?.status === "current");
                          const railSegmentRejected =
                            isApproved && nextStage?.status === "rejected";

                          return (
                            <div
                              key={stage.id}
                              className="relative flex gap-4 pb-5 last:pb-1"
                            >
                              {/* Vertical Track Line & Station Marker */}
                              <div className="relative flex flex-col items-center shrink-0 w-7">
                                {/* Station Dot / Icon */}
                                <div className="relative z-10 flex items-center justify-center w-7 h-7">
                                  {isCurrent && (
                                    <span className="absolute inset-0 rounded-full bg-amber-400/45 animate-ping" />
                                  )}
                                  {isApproved ? (
                                    <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm ring-4 ring-emerald-500/15">
                                      <svg
                                        className="w-3.5 h-3.5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={3}
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                    </div>
                                  ) : isCurrent ? (
                                    <div className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md ring-4 ring-amber-400/25">
                                      <div className="w-2.5 h-2.5 rounded-full bg-slate-950" />
                                    </div>
                                  ) : isRejected ? (
                                    <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm ring-4 ring-rose-500/20">
                                      <svg
                                        className="w-3.5 h-3.5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={3}
                                          d="M6 18L18 6M6 6l12 12"
                                        />
                                      </svg>
                                    </div>
                                  ) : (
                                    <div className="w-7 h-7 rounded-full bg-white dark:bg-[#1e2024] border-2 border-slate-300 dark:border-white/20 text-slate-400 dark:text-slate-500 text-[11px] font-black flex items-center justify-center">
                                      {idx + 1}
                                    </div>
                                  )}
                                </div>

                                {/* Connecting Track Line to Next Station */}
                                {!isLast && (
                                  <div className="flex-1 w-0.5 my-1 relative">
                                    {railSegmentPassed ? (
                                      <div className="w-full h-full bg-emerald-500 rounded-full" />
                                    ) : railSegmentRejected ? (
                                      <div className="w-full h-full bg-rose-500 rounded-full" />
                                    ) : (
                                      <div className="w-full h-full border-l-2 border-dashed border-slate-300 dark:border-white/20" />
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Station Info Card */}
                              <div
                                className={`flex-1 rounded-2xl p-3 sm:p-3.5 border transition-all ${
                                  isCurrent
                                    ? "bg-amber-400/10 dark:bg-amber-400/10 border-amber-400/50 shadow-sm"
                                    : isRejected
                                      ? "bg-rose-500/10 border-rose-500/35"
                                      : isApproved
                                        ? "bg-white dark:bg-[#1e2024] border-emerald-500/25"
                                        : "bg-white/60 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/10 opacity-75"
                                }`}
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                                      {stage.label}
                                    </h4>
                                    {isApproved && (
                                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                        Approved
                                      </span>
                                    )}
                                    {isCurrent && (
                                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                                        Reached • Awaiting Approval
                                      </span>
                                    )}
                                    {isRejected && (
                                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500 text-white">
                                        Returned / Action Needed
                                      </span>
                                    )}
                                    {!isApproved && !isCurrent && !isRejected && (
                                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-500 dark:text-slate-400">
                                        Upcoming Stop
                                      </span>
                                    )}
                                  </div>

                                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                    {stage.timestamp}
                                  </span>
                                </div>

                                <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                                  <span>
                                    {isApproved
                                      ? "Approved by:"
                                      : isCurrent
                                        ? "Needs approval from:"
                                        : isRejected
                                          ? "Reviewed by:"
                                          : "Next approver:"}
                                  </span>
                                  <span className="text-amber-600 dark:text-amber-400 font-black">
                                    {stage.approver}
                                  </span>
                                  <span className="text-slate-400">•</span>
                                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                    {stage.role}
                                  </span>
                                </div>

                                {stage.remark && (
                                  <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {stage.remark}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Campus Feed Posts Management View (List, Search, Create Button, Edit, Delete, Preview)
  const renderPostsManagementView = () => {
    const filteredPosts = campusPosts.filter((post) => {
      if (!postSearchQuery.trim()) return true;
      const q = postSearchQuery.toLowerCase();
      return (
        post.title?.toLowerCase().includes(q) ||
        post.caption?.toLowerCase().includes(q) ||
        post.description?.toLowerCase().includes(q) ||
        post.clubName?.toLowerCase().includes(q)
      );
    });

    return (
      <div key="clubadmin-posts-management-view" className="space-y-5 w-full">
        {/* Floating Top Bar Pill with Search & Create Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm self-start transition-all duration-300">
            <FadingTitle title="Campus Feed Posts" count={campusPosts.length} />
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {/* Search Posts */}
            <div className="relative flex-1 sm:w-60">
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search posts..."
                value={postSearchQuery}
                onChange={(e) => setPostSearchQuery(e.target.value)}
                className="w-full pl-9 pr-7 py-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all shadow-sm"
              />
              {postSearchQuery && (
                <button
                  type="button"
                  onClick={() => setPostSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>

            {/* + Create New Post Button */}
            <button
              type="button"
              onClick={handleOpenCreatePost}
              className="liquid-tap px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 shrink-0 transition-all"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span>Create New Post</span>
            </button>
          </div>
        </div>

        {/* Info Banner */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-400/10 dark:bg-amber-400/5 border border-amber-400/25 text-xs text-amber-700 dark:text-amber-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
            <span className="truncate">
              Published posts appear live on the student campus feed. Attached
              registration forms enable instant student signups.
            </span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 shrink-0 ml-2 hidden sm:inline">
            Feed Synchronization Active
          </span>
        </div>

        {/* Posts List */}
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white dark:bg-[#1e2024] rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
              <div className="w-14 h-14 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto">
                <svg
                  className="w-7 h-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-bold text-base text-slate-800 dark:text-slate-100">
                  No published posts found
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish your first promotional poster or campus update.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreatePost}
                className="liquid-tap px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer transition-all inline-flex items-center gap-1.5"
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
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span>Create New Post</span>
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const attachedEvent = post.attachedEventId
                ? events.find((e) => e.id === post.attachedEventId)
                : null;

              return (
                <div
                  key={post.id}
                  className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md space-y-4 transition-all"
                >
                  {/* Post Card Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={post.clubLogo || clubProfilePic}
                        alt={post.clubName}
                        className="w-10 h-10 rounded-2xl object-cover ring-2 ring-amber-400/50 shadow-sm shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-sm text-slate-900 dark:text-white truncate">
                            {post.clubName || "IEEE Student Branch"}
                          </h4>
                          <span className="text-[10px] font-bold text-amber-500 bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 rounded-full shrink-0">
                            Verified Club
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-medium">
                          {post.publishedAt || post.timeAgo || "Recently"}
                        </p>
                      </div>
                    </div>

                    {/* Attached Form Status Pill */}
                    {attachedEvent ? (
                      <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-black">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="truncate">
                          Registration Open: {attachedEvent.title}
                        </span>
                      </div>
                    ) : (
                      <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold">
                        <span>📢 Announcement Only</span>
                      </div>
                    )}
                  </div>

                  {/* Post Card Body (Grid: Image Left, Content Right) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    {/* Post Image Banner */}
                    <div className="md:col-span-4 relative rounded-2xl overflow-hidden aspect-video md:aspect-[4/3] bg-slate-900 shadow-md border border-black/10 dark:border-white/10 group">
                      {post.image ? (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                          <svg
                            className="w-8 h-8 opacity-50 mb-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          <span className="text-[10px]">
                            No banner attached
                          </span>
                        </div>
                      )}
                      {post.eventDate && (
                        <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-md text-amber-400 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-amber-400/20">
                          {post.eventDate}
                        </div>
                      )}
                    </div>

                    {/* Post Content */}
                    <div className="md:col-span-8 space-y-2.5">
                      <h3 className="font-black text-lg text-slate-900 dark:text-white leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {post.caption || post.description}
                      </p>

                      {/* Attached Form Card info */}
                      {attachedEvent && (
                        <div className="p-3 rounded-2xl bg-amber-400/10 dark:bg-white/5 border border-amber-400/25 flex items-center justify-between text-xs mt-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shrink-0">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                            </div>
                            <div className="min-w-0">
                              <p className="font-black text-slate-900 dark:text-white truncate">
                                Attached Form: {attachedEvent.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {attachedEvent.registrationForm?.fields
                                  ?.length || 0}{" "}
                                Questions • {attachedEvent.participantsCount}{" "}
                                Registered
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleOpenStudentModal(attachedEvent)
                            }
                            className="text-xs font-bold text-amber-500 hover:text-amber-600 underline shrink-0 cursor-pointer ml-2"
                          >
                            Preview Form
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Post Card Action Buttons */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-white/10">
                    <div className="text-xs text-slate-400 font-medium">
                      Student view:{" "}
                      <span className="font-bold text-amber-500">
                        {attachedEvent
                          ? 'Interactive "Register" Button'
                          : "Standard Announcement"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post.id)}
                        className="liquid-tap px-3 py-1.5 rounded-xl border border-red-500/25 hover:bg-red-500/10 text-red-500 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1"
                        title="Delete Post"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        <span>Delete</span>
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={(e) => handleOpenEditPost(e, post)}
                        className="liquid-tap px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        <span>Edit Post</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // Reusable Events List View for all sidebar options (Stable cards, identical subtext, fading title)
  const renderEventsListView = (title) => {
    const conductedCount = events.filter(
      (e) => e.status === "Conducted" || e.status === "Completed",
    ).length;
    return (
      <div key="clubadmin-shared-events-list" className="space-y-4 w-full">
        {/* Floating Header Pill */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm self-start transition-all duration-300">
            <FadingTitle
              title={title}
              count={
                activeTab === "history"
                  ? conductedCount
                  : activeTab === "announcements" ||
                      activeTab === "register-form" ||
                      activeTab === "report"
                    ? events.filter(
                        (e) =>
                          e.backendStatus !== "REJECTED" &&
                          e.status !== "Rejected",
                      ).length
                    : events.length
              }
            />
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder={
                activeTab === "history"
                  ? "Search conducted events..."
                  : "Search events..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-7 py-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Event History Archive Banner */}
        {activeTab === "history" && (
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-400/10 dark:bg-amber-400/5 border border-amber-400/25 text-xs text-amber-700 dark:text-amber-300 animate-title-fade">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0">
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="font-bold leading-tight text-slate-900 dark:text-white">
                Conducted Events Archive
              </p>
              <p className="text-[11px] opacity-80 mt-0.5">
                Explore completed events, final attendee turnout records, winner
                podiums, and verified credentials.
              </p>
            </div>
          </div>
        )}

        {/* Event Report Authority Submissions Banner */}
        {activeTab === "report" && (
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-400/10 dark:bg-amber-400/5 border border-amber-400/25 text-xs text-amber-700 dark:text-amber-300 animate-title-fade">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0">
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="font-bold leading-tight text-slate-900 dark:text-white">
                Authority Event Report Submissions
              </p>
              <p className="text-[11px] opacity-80 mt-0.5">
                Upload and monitor official PDF event reports submitted to
                College Authorities, IQAC, and the Activity Council.
              </p>
            </div>
          </div>
        )}

        {/* Event Cards List */}
        <div className="space-y-3 w-full">
          {filteredEvents.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white dark:bg-[#1e2024] rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto mb-3">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <p className="font-bold text-sm text-slate-700 dark:text-slate-200">
                {activeTab === "history"
                  ? "No conducted events found"
                  : "No events found"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Try changing your search keywords.
              </p>
            </div>
          ) : (
            filteredEvents.map((evt, idx) => {
              const isLive = evt.status === "Live";
              const isConducted =
                evt.status === "Conducted" || evt.status === "Completed";
              const isPendingApproval = evt.backendStatus === "PENDING";
              const isRejected = evt.backendStatus === "REJECTED";
              const isReadyToBroadcast = evt.backendStatus === "APPROVED" && !evt.isPublished;
              const isBroadcasted = evt.backendStatus === "APPROVED" && evt.isPublished;
              const resubmissionExpired = isRejected && evt.resubmissionDeadline && new Date(evt.resubmissionDeadline) <= new Date();
              const report = getEventReport(evt);

              return (
                <div
                  key={evt.id}
                  role="button"
                  tabIndex={0}
                  style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                  onClick={() => {
                    if (activeTab === "report") return;
                    setSlideDirection("animate-slide-right");
                    setSelectedEventId(evt.id);
                    if (activeTab === "announcements") {
                      setChatSearchQuery("");
                    }
                  }}
                  onKeyDown={(e) => {
                    if (activeTab === "report") return;
                    if (e.key === "Enter" || e.key === " ") {
                      setSlideDirection("animate-slide-right");
                      setSelectedEventId(evt.id);
                      if (activeTab === "announcements") {
                        setChatSearchQuery("");
                      }
                    }
                  }}
                  className={`group w-full text-left p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1e2024] border transition-all duration-150 box-border ${
                    activeTab === "report"
                      ? "cursor-default"
                      : "cursor-pointer active:scale-[0.99]"
                  } relative flex ${
                    activeTab === "report"
                      ? "flex-col sm:flex-row sm:items-center"
                      : "items-center"
                  } justify-between gap-3 sm:gap-4 shadow-sm hover:shadow-md animate-card-cascade ${
                    isLive
                      ? "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.18)] hover:border-amber-400"
                      : isConducted
                        ? "border-slate-200 dark:border-white/10 hover:border-emerald-400/70 hover:shadow-md"
                        : isRejected
                          ? "border-red-300/80 dark:border-red-500/30 hover:border-red-400/80 hover:shadow-md"
                          : "border-slate-200 dark:border-white/10 hover:border-amber-400/70 hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 pr-2 sm:pr-4">
                    {/* Darker Profile Pic Badge with Border */}
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${evt.gradient} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition-transform border border-white/20 dark:border-white/10 ring-2 ring-black/10 dark:ring-black/40`}
                    >
                      {renderEventIcon(
                        evt.iconType || evt.category,
                        "w-6 h-6 text-white",
                      )}
                    </div>

                    <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Category & Status Tags parallel to each other */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                            {evt.category}
                          </span>

                          {isLive && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live
                            </span>
                          )}

                          {isConducted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-200/70 dark:bg-white/10 px-2 py-0.5 rounded-full border border-slate-300/60 dark:border-white/10">
                              <svg
                                className="w-3 h-3 text-emerald-500"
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
                              <span>Conducted</span>
                              {evt.conductedDate && (
                                <span className="hidden sm:inline">
                                  • {evt.conductedDate}
                                </span>
                              )}
                            </span>
                          )}

                          {isPendingApproval && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-400/15 px-2 py-0.5 rounded-full border border-amber-400/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              Pending approval
                              {evt.currentStage && (
                                <span className="hidden sm:inline">
                                  · {approvalStageLabels[evt.currentStage] || evt.currentStage}
                                </span>
                              )}
                            </span>
                          )}

                          {isRejected && (
                            <>
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 dark:text-red-300 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-400/30">
                                <span className="text-xs leading-none">×</span> Rejected
                              </span>
                              <button
                                disabled={resubmissionExpired}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingRejectedEventId(evt.id);
                                  setNewEventForm({ title: evt.title, subtitle: evt.subtitle || "", category: evt.category || "Hackathon", iconType: evt.iconType || "lightning", venue: evt.venue || "", date: evt.eventDate || "", timeSlot: evt.timeSlot || "", participantsCount: evt.expectedParticipants || 1, about: evt.about || "", initialAnnouncement: evt.about || "" });
                                  const venue = backendVenues.find((item) => item.id === evt.venueId || item.name === evt.venue);
                                  setSelectedVenueSelection(venue ? { id: venue.id, name: venue.name, date: evt.eventDate, timeSlot: evt.timeSlot, building: venue.location || "Campus" } : null);
                                  setShowCreateModal(true);
                                }}
                                className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 hover:bg-amber-500 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed"
                              >{resubmissionExpired ? "Resubmission closed" : "Edit & resend"}</button>
                            </>
                          )}

                          {isBroadcasted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">Live to students</span>
                          )}

                          {!isLive && !isConducted && !isPendingApproval && !isRejected && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-400/15 px-2 py-0.5 rounded-full border border-amber-400/25">
                              Upcoming
                            </span>
                          )}
                        </div>

                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <span className="hidden sm:inline">• </span>
                          {isConducted && evt.attendeesCount
                            ? `${evt.attendeesCount} Attended`
                            : `${evt.participantsCount} Registered`}
                          {isConducted && evt.winners?.[0]?.team
                            ? ` • 🏆 ${evt.winners[0].team}`
                            : ""}
                        </span>
                      </div>

                      <div className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                        {evt.title}
                      </div>

                      {isRejected && <p className="text-xs text-red-600 dark:text-red-300 truncate">Reason: {evt.rejectionReason}{evt.resubmissionDeadline && !resubmissionExpired ? ` · resend by ${new Date(evt.resubmissionDeadline).toLocaleString()}` : ""}</p>}

                      {/* Event Venue and Scheduled Date/Time Badges */}
                      {(evt.venue || evt.eventDate || evt.conductedDate) && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5 truncate">
                          {evt.venue && (
                            <span className="flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400 shrink-0">
                              <svg
                                className="w-3.5 h-3.5 shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                              </svg>
                              <span className="truncate max-w-[160px] sm:max-w-none">
                                {evt.venue}
                              </span>
                            </span>
                          )}
                          {(evt.eventDate || evt.conductedDate) && (
                            <span className="text-slate-400 dark:text-slate-500 truncate">
                              •{" "}
                              {evt.eventDate
                                ? `${evt.eventDate} ${evt.timeSlot ? `(${evt.timeSlot})` : ""}`
                                : evt.conductedDate}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right side: Report Upload & Status for 'report' tab, or Open button for other tabs */}
                  {activeTab === "report" ? (
                    <div
                      className="flex flex-col sm:items-end gap-2 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/10 w-full sm:w-auto"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Hidden PDF file input accepting only .pdf */}
                      <input
                        type="file"
                        id={`report-file-input-${evt.id}`}
                        accept=".pdf,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUploadReport(evt.id, file);
                            e.target.value = "";
                          }
                        }}
                      />

                      {report.isUploaded ? (
                        /* UPLOADED TO AUTHORITIES STATE */
                        <div className="flex flex-col sm:items-end gap-1.5 w-full sm:w-auto">
                          <div className="flex items-center gap-2 flex-wrap sm:justify-end">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full shadow-xs">
                              <svg
                                className="w-3.5 h-3.5 text-emerald-500 shrink-0"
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
                              <span>Uploaded to Authorities</span>
                            </span>
                          </div>

                          {/* File Details */}
                          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 sm:justify-end">
                            <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-black border border-red-500/20 uppercase shrink-0">
                              PDF
                            </span>
                            <span
                              className="font-bold truncate max-w-[170px] sm:max-w-[220px]"
                              title={report.fileName}
                            >
                              {report.fileName || "Event_Report.pdf"}
                            </span>
                            {report.fileSize && (
                              <span className="text-[11px] text-slate-400 shrink-0">
                                ({report.fileSize})
                              </span>
                            )}
                          </div>

                          {report.uploadedAt && (
                            <span className="text-[10px] text-slate-400 sm:text-right">
                              Submitted: {report.uploadedAt}
                            </span>
                          )}

                          {/* Actions: Download, Replace, Delete */}
                          <div className="flex items-center gap-2 pt-0.5 sm:justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadReport(report, evt.title)
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                              title="Download / View PDF"
                            >
                              <svg
                                className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                />
                              </svg>
                              <span>Download</span>
                            </button>

                            <label
                              htmlFor={`report-file-input-${evt.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                              title="Upload replacement PDF report"
                            >
                              <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                />
                              </svg>
                              <span>Replace</span>
                            </label>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteReport(evt.id, evt.title)
                              }
                              className="p-1 rounded-lg hover:bg-red-500/15 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                              title="Remove report"
                            >
                              <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* NOT UPLOADED STATE */
                        <div className="flex flex-col sm:items-end gap-1.5 w-full sm:w-auto">
                          <div className="flex items-center gap-2 sm:justify-end">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-2.5 py-0.5 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              <span>Not Uploaded</span>
                            </span>
                          </div>

                          <label
                            htmlFor={`report-file-input-${evt.id}`}
                            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black shadow-sm hover:shadow transition-all cursor-pointer active:scale-95 w-full sm:w-auto"
                          >
                            <svg
                              className="w-4 h-4 text-slate-950 shrink-0"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                              />
                            </svg>
                            <span>Upload PDF Report</span>
                          </label>

                          <span className="text-[10px] text-slate-400 font-medium sm:text-right">
                            Accepts PDF format (.pdf)
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Right side Open action & stats for OTHER tabs */
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-bold transition-colors ${
                          isConducted
                            ? "text-emerald-500 group-hover:text-emerald-400"
                            : "text-amber-500 group-hover:text-amber-400"
                        }`}
                      >
                        {activeTab === "history" ? "Details" : "Open"}
                      </span>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          isLive
                            ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30"
                            : isConducted
                              ? "bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-slate-950 group-hover:shadow-md group-hover:shadow-emerald-500/30"
                              : "bg-black/5 dark:bg-white/10 text-slate-400 group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:shadow-md group-hover:shadow-amber-400/20"
                        }`}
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
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // Reusable Event Detail Header with Back Button for all tabs
  const renderEventDetailHeader = (badgeLabel) => (
    <div className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-3xl bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 shadow-sm mb-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => {
            setSlideDirection("animate-slide-left");
            setSelectedEventId(null);
          }}
          className="liquid-tap p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-white shrink-0 cursor-pointer"
          title="Back to Events"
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
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <div
          className={`w-9 h-9 rounded-xl bg-gradient-to-br ${activeEvent?.gradient || "from-amber-600 to-orange-600"} flex items-center justify-center shadow-md shrink-0 border border-white/20 dark:border-white/10`}
        >
          {renderEventIcon(
            activeEvent?.iconType || activeEvent?.category || "lightning",
            "w-4 h-4 text-white",
          )}
        </div>

        <div className="min-w-0 pr-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-black text-sm sm:text-base leading-tight truncate text-slate-900 dark:text-white">
              {activeEvent?.title}
            </h3>
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shrink-0">
              {badgeLabel}
            </span>
          </div>
          <p className="text-[11px] text-amber-500 font-bold truncate leading-tight">
            IEEE Student Branch • {activeEvent?.participantsCount} Registered
            Students
          </p>
        </div>
      </div>

      <button
        onClick={() => {
          setSlideDirection("animate-slide-left");
          setSelectedEventId(null);
        }}
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
      >
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        <span>Back to Events</span>
      </button>
    </div>
  );

  return (
    <div
      className={`w-full bg-[#f9edc1] dark:bg-[#2a2d32] text-slate-900 dark:text-white transition-colors duration-300 p-3 sm:p-4 font-sans ${
        isChatOpen ? "h-screen overflow-hidden" : "min-h-screen"
      }`}
    >
      {/* LIQUID ANIMATION STYLES */}
      <style>{`
        @keyframes slideInFromRight {
          from { opacity: 0; transform: translateX(24px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInFromLeft {
          from { opacity: 0; transform: translateX(-24px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-right { animation: slideInFromRight 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slide-left { animation: slideInFromLeft 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        /* Page Switch Transitions: Phone (horizontal) vs Desktop (vertical) with Liquid Glass feel */
        @keyframes pageSlideInFromRight {
          0% { opacity: 0; transform: translate3d(24px, 0, 0) scale(0.99); filter: blur(3px); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0px); }
        }
        @keyframes pageSlideInFromLeft {
          0% { opacity: 0; transform: translate3d(-24px, 0, 0) scale(0.99); filter: blur(3px); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0px); }
        }
        @keyframes pageSlideInFromBottom {
          0% { opacity: 0; transform: translate3d(0, 20px, 0) scale(0.99); filter: blur(3px); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0px); }
        }
        @keyframes pageSlideInFromTop {
          0% { opacity: 0; transform: translate3d(0, -20px, 0) scale(0.99); filter: blur(3px); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0px); }
        }
        .animate-page-from-right {
          animation: pageSlideInFromRight 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity, filter;
        }
        .animate-page-from-left {
          animation: pageSlideInFromLeft 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity, filter;
        }
        .animate-page-from-bottom {
          animation: pageSlideInFromBottom 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity, filter;
        }
        .animate-page-from-top {
          animation: pageSlideInFromTop 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity, filter;
        }

        /* Title Cross-Fade for Option Switch */
        @keyframes titleFade {
          0% {
            opacity: 0;
            transform: translateY(-2px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-title-fade {
          animation: titleFade 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          display: inline-block;
          will-change: opacity, transform;
        }

        .liquid-tap {
          transition: transform 0.15s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .liquid-tap:active {
          transform: scale(0.97);
        }

        .liquid-slide-vertical {
          transition: top 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
        }

        .liquid-slide-horizontal {
          transition: left 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), width 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), top 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), height 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
        }

        /* Event History Switch Fluid Liquid Glass Entrance */
        @keyframes historyEnter {
          0% {
            opacity: 0;
            transform: translate3d(0, 18px, 0) scale(0.985);
            filter: blur(5px);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
            filter: blur(0px);
          }
        }
        .animate-history-enter {
          animation: historyEnter 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity, filter;
        }

        /* Staggered Event Cards Cascade */
        @keyframes cardCascade {
          0% {
            opacity: 0;
            transform: translate3d(0, 14px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .animate-card-cascade {
          animation: cardCascade 0.32s cubic-bezier(0.16, 1, 0.3, 1) backwards;
          will-change: transform, opacity;
        }

        .glass-card {
          background: #ffffff;
          border: 1px solid rgba(0, 0, 0, 0.08);
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.06);
        }

        .dark .glass-card {
          background: #1e2024;
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.25);
        }

        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(217, 119, 6, 0.35) transparent;
        }
        .dark .custom-scrollbar {
          scrollbar-color: rgba(245, 158, 11, 0.45) transparent;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-button {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(180, 83, 9, 0.28);
          border-radius: 9999px;
          border: 1.5px solid transparent;
          background-clip: content-box;
          transition: background-color 0.2s ease;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover,
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(245, 158, 11, 0.75);
          border: 1.5px solid transparent;
          background-clip: content-box;
        }
      `}</style>

      {/* TOP HEADER BAR */}
      <header className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
        {/* BRAND LOGO PILL (FIXED & ROUNDED-FULL LIKE STUDENT HOME) */}
        <div className="pointer-events-auto liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 h-11 px-3 md:px-2.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] flex items-center gap-2 md:gap-2.5 w-max transform-gpu">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 hover:text-amber-500 cursor-pointer shrink-0"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            aria-label="Toggle Sidebar Menu"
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
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex items-center gap-2 pr-1 md:pr-2 shrink-0 cursor-pointer select-none"
          >
            <img
              src={appLogo}
              alt="Hive"
              className="w-6 h-6 object-contain shrink-0"
            />
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Hive
            </span>
          </div>
        </div>

        {/* MOBILE TOP RIGHT: THEME + NOTIFICATIONS (SINGLE PILL) & PROFILE (OTHER PILL) */}
        <div className="md:hidden pointer-events-auto flex items-center gap-2">
          {/* THEME & NOTIFICATIONS SINGLE PILL */}
          <div className="liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 px-2 py-1.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-1.5 transform-gpu">
            {/* THEME TOGGLE */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1 rounded-full text-slate-700 dark:text-amber-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="Toggle Theme"
            >
              {isDarkMode ? (
                <svg
                  className="w-4 h-4 text-amber-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4 text-slate-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
            </button>

            {/* VERTICAL DIVIDER */}
            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-white/20" />

            {/* NOTIFICATION BELL */}
            <button
              onClick={handleOpenNotifications}
              className="p-1 rounded-full text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors relative cursor-pointer"
              title="Notifications"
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
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              {unreadNotifsCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
              )}
            </button>

            {/* VERTICAL DIVIDER */}
            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-white/20" />

            {/* VIEW VENUE (MOBILE SHORTCUT) */}
            <button
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setVenueModalTriggerRect({
                  left: rect.left,
                  top: rect.top,
                  width: rect.width,
                  height: rect.height,
                  borderRadius: "9999px",
                });
                setShowVenueModal(true);
              }}
              className="p-1 rounded-full text-slate-700 dark:text-slate-200 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title="View Venue"
            >
              <svg
                className="w-4 h-4 text-amber-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </button>

            {/* VERTICAL DIVIDER */}
            <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-white/20" />

            {/* TRACK REQUEST (MOBILE SHORTCUT) */}
            <button
              onClick={() => handleTabSwitch("track-request", "mobile")}
              className={`p-1 rounded-full transition-colors relative cursor-pointer ${
                activeTab === "track-request"
                  ? "bg-amber-400 text-slate-950"
                  : "text-slate-700 dark:text-slate-200 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10"
              }`}
              title="Track Request"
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
                  strokeWidth={2.2}
                  d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                />
              </svg>
              {trackedRequests.some(
                (r) =>
                  r.overallStatus === "in_progress" ||
                  r.overallStatus === "rejected",
              ) &&
                activeTab !== "track-request" && (
                  <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-500" />
                )}
            </button>
          </div>

          {/* PROFILE PILL */}
          <button
            onClick={() => handleTabSwitch("profile", "mobile")}
            className="liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 p-1 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] cursor-pointer transform-gpu"
            title="Club Profile"
          >
            <img
              src={adminProfilePic}
              alt="Club Profile"
              className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
            />
          </button>
        </div>
      </header>

      {/* DESKTOP SIDEBAR CONTAINER */}
      <aside
        className={`hidden md:flex fixed left-4 top-20 z-30 flex-col gap-3 transition-all duration-300 ease-in-out ${isCollapsed ? "w-14" : "w-60"}`}
      >
        {/* DESKTOP CREATE EVENT BUTTON */}
        <button
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setCreateModalTriggerRect({
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              borderRadius: "16px",
            });
            if (onCreateEvent) onCreateEvent();
            else setShowCreateModal(true);
          }}
          className={`w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-full p-3 border border-amber-300/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2.5 transition-all duration-300 cursor-pointer ${
            isCollapsed ? "h-11 px-0" : "h-11 px-4"
          } ${showCreateModal ? "opacity-0 scale-90 pointer-events-none" : "opacity-100 scale-100"}`}
          title="Create Event"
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
              strokeWidth={2.8}
              d="M12 4v16m8-8H4"
            />
          </svg>
          {!isCollapsed && (
            <span className="text-xs font-black tracking-wide truncate">
              Create Event
            </span>
          )}
        </button>

        {/* DESKTOP VIEW VENUE BUTTON (DIRECTLY BELOW CREATE EVENT) */}
        <button
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setVenueModalTriggerRect({
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              borderRadius: "9999px",
            });
            setShowVenueModal(true);
          }}
          className={`w-full bg-white/40 dark:bg-white/[0.12] hover:bg-amber-400/20 dark:hover:bg-amber-400/15 text-slate-800 dark:text-slate-100 font-bold rounded-full p-3 border border-white/60 dark:border-white/20 hover:border-amber-400/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_4px_16px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_4px_16px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2.5 transition-all duration-300 cursor-pointer backdrop-blur-[8px] backdrop-saturate-150 ${
            isCollapsed ? "h-11 px-0" : "h-11 px-4"
          } ${showVenueModal ? "opacity-0 scale-90 pointer-events-none" : "opacity-100 scale-100"}`}
          title="View Venue"
        >
          <svg
            className="w-5 h-5 text-amber-500 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.2}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
            />
          </svg>
          {!isCollapsed && (
            <span className="text-xs font-black tracking-wide truncate">
              View Venue
            </span>
          )}
        </button>

        {/* DESKTOP MENU SIDEBAR (6 ITEMS) (IPHONE LIQUID GLASS) */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-2 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] relative flex flex-col transform-gpu">
          {desktopActiveIndex !== -1 && (
            <div
              className="liquid-slide-vertical absolute left-2 right-2 h-10 bg-amber-400 rounded-full border border-amber-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_14px_rgba(245,158,11,0.45)]"
              style={{ top: `${8 + desktopActiveIndex * 48}px` }}
            />
          )}

          <nav className="flex flex-col gap-2 relative z-10">
            {allNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    handleTabSwitch(item.id, "desktop");
                  }}
                  className={`liquid-tap h-10 px-2.5 rounded-full flex items-center transition-colors cursor-pointer ${
                    isCollapsed ? "justify-center" : "justify-between"
                  } ${isActive ? "text-slate-950 font-bold" : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"}`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center">
                      {item.icon}
                    </div>
                    {!isCollapsed && (
                      <span className="text-xs font-black tracking-tight truncate">
                        {item.label}
                      </span>
                    )}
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

      {/* DESKTOP BOTTOM-LEFT FIXED CONTROLS: 2 SEPARATE PILLS (PILL 1: THEME & NOTIFICATIONS, PILL 2: PROFILE) */}
      <div
        className={`hidden md:flex fixed left-4 bottom-4 z-30 flex-col gap-2 transition-all duration-300 ${isCollapsed ? "w-14" : "w-60"}`}
      >
        {/* PILL 1: THEME & NOTIFICATIONS SINGLE PILL */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] flex flex-col gap-1 transform-gpu">
          {/* THEME TOGGLE */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`liquid-tap h-9 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${
              isCollapsed ? "justify-center" : "justify-start"
            }`}
            title="Toggle Theme"
          >
            <div className="w-5 h-5 shrink-0 flex items-center justify-center">
              {isDarkMode ? (
                <svg
                  className="w-5 h-5 text-amber-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 text-slate-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
            </div>
            {!isCollapsed && (
              <span className="text-xs font-black tracking-tight truncate">
                {isDarkMode ? "Light Mode" : "Dark Mode"}
              </span>
            )}
          </button>

          {/* NOTIFICATION BUTTON */}
          <button
            onClick={handleOpenNotifications}
            className={`liquid-tap h-9 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer relative ${
              isCollapsed ? "justify-center" : "justify-between"
            }`}
            title="Notifications"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-5 h-5 shrink-0 flex items-center justify-center relative">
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
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
                )}
              </div>
              {!isCollapsed && (
                <span className="text-xs font-black tracking-tight truncate">
                  Notifications
                </span>
              )}
            </div>
            {!isCollapsed && unreadNotifsCount > 0 && (
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
                {unreadNotifsCount}
              </span>
            )}
          </button>
        </div>

        {/* PILL 2: CLUB PROFILE SEPARATE PILL */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] transform-gpu">
          <button
            onClick={() => handleTabSwitch("profile", "desktop")}
            className={`liquid-tap h-10 px-2 rounded-2xl flex items-center gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 transition-colors w-full ${
              isCollapsed ? "justify-center" : "justify-start"
            }`}
            title="Club Profile"
          >
            <img
              src={adminProfilePic}
              alt="Club Profile"
              className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
            />
            {!isCollapsed && (
              <div className="flex flex-col text-left overflow-hidden min-w-0">
                <span className="text-xs font-black text-slate-900 dark:text-white leading-tight truncate">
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

      {/* MOBILE SPLIT DOWNBAR (IPHONE LIQUID GLASS WITH CROSS-BAR FLUID SLIDE) - HIDDEN IN CHAT VIEW */}
      {!isChatOpen && (
        <div
          ref={mobileDownbarRef}
          className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 select-none"
        >
          {/* LEFT DOWNBAR GLASS PILL BACKGROUND */}
          <div className="w-[114px] sm:w-[126px] h-14 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_10px_32px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_10px_32px_rgba(0,0,0,0.4)] shrink-0" />

          {/* CENTER FLOATING CREATE EVENT (+) BUTTON */}
          <button
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setCreateModalTriggerRect({
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
                borderRadius: "9999px",
              });
              if (onCreateEvent) onCreateEvent();
              else setShowCreateModal(true);
            }}
            className={`relative z-30 w-14 h-14 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(245,158,11,0.5)] flex items-center justify-center shrink-0 cursor-pointer border border-amber-300/60 transition-all duration-300 ${
              showCreateModal
                ? "opacity-0 scale-50 pointer-events-none"
                : "opacity-100 scale-100"
            }`}
            title="Create Event"
          >
            <svg
              className="w-7 h-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.8}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </button>

          {/* RIGHT DOWNBAR GLASS PILL BACKGROUND (SYMMETRICAL 2-BUTTON PILL) */}
          <div className="w-[114px] sm:w-[126px] h-14 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_10px_32px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_10px_32px_rgba(0,0,0,0.4)] shrink-0" />

          {/* SINGLE UNIFIED AMBER SLIDING INDICATOR (GLIDES SEAMLESSLY ACROSS BOTH PILLS) */}
          {mobileActiveIndex !== -1 && (
            <div
              className="liquid-slide-horizontal absolute rounded-full bg-amber-400 border border-amber-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_16px_rgba(245,158,11,0.45)] pointer-events-none z-10"
              style={{
                left: `${mobileIndicatorLeft}px`,
                top: `${mobileIndicatorTop}px`,
                width: `${mobileIndicatorWidth}px`,
                height: `${mobileIndicatorHeight}px`,
                opacity: mobileActiveIndex === -1 ? 0 : 1,
              }}
            />
          )}

          {/* INTERACTIVE BUTTONS LAYER (Z-20, SITS DIRECTLY ON TOP OF THE SLIDING AMBER INDICATOR) */}
          <div className="absolute inset-0 z-20 flex items-center pointer-events-none">
            {/* Left 2 Buttons */}
            <div className="w-[114px] sm:w-[126px] h-14 flex items-center justify-around px-1.5 sm:px-2 pointer-events-auto">
              {navItemsLeft.map((item, idx) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => (mobileNavBtnRefs.current[idx] = el)}
                    onClick={() => {
                      handleTabSwitch(item.id, "mobile");
                    }}
                    className={`liquid-tap relative z-20 w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isActive
                        ? "text-slate-950 font-bold"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                    title={item.label}
                  >
                    <div className="w-6 h-6 shrink-0 flex items-center justify-center [&>svg]:w-5.5 [&>svg]:h-5.5 sm:[&>svg]:w-6 sm:[&>svg]:h-6">
                      {item.icon}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Center Spacer for Create Event Button: matches gap-2.5 (10px) + button (56px) + gap-2.5 (10px) = 76px */}
            <div className="w-[76px] shrink-0 pointer-events-none" />

            {/* Right 2 Buttons (Event History moved into Profile) */}
            <div className="w-[114px] sm:w-[126px] h-14 flex items-center justify-around px-1.5 sm:px-2 pointer-events-auto">
              {mobileNavItemsRight.map((item, idx) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) =>
                      (mobileNavBtnRefs.current[idx + navItemsLeft.length] = el)
                    }
                    onClick={() => {
                      handleTabSwitch(item.id, "mobile");
                    }}
                    className={`liquid-tap relative z-20 w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isActive
                        ? "text-slate-950 font-bold"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                    title={item.label}
                  >
                    <div className="w-6 h-6 shrink-0 flex items-center justify-center [&>svg]:w-5.5 [&>svg]:h-5.5 sm:[&>svg]:w-6 sm:[&>svg]:h-6">
                      {item.icon}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main
        className={`relative z-10 transition-all duration-300 ${isCollapsed ? "md:ml-20" : "md:ml-64"} pt-20 md:pt-4 ${
          isChatOpen
            ? "pb-0 md:pb-0 h-[calc(100vh-1.5rem)] md:h-[calc(100vh-2rem)] supports-[height:100dvh]:h-[calc(100dvh-1.5rem)] md:supports-[height:100dvh]:h-[calc(100dvh-2rem)] overflow-hidden"
            : "pb-28 md:pb-6 min-h-screen"
        } flex flex-col px-4 sm:px-6`}
      >
        {/* PROFILE TAB (DEDICATED CLUB PROFILE VIEW) */}
        {activeTab === "profile" ? (
          <div
            key="profile-tab"
            className={`w-full flex-1 flex flex-col ${pageAnimation} space-y-4 max-w-3xl w-full mx-auto pb-8`}
          >
            {/* Header Pill */}
            <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm self-start transition-all duration-300">
              <FadingTitle title="Club Profile" count="Admin" />
            </div>

            {/* Profile Hero Card */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-white/60 dark:border-white/10 text-center relative overflow-hidden">
              {/* Soft ambient yellow blur glow */}
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-400/15 dark:bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

              {/* Profile Avatar with Edit Overlay Button */}
              <div className="relative inline-block mx-auto mb-4 group">
                <img
                  src={adminProfilePic}
                  alt="Club Profile"
                  className="w-28 h-28 rounded-full object-cover ring-4 ring-amber-400 mx-auto shadow-xl transition-all duration-300 group-hover:brightness-95"
                />
                <label
                  htmlFor="club-pic-upload"
                  className="liquid-tap absolute bottom-0 right-0 p-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full cursor-pointer shadow-lg transition-all active:scale-95 border-2 border-white dark:border-slate-900"
                  title="Change Club Profile Picture"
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
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                </label>
                <input
                  id="club-pic-upload"
                  ref={profilePicInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleProfilePicChange}
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    IEEE Student Branch
                  </h2>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                    Verified Club
                  </span>
                </div>
                <p className="text-xs font-bold text-amber-500">
                  Government Engineering College, Thrissur
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-300 max-w-md mx-auto pt-1 leading-relaxed">
                  Fostering technological innovation and excellence for the
                  benefit of humanity. Conducting hackathons, robotics
                  bootcamps, and technical conferences.
                </p>
              </div>

              {/* Event Count Only */}
              <div className="flex justify-center mt-6 pt-5 border-t border-slate-200/60 dark:border-white/10">
                <div className="px-8 py-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5 text-center shadow-sm">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">
                    {events.length}
                  </p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Total Events
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Options / Actions List */}
            <div className="space-y-3 w-full">
              {/* Event History Option (Moved into Profile for mobile, accessible everywhere) */}
              <button
                type="button"
                onClick={() => handleTabSwitch("history", "mobile")}
                className="liquid-tap w-full bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all duration-300 cursor-pointer group"
              >
                <span className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 dark:text-white leading-tight">
                        Event History
                      </p>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                        {
                          events.filter(
                            (e) =>
                              e.status === "Conducted" ||
                              e.status === "Completed",
                          ).length
                        }{" "}
                        Conducted
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      Explore completed events, attendee turnout & records
                    </p>
                  </div>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-500">
                    View Archive
                  </span>
                  <svg
                    className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform"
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
                </div>
              </button>

              {/* Option 1b: Track Requests */}
              <button
                type="button"
                onClick={() => handleTabSwitch("track-request")}
                className="liquid-tap w-full bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all duration-300 cursor-pointer group"
              >
                <span className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.2}
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                      />
                    </svg>
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 dark:text-white leading-tight">
                        Track Requests
                      </p>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                        {
                          trackedRequests.filter(
                            (r) => r.overallStatus === "in_progress",
                          ).length
                        }{" "}
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      Live railway-style approval progress across Club Advisor,
                      Venue & Principal
                    </p>
                  </div>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-500">
                    Track Live
                  </span>
                  <svg
                    className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform"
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
                </div>
              </button>

              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 pt-2">
                Account Settings
              </h3>

              {/* Option 2: Change Password */}
              <button
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setPasswordTriggerRect({
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                    borderRadius: "24px",
                  });
                  setPasswordStatus({ type: "", message: "" });
                  setShowChangePassword(true);
                }}
                className={`liquid-tap w-full bg-white dark:bg-[#1e2024] border border-slate-200 dark:border-white/10 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all duration-300 cursor-pointer group ${
                  showChangePassword
                    ? "opacity-0 scale-90 pointer-events-none"
                    : "opacity-100 scale-100"
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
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
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-900 dark:text-white leading-tight">
                      Change Password
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                      Update credentials and security
                    </p>
                  </div>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-500 hidden sm:inline">
                    Modify
                  </span>
                  <svg
                    className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform"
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
                </div>
              </button>

              {/* Option 3: Sign Out */}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="liquid-tap w-full bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm hover:bg-red-500/20 shadow-sm transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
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
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-black leading-tight">
                        Sign Out of Club Admin
                      </p>
                      <p className="text-[11px] opacity-75 font-normal">
                        Exit admin panel and return to login
                      </p>
                    </div>
                  </span>
                  <svg
                    className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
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
        ) : !selectedEventId ||
          !activeEvent ||
          activeTab === "post" ||
          activeTab === "track-request" ? (
          /* INITIAL VIEW OR POSTS/TRACK-REQUEST TAB: SMOOTH FLUID ANIMATION FOR EVERY OPTION SWITCH */
          <div
            key={`tab-content-${activeTab}`}
            className={`flex-1 flex flex-col w-full max-w-5xl mx-auto space-y-4 ${
              activeTab === "history" ? "animate-history-enter" : pageAnimation
            }`}
          >
            {activeTab === "post"
              ? renderPostsManagementView()
              : activeTab === "track-request"
                ? renderTrackRequestView()
                : renderEventsListView(TAB_TITLES[activeTab] || "Announcement")}
          </div>
        ) : (
          /* OPENED EVENT VIEW: TAILORED FOR THE SELECTED OPTION WITH BACK NAVIGATION */
          <div
            key={`opened-event-view-${activeTab}-${activeEvent.id}`}
            className={`w-full flex-1 flex flex-col ${isChatOpen ? "min-h-0" : ""}`}
          >
            {/* TAB 1: ANNOUNCEMENT SECTION (MULTI-EVENT CHANNELS + OPEN STREAM) */}
            {activeTab === "announcements" && (
              <div
                key={`announcements-chat-${activeEvent.id}`}
                className={`flex-1 flex flex-col w-full max-w-5xl mx-auto min-h-0 overflow-hidden relative ${slideDirection}`}
              >
                {/* Fixed Header Pill (LIQUID GLASS KEPT ON TITLE!) */}
                <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
                  <div className="inline-flex items-center gap-3 bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] self-start max-w-full transform-gpu">
                    <button
                      onClick={() => {
                        setSlideDirection("animate-slide-left");
                        setSelectedEventId(null);
                      }}
                      className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer flex items-center gap-1"
                      title="Back to All Events"
                      aria-label="Back"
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
                          d="M15 19l-7-7 7-7"
                        />
                      </svg>
                    </button>

                    <div
                      className={`w-8 h-8 rounded-xl bg-gradient-to-br ${activeEvent.gradient} flex items-center justify-center shadow-md shrink-0 border border-white/20 dark:border-white/10`}
                    >
                      {renderEventIcon(
                        activeEvent.iconType || activeEvent.category,
                        "w-4 h-4 text-white",
                      )}
                    </div>

                    <div className="min-w-0 pr-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-sm sm:text-base leading-tight truncate text-slate-900 dark:text-white">
                          {activeEvent.title}
                        </h3>
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shrink-0">
                          Broadcast
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-500 font-bold truncate leading-tight flex items-center gap-1.5 flex-wrap">
                        <span>
                          IEEE Student Branch • {activeEvent.participantsCount}{" "}
                          Registered Students
                        </span>
                        {activeEvent.venue && (
                          <span className="text-slate-500 dark:text-slate-400 font-medium">
                            • 📍 {activeEvent.venue}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Right Controls: Clean Filter Search */}
                  <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                    <div className="relative">
                      <svg
                        className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                      <input
                        type="text"
                        placeholder="Filter announcements..."
                        value={chatSearchQuery}
                        onChange={(e) => setChatSearchQuery(e.target.value)}
                        className="pl-8 pr-6 py-1.5 bg-white dark:bg-[#202328] border border-slate-200 dark:border-white/10 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400 w-44 sm:w-56"
                      />
                      {chatSearchQuery && (
                        <button
                          onClick={() => setChatSearchQuery("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* CLEAN CHAT STREAM (SCROLLABLE, NO LIQUID GLASS IN CHAT!) */}
                <div
                  ref={chatScrollContainerRef}
                  className="flex-1 min-h-0 overflow-y-auto space-y-3 w-full pr-1 pt-1 pb-28 sm:pb-32 custom-scrollbar overscroll-contain"
                >
                  {displayedAnnouncements.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 bg-white dark:bg-[#202328] rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto mb-3">
                        <svg
                          className="w-6 h-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 11l14-5v12L3 13v-2z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10"
                          />
                        </svg>
                      </div>
                      <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200">
                        {chatSearchQuery
                          ? `No announcements matching "${chatSearchQuery}"`
                          : "No announcements posted yet"}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                        {chatSearchQuery
                          ? "Try clearing your search query."
                          : `Use the broadcast bar below to post your first announcement to all ${activeEvent.participantsCount} participants!`}
                      </p>
                    </div>
                  ) : (
                    displayedAnnouncements.map((msg) => {
                      const isEditing = editingMessageId === msg.id;

                      return (
                        <div
                          key={msg.id}
                          className="group relative p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#202328] border border-slate-200/80 dark:border-white/10 shadow-sm hover:border-amber-400/40 transition-all"
                        >
                          {/* Top line: Profile, Admin Name, Badge, Time, Pinned, Actions */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <img
                                src={adminProfilePic}
                                alt="Admin"
                                className="w-6 h-6 rounded-full object-cover ring-1 ring-amber-400 shrink-0"
                              />
                              <span className="font-black text-xs text-slate-900 dark:text-white">
                                {msg.sender}
                              </span>
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-400 text-slate-950">
                                ADMIN
                              </span>
                              <span className="text-[11px] text-slate-400 font-medium">
                                • {msg.time}
                              </span>

                              {msg.pinned && (
                                <span className="text-[10px] font-bold text-amber-500 dark:text-amber-400 flex items-center gap-1">
                                  <PinIcon className="w-3 h-3 text-amber-500" />
                                  <span>Pinned</span>
                                </span>
                              )}
                            </div>

                            {/* Action Controls on Hover (Solid/Clean, No Blur) */}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white dark:bg-[#1a1d21] px-2 py-1 rounded-2xl border border-slate-200 dark:border-white/10 shadow-md">
                              {/* Copy */}
                              <button
                                onClick={() =>
                                  handleCopyAnnouncement(msg.id, msg.message)
                                }
                                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                                title="Copy Announcement Text"
                              >
                                {copiedMessageId === msg.id ? (
                                  <svg
                                    className="w-3.5 h-3.5 text-emerald-500"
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
                                ) : (
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                                    />
                                  </svg>
                                )}
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => handleStartEdit(msg)}
                                className="p-1 rounded text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                                title="Edit Announcement"
                              >
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                              </button>

                              {/* Pin */}
                              <button
                                onClick={() => handleTogglePin(msg.id)}
                                className={`p-1 rounded transition-colors cursor-pointer ${
                                  msg.pinned
                                    ? "text-amber-500"
                                    : "text-slate-400 hover:text-slate-700 dark:hover:text-white"
                                }`}
                                title={msg.pinned ? "Unpin" : "Pin to top"}
                              >
                                <PinIcon className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteAnnouncement(msg.id)}
                                className="p-1 rounded text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                title="Delete Announcement"
                              >
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Announcement Content (Editing vs Display) */}
                          {isEditing ? (
                            <div className="mt-2 space-y-2">
                              <textarea
                                rows={3}
                                value={editingMessageText}
                                onChange={(e) =>
                                  setEditingMessageText(e.target.value)
                                }
                                className="w-full p-2.5 rounded-xl border border-amber-400/80 bg-white dark:bg-[#1a1d21] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
                              />
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={handleCancelEdit}
                                  className="px-3 py-1 rounded-full bg-slate-200 dark:bg-white/10 text-xs font-bold cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleSaveEdit(msg.id)}
                                  className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow cursor-pointer"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap pl-1 sm:pl-8 font-normal">
                              {msg.message}
                            </p>
                          )}

                          {/* Reactions & Delivery Confirmation */}
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-1 sm:pl-8 text-xs">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {msg.reactions &&
                                Object.entries(msg.reactions).map(
                                  ([reactionKey, count]) => (
                                    <button
                                      key={reactionKey}
                                      onClick={() =>
                                        handleToggleReaction(
                                          msg.id,
                                          reactionKey,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                                      title="Add reaction"
                                    >
                                      {renderReactionIcon(reactionKey)}
                                      <span>{count}</span>
                                    </button>
                                  ),
                                )}

                              <button
                                onClick={() =>
                                  handleToggleReaction(msg.id, "like")
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                title="Quick Like"
                              >
                                + React
                              </button>
                            </div>

                            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                              <svg
                                className="w-3 h-3 text-emerald-500"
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
                              Broadcasted to {activeEvent.participantsCount}{" "}
                              participants
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* FLOATING BOTTOM TYPE BAR (CENTERED WITH CHAT COLUMN, SHIFTED SOME MORE CENTER-LEFT) */}
                <div className="absolute bottom-2 sm:bottom-4 left-0 right-0 z-30 pointer-events-none flex justify-center px-3 sm:px-4 -translate-x-2 sm:-translate-x-8 md:-translate-x-14">
                  {/* Single Sleek Rounded Type Bar (Expands Up and Down) */}
                  <form
                    onSubmit={handleSendAnnouncement}
                    className="pointer-events-auto w-full max-w-xl sm:max-w-2xl flex items-end gap-1.5 sm:gap-2 p-1.5 sm:p-2 pl-3.5 sm:pl-4 rounded-[26px] bg-white/95 dark:bg-[#202328]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.35)] relative transition-[border-radius] duration-150"
                  >
                    {/* Integrated Textarea - Auto-expands Up & Down based on content */}
                    <textarea
                      ref={chatTextareaRef}
                      rows={1}
                      value={announcementText}
                      onChange={handleAnnouncementChange}
                      onKeyDown={handleKeyDown}
                      disabled={activeEvent?.backendStatus !== "APPROVED"}
                      placeholder={
                        activeEvent?.backendStatus === "APPROVED"
                          ? "Send a message to registered students..."
                          : "Messaging unlocks after Principal approval."
                      }
                      className="flex-1 bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none resize-none px-1 py-1.5 min-h-[36px] max-h-[160px] leading-relaxed custom-scrollbar overflow-y-auto"
                      style={{ height: "36px" }}
                    />

                    {/* Action Buttons Layer - Anchored neatly on the bottom baseline */}
                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 self-end mb-0.5 sm:mb-1">
                      {/* Pin Announcement Toggle Icon */}
                      <button
                        type="button"
                        onClick={() => setIsPinned(!isPinned)}
                        className={`liquid-tap p-1.5 sm:p-2 rounded-full transition-colors cursor-pointer shrink-0 ${
                          isPinned
                            ? "text-amber-500 bg-amber-400/15"
                            : "text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
                        }`}
                        title={isPinned ? "Pinned to top" : "Pin to top"}
                      >
                        <PinIcon className="w-4 h-4" />
                      </button>

                      {/* Send / Broadcast Button */}
                      <button
                        type="submit"
                        disabled={!announcementText.trim() || activeEvent?.backendStatus !== "APPROVED"}
                        className={`liquid-tap h-8 sm:h-9 px-3 sm:px-4 rounded-full flex items-center justify-center gap-1.5 text-xs font-black transition-all shrink-0 cursor-pointer ${
                          announcementText.trim()
                            ? "bg-amber-400 hover:bg-amber-500 text-slate-950 shadow-md shadow-amber-400/30"
                            : "bg-slate-200 dark:bg-white/10 text-slate-400 cursor-not-allowed"
                        }`}
                        title="Broadcast Announcement"
                      >
                        <span className="hidden sm:inline">Broadcast</span>
                        <svg
                          className="w-3.5 h-3.5 shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 3: REGISTER FORM */}
            {activeTab === "register-form" && (
              <div
                className={`max-w-4xl w-full mx-auto space-y-6 ${slideDirection}`}
              >
                {renderEventDetailHeader("Registration Forms")}

                {/* CASE 1: FORM NOT CREATED YET (EMPTY STATE) */}
                {!activeEvent.registrationForm?.isCreated && !isEditingForm && (
                  <div className="glass-card rounded-3xl p-8 sm:p-12 shadow-xl border border-white/60 dark:border-white/10 text-center space-y-6">
                    <div className="w-20 h-20 rounded-3xl bg-amber-400/20 text-amber-500 border border-amber-400/40 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(245,158,11,0.25)]">
                      <svg
                        className="w-10 h-10"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                        />
                      </svg>
                    </div>

                    <div className="max-w-md mx-auto space-y-2">
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        No Registration Form Created Yet
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        There is currently no registration form configured for{" "}
                        <strong className="text-amber-500 font-bold">
                          {activeEvent.title}
                        </strong>
                        . Create custom fields, dropdown choices, and compulsory
                        questions to start accepting student applicants.
                      </p>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => handleOpenFormBuilder(activeEvent)}
                        className="liquid-tap px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-sm shadow-lg shadow-amber-400/30 flex items-center gap-2 mx-auto cursor-pointer transition-all hover:scale-105"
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
                            strokeWidth={2.8}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        <span>Create Registration Form</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* CASE 2: INTERACTIVE FORM BUILDER / EDITOR MODE */}
                {isEditingForm && (
                  <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-400/40 dark:border-amber-400/30 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase">
                            Form Builder
                          </span>
                          <h2 className="text-xl font-black text-slate-900 dark:text-white">
                            {activeEvent.title} — Build Form
                          </h2>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Configure questions, field types, dropdown choices,
                          and compulsory status
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Capacity Cap Input */}
                        <div className="flex items-center gap-2 bg-white/50 dark:bg-white/5 px-3 py-1.5 rounded-2xl border border-slate-200 dark:border-white/10">
                          <label className="text-[11px] font-bold text-slate-500">
                            Max Capacity:
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="1000"
                            value={formDraft.capacity}
                            onChange={(e) =>
                              setFormDraft({
                                ...formDraft,
                                capacity: e.target.value,
                              })
                            }
                            className="w-16 text-xs font-black text-slate-900 dark:text-white bg-transparent outline-none text-right"
                          />
                        </div>

                        {/* Status Toggle */}
                        <button
                          type="button"
                          onClick={() =>
                            setFormDraft({
                              ...formDraft,
                              status:
                                formDraft.status === "accepting"
                                  ? "closed"
                                  : "accepting",
                            })
                          }
                          className={`px-3 py-1.5 rounded-2xl text-xs font-bold border transition-colors cursor-pointer ${
                            formDraft.status === "accepting"
                              ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                              : "bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30"
                          }`}
                        >
                          {formDraft.status === "accepting"
                            ? "● Accepting"
                            : "○ Closed"}
                        </button>
                      </div>
                    </div>

                    {/* Questions List */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Form Fields & Questions ({formDraft.fields.length})
                        </h3>
                        <button
                          type="button"
                          onClick={handleAddField}
                          className="px-3 py-1.5 rounded-xl bg-amber-400/20 text-amber-600 dark:text-amber-400 hover:bg-amber-400 hover:text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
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
                              d="M12 4v16m8-8H4"
                            />
                          </svg>
                          <span>Add Field</span>
                        </button>
                      </div>

                      {formDraft.fields.map((field, idx) => (
                        <div
                          key={field.id}
                          className={`p-4 sm:p-5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3.5 transition-all shadow-sm relative ${
                            openDropdownFieldId === field.id ? "z-40" : "z-10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-500 font-black text-xs flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                Question #{idx + 1}
                              </span>
                            </div>

                            <div className="flex items-center gap-1">
                              {/* Reorder Buttons */}
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveField(idx, -1)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                title="Move Up"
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
                                    d="M5 15l7-7 7 7"
                                  />
                                </svg>
                              </button>
                              <button
                                type="button"
                                disabled={idx === formDraft.fields.length - 1}
                                onClick={() => handleMoveField(idx, 1)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                title="Move Down"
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
                                    d="M19 9l-7 7-7-7"
                                  />
                                </svg>
                              </button>

                              {/* Remove Field */}
                              <button
                                type="button"
                                onClick={() => handleRemoveField(field.id)}
                                className="p-1 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors ml-1 cursor-pointer"
                                title="Delete Question"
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
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                            {/* Field Name Input */}
                            <div className="md:col-span-6 space-y-1">
                              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                                Question Label / Field Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={field.name}
                                onChange={(e) =>
                                  handleUpdateField(field.id, {
                                    name: e.target.value,
                                  })
                                }
                                placeholder="e.g. Full Student Name, Roll No, T-Shirt Size..."
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black/20 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400"
                              />
                            </div>

                            {/* Field Type Select */}
                            <div className="md:col-span-3 space-y-1">
                              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                                Field Type
                              </label>
                              <LiquidSelect
                                value={field.type}
                                onChange={(val) =>
                                  handleUpdateField(field.id, { type: val })
                                }
                                options={FIELD_TYPE_OPTIONS}
                                placeholder="Select Field Type"
                                onOpenChange={(isOpen) =>
                                  setOpenDropdownFieldId(
                                    isOpen ? field.id : null,
                                  )
                                }
                              />
                            </div>

                            {/* Required / Optional Toggle */}
                            <div className="md:col-span-3 space-y-1">
                              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                                Requirement
                              </label>
                              <div className="flex rounded-xl bg-slate-200/80 dark:bg-black/20 p-1 gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateField(field.id, {
                                      required: true,
                                    })
                                  }
                                  className={`flex-1 py-1 text-[11px] font-black rounded-lg transition-colors cursor-pointer ${
                                    field.required
                                      ? "bg-amber-400 text-slate-950 shadow-sm"
                                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                  }`}
                                >
                                  Compulsory
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateField(field.id, {
                                      required: false,
                                    })
                                  }
                                  className={`flex-1 py-1 text-[11px] font-black rounded-lg transition-colors cursor-pointer ${
                                    !field.required
                                      ? "bg-slate-300 dark:bg-white/20 text-slate-900 dark:text-white shadow-sm"
                                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                                  }`}
                                >
                                  Optional
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Dropdown Options Manager (Only when type is Dropdown) */}
                          {field.type === "Dropdown" && (
                            <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 space-y-2.5">
                              <label className="block text-[11px] font-bold text-amber-600 dark:text-amber-400">
                                Dropdown Options (Students select from these
                                choices)
                              </label>

                              {/* Existing Options Chips */}
                              <div className="flex flex-wrap gap-1.5 items-center">
                                {(field.options || []).map((opt) => (
                                  <span
                                    key={opt}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400/15 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-400/30"
                                  >
                                    <span>{opt}</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveDropdownOption(
                                          field.id,
                                          opt,
                                        )
                                      }
                                      className="text-amber-600 hover:text-red-500 transition-colors cursor-pointer font-black"
                                    >
                                      ✕
                                    </button>
                                  </span>
                                ))}

                                {(field.options || []).length === 0 && (
                                  <span className="text-xs text-slate-400 italic">
                                    No options added yet.
                                  </span>
                                )}
                              </div>

                              {/* Add Option Input */}
                              <div className="flex gap-2 max-w-md">
                                <input
                                  type="text"
                                  placeholder="Type option name (e.g. CSE - S4, Team Lead)..."
                                  value={newOptionInputMap[field.id] || ""}
                                  onChange={(e) =>
                                    setNewOptionInputMap({
                                      ...newOptionInputMap,
                                      [field.id]: e.target.value,
                                    })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleAddDropdownOption(field.id);
                                    }
                                  }}
                                  className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-black/20 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAddDropdownOption(field.id)
                                  }
                                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black transition-colors cursor-pointer shadow-sm"
                                >
                                  + Add Option
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Image Upload Field Preview & Configuration Hint */}
                          {field.type === "Image Upload" && (
                            <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 flex items-center gap-2.5 text-xs text-amber-700 dark:text-amber-300 bg-amber-400/10 p-2.5 rounded-xl border border-amber-400/20 font-bold">
                              <svg
                                className="w-4 h-4 text-amber-500 shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.2}
                                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              <span>
                                Students will be provided with an image upload
                                button (accepts JPG, PNG, WebP) with instant
                                preview.
                              </span>
                            </div>
                          )}
                        </div>
                      ))}

                      {/* Add Question Button */}
                      <button
                        type="button"
                        onClick={handleAddField}
                        className="w-full py-3 rounded-2xl border-2 border-dashed border-amber-400/40 hover:border-amber-400 text-amber-600 dark:text-amber-400 hover:bg-amber-400/10 transition-colors font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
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
                            strokeWidth={2.8}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        <span>Add Question / Field</span>
                      </button>
                    </div>

                    {/* Builder Footer Buttons */}
                    <div className="flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() => setIsEditingForm(false)}
                        className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-300 transition-colors text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSaveForm(activeEvent.id)}
                        className="liquid-tap px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer flex items-center gap-2"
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
                        <span>Save Form Changes</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* CASE 3: SAVED FORM VIEW (MATCHING USER'S SCREENSHOT) */}
                {activeEvent.registrationForm?.isCreated && !isEditingForm && (
                  <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-black text-slate-900 dark:text-white">
                          {activeEvent.title} — Registration Form
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Customize registration questions, cap entries, and
                          manage student responses
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleFormAccepting(activeEvent.id)
                          }
                          className={`px-3 py-1 rounded-full text-xs font-black border transition-colors cursor-pointer ${
                            activeEvent.registrationForm.status === "accepting"
                              ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                              : "bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30"
                          }`}
                          title="Click to toggle submission status"
                        >
                          {activeEvent.registrationForm.status === "accepting"
                            ? "● Accepting Submissions"
                            : "○ Submissions Closed"}
                        </button>
                      </div>
                    </div>

                    {/* Form Metrics */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
                        <span className="text-lg sm:text-xl font-black text-amber-500">
                          {activeEvent.registrationForm.submissions?.length ||
                            activeEvent.participantsCount}
                        </span>
                        <p className="text-[10px] font-bold text-slate-500">
                          Total Applicants
                        </p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
                        <span className="text-lg sm:text-xl font-black text-emerald-500">
                          {activeEvent.registrationForm.capacity || 250} Max
                        </span>
                        <p className="text-[10px] font-bold text-slate-500">
                          Capacity Cap
                        </p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
                        <span className="text-lg sm:text-xl font-black text-blue-500">
                          {activeEvent.registrationForm.fields?.length || 0}{" "}
                          Fields
                        </span>
                        <p className="text-[10px] font-bold text-slate-500">
                          Active Questions
                        </p>
                      </div>
                    </div>

                    {/* Form Fields Config Display */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Registration Questions
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleOpenFormBuilder(activeEvent)}
                          className="text-xs font-bold text-amber-500 hover:text-amber-600 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                          <span>+ Add Custom Question</span>
                        </button>
                      </div>

                      {(activeEvent.registrationForm.fields || []).map(
                        (field, idx) => (
                          <div
                            key={field.id || idx}
                            className="p-3.5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-500 flex items-center justify-center text-xs font-black shrink-0">
                                  {idx + 1}
                                </div>
                                <div className="truncate">
                                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                                    {field.name}
                                  </span>
                                  <span className="text-[10px] text-slate-400 ml-2">
                                    ({field.type})
                                  </span>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                  field.required
                                    ? "bg-amber-400/20 text-amber-600 dark:text-amber-400"
                                    : "bg-slate-200 dark:bg-white/10 text-slate-500"
                                }`}
                              >
                                {field.required ? "Required" : "Optional"}
                              </span>
                            </div>

                            {/* Dropdown Options Preview */}
                            {field.type === "Dropdown" &&
                              field.options &&
                              field.options.length > 0 && (
                                <div className="pl-9 flex flex-wrap gap-1 items-center">
                                  <span className="text-[10px] text-slate-400 font-semibold">
                                    Options:
                                  </span>
                                  {field.options.map((opt) => (
                                    <span
                                      key={opt}
                                      className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-400/10 text-amber-700 dark:text-amber-300 font-medium"
                                    >
                                      {opt}
                                    </span>
                                  ))}
                                </div>
                              )}

                            {/* Image Upload Preview Note */}
                            {field.type === "Image Upload" && (
                              <div className="pl-9 flex items-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                                <span>
                                  Image File Upload (Photo / ID Card /
                                  Screenshot)
                                </span>
                              </div>
                            )}
                          </div>
                        ),
                      )}
                    </div>

                    {/* Submissions Action Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-white/10">
                      {/* Left: Export as Excel Button */}
                      <button
                        type="button"
                        onClick={() => handleExportExcel(activeEvent)}
                        className="liquid-tap w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all"
                        title="Download responses spreadsheet"
                      >
                        <svg
                          className="w-4 h-4 text-emerald-500 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.2}
                            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span>
                          Export CSV (
                          {activeEvent.registrationForm.submissions?.length ||
                            activeEvent.participantsCount}{" "}
                          Submissions)
                        </span>
                      </button>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        {/* Copy Link Button */}
                        <button
                          type="button"
                          onClick={() => handleCopyFormLink(activeEvent)}
                          className="liquid-tap px-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-amber-400/20 hover:text-amber-600 transition-colors flex items-center gap-1.5 cursor-pointer"
                          title="Copy registration link for students"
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
                              strokeWidth={2}
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                          </svg>
                          <span>Copy Link</span>
                        </button>

                        {/* Fill as Student / Preview Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenStudentModal(activeEvent)}
                          className="liquid-tap px-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-black/10 transition-colors flex items-center gap-1.5 cursor-pointer"
                          title="Test filling the form as a student"
                        >
                          <svg
                            className="w-4 h-4 text-amber-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                          <span>Fill as Student</span>
                        </button>

                        {/* Edit Form Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenFormBuilder(activeEvent)}
                          className="liquid-tap px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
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
                              strokeWidth={2.2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                          <span>Edit Form</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: POST CREATOR / MANAGEMENT */}
            {activeTab === "post" && (
              <div
                className={`max-w-5xl w-full mx-auto space-y-6 ${slideDirection}`}
              >
                {renderPostsManagementView()}
              </div>
            )}

            {/* TAB 5: EVENT REPORT */}
            {activeTab === "report" &&
              (() => {
                const activeReport = getEventReport(activeEvent);
                return (
                  <div
                    className={`max-w-5xl w-full mx-auto space-y-6 ${slideDirection}`}
                  >
                    {renderEventDetailHeader("Event Report")}
                    <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-black text-slate-900 dark:text-white">
                            {activeEvent.title} — Event Report
                          </h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Official post-event documentation and report
                            submitted to authorities
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() =>
                              handleDownloadReport(
                                activeReport,
                                activeEvent.title,
                              )
                            }
                            className="liquid-tap px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                              />
                            </svg>
                            <span>Export PDF Report</span>
                          </button>
                        </div>
                      </div>

                      {/* Official Authority Report Submission Card */}
                      <div className="p-5 rounded-2xl bg-amber-400/5 dark:bg-white/5 border border-amber-400/25 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0">
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                                Official Report to Authorities
                              </h3>
                              {activeReport.isUploaded ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                                  <svg
                                    className="w-3 h-3 text-emerald-500"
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
                                  <span>Uploaded to Authorities</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 px-2.5 py-0.5 rounded-full">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                  <span>Not Uploaded</span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {activeReport.isUploaded
                                ? `File: ${activeReport.fileName} (${activeReport.fileSize || "PDF"}) • Submitted: ${activeReport.uploadedAt || "Recently"}`
                                : "Official post-event documentation must be submitted in PDF format (.pdf) to the College Activity Council & IQAC."}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                          <input
                            type="file"
                            id={`detail-report-file-${activeEvent.id}`}
                            accept=".pdf,application/pdf"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleUploadReport(activeEvent.id, file);
                                e.target.value = "";
                              }
                            }}
                          />
                          {activeReport.isUploaded ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadReport(
                                    activeReport,
                                    activeEvent.title,
                                  )
                                }
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                              >
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                                <span>Download PDF</span>
                              </button>
                              <label
                                htmlFor={`detail-report-file-${activeEvent.id}`}
                                className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                              >
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                  />
                                </svg>
                                <span>Replace</span>
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteReport(
                                    activeEvent.id,
                                    activeEvent.title,
                                  )
                                }
                                className="p-1.5 rounded-xl hover:bg-red-500/15 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                title="Remove report"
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
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </>
                          ) : (
                            <label
                              htmlFor={`detail-report-file-${activeEvent.id}`}
                              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black transition-all cursor-pointer flex items-center gap-2 shadow-md active:scale-95"
                            >
                              <svg
                                className="w-4 h-4 text-slate-950"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.5}
                                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                />
                              </svg>
                              <span>Upload PDF Report</span>
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

            {/* TAB 7: EVENT HISTORY (CONDUCTED EVENT DETAILS ARCHIVE) */}
            {activeTab === "history" && (
              <div
                className={`max-w-5xl w-full mx-auto space-y-6 ${slideDirection}`}
              >
                {renderEventDetailHeader("Conducted Event Archive")}
                <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <svg
                            className="w-3 h-3 text-emerald-500"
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
                          Conducted & Archived
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {activeEvent.conductedDate || "Conducted"}
                        </span>
                        {activeEvent.venue && (
                          <span className="text-xs font-semibold text-amber-500">
                            • {activeEvent.venue}
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white pt-1">
                        {activeEvent.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl pt-0.5">
                        {activeEvent.summary ||
                          activeEvent.subtitle ||
                          "Event successfully conducted with comprehensive student turnout, hands-on participation, and project awards."}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start shrink-0">
                      <button
                        onClick={() =>
                          alert(
                            `Exporting complete archive dossier for ${activeEvent.title}...`,
                          )
                        }
                        className="liquid-tap px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer flex items-center gap-2"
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
                            strokeWidth={2}
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                        Export Archive
                      </button>
                    </div>
                  </div>

                  {/* Key Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-amber-500">
                        {activeEvent.attendeesCount ||
                          activeEvent.participantsCount}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">
                        Verified Attendees
                      </p>
                      <p className="text-[10px] text-emerald-500 font-semibold mt-0.5">
                        {Math.round(
                          ((activeEvent.attendeesCount ||
                            activeEvent.participantsCount) /
                            (activeEvent.participantsCount || 1)) *
                            100,
                        )}
                        % Turnout Rate
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-emerald-500">
                        {activeEvent.rating || 4.9} ★
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">
                        Student Rating
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                        Post-Event Survey
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-blue-500">
                        {activeEvent.certificatesIssued ||
                          activeEvent.attendeesCount ||
                          activeEvent.participantsCount}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">
                        Certificates Issued
                      </p>
                      <p className="text-[10px] text-blue-500 font-semibold mt-0.5">
                        Verified on Hive
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-purple-500">
                        {activeEvent.announcements?.length || 0}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">
                        Broadcast Messages
                      </p>
                      <p className="text-[10px] text-purple-500 font-semibold mt-0.5">
                        Chat History Stored
                      </p>
                    </div>
                  </div>

                  {/* Highlights & Key Outcomes */}
                  {activeEvent.highlights &&
                    activeEvent.highlights.length > 0 && (
                      <div className="border-t border-slate-200 dark:border-white/10 pt-4">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                          Conducted Highlights & Outcomes
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {activeEvent.highlights.map((highlight, idx) => (
                            <div
                              key={idx}
                              className="p-3 rounded-xl bg-white/30 dark:bg-white/5 border border-slate-200/40 dark:border-white/5 flex items-start gap-2.5"
                            >
                              <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                                <svg
                                  className="w-3 h-3"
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
                              </div>
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                                {highlight}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Winners & Recognitions */}
                  {activeEvent.winners && activeEvent.winners.length > 0 && (
                    <div className="border-t border-slate-200 dark:border-white/10 pt-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                        Winners & Podium Recognitions
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {activeEvent.winners.map((winner, idx) => {
                          const medalGradient =
                            idx === 0
                              ? "from-amber-400 to-yellow-500 text-slate-950 border-amber-300"
                              : idx === 1
                                ? "from-slate-300 to-slate-400 text-slate-950 border-slate-200"
                                : "from-amber-600 to-orange-700 text-white border-amber-500";
                          return (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 flex flex-col justify-between gap-3 relative overflow-hidden group hover:border-amber-400/40 transition-colors"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span
                                  className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-gradient-to-r ${medalGradient} shadow-sm border`}
                                >
                                  {winner.rank}
                                </span>
                                {winner.prize && (
                                  <span className="text-xs font-extrabold text-amber-500">
                                    {winner.prize}
                                  </span>
                                )}
                              </div>
                              <div>
                                <h5 className="font-black text-sm text-slate-900 dark:text-white">
                                  {winner.team}
                                </h5>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                                  {winner.project}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Broadcast History Log */}
                  {activeEvent.announcements &&
                    activeEvent.announcements.length > 0 && (
                      <div className="border-t border-slate-200 dark:border-white/10 pt-4">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                          Archived Broadcast Stream (
                          {activeEvent.announcements.length} Messages)
                        </h4>
                        <div className="space-y-2 max-h-52 overflow-y-auto custom-scrollbar pr-1">
                          {activeEvent.announcements.map((msg) => (
                            <div
                              key={msg.id}
                              className="p-3 rounded-2xl bg-white/30 dark:bg-black/20 border border-slate-200/40 dark:border-white/5 space-y-1"
                            >
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-amber-500">
                                  {msg.sender}
                                </span>
                                <span className="text-slate-400">
                                  {msg.time}
                                </span>
                              </div>
                              <p className="text-xs text-slate-800 dark:text-slate-200">
                                {msg.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Action Bar */}
                  <div className="border-t border-slate-200 dark:border-white/10 pt-4 flex flex-wrap gap-2.5">
                    <button
                      onClick={() =>
                        alert(
                          `Downloading attendee registry sheet for ${activeEvent.title}...`,
                        )
                      }
                      className="liquid-tap px-3.5 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-500 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-emerald-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      Attendee Sheet (CSV)
                    </button>

                    <button
                      onClick={() =>
                        alert(
                          `Opening certificate verification records for ${activeEvent.title}...`,
                        )
                      }
                      className="liquid-tap px-3.5 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-500 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-blue-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                        />
                      </svg>
                      Verify Certificates
                    </button>

                    <button
                      onClick={() =>
                        alert(
                          `Opening stream recording archives for ${activeEvent.title}...`,
                        )
                      }
                      className="liquid-tap px-3.5 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-500 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-purple-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                      Recordings & Slides
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <MorphModal
        isOpen={Boolean(broadcastEvent)}
        onClose={() => {
          setBroadcastEvent(null);
          setBroadcastError("");
        }}
        triggerRect={null}
        maxWidth="max-w-lg"
        className="glass-card rounded-3xl p-5 sm:p-6 border border-white/60 dark:border-white/20 space-y-4"
      >
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">Broadcast to Students</h3>
          <p className="text-xs text-slate-500 mt-1">Publish {broadcastEvent?.title} with its poster, event description, and registration form.</p>
        </div>
        {broadcastError && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            {broadcastError}
          </div>
        )}
        <input
          value={broadcastForm.poster}
          onChange={(e) => {
            setBroadcastError("");
            setBroadcastForm((form) => ({ ...form, poster: e.target.value }));
          }}
          placeholder="Poster image URL (optional, e.g. https://...)"
          className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
        />
        <textarea
          rows={4}
          value={broadcastForm.description}
          onChange={(e) => {
            setBroadcastError("");
            setBroadcastForm((form) => ({ ...form, description: e.target.value }));
          }}
          placeholder="Student-facing event description"
          className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs resize-none"
        />
        <input
          type="url"
          required
          value={broadcastForm.registrationLink}
          onChange={(e) => {
            setBroadcastError("");
            setBroadcastForm((form) => ({ ...form, registrationLink: e.target.value }));
          }}
          placeholder="Google Form or registration link * (e.g. https://forms.gle/...)"
          className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setBroadcastEvent(null);
              setBroadcastError("");
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              const rawRegistrationLink = broadcastForm.registrationLink.trim();
              if (!rawRegistrationLink) {
                setBroadcastError("Add the student registration form link before broadcasting.");
                return;
              }
              try {
                const rawPoster = broadcastForm.poster.trim();
                const bannerImage = !rawPoster
                  ? ""
                  : rawPoster.includes("://")
                    ? rawPoster
                    : `https://${rawPoster}`;
                const registrationLink = rawRegistrationLink.includes("://")
                  ? rawRegistrationLink
                  : `https://${rawRegistrationLink}`;
                const result = await eventsApi.broadcastProposal(broadcastEvent.id, {
                  banner_image: bannerImage,
                  about: broadcastForm.description.trim(),
                  registration_link: registrationLink,
                });
                setEvents((items) => items.map((item) => item.id === broadcastEvent.id ? {
                  ...item,
                  isPublished: result.event.is_published,
                  messagesOpen: result.event.status === "APPROVED" && result.event.is_published,
                } : item));
                setBroadcastEvent(null);
                setBroadcastError("");
                setReservationNotice("Event broadcast to all students.");
              } catch (error) {
                setBroadcastError(error.message || "Could not broadcast the event.");
                setReservationNotice(error.message || "Could not broadcast the event.");
              }
            }}
            className="px-5 py-2 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-500 text-slate-950"
          >Broadcast</button>
        </div>
      </MorphModal>

      {/* CREATE BROADCAST CHANNEL / EVENT MODAL */}
      <MorphModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        triggerRect={createModalTriggerRect}
        maxWidth="max-w-xl"
        className="glass-card rounded-3xl p-5 sm:p-6 border border-white/60 dark:border-white/20 max-h-[92vh] overflow-y-auto custom-scrollbar"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>{editingRejectedEventId ? "Edit & Resend Event Request" : "Create Event Broadcast Channel"}</span>
          </h3>
          <button
            type="button"
            onClick={() => setShowCreateModal(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleCreateNewEvent} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Event Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. AI Prompt Engineering Conclave"
              value={newEventForm.title}
              onChange={(e) =>
                setNewEventForm({ ...newEventForm, title: e.target.value })
              }
              className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Channel Icon
            </label>
            <LiquidSelect
              value={newEventForm.iconType}
              onChange={(val) => {
                const iconCategoryMap = {
                  lightning: "Hackathon",
                  robot: "Workshop",
                  globe: "Conference",
                  terminal: "Bootcamp",
                  palette: "Design",
                };
                setNewEventForm({
                  ...newEventForm,
                  iconType: val,
                  category: iconCategoryMap[val] || "Hackathon",
                });
              }}
              options={[
                {
                  value: "lightning",
                  label: "Lightning (Hackathon)",
                  icon: renderEventIcon("lightning", "w-4 h-4 text-amber-500"),
                },
                {
                  value: "robot",
                  label: "Robot (Robotics / HW)",
                  icon: renderEventIcon("robot", "w-4 h-4 text-cyan-500"),
                },
                {
                  value: "globe",
                  label: "Globe (Web3 / AI)",
                  icon: renderEventIcon("globe", "w-4 h-4 text-purple-500"),
                },
                {
                  value: "terminal",
                  label: "Terminal (Bootcamp / OS)",
                  icon: renderEventIcon("terminal", "w-4 h-4 text-emerald-500"),
                },
                {
                  value: "palette",
                  label: "Palette (Design / UI)",
                  icon: renderEventIcon("palette", "w-4 h-4 text-rose-500"),
                },
              ]}
            />
          </div>

          {/* Event Date & Time Slot Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="relative z-30">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Event Date *
              </label>
              <LiquidDatePicker
                value={newEventForm.date}
                onChange={(newDate) =>
                  setNewEventForm({ ...newEventForm, date: newDate })
                }
              />
            </div>

            <div className="relative z-30">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Time Slot *
              </label>
              <LiquidSelect
                value={newEventForm.timeSlot}
                onChange={(newSlot) =>
                  setNewEventForm({ ...newEventForm, timeSlot: newSlot })
                }
                options={[
                  {
                    value: "09:00 - 12:00",
                    label: "09:00 - 12:00 (Morning Slot)",
                  },
                  {
                    value: "10:00 - 13:00",
                    label: "10:00 - 13:00 (Mid-Day Slot)",
                  },
                  {
                    value: "14:00 - 17:00",
                    label: "14:00 - 17:00 (Afternoon Slot)",
                  },
                  {
                    value: "17:00 - 20:00",
                    label: "17:00 - 20:00 (Evening Slot)",
                  },
                  {
                    value: "09:00 - 18:00",
                    label: "09:00 - 18:00 (Full Day Event)",
                  },
                ]}
              />
            </div>
          </div>

          {/* Reserved Venue Selection */}
          <div className="relative z-20 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Assigned Venue{" "}
                <span className="text-amber-500">* (Availability Checked)</span>
              </label>
              <button
                type="button"
                onClick={handleRedirectToReserveVenue}
                className="text-[11px] font-bold text-amber-500 hover:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>+ Reserve in View Venue</span>
                <svg
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </button>
            </div>

            {eventVenueChoices.length === 0 ? (
              <div className="p-3.5 rounded-2xl bg-amber-400/10 border border-amber-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-amber-800 dark:text-amber-300">
                  <p className="font-bold flex items-center gap-1.5">
                    <svg
                      className="w-4 h-4 text-amber-500 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    <span>No Venue Selected</span>
                  </p>
                  <p className="text-[11px] opacity-85 mt-0.5">
                    Check availability in View Venue before assigning a venue
                    to this event request.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRedirectToReserveVenue}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black shrink-0 transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Select Venue</span>
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </button>
              </div>
            ) : (
              <div>
                <LiquidSelect
                  value={
                    eventVenueChoices.some(
                      (b) =>
                        b.venueName === newEventForm.venue &&
                        b.date === newEventForm.date &&
                        b.timeSlot === newEventForm.timeSlot,
                    )
                      ? `${newEventForm.venue}|||${newEventForm.date}|||${newEventForm.timeSlot}`
                      : eventVenueChoices.some(
                            (b) => b.venueName === newEventForm.venue,
                          )
                        ? `${newEventForm.venue}|||${eventVenueChoices.find((b) => b.venueName === newEventForm.venue).date}|||${eventVenueChoices.find((b) => b.venueName === newEventForm.venue).timeSlot}`
                        : `${eventVenueChoices[0].venueName}|||${eventVenueChoices[0].date}|||${eventVenueChoices[0].timeSlot}`
                  }
                  onChange={(compositeVal) => {
                    const [vName, vDate, vSlot] = compositeVal.split("|||");
                    setNewEventForm((prev) => ({
                      ...prev,
                      venue: vName,
                      date: vDate || prev.date,
                      timeSlot: vSlot || prev.timeSlot,
                    }));
                  }}
                  options={eventVenueChoices.map((b) => ({
                    value: `${b.venueName}|||${b.date}|||${b.timeSlot}`,
                    label: b.venueName,
                    subLabel: `${b.date} • ${b.timeSlot} (${b.building})`,
                    icon: (
                      <svg
                        className="w-4 h-4 text-amber-500 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    ),
                  }))}
                  placeholder="Select a reserved venue..."
                />

                <div className="mt-1.5 flex items-center justify-between text-[11px] px-1">
                  {eventVenueChoices.some(
                    (b) =>
                      b.venueName === newEventForm.venue &&
                      b.date === newEventForm.date &&
                      b.timeSlot === newEventForm.timeSlot,
                  ) ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <svg
                        className="w-3.5 h-3.5 shrink-0"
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
                      <span>
                        Available venue selected: {newEventForm.venue}
                      </span>
                    </span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                      <svg
                        className="w-3.5 h-3.5 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                      <span>Selected date/slot differs from availability check</span>
                    </span>
                  )}
                  <span className="text-slate-400 font-medium">
                    Availability checked
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Tagline / Subtitle
            </label>
            <input
              type="text"
              placeholder="e.g. Generative AI & Multi-Agent Hackathon"
              value={newEventForm.subtitle}
              onChange={(e) =>
                setNewEventForm({ ...newEventForm, subtitle: e.target.value })
              }
              className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              About
            </label>
            <textarea
              rows={3}
              placeholder="Event overview, agenda, objectives, or participation rules..."
              value={
                newEventForm.about !== undefined && newEventForm.about !== ""
                  ? newEventForm.about
                  : newEventForm.initialAnnouncement
              }
              onChange={(e) =>
                setNewEventForm({
                  ...newEventForm,
                  about: e.target.value,
                  initialAnnouncement: e.target.value,
                })
              }
              className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={eventVenueChoices.length === 0}
              className={`px-5 py-2 rounded-xl text-xs font-black shadow-md cursor-pointer transition-all ${
                eventVenueChoices.length === 0
                  ? "bg-slate-300 dark:bg-white/10 text-slate-500 cursor-not-allowed"
                  : "bg-amber-400 hover:bg-amber-500 text-slate-950"
              }`}
            >
              {editingRejectedEventId ? "Save changes & resend" : "Create Channel"}
            </button>
          </div>
        </form>
      </MorphModal>

      {/* VIEW VENUE & RESERVATION MODAL (FLUID MORPH FROM VIEW VENUE BUTTON) */}
      <MorphModal
        isOpen={showVenueModal}
        onClose={() => {
          setShowVenueModal(false);
          setReservingVenueId(null);
        }}
        triggerRect={venueModalTriggerRect}
        maxWidth="max-w-4xl"
        className="glass-card rounded-3xl p-4 sm:p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl h-[88vh] max-h-[88vh] flex flex-col min-h-0 overflow-hidden overscroll-contain"
      >
        {/* MODAL HEADER */}
        <div
          onWheel={(e) => {
            const targetRef =
              venueActiveTab === "explore"
                ? venueListScrollRef
                : myBookingsScrollRef;
            if (targetRef?.current) {
              targetRef.current.scrollTop += e.deltaY;
            }
          }}
          className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-white/10 shrink-0"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0 shadow-inner">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                  Campus Venues & Availability
                </h3>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                  {venuesList.length} Venues
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Check real-time slot availability and reserve campus venues for
                your club events
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => setVenueActiveTab("explore")}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  venueActiveTab === "explore"
                    ? "bg-amber-400 text-slate-950 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Explorer
              </button>
              <button
                type="button"
                onClick={() => setVenueActiveTab("my-bookings")}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                  venueActiveTab === "my-bookings"
                    ? "bg-amber-400 text-slate-950 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>My Bookings</span>
                {myClubReservationsCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-slate-950 text-amber-400 text-[10px] flex items-center justify-center font-black">
                    {myClubReservationsCount}
                  </span>
                )}
              </button>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                setShowVenueModal(false);
                setReservingVenueId(null);
              }}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* NOTIFICATION TOAST BANNER */}
        {reservationNotice && (
          <div className="mt-3 p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-2 animate-ios-menu shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <svg
                className="w-4 h-4 text-emerald-500 shrink-0"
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
              <span className="truncate">{reservationNotice}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowVenueModal(false);
                  setShowCreateModal(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-black transition-colors cursor-pointer shadow-sm flex items-center gap-1"
              >
                <span>Return to Create Event</span>
                <svg
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setReservationNotice(null)}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {venueActiveTab === "explore" ? (
          <>
            {/* INTERACTIVE DATE & TIME FILTER BAR */}
            <div
              onWheel={(e) => {
                const isInsideDropdown = e.target.closest(".overflow-y-auto");
                if (!isInsideDropdown && venueListScrollRef.current) {
                  venueListScrollRef.current.scrollTop += e.deltaY;
                }
              }}
              className="mt-3.5 p-3.5 sm:p-4 rounded-2xl bg-slate-100/70 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3 shrink-0"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                {/* DATE SELECTOR (CUSTOM LIQUID GLASS DATE PICKER) */}
                <div className="md:col-span-4 space-y-1 relative z-30">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Event Date
                  </label>
                  <LiquidDatePicker
                    value={venueDate}
                    onChange={(newDate) => setVenueDate(newDate)}
                  />
                </div>

                {/* TIME SLOT SELECTOR (CUSTOM LIQUID GLASS SELECT) */}
                <div className="md:col-span-5 space-y-1 relative z-30">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Time Slot
                  </label>
                  <LiquidSelect
                    value={venueTimeSlot}
                    onChange={(newSlot) => setVenueTimeSlot(newSlot)}
                    options={[
                      {
                        value: "09:00 - 12:00",
                        label: "09:00 - 12:00 (Morning Slot)",
                      },
                      {
                        value: "10:00 - 13:00",
                        label: "10:00 - 13:00 (Mid-Day Slot)",
                      },
                      {
                        value: "14:00 - 17:00",
                        label: "14:00 - 17:00 (Afternoon Slot)",
                      },
                      {
                        value: "17:00 - 20:00",
                        label: "17:00 - 20:00 (Evening Slot)",
                      },
                      {
                        value: "09:00 - 18:00",
                        label: "09:00 - 18:00 (Full Day Event)",
                      },
                    ]}
                  />
                </div>

                {/* SEARCH INPUT */}
                <div className="md:col-span-3 space-y-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Search Venues
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={venueSearchQuery}
                      onChange={(e) => setVenueSearchQuery(e.target.value)}
                      placeholder="Name, facility..."
                      className="w-full p-2 pl-8 rounded-xl bg-white dark:bg-[#202328] border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                    <svg
                      className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* QUICK DATE SHORTCUTS & CATEGORY TABS */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60 dark:border-white/5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                    Quick Date:
                  </span>
                  {[
                    { label: "Today", date: "2026-09-08" },
                    { label: "Tomorrow", date: "2026-09-09" },
                    { label: "Sept 10", date: "2026-09-10" },
                    { label: "Sept 11", date: "2026-09-11" },
                    { label: "Sept 12", date: "2026-09-12" },
                  ].map((chip) => (
                    <button
                      key={chip.date}
                      type="button"
                      onClick={() => setVenueDate(chip.date)}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        venueDate === chip.date
                          ? "bg-amber-400 text-slate-950 shadow-sm"
                          : "bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-amber-400/20"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  {[
                    "All",
                    "Auditorium",
                    "Seminar Hall",
                    "Computer Lab",
                    "Outdoor",
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setVenueCategoryFilter(cat)}
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        venueCategoryFilter === cat
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm"
                          : "bg-white/70 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* RESULTS HEADER */}
            <div
              onWheel={(e) => {
                if (venueListScrollRef.current) {
                  venueListScrollRef.current.scrollTop += e.deltaY;
                }
              }}
              className="mt-3 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 px-1 shrink-0"
            >
              <span>
                Showing {filteredVenues.length} Venues for{" "}
                <span className="text-amber-500 font-black">{venueDate}</span> (
                {venueTimeSlot})
              </span>
              <span className="text-emerald-500 flex items-center gap-1 font-black">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {availableVenuesCount} Available
              </span>
            </div>

            {/* VENUES CARDS GRID */}
            <div
              ref={venueListScrollRef}
              className="mt-2.5 flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar pr-1.5 space-y-3"
            >
              {filteredVenues.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400">
                    No venues match your search criteria.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVenueCategoryFilter("All");
                      setVenueSearchQuery("");
                    }}
                    className="mt-2 text-xs font-bold text-amber-500 hover:underline cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pb-2">
                  {filteredVenues.map((venue) => {
                    const bookingConflict = venue.bookings.find(
                      (b) =>
                        b.date === venueDate &&
                        checkTimeOverlap(b.timeSlot, venueTimeSlot),
                    );
                    const isAvailable = !bookingConflict;
                    const isReservedByMe =
                      bookingConflict &&
                      bookingConflict.isSelection;
                    const isAdvisorTagged =
                      bookingConflict?.isBackendTag &&
                      bookingConflict.tagStatus === "TAGGED";
                    const isLocked =
                      bookingConflict?.isBackendTag &&
                      bookingConflict.tagStatus === "CONFIRMED";
                    const isReserving = reservingVenueId === venue.id;

                    return (
                      <div
                        key={venue.id}
                        className={`p-4 rounded-2xl transition-all border flex flex-col justify-between gap-3 ${
                          isReservedByMe
                            ? "bg-amber-400/10 dark:bg-amber-400/10 border-amber-400/50 shadow-md"
                            : isAvailable
                              ? "bg-white dark:bg-[#202328] border-slate-200/90 dark:border-white/10 hover:border-amber-400/60 shadow-sm"
                              : "bg-slate-50 dark:bg-black/30 border-slate-200/50 dark:border-white/5 opacity-80"
                        }`}
                      >
                        {/* VENUE DETAILS */}
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                                  {venue.category}
                                </span>
                                <span className="text-xs font-black text-slate-500 dark:text-slate-400">
                                  👥 {venue.capacity} Capacity
                                </span>
                              </div>
                              <h4 className="text-sm font-black text-slate-900 dark:text-white mt-1">
                                {venue.name}
                              </h4>
                            </div>

                            {/* AVAILABILITY PILL */}
                            {isReservedByMe ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 shrink-0 shadow-sm">
                                ★ Reserved by You
                              </span>
                            ) : isAvailable ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Available
                              </span>
                            ) : (
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold shrink-0 border ${
                                isLocked
                                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                                  : "bg-amber-400/15 text-amber-700 dark:text-amber-300 border-amber-400/30"
                              }`}>
                                {isLocked ? "Locked" : isAdvisorTagged ? "Tagged · Locked" : "Occupied"}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <svg
                              className="w-3.5 h-3.5 text-slate-400 shrink-0"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                            </svg>
                            <span>
                              {venue.building} • {venue.floor}
                            </span>
                          </p>

                          {/* FACILITIES TAGS */}
                          <div className="flex flex-wrap gap-1 mt-2.5">
                            {venue.facilities.map((fac, fIdx) => (
                              <span
                                key={fIdx}
                                className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300"
                              >
                                {fac}
                              </span>
                            ))}
                          </div>

                          {/* OCCUPIED DETAILS IF BOOKED */}
                          {bookingConflict && !isReservedByMe && (
                            <div className="mt-2.5 p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-700 dark:text-rose-300">
                              <span className="font-bold">{isLocked ? "Locked: " : isAdvisorTagged ? "Tagged & locked: " : "Booked: "}</span>
                              {bookingConflict.bookedBy} — "
                              {bookingConflict.eventTitle}" (
                              {bookingConflict.timeSlot})
                            </div>
                          )}
                        </div>

                        {/* INLINE RESERVATION DRAWER FORM */}
                        {isReserving ? (
                          <div className="p-3 rounded-xl bg-amber-400/15 border border-amber-400/30 space-y-2.5 animate-ios-menu">
                            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                              <span>Reserve {venue.name}</span>
                              <span className="text-[11px] text-amber-500 font-bold">
                                {venueDate} ({venueTimeSlot})
                              </span>
                            </div>
                            <div>
                              <label className="block text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                                Event Title / Purpose *
                              </label>
                              <input
                                type="text"
                                value={reservationPurpose}
                                onChange={(e) =>
                                  setReservationPurpose(e.target.value)
                                }
                                placeholder="e.g. HackHive 2026 Opening & Orientation"
                                className="w-full p-2 rounded-lg bg-white dark:bg-[#1a1d21] border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setReservingVenueId(null)}
                                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReserveVenue(venue.id)}
                                className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5"
                              >
                                <svg
                                  className="w-3.5 h-3.5"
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
                                <span>Confirm Reservation</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* ACTION BUTTONS */
                          <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                            {isReservedByMe ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCancelReservation(
                                    venue.id,
                                    bookingConflict.id,
                                  )
                                }
                                className="liquid-tap w-full py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                                <span>Cancel Reservation</span>
                              </button>
                            ) : isAvailable ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setReservingVenueId(venue.id);
                                  setReservationPurpose("IEEE Club Activity");
                                }}
                                className="liquid-tap w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md shadow-amber-400/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2.5}
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                                <span>Reserve This Venue</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="w-full py-2 px-3 rounded-xl bg-slate-200/80 dark:bg-white/5 text-slate-400 dark:text-slate-500 font-bold text-xs cursor-not-allowed text-center"
                              >
                                Slot Occupied ({bookingConflict.bookedBy})
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          /* MY CLUB RESERVATIONS TAB VIEW */
          <div
            ref={myBookingsScrollRef}
            className="mt-4 flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar pr-1.5 space-y-3 min-h-[260px]"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
              <span>
                Active Club Venue Bookings ({allBookingsForClub.length})
              </span>
              <button
                type="button"
                onClick={() => setVenueActiveTab("explore")}
                className="text-amber-500 hover:underline cursor-pointer"
              >
                + Book New Venue
              </button>
            </div>

            {allBookingsForClub.length === 0 ? (
              <div className="text-center py-16 p-6 rounded-2xl bg-white/40 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10">
                <svg
                  className="w-10 h-10 text-amber-500/60 mx-auto mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <h4 className="font-bold text-sm text-slate-800 dark:text-white">
                  No active reservations yet
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Check date and time availability in the explorer tab to
                  reserve campus auditoriums, labs, or seminar halls.
                </p>
                <button
                  type="button"
                  onClick={() => setVenueActiveTab("explore")}
                  className="mt-4 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer"
                >
                  Explore Available Venues
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {allBookingsForClub.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#202328] border border-slate-200 dark:border-white/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                          {booking.category}
                        </span>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">
                          {booking.venueName}
                        </h4>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 font-bold mt-1">
                        Purpose:{" "}
                        <span className="text-amber-500">
                          {booking.eventTitle}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>📅 {booking.date}</span>
                        <span>•</span>
                        <span>⏰ {booking.timeSlot}</span>
                        <span>•</span>
                        <span>📍 {booking.building}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          alert(
                            `Downloading Venue Pass Slip for ${booking.venueName} (${booking.date})...`,
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-amber-400/20 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <svg
                          className="w-3.5 h-3.5 text-amber-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span>Pass Slip</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCancelReservation(booking.venueId, booking.id)
                        }
                        className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </MorphModal>

      {/* NOTIFICATIONS MODAL (FLUID MORPH FROM NOTIFICATION BELL) */}
      <MorphModal
        isOpen={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        triggerRect={notificationTriggerRect}
        maxWidth="max-w-md"
        className="glass-card rounded-3xl p-5 border border-white/60 dark:border-white/20 bg-white/90 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                Notifications
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {unreadNotifsCount > 0
                  ? `${unreadNotifsCount} unread notification${unreadNotifsCount > 1 ? "s" : ""}`
                  : "All caught up!"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadNotifsCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsAsRead}
                className="text-[11px] font-bold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 px-2 py-1 rounded-lg hover:bg-amber-400/10 transition-colors cursor-pointer"
              >
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowNotificationsModal(false)}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-2 max-h-[60vh] overflow-y-auto overscroll-contain custom-scrollbar pr-1">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <svg
                className="w-10 h-10 mx-auto mb-2 opacity-40"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
              <p className="text-xs font-semibold">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => toggleNotificationRead(notif.id)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 relative ${
                  notif.unread
                    ? "bg-amber-500/5 dark:bg-amber-400/5 border-amber-400/30 hover:border-amber-400/50"
                    : "bg-white/50 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10"
                }`}
              >
                {renderNotificationIcon(notif.type)}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                      {notif.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {notif.message}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                      {notif.category}
                    </span>
                    {notif.unread && (
                      <span className="text-[9px] font-bold text-amber-500 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                        Unread
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </MorphModal>

      {/* CHANGE PASSWORD MODAL (FLUID MORPH FROM BUTTON) */}
      <MorphModal
        isOpen={showChangePassword}
        onClose={() => {
          setShowChangePassword(false);
          setPasswordStatus({ type: "", message: "" });
        }}
        triggerRect={passwordTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white leading-tight">
                Change Password
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Update your Club Admin password
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowChangePassword(false);
              setPasswordStatus({ type: "", message: "" });
            }}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {passwordStatus.message && (
          <div
            className={`p-2.5 rounded-xl text-xs font-bold ${
              passwordStatus.type === "success"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                : "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30"
            }`}
          >
            {passwordStatus.message}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-3.5 mt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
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
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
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
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  confirmPassword: e.target.value,
                })
              }
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
            />
          </div>

          <div className="flex justify-between items-center pt-1">
            <span className="text-[11px] text-slate-400">
              Must be at least 6 characters
            </span>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert(
                  "Please contact Campus Administrator to reset your club admin password.",
                );
              }}
              className="text-xs font-semibold text-amber-500 hover:underline"
            >
              Forgot?
            </a>
          </div>

          <button
            type="submit"
            className="liquid-tap w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-3 rounded-xl transition-all mt-2 cursor-pointer shadow-md"
          >
            Update Password
          </button>
        </form>
      </MorphModal>

      {/* CREATE / EDIT FEED POST MODAL (FLUID MORPH FROM BUTTON) */}
      <MorphModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        triggerRect={postModalTriggerRect}
        maxWidth="max-w-xl"
        className="glass-card rounded-3xl p-6 sm:p-7 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3.5 mb-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 font-black flex items-center justify-center shadow-md shrink-0">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-base text-slate-900 dark:text-white truncate leading-tight">
                {editingPostId ? "Edit Published Post" : "Create New Feed Post"}
              </h3>
              <p className="text-xs text-amber-500 font-bold truncate">
                Campus Student Feed Composer
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPostModal(false)}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSavePost} className="space-y-4">
          {/* Post Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Post Headline / Title *
            </label>
            <input
              type="text"
              required
              value={postFormDraft.title}
              onChange={(e) =>
                setPostFormDraft({ ...postFormDraft, title: e.target.value })
              }
              placeholder="e.g. HackHive 2026 — 24hr Campus Hackathon Open!"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-black/20 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {/* Caption / Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Caption / Description *
            </label>
            <textarea
              rows={4}
              required
              value={postFormDraft.caption}
              onChange={(e) =>
                setPostFormDraft({ ...postFormDraft, caption: e.target.value })
              }
              placeholder="Write promotional copy, eligibility criteria, prize details, or general club update..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-black/20 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400 resize-none leading-relaxed"
            />
          </div>

          {/* Image Upload Option */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Promotional Poster / Image Banner
            </label>

            {/* Upload or Drop Area */}
            <div className="relative border-2 border-dashed border-amber-400/50 hover:border-amber-400 rounded-2xl p-4 text-center bg-white/30 dark:bg-white/5 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
              <div className="flex flex-col items-center justify-center space-y-1">
                <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center">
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
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Click to upload image or drag & drop
                </p>
                <p className="text-[10px] text-slate-400">
                  PNG, JPG, JPEG, WEBP or GIF
                </p>
              </div>
            </div>

            {/* Image Preview */}
            {postFormDraft.image && (
              <div className="relative rounded-2xl overflow-hidden aspect-video max-h-48 border border-amber-400/40 bg-black/40 shadow-sm mt-2">
                <img
                  src={postFormDraft.image}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPostFormDraft({ ...postFormDraft, image: "" })
                  }
                  className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/75 text-white text-[10px] font-bold hover:bg-red-500 transition-colors cursor-pointer"
                >
                  ✕ Remove
                </button>
              </div>
            )}
          </div>

          {/* Option to Add Register Form */}
          <div className="space-y-1.5 pt-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Attach Registration Form
            </label>
            <LiquidSelect
              value={postFormDraft.attachedEventId}
              onChange={(val) => {
                const matchedEvent = events.find((e) => e.id === val);
                setPostFormDraft({
                  ...postFormDraft,
                  attachedEventId: val,
                  eventDate: matchedEvent
                    ? `${matchedEvent.date || "Upcoming"} • ${matchedEvent.venue || "Campus"}`
                    : "",
                });
              }}
              options={[
                ...events
                  .filter((e) => e.backendStatus !== "REJECTED" && e.status !== "Rejected")
                  .map((e) => ({
                    value: e.id,
                    label: `${e.title}`,
                    subLabel:
                      e.backendStatus === "APPROVED"
                        ? `${e.category} • Approved (Ready for Student Feed)`
                        : `${e.category} • ${e.status}`,
                    icon: renderEventIcon(
                      e.iconType || e.category,
                      "w-4 h-4 text-amber-500",
                    ),
                  })),
              ]}
              placeholder="Select Registration Form to Attach..."
            />

            {postFormDraft.attachedEventId ? (
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-emerald-500 shrink-0"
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
                <span>
                  Students will see a <strong>"Register"</strong> button on this
                  post on their campus feed, which directly opens the
                  registration form!
                </span>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 text-[11px]">
                This post will appear as a club announcement without a
                registration button.
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setShowPostModal(false)}
              className="liquid-tap flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="liquid-tap flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer transition-all"
            >
              {editingPostId ? "Save Post Changes" : "Publish to Student Feed"}
            </button>
          </div>
        </form>
      </MorphModal>

      {/* FLOATING NOTICE & COPY LINK TOAST */}
      {copyLinkToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[99999] px-4 py-2.5 rounded-full bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-950 text-xs font-black shadow-2xl border border-white/20 dark:border-slate-800 flex items-center gap-2.5 animate-ios-menu select-none">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <svg
            className="w-4 h-4 text-amber-400"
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
          <span>{copyLinkToast}</span>
        </div>
      )}

      {/* STUDENT REGISTRATION PORTAL MODAL (GATED BY STUDENT LOGIN) */}
      {showStudentFormModal &&
        (() => {
          const modalEvent = events.find((e) => e.id === studentModalEventId);
          if (!modalEvent) return null;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-ios-menu select-none">
              <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto custom-scrollbar rounded-3xl bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl border border-white/60 dark:border-white/15 shadow-2xl p-6 sm:p-7 space-y-5">
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${modalEvent.gradient} flex items-center justify-center text-white shadow-md shrink-0 border border-white/20`}
                    >
                      {renderEventIcon(
                        modalEvent.iconType || modalEvent.category,
                        "w-5 h-5 text-white",
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-black text-base text-slate-900 dark:text-white truncate leading-tight">
                        {modalEvent.title}
                      </h3>
                      <p className="text-xs text-amber-500 font-bold truncate">
                        Student Registration Portal
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowStudentFormModal(false);
                      setRegistrationConfirmed(null);
                    }}
                    className="p-1.5 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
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
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                {/* STEP 1: STUDENT LOGIN GATE (IF NOT AUTHENTICATED) */}
                {!activeStudentUser ? (
                  <div className="space-y-4 py-2">
                    <div className="p-4 rounded-2xl bg-amber-400/10 border border-amber-400/25 flex items-start gap-3 text-xs text-amber-700 dark:text-amber-300">
                      <svg
                        className="w-5 h-5 text-amber-500 shrink-0 mt-0.5"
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
                      <div>
                        <span className="font-black">
                          Student Authentication Required
                        </span>
                        <p className="opacity-90 mt-0.5">
                          Please sign in with your college student credentials
                          to fill out and submit your registration.
                        </p>
                      </div>
                    </div>

                    {studentLoginError && (
                      <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold">
                        {studentLoginError}
                      </div>
                    )}

                    <form
                      onSubmit={handleStudentModalLogin}
                      className="space-y-3.5"
                    >
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          University Roll Number / Student ID
                        </label>
                        <input
                          type="text"
                          required
                          value={studentLoginForm.studentId}
                          onChange={(e) =>
                            setStudentLoginForm({
                              ...studentLoginForm,
                              studentId: e.target.value,
                            })
                          }
                          placeholder="e.g. TCR24CS024"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-black/20 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400 uppercase"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Student Password
                        </label>
                        <input
                          type="password"
                          required
                          value={studentLoginForm.password}
                          onChange={(e) =>
                            setStudentLoginForm({
                              ...studentLoginForm,
                              password: e.target.value,
                            })
                          }
                          placeholder="••••••••"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-black/20 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>

                      <button
                        type="submit"
                        className="liquid-tap w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer transition-all"
                      >
                        Sign In & Access Form
                      </button>

                      {/* Quick 1-click Test Account Helper */}
                      <button
                        type="button"
                        onClick={() => {
                          setStudentLoginForm({
                            studentId: "TCR24CS024",
                            password: "password",
                          });
                          setActiveStudentUser({
                            name: "Devan M.",
                            studentId: "TCR24CS024",
                            department: "Computer Science Engineering",
                            semester: "Semester 4",
                          });
                        }}
                        className="w-full py-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 text-slate-600 dark:text-slate-300 text-[11px] font-bold transition-colors cursor-pointer border border-dashed border-slate-300 dark:border-white/10"
                      >
                        ⚡ Quick Sign In as Devan M. (TCR24CS024)
                      </button>
                    </form>
                  </div>
                ) : registrationConfirmed ? (
                  /* STEP 2: REGISTRATION SUCCESS CELEBRATION */
                  <div className="text-center py-6 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(16,185,129,0.3)]">
                      <svg
                        className="w-8 h-8"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">
                        Registration Confirmed! 🎉
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Your entry has been recorded for{" "}
                        <strong className="text-amber-500 font-bold">
                          {modalEvent.title}
                        </strong>
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-slate-200 dark:border-white/10 max-w-sm mx-auto text-left text-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">
                          Registration Pass ID:
                        </span>
                        <span className="font-mono font-black text-amber-500">
                          #{registrationConfirmed.id}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">
                          Participant:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {registrationConfirmed.studentName} (
                          {registrationConfirmed.studentId})
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">
                          Event Venue:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {modalEvent.venue || "Campus Facility"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">
                          Submission Time:
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {registrationConfirmed.submittedAt}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowStudentFormModal(false);
                        setRegistrationConfirmed(null);
                      }}
                      className="liquid-tap px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer transition-all"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  /* STEP 3: DYNAMIC STUDENT REGISTRATION FORM */
                  <div className="space-y-4">
                    {/* Logged in student badge */}
                    <div className="flex items-center justify-between p-2.5 px-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-slate-500 dark:text-slate-400">
                          Logged in as:
                        </span>
                        <span className="font-black text-slate-900 dark:text-white">
                          {activeStudentUser.name} (
                          {activeStudentUser.studentId})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveStudentUser(null)}
                        className="text-[11px] font-bold text-amber-500 hover:underline cursor-pointer"
                      >
                        Switch
                      </button>
                    </div>

                    {modalEvent.registrationForm?.status === "closed" ? (
                      <div className="p-6 text-center text-red-500 space-y-2">
                        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto text-red-500 font-bold">
                          ✕
                        </div>
                        <h4 className="font-black text-sm">
                          Registrations Closed
                        </h4>
                        <p className="text-xs text-slate-400">
                          The club administration has closed submissions for
                          this event.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => handleSubmitStudentForm(e, modalEvent)}
                        className="space-y-4"
                      >
                        {(modalEvent.registrationForm?.fields || []).map(
                          (field, idx) => {
                            const hasError = Boolean(
                              studentFormErrors[field.id],
                            );
                            const currentValue =
                              studentFormAnswers[field.id] || "";

                            return (
                              <div key={field.id || idx} className="space-y-1">
                                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                                  {field.name}
                                  {field.required ? (
                                    <span className="text-amber-500 ml-1 font-black">
                                      *
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 ml-1 text-[11px] font-normal">
                                      (Optional)
                                    </span>
                                  )}
                                </label>

                                {/* Dropdown Field */}
                                {field.type === "Dropdown" ? (
                                  <LiquidSelect
                                    value={currentValue}
                                    onChange={(val) => {
                                      setStudentFormAnswers({
                                        ...studentFormAnswers,
                                        [field.id]: val,
                                      });
                                      if (studentFormErrors[field.id]) {
                                        setStudentFormErrors({
                                          ...studentFormErrors,
                                          [field.id]: null,
                                        });
                                      }
                                    }}
                                    options={(field.options || []).map(
                                      (opt) => ({ value: opt, label: opt }),
                                    )}
                                    placeholder="-- Select an option --"
                                    className={
                                      hasError
                                        ? "ring-1 ring-red-500 rounded-xl"
                                        : ""
                                    }
                                  />
                                ) : field.type === "Multi-line" ? (
                                  /* Multi-line / Paragraph Field */
                                  <textarea
                                    rows={3}
                                    value={currentValue}
                                    onChange={(e) => {
                                      setStudentFormAnswers({
                                        ...studentFormAnswers,
                                        [field.id]: e.target.value,
                                      });
                                      if (studentFormErrors[field.id]) {
                                        setStudentFormErrors({
                                          ...studentFormErrors,
                                          [field.id]: null,
                                        });
                                      }
                                    }}
                                    placeholder={`Enter your ${field.name.toLowerCase()}...`}
                                    className={`w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/20 border text-xs font-bold text-slate-900 dark:text-white outline-none resize-none ${
                                      hasError
                                        ? "border-red-500 ring-1 ring-red-500"
                                        : "border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-amber-400"
                                    }`}
                                  />
                                ) : field.type === "Image Upload" ? (
                                  /* Image Upload Field */
                                  <div className="space-y-2">
                                    {currentValue ? (
                                      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 p-2.5 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                          <img
                                            src={currentValue}
                                            alt="Uploaded preview"
                                            className="w-14 h-14 object-cover rounded-xl border border-amber-400/40 shadow-sm shrink-0"
                                          />
                                          <div className="min-w-0">
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                              Image attached
                                            </p>
                                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                                              <svg
                                                className="w-3 h-3"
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
                                              Ready to submit
                                            </span>
                                          </div>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setStudentFormAnswers({
                                              ...studentFormAnswers,
                                              [field.id]: "",
                                            });
                                          }}
                                          className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors cursor-pointer shrink-0"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    ) : (
                                      <label
                                        className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                                          hasError
                                            ? "border-red-500 bg-red-500/5"
                                            : "border-slate-300 dark:border-white/15 hover:border-amber-400 bg-slate-50/50 dark:bg-white/5"
                                        }`}
                                      >
                                        <input
                                          type="file"
                                          accept="image/*"
                                          className="hidden"
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                              const reader = new FileReader();
                                              reader.onloadend = () => {
                                                setStudentFormAnswers({
                                                  ...studentFormAnswers,
                                                  [field.id]: reader.result,
                                                });
                                                if (
                                                  studentFormErrors[field.id]
                                                ) {
                                                  setStudentFormErrors({
                                                    ...studentFormErrors,
                                                    [field.id]: null,
                                                  });
                                                }
                                              };
                                              reader.readAsDataURL(file);
                                            }
                                          }}
                                        />
                                        <div className="w-10 h-10 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mb-2">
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
                                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                            />
                                          </svg>
                                        </div>
                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 text-center">
                                          <span className="text-amber-500 underline">
                                            Click to upload image
                                          </span>{" "}
                                          or drag & drop
                                        </p>
                                        <p className="text-[11px] text-slate-400 mt-0.5">
                                          JPG, PNG, WebP, GIF (Max 10MB)
                                        </p>
                                      </label>
                                    )}
                                  </div>
                                ) : (
                                  /* Short Text, Email, Text / ID, URL, Phone */
                                  <input
                                    type={
                                      field.type === "Email"
                                        ? "email"
                                        : field.type === "URL"
                                          ? "url"
                                          : field.type === "Phone Number"
                                            ? "tel"
                                            : "text"
                                    }
                                    value={currentValue}
                                    onChange={(e) => {
                                      setStudentFormAnswers({
                                        ...studentFormAnswers,
                                        [field.id]: e.target.value,
                                      });
                                      if (studentFormErrors[field.id]) {
                                        setStudentFormErrors({
                                          ...studentFormErrors,
                                          [field.id]: null,
                                        });
                                      }
                                    }}
                                    placeholder={`Enter ${field.name.toLowerCase()}...`}
                                    className={`w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/20 border text-xs font-bold text-slate-900 dark:text-white outline-none ${
                                      hasError
                                        ? "border-red-500 ring-1 ring-red-500"
                                        : "border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-amber-400"
                                    }`}
                                  />
                                )}

                                {hasError && (
                                  <p className="text-[11px] text-red-500 font-bold">
                                    {studentFormErrors[field.id]}
                                  </p>
                                )}
                              </div>
                            );
                          },
                        )}

                        <div className="pt-2">
                          <button
                            type="submit"
                            className="liquid-tap w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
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
                            <span>Submit Registration</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
    </div>
  );
};

export default ClubAdminHome;
