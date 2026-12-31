import { useId, useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const field = 'w-full rounded-xl border border-[#AEB7DF] bg-white px-4 pr-12 text-[16px] outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/25';
const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-cobalt px-5 text-[15px] font-semibold text-white transition-colors hover:bg-ink disabled:opacity-50 disabled:hover:bg-cobalt';

export const PASSWORD_MIN = 6;

export function passwordProblem(password: string) {
  return password.length < PASSWORD_MIN ? `Use at least ${PASSWORD_MIN} characters.` : '';
}

export function PasswordField({
  label,
  value,
  onChange,
  hint,
  error,
  autoComplete = 'new-password',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  autoComplete?: string;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const [show, setShow] = useState(false);
  const describedBy = [error ? errorId : '', hint && !error ? hintId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          className={`${field} h-12`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-paper-2"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[14px] text-pen-red">{error}</p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[14px] text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

export function PasswordForm({
  requireCurrent = false,
  submitLabel,
  onSave,
}: {
  requireCurrent?: boolean;
  submitLabel: string;
  onSave: (current: string, next: string) => Promise<void>;
}) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = {
      current: requireCurrent && !current ? 'Enter your current password.' : undefined,
      next: passwordProblem(next) || undefined,
      confirm: next !== confirm ? 'The two new passwords do not match.' : undefined,
    };
    setErrors(nextErrors);
    setStatus('');
    if (nextErrors.current || nextErrors.next || nextErrors.confirm) return;
    setBusy(true);
    try {
      await onSave(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      setStatus('Password saved.');
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : 'Could not save the password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void save(e)} className="grid max-w-md grid-cols-1 gap-4" noValidate>
      {requireCurrent && (
        <PasswordField
          label="Current password"
          value={current}
          onChange={setCurrent}
          error={errors.current}
          autoComplete="current-password"
        />
      )}
      <PasswordField label="New password" value={next} onChange={setNext} error={errors.next} hint={`At least ${PASSWORD_MIN} characters.`} />
      <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} error={errors.confirm} />
      {status && <p role="status" className={`text-[15px] ${status === 'Password saved.' ? '' : 'text-pen-red'}`}>{status}</p>}
      <button type="submit" disabled={busy} className={`${btn} justify-self-start`}>
        {busy ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
