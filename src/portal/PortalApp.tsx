import { useEffect, useState } from 'react';
import { PortalDashboard } from './PortalDashboard';
import { PortalLogin } from './PortalLogin';
import { demoStudent, loadSession, saveSession, type PortalSession } from './portalData';

interface PortalAppProps {
  onBackHome: () => void;
}

export function PortalApp({ onBackHome }: PortalAppProps) {
  const [session, setSession] = useState<PortalSession | null>(() => loadSession());

  useEffect(() => {
    document.title = 'Student Portal — Hamza Qaiser Mathematics';
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1') {
      if (!loadSession()) {
        saveSession(demoStudent);
        setSession(demoStudent);
      }
      window.history.replaceState({}, '', '/portal');
    }
    return () => {
      document.title = 'Hamza Qaiser — Global Online Mathematics Academy | GCSE, A-Level & SAT';
    };
  }, []);

  if (!session) {
    return <PortalLogin onLoggedIn={setSession} onBackHome={onBackHome} />;
  }

  return (
    <PortalDashboard
      session={session}
      onLogout={() => {
        window.history.replaceState({}, '', '/portal');
        setSession(null);
      }}
      onBackHome={onBackHome}
    />
  );
}
