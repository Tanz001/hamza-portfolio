import { lazy, Suspense, useEffect, useState } from 'react';
import { isView, PortalDashboard } from './PortalDashboard';
import { PortalLogin } from './PortalLogin';
import { DEMO_EMAIL } from './portalData';
import { getData, loadSession, saveSession, useData, type PortalSession } from './store';

const AdminApp = lazy(() => import('./admin/AdminApp').then((m) => ({ default: m.AdminApp })));

interface PortalAppProps {
  onBackHome: () => void;
}

export function PortalApp({ onBackHome }: PortalAppProps) {
  const data = useData();
  const [session, setSession] = useState<PortalSession | null>(() => loadSession());

  // Read before the effect below tidies the address bar.
  const [target] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    return { view: isView(view) ? view : undefined, section: params.get('at') ?? undefined };
  });

  const enter = (next: PortalSession | null) => {
    saveSession(next);
    setSession(next);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    document.title = 'Student Portal — Hamza Qaiser Mathematics';
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1') {
      const demo = getData().students.find((s) => s.email === DEMO_EMAIL && s.active);
      // A website link to a student page also opens for a signed-in admin, as a preview.
      const current = loadSession();
      if (demo && (!current || (current.role === 'teacher' && params.has('view')))) enter({ role: 'student', studentId: demo.id, preview: current?.role === 'teacher' });
      window.history.replaceState({}, '', '/portal');
    }
    return () => {
      document.title = 'Hamza Qaiser — Global Online Mathematics Academy | GCSE, A-Level & SAT';
    };
  }, []);

  if (session?.role === 'teacher') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-paper-2" />}>
        <AdminApp onPreview={(studentId) => enter({ role: 'student', studentId, preview: true })} onLogout={() => enter(null)} onBackHome={onBackHome} />
      </Suspense>
    );
  }

  const student = data.students.find((s) => s.id === session?.studentId && (s.active || session?.preview));
  if (!student) return <PortalLogin onLoggedIn={enter} onBackHome={onBackHome} />;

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
