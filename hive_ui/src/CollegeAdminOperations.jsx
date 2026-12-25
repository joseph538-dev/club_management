import { useCallback, useEffect, useMemo, useState } from 'react';
import MorphModal from './MorphModal';
import LiquidSelect from './LiquidSelect';
import adminApi from './api/admin';
import clubsApi from './api/clubs';
import venuesApi from './api/venues';
import usersApi from './api/users';

const rows = (value) => Array.isArray(value) ? value : value?.results || [];
const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 dark:border-white/10 dark:bg-black/20 dark:text-white';
const buttonClass = 'liquid-tap inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50';
const secondaryButtonClass = 'liquid-tap inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-amber-400 hover:text-slate-950 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-white';
const roleChoices = ['CLUB_ADMIN', 'CLUB_ADVISOR', 'EVENT_IN_CHARGE', 'VENUE_COORDINATOR', 'HRD_CELL', 'PRINCIPAL'];
const stageChoices = ['CLUB_ADVISOR', 'EVENT_IN_CHARGE', 'VENUE_COORDINATOR', 'HRD_CELL', 'PRINCIPAL'];
const tabs = {
  overview: { title: 'Overview', description: 'Event oversight and immutable administrative history' },
  clubs: { title: 'Club Manage', description: 'Live college club directory' },
  venues: { title: 'Venue Manage', description: 'Facilities, availability, and maintenance windows' },
  students: { title: 'Student Manage', description: 'Student directory from the users API' },
  staff: { title: 'Staff Manage', description: 'Staff directory, role changes, and assignment history' },
  years: { title: 'Academic Years', description: 'Configure academic calendar ranges' },
  settings: { title: 'Settings', description: 'Platform JSON settings with an audit reason' },
};

