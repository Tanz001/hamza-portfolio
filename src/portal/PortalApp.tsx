import { lazy, Suspense, useEffect, useState } from 'react';
import { isView, PortalDashboard } from './PortalDashboard';
import { PortalLogin } from './PortalLogin';
import { DEMO_CODE, DEMO_EMAIL } from './portalData';
import { portalReady, saveSession, signInPortal, signOutPortal, useData, usePortalSession, type PortalSession } from './store';

const AdminApp = lazy(() => import('./admin/AdminApp').then((m) => ({ default: m.AdminApp })));

interface PortalAppProps {
  onBackHome: () => void;
}

export function PortalApp({ onBackHome }: PortalAppProps) {
  const data = useData();
  const session = usePortalSession();
  const [booting, setBooting] = useState(!portalReady());

  // Read before the effect below tidies the address bar.
  const [target] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    return { demo: params.get('demo') === '1', view: isView(view) ? view : undefined, section: params.get('at') ?? undefined, previewLink: params.has('view') };
  });

  const enter = (next: PortalSession | null) => {
    if (!next) void signOutPortal();
    else saveSession(next);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    document.title = 'Student Portal — Hamza Qaiser Mathematics';
    const open = async () => {
      if (target.demo) {
        const current = session;
        if (current?.role === 'teacher' && target.previewLink) {
          const demo = data.students.find((s) => s.email === DEMO_EMAIL && s.active);
          if (demo) saveSession({ role: 'student', studentId: demo.id, preview: true });
        } else if (!current) {
          try {
            await signInPortal(DEMO_EMAIL, DEMO_CODE);
          } catch {
            /* The login page stays open if the demo account is missing. */
          }
        }
        window.history.replaceState({}, '', '/portal');
      }
      setBooting(false);
    };
    void open();
    return () => {
      document.title = 'Hamza Qaiser — Global Online Mathematics Academy | GCSE, A-Level & SAT';
    };
  }, []);

  if (booting || !portalReady()) return <div className="min-h-screen bg-paper" />;

  if (session?.role === 'teacher') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-paper-2" />}>
        <AdminApp onPreview={(studentId) => enter({ role: 'student', studentId, preview: true })} onLogout={() => enter(null)} onBackHome={onBackHome} />
      </Suspense>
    );
  }

  const student = data.students.find((s) => s.id === session?.studentId && (s.active || session?.preview));
  if (!student) return <PortalLogin onLoggedIn={() => window.scrollTo(0, 0)} onBackHome={onBackHome} />;

  return (
    <PortalDashboard
      key={student.id}
      student={student}
      preview={!!session?.preview}
      initialView={target.view}
      initialSection={target.section}
      onLogout={() => enter(session?.preview ? { role: 'teacher' } : null)}
      onBackHome={onBackHome}
    />
  );
}
