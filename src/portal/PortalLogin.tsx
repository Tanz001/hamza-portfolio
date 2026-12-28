import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { content } from '../data/site';
import { DEMO_CODE, DEMO_EMAIL } from './portalData';
import { useData, type PortalSession } from './store';

interface PortalLoginProps {
  onLoggedIn: (session: PortalSession) => void;
  onBackHome: () => void;
}

export function PortalLogin({ onLoggedIn, onBackHome }: PortalLoginProps) {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { students } = useData();
  const demo = students.find((x) => x.email === DEMO_EMAIL && x.active);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const student = students.find((x) => x.email.trim().toLowerCase() === email.trim().toLowerCase() && !!x.code && x.code === password);
    if (student?.active) onLoggedIn({ role: 'student', studentId: student.id });
    else setError(student ? 'This account is paused. Please message Hamza.' : 'That email and access code do not match. Ask Hamza for your code, or open the demo below.');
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
              Sign in to open the sidebar dashboard, or enter the demo classroom.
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
            <button type="submit" className="btn-primary w-full cursor-pointer">
              <span>Open dashboard</span>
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
              disabled={!demo}
              onClick={() => demo && onLoggedIn({ role: 'student', studentId: demo.id })}
              className="w-full h-11 rounded-full border border-ink text-[14px] font-medium hover:bg-ink hover:text-white transition-colors cursor-pointer"
            >
              Explore demo course
            </button>
          </div>
          <p className="text-[15px] text-ink-soft">
            Teacher?{' '}
            <button type="button" onClick={() => onLoggedIn({ role: 'teacher' })} className="py-2 font-semibold text-cobalt underline underline-offset-4">
              Open the admin dashboard
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