function FadingTitle({ title, count }) {
  const [displayedTitle, setDisplayedTitle] = useState(title);
  const [opacity, setOpacity] = useState(1);
  const [translateY, setTranslateY] = useState(0);
  useEffect(() => {
    if (title === displayedTitle) return undefined;
    setOpacity(0);
    setTranslateY(-5);
    const timer = setTimeout(() => {
      setDisplayedTitle(title);
      setTranslateY(5);
      requestAnimationFrame(() => { setOpacity(1); setTranslateY(0); });
    }, 160);
    return () => clearTimeout(timer);
  }, [title, displayedTitle]);
  return <h1 className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
    <span className="inline-block transition-[opacity,transform] duration-200" style={{ opacity, transform: `translateY(${translateY}px)` }}>{displayedTitle}</span>
    {count !== undefined && <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black text-slate-950">{count}</span>}
  </h1>;
}

function Card({ title, action, children, className = '' }) {
  return <section className={`glass-card rounded-3xl p-4 sm:p-5 ${className}`}>
    {(title || action) && <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-black text-slate-900 dark:text-white">{title}</h2>{action}</div>}
    {children}
  </section>;
}

function EmptyState({ title, detail }) {
  return <div className="flex min-h-36 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-5 py-7 text-center dark:border-white/10">
    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-600 dark:text-amber-300" aria-hidden="true">
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7h8M8 11h8m-8 4h4m-7 5h14a2 2 0 002-2V6a2 2 0 00-2-2H7L3 8v10a2 2 0 002 2z" /></svg>
    </span>
    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</p>
    {detail && <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">{detail}</p>}
  </div>;
}

function LoadingState() {
  return <div role="status" className="flex min-h-36 flex-col items-center justify-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400"><span className="h-7 w-7 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-500" />Loading records…</div>;
}

function Feedback({ value }) {
  if (!value?.message) return null;
  const success = value.type === 'success';
  return <div role={success ? 'status' : 'alert'} className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${success ? 'border-amber-400/40 bg-amber-100/70 text-slate-800 dark:bg-amber-400/10 dark:text-amber-100' : 'border-rose-300/60 bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'}`}>
    <span className="mr-2" aria-hidden="true">{success ? '✓' : '!'}</span>{value.message}
  </div>;
}

const Icon = ({ children }) => <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">{children}</svg>;

export default function CollegeAdminOperations({ activeTab = 'overview' }) {
  const [data, setData] = useState({ requests: [], assignments: [], years: [], settings: [], audit: [], clubs: [], venues: [], users: [], blocks: {} });
  const [loadState, setLoadState] = useState({ status: 'loading', message: '' });
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(null);
  const [triggerRect, setTriggerRect] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [assignment, setAssignment] = useState({ user_id: '', role: 'CLUB_ADMIN', scope_type: 'club', scope_id: '', reason: '' });
  const [year, setYear] = useState({ name: '', starts_on: '', ends_on: '', is_active: false, reason: '' });
  const [block, setBlock] = useState({ venue_id: '', starts_at: '', ends_at: '', reason: '' });
  const [setting, setSetting] = useState({ key: '', value: '{\n  \n}', reason: '' });
  const [clubForm, setClubForm] = useState({ name: '', code: '', category: 'Technical', description: '' });
  const [venueForm, setVenueForm] = useState({ name: '', code: '', capacity: '', venue_type: 'Seminar Hall', location: '', amenities: '' });
  const [confirm, setConfirm] = useState(null);
  const [confirmReason, setConfirmReason] = useState('');

  const refresh = useCallback(async () => {
    setLoadState({ status: 'loading', message: '' });
    try {
      const [requestData, assignments, years, settings, audit, clubs, venues, users] = await Promise.all([
        adminApi.getRequests(), adminApi.getRoleAssignments(), adminApi.getAcademicYears(), adminApi.getSettings(),
        adminApi.getAuditLog(), clubsApi.getClubs(), venuesApi.getVenues(), usersApi.getUsers(),
      ]);
      const venueRows = rows(venues);
      const blockPairs = await Promise.all(venueRows.map(async (venue) => [venue.id, await adminApi.getVenueBlocks(venue.id)]));
      setData({ requests: rows(requestData), assignments: rows(assignments), years: rows(years), settings: rows(settings), audit: rows(audit), clubs: rows(clubs), venues: venueRows, users: rows(users), blocks: Object.fromEntries(blockPairs.map(([id, value]) => [id, rows(value)])) });
      setLoadState({ status: 'ready', message: '' });
    } catch (error) {
      setLoadState({ status: 'error', message: error.message || 'Could not load College Admin records.' });
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    setModal(null);
    setConfirm(null);
    setFeedback({ type: '', message: '' });
  }, [activeTab]);

  const openModal = (kind, event) => {
    if (event?.currentTarget) setTriggerRect(event.currentTarget.getBoundingClientRect());
    setFeedback({ type: '', message: '' });
    setModal(kind);
  };
  const closeModal = () => { if (!busy) { setModal(null); setFeedback({ type: '', message: '' }); } };
  const openConfirm = (next, event) => {
    if (event?.currentTarget) setTriggerRect(event.currentTarget.getBoundingClientRect());
    setFeedback({ type: '', message: '' });
    setConfirm(next);
    setConfirmReason('');
  };

  const runConfirmedAction = async () => {
    if (!confirm || !confirmReason.trim()) return;
    setBusy(true);
    try {
      if (confirm.kind === 'cancel') await adminApi.cancel(confirm.event.id, confirmReason.trim());
      if (confirm.kind === 'rollback') await adminApi.rollback(confirm.event.id, confirm.stage, confirmReason.trim());
      if (confirm.kind === 'end-role') await adminApi.endRoleAssignment(confirm.assignment.id, confirmReason.trim());
      setFeedback({ type: 'success', message: confirm.kind === 'cancel' ? 'Event request cancelled and recorded.' : confirm.kind === 'rollback' ? 'Workflow rolled back and recorded.' : 'Role assignment ended and recorded.' });
      await refresh();
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'The action could not be completed. Review the current record and try again.' });
    } finally { setBusy(false); }
  };

  const submit = async (event, operation, successMessage, reset) => {
    event.preventDefault();
    setBusy(true);
    setFeedback({ type: '', message: '' });
    try {
      await operation();
      reset?.();
      setFeedback({ type: 'success', message: successMessage });
      await refresh();
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'The request could not be saved.' });
    } finally { setBusy(false); }
  };

  const primaryAction = {
    clubs: ['Add Club', 'club'], venues: ['Add Venue', 'venue'], staff: ['Assign Role', 'role'],
    years: ['Add Academic Year', 'year'], settings: ['Add Setting', 'setting'],
  }[activeTab];
  const page = tabs[activeTab] || tabs.overview;
  const visibleUsers = useMemo(() => data.users.filter((user) => activeTab === 'students' ? user.role === 'STUDENT' : user.role !== 'STUDENT'), [activeTab, data.users]);

  const field = (label, props) => <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>{label}</span><input {...props} className={`${inputClass} ${props.className || ''}`} /></label>;
  const reasonField = (value, onChange) => <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Reason</span><textarea required rows={3} value={value} onChange={onChange} className={inputClass} placeholder="Explain why this change is needed" /></label>;
  const renderModalHeader = (title, detail) => <div className="mb-4 flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-white/10"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-700 dark:text-amber-300"><Icon><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-7-7h14" /></Icon></span><div><h2 className="text-base font-black text-slate-900 dark:text-white">{title}</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p></div></div>;
  const formActions = (label) => <div className="mt-5 flex justify-end gap-2"><button type="button" className={secondaryButtonClass} onClick={closeModal} disabled={busy}>Close</button><button type="submit" className={buttonClass} disabled={busy}>{busy ? 'Saving…' : label}</button></div>;

  return <div className="mx-auto w-full max-w-6xl space-y-4 pb-8 animate-card-cascade">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><FadingTitle title={page.title} count={activeTab === 'overview' ? data.requests.length : undefined} /><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{page.description}</p></div>
      <div className="flex items-center gap-2">
        <button type="button" className={secondaryButtonClass} onClick={refresh} disabled={loadState.status === 'loading'} aria-label="Refresh records"><Icon><path strokeLinecap="round" strokeLinejoin="round" d="M20 7v5h-5M4 17v-5h5m-3.2-3a7 7 0 0111.8-2L20 12M4 12l2.4 5a7 7 0 0011.8-2" /></Icon><span className="hidden sm:inline">Refresh</span></button>
        {primaryAction && <button type="button" className={buttonClass} onClick={(event) => openModal(primaryAction[1], event)}><Icon><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-7-7h14" /></Icon>{primaryAction[0]}</button>}
      </div>
    </div>

    {loadState.status === 'loading' ? <Card><LoadingState /></Card> : loadState.status === 'error' ? <Card><div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Records could not be loaded</p><p className="mt-1 text-xs">{loadState.message}</p><button className={`${secondaryButtonClass} mt-3`} onClick={refresh}>Try again</button></div></Card> : null}

    {loadState.status === 'ready' && activeTab === 'overview' && <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
      <Card title="Event monitoring · exceptional actions">
        {data.requests.length ? <div className="space-y-2">{data.requests.map((event) => <article key={event.id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-black text-slate-900 dark:text-white">{event.title}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{event.club_name || event.club} · {event.status} · {event.current_stage || 'No active stage'}</p></div><div className="flex flex-wrap gap-2"><button className={secondaryButtonClass} onClick={(e) => openConfirm({ kind: 'cancel', event }, e)} disabled={['CANCELLED', 'REJECTED'].includes(event.status)}>Cancel…</button><LiquidSelect value="" onChange={(stage) => stage && openConfirm({ kind: 'rollback', event, stage })} options={stageChoices.map((stage) => ({ value: stage, label: `Rollback to ${stage}` }))} placeholder="Rollback…" buttonClassName="min-w-36 rounded-full border border-slate-200 bg-white/70 px-3 py-2 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200" /></div></div></article>)}</div> : <EmptyState title="No event requests returned by the API" detail="New requests will appear here when they are available." />}
      </Card>
      <Card title="Immutable admin audit log">
        <div className="max-h-[34rem] space-y-2 overflow-y-auto pr-1 custom-scrollbar">{data.audit.length ? data.audit.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200/80 p-3 dark:border-white/10"><p className="text-xs font-black text-slate-900 dark:text-white">{item.action_type} · {item.admin_user_name || item.admin_user}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{new Date(item.created_at).toLocaleString()} · Request {item.request || '—'} · {item.target_type}:{item.target_id}</p>{item.reason && <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{item.reason}</p>}</article>) : <EmptyState title="No admin actions recorded" detail="Administrative changes will be listed here with their audit reasons." />}</div>
      </Card>
    </div>}

    {loadState.status === 'ready' && activeTab === 'clubs' && <Card title="Club directory">
      {data.clubs.length ? <div className="grid gap-3 sm:grid-cols-2">{data.clubs.map((club) => <article key={club.id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-black/10"><div className="flex items-start justify-between gap-2"><div><h3 className="font-black text-slate-900 dark:text-white">{club.name}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{club.code} · {club.category || 'Club'}</p></div><span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-black text-amber-800 dark:text-amber-200">{club.is_active ? 'Active' : 'Inactive'}</span></div><p className="mt-3 text-xs text-slate-600 dark:text-slate-300">{club.description || 'No description provided.'}</p><p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">{club.members_count ?? 0} members</p></article>)}</div> : <EmptyState title="No clubs returned by the API" />}
    </Card>}

    {loadState.status === 'ready' && activeTab === 'venues' && <div className="space-y-4"><Card title="Venue directory" action={<button type="button" className={secondaryButtonClass} onClick={(event) => { setBlock((old) => ({ ...old, venue_id: data.venues[0]?.id ? String(data.venues[0].id) : '' })); openModal('block', event); }}>Block maintenance…</button>}>
      {data.venues.length ? <div className="grid gap-3 sm:grid-cols-2">{data.venues.map((venue) => <article key={venue.id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-black/10"><div className="flex items-start justify-between gap-2"><div><h3 className="font-black text-slate-900 dark:text-white">{venue.name}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{venue.code} · {venue.location || 'Location not set'}</p></div><span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-black text-amber-900 dark:text-amber-200">{venue.is_active ? 'Active' : 'Inactive'}</span></div><p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Capacity {venue.capacity} · {venue.venue_type}</p><div className="mt-3 border-t border-slate-200/70 pt-3 dark:border-white/10">{(data.blocks[venue.id] || []).length ? data.blocks[venue.id].map((item) => <p key={item.id} className="py-1 text-[11px] text-slate-500 dark:text-slate-400">Maintenance · {new Date(item.starts_at).toLocaleString()} — {new Date(item.ends_at).toLocaleString()} · {item.reason}</p>) : <p className="text-[11px] text-slate-500 dark:text-slate-400">No maintenance blocks.</p>}</div></article>)}</div> : <EmptyState title="No venues returned by the API" />}
    </Card></div>}

    {loadState.status === 'ready' && activeTab === 'students' && <Card title="Student directory">
      {visibleUsers.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Identifier</th><th className="px-3 py-2">Department</th><th className="px-3 py-2">Role</th><th className="px-3 py-2">Status</th></tr></thead><tbody>{visibleUsers.map((user) => <tr key={user.id} className="border-t border-slate-200/70 dark:border-white/10"><td className="px-3 py-3 font-bold text-slate-900 dark:text-white">{user.name}<span className="mt-0.5 block font-normal text-slate-500">{user.email}</span></td><td className="px-3 py-3">{user.registration_id || user.staff_id || '—'}</td><td className="px-3 py-3">{user.department || '—'}</td><td className="px-3 py-3">{user.role}</td><td className="px-3 py-3">{user.is_active ? 'Active' : 'Inactive'}</td></tr>)}</tbody></table></div> : <EmptyState title="No students returned by the API" />}
      <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">Directory view uses the existing role-filterable users API.</p>
    </Card>}

    {loadState.status === 'ready' && activeTab === 'staff' && <div className="space-y-4">
      <Card title="Staff directory">
        {visibleUsers.length ? <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Identifier</th><th className="px-3 py-2">Department</th><th className="px-3 py-2">Role</th><th className="px-3 py-2">Status</th><th className="px-3 py-2 text-right">Action</th></tr></thead><tbody>{visibleUsers.map((user) => <tr key={user.id} className="border-t border-slate-200/70 dark:border-white/10"><td className="px-3 py-3 font-bold text-slate-900 dark:text-white">{user.name}<span className="mt-0.5 block font-normal text-slate-500">{user.email}</span></td><td className="px-3 py-3">{user.staff_id || user.registration_id || '—'}</td><td className="px-3 py-3">{user.department || '—'}</td><td className="px-3 py-3"><span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-black text-amber-800 dark:text-amber-200">{user.role}</span></td><td className="px-3 py-3">{user.is_active ? 'Active' : 'Inactive'}</td><td className="px-3 py-3 text-right"><button type="button" className={secondaryButtonClass} onClick={(e) => { const nextRole = roleChoices.includes(user.role) ? user.role : 'CLUB_ADVISOR'; const scope_type = nextRole === 'VENUE_COORDINATOR' ? 'venue' : ['CLUB_ADMIN', 'CLUB_ADVISOR', 'EVENT_IN_CHARGE'].includes(nextRole) ? 'club' : 'none'; setAssignment({ user_id: String(user.id), role: nextRole, scope_type, scope_id: '', reason: '' }); openModal('role', e); }}>Change Role</button></td></tr>)}</tbody></table></div> : <EmptyState title="No staff returned by the API" />}
      </Card>
      <Card title="Role assignment lifecycle">
        {data.assignments.length ? <div className="space-y-2">{data.assignments.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><div><p className="text-sm font-black text-slate-900 dark:text-white">{item.user_name || `User #${item.user}`} · {item.role}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.scope_type}{item.scope_id ? `:${item.scope_id}` : ' · Global'} · {item.effective_to ? `Ended ${new Date(item.effective_to).toLocaleString()}` : 'Active'}</p>{item.end_reason && <p className="mt-1 text-xs text-slate-500">Reason: {item.end_reason}</p>}</div>{!item.effective_to && <button className={secondaryButtonClass} onClick={(e) => openConfirm({ kind: 'end-role', assignment: item }, e)}>End assignment…</button>}</article>)}</div> : <EmptyState title="No role assignments recorded" detail="Create an assignment to begin tracking role history." />}
      </Card>
    </div>}

    {loadState.status === 'ready' && activeTab === 'years' && <Card title="Academic year calendar">
      {data.years.length ? <div className="grid gap-3 sm:grid-cols-2">{data.years.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-black/10"><div className="flex items-center justify-between gap-2"><h3 className="font-black text-slate-900 dark:text-white">{item.name}</h3>{item.is_active && <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black text-slate-950">Active</span>}</div><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{item.starts_on} to {item.ends_on}</p></article>)}</div> : <EmptyState title="No academic years configured" detail="Add a date range to establish the academic calendar." />}
    </Card>}

    {loadState.status === 'ready' && activeTab === 'settings' && <Card title="Platform settings">
      {data.settings.length ? <div className="space-y-2">{data.settings.map((item) => <article key={item.key} className="rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><p className="text-xs font-black text-slate-900 dark:text-white">{item.key}</p><pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-slate-100/70 p-3 text-[11px] text-slate-700 dark:bg-black/20 dark:text-slate-300">{JSON.stringify(item.value, null, 2)}</pre></article>)}</div> : <EmptyState title="No platform settings configured" detail="Settings saved here are recorded in the administrative audit log." />}
    </Card>}

    <MorphModal isOpen={!!modal} onClose={closeModal} triggerRect={triggerRect} maxWidth="max-w-xl" className="glass-card max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6">
      {modal === 'role' && <>{renderModalHeader('Assign Role', 'Choose the account, role, and scope. A reason is recorded in the audit log.')}<form onSubmit={(e) => submit(e, () => adminApi.assignRole(assignment), 'Role assignment saved.', () => setAssignment({ user_id: '', role: 'CLUB_ADMIN', scope_type: 'club', scope_id: '', reason: '' }))} className="space-y-3"><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>User</span><select required value={assignment.user_id} onChange={(e) => setAssignment({ ...assignment, user_id: e.target.value })} className={inputClass}><option value="">Select user</option>{data.users.map((user) => <option key={user.id} value={user.id}>{user.name} · {user.email}</option>)}</select></label><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Role</span><LiquidSelect value={assignment.role} onChange={(role) => { const scope_type = role === 'VENUE_COORDINATOR' ? 'venue' : ['CLUB_ADMIN', 'CLUB_ADVISOR', 'EVENT_IN_CHARGE'].includes(role) ? 'club' : 'none'; setAssignment({ ...assignment, role, scope_type, scope_id: '' }); }} options={roleChoices} buttonClassName="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-sm dark:border-white/10 dark:bg-black/20" /></label>{assignment.scope_type !== 'none' && <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>{assignment.scope_type === 'club' ? 'Club' : 'Venue'}</span><select required value={assignment.scope_id} onChange={(e) => setAssignment({ ...assignment, scope_id: e.target.value })} className={inputClass}><option value="">Choose {assignment.scope_type}</option>{(assignment.scope_type === 'club' ? data.clubs : data.venues).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}{reasonField(assignment.reason, (e) => setAssignment({ ...assignment, reason: e.target.value }))}<Feedback value={feedback} />{formActions('Assign role')}</form></>}
      {modal === 'year' && <>{renderModalHeader('Add Academic Year', 'Date ranges cannot overlap. You may mark the new year active.')}<form onSubmit={(e) => submit(e, () => adminApi.createAcademicYear(year), 'Academic year saved.', () => setYear({ name: '', starts_on: '', ends_on: '', is_active: false, reason: '' }))} className="space-y-3">{field('Name', { required: true, value: year.name, onChange: (e) => setYear({ ...year, name: e.target.value }), placeholder: '2027–28' })}<div className="grid gap-3 sm:grid-cols-2">{field('Starts on', { required: true, type: 'date', value: year.starts_on, onChange: (e) => setYear({ ...year, starts_on: e.target.value }) })}{field('Ends on', { required: true, type: 'date', value: year.ends_on, onChange: (e) => setYear({ ...year, ends_on: e.target.value }) })}</div><label className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-3 text-xs font-bold text-slate-700 dark:border-white/10 dark:text-slate-300"><input type="checkbox" checked={year.is_active} onChange={(e) => setYear({ ...year, is_active: e.target.checked })} className="h-4 w-4 accent-amber-500" />Set as the active academic year</label>{reasonField(year.reason, (e) => setYear({ ...year, reason: e.target.value }))}<Feedback value={feedback} />{formActions('Save academic year')}</form></>}
      {modal === 'setting' && <>{renderModalHeader('Save Platform Setting', 'Value must be valid JSON. Every update needs a reason.')}<form onSubmit={(e) => submit(e, () => adminApi.updateSetting(setting.key, JSON.parse(setting.value), setting.reason), 'Platform setting saved.', () => setSetting({ key: '', value: '{\n  \n}', reason: '' }))} className="space-y-3">{field('Setting key', { required: true, value: setting.key, onChange: (e) => setSetting({ ...setting, key: e.target.value }), placeholder: 'registration_policy' })}<label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>JSON value</span><textarea required rows={6} value={setting.value} onChange={(e) => setSetting({ ...setting, value: e.target.value })} className={`${inputClass} font-mono`} /></label>{reasonField(setting.reason, (e) => setSetting({ ...setting, reason: e.target.value }))}<Feedback value={feedback} />{formActions('Save setting')}</form></>}
      {modal === 'block' && <>{renderModalHeader('Create Venue Maintenance Block', 'The block records its reason and reports pending event conflicts.')}<form onSubmit={(e) => submit(e, () => adminApi.createVenueBlock(block.venue_id, { starts_at: new Date(block.starts_at).toISOString(), ends_at: new Date(block.ends_at).toISOString(), reason: block.reason }), 'Venue maintenance block saved.', () => setBlock({ venue_id: '', starts_at: '', ends_at: '', reason: '' }))} className="space-y-3"><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Venue</span><select required value={block.venue_id} onChange={(e) => setBlock({ ...block, venue_id: e.target.value })} className={inputClass}><option value="">Choose venue</option>{data.venues.map((venue) => <option key={venue.id} value={venue.id}>{venue.name}</option>)}</select></label><div className="grid gap-3 sm:grid-cols-2">{field('Starts at', { required: true, type: 'datetime-local', value: block.starts_at, onChange: (e) => setBlock({ ...block, starts_at: e.target.value }) })}{field('Ends at', { required: true, type: 'datetime-local', value: block.ends_at, onChange: (e) => setBlock({ ...block, ends_at: e.target.value }) })}</div>{reasonField(block.reason, (e) => setBlock({ ...block, reason: e.target.value }))}<Feedback value={feedback} />{formActions('Create block')}</form></>}
      {modal === 'club' && <>{renderModalHeader('Add Club', 'Create a club directory record.')}<form onSubmit={(e) => submit(e, () => clubsApi.createClub({ ...clubForm, code: clubForm.code.trim().toUpperCase() }), 'Club saved.', () => setClubForm({ name: '', code: '', category: 'Technical', description: '' }))} className="space-y-3">{field('Club name', { required: true, value: clubForm.name, onChange: (e) => setClubForm({ ...clubForm, name: e.target.value }) })}{field('Club code', { required: true, value: clubForm.code, onChange: (e) => setClubForm({ ...clubForm, code: e.target.value }), placeholder: 'CLUB-TECH' })}{field('Category', { required: true, value: clubForm.category, onChange: (e) => setClubForm({ ...clubForm, category: e.target.value }) })}<label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Description</span><textarea rows={3} value={clubForm.description} onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })} className={inputClass} /></label><Feedback value={feedback} />{formActions('Add Club')}</form></>}
      {modal === 'venue' && <>{renderModalHeader('Add Venue', 'Add a facility to the college venue directory.')}<form onSubmit={(e) => submit(e, () => venuesApi.createVenue({ ...venueForm, capacity: Number(venueForm.capacity), amenities: venueForm.amenities.split(',').map((item) => item.trim()).filter(Boolean) }), 'Venue saved.', () => setVenueForm({ name: '', code: '', capacity: '', venue_type: 'Seminar Hall', location: '', amenities: '' }))} className="space-y-3">{field('Venue name', { required: true, value: venueForm.name, onChange: (e) => setVenueForm({ ...venueForm, name: e.target.value }) })}<div className="grid gap-3 sm:grid-cols-2">{field('Code', { required: true, value: venueForm.code, onChange: (e) => setVenueForm({ ...venueForm, code: e.target.value }) })}{field('Capacity', { required: true, min: 1, type: 'number', value: venueForm.capacity, onChange: (e) => setVenueForm({ ...venueForm, capacity: e.target.value }) })}</div><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Type</span><LiquidSelect value={venueForm.venue_type} onChange={(venue_type) => setVenueForm({ ...venueForm, venue_type })} options={['Large Hall', 'Seminar Hall', 'Computing Lab', 'Outdoor Amphitheatre', 'Workshop Arena', 'Conference Room']} buttonClassName="w-full rounded-xl border border-slate-200 bg-white text-left text-sm dark:border-white/10 dark:bg-black/20" /></label>{field('Location', { required: true, value: venueForm.location, onChange: (e) => setVenueForm({ ...venueForm, location: e.target.value }) })}{field('Amenities (comma separated)', { value: venueForm.amenities, onChange: (e) => setVenueForm({ ...venueForm, amenities: e.target.value }) })}<Feedback value={feedback} />{formActions('Add Venue')}</form></>}
    </MorphModal>

    <MorphModal isOpen={!!confirm} onClose={() => { if (!busy) { setConfirm(null); setFeedback({ type: '', message: '' }); } }} triggerRect={triggerRect} maxWidth="max-w-lg" className="glass-card rounded-3xl p-5 sm:p-6">
      {confirm && <><div className="mb-4 flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-700 dark:text-amber-300"><Icon><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.8L2.9 17a2 2 0 001.7 3h14.8a2 2 0 001.7-3l-7.4-13.2a2 2 0 00-3.4 0z" /></Icon></span><div><h2 className="text-base font-black text-slate-900 dark:text-white">{confirm.kind === 'cancel' ? 'Confirm Event Cancellation' : confirm.kind === 'rollback' ? 'Confirm Workflow Rollback' : 'Confirm Role Assignment End'}</h2><p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">This high-impact action changes the active workflow or assignment and creates an immutable audit record.</p></div></div>{confirm.kind !== 'end-role' && <div className="mb-3 rounded-2xl bg-slate-100/80 p-3 text-xs dark:bg-white/5"><p className="font-black text-slate-900 dark:text-white">{confirm.event.title}</p><p className="mt-1 text-slate-500 dark:text-slate-400">{confirm.kind === 'rollback' ? `Return to ${confirm.stage}` : 'Cancellation is permanent in the event history.'}</p></div>}{confirm.kind === 'end-role' && <div className="mb-3 rounded-2xl bg-slate-100/80 p-3 text-xs dark:bg-white/5"><p className="font-black text-slate-900 dark:text-white">{confirm.assignment.user_name || `User #${confirm.assignment.user}`} · {confirm.assignment.role}</p><p className="mt-1 text-slate-500 dark:text-slate-400">Ending this assignment will update the user’s current role and scope.</p></div>}{reasonField(confirmReason, (e) => setConfirmReason(e.target.value))}<Feedback value={feedback} /><div className="mt-5 flex justify-end gap-2"><button type="button" className={secondaryButtonClass} onClick={() => { setConfirm(null); setFeedback({ type: '', message: '' }); }} disabled={busy}>Cancel</button><button type="button" className={buttonClass} onClick={runConfirmedAction} disabled={busy || !confirmReason.trim() || feedback.type === 'success'}>{busy ? 'Processing…' : 'Confirm action'}</button></div></>}
    </MorphModal>
  </div>;
}
