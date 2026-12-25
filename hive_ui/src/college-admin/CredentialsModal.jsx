import { useEffect, useState } from 'react';
import adminApi from '../api/admin';
import { invalidateCache } from '../utils/cache';
import { Field, FormModal, readError } from './shared';

export default function CredentialsModal({ user, triggerRect, onClose, onSaved }) {
  const [email, setEmail] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({});

  const isStaffAccount = Boolean(
    user && (user.staff_id || !['STUDENT', 'CLUB_ADMIN'].includes(user.role))
  );

  useEffect(() => {
    if (user) {
      setEmail(user.email || '');
      setRegistrationId(user.registration_id || '');
      setStaffId(user.staff_id || '');
      setPassword('');
      setShowPassword(false);
      setReason('');
      setFeedback({});
    }
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) return;
    if (!email.trim()) {
      setFeedback({ type: 'error', message: 'Login email cannot be empty.' });
      return;
    }
    if (password && password.length < 6) {
      setFeedback({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    setBusy(true);
    setFeedback({});
    try {
      const payload = {
        email: email.trim(),
        reason: reason.trim(),
      };
      if (isStaffAccount) {
        payload.staff_id = staffId.trim();
      } else {
        payload.registration_id = registrationId.trim();
      }
      if (password) {
        payload.password = password;
      }
      await adminApi.updateUserCredentials(user.id, payload);
      setFeedback({
        type: 'success',
        message: password
          ? 'Login ID and password updated successfully.'
          : 'Login ID updated successfully.',
      });
      setPassword('');
      invalidateCache('dir:users');
      invalidateCache('dir:students');
      invalidateCache('dir:clubs');
      invalidateCache('ca:audit');
      if (onSaved) await onSaved();
    } catch (err) {
      setFeedback({ type: 'error', message: readError(err, 'Could not update login credentials.') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <FormModal
      open={Boolean(user)}
      title="Login Credentials"
      detail={user ? `Manage login ID and password reset for ${user.name} (${user.role}).` : ''}
      triggerRect={triggerRect}
      feedback={feedback}
      busy={busy}
      onClose={() => { if (!busy) onClose(); }}
      onSubmit={handleSubmit}
      submitLabel="Save credentials"
    >
      <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-[11px] font-medium text-amber-800 dark:bg-amber-400/5 dark:text-amber-200">
        Existing passwords are encrypted (hashed) and cannot be viewed in plain text. Leave the password field blank to keep the current password, or enter a new one to reset it.
      </div>
      <Field
        label="Login Email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="user@college.edu"
      />
      {isStaffAccount ? (
        <Field
          label="Staff ID (Login ID)"
          value={staffId}
          onChange={(event) => setStaffId(event.target.value)}
          placeholder="FAC-CS-108"
        />
      ) : (
        <Field
          label="Registration ID (Login ID)"
          value={registrationId}
          onChange={(event) => setRegistrationId(event.target.value)}
          placeholder="TCR24CS024"
        />
      )}
      <div className="block space-y-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
        <span>New Password (optional)</span>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter new password (min 6 chars)"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-16 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-white/10 dark:bg-black/20 dark:text-white"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[10px] font-black uppercase tracking-wide text-amber-600 transition-colors hover:bg-amber-400/15 dark:text-amber-400"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>
      <Field
        as="textarea"
        label="Reason (recorded in audit log)"
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="e.g. Student forgot password / updated email ID"
      />
    </FormModal>
  );
}
