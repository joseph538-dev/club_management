import { useCallback, useEffect, useState } from 'react';
import notificationsApi from '../api/notifications';
import { fetchWithCache, getCached, invalidateCache } from '../utils/cache';
import { Card, EmptyState, LoadingState, PageHeader, Pagination, primaryButton, readError, rows, secondaryButton, usePage } from './shared';

const CATEGORY_BADGE = {
  delegation_accepted: { label: 'Accepted', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30' },
  delegation_rejected: { label: 'Rejected', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30' },
  delegation_request: { label: 'Request', cls: 'bg-amber-400/20 text-amber-800 dark:text-amber-200 border border-amber-400/30' },
  workflow: { label: 'Workflow', cls: 'bg-slate-200/70 text-slate-700 dark:bg-white/10 dark:text-slate-200 border border-slate-300/60 dark:border-white/10' },
};

export default function NotificationsTab({ onNavigate }) {
  const [items, setItems] = useState(() => getCached('ca:notifications') || []);
  const [loading, setLoading] = useState(() => !getCached('ca:notifications'));
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const pageData = usePage(items, 12);
  const unreadCount = items.filter((n) => !n.is_read).length;

  const load = useCallback(async (force = false) => {
    const cached = !force ? getCached('ca:notifications') : undefined;
    if (cached) {
      setItems(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const next = await fetchWithCache('ca:notifications', async () => rows(await notificationsApi.getNotifications()), { force });
      setItems(next);
    } catch (err) {
      setError(readError(err, 'Could not load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(false); }, [load]);

  const markRead = async (id) => {
    setBusyId(id);
    try {
      await notificationsApi.markRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      invalidateCache('ca:notifications');
    } catch (err) {
      setError(readError(err, 'Could not mark notification as read.'));
    } finally {
      setBusyId(null);
    }
  };

  const markAllRead = async () => {
    setBusyId('all');
    try {
      await notificationsApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      invalidateCache('ca:notifications');
    } catch (err) {
      setError(readError(err, 'Could not mark all notifications as read.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade">
      <PageHeader
        title="Notifications"
        count={unreadCount}
        description="Delegation responses, rejection reasons, and admin alerts"
        actions={
          <>
            {unreadCount > 0 && (
              <button type="button" className={secondaryButton} onClick={markAllRead} disabled={busyId === 'all'}>
                {busyId === 'all' ? 'Marking…' : 'Mark all read'}
              </button>
            )}
            <button type="button" className={secondaryButton} onClick={() => load(true)} disabled={loading}>
              Refresh
            </button>
          </>
        }
      />
      <Card title="Recent notifications">
        {loading ? (
          <LoadingState label="Loading notifications…" />
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
            <p className="font-black">Notifications unavailable</p>
            <p className="mt-1 text-xs">{error}</p>
            <button className={`${secondaryButton} mt-3`} onClick={() => load(true)}>Try again</button>
          </div>
        ) : items.length ? (
          <div className="space-y-2.5">
            {pageData.visible.map((item) => {
              const badge = CATEGORY_BADGE[item.category] || {
                label: (item.category || 'system').replace('_', ' '),
                cls: 'bg-amber-400/20 text-amber-800 dark:text-amber-200 border border-amber-400/30',
              };
              const isDelegationResponse =
                item.category === 'delegation_accepted' || item.category === 'delegation_rejected';
              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    item.is_read
                      ? 'border-slate-200/70 bg-white/50 dark:border-white/10 dark:bg-black/10'
                      : 'border-amber-400/50 bg-amber-50/60 dark:border-amber-400/40 dark:bg-amber-400/10'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!item.is_read && <span className="h-2 w-2 rounded-full bg-amber-500" />}
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">{item.title}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.message}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isDelegationResponse && onNavigate && (
                        <button
                          type="button"
                          className={primaryButton}
                          onClick={() => {
                            if (!item.is_read) markRead(item.id);
                            onNavigate('roles');
                          }}
                        >
                          {item.category === 'delegation_accepted' ? 'Continue assign' : 'View in roles'}
                        </button>
                      )}
                      {!item.is_read && (
                        <button
                          type="button"
                          className={secondaryButton}
                          disabled={busyId === item.id}
                          onClick={() => markRead(item.id)}
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
            <Pagination page={pageData.page} pageCount={pageData.pageCount} total={pageData.total} onChange={pageData.setPage} />
          </div>
        ) : (
          <EmptyState
            title="No notifications yet"
            detail="Delegation acceptances, rejection reasons, and workflow updates will appear here."
          />
        )}
      </Card>
    </div>
  );
}
