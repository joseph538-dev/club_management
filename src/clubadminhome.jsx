import React, { useState, useEffect, useRef } from 'react';
import MorphModal from './MorphModal';

const appLogo = '/hive_logo.png';
const clubProfilePic = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=200';

// Clean SVG Icon Renderers
const renderEventIcon = (type, className = "w-5 h-5 text-white") => {
  switch (type?.toLowerCase()) {
    case 'hackathon':
    case 'lightning':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case 'workshop':
    case 'robot':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h.01M15 9h.01" />
        </svg>
      );
    case 'conference':
    case 'globe':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      );
    case 'bootcamp':
    case 'terminal':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case 'design':
    case 'palette':
    default:
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      );
  }
};

const renderTagIcon = (tag, className = "w-3.5 h-3.5 shrink-0") => {
  switch (tag?.toLowerCase()) {
    case 'alert':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      );
    case 'schedule':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case 'resource':
    case 'link':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      );
    case 'important':
    case 'star':
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      );
    case 'notice':
    case 'info':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'venue':
    case 'location':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case 'results':
    case 'awards':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z" />
        </svg>
      );
    case 'software':
    case 'code':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      );
    case 'prep':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      );
    case 'brief':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    case 'keynote':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
        </svg>
      );
    case 'general':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 11l14-5v12L3 13v-2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10" />
        </svg>
      );
    default:
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      );
  }
};

const renderNotificationIcon = (type) => {
  switch (type) {
    case 'venue':
      return (
        <div className="w-8 h-8 rounded-full bg-cyan-500/15 text-cyan-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
      );
    case 'milestone':
      return (
        <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
      );
    case 'broadcast':
      return (
        <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 11l14-5v12L3 13v-2z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10" />
          </svg>
        </div>
      );
    case 'finance':
      return (
        <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      );
    case 'advisor':
    default:
      return (
        <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
      );
  }
};

const PinIcon = ({ className = "w-3.5 h-3.5 shrink-0" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v2a2 2 0 01-2 2h-1v7l2 2v1H6v-1l2-2v-7H7a2 2 0 01-2-2V5zM12 17v5" />
  </svg>
);

const renderReactionIcon = (key, className = "w-3 h-3 shrink-0") => {
  switch (key?.toLowerCase()) {
    case 'like':
    case 'thumbsup':
    case '👍':
      return (
        <svg className={`${className} text-amber-500`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
        </svg>
      );
    case 'fire':
    case 'hot':
    case '🔥':
      return (
        <svg className={`${className} text-orange-500`} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.527.82-1.124 2.007-1.47 3.328a6.544 6.544 0 00-.33 1.938A5.993 5.993 0 005 13a6 6 0 1012 0c0-1.442-.51-2.766-1.365-3.805-.333-.404-.712-.767-1.125-1.077a11.026 11.026 0 00-1.636-1.024 1.002 1.002 0 00-.479-.541z" clipRule="evenodd" />
        </svg>
      );
    case 'heart':
    case 'love':
    case '❤️':
      return (
        <svg className={`${className} text-rose-500`} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
        </svg>
      );
    case 'rocket':
    case 'launch':
    case '🚀':
      return (
        <svg className={`${className} text-purple-500`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
        </svg>
      );
    case 'check':
    case 'done':
    case '✅':
      return (
        <svg className={`${className} text-emerald-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'tool':
    case 'hardware':
    case '🛠️':
    case '🔧':
    default:
      return (
        <svg className={`${className} text-blue-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        </svg>
      );
  }
};

const tabWatermarkIcons = [
  {
    id: 'announcements',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 11l14-5v12L3 13v-2z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10" />
      </svg>
    )
  },
  {
    id: 'winners',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 21h8m-4-4v4m-5-10a5 5 0 0010 0V3H7v8zm10-5h2a3 3 0 013 3v1a3 3 0 01-3 3h-2M7 6H5a3 3 0 00-3 3v1a3 3 0 003 3h2" />
      </svg>
    )
  },
  {
    id: 'register-form',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4m-6-4h6m-6 8h6" />
      </svg>
    )
  },
  {
    id: 'post',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    )
  },
  {
    id: 'report',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )
  },
  {
    id: 'attendance',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 7V5a2 2 0 012-2h2m12 0h2a2 2 0 012 2v2m0 10v2a2 2 0 01-2 2h-2m-12 0H5a2 2 0 01-2-2v-2m4-5l3 3 6-6" />
      </svg>
    )
  },
  {
    id: 'history',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  },
  {
    id: 'profile',
    renderIcon: (className = "w-full h-full") => (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    )
  }
];

const broadcastTemplates = [
  { label: 'Problem Statements', tag: 'Alert', text: 'Hackathon problem statements are officially unlocked! All teams may now begin working on their repositories in Auditorium 1.' },
  { label: '1 Hour Submission Warning', tag: 'Schedule', text: 'Final submission deadline is in 1 hour! Please commit your code, submit your repository link, and upload your demo deck.' },
  { label: 'Food & Refreshments', tag: 'General', text: 'Lunch & refreshments are now being served in Dining Hall 2. Please show your participant ID badge at the counter.' },
  { label: 'Wi-Fi & Tokens', tag: 'Resource', text: 'Campus Wi-Fi credentials: SSID "Hive-Campus-5G", Password available at the registration desk tokens.' },
  { label: 'Venue Update', tag: 'Venue', text: 'Please note the upcoming keynote and evaluation session has relocated to Seminar Hall B (First Floor).' }
];

const initialEventsData = [
  {
    id: 'hackhive-2026',
    title: 'HackHive 2026',
    subtitle: 'Annual 24hr Campus Hackathon',
    category: 'Hackathon',
    iconType: 'lightning',
    status: 'Live',
    participantsCount: 142,
    unreadCount: 0,
    gradient: 'from-amber-900 via-orange-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Yesterday, 10:30 AM',
        date: 'Yesterday',
        tag: 'Important',
        pinned: true,
        message: 'Welcome all 142 registered teams to HackHive 2026! Please ensure all team members have joined the official Discord server using discord.gg/hackhive2026 and finished team verification.',
        reactions: { like: 58, rocket: 44, heart: 26 }
      },
      {
        id: 2,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Today, 9:00 AM',
        date: 'Today',
        tag: 'Alert',
        pinned: false,
        message: 'Hackathon problem statements will be officially unlocked at 11:00 AM in the Main Auditorium. Please assemble 15 minutes before the opening briefing!',
        reactions: { fire: 39, like: 18 }
      },
      {
        id: 3,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Today, 11:30 AM',
        date: 'Today',
        tag: 'Resource',
        pinned: false,
        message: 'API keys, dataset access links, and GitHub classroom template repositories are now live on the resources portal.',
        reactions: { check: 31, tool: 25 }
      }
    ]
  },
  {
    id: 'robowars-2026',
    title: 'RoboWars Workshop',
    subtitle: 'Combat Robotics & Embedded Design',
    category: 'Workshop',
    iconType: 'robot',
    status: 'Upcoming',
    participantsCount: 88,
    unreadCount: 0,
    gradient: 'from-blue-950 via-slate-900 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Aug 28, 2:00 PM',
        date: 'Aug 28',
        tag: 'Notice',
        pinned: true,
        message: 'Hardware component kits (motors, chassis, ESP32 microcontrollers) will be distributed at CS Lab 1 at 1:30 PM. Please bring your college ID card.',
        reactions: { tool: 24, like: 36 }
      },
      {
        id: 2,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Yesterday, 4:45 PM',
        date: 'Yesterday',
        tag: 'Software',
        pinned: false,
        message: 'Please install Arduino IDE v2.2 and CP210x USB Drivers on your laptops prior to attending the hands-on session tomorrow.',
        reactions: { check: 41, like: 15 }
      }
    ]
  },
  {
    id: 'web3-summit',
    title: 'Web3 & AI Summit',
    subtitle: 'Decentralized Apps & LLM Agents',
    category: 'Conference',
    iconType: 'globe',
    status: 'Conducted',
    conductedDate: 'Aug 15 - 16, 2026',
    conductedTimestamp: 1786960000000,
    venue: 'Main Auditorium & CS Lab 3',
    participantsCount: 215,
    attendeesCount: 204,
    rating: 4.9,
    certificatesIssued: 204,
    summary: 'Two-day flagship conference covering autonomous AI agents on decentralized networks. Featured keynotes from industry pioneers, live hack demos, and verified credential issuance for 204 attendees.',
    highlights: [
      'Keynote by Dr. Sarah Jenkins (Polygon Labs)',
      'Smart Contract Security Live Audit Battle',
      'Over 35 working decentralized prototypes submitted'
    ],
    winners: [
      { rank: '1st Place', team: 'BlockForge', project: 'Zero-Knowledge Credential Issuer', prize: '₹25,000' },
      { rank: '2nd Place', team: 'AetherAI', project: 'Autonomous DeFi Agent Swarm', prize: '₹15,000' },
      { rank: '3rd Place', team: 'PolygonPulse', project: 'On-Chain Campus Voting System', prize: '₹10,000' }
    ],
    unreadCount: 0,
    gradient: 'from-purple-950 via-indigo-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Aug 15, 11:00 AM',
        date: 'Aug 15',
        tag: 'Keynote',
        pinned: true,
        message: 'Keynote Speaker Announcement: Dr. Sarah Jenkins from Polygon Labs will deliver an exclusive session on Autonomous AI Agents on Decentralized Networks.',
        reactions: { rocket: 67, heart: 52 }
      },
      {
        id: 2,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'Aug 16, 4:30 PM',
        date: 'Aug 16',
        tag: 'Results',
        pinned: false,
        message: 'Valedictory ceremony concluded! Verified blockchain participation certificates have been dispatched to all 204 attendees.',
        reactions: { like: 82, check: 64 }
      }
    ]
  },
  {
    id: 'iot-robotics-summit',
    title: 'IoT & Embedded Robotics Expo',
    subtitle: 'Hands-on Telemetry & Autonomous Hardware',
    category: 'Workshop',
    iconType: 'robot',
    status: 'Conducted',
    conductedDate: 'July 10 - 11, 2026',
    conductedTimestamp: 1783850000000,
    venue: 'Mechanical Seminar Hall & CS Lab 1',
    participantsCount: 160,
    attendeesCount: 152,
    rating: 4.8,
    certificatesIssued: 152,
    summary: 'Hands-on embedded systems and robotics sprint. Students built custom PCB circuits and programmed ESP32 telemetry nodes in real-time.',
    highlights: [
      '40 hardware development kits distributed',
      'Hands-on live obstacle navigation course',
      'Guest evaluation & critique from ISRO scientist'
    ],
    winners: [
      { rank: 'Best Hardware Hack', team: 'RoboKnights', project: 'Autonomous Quadruped Scout Robot', prize: '₹15,000' },
      { rank: 'Best Embedded UI', team: 'PulseSensors', project: 'LoRa-based Disaster Early Warning Mesh', prize: '₹10,000' }
    ],
    unreadCount: 0,
    gradient: 'from-cyan-950 via-blue-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'July 10, 10:00 AM',
        date: 'July 10',
        tag: 'Welcome',
        pinned: true,
        message: 'Welcome to the IoT & Embedded Robotics Expo! Hardware toolkits are available for collection at Bench 4.',
        reactions: { check: 34 }
      },
      {
        id: 2,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: 'July 11, 5:00 PM',
        date: 'July 11',
        tag: 'Results',
        pinned: false,
        message: 'Final track evaluations complete! Congratulations to RoboKnights and PulseSensors for winning top honors.',
        reactions: { rocket: 48, like: 29 }
      }
    ]
  },
  {
    id: 'linux-bootcamp',
    title: 'Linux Kernel Bootcamp',
    subtitle: 'Hands-on System Programming',
    category: 'Bootcamp',
    iconType: 'terminal',
    status: 'Live',
    participantsCount: 64,
    unreadCount: 0,
    gradient: 'from-emerald-950 via-teal-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: '2 days ago',
        date: 'Sept 02',
        tag: 'Prep',
        pinned: false,
        message: 'VirtualBox / UTM machine images with Linux 6.8 kernel source code are ready for download. Please ensure at least 20GB free storage.',
        reactions: { tool: 19, check: 28 }
      }
    ]
  },
  {
    id: 'designathon-2026',
    title: 'Designathon 2.0',
    subtitle: 'UI/UX & Product Design Sprint',
    category: 'Design',
    iconType: 'palette',
    status: 'Upcoming',
    participantsCount: 95,
    unreadCount: 0,
    gradient: 'from-rose-950 via-red-950 to-neutral-950',
    announcements: [
      {
        id: 1,
        sender: 'IEEE Club Admin',
        role: 'Host',
        time: '3 days ago',
        date: 'Sept 01',
        tag: 'Brief',
        pinned: true,
        message: 'Figma workspace invitations have been dispatched to all registered participants. The design brief and industry criteria will be unlocked at kickoff!',
        reactions: { heart: 38, check: 22 }
      }
    ]
  }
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
          transition: 'opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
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

