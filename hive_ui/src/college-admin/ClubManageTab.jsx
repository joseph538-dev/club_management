import { useCallback, useEffect, useState } from 'react';
import clubsApi from '../api/clubs';
import { fetchWithCache, getCached, invalidateCache } from '../utils/cache';
import { Card, ConfirmModal, EmptyState, Feedback, Field, FormModal, LoadingState, PageHeader, Pagination, readError, rows, secondaryButton, usePage } from './shared';
import CredentialsModal from './CredentialsModal';

const blank = { name: '', code: '', category: 'Technical', description: '' };

export default function ClubManageTab() {
  const [clubs, setClubs] = useState(() => getCached('dir:clubs') || []);
  const [loading, setLoading] = useState(() => !getCached('dir:clubs'));
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [feedback, setFeedback] = useState({});
  const [busy, setBusy] = useState(false);
  const [triggerRect, setTriggerRect] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [confirmFeedback, setConfirmFeedback] = useState({});
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmRect, setConfirmRect] = useState(null);
  const [credUser, setCredUser] = useState(null);
  const [credRect, setCredRect] = useState(null);
  const pageData = usePage(clubs, 10);

  const load = useCallback(async (force = false) => {
    const cached = !force ? getCached('dir:clubs') : undefined;
    if (cached) { setClubs(cached); setLoading(false); return; }
    setLoading(true); setError('');
    try { setClubs(await fetchWithCache('dir:clubs', async () => rows(await clubsApi.getClubs()), { force })); }
    catch (err) { setError(readError(err, 'Could not load clubs.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(false); }, [load]);

  const openForm = (event, club = null) => {
    setTriggerRect(event.currentTarget.getBoundingClientRect());
    setEditing(club);
    setForm(club ? { name: club.name || '', code: club.code || '', category: club.category || '', description: club.description || '' } : blank);
    setFeedback({}); setModal(true);
  };
  const closeForm = () => { if (!busy) { setModal(false); setFeedback({}); } };
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setFeedback({});
    try {
      const payload = { ...form, code: form.code.trim().toUpperCase() };
      if (editing) await clubsApi.updateClub(editing.id, payload);
      else await clubsApi.createClub(payload);
      setFeedback({ type: 'success', message: editing ? 'Club details updated.' : 'Club added.' });
      invalidateCache('dir:clubs');
      await load(true);
    } catch (err) { setFeedback({ type: 'error', message: readError(err, 'Club could not be saved.') }); }
    finally { setBusy(false); }
  };
  const askToggle = (event, club) => { setConfirm(club); setConfirmRect(event.currentTarget.getBoundingClientRect()); setConfirmFeedback({}); };
  const toggleStatus = async () => {
    if (!confirm) return;
    setConfirmBusy(true); setConfirmFeedback({});
    try {
      await clubsApi.updateClub(confirm.id, { is_active: !confirm.is_active });
      setConfirmFeedback({ type: 'success', message: `Club ${confirm.is_active ? 'deactivated' : 'activated'}.` });
      invalidateCache('dir:clubs');
      await load(true);
    } catch (err) { setConfirmFeedback({ type: 'error', message: readError(err, 'Club status could not be changed.') }); }
    finally { setConfirmBusy(false); }
  };

  return <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade">
    <PageHeader title="Club Manage" description="Club directory and lifecycle controls" actions={<><button className={secondaryButton} onClick={() => load(true)} disabled={loading}>Refresh</button><button className="liquid-tap rounded-full bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300" onClick={(event) => openForm(event)}>Add Club</button></>} />
    <Card title="College clubs">
      {loading ? <LoadingState label="Loading clubs…" /> : error ? <div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Club list unavailable</p><p className="mt-1 text-xs">{error}</p><button className={`${secondaryButton} mt-3`} onClick={load}>Try again</button></div> : clubs.length ? <div className="grid gap-3 sm:grid-cols-2">{pageData.visible.map((club) => <article key={club.id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-black/10"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-black text-slate-900 dark:text-white">{club.name}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{club.code} · {club.category || 'Club'} · {club.members_count ?? 0} members</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${club.is_active ? 'bg-amber-400/20 text-amber-900 dark:text-amber-200' : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'}`}>{club.is_active ? 'Active' : 'Inactive'}</span></div><p className="mt-3 line-clamp-3 text-xs text-slate-600 dark:text-slate-300">{club.description || 'No description provided.'}</p>{club.lead_details ? <div className="mt-3 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-2 text-[11px] dark:border-white/10 dark:bg-white/5"><span className="font-black text-slate-700 dark:text-slate-200">Club Admin:</span> <span className="text-slate-600 dark:text-slate-300">{club.lead_details.name}</span><span className="mt-0.5 block font-mono text-[10px] text-amber-700 dark:text-amber-300">{club.lead_details.email}{club.lead_details.registration_id ? ` · ${club.lead_details.registration_id}` : ''}</span></div> : <p className="mt-3 text-[11px] italic text-slate-400">No Club Admin login assigned.</p>}<div className="mt-4 flex flex-wrap gap-2"><button className={secondaryButton} onClick={(event) => openForm(event, club)}>Edit</button>{club.lead_details && <button className={secondaryButton} onClick={(event) => { setCredRect(event.currentTarget.getBoundingClientRect()); setCredUser(club.lead_details); }}>Login…</button>}<button className={secondaryButton} onClick={(event) => askToggle(event, club)}>{club.is_active ? 'Deactivate' : 'Activate'}</button></div></article>)}</div> : <EmptyState title="No clubs returned by the API" detail="Use Add Club to create the first directory record." />}
      {!loading && !error && clubs.length > 0 && <Pagination page={pageData.page} pageCount={pageData.pageCount} total={pageData.total} onChange={pageData.setPage} />}
    </Card>
    <FormModal open={modal} title={editing ? 'Edit Club' : 'Add Club'} detail="Update the club directory record." triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={closeForm} onSubmit={save} submitLabel={editing ? 'Save changes' : 'Add Club'}><Field label="Club name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /><Field label="Club code" required value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /><Field label="Category" required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /><Field as="textarea" label="Description" rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></FormModal>
    <ConfirmModal open={!!confirm} title={confirm?.is_active ? 'Deactivate Club?' : 'Activate Club?'} detail={confirm?.is_active ? 'The club will be marked inactive and hidden from active club selection.' : 'The club will be available in active club selection again.'} subject={confirm?.name} feedback={confirmFeedback} busy={confirmBusy} triggerRect={confirmRect} onClose={() => { if (!confirmBusy) setConfirm(null); }} onConfirm={toggleStatus} confirmLabel={confirm?.is_active ? 'Deactivate club' : 'Activate club'} requireReason={false} />
    <CredentialsModal user={credUser} triggerRect={credRect} onClose={() => setCredUser(null)} onSaved={() => load(true)} />
  </div>;
}
