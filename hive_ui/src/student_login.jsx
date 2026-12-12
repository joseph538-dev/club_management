import { useState, useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import { getInitialDarkMode, persistDarkMode } from "./utils/theme";

const StudentLogin = ({ onLoginSuccess }) => {
  const { login, signup } = useAuth();
  const [isSignUpMode, setIsSignUpMode] = useState(false);

  // Sign In fields
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  // Sign Up fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [registrationId, setRegistrationId] = useState("");
  const [department, setDepartment] = useState("Computer Science Engineering");
  const [portal, setPortal] = useState("STUDENT");

  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    persistDarkMode(isDarkMode);
  }, [isDarkMode]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      const data = await login(identifier.trim(), password, portal);
      if (onLoginSuccess) {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      console.error("Login error:", err);
      setErrorMessage(
        err.message ||
          "Invalid credentials. Please check your ID and password.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (signupPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password: signupPassword,
        password2: confirmPassword,
        role: "STUDENT",
        registration_id: registrationId.trim().toUpperCase(),
        department: department.trim(),
      };

      const data = await signup(payload);
      setSuccessMessage("Account created successfully! Logging you in...");
      if (onLoginSuccess) {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      console.error("Signup error:", err);
      setErrorMessage(
        err.message || "Registration failed. Please check the entered details.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Kept only to prefill development credentials; the backend still validates
  // the selected portal against the account's assigned role.
  const fillQuickLogin = (id, pass) => {
    const selectedPortal =
      id === "TCR24CS088"
        ? "STUDENT"
        : id === "TCR24CS024"
          ? "CLUB_ADMIN"
          : "STAFF";
    setIdentifier(id);
    setPassword(pass);
    setPortal(selectedPortal);
    setIsSignUpMode(false);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen flex bg-[#f9edc1] dark:bg-[#36393E] transition-colors duration-300 relative overflow-hidden">
      {/* THEME TOGGLE BUTTON */}
      <button
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="absolute top-6 right-6 z-50 p-3 rounded-full bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 text-slate-700 dark:text-amber-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] hover:scale-105 transition-all duration-200 cursor-pointer"
        aria-label="Toggle Dark Mode"
      >
        {isDarkMode ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
            />
          </svg>
        )}
      </button>

      {/* LEFT PANEL - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#f9edc1] dark:bg-[#36393E] p-12 flex-col justify-between relative overflow-hidden transition-colors duration-300">
        {/* Decorative Background Patterns & Ambient Glow */}
        <div
          className="absolute inset-0 opacity-[0.05] dark:opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(currentColor 0.5px, transparent 0.5px)",
            backgroundSize: "20px 20px",
            backgroundPosition: "0 0, 10px 10px",
          }}
        ></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-400/20 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/20 dark:bg-amber-500/10 rounded-full blur-3xl translate-x-[-30%] translate-y-[30%] pointer-events-none"></div>

        {/* TOP SECTION: Logo side-by-side & Heading */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <img
              src="/hive_logo.png"
              alt="Hive logo"
              className="h-10 w-auto object-contain drop-shadow-md"
            />
            <span className="text-slate-900 dark:text-white text-4xl font-black tracking-tight transition-colors">
              Hive
            </span>
          </div>
        </div>

        {/* MIDDLE SECTION */}
        <div className="relative z-10 flex-1 flex flex-col justify-center -translate-y-6">
          <h1 className="text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight max-w-lg transition-colors">
            Connect your campus. <br />
            Manage your{" "}
            <span className="text-amber-500 dark:text-amber-400">Hive</span>.
          </h1>

          <p className="mt-6 text-lg text-slate-600 dark:text-slate-300 max-w-md font-light leading-relaxed transition-colors border-l-4 border-amber-400 pl-5">
            The unified platform for college clubs—streamlining event
            permissions, venue tagging, and campus announcements.
          </p>

          {/* QUICK DEMO ROLES HELPER */}
          <div className="mt-8 p-4 rounded-2xl bg-white/30 dark:bg-white/[0.06] backdrop-blur-md border border-white/40 dark:border-white/10 max-w-md">
            <div className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-amber-400 mb-2 flex items-center gap-1.5">
              <span>⚡ Fast Demo Login Presets</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => fillQuickLogin("TCR24CS024", "password123")}
                className="p-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-amber-400/30"
              >
                🎓 Student / Club Admin
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  TCR24CS024
                </span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickLogin("TCR24CS088", "password123")}
                className="p-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-amber-400/30"
              >
                Student Portal
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  TCR24CS088
                </span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickLogin("FAC-CS-108", "password123")}
                className="p-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-amber-400/30"
              >
                👩‍🏫 Club Advisor
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  FAC-CS-108
                </span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickLogin("FAC-ME-204", "password123")}
                className="p-2 rounded-xl bg-cyan-400/20 hover:bg-cyan-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-cyan-400/30"
              >
                🏢 Venue Coordinator
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  FAC-ME-204
                </span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickLogin("FAC-EC-102", "password123")}
                className="p-2 rounded-xl bg-cyan-400/20 hover:bg-cyan-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-cyan-400/30"
              >
                🧑‍💼 Event In-Charge
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  FAC-EC-102
                </span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickLogin("HRD-001", "password123")}
                className="p-2 rounded-xl bg-emerald-400/20 hover:bg-emerald-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-emerald-400/30"
              >
                ✅ HRD Cell
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  HRD-001
                </span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickLogin("PRIN-ADM-001", "password123")}
                className="p-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-amber-400/30"
              >
                🏛️ Principal Portal
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  PRIN-ADM-001
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  fillQuickLogin("admin@college.edu", "adminpassword123")
                }
                className="p-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/40 text-slate-900 dark:text-white font-bold text-left transition-all cursor-pointer border border-amber-400/30"
              >
                ⚙️ College Admin
                <span className="block text-[10px] font-normal text-slate-600 dark:text-slate-300">
                  admin@college.edu
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Footer */}
        <div className="relative z-10 text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors">
          © {new Date().getFullYear()} Hive technologies. All rights reserved.
        </div>
      </div>

      {/* RIGHT PANEL - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-6 py-12 sm:px-12 xl:px-24 pt-20 lg:pt-12 bg-[#f9edc1] dark:bg-[#36393E] transition-colors duration-300 relative overflow-y-auto">
        {/* Ambient Glow behind Glass Card */}
        <div className="absolute w-80 h-80 bg-amber-400/20 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Mobile Header */}
        <div className="lg:hidden flex flex-col items-center mb-6 mt-2 relative z-10">
          <img
            src="/hive_logo.png"
            alt="Hive logo"
            className="h-14 w-auto object-contain mb-2 drop-shadow-sm"
          />
          <h2 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            Hive
          </h2>
        </div>

        {/* LIQUID GLASS FORM CONTAINER BOX */}
        <div className="mx-auto w-full max-w-sm lg:max-w-md relative z-10 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 p-8 sm:p-10 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_12px_32px_rgba(0,0,0,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_12px_32px_rgba(0,0,0,0.45)]">
          {/* TAB SWITCHER: SIGN IN / SIGN UP */}
          <div className="flex bg-slate-950/10 dark:bg-black/30 p-1 rounded-full mb-6 border border-white/20">
            <button
              type="button"
              onClick={() => {
                setIsSignUpMode(false);
                setErrorMessage("");
              }}
              className={`flex-1 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                !isSignUpMode
                  ? "bg-amber-400 text-slate-950 shadow-md scale-100"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSignUpMode(true);
                setErrorMessage("");
              }}
              className={`flex-1 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                isSignUpMode
                  ? "bg-amber-400 text-slate-950 shadow-md scale-100"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="mb-6 text-left">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white">
              {!isSignUpMode ? "Welcome Back" : "Join Hive"}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
              {!isSignUpMode
                ? "Enter your registration ID or email to access your portal."
                : "Fill in your details to create your verified student account."}
            </p>
          </div>

          {/* SIGN IN FORM */}
          {!isSignUpMode ? (
            <form className="space-y-5" onSubmit={handleLogin}>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-950/10 dark:bg-black/20 border border-white/20">
                {[["STUDENT", "Student"], ["CLUB_ADMIN", "Club Admin"], ["STAFF", "Staff"]].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => { setPortal(value); setErrorMessage(""); }}
                    className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${portal === value ? "bg-amber-400 text-slate-950 shadow-sm" : "text-slate-600 dark:text-slate-300"}`}
                  >
                    {label} Login
                  </button>
                ))}
              </div>
              <div>
                <label
                  htmlFor="identifier"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 ml-1"
                >
                  Registration ID / Email
                </label>
                <div>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    required
                    placeholder={portal === "STAFF" ? "e.g. FAC-CS-108" : portal === "STUDENT" ? "e.g. TCR24CS024" : "Your assigned club admin ID"}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="block w-full rounded-full border-0 py-3.5 px-5 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-amber-400 dark:focus:ring-amber-500 sm:text-sm transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2 ml-1 pr-1">
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </label>
                  <a
                    href="#"
                    className="text-xs font-bold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                  >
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
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full rounded-full border-0 py-3.5 px-5 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-amber-400 dark:focus:ring-amber-500 sm:text-sm transition-all outline-none"
                  />
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-center gap-2 text-center shadow-sm"
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1.75 1.75 0 004.3 19.5h15.4a1.75 1.75 0 001.51-2.64l-7.5-13a1.75 1.75 0 00-3.42 0z" />
                  </svg>
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold text-center">
                  {successMessage}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full justify-center items-center gap-2 rounded-full bg-amber-400 dark:bg-amber-500 px-5 py-4 text-sm font-black text-slate-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.35)] hover:bg-amber-500 dark:hover:bg-amber-400 active:scale-[0.98] transition-all duration-200 disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-slate-950"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span>Authenticating with Hive...</span>
                    </>
                  ) : (
                    `Sign In as ${portal === "STUDENT" ? "Student" : portal === "CLUB_ADMIN" ? "Club Admin" : "Staff"}`
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* SIGN UP FORM */
            <form className="space-y-4" onSubmit={handleSignUp}>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 ml-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Devan M."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-full border-0 py-2.5 px-4 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 sm:text-xs outline-none"
                />
              </div>

              <div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 ml-1">
                    Reg ID
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="TCR24CS024"
                    value={registrationId}
                    onChange={(e) => setRegistrationId(e.target.value)}
                    className="block w-full rounded-full border-0 py-2.5 px-4 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 sm:text-xs outline-none uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 ml-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="student@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-full border-0 py-2.5 px-4 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 sm:text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 ml-1">
                  Department
                </label>
                <input
                  type="text"
                  placeholder="Computer Science Engineering"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="block w-full rounded-full border-0 py-2.5 px-4 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 sm:text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 ml-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="block w-full rounded-full border-0 py-2.5 px-4 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 sm:text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 ml-1">
                    Confirm
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="block w-full rounded-full border-0 py-2.5 px-4 text-slate-950 dark:text-white bg-white/70 dark:bg-[#3A3D44]/70 shadow-inner ring-1 ring-inset ring-amber-900/10 dark:ring-white/10 sm:text-xs outline-none"
                  />
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-center gap-2 text-center shadow-sm"
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1.75 1.75 0 004.3 19.5h15.4a1.75 1.75 0 001.51-2.64l-7.5-13a1.75 1.75 0 00-3.42 0z" />
                  </svg>
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full justify-center items-center gap-2 rounded-full bg-amber-400 dark:bg-amber-500 px-5 py-3.5 text-sm font-black text-slate-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.35)] hover:bg-amber-500 dark:hover:bg-amber-400 active:scale-[0.98] transition-all duration-200 disabled:opacity-75 cursor-pointer"
                >
                  {isLoading ? "Creating Account..." : "Register as Student"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
