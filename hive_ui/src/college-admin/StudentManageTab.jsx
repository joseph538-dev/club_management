import { useCallback, useEffect, useState } from 'react';
import usersApi from '../api/users';
import { Card, EmptyState, LoadingState, PageHeader, Pagination, readError, rows, secondaryButton, usePage } from './shared';

export default function StudentManageTab() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pageData = usePage(students, 15);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setStudents(rows(await usersApi.getUsers({ role: 'STUDENT' }))); }
    catch (err) { setError(readError(err, 'Could not load the student directory.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  return <div className="mx-auto w-full max-w-6xl space-y-4 animate-card-cascade"><PageHeader title="Student Manage" description="Read-only student directory · login provisioning remains with IT" actions={<button className={secondaryButton} onClick={load} disabled={loading}>Refresh</button>} /><Card title="Students">{loading ? <LoadingState label="Loading students…" /> : error ? <div role="alert" className="rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200"><p className="font-black">Student directory unavailable</p><p className="mt-1 text-xs">{error}</p><button className={`${secondaryButton} mt-3`} onClick={load}>Try again</button></div> : students.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400"><tr><th className="px-3 py-2">Student</th><th className="px-3 py-2">Registration ID</th><th className="px-3 py-2">Department</th><th className="px-3 py-2">Semester</th><th className="px-3 py-2">Status</th></tr></thead><tbody>{pageData.visible.map((student) => <tr key={student.id} className="border-t border-slate-200/70 dark:border-white/10"><td className="px-3 py-3 font-bold text-slate-900 dark:text-white">{student.name}<span className="mt-0.5 block font-normal text-slate-500">{student.email}</span></td><td className="px-3 py-3">{student.registration_id || '—'}</td><td className="px-3 py-3">{student.department || '—'}</td><td className="px-3 py-3">{student.semester || '—'}</td><td className="px-3 py-3">{student.is_active ? 'Active' : 'Inactive'}</td></tr>)}</tbody></table><Pagination page={pageData.page} pageCount={pageData.pageCount} total={pageData.total} onChange={pageData.setPage} /></div> : <EmptyState title="No students returned by the API" detail="Provisioned student accounts will appear here." />}</Card></div>;
}
