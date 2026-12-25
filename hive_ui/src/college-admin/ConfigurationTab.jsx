import { useCallback, useEffect, useState } from 'react';
import adminApi from '../api/admin';
import { fetchWithCache, getCached, invalidateCache } from '../utils/cache';
import { Card, EmptyState, Field, FormModal, LoadingState, PageHeader, Pagination, readError, rows, secondaryButton, usePage } from './shared';

export default function ConfigurationTab() {
  const [years, setYears] = useState(() => getCached('ca:years') || []);
  const [settings, setSettings] = useState(() => getCached('ca:settings') || []);
  const [loading, setLoading] = useState(() => !(getCached('ca:years') && getCached('ca:settings')));
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [year, setYear] = useState({ name: '', starts_on: '', ends_on: '', is_active: false, reason: '' });
  const [setting, setSetting] = useState({ key: '', value: '{\n  \n}', reason: '' });
  const [feedback, setFeedback] = useState({});
  const [busy, setBusy] = useState(false);
  const [triggerRect, setTriggerRect] = useState(null);
  const yearsPage = usePage(years, 10);
  const settingsPage = usePage(settings, 10);

  const load = useCallback(async (force = false) => {
    const cachedYears = !force ? getCached('ca:years') : undefined;
    const cachedSettings = !force ? getCached('ca:settings') : undefined;
    if (cachedYears && cachedSettings) {
      setYears(cachedYears); setSettings(cachedSettings); setLoading(false); return;
    }
    setLoading(true); setError('');
    try {
      const [nextYears, nextSettings] = await Promise.all([
        fetchWithCache('ca:years', async () => rows(await adminApi.getAcademicYears()), { force }),
        fetchWithCache('ca:settings', async () => rows(await adminApi.getSettings()), { force }),
      ]);
      setYears(nextYears); setSettings(nextSettings);
    } catch (err) { setError(readError(err, 'Could not load configuration.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(false); }, [load]);

  const open = (kind, event) => { setTriggerRect(event.currentTarget.getBoundingClientRect()); setFeedback({}); setModal(kind); };
  const close = () => { if (!busy) { setModal(''); setFeedback({}); } };
  const saveYear = async (event) => {
    event.preventDefault(); setBusy(true); setFeedback({});
    try { await adminApi.createAcademicYear(year); setFeedback({ type: 'success', message: 'Academic year saved.' }); invalidateCache('ca:years'); await load(true); }
    catch (err) { setFeedback({ type: 'error', message: readError(err, 'Academic year could not be saved.') }); }
    finally { setBusy(false); }
  };
  const saveSetting = async (event) => {
    event.preventDefault(); setBusy(true); setFeedback({});
    try { await adminApi.updateSetting(setting.key, JSON.parse(setting.value), setting.reason); setFeedback({ type: 'success', message: 'Platform setting saved.' }); invalidateCache('ca:settings'); await load(true); }
    catch (err) { setFeedback({ type: 'error', message: readError(err, 'Setting could not be saved. Check that the value is valid JSON.') }); }
    finally { setBusy(false); }
  };

  const actions = <><button className={secondaryButton} onClick={() => load(true)} disabled={loading}>Refresh</button><button className="liquid-tap rounded-full bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300" onClick={(event) => open('year', event)}>Add Academic Year</button><button className={secondaryButton} onClick={(event) => open('setting', event)}>Add Setting</button></>;
  return <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade"><PageHeader title="Configuration" description="Lower-frequency academic calendar and platform values" actions={actions} />
    {loading ? <Card><LoadingState label="Loading configuration…" /></Card> : error ? <Card><div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Configuration unavailable</p><p className="mt-1 text-xs">{error}</p><button className={`${secondaryButton} mt-3`} onClick={load}>Try again</button></div></Card> : <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Academic years">{years.length ? <div className="space-y-2">{yearsPage.visible.map((item) => <article key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><div><p className="text-sm font-black text-slate-900 dark:text-white">{item.name}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.starts_on} to {item.ends_on}</p></div>{item.is_active && <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black text-slate-950">Active</span>}</article>)}<Pagination page={yearsPage.page} pageCount={yearsPage.pageCount} total={yearsPage.total} onChange={yearsPage.setPage} /></div> : <EmptyState title="No academic years configured" detail="Add a date range to establish the academic calendar." />}</Card>
      <Card title="Platform settings">{settings.length ? <div className="space-y-2">{settingsPage.visible.map((item) => <article key={item.key} className="rounded-2xl border border-slate-200/80 bg-white/60 p-3 dark:border-white/10 dark:bg-black/10"><p className="text-xs font-black text-slate-900 dark:text-white">{item.key}</p><pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-slate-100/70 p-3 text-[11px] text-slate-700 dark:bg-black/20 dark:text-slate-300">{JSON.stringify(item.value, null, 2)}</pre></article>)}<Pagination page={settingsPage.page} pageCount={settingsPage.pageCount} total={settingsPage.total} onChange={settingsPage.setPage} /></div> : <EmptyState title="No platform settings configured" detail="Settings saved here are recorded in the administrative audit log." />}</Card>
    </div>}
    <FormModal open={modal === 'year'} title="Add Academic Year" detail="Date ranges cannot overlap. You may set this year active." triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={close} onSubmit={saveYear} submitLabel="Save academic year"><Field label="Name" required value={year.name} onChange={(event) => setYear({ ...year, name: event.target.value })} placeholder="2027–28" /><div className="grid gap-3 sm:grid-cols-2"><Field label="Starts on" required type="date" value={year.starts_on} onChange={(event) => setYear({ ...year, starts_on: event.target.value })} /><Field label="Ends on" required type="date" value={year.ends_on} onChange={(event) => setYear({ ...year, ends_on: event.target.value })} /></div><label className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-3 text-xs font-bold text-slate-700 dark:border-white/10 dark:text-slate-300"><input type="checkbox" checked={year.is_active} onChange={(event) => setYear({ ...year, is_active: event.target.checked })} className="h-4 w-4 accent-amber-500" />Set as the active academic year</label><Field as="textarea" label="Reason" required rows={3} value={year.reason} onChange={(event) => setYear({ ...year, reason: event.target.value })} /></FormModal>
    <FormModal open={modal === 'setting'} title="Save Platform Setting" detail="Value must be valid JSON. Every update needs a reason." triggerRect={triggerRect} feedback={feedback} busy={busy} onClose={close} onSubmit={saveSetting} submitLabel="Save setting"><Field label="Setting key" required value={setting.key} onChange={(event) => setSetting({ ...setting, key: event.target.value })} placeholder="registration_policy" /><Field as="textarea" label="JSON value" required rows={6} className="font-mono" value={setting.value} onChange={(event) => setSetting({ ...setting, value: event.target.value })} /><Field as="textarea" label="Reason" required rows={3} value={setting.reason} onChange={(event) => setSetting({ ...setting, reason: event.target.value })} /></FormModal>
  </div>;
}