const ClubAdminHome = ({ onCreateEvent, student, onLogout }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('announcements');
  const [slideDirection, setSlideDirection] = useState('animate-slide-right');
  const [pageAnimation, setPageAnimation] = useState('animate-page-from-right');

  const TAB_ORDER = ['announcements', 'winners', 'register-form', 'post', 'report', 'attendance', 'history', 'profile'];

  const TAB_TITLES = {
    'announcements': 'Announcement',
    'winners': 'Winner Selection',
    'register-form': 'Registration Forms',
    'post': 'Campus Feed Posts',
    'report': 'Event Analytics & Reports',
    'attendance': 'Attendance Check-In',
    'history': 'Event History',
    'profile': 'Club Profile'
  };

  const handleTabSwitch = (newTabId, context) => {
    if (newTabId === activeTab) {
      setSelectedEventId(null);
      setMobileShowChat(false);
      setSlideDirection('animate-slide-left');
      return;
    }

    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(newTabId);
    const isMobile = context
      ? context === 'mobile'
      : (typeof window !== 'undefined' ? window.innerWidth < 768 : false);

    if (isMobile) {
      // Phone mode: horizontal left & right move animation
      if (nextIdx >= prevIdx) {
        setPageAnimation('animate-page-from-right');
      } else {
        setPageAnimation('animate-page-from-left');
      }
    } else {
      // Desktop mode: vertical up & down move animation
      if (nextIdx >= prevIdx) {
        setPageAnimation('animate-page-from-bottom');
      } else {
        setPageAnimation('animate-page-from-top');
      }
    }

    setActiveTab(newTabId);
    setSelectedEventId(null);
    setMobileShowChat(false);
    setSlideDirection('animate-slide-left');
  };

  // Multi-Event Announcements State
  const [events, setEvents] = useState(initialEventsData);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Tag & Feed Features State
  const [activeTagFilter, setActiveTagFilter] = useState('All');
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [showTemplatesMenu, setShowTemplatesMenu] = useState(false);
  const [showTagMenu, setShowTagMenu] = useState(false);
  const [showCustomTagInput, setShowCustomTagInput] = useState(false);
  const [customTagValue, setCustomTagValue] = useState('');

  // Inline Message Editing & Copy State
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingMessageText, setEditingMessageText] = useState('');
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  // Type Bar State
  const [announcementText, setAnnouncementText] = useState('');
  const [selectedTag, setSelectedTag] = useState('General');
  const [isPinned, setIsPinned] = useState(false);
  const messagesEndRef = useRef(null);
  const chatTextareaRef = useRef(null);
  const mobileDownbarRef = useRef(null);
  const mobileNavBtnRefs = useRef([]);

  // Available Tags Palette
  const [allTags, setAllTags] = useState([
    { label: 'General', type: 'general', color: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700' },
    { label: 'Alert', type: 'alert', color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-300 dark:border-red-800' },
    { label: 'Schedule', type: 'schedule', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-800' },
    { label: 'Resource', type: 'resource', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800' },
    { label: 'Important', type: 'important', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800' },
    { label: 'Venue', type: 'venue', color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-300 dark:border-cyan-800' },
    { label: 'Results', type: 'results', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-300 dark:border-purple-800' }
  ]);

  // Quick Create Event Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createModalTriggerRect, setCreateModalTriggerRect] = useState(null);
  const [newEventForm, setNewEventForm] = useState({
    title: '',
    subtitle: '',
    category: 'Hackathon',
    iconType: 'lightning',
    participantsCount: 50,
    initialAnnouncement: ''
  });

  // Profile Settings & Change Password Modal State
  const [adminProfilePic, setAdminProfilePic] = useState(clubProfilePic);
  const profilePicInputRef = useRef(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordTriggerRect, setPasswordTriggerRect] = useState(null);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });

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
      setPasswordStatus({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    setPasswordStatus({ type: 'success', message: 'Password updated successfully!' });
    setTimeout(() => {
      setShowChangePassword(false);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordStatus({ type: '', message: '' });
    }, 1200);
  };

  // Notifications State & Modal
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notificationTriggerRect, setNotificationTriggerRect] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      type: 'venue',
      title: 'Auditorium Hall A Approved',
      message: 'Faculty Administration approved your venue booking request for Web3 & AI Summit.',
      time: '10m ago',
      unread: true,
      category: 'Venue'
    },
    {
      id: 'notif-2',
      type: 'milestone',
      title: 'Registration Milestone: 215 Participants',
      message: 'Web3 & AI Summit crossed the 200 participants milestone! Early registrations closed.',
      time: '45m ago',
      unread: true,
      category: 'Milestone'
    },
    {
      id: 'notif-3',
      type: 'broadcast',
      title: 'Broadcast Delivered Successfully',
      message: "'Keynote Speaker Announcement' delivered to 215 students via Hive push notification.",
      time: '2h ago',
      unread: false,
      category: 'Broadcast'
    },
    {
      id: 'notif-4',
      type: 'finance',
      title: 'Budget Allocation Credited',
      message: 'Student Affairs disbursed ₹15,000 sponsorship grant for HackCon 2026 kits & swag.',
      time: '5h ago',
      unread: false,
      category: 'Finance'
    },
    {
      id: 'notif-5',
      type: 'advisor',
      title: 'Faculty Advisor Endorsement',
      message: 'Dr. Ramanathan reviewed and endorsed the RoboSprint 2026 rulebook and schedule.',
      time: '1d ago',
      unread: false,
      category: 'Advisory'
    }
  ]);

  const unreadNotifsCount = notifications.filter(n => n.unread).length;

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const toggleNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: !n.unread } : n));
  };

  const handleOpenNotifications = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setNotificationTriggerRect({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: '9999px'
    });
    setShowNotificationsModal(true);
  };

  // ALL 6 NAVIGATION TABS
  const navItemsLeft = [
    {
      id: 'announcements',
      label: 'Announcement',
      badge: `${events.reduce((acc, evt) => acc + evt.announcements.length, 0)}`,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 11l14-5v12L3 13v-2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10" />
        </svg>
      )
    },
    {
      id: 'winners',
      label: 'Winner Selection',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M8 21h8m-4-4v4m-5-10a5 5 0 0010 0V3H7v8zm10-5h2a3 3 0 013 3v1a3 3 0 01-3 3h-2M7 6H5a3 3 0 00-3 3v1a3 3 0 003 3h2" />
        </svg>
      )
    },
    {
      id: 'register-form',
      label: 'Register Form',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4m-6-4h6m-6 8h6" />
        </svg>
      )
    }
  ];

  const navItemsRight = [
    {
      id: 'post',
      label: 'Post',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      )
    },
    {
      id: 'report',
      label: 'Event Report',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },
    {
      id: 'attendance',
      label: 'Attendance',
      badge: null,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 7V5a2 2 0 012-2h2m12 0h2a2 2 0 012 2v2m0 10v2a2 2 0 01-2 2h-2m-12 0H5a2 2 0 01-2-2v-2m4-5l3 3 6-6" />
        </svg>
      )
    },
    {
      id: 'history',
      label: 'Event History',
      badge: `${events.filter(e => e.status === 'Conducted' || e.status === 'Completed').length}`,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    }
  ];

  const allNavItems = [...navItemsLeft, ...navItemsRight];

  const desktopActiveIndex = allNavItems.findIndex((i) => i.id === activeTab);
  const mobileActiveIndex = allNavItems.findIndex((i) => i.id === activeTab);

  // Default coordinate offsets for all 7 tabs across the split downbars
  const MOBILE_TAB_OFFSETS = [6, 48, 90, 198, 238, 278, 318];
  const [mobileIndicatorLeft, setMobileIndicatorLeft] = useState(() => {
    const idx = allNavItems.findIndex((i) => i.id === activeTab);
    return idx >= 0 && idx < MOBILE_TAB_OFFSETS.length ? MOBILE_TAB_OFFSETS[idx] : 6;
  });
  const [mobileIndicatorWidth, setMobileIndicatorWidth] = useState(36);

  useEffect(() => {
    const updatePosition = () => {
      const idx = allNavItems.findIndex((i) => i.id === activeTab);
      if (idx !== -1 && idx < allNavItems.length) {
        const btn = mobileNavBtnRefs.current[idx];
        const bar = mobileDownbarRef.current;
        if (btn && bar) {
          const btnRect = btn.getBoundingClientRect();
          const barRect = bar.getBoundingClientRect();
          setMobileIndicatorLeft(btnRect.left - barRect.left);
          setMobileIndicatorWidth(btnRect.width);
        } else if (idx < MOBILE_TAB_OFFSETS.length) {
          setMobileIndicatorLeft(MOBILE_TAB_OFFSETS[idx]);
        }
      }
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    return () => window.removeEventListener('resize', updatePosition);
  }, [activeTab]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const activeEvent = selectedEventId ? (events.find((e) => e.id === selectedEventId) || null) : null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedEventId, activeEvent?.announcements?.length]);

  // Dynamic Auto-Grow Textarea (Up & Down only, according to text content)
  const resizeChatTextarea = () => {
    const textarea = chatTextareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    const minHeight = 36;
    const maxHeight = 160;
    const nextHeight = Math.min(Math.max(textarea.scrollHeight, minHeight), maxHeight);
    textarea.style.height = `${nextHeight}px`;
  };

  useEffect(() => {
    resizeChatTextarea();
  }, [announcementText]);

  const handleAnnouncementChange = (e) => {
    setAnnouncementText(e.target.value);
    const textarea = e.target;
    textarea.style.height = 'auto';
    const nextHeight = Math.min(Math.max(textarea.scrollHeight, 36), 160);
    textarea.style.height = `${nextHeight}px`;
  };

  // Send announcement handler
  const handleSendAnnouncement = (e) => {
    if (e) e.preventDefault();
    const trimmed = announcementText.trim();
    if (!trimmed || !selectedEventId) return;

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg = {
      id: Date.now(),
      sender: 'IEEE Club Admin',
      role: 'Host',
      time: `Today, ${timeString}`,
      date: 'Today',
      tag: selectedTag,
      pinned: isPinned,
      message: trimmed,
      reactions: { like: 1 }
    };

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === selectedEventId) {
          return {
            ...evt,
            announcements: [...evt.announcements, newMsg]
          };
        }
        return evt;
      })
    );

    setAnnouncementText('');
    setIsPinned(false);
    if (chatTextareaRef.current) {
      chatTextareaRef.current.style.height = '36px';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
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
            announcements: evt.announcements.filter((m) => m.id !== msgId)
          };
        }
        return evt;
      })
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
              m.id === msgId ? { ...m, pinned: !m.pinned } : m
            )
          };
        }
        return evt;
      })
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
                    [reactionKey]: currentCount + 1
                  }
                };
              }
              return m;
            })
          };
        }
        return evt;
      })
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
              m.id === msgId ? { ...m, message: editingMessageText.trim() } : m
            )
          };
        }
        return evt;
      })
    );
    setEditingMessageId(null);
    setEditingMessageText('');
  };

  // Add Custom Tag
  const handleAddCustomTag = (e) => {
    e.preventDefault();
    const cleanTag = customTagValue.trim();
    if (!cleanTag) return;

    if (!allTags.some((t) => t.label.toLowerCase() === cleanTag.toLowerCase())) {
      const newTagObj = {
        label: cleanTag,
        type: cleanTag.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800'
      };
      setAllTags((prev) => [...prev, newTagObj]);
    }
    setSelectedTag(cleanTag);
    setCustomTagValue('');
    setShowCustomTagInput(false);
  };

  // Apply Quick Template
  const handleApplyTemplate = (tpl) => {
    setAnnouncementText(tpl.text);
    setSelectedTag(tpl.tag);
    setShowTemplatesMenu(false);
  };

  // Create Event Channel
  const handleCreateNewEvent = (e) => {
    e.preventDefault();
    if (!newEventForm.title.trim()) return;

    const newId = newEventForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const createdEvent = {
      id: newId,
      title: newEventForm.title.trim(),
      subtitle: newEventForm.subtitle.trim() || 'Club Event Channel',
      category: newEventForm.category,
      iconType: newEventForm.iconType || 'lightning',
      status: 'Live',
      participantsCount: Number(newEventForm.participantsCount) || 1,
      unreadCount: 0,
      gradient: 'from-amber-900 via-orange-950 to-neutral-950',
      announcements: newEventForm.initialAnnouncement.trim()
        ? [
            {
              id: Date.now(),
              sender: 'IEEE Club Admin',
              role: 'Host',
              time: 'Today, Just now',
              date: 'Today',
              tag: 'Important',
              pinned: true,
              message: newEventForm.initialAnnouncement.trim(),
              reactions: { rocket: 5 }
            }
          ]
        : []
    };

    setEvents((prev) => [createdEvent, ...prev]);
    setSlideDirection('animate-slide-right');
    setSelectedEventId(newId);
    setMobileShowChat(true);
    setShowCreateModal(false);
    setNewEventForm({
      title: '',
      subtitle: '',
      category: 'Hackathon',
      iconType: 'lightning',
      participantsCount: 50,
      initialAnnouncement: ''
    });
  };

  // Status Priority: 1. Live, 2. Upcoming/Open, 3. Conducted/Completed
  const getEventStatusPriority = (status) => {
    if (status === 'Live') return 1;
    if (status === 'Upcoming' || status === 'Open') return 2;
    if (status === 'Conducted' || status === 'Completed') return 3;
    return 4;
  };

  // Filter & Sort events: Live first, then upcoming, then conducted
  const filteredEvents = events
    .filter((evt) => {
      const matchesSearch =
        evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.announcements.some((m) => m.message.toLowerCase().includes(searchQuery.toLowerCase()));

      if (activeTab === 'history') {
        return (evt.status === 'Conducted' || evt.status === 'Completed') && matchesSearch;
      }
      return matchesSearch;
    })
    .sort((a, b) => {
      if (activeTab === 'history') {
        return (b.conductedTimestamp || 0) - (a.conductedTimestamp || 0);
      }
      const pA = getEventStatusPriority(a.status);
      const pB = getEventStatusPriority(b.status);
      if (pA !== pB) return pA - pB;
      return 0;
    });

  // Filter announcements by in-chat search query
  const displayedAnnouncements = (activeEvent?.announcements || []).filter((msg) => {
    const matchesChatSearch = !chatSearchQuery.trim() || msg.message.toLowerCase().includes(chatSearchQuery.toLowerCase()) || msg.sender.toLowerCase().includes(chatSearchQuery.toLowerCase());
    return matchesChatSearch;
  });

  // Helper to check if event announcement chat stream is currently open
  const isChatOpen = activeTab === 'announcements' && Boolean(selectedEventId);

  // Lock outer window scroll when chat view is active, ensuring only 1 clean scrollbar exists
  useEffect(() => {
    if (isChatOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isChatOpen]);

  // Reusable Events List View for all sidebar options (Stable cards, identical subtext, fading title)
  const renderEventsListView = (title) => {
    const conductedCount = events.filter((e) => e.status === 'Conducted' || e.status === 'Completed').length;
    return (
      <div key="clubadmin-shared-events-list" className="space-y-4 w-full">
        {/* Floating Header Pill */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-white/35 dark:bg-[#181a20]/50 backdrop-blur-[7px] backdrop-saturate-150 border border-white/55 dark:border-white/10 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),0_8px_24px_rgba(0,0,0,0.3)] self-start transition-all duration-300">
            <FadingTitle title={title} count={activeTab === 'history' ? conductedCount : events.length} />
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder={activeTab === 'history' ? "Search conducted events..." : "Search events..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-7 py-2 bg-white/35 dark:bg-[#181a20]/50 backdrop-blur-[7px] border border-white/55 dark:border-white/10 rounded-full text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)] dark:shadow-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Event History Archive Banner */}
        {activeTab === 'history' && (
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-400/10 dark:bg-amber-400/5 border border-amber-400/25 text-xs text-amber-700 dark:text-amber-300 animate-title-fade">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="font-bold leading-tight text-slate-900 dark:text-white">Conducted Events Archive</p>
              <p className="text-[11px] opacity-80 mt-0.5">Explore completed events, final attendee turnout records, winner podiums, and verified credentials.</p>
            </div>
          </div>
        )}

        {/* Event Cards List */}
        <div className="space-y-3 w-full">
          {filteredEvents.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white/35 dark:bg-[#181a20]/50 backdrop-blur-[7px] rounded-3xl border border-white/55 dark:border-white/10 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="font-bold text-sm text-slate-700 dark:text-slate-200">
                {activeTab === 'history' ? "No conducted events found" : "No events found"}
              </p>
              <p className="text-xs text-slate-500 mt-1">Try changing your search keywords.</p>
            </div>
          ) : (
            filteredEvents.map((evt, idx) => {
              const isLive = evt.status === 'Live';
              const isConducted = evt.status === 'Conducted' || evt.status === 'Completed';

              return (
                <button
                  key={evt.id}
                  style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                  onClick={() => {
                    setSlideDirection('animate-slide-right');
                    setSelectedEventId(evt.id);
                    if (activeTab === 'announcements') {
                      setActiveTagFilter('All');
                      setChatSearchQuery('');
                    }
                  }}
                  className={`group w-full text-left p-5 rounded-3xl bg-white/35 dark:bg-[#181a20]/50 backdrop-blur-[6px] backdrop-saturate-150 border transition-all duration-150 box-border cursor-pointer relative flex items-center justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),0_8px_24px_rgba(0,0,0,0.3)] active:scale-[0.99] animate-card-cascade ${
                    isLive
                      ? 'border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.18)] hover:border-amber-400'
                      : isConducted
                      ? 'border-slate-300/60 dark:border-white/10 hover:border-emerald-400/70 hover:shadow-[0_4px_20px_rgba(16,185,129,0.15)]'
                      : 'border-white/55 dark:border-white/10 hover:border-amber-400/70 hover:shadow-[0_4px_20px_rgba(245,158,11,0.15)]'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1 pr-4">
                    {/* Darker Profile Pic Badge with Border */}
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${evt.gradient} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition-transform border border-white/20 dark:border-white/10 ring-2 ring-black/10 dark:ring-black/40`}>
                      {renderEventIcon(evt.iconType || evt.category, "w-6 h-6 text-white")}
                    </div>

                    <div className="space-y-1 overflow-hidden min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                          {evt.category}
                        </span>

                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          • {isConducted && evt.attendeesCount ? `${evt.attendeesCount} Attended` : `${evt.participantsCount} Registered`}
                          {isConducted && evt.winners?.[0]?.team ? ` • 🏆 ${evt.winners[0].team}` : ''}
                        </span>

                        {isLive && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Live
                          </span>
                        )}

                        {isConducted && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-200/70 dark:bg-white/10 px-2 py-0.5 rounded-full border border-slate-300/60 dark:border-white/10">
                            <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                            {evt.conductedDate ? `Conducted • ${evt.conductedDate}` : 'Conducted'}
                          </span>
                        )}

                        {!isLive && !isConducted && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-400/15 px-2 py-0.5 rounded-full border border-amber-400/25">
                            Upcoming
                          </span>
                        )}
                      </div>

                      <div className="font-black text-slate-900 dark:text-white text-base sm:text-lg truncate group-hover:text-amber-500 transition-colors">
                        {evt.title}
                      </div>
                    </div>
                  </div>

                  {/* Right side Open action & stats */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs sm:text-sm font-bold transition-colors ${
                      isConducted ? 'text-emerald-500 group-hover:text-emerald-400' : 'text-amber-500 group-hover:text-amber-400'
                    }`}>
                      {activeTab === 'history' ? 'Details' : 'Open'}
                    </span>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      isLive
                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30'
                        : isConducted
                        ? 'bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-slate-950 group-hover:shadow-md group-hover:shadow-emerald-500/30'
                        : 'bg-black/5 dark:bg-white/10 text-slate-400 group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:shadow-md group-hover:shadow-amber-400/20'
                    }`}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // Reusable Event Detail Header with Back Button for all tabs
  const renderEventDetailHeader = (badgeLabel) => (
    <div className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-3xl bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] mb-6 transform-gpu">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => {
            setSlideDirection('animate-slide-left');
            setSelectedEventId(null);
          }}
          className="liquid-tap p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-700 dark:text-white shrink-0 cursor-pointer"
          title="Back to Events"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${activeEvent?.gradient || 'from-amber-600 to-orange-600'} flex items-center justify-center shadow-md shrink-0 border border-white/20 dark:border-white/10`}>
          {renderEventIcon(activeEvent?.iconType || activeEvent?.category || 'lightning', "w-4 h-4 text-white")}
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
            IEEE Student Branch • {activeEvent?.participantsCount} Registered Students
          </p>
        </div>
      </div>

      <button
        onClick={() => {
          setSlideDirection('animate-slide-left');
          setSelectedEventId(null);
        }}
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
        <span>Back to Events</span>
      </button>
    </div>
  );

  return (
    <div className={`w-full bg-[#f9edc1] dark:bg-[#2a2d32] text-slate-900 dark:text-white transition-colors duration-300 p-3 sm:p-4 font-sans ${
      isChatOpen ? 'h-screen overflow-hidden' : 'min-h-screen'
    }`}>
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
          transition: left 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88), width 0.38s cubic-bezier(0.5, 1.6, 0.3, 0.88);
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
          background: rgba(255, 255, 255, 0.40);
          backdrop-filter: blur(8px) saturate(160%);
          -webkit-backdrop-filter: blur(8px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.60);
          box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.70), 0 8px 28px -4px rgba(0, 0, 0, 0.12);
        }

        .dark .glass-card {
          background: rgba(24, 27, 33, 0.55);
          backdrop-filter: blur(8px) saturate(160%);
          -webkit-backdrop-filter: blur(8px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), 0 8px 28px -4px rgba(0, 0, 0, 0.35);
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

      {/* AMBIENT YELLOW WATERMARK BACKGROUND ICON WITH CROSS-FADE */}
      <div className={`fixed inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden select-none transition-all duration-300 ${
        isCollapsed ? 'md:left-20' : 'md:left-64'
      }`}>
        {/* Soft ambient yellow blur glow */}
        <div className="absolute w-[500px] sm:w-[650px] h-[500px] sm:h-[650px] bg-amber-400/[0.12] dark:bg-amber-400/[0.08] rounded-full blur-3xl pointer-events-none transition-opacity duration-700" />
        
        {tabWatermarkIcons.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <div
              key={tab.id}
              className={`absolute flex items-center justify-center transition-all duration-700 ease-in-out text-amber-500/50 dark:text-amber-400/40 ${
                isActive
                  ? 'opacity-100 scale-100 rotate-0'
                  : 'opacity-0 scale-75 -rotate-12 pointer-events-none'
              }`}
            >
              <div className="w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] md:w-[540px] md:h-[540px] flex items-center justify-center">
                {tab.renderIcon("w-full h-full drop-shadow-[0_0_35px_rgba(245,158,11,0.35)]")}
              </div>
            </div>
          );
        })}
      </div>

      {/* TOP HEADER BAR */}
      <header className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none">
        {/* BRAND LOGO PILL (IPHONE LIQUID GLASS) */}
        <div
          className={`pointer-events-auto bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 h-11 rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] flex items-center transition-all duration-300 ease-in-out transform-gpu ${
            isCollapsed
              ? 'md:w-14 md:justify-center md:px-0 px-3.5 gap-2.5'
              : 'md:w-60 md:justify-between md:px-3.5 px-3.5 gap-2.5'
          }`}
        >
          {/* Desktop Collapsed View: Centered Hamburger Toggle */}
          {isCollapsed && (
            <button
              onClick={() => setIsCollapsed(false)}
              className="hidden md:flex text-slate-700 dark:text-slate-200 hover:text-amber-500 transition-colors cursor-pointer w-full h-full items-center justify-center"
              title="Expand Sidebar"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          {/* Desktop Expanded & Mobile View: Full Content */}
          <div className={`items-center gap-2.5 min-w-0 ${isCollapsed ? 'flex md:hidden' : 'flex'}`}>
            <button
              onClick={() => setIsCollapsed(true)}
              className="hidden md:flex text-slate-700 dark:text-slate-200 hover:text-amber-500 transition-colors cursor-pointer p-0.5 items-center justify-center shrink-0"
              title="Collapse Sidebar"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <img src={appLogo} alt="Hive" className="w-6 h-6 object-contain shrink-0" />
            <span className="font-black text-base md:text-lg tracking-tight text-slate-900 dark:text-white truncate">
              Hive
            </span>
          </div>

          {/* CLUB ADMIN BADGE (hidden when collapsed on desktop) */}
          <span
            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/30 shrink-0 ${
              isCollapsed ? 'inline-block md:hidden' : 'inline-block'
            }`}
          >
            Club Admin
          </span>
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
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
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
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadNotifsCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
              )}
            </button>
          </div>

          {/* PROFILE PILL */}
          <button
            onClick={() => handleTabSwitch('profile', 'mobile')}
            className="liquid-tap bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 p-1 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] cursor-pointer transform-gpu"
            title="Club Profile"
          >
            <img src={adminProfilePic} alt="Club Profile" className="w-7 h-7 rounded-full object-cover ring-2 ring-amber-400 shrink-0" />
          </button>
        </div>
      </header>

      {/* DESKTOP SIDEBAR CONTAINER */}
      <aside className={`hidden md:flex fixed left-4 top-20 z-30 flex-col gap-3 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-14' : 'w-60'}`}>
        {/* DESKTOP CREATE EVENT BUTTON */}
        <button
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setCreateModalTriggerRect({
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              borderRadius: '16px'
            });
            if (onCreateEvent) onCreateEvent();
            else setShowCreateModal(true);
          }}
          className={`w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-2xl p-3 border border-amber-300/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2.5 transition-all duration-300 cursor-pointer ${
            isCollapsed ? 'h-11 px-0' : 'h-11 px-4'
          } ${showCreateModal ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'}`}
          title="Create Event"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M12 4v16m8-8H4" />
          </svg>
          {!isCollapsed && <span className="text-xs font-black tracking-wide truncate">Create Event</span>}
        </button>

        {/* DESKTOP MENU SIDEBAR (6 ITEMS) (IPHONE LIQUID GLASS) */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-2 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] relative flex flex-col transform-gpu">
          {desktopActiveIndex !== -1 && (
            <div
              className="liquid-slide-vertical absolute left-2 right-2 h-10 bg-amber-400 rounded-2xl border border-amber-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_14px_rgba(245,158,11,0.45)]"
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
                    handleTabSwitch(item.id, 'desktop');
                  }}
                  className={`liquid-tap h-10 px-2.5 rounded-2xl flex items-center transition-colors cursor-pointer ${
                    isCollapsed ? 'justify-center' : 'justify-between'
                  } ${isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
                    {!isCollapsed && <span className="text-xs font-black tracking-tight truncate">{item.label}</span>}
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
      <div className={`hidden md:flex fixed left-4 bottom-4 z-30 flex-col gap-2 transition-all duration-300 ${isCollapsed ? 'w-14' : 'w-60'}`}>
        {/* PILL 1: THEME & NOTIFICATIONS SINGLE PILL */}
        <div className="bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 rounded-3xl p-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] flex flex-col gap-1 transform-gpu">
          {/* THEME TOGGLE */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`liquid-tap h-9 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${
              isCollapsed ? 'justify-center' : 'justify-start'
            }`}
            title="Toggle Theme"
          >
            <div className="w-5 h-5 shrink-0 flex items-center justify-center">
              {isDarkMode ? (
                <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </div>
            {!isCollapsed && (
              <span className="text-xs font-black tracking-tight truncate">
                {isDarkMode ? 'Light Mode' : 'Dark Mode'}
              </span>
            )}
          </button>

          {/* NOTIFICATION BUTTON */}
          <button
            onClick={handleOpenNotifications}
            className={`liquid-tap h-9 px-2.5 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer relative ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
            title="Notifications"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-5 h-5 shrink-0 flex items-center justify-center relative">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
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
            onClick={() => handleTabSwitch('profile', 'desktop')}
            className={`liquid-tap h-10 px-2 rounded-2xl flex items-center gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/10 transition-colors w-full ${
              isCollapsed ? 'justify-center' : 'justify-start'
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
          className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 select-none"
        >
          {/* LEFT DOWNBAR GLASS PILL BACKGROUND */}
          <div className="w-[130px] sm:w-[152px] h-12 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] shrink-0" />

          {/* CENTER FLOATING CREATE EVENT (+) BUTTON */}
          <button
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setCreateModalTriggerRect({
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
                borderRadius: '9999px'
              });
              if (onCreateEvent) onCreateEvent();
              else setShowCreateModal(true);
            }}
            className={`relative z-30 w-12 h-12 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.5)] flex items-center justify-center shrink-0 cursor-pointer border border-amber-300/60 transition-all duration-300 ${
              showCreateModal ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'
            }`}
            title="Create Event"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M12 4v16m8-8H4" />
            </svg>
          </button>

          {/* RIGHT DOWNBAR GLASS PILL BACKGROUND */}
          <div className="w-[166px] sm:w-[188px] h-12 bg-white/40 dark:bg-white/[0.12] backdrop-blur-2xl backdrop-saturate-200 border border-white/60 dark:border-white/20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_28px_rgba(0,0,0,0.15)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_28px_rgba(0,0,0,0.35)] shrink-0" />

          {/* SINGLE UNIFIED AMBER SLIDING INDICATOR (GLIDES SEAMLESSLY ACROSS BOTH PILLS) */}
          {mobileActiveIndex !== -1 && (
            <div
              className="liquid-slide-horizontal absolute top-1.5 h-9 bg-amber-400 rounded-full border border-amber-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_4px_14px_rgba(245,158,11,0.45)] pointer-events-none z-10"
              style={{
                left: `${mobileIndicatorLeft}px`,
                width: `${mobileIndicatorWidth}px`,
                opacity: mobileActiveIndex === -1 ? 0 : 1
              }}
            />
          )}

          {/* INTERACTIVE BUTTONS LAYER (Z-20, SITS DIRECTLY ON TOP OF THE SLIDING AMBER INDICATOR) */}
          <div className="absolute inset-0 z-20 flex items-center pointer-events-none">
            {/* Left 3 Buttons */}
            <div className="w-[130px] sm:w-[152px] flex items-center justify-around gap-0.5 sm:gap-1 p-1 sm:p-1.5 pointer-events-auto">
              {navItemsLeft.map((item, idx) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => (mobileNavBtnRefs.current[idx] = el)}
                    onClick={() => {
                      handleTabSwitch(item.id, 'mobile');
                    }}
                    className={`liquid-tap relative z-20 w-9 sm:w-10 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title={item.label}
                  >
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
                  </button>
                );
              })}
            </div>

            {/* Center Spacer for Create Event Button */}
            <div className="w-[60px] sm:w-[68px] shrink-0 pointer-events-none" />

            {/* Right 4 Buttons */}
            <div className="w-[166px] sm:w-[188px] flex items-center justify-around gap-0.5 sm:gap-1 p-1 sm:p-1.5 pointer-events-auto">
              {navItemsRight.map((item, idx) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => (mobileNavBtnRefs.current[idx + navItemsLeft.length] = el)}
                    onClick={() => {
                      handleTabSwitch(item.id, 'mobile');
                    }}
                    className={`liquid-tap relative z-20 w-9 sm:w-10 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isActive ? 'text-slate-950 font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title={item.label}
                  >
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center">{item.icon}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className={`relative z-10 transition-all duration-300 ${isCollapsed ? 'md:ml-20' : 'md:ml-64'} pt-20 md:pt-4 ${
        isChatOpen
          ? 'pb-0 md:pb-0 h-[calc(100vh-1.5rem)] md:h-[calc(100vh-2rem)] supports-[height:100dvh]:h-[calc(100dvh-1.5rem)] md:supports-[height:100dvh]:h-[calc(100dvh-2rem)] overflow-hidden'
          : 'pb-28 md:pb-6 min-h-screen'
      } flex flex-col px-4 sm:px-6`}>
        {/* PROFILE TAB (DEDICATED CLUB PROFILE VIEW) */}
        {activeTab === 'profile' ? (
          <div key="profile-tab" className={`w-full flex-1 flex flex-col ${pageAnimation} space-y-4 max-w-3xl w-full mx-auto pb-8`}>
            {/* Header Pill */}
            <div className="inline-flex items-center gap-2 bg-white/35 dark:bg-[#181a20]/50 backdrop-blur-[7px] backdrop-saturate-150 border border-white/55 dark:border-white/10 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),0_8px_24px_rgba(0,0,0,0.3)] self-start transition-all duration-300">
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
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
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
                  Fostering technological innovation and excellence for the benefit of humanity. Conducting hackathons, robotics bootcamps, and technical conferences.
                </p>
              </div>

              {/* Event Count Only */}
              <div className="flex justify-center mt-6 pt-5 border-t border-slate-200/60 dark:border-white/10">
                <div className="px-8 py-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5 text-center shadow-sm">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{events.length}</p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Events</p>
                </div>
              </div>
            </div>

            {/* Profile Options / Actions List */}
            <div className="space-y-3 w-full">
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
                    borderRadius: '24px'
                  });
                  setPasswordStatus({ type: '', message: '' });
                  setShowChangePassword(true);
                }}
                className={`liquid-tap w-full bg-white/35 dark:bg-[#181a20]/50 backdrop-blur-[7px] backdrop-saturate-150 border border-white/55 dark:border-white/10 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),0_8px_24px_rgba(0,0,0,0.3)] hover:border-amber-400/50 transition-all duration-300 cursor-pointer group ${
                  showChangePassword ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-900 dark:text-white leading-tight">Change Password</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">Update credentials and security</p>
                  </div>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-500 hidden sm:inline">Modify</span>
                  <svg className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>

              {/* Option 3: Sign Out */}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="liquid-tap w-full bg-red-500/10 backdrop-blur-[7px] backdrop-saturate-150 border border-red-500/25 text-red-600 dark:text-red-400 px-6 py-4 rounded-3xl flex items-center justify-between font-semibold text-sm hover:bg-red-500/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_8px_24px_rgba(239,68,68,0.15)] transition-all cursor-pointer group"
                >
                  <span className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-black leading-tight">Sign Out of Club Admin</p>
                      <p className="text-[11px] opacity-75 font-normal">Exit admin panel and return to login</p>
                    </div>
                  </span>
                  <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ) : !selectedEventId || !activeEvent ? (
          /* INITIAL VIEW: SMOOTH FLUID ANIMATION FOR EVERY OPTION SWITCH */
          <div
            key={`tab-content-${activeTab}`}
            className={`flex-1 flex flex-col w-full max-w-5xl mx-auto space-y-4 ${
              activeTab === 'history' ? 'animate-history-enter' : pageAnimation
            }`}
          >
            {renderEventsListView(TAB_TITLES[activeTab] || 'Announcement')}
          </div>
        ) : (
          /* OPENED EVENT VIEW: TAILORED FOR THE SELECTED OPTION WITH BACK NAVIGATION */
          <div key={`opened-event-view-${activeTab}-${activeEvent.id}`} className={`w-full flex-1 flex flex-col ${isChatOpen ? 'min-h-0' : ''}`}>
            {/* TAB 1: ANNOUNCEMENT SECTION (MULTI-EVENT CHANNELS + OPEN STREAM) */}
            {activeTab === 'announcements' && (
              <div key={`announcements-chat-${activeEvent.id}`} className={`flex-1 flex flex-col w-full max-w-5xl mx-auto min-h-0 overflow-hidden relative ${slideDirection}`}>
                {/* Fixed Header Pill (LIQUID GLASS KEPT ON TITLE!) */}
                <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
                  <div className="inline-flex items-center gap-3 bg-white/40 dark:bg-white/[0.12] backdrop-blur-[8px] backdrop-saturate-150 border border-white/60 dark:border-white/20 px-4 py-2 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_8px_24px_rgba(0,0,0,0.35)] self-start max-w-full transform-gpu">
                    <button
                      onClick={() => {
                        setSlideDirection('animate-slide-left');
                        setSelectedEventId(null);
                      }}
                      className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer flex items-center gap-1"
                      title="Back to All Events"
                      aria-label="Back"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${activeEvent.gradient} flex items-center justify-center shadow-md shrink-0 border border-white/20 dark:border-white/10`}>
                      {renderEventIcon(activeEvent.iconType || activeEvent.category, "w-4 h-4 text-white")}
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
                      <p className="text-[11px] text-amber-500 font-bold truncate leading-tight">
                        IEEE Student Branch • {activeEvent.participantsCount} Registered Students
                      </p>
                    </div>
                  </div>

                  {/* Right Controls: Clean Filter Search */}
                  <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                    <div className="relative">
                      <svg className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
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
                          onClick={() => setChatSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* CLEAN CHAT STREAM (SCROLLABLE, NO LIQUID GLASS IN CHAT!) */}
                <div className="flex-1 overflow-y-auto space-y-3 w-full pr-1 pt-1 pb-24 sm:pb-28 custom-scrollbar">
                  {displayedAnnouncements.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 bg-white dark:bg-[#202328] rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm">
                      <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 11l14-5v12L3 13v-2z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 13.5v4a2 2 0 002 2h0a2 2 0 002-2v-4.5" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 9a4 4 0 010 6m2-8a9 9 0 010 10" />
                        </svg>
                      </div>
                      <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200">
                        {chatSearchQuery ? `No announcements matching "${chatSearchQuery}"` : 'No announcements posted yet'}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                        {chatSearchQuery ? 'Try clearing your search query.' : `Use the broadcast bar below to post your first announcement to all ${activeEvent.participantsCount} participants!`}
                      </p>
                    </div>
                  ) : (
                    displayedAnnouncements.map((msg) => {
                      const tagConfig = allTags.find((t) => t.label.toLowerCase() === msg.tag?.toLowerCase()) || {
                        label: msg.tag || 'General',
                        type: (msg.tag || 'general').toLowerCase(),
                        color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                      };
                      const isEditing = editingMessageId === msg.id;

                      return (
                        <div
                          key={msg.id}
                          className="group relative p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#202328] border border-slate-200/80 dark:border-white/10 shadow-sm hover:border-amber-400/40 transition-all"
                        >
                          {/* Top line: Profile, Admin Name, Badge, Time, Tag, Pinned, Actions */}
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

                              {msg.tag && (
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${tagConfig.color}`}>
                                  {renderTagIcon(msg.tag)}
                                  <span>{msg.tag}</span>
                                </span>
                              )}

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
                                onClick={() => handleCopyAnnouncement(msg.id, msg.message)}
                                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                                title="Copy Announcement Text"
                              >
                                {copiedMessageId === msg.id ? (
                                  <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                  </svg>
                                ) : (
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                  </svg>
                                )}
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => handleStartEdit(msg)}
                                className="p-1 rounded text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                                title="Edit Announcement"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>

                              {/* Pin */}
                              <button
                                onClick={() => handleTogglePin(msg.id)}
                                className={`p-1 rounded transition-colors cursor-pointer ${
                                  msg.pinned ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                                }`}
                                title={msg.pinned ? 'Unpin' : 'Pin to top'}
                              >
                                <PinIcon className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteAnnouncement(msg.id)}
                                className="p-1 rounded text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                title="Delete Announcement"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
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
                                onChange={(e) => setEditingMessageText(e.target.value)}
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
                                Object.entries(msg.reactions).map(([reactionKey, count]) => (
                                  <button
                                    key={reactionKey}
                                    onClick={() => handleToggleReaction(msg.id, reactionKey)}
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                                    title="Add reaction"
                                  >
                                    {renderReactionIcon(reactionKey)}
                                    <span>{count}</span>
                                  </button>
                                ))}

                              <button
                                onClick={() => handleToggleReaction(msg.id, 'like')}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                title="Quick Like"
                              >
                                + React
                              </button>
                            </div>

                            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                              <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                              Broadcasted to {activeEvent.participantsCount} participants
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
                  {/* Quick Broadcast Templates Dropdown Menu */}
                  {showTemplatesMenu && (
                    <div className="absolute bottom-full mb-2 p-3 rounded-2xl bg-white dark:bg-[#1a1d21] border border-slate-200 dark:border-slate-700 shadow-2xl z-30 pointer-events-auto max-w-md w-full animate-ios-menu">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          Quick Broadcast Templates
                        </span>
                        <button
                          onClick={() => setShowTemplatesMenu(false)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                        {broadcastTemplates.map((tpl, i) => (
                          <button
                            key={i}
                            onClick={() => handleApplyTemplate(tpl)}
                            className="w-full text-left p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-amber-400/20 dark:hover:bg-amber-400/10 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{tpl.label}</div>
                              <div className="text-[11px] text-slate-500 truncate">{tpl.text}</div>
                            </div>
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shrink-0">
                              {tpl.tag}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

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
                      placeholder="Type an announcement..."
                      className="flex-1 bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none resize-none px-1 py-1.5 min-h-[36px] max-h-[160px] leading-relaxed custom-scrollbar overflow-y-auto"
                      style={{ height: '36px' }}
                    />

                    {/* Action Buttons Layer - Anchored neatly on the bottom baseline */}
                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 self-end mb-0.5 sm:mb-1">
                      {/* Quick Templates Toggle Icon */}
                      <button
                        type="button"
                        onClick={() => setShowTemplatesMenu(!showTemplatesMenu)}
                        className="liquid-tap p-1.5 sm:p-2 rounded-full text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                        title="Quick Templates"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </button>

                      {/* Pin Announcement Toggle Icon */}
                      <button
                        type="button"
                        onClick={() => setIsPinned(!isPinned)}
                        className={`liquid-tap p-1.5 sm:p-2 rounded-full transition-colors cursor-pointer shrink-0 ${
                          isPinned
                            ? 'text-amber-500 bg-amber-400/15'
                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                        title={isPinned ? 'Pinned to top' : 'Pin to top'}
                      >
                        <PinIcon className="w-4 h-4" />
                      </button>

                      {/* Send / Broadcast Button */}
                      <button
                        type="submit"
                        disabled={!announcementText.trim()}
                        className={`liquid-tap h-8 sm:h-9 px-3 sm:px-4 rounded-full flex items-center justify-center gap-1.5 text-xs font-black transition-all shrink-0 cursor-pointer ${
                          announcementText.trim()
                            ? 'bg-amber-400 hover:bg-amber-500 text-slate-950 shadow-md shadow-amber-400/30'
                            : 'bg-slate-200 dark:bg-white/10 text-slate-400 cursor-not-allowed'
                        }`}
                        title="Broadcast Announcement"
                      >
                        <span className="hidden sm:inline">Broadcast</span>
                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 2: WINNER SELECTION DASHBOARD */}
            {activeTab === 'winners' && (
              <div className={`max-w-5xl w-full mx-auto space-y-6 ${slideDirection}`}>
                {renderEventDetailHeader('Winner Selection')}
                <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white">
                        {activeEvent.title} — Winner Awards
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Finalize judges scoring and declare verified event winners for {activeEvent.participantsCount} participants
                      </p>
                    </div>
                    <button
                      onClick={() => alert(`Winners published for ${activeEvent.title}!`)}
                      className="liquid-tap px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer"
                    >
                      Publish Winners to Feed
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {[
                      { place: '1st Place Winner', prize: '₹25,000 + Trophy', team: 'Team NeuralByte', project: 'Decentralized Autonomous Mesh', medalColor: 'text-amber-400' },
                      { place: '2nd Place Winner', prize: '₹15,000 + Certificate', team: 'Team QuantumPulse', project: 'Edge AI Vision Assistant', medalColor: 'text-slate-400' },
                      { place: '3rd Place Winner', prize: '₹10,000 + Certificate', team: 'Team CyberGuard', project: 'Zero-Knowledge Campus Identity', medalColor: 'text-amber-700' }
                    ].map((w, idx) => (
                      <div key={idx} className="p-5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center space-y-2">
                        <div className="flex justify-center mb-1">
                          <svg className={`w-10 h-10 ${w.medalColor}`} fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2l2.4 4.8 5.3.8-3.8 3.7.9 5.3L12 16.1l-4.8 2.5.9-5.3-3.8-3.7 5.3-.8L12 2z" />
                          </svg>
                        </div>
                        <span className="text-[10px] font-black uppercase text-amber-500">{w.place}</span>
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white">{w.team}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{w.project}</p>
                        <div className="pt-2 text-xs font-black text-emerald-600 dark:text-emerald-400">{w.prize}</div>
                      </div>
                    ))}
                  </div>

                  {/* Judges Scoreboard */}
                  <div className="border-t border-slate-200 dark:border-white/10 pt-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                      Judges Evaluation Tally ({activeEvent.title})
                    </h4>
                    <div className="space-y-2">
                      {[
                        { team: 'Team NeuralByte', leader: 'Arjun Das', score: '98.5 / 100', verdict: 'Gold Nominee' },
                        { team: 'Team QuantumPulse', leader: 'Sneha Roy', score: '94.0 / 100', verdict: 'Silver Nominee' },
                        { team: 'Team CyberGuard', leader: 'Karthik V', score: '91.2 / 100', verdict: 'Bronze Nominee' },
                        { team: 'Team CloudMatrix', leader: 'Rohan Sharma', score: '87.5 / 100', verdict: 'Honorable Mention' }
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/30 dark:bg-white/5 border border-slate-200/60 dark:border-white/5 text-xs">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-slate-900 dark:text-white">{item.team}</span>
                            <span className="text-slate-400">({item.leader})</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-black text-amber-500">{item.score}</span>
                            <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 font-black text-[10px]">
                              {item.verdict}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: REGISTER FORM */}
            {activeTab === 'register-form' && (
              <div className={`max-w-4xl w-full mx-auto space-y-6 ${slideDirection}`}>
                {renderEventDetailHeader('Registration Forms')}
                <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white">
                        {activeEvent.title} — Registration Form
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Customize registration questions, cap entries, and manage student responses
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-black border border-emerald-500/30">
                        ● Accepting Submissions
                      </span>
                    </div>
                  </div>

                  {/* Form Metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
                      <span className="text-lg sm:text-xl font-black text-amber-500">{activeEvent.participantsCount}</span>
                      <p className="text-[10px] font-bold text-slate-500">Total Applicants</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
                      <span className="text-lg sm:text-xl font-black text-emerald-500">250 Max</span>
                      <p className="text-[10px] font-bold text-slate-500">Capacity Cap</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
                      <span className="text-lg sm:text-xl font-black text-blue-500">6 Fields</span>
                      <p className="text-[10px] font-bold text-slate-500">Active Questions</p>
                    </div>
                  </div>

                  {/* Form Fields Config */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Registration Questions
                      </h4>
                      <button
                        onClick={() => alert(`Custom question editor opened for ${activeEvent.title}`)}
                        className="text-xs font-bold text-amber-500 hover:text-amber-600 cursor-pointer"
                      >
                        + Add Custom Question
                      </button>
                    </div>

                    {[
                      { name: 'Full Student Name', type: 'Short Text', required: true },
                      { name: 'College Email ID (@gectcr.ac.in)', type: 'Email', required: true },
                      { name: 'University Roll Number', type: 'Text / ID', required: true },
                      { name: 'Department & Semester', type: 'Dropdown', required: true },
                      { name: 'GitHub Profile or Portfolio Link', type: 'URL', required: false },
                      { name: 'Team Name & Member IDs', type: 'Multi-line', required: true }
                    ].map((field, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-500 flex items-center justify-center text-xs font-black">
                            {idx + 1}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 dark:text-white">{field.name}</span>
                            <span className="text-[10px] text-slate-400 ml-2">({field.type})</span>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${field.required ? 'bg-amber-400/20 text-amber-600 dark:text-amber-400' : 'bg-slate-200 dark:bg-white/10 text-slate-500'}`}>
                          {field.required ? 'Required' : 'Optional'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Submissions Action Bar */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => alert(`Exporting CSV submissions for ${activeEvent.title}...`)}
                      className="liquid-tap px-4 py-2 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-black/10 transition-colors cursor-pointer"
                    >
                      Export CSV ({activeEvent.participantsCount} Submissions)
                    </button>
                    <button
                      onClick={() => alert(`Saved form configuration for ${activeEvent.title}!`)}
                      className="liquid-tap px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black shadow-md cursor-pointer"
                    >
                      Save Form Changes
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: POST CREATOR */}
            {activeTab === 'post' && (
              <div className={`max-w-3xl w-full mx-auto space-y-6 ${slideDirection}`}>
                {renderEventDetailHeader('Campus Feed Composer')}
                <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-4">
                  <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">
                      Publish Feed Post: {activeEvent.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Share posters, milestones, and announcements on the public student campus feed.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-slate-700 dark:text-slate-300">Post Title</label>
                    <input
                      type="text"
                      defaultValue={`${activeEvent.title} — Registrations Now Open!`}
                      className="w-full p-3 rounded-2xl bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-slate-700 dark:text-slate-300">Description</label>
                    <textarea
                      rows={4}
                      defaultValue={`Calling all students! IEEE Student Branch invites you to participate in ${activeEvent.title}. Prizes worth ₹50,000, hands-on mentorship, and networking opportunities. Register before spots fill up!`}
                      className="w-full p-3 rounded-2xl bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50 resize-none"
                    />
                  </div>

                  <div className="border-2 border-dashed border-amber-400/40 rounded-2xl p-6 text-center text-slate-500 dark:text-slate-400 hover:border-amber-400 transition-colors cursor-pointer bg-white/20 dark:bg-white/5">
                    <div className="w-10 h-10 rounded-full bg-amber-400/20 text-amber-500 flex items-center justify-center mx-auto mb-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Drag & drop promotional banner or poster</p>
                    <p className="text-[10px] text-slate-400 mt-1">PNG, JPG, or WEBP up to 10MB</p>
                  </div>

                  <button
                    onClick={() => alert(`Published post for ${activeEvent.title} to student campus feed!`)}
                    className="liquid-tap w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-sm shadow-md cursor-pointer transition-colors"
                  >
                    Publish to Student Campus Feed
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: EVENT REPORT */}
            {activeTab === 'report' && (
              <div className={`max-w-5xl w-full mx-auto space-y-6 ${slideDirection}`}>
                {renderEventDetailHeader('Event Analytics & Reports')}
                <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white">
                        {activeEvent.title} — Analytics & Report
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Real-time student turnout, engagement index, and registration velocity
                      </p>
                    </div>
                    <button
                      onClick={() => alert(`Downloading summary report for ${activeEvent.title}...`)}
                      className="liquid-tap px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer"
                    >
                      Export PDF Report
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center border border-slate-200/60 dark:border-white/5">
                      <span className="text-2xl font-black text-amber-500">{activeEvent.participantsCount}</span>
                      <p className="text-[11px] font-bold text-slate-500 mt-0.5">Registered Students</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center border border-slate-200/60 dark:border-white/5">
                      <span className="text-2xl font-black text-blue-500">92%</span>
                      <p className="text-[11px] font-bold text-slate-500 mt-0.5">Attendance Rate</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center border border-slate-200/60 dark:border-white/5">
                      <span className="text-2xl font-black text-emerald-500">4.9/5</span>
                      <p className="text-[11px] font-bold text-slate-500 mt-0.5">Participant Rating</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/50 dark:bg-white/5 text-center border border-slate-200/60 dark:border-white/5">
                      <span className="text-2xl font-black text-purple-500">{activeEvent.announcements.length}</span>
                      <p className="text-[11px] font-bold text-slate-500 mt-0.5">Announcements Sent</p>
                    </div>
                  </div>

                  {/* Department Distribution */}
                  <div className="border-t border-slate-200 dark:border-white/10 pt-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                      Department Turnout Distribution
                    </h4>
                    <div className="space-y-2.5">
                      {[
                        { dept: 'Computer Science & Engineering', pct: '48%', count: Math.round(activeEvent.participantsCount * 0.48), color: 'bg-amber-400' },
                        { dept: 'Electronics & Communication', pct: '28%', count: Math.round(activeEvent.participantsCount * 0.28), color: 'bg-blue-400' },
                        { dept: 'Electrical & Electronics', pct: '14%', count: Math.round(activeEvent.participantsCount * 0.14), color: 'bg-emerald-400' },
                        { dept: 'Mechanical & Civil', pct: '10%', count: Math.round(activeEvent.participantsCount * 0.10), color: 'bg-purple-400' }
                      ].map((d, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                            <span>{d.dept}</span>
                            <span className="text-slate-400">{d.count} ({d.pct})</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                            <div className={`h-full ${d.color} rounded-full`} style={{ width: d.pct }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: ATTENDANCE SCANNER */}
            {activeTab === 'attendance' && (
              <div className={`max-w-4xl w-full mx-auto space-y-6 ${slideDirection}`}>
                {renderEventDetailHeader('Attendance Check-In')}
                <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-6">
                  <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">
                      {activeEvent.title} — Check-In Desk
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Scan participant QR passes or verify registration IDs at entry gates
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-white/50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <div className="w-36 h-36 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-mono shadow-inner border border-amber-400/40 relative overflow-hidden shrink-0">
                      <div className="w-28 h-28 border-2 border-amber-400 border-dashed rounded-xl flex flex-col items-center justify-center text-xs font-bold text-amber-400 text-center p-2">
                        <svg className="w-8 h-8 mb-1 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                        </svg>
                        <span>QR Live</span>
                      </div>
                      <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-bounce" />
                    </div>

                    <div className="space-y-3 flex-1 w-full">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">Manual Check-In</h3>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Enter Student Registration ID (e.g. TCR24CS024)"
                          className="flex-1 p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                        <button
                          onClick={() => alert(`Verified student for ${activeEvent.title}!`)}
                          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs cursor-pointer shadow-md"
                        >
                          Verify & Check In
                        </button>
                      </div>

                      {/* Check-in Progress */}
                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                          <span>Check-in Progress</span>
                          <span className="text-amber-500">142 of {activeEvent.participantsCount} Students</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.round((142 / Math.max(activeEvent.participantsCount, 1)) * 100))}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: EVENT HISTORY (CONDUCTED EVENT DETAILS ARCHIVE) */}
            {activeTab === 'history' && (
              <div className={`max-w-5xl w-full mx-auto space-y-6 ${slideDirection}`}>
                {renderEventDetailHeader('Conducted Event Archive')}
                <div className="glass-card rounded-3xl p-6 shadow-xl border border-white/60 dark:border-white/10 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          Conducted & Archived
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {activeEvent.conductedDate || 'Conducted'}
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
                        {activeEvent.summary || activeEvent.subtitle || 'Event successfully conducted with comprehensive student turnout, hands-on participation, and project awards.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start shrink-0">
                      <button
                        onClick={() => alert(`Exporting complete archive dossier for ${activeEvent.title}...`)}
                        className="liquid-tap px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export Archive
                      </button>
                    </div>
                  </div>

                  {/* Key Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-amber-500">
                        {activeEvent.attendeesCount || activeEvent.participantsCount}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">Verified Attendees</p>
                      <p className="text-[10px] text-emerald-500 font-semibold mt-0.5">
                        {Math.round(((activeEvent.attendeesCount || activeEvent.participantsCount) / (activeEvent.participantsCount || 1)) * 100)}% Turnout Rate
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-emerald-500">
                        {activeEvent.rating || 4.9} ★
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">Student Rating</p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Post-Event Survey</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-blue-500">
                        {activeEvent.certificatesIssued || activeEvent.attendeesCount || activeEvent.participantsCount}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">Certificates Issued</p>
                      <p className="text-[10px] text-blue-500 font-semibold mt-0.5">Verified on Hive</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-center">
                      <p className="text-2xl font-black text-purple-500">
                        {activeEvent.announcements?.length || 0}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">Broadcast Messages</p>
                      <p className="text-[10px] text-purple-500 font-semibold mt-0.5">Chat History Stored</p>
                    </div>
                  </div>

                  {/* Highlights & Key Outcomes */}
                  {activeEvent.highlights && activeEvent.highlights.length > 0 && (
                    <div className="border-t border-slate-200 dark:border-white/10 pt-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                        Conducted Highlights & Outcomes
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {activeEvent.highlights.map((highlight, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-white/30 dark:bg-white/5 border border-slate-200/40 dark:border-white/5 flex items-start gap-2.5">
                            <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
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
                          const medalGradient = idx === 0 
                            ? 'from-amber-400 to-yellow-500 text-slate-950 border-amber-300' 
                            : idx === 1 
                            ? 'from-slate-300 to-slate-400 text-slate-950 border-slate-200' 
                            : 'from-amber-600 to-orange-700 text-white border-amber-500';
                          return (
                            <div key={idx} className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 flex flex-col justify-between gap-3 relative overflow-hidden group hover:border-amber-400/40 transition-colors">
                              <div className="flex items-start justify-between gap-2">
                                <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-gradient-to-r ${medalGradient} shadow-sm border`}>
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
                  {activeEvent.announcements && activeEvent.announcements.length > 0 && (
                    <div className="border-t border-slate-200 dark:border-white/10 pt-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                        Archived Broadcast Stream ({activeEvent.announcements.length} Messages)
                      </h4>
                      <div className="space-y-2 max-h-52 overflow-y-auto custom-scrollbar pr-1">
                        {activeEvent.announcements.map((msg) => (
                          <div key={msg.id} className="p-3 rounded-2xl bg-white/30 dark:bg-black/20 border border-slate-200/40 dark:border-white/5 space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-amber-500">{msg.sender} • {msg.tag || 'Announcement'}</span>
                              <span className="text-slate-400">{msg.time}</span>
                            </div>
                            <p className="text-xs text-slate-800 dark:text-slate-200">{msg.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="border-t border-slate-200 dark:border-white/10 pt-4 flex flex-wrap gap-2.5">
                    <button
                      onClick={() => alert(`Downloading attendee registry sheet for ${activeEvent.title}...`)}
                      className="liquid-tap px-3.5 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-500 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Attendee Sheet (CSV)
                    </button>

                    <button
                      onClick={() => alert(`Opening certificate verification records for ${activeEvent.title}...`)}
                      className="liquid-tap px-3.5 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-500 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                      Verify Certificates
                    </button>

                    <button
                      onClick={() => alert(`Opening stream recording archives for ${activeEvent.title}...`)}
                      className="liquid-tap px-3.5 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-500 hover:border-amber-400/50 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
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

      {/* CREATE BROADCAST CHANNEL / EVENT MODAL */}
      <MorphModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        triggerRect={createModalTriggerRect}
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>Create Event Broadcast Channel</span>
          </h3>
          <button
            type="button"
            onClick={() => setShowCreateModal(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleCreateNewEvent} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Event Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. AI Prompt Engineering Conclave"
              value={newEventForm.title}
              onChange={(e) => setNewEventForm({ ...newEventForm, title: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={newEventForm.category}
                onChange={(e) => setNewEventForm({ ...newEventForm, category: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
              >
                <option value="Hackathon">Hackathon</option>
                <option value="Workshop">Workshop</option>
                <option value="Conference">Conference</option>
                <option value="Bootcamp">Bootcamp</option>
                <option value="Design">Design</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Channel Icon</label>
              <select
                value={newEventForm.iconType}
                onChange={(e) => setNewEventForm({ ...newEventForm, iconType: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
              >
                <option value="lightning">Lightning (Hackathon)</option>
                <option value="robot">Robot (Robotics / Hardware)</option>
                <option value="globe">Globe (Web3 / AI)</option>
                <option value="terminal">Terminal (Bootcamp / OS)</option>
                <option value="palette">Palette (Design / UI)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Tagline / Subtitle</label>
            <input
              type="text"
              placeholder="e.g. Generative AI & Multi-Agent Hackathon"
              value={newEventForm.subtitle}
              onChange={(e) => setNewEventForm({ ...newEventForm, subtitle: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">First Announcement (Optional)</label>
            <textarea
              rows={2}
              placeholder="Welcome message broadcasted immediately to registered participants..."
              value={newEventForm.initialAnnouncement}
              onChange={(e) => setNewEventForm({ ...newEventForm, initialAnnouncement: e.target.value })}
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
              className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-md cursor-pointer"
            >
              Create Channel
            </button>
          </div>
        </form>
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
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                Notifications
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {unreadNotifsCount > 0 ? `${unreadNotifsCount} unread notification${unreadNotifsCount > 1 ? 's' : ''}` : 'All caught up!'}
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
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <svg className="w-10 h-10 mx-auto mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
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
                    ? 'bg-amber-500/5 dark:bg-amber-400/5 border-amber-400/30 hover:border-amber-400/50'
                    : 'bg-white/50 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10'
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
          setPasswordStatus({ type: '', message: '' });
        }}
        triggerRect={passwordTriggerRect}
        maxWidth="max-w-sm"
        className="glass-card rounded-3xl p-6 border border-white/60 dark:border-white/20 bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl shadow-2xl space-y-4"
      >
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white leading-tight">Change Password</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Update your Club Admin password</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowChangePassword(false);
              setPasswordStatus({ type: '', message: '' });
            }}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {passwordStatus.message && (
          <div className={`p-2.5 rounded-xl text-xs font-bold ${
            passwordStatus.type === 'success' 
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30' 
              : 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30'
          }`}>
            {passwordStatus.message}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-3.5 mt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passwordForm.oldPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">New Password</label>
            <input
              type="password"
              required
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-400 outline-none transition-shadow placeholder-slate-400"
            />
          </div>

          <div className="flex justify-between items-center pt-1">
            <span className="text-[11px] text-slate-400">Must be at least 6 characters</span>
            <a href="#" onClick={(e) => { e.preventDefault(); alert('Please contact Campus Administrator to reset your club admin password.'); }} className="text-xs font-semibold text-amber-500 hover:underline">Forgot?</a>
          </div>

          <button
            type="submit"
            className="liquid-tap w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-3 rounded-xl transition-all mt-2 cursor-pointer shadow-md"
          >
            Update Password
          </button>
        </form>
      </MorphModal>
    </div>
  );
};

export default ClubAdminHome;