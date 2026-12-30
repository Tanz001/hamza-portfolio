import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { content } from '../data/site';
import { DEMO_CODE, DEMO_EMAIL } from './portalData';
import { signInPortal } from './store';

interface PortalLoginProps {
  onLoggedIn: () => void;
  onBackHome: () => void;
}

export function PortalLogin({ onLoggedIn, onBackHome }: PortalLoginProps) {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const open = async (nextEmail: string, nextPassword: string) => {
    setBusy(true);
    setError('');
    try {
      await signInPortal(nextEmail, nextPassword);
      onLoggedIn();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void open(email, password);
  };

  return (
    <div className="min-h-screen bg-paper text-ink grid lg:grid-cols-2">
      <section className="relative hidden lg:flex flex-col justify-between bg-indigo-night text-paper p-12">
        <button
          type="button"
          onClick={onBackHome}
          className="font-display text-3xl text-left cursor-pointer"
        >
          {content.brand.name}
        </button>
        <div className="max-w-md space-y-4">
          <p className="text-[14px] text-highlighter">Student Learning Management System</p>
          <h1 className="font-display text-5xl leading-[1.05]">
            Your modules, notes, quizzes, and class recordings in one classroom.
          </h1>
          <p className="text-[16px] text-paper/75 leading-relaxed">
            {content.lms.summary}
          </p>
        </div>
        <p className="text-[15px] text-paper/50">GCU Lahore · UK · USA · Cambridge</p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <button
            type="button"
            onClick={onBackHome}
            className="lg:hidden font-display text-3xl cursor-pointer"
          >
            {content.brand.name}
          </button>

          <div>
            <h2 className="font-display text-4xl">Student portal login</h2>
            <p className="text-[15px] text-ink-soft mt-2">
              Sign in with your email and access code. Teachers use the same form.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="portal-email" className="text-[15px] font-medium text-ink-soft block">
                Email
              </label>
              <input
                id="portal-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 rounded-xl border border-line bg-white px-3.5 text-[15px] outline-none focus:border-cobalt"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="portal-password" className="text-[15px] font-medium text-ink-soft block">
                Access code
              </label>
              <input
                id="portal-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 rounded-xl border border-line bg-white px-3.5 text-[15px] outline-none focus:border-cobalt"
              />
            </div>
            {error && (
              <p role="alert" className="text-[15px] text-pen-red">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary w-full cursor-pointer">
              <span>{busy ? 'Opening…' : 'Open dashboard'}</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </button>
          </form>

          <div className="rounded-[16px] border border-line bg-white p-4 space-y-3">
            <p className="text-[14px] text-ink-soft">
              Demo login: <span className="font-mono text-[15px] text-ink">{DEMO_EMAIL}</span> /{' '}
              <span className="font-mono text-[15px] text-ink">{DEMO_CODE}</span>
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void open(DEMO_EMAIL, DEMO_CODE)}
              className="w-full h-11 rounded-full border border-ink text-[14px] font-medium hover:bg-ink hover:text-white transition-colors cursor-pointer"
            >
              Explore demo course
            </button>
          </div>
          <p className="text-[15px] text-ink-soft">
            Teacher login: <span className="font-mono text-[15px] text-ink">admin@hamza.local</span>
          </p>
        </div>
      </section>
    </div>
  );
}
