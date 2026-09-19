import React from 'react';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, isLoading, role } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9edc1] dark:bg-[#36393E]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-800 dark:text-amber-400 font-bold text-sm tracking-wider">
            Authenticating Hive Session...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null; // Will trigger login render
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9edc1] dark:bg-[#36393E] p-6">
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl p-8 rounded-3xl border border-white/60 dark:border-white/20 max-w-md text-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Access Restricted</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
            Your account ({user.name} - {role}) does not have permission to view this portal.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
