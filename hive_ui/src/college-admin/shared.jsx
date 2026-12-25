import { useEffect, useMemo, useState } from 'react';
import MorphModal from '../MorphModal';

export const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 dark:border-white/10 dark:bg-black/20 dark:text-white';
export const primaryButton = 'liquid-tap inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50';
export const secondaryButton = 'liquid-tap inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-amber-400 hover:text-slate-950 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-white';

export const rows = (value) => Array.isArray(value) ? value : value?.results || [];

export function FadingTitle({ title, count }) {
  const [shown, setShown] = useState(title);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (title === shown) return undefined;
    setVisible(false);
    const timer = setTimeout(() => { setShown(title); requestAnimationFrame(() => setVisible(true)); }, 140);
    return () => clearTimeout(timer);
  }, [title, shown]);
  return <h1 className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl"><span className="transition-opacity duration-200" style={{ opacity: visible ? 1 : 0 }}>{shown}</span>{count !== undefined && <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black text-slate-950">{count}</span>}</h1>;
}

export function PageHeader({ title, count, description, actions }) {
  return <header className="flex flex-wrap items-end justify-between gap-3"><div><FadingTitle title={title} count={count} />{description && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>}</div><div className="flex flex-wrap items-center gap-2">{actions}</div></header>;
}

export function Card({ title, action, children, className = '' }) {
  return <section className={`glass-card rounded-3xl p-4 sm:p-5 ${className}`}>{(title || action) && <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-black text-slate-900 dark:text-white">{title}</h2>{action}</div>}{children}</section>;
}

export function EmptyState({ title, detail }) {
  return <div className="flex min-h-32 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-5 py-7 text-center dark:border-white/10"><span className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-600 dark:text-amber-300" aria-hidden="true"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7h8M8 11h8m-8 4h4m-7 5h14a2 2 0 002-2V6a2 2 0 00-2-2H7L3 8v10a2 2 0 002 2z" /></svg></span><p className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</p>{detail && <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">{detail}</p>}</div>;
}

export function LoadingState({ label = 'Loading records…' }) {
  return <div role="status" className="flex min-h-32 flex-col items-center justify-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400"><span className="h-7 w-7 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-500" />{label}</div>;
}

export function Feedback({ value }) {
  if (!value?.message) return null;
  const success = value.type === 'success';
  return <div role={success ? 'status' : 'alert'} className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${success ? 'border-amber-400/40 bg-amber-100/70 text-slate-800 dark:bg-amber-400/10 dark:text-amber-100' : 'border-rose-300/60 bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'}`}><span className="mr-2" aria-hidden="true">{success ? '✓' : '!'}</span>{value.message}</div>;
}

export function Field({ label, as: Tag = 'input', className = '', ...props }) {
  return <label className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"><span>{label}</span><Tag {...props} className={`${inputClass} ${className}`} /></label>;
}

export function ReasonField({ value, onChange, label = 'Reason' }) {
  return <Field as="textarea" label={label} required rows={3} value={value} onChange={onChange} placeholder="Explain why this change is needed" />;
}

export function FormModal({ open, title, detail, triggerRect, feedback, busy, onClose, onSubmit, submitLabel, children, maxWidth = 'max-w-xl' }) {
  return <MorphModal isOpen={open} onClose={() => { if (!busy) onClose(); }} triggerRect={triggerRect} maxWidth={maxWidth} className="glass-card max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6"><div className="mb-4 flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-white/10"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-700 dark:text-amber-300"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-7-7h14" /></svg></span><div><h2 className="text-base font-black text-slate-900 dark:text-white">{title}</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p></div></div><form onSubmit={onSubmit} className="space-y-3">{children}<Feedback value={feedback} /><div className="mt-5 flex justify-end gap-2"><button type="button" className={secondaryButton} onClick={onClose} disabled={busy}>Close</button><button type="submit" className={primaryButton} disabled={busy}>{busy ? 'Saving…' : submitLabel}</button></div></form></MorphModal>;
}

export function ConfirmModal({ open, title, detail, subject, reason, setReason, feedback, busy, triggerRect, onClose, onConfirm, confirmLabel = 'Confirm action', requireReason = true }) {
  return <MorphModal isOpen={open} onClose={() => { if (!busy) onClose(); }} triggerRect={triggerRect} maxWidth="max-w-lg" className="glass-card rounded-3xl p-5 sm:p-6">{open && <><div className="mb-4 flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-700 dark:text-amber-300"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.8L2.9 17a2 2 0 001.7 3h14.8a2 2 0 001.7-3l-7.4-13.2a2 2 0 00-3.4 0z" /></svg></span><div><h2 className="text-base font-black text-slate-900 dark:text-white">{title}</h2><p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{detail}</p></div></div>{subject && <div className="mb-3 rounded-2xl bg-slate-100/80 p-3 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-200">{subject}</div>}{requireReason && <ReasonField value={reason} onChange={(event) => setReason(event.target.value)} />}<Feedback value={feedback} /><div className="mt-5 flex justify-end gap-2"><button type="button" className={secondaryButton} onClick={onClose} disabled={busy}>Cancel</button><button type="button" className={primaryButton} onClick={onConfirm} disabled={busy || (requireReason && !reason.trim()) || feedback?.type === 'success'}>{busy ? 'Processing…' : confirmLabel}</button></div></>}</MorphModal>;
}

export function Pagination({ page, pageCount, onChange, total }) {
  if (pageCount <= 1) return total !== undefined ? <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">{total} record{total === 1 ? '' : 's'}</p> : null;
  return <nav aria-label="List pages" className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-white/10"><p className="text-[11px] text-slate-500 dark:text-slate-400">{total} records · page {page} of {pageCount}</p><div className="flex gap-2"><button className={secondaryButton} onClick={() => onChange(page - 1)} disabled={page <= 1}>Previous</button><button className={secondaryButton} onClick={() => onChange(page + 1)} disabled={page >= pageCount}>Next</button></div></nav>;
}

export function usePage(items, pageSize = 10) {
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [items]);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = useMemo(() => items.slice((currentPage - 1) * pageSize, currentPage * pageSize), [items, currentPage, pageSize]);
  return { page: currentPage, pageCount, visible, setPage, total: items.length };
}

export const readError = (error, fallback) => error?.message || fallback;
