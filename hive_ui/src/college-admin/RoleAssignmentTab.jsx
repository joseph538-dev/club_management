import { useCallback, useEffect, useMemo, useState } from 'react';
import adminApi from '../api/admin';
import clubsApi from '../api/clubs';
import venuesApi from '../api/venues';
import usersApi from '../api/users';
import LiquidSelect from '../LiquidSelect';
import { Card, ConfirmModal, EmptyState, Field, FormModal, LoadingState, PageHeader, Pagination, readError, rows, secondaryButton, usePage } from './shared';

const roleChoices = ['CLUB_ADMIN', 'CLUB_ADVISOR', 'EVENT_IN_CHARGE', 'VENUE_COORDINATOR', 'HRD_CELL', 'PRINCIPAL'];
const initialForm = { user_id: '', role: 'CLUB_ADMIN', scope_type: 'club', scope_id: '' };

function scopeFor(role) {
  if (role === 'VENUE_COORDINATOR') return 'venue';
  if (['CLUB_ADMIN', 'CLUB_ADVISOR', 'EVENT_IN_CHARGE'].includes(role)) return 'club';
  return 'none';
}

export default function RoleAssignmentTab() {
  const [assignments, setAssignments] = useState([]);
  const [delegations, setDelegations] = useState([]);
  const [users, setUsers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [form, setForm] = useState(initialForm);
  const [replaceTarget, setReplaceTarget] = useState(null);
  const [delegateTarget, setDelegateTarget] = useState(null);
  const [replaceDraft, setReplaceDraft] = useState(null);
  const [feedback, setFeedback] = useState({});
  const [busy, setBusy] = useState(false);
  const [triggerRect, setTriggerRect] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [confirmReason, setConfirmReason] = useState('');
  const [confirmFeedback, setConfirmFeedback] = useState({});
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmRect, setConfirmRect] = useState(null);
  const assignmentsPage = usePage(assignments, 10);
  const delegationsPage = usePage(delegations, 10);
  const directory = useMemo(() => users.filter((user) => !!user.staff_id || (user.role !== 'STUDENT' && user.role !== 'CLUB_ADMIN')), [users]);
  const directoryPage = usePage(directory, 10);
  const activeByUser = useMemo(() => new Map(assignments.filter((item) => !item.effective_to).map((item) => [item.user_id, item])), [assignments]);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [nextAssignments, nextUsers, nextClubs, nextVenues, nextDelegations] = await Promise.all([adminApi.getRoleAssignments(), usersApi.getUsers(), clubsApi.getClubs(), venuesApi.getVenues(), adminApi.getRoleDelegations()]);
      setAssignments(rows(nextAssignments)); setUsers(rows(nextUsers)); setClubs(rows(nextClubs)); setVenues(rows(nextVenues)); setDelegations(rows(nextDelegations));
    } catch (err) { setError(readError(err, 'Could not load staff and role assignment records.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openAssign = (event, user = null) => {
    setTriggerRect(event.currentTarget.getBoundingClientRect()); setFeedback({}); setReplaceTarget(null);
    setForm({ ...initialForm, user_id: user ? String(user.id) : '' }); setModal('assign');
  };
  const openReplace = (event, assignment) => {
    setTriggerRect(event.currentTarget.getBoundingClientRect()); setFeedback({}); setReplaceTarget(assignment);
    const role = assignment.role;
    setForm({ user_id: String(assignment.user_id), role, scope_type: scopeFor(role), scope_id: assignment.scope_id == null ? '' : String(assignment.scope_id) });
    setModal('replace');
  };
  const closeForm = () => { if (!busy) { setModal(''); setFeedback({}); } };
  const updateRole = (role) => setForm((current) => ({ ...current, role, scope_type: scopeFor(role), scope_id: '' }));
  const assign = async (event) => {
    event.preventDefault(); setBusy(true); setFeedback({});
    const target = { ...form, scope_id: form.scope_type === 'none' ? null : Number(form.scope_id) };
    try {
      await adminApi.assignRole({ ...target, reason: form.reason?.trim() || '' });
      setFeedback({ type: 'success', message: 'Role assignment saved.' });
      await load();
    } catch (err) { setFeedback({ type: 'error', message: readError(err, 'Role assignment could not be saved.') }); }
    finally { setBusy(false); }
  };
  const reviewReplacement = (event) => {
    event.preventDefault();
    setReplaceDraft({ ...form, scope_id: form.scope_type === 'none' ? null : Number(form.scope_id) });
    setConfirm(replaceTarget); setConfirmReason(''); setConfirmFeedback({}); setConfirmRect(triggerRect); setModal('');
  };
  const openEnd = (event, assignment) => { setConfirm(assignment); setReplaceDraft(null); setConfirmReason(''); setConfirmFeedback({}); setConfirmRect(event.currentTarget.getBoundingClientRect()); };
  const openDelegate = (event, assignment) => { setTriggerRect(event.currentTarget.getBoundingClientRect()); setDelegateTarget(assignment); setFeedback({}); setForm({ delegate_id: '', starts_at: new Date().toISOString().slice(0, 16), ends_at: '', reason: '' }); setModal('delegate'); };
  const reviewDelegation = (event) => { event.preventDefault(); setReplaceDraft({ type: 'delegate', data: { role: delegateTarget.role, scope_type: delegateTarget.scope_type, scope_id: delegateTarget.scope_id, delegator_id: delegateTarget.user_id, delegate_id: Number(form.delegate_id), starts_at: new Date(form.starts_at).toISOString(), ends_at: new Date(form.ends_at).toISOString() } }); setConfirm(delegateTarget); setConfirmReason(form.reason.trim()); setConfirmFeedback({}); setConfirmRect(triggerRect); setModal(''); };
  const openRevoke = (event, delegation) => { setConfirm({ ...delegation, type: 'revoke-delegation', user_name: delegation.delegator_name }); setReplaceDraft(null); setConfirmReason(''); setConfirmFeedback({}); setConfirmRect(event.currentTarget.getBoundingClientRect()); };
  const confirmWrite = async () => {
    if (!confirm || !confirmReason.trim()) return;
    setConfirmBusy(true); setConfirmFeedback({});
    try {
      if (replaceDraft?.type === 'delegate') {
        await adminApi.createRoleDelegation({ ...replaceDraft.data, reason: confirmReason.trim() });
        setConfirmFeedback({ type: 'success', message: 'Approval delegation created. The holder and delegate were notified.' });
      } else if (confirm?.type === 'revoke-delegation') {
        await adminApi.revokeRoleDelegation(confirm.id, confirmReason.trim());
        setConfirmFeedback({ type: 'success', message: 'Delegation revoked and recorded.' });
      } else if (replaceDraft) {
        await adminApi.endRoleAssignment(confirm.id, confirmReason.trim());
        try {
          await adminApi.assignRole({ ...replaceDraft, reason: confirmReason.trim() });
        } catch (err) {
          setConfirmFeedback({ type: 'error', message: `The prior assignment ended, but the replacement was not created: ${readError(err, 'assignment failed')}` });
          await load();
          return;
        }
        setConfirmFeedback({ type: 'success', message: 'Role assignment replaced and both actions recorded.' });
      } else {
        await adminApi.endRoleAssignment(confirm.id, confirmReason.trim());
        setConfirmFeedback({ type: 'success', message: 'Role assignment ended and recorded.' });
      }
      await load();
    } catch (err) { setConfirmFeedback({ type: 'error', message: readError(err, 'The role assignment action could not be completed.') }); }
    finally { setConfirmBusy(false); }
  };

  const selectedUser = (assignment) => users.find((user) => user.id === assignment.user_id);
  return <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade">
    <PageHeader title="Role Assignment" description="Staff directory, role assignment lifecycle, and scope changes" actions={<><button className={secondaryButton} onClick={load} disabled={loading}>Refresh</button><button className="liquid-tap rounded-full bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300" onClick={(event) => openAssign(event)}>Assign Role</button></>} />
    {loading ? <Card title="Role assignments"><LoadingState label="Loading staff and assignments…" /></Card> : error ? <Card title="Role assignments"><div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Role assignment data unavailable</p><p className="mt-1 text-xs">{error}</p><button className={`${secondaryButton} mt-3`} onClick={load}>Try again</button></div></Card> : <>
      <Card title="Active and historical assignments">{assignments.length ? <div className="space-y-2">{assignmentsPage.visible.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><div><p className="text-sm font-black text-slate-900 dark:text-white">{item.user_name} · {item.role}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.scope_type}{item.scope_id ? `:${item.scope_id}` : ' · Global'} · {item.effective_to ? `Ended ${new Date(item.effective_to).toLocaleString()}` : 'Active'}</p>{item.end_reason && <p className="mt-1 text-xs text-slate-500">End reason: {item.end_reason}</p>}</div>{!item.effective_to && <div className="flex gap-2">{['CLUB_ADVISOR', 'EVENT_IN_CHARGE', 'VENUE_COORDINATOR', 'HRD_CELL', 'PRINCIPAL'].includes(item.role) && <button className={secondaryButton} onClick={(event) => openDelegate(event, item)}>Delegate…</button>}<button className={secondaryButton} onClick={(event) => openReplace(event, item)}>Replace…</button><button className={secondaryButton} onClick={(event) => openEnd(event, item)}>End…</button></div>}</article>)}</div> : <EmptyState title="No role assignments recorded" detail="Use Assign Role to create the first assignment." />}<Pagination page={assignmentsPage.page} pageCount={assignmentsPage.pageCount} total={assignmentsPage.total} onChange={assignmentsPage.setPage} /></Card>
      <Card title="Approval delegations">{delegations.length ? <div className="space-y-2">{delegationsPage.visible.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><div><p className="text-sm font-black text-slate-900 dark:text-white">{item.delegate_name} covers for {item.delegator_name} · {item.role}</p><p className="mt-1 text-xs text-slate-500">{new Date(item.starts_at).toLocaleString()} – {new Date(item.ends_at).toLocaleString()} · {item.revoked_at ? 'Revoked' : 'Scheduled or active'} · {item.reason}</p></div>{item.can_revoke && <button className={secondaryButton} onClick={(event) => openRevoke(event, item)}>Revoke…</button>}</article>)}<Pagination page={delegationsPage.page} pageCount={delegationsPage.pageCount} total={delegationsPage.total} onChange={delegationsPage.setPage} /></div> : <EmptyState title="No approval delegations recorded" detail="Delegate an active role assignment when its holder is unavailable." />}</Card>
      <Card title="Staff directory · existing accounts">{directory.length ? <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><tr><th className="px-3 py-2">Staff member</th><th className="px-3 py-2">Staff ID</th><th className="px-3 py-2">Department</th><th className="px-3 py-2">Current role</th><th className="px-3 py-2">Assignment</th><th className="px-3 py-2">Action</th></tr></thead><tbody>{directoryPage.visible.map((user) => { const active = activeByUser.get(user.id); return <tr key={user.id} className="border-t border-slate-200/70 dark:border-white/10"><td className="px-3 py-3 font-bold text-slate-900 dark:text-white">{user.name}<span className="mt-0.5 block font-normal text-slate-500">{user.email}</span></td><td className="px-3 py-3">{user.staff_id || '—'}</td><td className="px-3 py-3">{user.department || '—'}</td><td className="px-3 py-3">{user.role}</td><td className="px-3 py-3">{active ? `${active.role} · ${active.scope_type}` : 'No active assignment'}</td><td className="px-3 py-3">{active ? <button className={secondaryButton} onClick={(event) => openReplace(event, active)}>Replace…</button> : <button className={secondaryButton} onClick={(event) => openAssign(event, user)} disabled={!user.is_active}>Assign…</button>}</td></tr>; })}</tbody></table></div> : <EmptyState title="No staff accounts returned by the API" detail="Staff accounts are provisioned outside this screen." />}<Pagination page={directoryPage.page} pageCount={directoryPage.pageCount} total={directoryPage.total} onChange={directoryPage.setPage} /></Card>
    </>}

    <FormModal open={modal === 'assign'} title="Assign Role" detail="Select an existing account and institutional scope. A reason is recorded." triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={closeForm} onSubmit={assign} submitLabel="Assign role"><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Existing account</span><select required value={form.user_id} onChange={(event) => setForm({ ...form, user_id: event.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/20"><option value="">Select account</option>{users.filter((user) => user.is_active).map((user) => <option key={user.id} value={user.id}>{user.name} · {user.staff_id || user.registration_id || user.email}</option>)}</select></label><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Role</span><LiquidSelect value={form.role} onChange={updateRole} options={roleChoices} buttonClassName="w-full rounded-xl border border-slate-200 bg-white text-left text-sm dark:border-white/10 dark:bg-black/20" /></label>{form.scope_type !== 'none' && <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>{form.scope_type === 'club' ? 'Club' : 'Venue'}</span><select required value={form.scope_id} onChange={(event) => setForm({ ...form, scope_id: event.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/20"><option value="">Choose {form.scope_type}</option>{(form.scope_type === 'club' ? clubs : venues).filter((item) => item.is_active).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}<Field as="textarea" label="Reason" required rows={3} value={form.reason || ''} onChange={(event) => setForm({ ...form, reason: event.target.value })} /></FormModal>
    <FormModal open={modal === 'replace'} title="Replace Role Assignment" detail="Choose a replacement role. Review and confirm the change before it is written." triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={closeForm} onSubmit={reviewReplacement} submitLabel="Review replacement"><p className="rounded-xl bg-slate-100/80 p-3 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">Current: <strong>{replaceTarget?.user_name} · {replaceTarget?.role}</strong></p><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Replacement role</span><LiquidSelect value={form.role} onChange={updateRole} options={roleChoices} buttonClassName="w-full rounded-xl border border-slate-200 bg-white text-left text-sm dark:border-white/10 dark:bg-black/20" /></label>{form.scope_type !== 'none' && <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>{form.scope_type === 'club' ? 'Club' : 'Venue'}</span><select required value={form.scope_id} onChange={(event) => setForm({ ...form, scope_id: event.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/20"><option value="">Choose {form.scope_type}</option>{(form.scope_type === 'club' ? clubs : venues).filter((item) => item.is_active).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}</FormModal>
    <FormModal open={modal === 'delegate'} title="Delegate Approval Duty" detail={`Choose an active staff member to cover for ${delegateTarget?.user_name}. Delegation requires a reason and an end time.`} triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={closeForm} onSubmit={reviewDelegation} submitLabel="Review delegation"><p className="rounded-xl bg-slate-100/80 p-3 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">{delegateTarget?.role} · {delegateTarget?.scope_type}{delegateTarget?.scope_id ? `:${delegateTarget.scope_id}` : ' · Global'}</p><label className="block space-y-1.5 text-xs font-bold"><span>Delegate</span><select required value={form.delegate_id} onChange={(event) => setForm({ ...form, delegate_id: event.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-black/20"><option value="">Select active staff</option>{directory.filter((user) => user.is_active && user.id !== delegateTarget?.user_id).map((user) => <option key={user.id} value={user.id}>{user.name} · {user.staff_id || user.email}</option>)}</select></label><Field label="Starts at" required type="datetime-local" value={form.starts_at} onChange={(event) => setForm({ ...form, starts_at: event.target.value })} /><Field label="Ends at" required type="datetime-local" value={form.ends_at} onChange={(event) => setForm({ ...form, ends_at: event.target.value })} /><Field as="textarea" label="Reason" required rows={3} value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} /></FormModal>
    <ConfirmModal open={!!confirm} title={confirm?.type === 'revoke-delegation' ? 'Confirm Delegation Revocation' : replaceDraft?.type === 'delegate' ? 'Confirm Approval Delegation' : replaceDraft ? 'Confirm Role Replacement' : 'Confirm End Role Assignment'} detail={confirm?.type === 'revoke-delegation' ? 'The delegate will immediately lose access to pending decisions in this scope.' : replaceDraft?.type === 'delegate' ? 'The delegate may act only during the stated period. The holder remains the approver outside it.' : replaceDraft ? 'The current assignment will be ended first, then the replacement will be created.' : 'This ends the active assignment and updates the user’s current role.'} subject={confirm && <>{confirm.user_name || confirm.delegator_name} · {confirm.role}{replaceDraft?.type === 'delegate' && ` → ${users.find((u) => u.id === replaceDraft.data.delegate_id)?.name || 'delegate'}`}</>} reason={confirmReason} setReason={setConfirmReason} feedback={confirmFeedback} busy={confirmBusy} triggerRect={confirmRect} onClose={() => { if (!confirmBusy) { setConfirm(null); setReplaceDraft(null); } }} onConfirm={confirmWrite} confirmLabel={confirm?.type === 'revoke-delegation' ? 'Revoke delegation' : replaceDraft?.type === 'delegate' ? 'Create delegation' : replaceDraft ? 'Replace assignment' : 'End assignment'} />
  </div>;
}
