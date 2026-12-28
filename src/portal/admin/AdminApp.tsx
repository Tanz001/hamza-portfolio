import { useEffect, useState } from 'react';
import { BookOpen, ClipboardCheck, ClipboardList, ExternalLink, FileCheck2, Globe, LayoutDashboard, MessageSquare, NotebookText, PlayCircle, Settings, Users, Video } from 'lucide-react';
import { Shell, type NavItem } from '../Shell';
import { toMark, unread, useData } from '../store';
import { AdminHomework } from './AdminHomework';
import { AdminMessages } from './AdminMessages';
import { AdminOverview } from './AdminOverview';
import { AdminSettings } from './AdminSettings';
import { AdminStudents } from './AdminStudents';
import { AdminWebsite } from './AdminWebsite';
import { ClassesEditor, LibraryEditor, ModulesEditor, QuizEditor, RecordingsEditor } from './ContentEditors';

export type AdminView = 'overview' | 'students' | 'homework' | 'messages' | 'classes' | 'modules' | 'tests' | 'notes' | 'quiz' | 'recordings' | 'website' | 'settings';
/** Opens a page, and one student on it when given. */
export type AdminGo = (view: AdminView, studentId?: string) => void;

const NAV: NavItem<AdminView>[][] = [
  [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'homework', label: 'Homework', icon: FileCheck2 },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
  ],
  [
    { id: 'classes', label: 'Live classes', icon: Video },
    { id: 'modules', label: 'Modules', icon: BookOpen },
    { id: 'tests', label: 'Tests', icon: ClipboardList },
    { id: 'notes', label: 'Notes', icon: NotebookText },
    { id: 'quiz', label: 'Quiz', icon: ClipboardCheck },
    { id: 'recordings', label: 'Recordings', icon: PlayCircle },
  ],
  [
    { id: 'website', label: 'Website', icon: Globe },
    { id: 'settings', label: 'Settings', icon: Settings },
  ],
];

interface AdminAppProps {
  onPreview: (studentId: string) => void;
  onLogout: () => void;
  onBackHome: () => void;
}

export function AdminApp({ onPreview, onLogout, onBackHome }: AdminAppProps) {
  const data = useData();
  const [{ view, studentId }, setPage] = useState<{ view: AdminView; studentId?: string }>({ view: 'overview' });
  const counts: Partial<Record<AdminView, number>> = {
    homework: toMark(data).length,
    messages: data.students.reduce((n, s) => n + unread(s, 'student'), 0),
  };

  useEffect(() => {
    document.title = 'Admin — Hamza Qaiser Mathematics';
  }, []);

  const go: AdminGo = (next, id) => {
    setPage({ view: next, studentId: id });
    window.scrollTo(0, 0);
  };

  return (
    <Shell
      area="Admin dashboard"
      groups={NAV.map((group) => group.map((n) => ({ ...n, count: counts[n.id] })))}
      view={view}
      onView={(id) => go(id)}
      person="Hamza Qaiser"
      detail="Admin, full access"
      heading={NAV.flat().find((n) => n.id === view)!.label}
      onHome={onBackHome}
      onLogout={onLogout}
      action={
        <button type="button" onClick={onBackHome} className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-paper-2 px-4 text-[15px] font-semibold hover:bg-line">
          View website <ExternalLink className="h-4 w-4" />
        </button>
      }
    >
      {view === 'overview' && <AdminOverview go={go} />}
      {view === 'students' && <AdminStudents selectedId={studentId} go={go} onPreview={onPreview} />}
      {view === 'homework' && <AdminHomework studentId={studentId} />}
      {view === 'messages' && <AdminMessages selectedId={studentId} go={go} />}
      {view === 'classes' && <ClassesEditor />}
      {view === 'modules' && <ModulesEditor />}
      {view === 'tests' && <LibraryEditor key="tests" kind="tests" />}
      {view === 'notes' && <LibraryEditor key="notes" kind="notes" />}
      {view === 'quiz' && <QuizEditor />}
      {view === 'recordings' && <RecordingsEditor />}
      {view === 'website' && <AdminWebsite />}
      {view === 'settings' && <AdminSettings />}
    </Shell>
  );
}
