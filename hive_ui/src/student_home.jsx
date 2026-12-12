import { useState, useEffect, useRef } from "react";
import MorphModal from "./MorphModal";
import LiquidSelect from "./LiquidSelect";
import eventsApi from "./api/events";
import { getInitialDarkMode, persistDarkMode } from "./utils/theme";

const mapApprovedEventToPost = (event) => ({
  id: `event-${event.id}`,
  clubName: event.club_name,
  title: event.title,
  caption: event.about || event.subtitle || "Approved campus event",
  description: event.about || event.subtitle || "Approved campus event",
  eventDate: `${event.date} • ${event.venue_name || "Campus venue"}`,
  attachedEventId: event.id,
  publishedAt: event.created_at,
  image: event.banner_image || "",
  registrationLink: event.registration_link || "",
  registrationForm: event.registration_form || null,
  registrationsCount: event.registrations_count,
  isRegistered: event.is_registered,
  broadcastMessages: event.broadcast_messages || [],
});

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

// Initial Campus Feed Posts Data (Synced with Club Admin)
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

const StudentHome = ({ student, onLogout }) => {
  // Navigation State: 'feed' | 'announcements' | 'notifications' | 'history' | 'certificates' | 'profile'
  const [activeTab, setActiveTab] = useState("feed");
  const [previousTab, setPreviousTab] = useState("feed");
  const [slideDirection, setSlideDirection] = useState("animate-slide-right");
  const [pageAnimation, setPageAnimation] = useState("animate-page-from-right");
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false); // Default collapsed (Icons only)

  // Touch Swipe Gesture State
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Tab Index Map for directional sliding logic
  const TAB_ORDER = [
    "feed",
    "announcements",
    "notifications",
    "history",
    "certificates",
    "profile",
  ];
  const MOBILE_TABS = ["feed", "announcements", "profile"];
  const DESKTOP_NAV_TABS = [
    "feed",
    "announcements",
    "notifications",
    "history",
  ];

  const handleTabSwitch = (newTab, context) => {
    if (newTab === activeTab) return;
    setPreviousTab(activeTab);

    const oldIdx = TAB_ORDER.indexOf(activeTab);
    const newIdx = TAB_ORDER.indexOf(newTab);
    const isMobile = context
      ? context === "mobile"
      : typeof window !== "undefined"
        ? window.innerWidth < 1024
        : false;

    if (isMobile) {
      // Phone mode: horizontal left & right move animation
      if (newIdx >= oldIdx) {
        setPageAnimation("animate-page-from-right");
      } else {
        setPageAnimation("animate-page-from-left");
      }
    } else {
      // Desktop mode: vertical up & down move animation
      if (newIdx >= oldIdx) {
        setPageAnimation("animate-page-from-bottom");
      } else {
        setPageAnimation("animate-page-from-top");
      }
    }

    if (newIdx > oldIdx) {
      setSlideDirection("animate-slide-right");
    } else {
      setSlideDirection("animate-slide-left");
    }

    setActiveTab(newTab);
    setSelectedEventChat(null);
    setShowRegModal(false);
    setRegConfirmedPass(null);
  };

  // Swipe Gesture Handlers for Mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (selectedEventChat) return; // Disable tab swipe inside chat view
    const swipeDistance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    const currentIdx = MOBILE_TABS.indexOf(
      activeTab === "history"
        ? "profile"
        : activeTab === "notifications"
          ? "feed"
          : activeTab,
    );

    if (
      swipeDistance > minSwipeDistance &&
      currentIdx < MOBILE_TABS.length - 1
    ) {
      // Swiped Left -> Move to Next Tab
      handleTabSwitch(MOBILE_TABS[currentIdx + 1], "mobile");
    } else if (swipeDistance < -minSwipeDistance && currentIdx > 0) {
      // Swiped Right -> Move to Previous Tab
      handleTabSwitch(MOBILE_TABS[currentIdx - 1], "mobile");
    }
  };

  // Profile States
  const [profilePic, setProfilePic] = useState(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300",
  );
  const [studentInfo] = useState({
    name: student?.name || "Devan",
    studentId: student?.studentId || student?.registration_id || "TCR24CS024",
    department: student?.department || "Computer Science Engineering",
    semester: student?.semester || "Semester 4",
  });

  // Chat Sub-view, Password Modal & Certificate Modal
  const [selectedEventChat, setSelectedEventChat] = useState(null);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [certificateTriggerRect, setCertificateTriggerRect] = useState(null);
  const [passwordTriggerRect, setPasswordTriggerRect] = useState(null);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Sync Dark Mode
  useEffect(() => {
    persistDarkMode(isDarkMode);
  }, [isDarkMode]);

  // Approved campus events are loaded from the backend; pending requests stay hidden.
  const [feedPosts, setFeedPosts] = useState([]);
  const [isFeedLoading, setIsFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadApprovedEvents = async () => {
      setIsFeedLoading(true);
      try {
        const events = await eventsApi.getCampusFeed();
        if (!cancelled) {
          setFeedPosts(events.map(mapApprovedEventToPost));
          setFeedError("");
        }
      } catch (error) {
        if (!cancelled) {
          setFeedPosts([]);
          setFeedError(error.message || "Could not load approved events.");
        }
      } finally {
        if (!cancelled) setIsFeedLoading(false);
      }
    };
    loadApprovedEvents();
    return () => {
      cancelled = true;
    };
  }, []);

  const [rawRegistrations, setRawRegistrations] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);

  useEffect(() => {
    let cancelled = false;
    eventsApi
      .getMyRegistrations()
      .then((registrations) => {
        if (!cancelled) setRawRegistrations(registrations);
      })
      .catch(() => {
        if (!cancelled) setRawRegistrations([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setRegisteredEvents(
      rawRegistrations.map((registration) => {
        const matchingPost = feedPosts.find(
          (p) => p.attachedEventId === registration.event_request,
        );
        const backendMsgs = [...(matchingPost?.broadcastMessages || [])]
          .sort(
            (a, b) =>
              new Date(a.created_at || 0) - new Date(b.created_at || 0),
          )
          .map((m) => ({
            id: m.id,
            sender: m.author_name || matchingPost?.clubName || "Club Admin",
            time: m.created_at
              ? new Date(m.created_at).toLocaleString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Sent",
            message: m.message,
          }));
        return {
          id: registration.event_request,
          eventName: registration.event_title,
          clubName: matchingPost?.clubName || "Registered event",
          unreadCount: backendMsgs.length,
          announcements: backendMsgs,
        };
      }),
    );
  }, [rawRegistrations, feedPosts]);

  // Student Registration Modal State
  const [showRegModal, setShowRegModal] = useState(false);
  const [selectedRegPost, setSelectedRegPost] = useState(null);
  const [regFormAnswers, setRegFormAnswers] = useState({});
  const [regFormErrors, setRegFormErrors] = useState({});
  const [regConfirmedPass, setRegConfirmedPass] = useState(null);
  const [studentAuthUser, setStudentAuthUser] = useState(student || null);
  const [studentAuthInput, setStudentAuthInput] = useState({
    studentId: "TCR24CS024",
    password: "password",
  });
  const [studentAuthError, setStudentAuthError] = useState("");

  const DEFAULT_REG_FIELDS = [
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
  ];
  const [activeRegFields, setActiveRegFields] = useState(DEFAULT_REG_FIELDS);

  const handleOpenStudentRegister = (post) => {
    setSelectedRegPost(post);
    setRegFormErrors({});
    setRegConfirmedPass(null);

    // Resolve attached event form fields from backend first, then fallback to localStorage or defaults
    let fieldsToUse = DEFAULT_REG_FIELDS;
    if (
      post.registrationForm?.fields &&
      post.registrationForm.fields.length > 0
    ) {
      fieldsToUse = post.registrationForm.fields;
    } else if (post.attachedEventId) {
      try {
        const savedEvents = localStorage.getItem("hive_admin_events");
        if (savedEvents) {
          const eventsList = JSON.parse(savedEvents);
          const found = eventsList.find((e) => e.id === post.attachedEventId);
          if (
            found &&
            found.registrationForm?.fields &&
            found.registrationForm.fields.length > 0
          ) {
            fieldsToUse = found.registrationForm.fields;
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    setActiveRegFields(fieldsToUse);

    const initial = {};
    if (studentAuthUser) {
      const resolvedId =
        studentAuthUser.studentId || studentAuthUser.registration_id || "";
      fieldsToUse.forEach((f) => {
        const fName = (f.name || "").toLowerCase();
        if (fName.includes("name")) {
          initial[f.id] = studentAuthUser.name || "";
        } else if (fName.includes("email")) {
          initial[f.id] =
            studentAuthUser.email ||
            (resolvedId ? `${resolvedId.toLowerCase()}@gectcr.ac.in` : "");
        } else if (
          fName.includes("roll") ||
          fName.includes("student id") ||
          fName.includes("id")
        ) {
          initial[f.id] = resolvedId;
        } else if (fName.includes("department") || fName.includes("semester")) {
          initial[f.id] = studentAuthUser.department || "CSE - S4";
        }
      });
    }
    setRegFormAnswers(initial);
    setShowRegModal(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStudentAuthLogin = (e) => {
    if (e) e.preventDefault();
    const id = (studentAuthInput.studentId || "").trim();
    if (!id) {
      setStudentAuthError("Please enter your Student ID.");
      return;
    }
    const loggedIn = {
      name: id === "TCR24CS024" ? "Devan M." : "Student " + id,
      studentId: id,
      department: "Computer Science Engineering",
      semester: "Semester 4",
    };
    setStudentAuthUser(loggedIn);
    setStudentAuthError("");
    setRegFormAnswers((prev) => {
      const nextAnswers = { ...prev };
      activeRegFields.forEach((f) => {
        const fName = (f.name || "").toLowerCase();
        if (fName.includes("name")) {
          nextAnswers[f.id] = loggedIn.name;
        } else if (fName.includes("email")) {
          nextAnswers[f.id] =
            `${loggedIn.studentId.toLowerCase()}@gectcr.ac.in`;
        } else if (
          fName.includes("roll") ||
          fName.includes("student id") ||
          fName.includes("id")
        ) {
          nextAnswers[f.id] = loggedIn.studentId;
        } else if (fName.includes("department") || fName.includes("semester")) {
          nextAnswers[f.id] = prev[f.id] || "CSE - S4";
        }
      });
      return nextAnswers;
    });
  };

  const handleSubmitStudentRegistration = async (e) => {
    if (e) e.preventDefault();
    const errors = {};
    activeRegFields.forEach((f) => {
      if (f.required && !(regFormAnswers[f.id] || "").trim()) {
        errors[f.id] = `${f.name} is required.`;
      }
    });

    if (Object.keys(errors).length > 0) {
      setRegFormErrors(errors);
      return;
    }

    if (!selectedRegPost?.attachedEventId) {
      setRegFormErrors({ form: "This event is not connected to the backend." });
      return;
    }

    try {
      await eventsApi.registerForEvent(
        selectedRegPost.attachedEventId,
        regFormAnswers,
      );
    } catch (error) {
      setRegFormErrors({
        form: error.message || "Could not register for this event.",
      });
      return;
    }

    const newPassId = "HIVE-REG-" + Math.floor(1000 + Math.random() * 9000);
    const pass = {
      id: newPassId,
      studentName: studentAuthUser?.name || "Devan M.",
      studentId:
        studentAuthUser?.studentId ||
        studentAuthUser?.registration_id ||
        "TCR24CS024",
      eventName: selectedRegPost?.title || "Campus Event",
      submittedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        month: "short",
        day: "numeric",
      }),
    };

    setRegConfirmedPass(pass);

    // Save submission to hive_admin_events if attached
    if (selectedRegPost && selectedRegPost.attachedEventId) {
      try {
        const savedEvents = localStorage.getItem("hive_admin_events");
        if (savedEvents) {
          const eventsList = JSON.parse(savedEvents);
          const updated = eventsList.map((e) => {
            if (e.id === selectedRegPost.attachedEventId) {
              const newSub = {
                id: newPassId,
                studentId: pass.studentId,
                studentName: pass.studentName,
                email: `${pass.studentId.toLowerCase()}@gectcr.ac.in`,
                submittedAt: new Date()
                  .toISOString()
                  .replace("T", " ")
                  .slice(0, 16),
                answers: { ...regFormAnswers },
              };
              const prevSubs = e.registrationForm?.submissions || [];
              return {
                ...e,
                participantsCount: (e.participantsCount || 0) + 1,
                registrationForm: {
                  ...e.registrationForm,
                  submissions: [...prevSubs, newSub],
                },
              };
            }
            return e;
          });
          localStorage.setItem("hive_admin_events", JSON.stringify(updated));
          window.dispatchEvent(new Event("hive_events_updated"));
        }
      } catch (err) {
        console.error(err);
      }
    }

    // Update feedPosts and rawRegistrations so the feed card and registered list stay in sync
    const cleanEventNameForReg = selectedRegPost.title;
    setRawRegistrations((prev) =>
      prev.some((r) => r.event_request === selectedRegPost.attachedEventId)
        ? prev
        : [
            {
              event_request: selectedRegPost.attachedEventId,
              event_title: cleanEventNameForReg,
            },
            ...prev,
          ],
    );
    setFeedPosts((prev) =>
      prev.map((p) =>
        p.attachedEventId === selectedRegPost.attachedEventId
          ? {
              ...p,
              isRegistered: true,
              registrationsCount: (p.registrationsCount || 0) + 1,
            }
          : p,
      ),
    );

    // Add to student's registered events (auto-join broadcast channel) if not already present
    if (selectedRegPost) {
      const cleanEventName = selectedRegPost.title;
      const existingBroadcasts = [...(selectedRegPost.broadcastMessages || [])]
        .sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0))
        .map((m) => ({
          id: m.id,
          sender: m.author_name || selectedRegPost.clubName || "Club Admin",
          time: m.created_at
            ? new Date(m.created_at).toLocaleString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "Sent",
          message: m.message,
        }));
      const welcomeMsg = {
        id: Date.now(),
        sender: selectedRegPost.clubName || "Club Admin",
        time: "Just now",
        message: `Welcome to ${cleanEventName}! Your registration pass #${newPassId} is verified.`,
      };
      setRegisteredEvents((prev) => {
        if (
          prev.some(
            (e) =>
              selectedRegPost.attachedEventId &&
              e.id === selectedRegPost.attachedEventId,
          )
        ) {
          return prev;
        }
        return [
          {
            id: selectedRegPost.attachedEventId || "evt-" + Date.now(),
            eventName: cleanEventName,
            clubName: selectedRegPost.clubName,
            unreadCount: existingBroadcasts.length + 1,
            announcements: [...existingBroadcasts, welcomeMsg],
          },
          ...prev,
        ];
      });
    }
  };

  // Mock Data: Notifications
  const notifications = [
    {
      id: 1,
      title: "Registration Approved",
      desc: "Your registration for HackHive 2026 has been confirmed.",
      time: "1h ago",
    },
    {
      id: 2,
      title: "New Announcement",
      desc: "IEEE Club posted an update in HackHive 2026.",
      time: "2h ago",
    },
    {
      id: 3,
      title: "Event Permission Granted",
      desc: "FOSS Cell workshop venue confirmed.",
      time: "1d ago",
    },
    {
      id: 4,
      title: "Certificate Released",
      desc: "Your certificate for Web3 Summit is available.",
      time: "2d ago",
    },
  ];

  // Mock Data: Attended History
  const attendedHistory = [
    {
      id: 1,
      title: "Web3 & AI Summit",
      date: "August 12, 2026",
      club: "TinkerHub",
      status: "Attended",
    },
    {
      id: 2,
      title: "Git & GitHub Bootcamp",
      date: "July 28, 2026",
      club: "FOSS Cell",
      status: "Attended",
    },
    {
      id: 3,
      title: "StackOnam 2025",
      date: "Sept 05, 2025",
      club: "College Union",
      status: "Attended",
    },
  ];

  // Mock Data: Achieved Certificates
  const certificates = [
    {
      id: 1,
      title: "Web3 & AI Summit Completion",
      event: "Web3 & AI Summit",
      date: "Aug 12, 2026",
      image:
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800",
    },
    {
      id: 2,
      title: "Git & GitHub Bootcamp Badge",
      event: "Git & GitHub Bootcamp",
      date: "July 28, 2026",
      image:
        "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&q=80&w=800",
    },
    {
      id: 3,
      title: "StackOnam Excellence Certificate",
      event: "StackOnam 2025",
      date: "Sept 05, 2025",
      image:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800",
    },
  ];

  // Handle Profile Picture Change
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfilePic(imageUrl);
    }
  };

  // Helper Index Calculations for Sliding Indicators
  const mobileActiveIndex = MOBILE_TABS.indexOf(
    activeTab === "history"
      ? "profile"
      : activeTab === "notifications"
        ? "feed"
        : activeTab,
  );

  const desktopActiveIndex = DESKTOP_NAV_TABS.indexOf(activeTab);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="min-h-screen w-full overflow-x-hidden bg-[#f9edc1] dark:bg-[#36393E] text-slate-900 dark:text-white transition-colors duration-300 flex relative"
    >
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
        .animate-slide-right { animation: slideInFromRight 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slide-left { animation: slideInFromLeft 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        /* Liquid Tap Deform Keyframes */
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

        /* Fluid Spring Slide Physics */
        .liquid-pill-slide {
          transition: left 0.25s cubic-bezier(0.22, 1, 0.36, 1), top 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      {/* DESKTOP FLOATING LIQUID GLASS SIDEBAR */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-40 p-4 transition-all duration-300 gap-3 ${isSidebarExpanded ? "w-64" : "w-20"}`}
      >
        {/* BUBBLE 1: HAMBURGER (LEFT), LOGO & NAME (RIGHT) */}
        <div className="liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-2.5 w-max cursor-pointer">
          <button
            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0"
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
            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
            className="flex items-center gap-2 pr-2 shrink-0"
          >
            <img
              src="/hive_logo.png"
              alt="Hive logo"
              className="h-5 w-auto object-contain shrink-0"
            />
            <span className="text-lg font-black tracking-tight">Hive</span>
          </div>
        </div>

        {/* BUBBLE 2: NAVIGATION LINKS WITH VERTICAL SLIDING PILL */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col gap-1.5 relative overflow-hidden">
          {desktopActiveIndex !== -1 && (
            <div
              className="liquid-pill-slide absolute left-2 right-2 rounded-full bg-amber-400/90 dark:bg-amber-500/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(245,158,11,0.35)] pointer-events-none"
              style={{
                height: "44px",
                top: `calc(8px + ${desktopActiveIndex * 50}px)`,
              }}
            />
          )}

          <button
            onClick={() => handleTabSwitch("feed")}
            title="Campus Feed"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-start gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-colors duration-300 relative z-10 ${
              activeTab === "feed"
                ? "text-slate-950"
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
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            {isSidebarExpanded && <span className="truncate">Campus Feed</span>}
          </button>

          <button
            onClick={() => handleTabSwitch("announcements")}
            title="Announcements"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-between gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-colors duration-300 relative z-10 ${
              activeTab === "announcements"
                ? "text-slate-950"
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
              {isSidebarExpanded && (
                <span className="truncate">Announcements</span>
              )}
            </div>
            {isSidebarExpanded ? (
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 transition-colors ${activeTab === "announcements" ? "bg-slate-950/20 text-slate-950" : "bg-slate-950/10 dark:bg-white/10 text-slate-900 dark:text-white"}`}
              >
                2
              </span>
            ) : (
              <span
                className={`absolute top-2 right-2.5 w-2 h-2 rounded-full animate-pulse ${activeTab === "announcements" ? "bg-slate-900" : "bg-amber-500"}`}
              ></span>
            )}
          </button>

          <button
            onClick={() => handleTabSwitch("notifications")}
            title="Notifications"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-start gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-colors duration-300 relative z-10 ${
              activeTab === "notifications"
                ? "text-slate-950"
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
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            {isSidebarExpanded && (
              <span className="truncate">Notifications</span>
            )}
          </button>

          <button
            onClick={() => handleTabSwitch("history")}
            title="Event History"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "px-3.5 justify-start gap-3.5" : "justify-center"} rounded-full font-bold text-sm transition-colors duration-300 relative z-10 ${
              activeTab === "history"
                ? "text-slate-950"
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

        {/* BUBBLE 3: THEME TOGGLE & CLICKABLE PROFILE CARD (PINNED TO BOTTOM) */}
        <div className="mt-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-2 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex flex-col gap-2 relative overflow-hidden">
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

          {activeTab === "profile" && (
            <div
              className="absolute left-2 right-2 bottom-2 rounded-full bg-amber-400/90 dark:bg-amber-500/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(245,158,11,0.35)] pointer-events-none"
              style={{ height: "44px" }}
            />
          )}

          <button
            onClick={() => handleTabSwitch("profile")}
            title="My Profile"
            className={`liquid-tap w-full h-11 flex items-center ${isSidebarExpanded ? "gap-3 p-2 text-left" : "justify-center p-1"} rounded-full transition-colors relative z-10 ${
              activeTab === "profile"
                ? "text-slate-950"
                : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
            }`}
          >
            <img
              src={profilePic}
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-amber-400 shrink-0"
            />
            {isSidebarExpanded && (
              <div className="overflow-hidden min-w-0">
                <h4
                  className={`font-bold text-xs truncate leading-tight ${activeTab === "profile" ? "text-slate-950" : "text-slate-900 dark:text-white"}`}
                >
                  {studentInfo.name}
                </h4>
                <p
                  className={`text-[10px] font-semibold truncate leading-tight ${activeTab === "profile" ? "text-slate-900" : "text-amber-500"}`}
                >
                  {studentInfo.studentId}
                </p>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* CENTER MAIN WRAPPER */}
      <div
        className={`flex-1 transition-all duration-300 ${isSidebarExpanded ? "lg:pl-64" : "lg:pl-24"} lg:pr-80 w-full min-h-screen flex flex-col pt-18 pb-28 lg:py-0 overflow-x-hidden relative z-10`}
      >
        {/* APPLE LIQUID GLASS FLOATING MOBILE TOP BAR */}
        {/* APPLE LIQUID GLASS FLOATING MOBILE TOP BAR */}
        <header className="lg:hidden fixed top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
          {/* BUBBLE 1: BRAND LOGO / EVENT CHAT / SUB-VIEW TITLE */}
          <div className="liquid-tap pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-3.5 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-2 max-w-[80%] min-w-0 cursor-pointer">
            {selectedEventChat ? (
              <div className="flex items-center gap-2 min-w-0">
                <button
                  onClick={() => setSelectedEventChat(null)}
                  className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0"
                  aria-label="Back"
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
                <div className="min-w-0 overflow-hidden">
                  <h2 className="text-xs font-extrabold tracking-tight truncate leading-snug">
                    {selectedEventChat.eventName}
                  </h2>
                  <p className="text-[10px] text-amber-500 font-bold truncate leading-none">
                    {selectedEventChat.clubName}
                  </p>
                </div>
              </div>
            ) : activeTab === "announcements" ||
              activeTab === "notifications" ||
              activeTab === "history" ||
              activeTab === "certificates" ? (
              <div className="flex items-center gap-1.5 min-w-0">
                {activeTab !== "announcements" && (
                  <button
                    onClick={() =>
                      handleTabSwitch(
                        activeTab === "history" || activeTab === "certificates"
                          ? "profile"
                          : previousTab,
                      )
                    }
                    className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0"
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
                )}
                <h2 className="text-xs sm:text-sm font-extrabold capitalize tracking-tight truncate">
                  {activeTab === "announcements"
                    ? "My Registered Events"
                    : activeTab === "history"
                      ? "Event History"
                      : activeTab === "certificates"
                        ? "Achieved Certificates"
                        : "Notifications"}
                </h2>
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <img
                  src="/hive_logo.png"
                  alt="Hive logo"
                  className="h-5 w-auto object-contain"
                />
                <span className="text-lg font-black tracking-tight">Hive</span>
              </div>
            )}
          </div>

          {/* BUBBLE 2: THEME SWITCH & NOTIFICATIONS */}
          {activeTab === "feed" && !selectedEventChat && (
            <div className="liquid-tap pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 px-2.5 py-1.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] flex items-center gap-1 shrink-0">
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

              <button
                onClick={() => handleTabSwitch("notifications")}
                className="p-1.5 rounded-full text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 relative transition-all"
                aria-label="View Notifications"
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
                <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
              </button>
            </div>
          )}
        </header>

        {/* MAIN DYNAMIC CONTENT AREA */}
        <main className="flex-1 p-4 lg:p-8 max-w-2xl mx-auto w-full box-border overflow-x-hidden">
          <div
            key={activeTab + (selectedEventChat ? "-chat" : "")}
            className={`${pageAnimation} w-full`}
          >
            {/* FULL-PAGE EVENT REGISTRATION VIEW */}
            {activeTab === "feed" && showRegModal && selectedRegPost && (
              <div className="space-y-5 w-full animate-page-from-right">
                <button
                  type="button"
                  onClick={() => {
                    setShowRegModal(false);
                    setRegConfirmedPass(null);
                  }}
                  className="liquid-tap inline-flex items-center gap-2 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm text-xs font-black text-slate-700 dark:text-slate-200 hover:border-amber-400/50 transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Back to Campus Feed</span>
                </button>

                <div className="w-full rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-sm p-6 sm:p-7 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3.5">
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
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-base text-slate-900 dark:text-white truncate leading-tight">
                    {selectedRegPost.title}
                  </h3>
                  <p className="text-xs text-amber-500 font-bold truncate">
                    {selectedRegPost.clubName} • Registration
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowRegModal(false);
                  setRegConfirmedPass(null);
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

            {/* Login Gate */}
            {!studentAuthUser ? (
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
                      Please sign in with your college credentials to complete
                      registration.
                    </p>
                  </div>
                </div>

                {studentAuthError && (
                  <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold">
                    {studentAuthError}
                  </div>
                )}

                <form onSubmit={handleStudentAuthLogin} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      University Roll Number / Student ID
                    </label>
                    <input
                      type="text"
                      required
                      value={studentAuthInput.studentId}
                      onChange={(e) =>
                        setStudentAuthInput({
                          ...studentAuthInput,
                          studentId: e.target.value,
                        })
                      }
                      placeholder="e.g. TCR24CS024"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/60 dark:bg-black/20 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400 uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={studentAuthInput.password}
                      onChange={(e) =>
                        setStudentAuthInput({
                          ...studentAuthInput,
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
                    Sign In & Open Form
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const demoUser = {
                        name: "Devan M.",
                        studentId: "TCR24CS024",
                        department: "Computer Science Engineering",
                        semester: "Semester 4",
                      };
                      setStudentAuthUser(demoUser);
                      setRegFormAnswers((prev) => ({
                        ...prev,
                        "f-1": demoUser.name,
                        "f-2": `${demoUser.studentId.toLowerCase()}@gectcr.ac.in`,
                        "f-3": demoUser.studentId,
                        "f-4": prev["f-4"] || "CSE - S4",
                      }));
                    }}
                    className="w-full py-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 text-slate-600 dark:text-slate-300 text-[11px] font-bold transition-colors cursor-pointer border border-dashed border-slate-300 dark:border-white/10"
                  >
                    ⚡ Quick Sign In as Devan M. (TCR24CS024)
                  </button>
                </form>
              </div>
            ) : regConfirmedPass ? (
              /* Confirmation Pass */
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
                    You have successfully registered for{" "}
                    <strong className="text-amber-500 font-bold">
                      {regConfirmedPass.eventName}
                    </strong>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 border border-slate-200 dark:border-white/10 max-w-sm mx-auto text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">Pass ID:</span>
                    <span className="font-mono font-black text-amber-500">
                      #{regConfirmedPass.id}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">
                      Participant:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {regConfirmedPass.studentName} (
                      {regConfirmedPass.studentId})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-bold">
                      Registered At:
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {regConfirmedPass.submittedAt}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const targetEventId = selectedRegPost?.attachedEventId;
                      setShowRegModal(false);
                      setRegConfirmedPass(null);
                      handleTabSwitch("announcements", "desktop");
                      if (targetEventId) {
                        const matched = registeredEvents.find((e) => e.id === targetEventId);
                        if (matched) setSelectedEventChat(matched);
                      }
                    }}
                    className="liquid-tap px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer transition-all"
                  >
                    View Announcements
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRegModal(false);
                      setRegConfirmedPass(null);
                    }}
                    className="liquid-tap px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white font-bold text-xs cursor-pointer transition-all"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              /* Registration Form */
              <form
                onSubmit={handleSubmitStudentRegistration}
                className="space-y-4"
              >
                <div className="flex items-center justify-between p-2.5 px-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-slate-500 dark:text-slate-400">
                      Student:
                    </span>
                    <span className="font-black text-slate-900 dark:text-white">
                      {studentAuthUser.name} ({studentAuthUser.studentId || studentAuthUser.registration_id || "Student"})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStudentAuthUser(null)}
                    className="text-[11px] font-bold text-amber-500 hover:underline cursor-pointer"
                  >
                    Switch Account
                  </button>
                </div>

                <div className="space-y-4">
                  {activeRegFields.map((field) => {
                    const hasErr = Boolean(regFormErrors[field.id]);
                    const val = regFormAnswers[field.id] || "";

                    return (
                      <div key={field.id} className="space-y-1">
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

                        {field.type === "Dropdown" ? (
                          <LiquidSelect
                            value={val}
                            onChange={(optVal) => {
                              setRegFormAnswers({
                                ...regFormAnswers,
                                [field.id]: optVal,
                              });
                              if (regFormErrors[field.id]) {
                                const errs = { ...regFormErrors };
                                delete errs[field.id];
                                setRegFormErrors(errs);
                              }
                            }}
                            options={(field.options || []).map((opt) => ({
                              value: opt,
                              label: opt,
                            }))}
                            placeholder="-- Select an option --"
                            className={
                              hasErr ? "ring-1 ring-red-500 rounded-xl" : ""
                            }
                          />
                        ) : field.type === "Multi-line" ? (
                          <textarea
                            rows={3}
                            value={val}
                            onChange={(e) => {
                              setRegFormAnswers({
                                ...regFormAnswers,
                                [field.id]: e.target.value,
                              });
                              if (regFormErrors[field.id]) {
                                const errs = { ...regFormErrors };
                                delete errs[field.id];
                                setRegFormErrors(errs);
                              }
                            }}
                            placeholder={`Enter ${field.name.toLowerCase()}...`}
                            className={`w-full px-3.5 py-2 rounded-xl bg-white/60 dark:bg-black/20 border ${
                              hasErr
                                ? "border-red-500 ring-1 ring-red-500"
                                : "border-slate-300 dark:border-white/10"
                            } text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400`}
                          />
                        ) : field.type === "Image Upload" ? (
                          /* Image Upload Field */
                          <div className="space-y-2">
                            {val ? (
                              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 p-2.5 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={val}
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
                                    setRegFormAnswers({
                                      ...regFormAnswers,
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
                                  hasErr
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
                                        setRegFormAnswers({
                                          ...regFormAnswers,
                                          [field.id]: reader.result,
                                        });
                                        if (regFormErrors[field.id]) {
                                          const errs = { ...regFormErrors };
                                          delete errs[field.id];
                                          setRegFormErrors(errs);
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
                          <input
                            type={
                              field.type === "Email"
                                ? "email"
                                : field.type === "URL"
                                  ? "url"
                                  : "text"
                            }
                            value={val}
                            onChange={(e) => {
                              setRegFormAnswers({
                                ...regFormAnswers,
                                [field.id]: e.target.value,
                              });
                              if (regFormErrors[field.id]) {
                                const errs = { ...regFormErrors };
                                delete errs[field.id];
                                setRegFormErrors(errs);
                              }
                            }}
                            placeholder={`Enter ${field.name.toLowerCase()}...`}
                            className={`w-full px-3.5 py-2 rounded-xl bg-white/60 dark:bg-black/20 border ${
                              hasErr
                                ? "border-red-500 ring-1 ring-red-500"
                                : "border-slate-300 dark:border-white/10"
                            } text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-400`}
                          />
                        )}

                        {hasErr && (
                          <p className="text-[11px] text-red-500 font-semibold">
                            {regFormErrors[field.id]}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRegModal(false);
                      setRegConfirmedPass(null);
                    }}
                    className="liquid-tap flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Back to Feed
                  </button>
                  <button
                    type="submit"
                    className="liquid-tap flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer transition-all"
                  >
                    Submit Registration
                  </button>
                </div>
              </form>
            )}
                </div>
              </div>
            )}

            {/* TAB 1: CAMPUS FEED */}
            {activeTab === "feed" && !(showRegModal && selectedRegPost) && (
              <div className="space-y-6 w-full">
                <div className="liquid-tap inline-flex items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
                  <FadingTitle title="Campus Feed" count={feedPosts.length} />
                </div>

                {isFeedLoading ? (
                  <p className="text-sm text-slate-500">
                    Loading approved events...
                  </p>
                ) : feedError ? (
                  <p className="text-sm text-rose-500">{feedError}</p>
                ) : feedPosts.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No events have been approved by the Principal yet.
                  </p>
                ) : (
                  feedPosts.map((post) => (
                    <article
                      key={post.id}
                      className="bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all w-full"
                    >
                      <div className="flex items-center gap-3 p-4 border-b border-slate-100/50 dark:border-white/5">
                        <img
                          src={post.clubLogo}
                          alt={post.clubName}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-amber-400"
                        />
                        <div>
                          <h4 className="font-bold text-sm leading-tight">
                            {post.clubName}
                          </h4>
                          <span className="text-[11px] text-slate-400">
                            {post.timeAgo}
                          </span>
                        </div>
                      </div>

                      {post.image ? (
                        <div className="relative p-2 sm:p-3 overflow-hidden">
                          <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-3xl">
                            <img
                              src={post.image}
                              alt=""
                              className="w-full h-full object-cover blur-2xl opacity-60 dark:opacity-50 scale-110 saturate-150"
                            />
                          </div>

                          <div className="relative aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-black/10 dark:border-white/10">
                            <img
                              src={post.image}
                              alt={post.title}
                              className="w-full h-full object-cover"
                            />
                            {post.eventDate && (
                              <span className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md text-amber-400 text-xs px-3 py-1 rounded-full font-semibold border border-amber-400/20">
                                {post.eventDate}
                              </span>
                            )}
                          </div>
                        </div>
                      ) : null}

                      <div className="p-5 pt-2 space-y-3">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                          {post.caption || post.description}
                        </p>

                        {post.registrationLink ? (
                          <a
                            href={post.registrationLink}
                            target="_blank"
                            rel="noreferrer"
                            className="liquid-tap flex items-center justify-center gap-2 w-full text-center bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 font-extrabold py-3.5 rounded-full shadow-md transition-all mt-3 cursor-pointer"
                          >
                            <span>Open Registration Form</span>
                          </a>
                        ) : post.attachedEventId ? (
                          post.isRegistered ||
                          registeredEvents.some(
                            (e) => e.id === post.attachedEventId,
                          ) ? (
                            <div className="w-full text-center bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-extrabold py-3 rounded-full mt-3 flex items-center justify-center gap-2 text-sm shadow-sm">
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
                              <span>✓ Registered</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleOpenStudentRegister(post)}
                              className="liquid-tap flex items-center justify-center gap-2 w-full text-center bg-amber-400 dark:bg-amber-500 hover:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 font-extrabold py-3.5 rounded-full shadow-md transition-all mt-3 cursor-pointer"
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
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                              <span>Register</span>
                            </button>
                          )
                        ) : (
                          <div className="w-full text-center bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-bold py-2.5 rounded-full mt-3 flex items-center justify-center gap-2 text-xs">
                            <span>📢 Campus Announcement</span>
                          </div>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: ANNOUNCEMENTS & REGISTERED EVENTS */}
            {activeTab === "announcements" && (
              <div className="h-full flex flex-col w-full">
                {!selectedEventChat ? (
                  <div className="space-y-4 w-full">
                    <div className="liquid-tap hidden lg:inline-flex items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
                      <FadingTitle
                        title="My Registered Events"
                        count={registeredEvents.length}
                      />
                    </div>

                    {registeredEvents.map((evt) => (
                      <button
                        key={evt.id}
                        onClick={() => setSelectedEventChat(evt)}
                        className="liquid-tap group w-full text-left p-5 rounded-3xl bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between transition-all box-border"
                      >
                        <div className="space-y-1 overflow-hidden pr-2">
                          <div className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                            {evt.clubName}
                          </div>
                          <div className="font-bold text-slate-900 dark:text-white text-lg truncate group-hover:text-amber-500 transition-colors">
                            {evt.eventName}
                          </div>
                        </div>
                        {evt.unreadCount > 0 && (
                          <span className="bg-amber-400 text-slate-950 text-xs font-black px-2.5 py-1 rounded-full shrink-0 shadow-sm">
                            {evt.unreadCount} new
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col w-full min-h-[calc(100vh-10rem)]">
                    <div className="liquid-tap hidden lg:inline-flex items-center gap-3 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2.5 rounded-full shadow-sm mb-6 self-start max-w-full cursor-pointer">
                      <button
                        onClick={() => setSelectedEventChat(null)}
                        className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0"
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
                        onClick={() => setSelectedEventChat(null)}
                        className="min-w-0 overflow-hidden pr-1"
                      >
                        <h3 className="font-black text-sm sm:text-base leading-tight truncate">
                          {selectedEventChat.eventName}
                        </h3>
                        <p className="text-[11px] text-amber-500 font-bold truncate leading-tight">
                          {selectedEventChat.clubName} Announcements
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 space-y-5 w-full">
                      {selectedEventChat.announcements.map((msg) => (
                        <div
                          key={msg.id}
                          className="flex flex-col items-start w-full"
                        >
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5 ml-1 font-semibold">
                            {msg.sender} • {msg.time}
                          </span>
                          <div className="bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 rounded-3xl rounded-tl-sm p-5 text-sm shadow-sm leading-relaxed w-full">
                            {msg.message}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PROFILE SECTION */}
            {activeTab === "profile" && (
              <div className="space-y-6 w-full">
                <div className="liquid-tap hidden lg:inline-flex items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
                  <FadingTitle title="Student Profile" />
                </div>

                <div className="flex flex-col items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 p-8 rounded-3xl shadow-sm text-center relative w-full">
                  <div className="relative mb-4">
                    <img
                      src={profilePic}
                      alt="Profile"
                      className="w-28 h-28 rounded-full object-cover ring-4 ring-amber-400"
                    />
                    <label
                      htmlFor="pic-upload-desktop"
                      className="liquid-tap absolute bottom-0 right-0 p-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full cursor-pointer shadow-md transition-all"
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
                      id="pic-upload-desktop"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </div>
                  <h2 className="text-2xl font-bold">{studentInfo.name}</h2>
                  <p className="text-sm text-amber-500 font-semibold mt-1">
                    {studentInfo.studentId}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                    {studentInfo.department} • {studentInfo.semester}
                  </p>
                </div>

                {/* ACHIEVED CERTIFICATES SECTION IN PROFILE */}
                <div className="space-y-3 w-full">
                  <button
                    onClick={() => handleTabSwitch("certificates")}
                    className="liquid-tap w-full bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-6 py-4.5 rounded-full flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all box-border"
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
                          d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z"
                        />
                      </svg>
                      Achieved Certificates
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

                  <button
                    onClick={() => handleTabSwitch("history")}
                    className="liquid-tap w-full bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-6 py-4.5 rounded-full flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all box-border"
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
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Event Attended History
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

                  <button
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setPasswordTriggerRect({
                        left: rect.left,
                        top: rect.top,
                        width: rect.width,
                        height: rect.height,
                        borderRadius: "9999px",
                      });
                      setShowEditPassword(true);
                    }}
                    className={`liquid-tap w-full bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-6 py-4.5 rounded-full flex items-center justify-between font-semibold text-sm shadow-sm hover:border-amber-400/50 transition-all duration-300 box-border ${
                      showEditPassword
                        ? "opacity-0 scale-90 pointer-events-none"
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
                      Edit Password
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
                      className="liquid-tap w-full bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 px-6 py-4.5 rounded-full flex items-center justify-between font-semibold text-sm hover:bg-red-500/20 shadow-sm transition-all box-border"
                    >
                      <span className="flex items-center gap-3">
                        <svg
                          className="w-5 h-5 text-red-500"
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
                        Sign Out / Log Out (Testing Flow)
                      </span>
                      <svg
                        className="w-5 h-5 text-red-400"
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

            {/* TAB 4: NOTIFICATIONS */}
            {activeTab === "notifications" && (
              <div className="space-y-4 w-full">
                <div className="liquid-tap hidden lg:inline-flex items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
                  <FadingTitle
                    title="Notifications"
                    count={notifications.length}
                  />
                </div>

                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl shadow-sm transition-all w-full"
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-base text-slate-900 dark:text-slate-100">
                        {n.title}
                      </span>
                      <span className="text-xs font-bold text-amber-500">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {n.desc}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 5: EVENT HISTORY */}
            {activeTab === "history" && (
              <div className="space-y-4 w-full">
                <div className="liquid-tap hidden lg:inline-flex items-center bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
                  <FadingTitle
                    title="Event Attended History"
                    count={attendedHistory.length}
                  />
                </div>

                {attendedHistory.map((h) => (
                  <div
                    key={h.id}
                    className="p-5 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 rounded-3xl shadow-sm flex justify-between items-center transition-all w-full"
                  >
                    <div className="space-y-1">
                      <h4 className="font-bold text-lg text-slate-900 dark:text-white">
                        {h.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {h.club} • {h.date}
                      </p>
                    </div>
                    <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold px-3 py-1.5 rounded-full shadow-sm">
                      {h.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {/* TAB 6: DEDICATED CERTIFICATES PAGE */}
            {/* TAB 6: DEDICATED CERTIFICATES PAGE */}
            {activeTab === "certificates" && (
              <div className="space-y-4 w-full">
                {/* Desktop-only Title Pill */}
                <div className="liquid-tap hidden lg:inline-flex items-center gap-3 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 px-4 py-2 rounded-full shadow-sm mb-2">
                  <button
                    onClick={() => handleTabSwitch("profile")}
                    className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-700 dark:text-slate-200 shrink-0"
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
                  <FadingTitle
                    title="Achieved Certificates"
                    count={certificates.length}
                  />
                </div>

                {/* Glass Bubble Certificates Cards */}
                <div className="space-y-3.5 w-full">
                  {certificates.map((cert) => {
                    const isSelected = selectedCertificate?.id === cert.id;
                    return (
                      <div
                        key={cert.id}
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setCertificateTriggerRect({
                            left: rect.left,
                            top: rect.top,
                            width: rect.width,
                            height: rect.height,
                            borderRadius: "24px",
                          });
                          setSelectedCertificate(cert);
                        }}
                        className={`liquid-tap p-4 bg-white dark:bg-[#202225] border border-slate-200 dark:border-white/10 shadow-sm rounded-3xl flex items-center justify-between cursor-pointer hover:border-amber-400 transition-all duration-300 group box-border ${
                          isSelected
                            ? "opacity-0 scale-95 pointer-events-none"
                            : "opacity-100 scale-100"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0 pr-2">
                          <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 bg-slate-900 border border-white/10">
                            <img
                              src={cert.image}
                              alt={cert.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate group-hover:text-amber-500 transition-colors">
                              {cert.title}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                              {cert.event} • {cert.date}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-black text-slate-950 bg-amber-400 dark:bg-amber-400 px-3.5 py-1.5 rounded-full shrink-0 shadow-sm">
                          View
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* DESKTOP RIGHT WIDGET PANEL */}
      <aside className="hidden lg:flex flex-col w-80 fixed inset-y-0 right-0 bg-[#f9edc1] dark:bg-[#36393E] border-l border-amber-900/10 dark:border-white/5 p-6 z-40 space-y-6 overflow-y-auto">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-white mb-4">
            Recent Notifications
          </h3>
          <div className="space-y-3">
            {notifications.slice(0, 4).map((n) => (
              <div
                key={n.id}
                className="liquid-tap p-4 rounded-3xl bg-[#f9edc1] dark:bg-[#36393E] border border-black dark:border-white/20 text-xs space-y-1 cursor-pointer hover:border-amber-500 transition-colors"
              >
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {n.title}
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  {n.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* CERTIFICATE VIEWER MODAL (FLUID MORPH FROM CARD) */}
      <MorphModal
        isOpen={Boolean(selectedCertificate)}
        onClose={() => setSelectedCertificate(null)}
        triggerRect={certificateTriggerRect}
        maxWidth="max-w-lg"
        className="bg-[#f9edc1]/95 dark:bg-[#36393E]/90 backdrop-blur-2xl rounded-3xl border border-amber-900/15 dark:border-white/20 p-6 space-y-4"
      >
        {selectedCertificate && (
          <div>
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg">
                  {selectedCertificate.title}
                </h3>
                <p className="text-xs text-amber-500 font-bold">
                  {selectedCertificate.event} • Awarded on{" "}
                  {selectedCertificate.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCertificate(null)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-inner border border-black/10 dark:border-white/10 mt-4">
              <img
                src={selectedCertificate.image}
                alt={selectedCertificate.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="pt-4 flex gap-3">
              <a
                href={selectedCertificate.image}
                target="_blank"
                rel="noreferrer"
                className="liquid-tap flex-1 text-center bg-amber-400 dark:bg-amber-500 text-slate-950 font-bold py-3 rounded-full hover:bg-amber-500 dark:hover:bg-amber-400 transition-colors shadow-md text-sm flex items-center justify-center gap-2"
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
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Download / Open Full
              </a>
              <button
                type="button"
                onClick={() => setSelectedCertificate(null)}
                className="liquid-tap px-6 py-3 rounded-full bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-bold text-sm hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </MorphModal>

      {/* EDIT PASSWORD MODAL (FLUID MORPH FROM BUTTON) */}
      <MorphModal
        isOpen={showEditPassword}
        onClose={() => setShowEditPassword(false)}
        triggerRect={passwordTriggerRect}
        maxWidth="max-w-sm"
        className="bg-white/90 dark:bg-[#36393E]/90 backdrop-blur-xl rounded-3xl border border-white/60 dark:border-white/20 p-6 space-y-4"
      >
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
          <h3 className="font-bold text-lg">Change Password</h3>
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

          <div className="flex justify-between items-center pt-1">
            <a
              href="#"
              className="text-xs font-semibold text-amber-500 hover:underline"
            >
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            className="liquid-tap w-full bg-amber-400 dark:bg-amber-500 text-slate-950 font-bold py-3 rounded-full hover:bg-amber-500 dark:hover:bg-amber-400 transition-colors mt-2 cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </MorphModal>

      {/* APPLE LIQUID GLASS FLOATING MOBILE NAVIGATION BAR */}
      <div className="lg:hidden fixed bottom-5 left-0 right-0 z-50 flex justify-center pointer-events-none w-full px-5">
        <nav className="relative w-full max-w-xs pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-1.5 grid grid-cols-3 items-center rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_12px_32px_rgba(0,0,0,0.18)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_12px_32px_rgba(0,0,0,0.45)] overflow-hidden">
          {mobileActiveIndex !== -1 && (
            <div
              className="liquid-pill-slide absolute top-1.5 bottom-1.5 rounded-full bg-amber-400/90 dark:bg-amber-500/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_12px_rgba(245,158,11,0.35)] pointer-events-none"
              style={{
                width: "calc(33.333% - 4px)",
                left: `calc(${mobileActiveIndex * 33.333}% + 2px)`,
              }}
            />
          )}

          <button
            onClick={() => handleTabSwitch("feed", "mobile")}
            className={`liquid-tap relative z-10 flex items-center justify-center w-full py-2.5 rounded-full transition-colors duration-300 ${
              activeTab === "feed"
                ? "text-slate-950 font-bold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            aria-label="Feed Home"
          >
            <svg
              className="w-5 h-5"
              fill={activeTab === "feed" ? "currentColor" : "none"}
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
          </button>

          <button
            onClick={() => handleTabSwitch("announcements", "mobile")}
            className={`liquid-tap relative z-10 flex items-center justify-center w-full py-2.5 rounded-full transition-colors duration-300 ${
              activeTab === "announcements"
                ? "text-slate-950 font-bold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            aria-label="Announcements"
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
          </button>

          <button
            onClick={() => handleTabSwitch("profile", "mobile")}
            className={`liquid-tap relative z-10 flex items-center justify-center w-full py-2.5 rounded-full transition-colors duration-300 ${
              activeTab === "profile" || activeTab === "history"
                ? "text-slate-950 font-bold"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            aria-label="Profile"
          >
            <svg
              className="w-5 h-5"
              fill={
                activeTab === "profile" || activeTab === "history"
                  ? "currentColor"
                  : "none"
              }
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

    </div>
  );
};

export default StudentHome;
