import { useCallback, useEffect, useState } from 'react';
import adminApi from './api/admin';
import clubsApi from './api/clubs';
import venuesApi from './api/venues';
import usersApi from './api/users';

const rows = (value) => Array.isArray(value) ? value : value?.results || [];
const inputClass = 'w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#17191d] px-3 py-2 text-sm text-slate-900 dark:text-white';
const buttonClass = 'rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50';
const roleChoices = ['CLUB_ADMIN', 'CLUB_ADVISOR', 'EVENT_IN_CHARGE', 'VENUE_COORDINATOR', 'HRD_CELL', 'PRINCIPAL'];
const stageChoices = ['CLUB_ADVISOR', 'EVENT_IN_CHARGE', 'VENUE_COORDINATOR', 'HRD_CELL', 'PRINCIPAL'];

function Section({ title, children }) {
  return <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#1e2024]">
    <h2 className="mb-4 text-lg font-black text-slate-900 dark:text-white">{title}</h2>{children}
  </section>;
}

export default function CollegeAdminOperations() {
  const [data, setData] = useState({ requests: [], assignments: [], years: [], settings: [], audit: [], clubs: [], venues: [], users: [], blocks: {} });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState('');
  const [assignment, setAssignment] = useState({ user_id: '', role: 'CLUB_ADMIN', scope_type: 'club', scope_id: '', reason: '' });
  const [year, setYear] = useState({ name: '', starts_on: '', ends_on: '', reason: '' });
  const [block, setBlock] = useState({ venue_id: '', starts_at: '', ends_at: '', reason: '' });
  const [setting, setSetting] = useState({ key: '', value: '{\n  \n}', reason: '' });

  const refresh = useCallback(async () => {
    setBusy(true);
    setNotice('');
    try {
      const [requestData, assignments, years, settings, audit, clubs, venues, users] = await Promise.all([
        adminApi.getRequests(), adminApi.getRoleAssignments(), adminApi.getAcademicYears(), adminApi.getSettings(),
        adminApi.getAuditLog(), clubsApi.getClubs(), venuesApi.getVenues(), usersApi.getUsers(),
      ]);
      const venueRows = rows(venues);
      const blockPairs = await Promise.all(venueRows.map(async (venue) => [venue.id, await adminApi.getVenueBlocks(venue.id)]));
      setData({ requests: rows(requestData), assignments: rows(assignments), years: rows(years), settings: rows(settings), audit: rows(audit), clubs: rows(clubs), venues: venueRows, users: rows(users), blocks: Object.fromEntries(blockPairs) });
    } catch (error) {
      setNotice(error.message || 'Could not load College Admin records.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const runAction = async () => {
    if (!action || !reason.trim()) return;
    setBusy(true);
    try {
      if (action.kind === 'cancel') await adminApi.cancel(action.event.id, reason.trim());
      else await adminApi.rollback(action.event.id, action.stage, reason.trim());
      setAction(null); setReason(''); setNotice('Administrative action recorded.'); await refresh();
    } catch (error) {
      setNotice(error.message || 'Action failed. Refresh and review the current event state.');
    } finally { setBusy(false); }
  };

  const assignRole = async (event) => {
    event.preventDefault();
    try { await adminApi.assignRole(assignment); setAssignment({ ...assignment, user_id: '', scope_id: '', reason: '' }); setNotice('Role assignment saved.'); await refresh(); }
    catch (error) { setNotice(error.message || 'Role assignment failed.'); }
  };

  const createYear = async (event) => {
    event.preventDefault();
    try { await adminApi.createAcademicYear(year); setYear({ name: '', starts_on: '', ends_on: '', reason: '' }); setNotice('Academic year saved.'); await refresh(); }
    catch (error) { setNotice(error.message || 'Academic year could not be saved.'); }
  };

  const createBlock = async (event) => {
    event.preventDefault();
    try { await adminApi.createVenueBlock(block.venue_id, { starts_at: new Date(block.starts_at).toISOString(), ends_at: new Date(block.ends_at).toISOString(), reason: block.reason }); setBlock({ venue_id: '', starts_at: '', ends_at: '', reason: '' }); setNotice('Venue maintenance block saved.'); await refresh(); }
    catch (error) { setNotice(error.message || 'Venue block could not be saved.'); }
  };

  const saveSetting = async (event) => {
    event.preventDefault();
    try { await adminApi.updateSetting(setting.key, JSON.parse(setting.value), setting.reason); setSetting({ key: '', value: '{\n  \n}', reason: '' }); setNotice('Platform setting saved.'); await refresh(); }
    catch (error) { setNotice(error.message || 'Setting must contain valid JSON.'); }
  };

  return <div className="mx-auto w-full max-w-6xl space-y-4 pb-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-black text-slate-900 dark:text-white">College Admin Operations</h1><p className="text-sm text-slate-500 dark:text-slate-400">Live monitoring and platform administration</p></div>
      <button className={buttonClass} onClick={refresh} disabled={busy}>{busy ? 'Refreshing…' : 'Refresh records'}</button>
    </div>
    {notice && <div role="status" className="rounded-xl border border-amber-400/40 bg-amber-100/60 p-3 text-sm text-slate-800 dark:bg-amber-400/10 dark:text-amber-100">{notice}</div>}

    <Section title="Event monitoring and exceptional actions">
      <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead><tr className="text-slate-500"><th className="p-2">Request</th><th>Club</th><th>Status</th><th>Current stage</th><th>Actions</th></tr></thead><tbody>
        {data.requests.map((event) => <tr key={event.id} className="border-t border-slate-100 dark:border-white/10"><td className="p-2 font-bold">{event.title} <span className="font-normal text-slate-500">#{event.id}</span></td><td>{event.club_name || event.club}</td><td>{event.status}</td><td>{event.current_stage}</td><td className="space-x-2 py-2">
          {!['CANCELLED', 'REJECTED'].includes(event.status) && <button className="rounded-lg border border-red-300 px-2 py-1 text-xs text-red-700" onClick={() => { setAction({ kind: 'cancel', event }); setReason(''); }}>Cancel…</button>}
          {event.status !== 'CANCELLED' && event.current_stage !== 'COMPLETED' && <select aria-label={`Rollback stage for request ${event.id}`} className="max-w-44 rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-white/10" onChange={(e) => { if (e.target.value) { setAction({ kind: 'rollback', event, stage: e.target.value }); setReason(''); e.target.value = ''; } }} defaultValue=""><option value="">Rollback stage…</option>{stageChoices.map((stage) => <option key={stage} value={stage}>{stage}</option>)}</select>}
        </td></tr>)}
      </tbody></table>{!data.requests.length && <p className="py-5 text-sm text-slate-500">No event requests returned by the API.</p>}</div>
    </Section>

    <Section title="Role assignment lifecycle">
      <form onSubmit={assignRole} className="grid gap-2 md:grid-cols-6">
        <select required className={inputClass} value={assignment.user_id} onChange={(e) => setAssignment({ ...assignment, user_id: e.target.value })}><option value="">Select user</option>{data.users.map((user) => <option key={user.id} value={user.id}>{user.name} · {user.email}</option>)}</select>
        <select className={inputClass} value={assignment.role} onChange={(e) => setAssignment({ ...assignment, role: e.target.value, scope_type: e.target.value === 'VENUE_COORDINATOR' ? 'venue' : ['CLUB_ADMIN', 'CLUB_ADVISOR', 'EVENT_IN_CHARGE'].includes(e.target.value) ? 'club' : 'none', scope_id: '' })}>{roleChoices.map((role) => <option key={role}>{role}</option>)}</select>
        {assignment.scope_type !== 'none' && <select required className={inputClass} value={assignment.scope_id} onChange={(e) => setAssignment({ ...assignment, scope_id: e.target.value })}><option value="">Choose {assignment.scope_type}</option>{(assignment.scope_type === 'club' ? data.clubs : data.venues).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>}
        <input required className={inputClass} placeholder="Assignment reason" value={assignment.reason} onChange={(e) => setAssignment({ ...assignment, reason: e.target.value })}/><button className={buttonClass}>Assign role</button>
      </form>
      <div className="mt-4 divide-y divide-slate-100 dark:divide-white/10">{data.assignments.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span>{item.user_name} · {item.role} · {item.scope_type}:{item.scope_id} · {item.effective_to ? 'Ended' : 'Active'}</span>{!item.effective_to && <button className="rounded-lg border px-2 py-1 text-xs" onClick={async () => { const reason = window.prompt('Reason for ending this assignment'); if (!reason?.trim()) return; try { await adminApi.endRoleAssignment(item.id, reason.trim()); setNotice('Assignment ended.'); await refresh(); } catch (error) { setNotice(error.message || 'Could not end assignment.'); } }}>End with reason…</button>}</div>)}</div>
    </Section>

    <Section title="Venue maintenance">
      <form onSubmit={createBlock} className="grid gap-2 md:grid-cols-5"><select required className={inputClass} value={block.venue_id} onChange={(e) => setBlock({ ...block, venue_id: e.target.value })}><option value="">Choose venue</option>{data.venues.map((venue) => <option key={venue.id} value={venue.id}>{venue.name}</option>)}</select><input required type="datetime-local" className={inputClass} value={block.starts_at} onChange={(e) => setBlock({ ...block, starts_at: e.target.value })}/><input required type="datetime-local" className={inputClass} value={block.ends_at} onChange={(e) => setBlock({ ...block, ends_at: e.target.value })}/><input required className={inputClass} placeholder="Maintenance reason" value={block.reason} onChange={(e) => setBlock({ ...block, reason: e.target.value })}/><button className={buttonClass} disabled={!block.venue_id}>Create block</button></form>
      <div className="mt-4 grid gap-3 md:grid-cols-2">{data.venues.map((venue) => <div key={venue.id} className="rounded-2xl border border-slate-100 p-3 dark:border-white/10"><h3 className="font-bold">{venue.name}</h3>{(data.blocks[venue.id] || []).map((item) => <p key={item.id} className="mt-1 text-xs text-slate-500">{new Date(item.starts_at).toLocaleString()} – {new Date(item.ends_at).toLocaleString()} · {item.reason}</p>)}{!(data.blocks[venue.id] || []).length && <p className="mt-1 text-xs text-slate-500">No maintenance blocks.</p>}</div>)}</div>
    </Section>

    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Academic years"><form onSubmit={createYear} className="grid gap-2"><input required className={inputClass} placeholder="Name (e.g. 2026–27)" value={year.name} onChange={(e) => setYear({ ...year, name: e.target.value })}/><div className="grid grid-cols-2 gap-2"><input required type="date" className={inputClass} value={year.starts_on} onChange={(e) => setYear({ ...year, starts_on: e.target.value })}/><input required type="date" className={inputClass} value={year.ends_on} onChange={(e) => setYear({ ...year, ends_on: e.target.value })}/></div><input required className={inputClass} placeholder="Configuration reason" value={year.reason} onChange={(e) => setYear({ ...year, reason: e.target.value })}/><button className={buttonClass}>Add academic year</button></form><div className="mt-3 space-y-2">{data.years.map((item) => <p key={item.id} className="text-sm">{item.name}: {item.starts_on} to {item.ends_on} {item.is_active ? '· Active' : ''}</p>)}</div></Section>
      <Section title="Platform settings"><form onSubmit={saveSetting} className="space-y-2"><input required className={inputClass} placeholder="Setting key" value={setting.key} onChange={(e) => setSetting({ ...setting, key: e.target.value })}/><textarea required rows={4} className={`${inputClass} font-mono`} value={setting.value} onChange={(e) => setSetting({ ...setting, value: e.target.value })}/><input required className={inputClass} placeholder="Change reason" value={setting.reason} onChange={(e) => setSetting({ ...setting, reason: e.target.value })}/><button className={buttonClass}>Save JSON setting</button></form><div className="mt-3 space-y-2">{data.settings.map((item) => <pre key={item.key} className="overflow-x-auto rounded-xl bg-slate-50 p-2 text-xs dark:bg-black/20">{item.key}: {JSON.stringify(item.value)}</pre>)}</div></Section>
    </div>

    <Section title="Immutable admin audit log"><div className="max-h-80 space-y-2 overflow-auto">{data.audit.map((item) => <article key={item.id} className="rounded-xl border border-slate-100 p-3 text-xs dark:border-white/10"><p className="font-bold">{item.action_type} · {item.admin_user_name || item.admin_user} · {new Date(item.created_at).toLocaleString()}</p><p>Request {item.request || '—'} · {item.target_type}:{item.target_id}</p>{item.reason && <p>Reason: {item.reason}</p>}</article>)}{!data.audit.length && <p className="text-sm text-slate-500">No admin actions recorded.</p>}</div></Section>

    {action && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"><div role="dialog" aria-modal="true" aria-labelledby="admin-action-title" className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl dark:bg-[#1e2024]"><h2 id="admin-action-title" className="text-xl font-black">Confirm {action.kind} for {action.event.title}</h2><p className="mt-2 text-sm text-slate-500">This action will be recorded in the immutable admin audit log.</p>{action.kind === 'rollback' && <p className="mt-2 text-sm">Return to stage: <strong>{action.stage}</strong></p>}<textarea autoFocus rows={3} required className={`${inputClass} mt-4`} placeholder="Required reason" value={reason} onChange={(e) => setReason(e.target.value)}/><div className="mt-4 flex justify-end gap-2"><button className="rounded-xl border px-4 py-2 text-sm" onClick={() => setAction(null)}>Keep request</button><button className={buttonClass} disabled={busy || !reason.trim()} onClick={runAction}>Confirm {action.kind}</button></div></div></div>}
  </div>;
}
