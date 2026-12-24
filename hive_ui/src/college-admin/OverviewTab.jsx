import { useCallback, useEffect, useState } from 'react';
import adminApi from '../api/admin';
import { Card, ConfirmModal, EmptyState, LoadingState, PageHeader, Pagination, readError, rows, secondaryButton, usePage } from './shared';

const stages = ['CLUB_ADVISOR', 'EVENT_IN_CHARGE', 'VENUE_COORDINATOR', 'HRD_CELL', 'PRINCIPAL'];

export default function OverviewTab() {
  const [requestPage, setRequestPage] = useState(1);
  const [requests, setRequests] = useState({ rows: [], count: 0 });
  const [audit, setAudit] = useState([]);
  const [requestState, setRequestState] = useState({ loading: true, error: '' });
  const [auditState, setAuditState] = useState({ loading: true, error: '' });
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState({});
  const [busy, setBusy] = useState(false);
  const [triggerRect, setTriggerRect] = useState(null);
  const [auditPage, setAuditPage] = useState(1);

  const loadRequests = useCallback(async () => {
    setRequestState({ loading: true, error: '' });
    try {
      const response = await adminApi.getRequests({ page: requestPage });
      setRequests({ rows: rows(response), count: response?.count ?? rows(response).length });
      setRequestState({ loading: false, error: '' });
    } catch (error) { setRequestState({ loading: false, error: readError(error, 'Could not load event requests.') }); }
  }, [requestPage]);

  const loadAudit = useCallback(async () => {
    setAuditState({ loading: true, error: '' });
    try { setAudit(rows(await adminApi.getAuditLog())); setAuditState({ loading: false, error: '' }); }
    catch (error) { setAuditState({ loading: false, error: readError(error, 'Could not load the admin audit log.') }); }
  }, []);
  useEffect(() => { loadRequests(); }, [loadRequests]);
  useEffect(() => { loadAudit(); }, [loadAudit]);

  const auditWindow = usePage(audit, 10);
  const requestPageCount = Math.max(1, Math.ceil(requests.count / 50));
  const openAction = (next, event) => { setTriggerRect(event.currentTarget.getBoundingClientRect()); setAction(next); setReason(''); setFeedback({}); };
  const closeAction = () => { if (!busy) { setAction(null); setFeedback({}); } };
  const runAction = async () => {
    if (!action || !reason.trim()) return;
    setBusy(true);
    try {
      if (action.kind === 'cancel') await adminApi.cancel(action.event.id, reason.trim());
      else await adminApi.rollback(action.event.id, action.stage, reason.trim());
      setFeedback({ type: 'success', message: action.kind === 'cancel' ? 'Event request cancelled and recorded.' : 'Workflow rollback recorded.' });
      await loadRequests();
      await loadAudit();
    } catch (error) { setFeedback({ type: 'error', message: readError(error, 'The action could not be completed. Refresh and review the latest state.') }); }
    finally { setBusy(false); }
  };

  return <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade">
    <PageHeader title="Overview" description="Event oversight and immutable administrative history" count={requests.count} actions={<button type="button" className={secondaryButton} onClick={() => { loadRequests(); loadAudit(); }} disabled={requestState.loading || auditState.loading}>Refresh</button>} />
    <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
      <Card title="Event monitoring · exceptional actions">
        {requestState.loading ? <LoadingState label="Loading event requests…" /> : requestState.error ? <div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Event requests could not be loaded</p><p className="mt-1 text-xs">{requestState.error}</p><button className={`${secondaryButton} mt-3`} onClick={loadRequests}>Try again</button></div> : requests.rows.length ? <div className="space-y-2">{requests.rows.map((event) => <article key={event.id} className="rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-black text-slate-900 dark:text-white">{event.title}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{event.club_name || event.club} · {event.status} · {event.current_stage || 'No active stage'}</p></div><div className="flex flex-wrap gap-2"><button className={secondaryButton} onClick={(e) => openAction({ kind: 'cancel', event }, e)} disabled={['CANCELLED', 'REJECTED'].includes(event.status)}>Cancel…</button><select aria-label={`Rollback stage for ${event.title}`} className="rounded-full border border-slate-200 bg-white/70 px-3 py-2 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200" defaultValue="" onChange={(e) => { if (e.target.value) openAction({ kind: 'rollback', event, stage: e.target.value }, e); e.target.value = ''; }}><option value="">Rollback…</option>{stages.map((stage) => <option key={stage} value={stage}>{stage}</option>)}</select></div></div></article>)}</div> : <EmptyState title="No event requests returned by the API" detail="New requests will appear here when available." />}
        {!requestState.loading && !requestState.error && requests.count > 0 && <Pagination page={requestPage} pageCount={requestPageCount} total={requests.count} onChange={setRequestPage} />}
      </Card>
      <Card title="Immutable admin audit log">
        {auditState.loading ? <LoadingState label="Loading audit history…" /> : auditState.error ? <div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Audit history could not be loaded</p><p className="mt-1 text-xs">{auditState.error}</p><button className={`${secondaryButton} mt-3`} onClick={loadAudit}>Try again</button></div> : audit.length ? <div className="space-y-2">{auditWindow.visible.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200/80 p-3 dark:border-white/10"><p className="text-xs font-black text-slate-900 dark:text-white">{item.action_type} · {item.admin_user_name || item.admin_user}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{new Date(item.created_at).toLocaleString()} · Request {item.request || '—'} · {item.target_type}:{item.target_id}</p>{item.reason && <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{item.reason}</p>}</article>)}<Pagination page={auditWindow.page} pageCount={auditWindow.pageCount} total={audit.length} onChange={auditWindow.setPage} /><p className="text-[10px] text-slate-400">The existing audit API returns up to 500 records.</p></div> : <EmptyState title="No admin actions recorded" detail="Administrative changes will appear here with their audit reasons." />}
      </Card>
    </div>
    <ConfirmModal open={!!action} title={action?.kind === 'cancel' ? 'Confirm Event Cancellation' : 'Confirm Workflow Rollback'} detail="This action changes the active workflow and creates an immutable audit record." subject={action && <><strong>{action.event.title}</strong>{action.kind === 'rollback' ? ` · Return to ${action.stage}` : ' · Cancellation is permanent in event history.'}</>} reason={reason} setReason={setReason} feedback={feedback} busy={busy} triggerRect={triggerRect} onClose={closeAction} onConfirm={runAction} />
  </div>;
}
