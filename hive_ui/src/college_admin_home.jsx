import { useCallback, useEffect, useState } from 'react';
import CollegeAdminOperations from './CollegeAdminOperations';
import authApi from './api/auth';
import notificationsApi from './api/notifications';
import { FormModal, readError } from './college-admin/shared';
import { getInitialDarkMode, persistDarkMode } from './utils/theme';

const appLogo = '/hive_logo.png';
const defaultAdminPic = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';

const navItems = [
  { id: 'overview', label: 'Overview', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12h8V4H3v8zm10 8h8V10h-8v10zM3 20h8v-6H3v6zm10-12h8V4h-8v4z" /></svg> },
  { id: 'clubs', label: 'Club Manage', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V6l7-3 7 3v15M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" /></svg> },
  { id: 'venues', label: 'Venue Manage', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-5.1 7-12a7 7 0 10-14 0c0 6.9 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg> },
  { id: 'students', label: 'Student Manage', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3 2 8l10 5 10-5-10-5zm-7 8v5c4.7 3.4 9.3 3.4 14 0v-5M22 8v7" /></svg> },
  { id: 'roles', label: 'Role Assignment', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm8-3v6m-3-3h6" /></svg> },
  { id: 'configuration', label: 'Configuration', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2" /><path strokeLinecap="round" d="M16 3v4M8 3v4M3 10h18m-13 4h3m-3 4h6" /></svg> },
];

function readAdmin() {
  try { return JSON.parse(localStorage.getItem('hive_user') || '{}'); }
  catch { return {}; }
}

export default function CollegeAdminHome({ onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(getInitialDarkMode);
  const [admin] = useState(readAdmin);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwRect, setPwRect] = useState(null);
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwFeedback, setPwFeedback] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);
  const directItems = navItems.slice(0, 4);

  const refreshUnread = useCallback(async () => {
    try {
      const res = await notificationsApi.getNotifications();
      const list = Array.isArray(res) ? res : res?.results || [];
      setUnreadCount(list.filter((item) => !item.is_read).length);
    } catch {
      // keep previous badge state if fetch fails
    }
  }, []);

  useEffect(() => {
    refreshUnread();
  }, [refreshUnread, activeTab]);

  const openChangePassword = (event) => {
    setPwRect(event.currentTarget.getBoundingClientRect());
    setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setPwFeedback({});
    setPwOpen(true);
  };

  const submitChangePassword = async (event) => {
    event.preventDefault();
    if (!pwForm.oldPassword) {
      setPwFeedback({ type: 'error', message: 'Please enter your current password.' });
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwFeedback({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwFeedback({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    setPwBusy(true);
    setPwFeedback({});
    try {
      await authApi.changePassword(pwForm.oldPassword, pwForm.newPassword, pwForm.confirmPassword);
      setPwFeedback({ type: 'success', message: 'Password updated successfully.' });
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwFeedback({ type: 'error', message: readError(err, 'Could not update password. Please verify your current password.') });
    } finally {
      setPwBusy(false);
    }
  };
  const mobileLeft = directItems.slice(0, 2);
  const mobileRight = directItems.slice(2, 4);
  const activeMore = navItems.slice(4).some((item) => item.id === activeTab);

  useEffect(() => { persistDarkMode(isDarkMode); }, [isDarkMode]);
  const selectTab = (id) => { setActiveTab(id); setMobileMoreOpen(false); };
  const adminName = admin.name || 'College Admin';
  const adminEmail = admin.email || 'College administration account';

  return <div className="relative min-h-screen overflow-x-hidden bg-[#f9edc1] font-sans text-slate-900 transition-colors duration-300 selection:bg-amber-400 selection:text-slate-950 dark:bg-[#36393E] dark:text-white">
    <style>{`.liquid-tap{transition:transform .15s cubic-bezier(.25,1,.5,1)}.liquid-tap:active{transform:scale(.97)}.liquid-slide-vertical{transition:top .38s cubic-bezier(.5,1.6,.3,.88)}.liquid-slide-horizontal{transition:all .38s cubic-bezier(.5,1.6,.3,.88)}.glass-card{background:#fff;border:1px solid rgba(0,0,0,.08);box-shadow:0 4px 20px -2px rgba(0,0,0,.06)}.dark .glass-card{background:#1e2024;border-color:rgba(255,255,255,.08);box-shadow:0 4px 20px -2px rgba(0,0,0,.25)}@keyframes cardCascade{from{opacity:0;transform:translate3d(0,14px,0)}to{opacity:1;transform:translate3d(0,0,0)}}.animate-card-cascade{animation:cardCascade .32s cubic-bezier(.16,1,.3,1) backwards}`}</style>

    <header className="fixed left-4 right-4 top-4 z-40 flex items-center justify-between">
      <div className="flex h-11 items-center gap-2 rounded-full border border-white/60 bg-white/40 px-3 shadow-lg backdrop-blur-2xl dark:border-white/20 dark:bg-white/[0.12]">
        <button type="button" className="liquid-tap hidden rounded-full p-1.5 text-slate-700 hover:text-amber-500 dark:text-slate-200 md:flex" onClick={() => setIsCollapsed((value) => !value)} aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" /></svg></button>
        <img src={appLogo} alt="Hive" className="h-5 w-5 object-contain" /><span className="text-lg font-black tracking-tight">Hive</span>
      </div>
      <div className="flex items-center gap-2 md:hidden">
        <button type="button" className="liquid-tap relative rounded-full border border-white/60 bg-white/50 p-2 shadow backdrop-blur-xl dark:border-white/20 dark:bg-white/10" onClick={() => selectTab('notifications')} aria-label="Notifications"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 00-4-5.7V5a2 2 0 10-4 0v.3A6 6 0 006 11v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>{unreadCount > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400" />}</button>
        <button type="button" className="liquid-tap rounded-full border border-white/60 bg-white/50 p-2 shadow backdrop-blur-xl dark:border-white/20 dark:bg-white/10" onClick={() => setIsDarkMode((value) => !value)} aria-label="Toggle theme"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d={isDarkMode ? 'M12 3v2m0 14v2m9-9h-2M5 12H3m15.4 6.4-1.4-1.4M7 7 5.6 5.6m12.8 0L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z' : 'M20.4 15.4A9 9 0 0 1 8.6 3.6 9 9 0 1 0 20.4 15.4z'} /></svg></button>
        <button type="button" className={`liquid-tap rounded-full border border-white/60 bg-white/50 p-1 shadow backdrop-blur-xl dark:border-white/20 dark:bg-white/10 ${activeTab === 'profile' ? 'ring-2 ring-amber-400' : ''}`} onClick={() => selectTab('profile')} aria-label="Admin profile"><img src={admin.avatar || defaultAdminPic} alt="" className="h-7 w-7 rounded-full object-cover ring-2 ring-amber-400" /></button>
      </div>
    </header>

    <aside className={`fixed left-4 top-20 bottom-4 z-30 hidden flex-col gap-3 transition-all duration-300 md:flex ${isCollapsed ? 'w-14' : 'w-60'}`}>
      <div className="max-h-[calc(100vh-11rem)] overflow-y-auto rounded-3xl border border-white/60 bg-white/40 p-2 shadow-xl backdrop-blur-2xl dark:border-white/20 dark:bg-white/[0.12]">
        <div className="relative flex flex-col gap-2">
          {navItems.findIndex((item) => item.id === activeTab) >= 0 && <div className="liquid-slide-vertical absolute left-0 right-0 h-10 rounded-full border border-amber-300/40 bg-amber-400 shadow-md shadow-amber-500/30" style={{ top: `${navItems.findIndex((item) => item.id === activeTab) * 48}px` }} />}
          {navItems.map((item) => <button key={item.id} type="button" onClick={() => selectTab(item.id)} title={isCollapsed ? item.label : undefined} aria-current={activeTab === item.id ? 'page' : undefined} className={`liquid-tap relative z-10 flex h-10 items-center rounded-full px-2.5 transition-colors ${isCollapsed ? 'justify-center' : 'gap-3'} ${activeTab === item.id ? 'font-bold text-slate-950' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'}`}><span className="flex h-5 w-5 shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full">{item.icon}</span>{!isCollapsed && <span className="truncate text-xs font-black">{item.label}</span>}</button>)}
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-2.5">
        <div className="rounded-3xl border border-white/60 bg-white/40 p-2 shadow-xl backdrop-blur-2xl dark:border-white/20 dark:bg-white/[0.12]">
          <button type="button" onClick={() => setIsDarkMode((value) => !value)} title="Toggle theme" className={`liquid-tap flex h-9 w-full items-center rounded-2xl px-2.5 text-slate-700 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10 ${isCollapsed ? 'justify-center' : 'gap-3'}`}><svg className="h-5 w-5 shrink-0 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d={isDarkMode ? 'M12 3v2m0 14v2m9-9h-2M5 12H3m15.4 6.4-1.4-1.4M7 7 5.6 5.6m12.8 0L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z' : 'M20.4 15.4A9 9 0 0 1 8.6 3.6 9 9 0 1 0 20.4 15.4z'} /></svg>{!isCollapsed && <span className="text-xs font-bold">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>}</button>
          <button type="button" onClick={() => selectTab('notifications')} title={isCollapsed ? 'Notifications' : undefined} className={`liquid-tap mt-1 flex h-9 w-full items-center rounded-2xl px-2.5 transition-colors ${isCollapsed ? 'justify-center' : 'justify-between gap-2'} ${activeTab === 'notifications' ? 'bg-amber-400 text-slate-950 font-black shadow-sm shadow-amber-500/20' : 'text-slate-700 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10'}`}><span className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 min-w-0'}`}><span className="relative flex h-5 w-5 shrink-0 items-center justify-center"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 00-4-5.7V5a2 2 0 10-4 0v.3A6 6 0 006 11v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>{unreadCount > 0 && activeTab !== 'notifications' && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white/80 dark:ring-[#36393E]" />}</span>{!isCollapsed && <span className="truncate text-xs font-black">Notifications</span>}</span>{!isCollapsed && unreadCount > 0 && <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-black ${activeTab === 'notifications' ? 'bg-slate-950 text-amber-400' : 'bg-amber-400 text-slate-950'}`}>{unreadCount}</span>}</button>
        </div>
        <button type="button" onClick={() => selectTab('profile')} title="Admin profile" className={`liquid-tap flex w-full items-center rounded-3xl border border-white/60 bg-white/40 p-2 text-left shadow-xl backdrop-blur-2xl transition-colors dark:border-white/20 dark:bg-white/[0.12] ${isCollapsed ? 'justify-center' : 'gap-2.5 px-3'} ${activeTab === 'profile' ? 'ring-2 ring-amber-400/70' : 'hover:bg-white/50 dark:hover:bg-white/[0.16]'}`}><img src={admin.avatar || defaultAdminPic} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-amber-400" />{!isCollapsed && <span className="min-w-0 flex-1"><span className="block truncate text-xs font-black text-slate-900 dark:text-white">{adminName}</span><span className="block truncate text-[10px] font-bold text-amber-600 dark:text-amber-400">College Admin</span></span>}</button>
      </div>
    </aside>

    <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 md:hidden">
      <div className="flex h-14 w-[114px] items-center justify-around rounded-full border border-white/60 bg-white/50 px-2 shadow-xl backdrop-blur-2xl dark:border-white/20 dark:bg-white/[0.12]">
        {mobileLeft.map((item) => <button key={item.id} type="button" title={item.label} onClick={() => selectTab(item.id)} className={`liquid-tap relative z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors ${activeTab === item.id ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30' : 'text-slate-600 dark:text-slate-300'}`}><span className="h-5 w-5 [&>svg]:h-full [&>svg]:w-full">{item.icon}</span></button>)}
      </div>
      <button type="button" onClick={() => setMobileMoreOpen((value) => !value)} aria-expanded={mobileMoreOpen} aria-label="More sections" className={`liquid-tap flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/60 bg-amber-400 text-slate-950 shadow-xl shadow-amber-500/30 ${activeMore ? 'ring-2 ring-amber-200' : ''}`}><svg className={`h-6 w-6 transition-transform ${mobileMoreOpen ? 'rotate-45' : ''}`} viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg></button>
      <div className="flex h-14 w-[114px] items-center justify-around rounded-full border border-white/60 bg-white/50 px-2 shadow-xl backdrop-blur-2xl dark:border-white/20 dark:bg-white/[0.12]">
        {mobileRight.map((item) => <button key={item.id} type="button" title={item.label} onClick={() => selectTab(item.id)} className={`liquid-tap relative z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors ${activeTab === item.id ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30' : 'text-slate-600 dark:text-slate-300'}`}><span className="h-5 w-5 [&>svg]:h-full [&>svg]:w-full">{item.icon}</span></button>)}
      </div>
    </div>
    {mobileMoreOpen && <div className="fixed bottom-24 left-1/2 z-50 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 rounded-3xl border border-white/60 bg-white/85 p-2 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#1e2024]/90 md:hidden"><div className="grid grid-cols-2 gap-1">{navItems.slice(4).map((item) => <button key={item.id} type="button" onClick={() => selectTab(item.id)} className={`liquid-tap flex min-w-0 items-center gap-2 rounded-2xl px-3 py-3 text-left text-[11px] font-bold ${activeTab === item.id ? 'bg-amber-400 text-slate-950' : 'text-slate-700 hover:bg-amber-400/15 dark:text-slate-200'}`}><span className="h-5 w-5 shrink-0 [&>svg]:h-full [&>svg]:w-full">{item.icon}</span><span className="truncate">{item.label}</span></button>)}</div></div>}

    <main className={`relative z-10 min-h-screen px-4 pb-28 pt-20 transition-all duration-300 sm:px-6 md:pb-6 md:pt-5 ${isCollapsed ? 'md:ml-20' : 'md:ml-64'}`}>
      {activeTab === 'profile' ? <div className="glass-card mx-auto mt-4 max-w-2xl rounded-3xl p-6 sm:p-8"><div className="flex flex-col items-center text-center"><img src={admin.avatar || defaultAdminPic} alt="Admin profile" className="h-24 w-24 rounded-full object-cover ring-4 ring-amber-400" /><h1 className="mt-4 text-xl font-black text-slate-900 dark:text-white">{adminName}</h1><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{adminEmail}</p><span className="mt-3 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-black uppercase text-slate-950">College Admin</span></div><div className="mt-6 flex flex-col gap-2.5"><button type="button" onClick={openChangePassword} className="liquid-tap w-full rounded-full bg-amber-400 px-4 py-3 text-sm font-black text-slate-950 hover:bg-amber-300">Change password</button>{onLogout && <button type="button" onClick={onLogout} className="liquid-tap w-full rounded-full border border-slate-200 px-4 py-3 text-sm font-black text-slate-700 hover:border-amber-400 dark:border-white/10 dark:text-slate-200">Sign out</button>}</div></div> : <CollegeAdminOperations activeTab={activeTab} onNavigate={selectTab} />}
    </main>
    <FormModal open={pwOpen} title="Change Password" detail="Verify your current password and enter a new one. Your new password is stored securely encrypted." triggerRect={pwRect} feedback={pwFeedback} busy={pwBusy} onClose={() => { if (!pwBusy) setPwOpen(false); }} onSubmit={submitChangePassword} submitLabel="Update password">
      <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Current password</span><input type="password" required autoFocus value={pwForm.oldPassword} onChange={(e) => setPwForm((c) => ({ ...c, oldPassword: e.target.value }))} placeholder="Enter current password" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-white/10 dark:bg-black/20 dark:text-white" /></label>
      <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>New password</span><input type="password" required value={pwForm.newPassword} onChange={(e) => setPwForm((c) => ({ ...c, newPassword: e.target.value }))} placeholder="Enter new password (min 6 chars)" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-white/10 dark:bg-black/20 dark:text-white" /></label>
      <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Confirm new password</span><input type="password" required value={pwForm.confirmPassword} onChange={(e) => setPwForm((c) => ({ ...c, confirmPassword: e.target.value }))} placeholder="Re-enter new password" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-white/10 dark:bg-black/20 dark:text-white" /></label>
    </FormModal>
  </div>;
}
