import { useCallback, useEffect, useState } from 'react';
import adminApi from '../api/admin';
import venuesApi from '../api/venues';
import { fetchWithCache, getCached, invalidateCache } from '../utils/cache';
import { Card, ConfirmModal, EmptyState, Field, FormModal, LoadingState, PageHeader, Pagination, readError, rows, secondaryButton, usePage } from './shared';
import LiquidSelect from '../LiquidSelect';
import LiquidDateTimePicker from '../LiquidDateTimePicker';

const venueTypes = ['Large Hall', 'Seminar Hall', 'Computing Lab', 'Outdoor Amphitheatre', 'Workshop Arena', 'Conference Room'];
const blankVenue = { name: '', code: '', capacity: '', venue_type: 'Seminar Hall', location: '', amenities: '' };
const blankBlock = { venue_id: '', starts_at: '', ends_at: '', reason: '' };

export default function VenueManageTab() {
  const [venues, setVenues] = useState(() => getCached('dir:venues') || []);
  const [blocks, setBlocks] = useState(() => getCached('ca:venue-blocks') || {});
  const [loading, setLoading] = useState(() => !getCached('dir:venues'));
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [venueForm, setVenueForm] = useState(blankVenue);
  const [blockForm, setBlockForm] = useState(blankBlock);
  const [feedback, setFeedback] = useState({});
  const [busy, setBusy] = useState(false);
  const [triggerRect, setTriggerRect] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [confirmFeedback, setConfirmFeedback] = useState({});
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmRect, setConfirmRect] = useState(null);
  const pageData = usePage(venues, 10);

  const load = useCallback(async (force = false) => {
    const cachedVenues = !force ? getCached('dir:venues') : undefined;
    const cachedBlocks = !force ? getCached('ca:venue-blocks') : undefined;
    if (cachedVenues) {
      setVenues(cachedVenues);
      setLoading(false);
    } else {
      setLoading(true);
    }
    if (cachedBlocks) setBlocks(cachedBlocks);
    if (cachedVenues && cachedBlocks) return;

    setError('');
    try {
      const venueRows = cachedVenues || await fetchWithCache('dir:venues', async () => rows(await venuesApi.getVenues()), { force });
      setVenues(venueRows);
      setLoading(false);
      // Fetch maintenance blocks non-blockingly so venue cards appear immediately
      const blockMap = await fetchWithCache('ca:venue-blocks', async () => {
        const pairs = await Promise.all(venueRows.map(async (venue) => [venue.id, rows(await adminApi.getVenueBlocks(venue.id))]));
        return Object.fromEntries(pairs);
      }, { force });
      setBlocks(blockMap);
    } catch (err) {
      setError(readError(err, 'Could not load venues and maintenance periods.'));
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(false); }, [load]);

  const openVenue = (event, venue = null) => {
    setTriggerRect(event.currentTarget.getBoundingClientRect()); setEditing(venue); setFeedback({});
    setVenueForm(venue ? { name: venue.name || '', code: venue.code || '', capacity: String(venue.capacity || ''), venue_type: venue.venue_type || 'Seminar Hall', location: venue.location || '', amenities: Array.isArray(venue.amenities) ? venue.amenities.join(', ') : '' } : blankVenue);
    setModal('venue');
  };
  const openBlock = (event, venueId = '') => {
    setTriggerRect(event.currentTarget.getBoundingClientRect()); setFeedback({});
    setBlockForm({ ...blankBlock, venue_id: venueId ? String(venueId) : String(venues[0]?.id || '') });
    setModal('block');
  };
  const closeModal = () => { if (!busy) { setModal(''); setFeedback({}); } };

  const saveVenue = async (event) => {
    event.preventDefault(); setBusy(true); setFeedback({});
    const payload = { ...venueForm, capacity: Number(venueForm.capacity), amenities: venueForm.amenities.split(',').map((item) => item.trim()).filter(Boolean) };
    try {
      if (editing) await venuesApi.updateVenue(editing.id, payload);
      else await venuesApi.createVenue(payload);
      setFeedback({ type: 'success', message: editing ? 'Venue details updated.' : 'Venue added.' });
      invalidateCache('dir:venues');
      invalidateCache('ca:venue-blocks');
      await load(true);
    } catch (err) { setFeedback({ type: 'error', message: readError(err, 'Venue could not be saved.') }); }
    finally { setBusy(false); }
  };
  const saveBlock = async (event) => {
    event.preventDefault();
    if (!blockForm.venue_id) { setFeedback({ type: 'error', message: 'Please choose a venue.' }); return; }
    setBusy(true); setFeedback({});
    try {
      await adminApi.createVenueBlock(blockForm.venue_id, { starts_at: new Date(blockForm.starts_at).toISOString(), ends_at: new Date(blockForm.ends_at).toISOString(), reason: blockForm.reason });
      setFeedback({ type: 'success', message: 'Maintenance block saved.' });
      invalidateCache('ca:venue-blocks');
      await load(true);
    } catch (err) { setFeedback({ type: 'error', message: readError(err, 'Maintenance block could not be saved.') }); }
    finally { setBusy(false); }
  };
  const askToggle = (event, venue) => { setConfirm(venue); setConfirmRect(event.currentTarget.getBoundingClientRect()); setConfirmFeedback({}); };
  const toggleStatus = async () => {
    if (!confirm) return;
    setConfirmBusy(true); setConfirmFeedback({});
    try {
      await venuesApi.updateVenue(confirm.id, { is_active: !confirm.is_active });
      setConfirmFeedback({ type: 'success', message: `Venue ${confirm.is_active ? 'deactivated' : 'activated'}.` });
      invalidateCache('dir:venues');
      await load(true);
    } catch (err) { setConfirmFeedback({ type: 'error', message: readError(err, 'Venue status could not be changed.') }); }
    finally { setConfirmBusy(false); }
  };

  return <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade">
    <PageHeader title="Venue Manage" description="Facilities, lifecycle controls, and maintenance blocks" actions={<><button className={secondaryButton} onClick={() => load(true)} disabled={loading}>Refresh</button><button className={secondaryButton} onClick={(event) => openBlock(event)} disabled={!venues.length}>Block maintenance…</button><button className="liquid-tap rounded-full bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300" onClick={(event) => openVenue(event)}>Add Venue</button></>} />
    <Card title="Venue directory">
      {loading ? <LoadingState label="Loading venues and maintenance…" /> : error ? <div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Venue list unavailable</p><p className="mt-1 text-xs">{error}</p><button className={`${secondaryButton} mt-3`} onClick={load}>Try again</button></div> : venues.length ? <div className="grid gap-3 sm:grid-cols-2">{pageData.visible.map((venue) => <article key={venue.id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-black/10"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-black text-slate-900 dark:text-white">{venue.name}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{venue.code} · {venue.location || 'Location not set'}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${venue.is_active ? 'bg-amber-400/20 text-amber-900 dark:text-amber-200' : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'}`}>{venue.is_active ? 'Active' : 'Inactive'}</span></div><p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Capacity {venue.capacity} · {venue.venue_type}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Amenities: {(venue.amenities || []).join(', ') || 'None recorded'}</p><div className="mt-3 border-t border-slate-200/70 pt-2 dark:border-white/10">{(blocks[venue.id] || []).length ? blocks[venue.id].map((item) => <p key={item.id} className="py-1 text-[11px] text-slate-500 dark:text-slate-400">Maintenance · {new Date(item.starts_at).toLocaleString()} — {new Date(item.ends_at).toLocaleString()} · {item.reason}</p>) : <p className="text-[11px] text-slate-500 dark:text-slate-400">No maintenance blocks.</p>}</div><div className="mt-3 flex flex-wrap gap-2"><button className={secondaryButton} onClick={(event) => openVenue(event, venue)}>Edit</button><button className={secondaryButton} onClick={(event) => openBlock(event, venue.id)}>Block maintenance</button><button className={secondaryButton} onClick={(event) => askToggle(event, venue)}>{venue.is_active ? 'Deactivate' : 'Activate'}</button></div></article>)}</div> : <EmptyState title="No venues returned by the API" detail="Use Add Venue to create the first facility." />}
      {!loading && !error && venues.length > 0 && <Pagination page={pageData.page} pageCount={pageData.pageCount} total={pageData.total} onChange={pageData.setPage} />}
    </Card>
    <FormModal open={modal === 'venue'} title={editing ? 'Edit Venue' : 'Add Venue'} detail="Maintain the venue directory record." triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={closeModal} onSubmit={saveVenue} submitLabel={editing ? 'Save changes' : 'Add Venue'}><Field label="Venue name" required value={venueForm.name} onChange={(event) => setVenueForm({ ...venueForm, name: event.target.value })} /><div className="grid gap-3 sm:grid-cols-2"><Field label="Code" required value={venueForm.code} onChange={(event) => setVenueForm({ ...venueForm, code: event.target.value })} /><Field label="Capacity" required min="1" type="number" value={venueForm.capacity} onChange={(event) => setVenueForm({ ...venueForm, capacity: event.target.value })} /></div><label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Venue type</span><LiquidSelect value={venueForm.venue_type} onChange={(venue_type) => setVenueForm({ ...venueForm, venue_type })} options={venueTypes} buttonClassName="w-full rounded-xl border border-slate-200 bg-white text-left text-sm dark:border-white/10 dark:bg-black/20" /></label><Field label="Location" value={venueForm.location} onChange={(event) => setVenueForm({ ...venueForm, location: event.target.value })} /><Field label="Amenities (comma separated)" value={venueForm.amenities} onChange={(event) => setVenueForm({ ...venueForm, amenities: event.target.value })} /></FormModal>
    <FormModal open={modal === 'block'} title="Create Venue Maintenance Block" detail="Blocked times are checked against event bookings." triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={closeModal} onSubmit={saveBlock} submitLabel="Create block"><div className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Venue</span><LiquidSelect value={blockForm.venue_id} onChange={(val) => setBlockForm({ ...blockForm, venue_id: val })} options={venues.map((venue) => ({ value: String(venue.id), label: venue.name }))} placeholder="Choose venue" buttonClassName="w-full rounded-xl border border-slate-200 bg-white text-left text-sm dark:border-white/10 dark:bg-black/20" /></div><div className="grid gap-3 sm:grid-cols-2"><div className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Starts at</span><LiquidDateTimePicker required value={blockForm.starts_at} onChange={(val) => setBlockForm({ ...blockForm, starts_at: val })} buttonClassName="w-full rounded-xl border border-slate-200 bg-white text-left text-sm dark:border-white/10 dark:bg-black/20" /></div><div className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>Ends at</span><LiquidDateTimePicker required value={blockForm.ends_at} onChange={(val) => setBlockForm({ ...blockForm, ends_at: val })} buttonClassName="w-full rounded-xl border border-slate-200 bg-white text-left text-sm dark:border-white/10 dark:bg-black/20" /></div></div><Field as="textarea" label="Reason" required rows={3} value={blockForm.reason} onChange={(event) => setBlockForm({ ...blockForm, reason: event.target.value })} /></FormModal>
    <ConfirmModal open={!!confirm} title={confirm?.is_active ? 'Deactivate Venue?' : 'Activate Venue?'} detail={confirm?.is_active ? 'The venue will be marked inactive for future selection.' : 'The venue will become available for future selection.'} subject={confirm?.name} feedback={confirmFeedback} busy={confirmBusy} triggerRect={confirmRect} onClose={() => { if (!confirmBusy) setConfirm(null); }} onConfirm={toggleStatus} confirmLabel={confirm?.is_active ? 'Deactivate venue' : 'Activate venue'} requireReason={false} />
  </div>;
}
