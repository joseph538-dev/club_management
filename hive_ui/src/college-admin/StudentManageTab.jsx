import { useCallback, useEffect, useState } from 'react';
import usersApi from '../api/users';
import { fetchWithCache, getCached } from '../utils/cache';
import { Card, EmptyState, LoadingState, PageHeader, Pagination, readError, rows, secondaryButton, usePage } from './shared';
import CredentialsModal from './CredentialsModal';

export default function StudentManageTab() {
  const [students, setStudents] = useState(() => getCached('dir:students') || []);
  const [loading, setLoading] = useState(() => !getCached('dir:students'));
  const [error, setError] = useState('');
  const [credUser, setCredUser] = useState(null);
  const [credRect, setCredRect] = useState(null);
  const pageData = usePage(students, 15);
  const load = useCallback(async (force = false) => {
    const cached = !force ? getCached('dir:students') : undefined;
    if (cached) { setStudents(cached); setLoading(false); return; }
    setLoading(true); setError('');
    try { setStudents(await fetchWithCache('dir:students', async () => rows(await usersApi.getUsers({ role: 'STUDENT' })), { force })); }
    catch (err) { setError(readError(err, 'Could not load the student directory.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(false); }, [load]);

  return <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade"><PageHeader title="Student Manage" description="Student directory and login credential management" actions={<button className={secondaryButton} onClick={() => load(true)} disabled={loading}>Refresh</button>} /><Card title="Students">{loading ? <LoadingState label="Loading students…" /> : error ? <div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Student directory unavailable</p><p className="mt-1 text-xs">{error}</p><button className={`${secondaryButton} mt-3`} onClick={load}>Try again</button></div> : students.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><tr><th className="px-3 py-2">Student</th><th className="px-3 py-2">Registration ID</th><th className="px-3 py-2">Department</th><th className="px-3 py-2">Semester</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Action</th></tr></thead><tbody>{pageData.visible.map((student) => <tr key={student.id} className="border-t border-slate-200/70 dark:border-white/10"><td className="px-3 py-3 font-bold text-slate-900 dark:text-white">{student.name}<span className="mt-0.5 block font-normal text-slate-500">{student.email}</span></td><td className="px-3 py-3">{student.registration_id || '—'}</td><td className="px-3 py-3">{student.department || '—'}</td><td className="px-3 py-3">{student.semester || '—'}</td><td className="px-3 py-3">{student.is_active ? 'Active' : 'Inactive'}</td><td className="px-3 py-3"><button className={secondaryButton} onClick={(event) => { setCredRect(event.currentTarget.getBoundingClientRect()); setCredUser(student); }}>Login…</button></td></tr>)}</tbody></table><Pagination page={pageData.page} pageCount={pageData.pageCount} total={pageData.total} onChange={pageData.setPage} /></div> : <EmptyState title="No students returned by the API" detail="Provisioned student accounts will appear here." />}</Card><CredentialsModal user={credUser} triggerRect={credRect} onClose={() => setCredUser(null)} onSaved={() => load(true)} /></div>;
}
