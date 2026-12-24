import { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlayCircle,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import {
  attendance,
  defaultAssignments,
  liveClasses,
  loadProgress,
  modules,
  quizQuestions,
  replays,
  saveProgress,
  saveSession,
  type PortalProgress,
  type PortalSession,
} from './portalData';

type ViewId =
  | 'overview'
  | 'modules'
  | 'live'
  | 'replays'
  | 'assignments'
  | 'quizzes'
  | 'attendance'
  | 'reports'
  | 'messages';

const NAV: { id: ViewId; label: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'modules', label: 'Modules', icon: BookOpen },
  { id: 'live', label: 'Live Classes', icon: Video },
  { id: 'replays', label: 'Replays', icon: PlayCircle },
  { id: 'assignments', label: 'Assignments', icon: FileCheck2 },
  { id: 'quizzes', label: 'Quizzes', icon: ClipboardCheck },
  { id: 'attendance', label: 'Attendance', icon: CalendarClock },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

interface PortalDashboardProps {
  session: PortalSession;
  onLogout: () => void;
  onBackHome: () => void;
}

export function PortalDashboard({ session, onLogout, onBackHome }: PortalDashboardProps) {
  const [view, setView] = useState<ViewId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [progress, setProgress] = useState<PortalProgress>(() => loadProgress());
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(progress.quizScore !== null);
  const [draft, setDraft] = useState('');
  const [homeworkNote, setHomeworkNote] = useState(progress.assignments['hw-1']?.note ?? '');

  const persist = (next: PortalProgress) => {
    setProgress(next);
    saveProgress(next);
  };

  const completion = useMemo(() => {
    const total = modules.reduce((sum, mod) => sum + mod.lessons.length, 0);
    const done = modules.reduce(
      (sum, mod) => sum + mod.lessons.filter((lesson) => lesson.done).length,
      0
    );
    return Math.round((done / total) * 100);
  }, []);

  const go = (id: ViewId) => {
    setView(id);
    setSidebarOpen(false);
  };

  const submitQuiz = () => {
    const score = quizQuestions.reduce(
      (sum, question) => sum + (answers[question.id] === question.answer ? 1 : 0),
      0
    );
    persist({ ...progress, quizScore: score });
    setQuizSubmitted(true);
  };

  const submitHomework = () => {
    persist({
      ...progress,
      assignments: {
        ...progress.assignments,
        'hw-1': { status: 'submitted', note: homeworkNote.trim() || 'Worksheet uploaded.' },
      },
    });
  };

  const sendMessage = () => {
    if (!draft.trim()) return;
    persist({
      ...progress,
      messages: [
        ...progress.messages,
        {
          id: `m-${Date.now()}`,
          from: 'student',
          text: draft.trim(),
          time: 'Just now',
        },
      ],
    });
    setDraft('');
  };

  const logout = () => {
    saveSession(null);
    onLogout();
  };

  return (
    <div className="min-h-screen bg-paper text-ink lg:grid lg:grid-cols-[260px_1fr]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-ink/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-indigo-night text-paper flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <button type="button" onClick={onBackHome} className="text-left cursor-pointer">
            <div className="font-display text-2xl leading-none">Hamza Qaiser</div>
            <div className="text-[12px] text-paper/60 mt-1">Student portal</div>
          </button>
          <button
            type="button"
            className="lg:hidden h-9 w-9 rounded-full border border-white/15 flex items-center justify-center"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Student portal">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium text-left cursor-pointer ${
                  active ? 'bg-cobalt text-white' : 'text-paper/75 hover:bg-white/10 hover:text-paper'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div>
            <div className="text-[14px] font-medium">{session.name}</div>
            <div className="text-[12px] text-paper/60">{session.year}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full h-10 rounded-full border border-white/20 text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 bg-paper/90 backdrop-blur border-b border-line px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden h-10 w-10 rounded-full border border-line bg-white flex items-center justify-center"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[15px] font-medium truncate">{session.course}</div>
              <div className="text-[12px] text-muted truncate">{session.email}</div>
            </div>
          </div>
          <div className="text-[13px] text-ink-soft whitespace-nowrap">
            Completion {completion}%
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 scroll-mt-20">
          {view === 'overview' && (
            <>
              <div>
                <h1 className="font-display text-4xl">Welcome back, {session.name.split(' ')[0]}</h1>
                <p className="text-[15px] text-ink-soft mt-2">
                  Next live class: {liveClasses[0].title} · {liveClasses[0].when}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Course completion', value: `${completion}%` },
                  { label: 'Latest quiz', value: progress.quizScore === null ? 'Not taken' : `${progress.quizScore} / 5` },
                  { label: 'Attendance', value: '100%' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-[18px] bg-white border border-line p-5">
                    <div className="text-[13px] text-muted">{stat.label}</div>
                    <div className="font-display text-3xl mt-1 tabular-nums">{stat.value}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="rounded-[18px] bg-white border border-line p-5 space-y-3">
                  <h2 className="font-display text-2xl">Due this week</h2>
                  <p className="text-[15px] text-ink-soft">{defaultAssignments[0].title}</p>
                  <button
                    type="button"
                    onClick={() => go('assignments')}
                    className="text-[14px] font-medium text-cobalt cursor-pointer"
                  >
                    Open assignments
                  </button>
                </section>
                <section className="rounded-[18px] bg-white border border-line p-5 space-y-3">
                  <h2 className="font-display text-2xl">Continue learning</h2>
                  <p className="text-[15px] text-ink-soft">{modules[2].title}</p>
                  <button
                    type="button"
                    onClick={() => go('modules')}
                    className="text-[14px] font-medium text-cobalt cursor-pointer"
                  >
                    Open modules
                  </button>
                </section>
              </div>
            </>
          )}

          {view === 'modules' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Course modules</h1>
              {modules.map((mod) => (
                <article key={mod.id} className="rounded-[18px] bg-white border border-line p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[18px] font-medium">{mod.title}</h2>
                    <span className="text-[13px] text-muted tabular-nums">{mod.progress}%</span>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-paper-2 overflow-hidden">
                    <div className="h-full bg-cobalt rounded-full" style={{ width: `${mod.progress}%` }} />
                  </div>
                  <ul className="mt-4 space-y-2">
                    {mod.lessons.map((lesson) => (
                      <li key={lesson.title} className="flex items-center gap-2 text-[14px] text-ink-soft">
                        <CheckCircle2 className={`w-4 h-4 ${lesson.done ? 'text-mint' : 'text-line'}`} />
                        {lesson.title}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}

          {view === 'live' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Live classes</h1>
              {liveClasses.map((item) => (
                <article key={item.id} className="rounded-[18px] bg-white border border-line p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-[18px] font-medium">{item.title}</h2>
                    <p className="text-[14px] text-ink-soft mt-1">
                      {item.when} · {item.duration} · 1-to-1 with Hamza Qaiser
                    </p>
                  </div>
                  <span className="rounded-full bg-mint/15 text-mint text-[12px] px-3 py-1 w-fit">
                    {item.status}
                  </span>
                </article>
              ))}
            </div>
          )}

          {view === 'replays' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Class recordings</h1>
              {replays.map((item) => (
                <article key={item.id} className="rounded-[18px] bg-white border border-line p-5 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-[17px] font-medium">{item.title}</h2>
                    <p className="text-[13px] text-muted mt-1">
                      {item.topic} · {item.length}
                    </p>
                  </div>
                  <span className="text-[13px] text-cobalt">Replay ready</span>
                </article>
              ))}
            </div>
          )}

          {view === 'assignments' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Homework</h1>
              <article className="rounded-[18px] bg-white border border-line p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-medium">{defaultAssignments[0].title}</h2>
                    <p className="text-[13px] text-muted mt-1">{defaultAssignments[0].due}</p>
                  </div>
                  <span className="text-[12px] text-cobalt capitalize">
                    {progress.assignments['hw-1']?.status ?? 'due'}
                  </span>
                </div>
                <label htmlFor="hw-note" className="text-[13px] text-ink-soft block">
                  Working notes or file name
                </label>
                <textarea
                  id="hw-note"
                  rows={3}
                  value={homeworkNote}
                  onChange={(e) => setHomeworkNote(e.target.value)}
                  className="w-full rounded-xl border border-line bg-paper p-3 text-[15px] outline-none focus:border-cobalt"
                  placeholder="e.g. tangent-worksheet.pdf"
                />
                <button
                  type="button"
                  onClick={submitHomework}
                  className="btn-primary cursor-pointer"
                  disabled={progress.assignments['hw-1']?.status === 'submitted'}
                >
                  {progress.assignments['hw-1']?.status === 'submitted' ? 'Submitted' : 'Submit homework'}
                </button>
              </article>
              <article className="rounded-[18px] bg-white border border-line p-5">
                <h2 className="text-[18px] font-medium">{defaultAssignments[1].title}</h2>
                <p className="text-[14px] text-ink-soft mt-2">
                  Marked {defaultAssignments[1].score}. {progress.assignments['hw-2']?.note}
                </p>
              </article>
            </div>
          )}

          {view === 'quizzes' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Auto-graded quiz</h1>
              <p className="text-[15px] text-ink-soft">Five questions on method marks, quadratics, and exam habits.</p>
              {quizQuestions.map((question, index) => (
                <article key={question.id} className="rounded-[18px] bg-white border border-line p-5 space-y-3">
                  <h2 className="text-[16px] font-medium">
                    Q{index + 1}. {question.prompt}
                  </h2>
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => {
                      const selected = answers[question.id] === optionIndex;
                      const correct = quizSubmitted && optionIndex === question.answer;
                      const wrong = quizSubmitted && selected && optionIndex !== question.answer;
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))}
                          className={`w-full text-left rounded-xl border px-3 py-2.5 text-[14px] cursor-pointer ${
                            correct
                              ? 'border-mint bg-mint/10'
                              : wrong
                                ? 'border-pen-red bg-pen-red/10'
                                : selected
                                  ? 'border-cobalt bg-cobalt/5'
                                  : 'border-line bg-paper'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-[13px] text-ink-soft inline-flex items-start gap-2">
                      {answers[question.id] === question.answer ? (
                        <CheckCircle2 className="w-4 h-4 text-mint mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-pen-red mt-0.5" />
                      )}
                      {question.hint}
                    </p>
                  )}
                </article>
              ))}
              {!quizSubmitted ? (
                <button type="button" onClick={submitQuiz} className="btn-primary cursor-pointer">
                  Submit quiz
                </button>
              ) : (
                <p className="text-[16px] font-medium">
                  Score: {progress.quizScore} / {quizQuestions.length}
                </p>
              )}
            </div>
          )}

          {view === 'attendance' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Attendance log</h1>
              <div className="rounded-[18px] bg-white border border-line overflow-hidden">
                {attendance.map((row) => (
                  <div key={row.date} className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line last:border-b-0">
                    <div>
                      <div className="text-[15px] font-medium">{row.topic}</div>
                      <div className="text-[13px] text-muted">{row.date}</div>
                    </div>
                    <span className="text-[13px] text-mint">{row.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'reports' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Parent progress report</h1>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Attendance', value: '100%' },
                  { label: 'Quiz', value: progress.quizScore === null ? 'Pending' : `${Math.round((progress.quizScore / 5) * 100)}%` },
                  { label: 'Mock pace', value: 'On track' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-[18px] bg-white border border-line p-5">
                    <div className="text-[13px] text-muted">{stat.label}</div>
                    <div className="font-display text-3xl mt-1">{stat.value}</div>
                  </div>
                ))}
              </div>
              <article className="rounded-[18px] bg-white border border-line p-5">
                <h2 className="font-display text-2xl">Topic notes for parents</h2>
                <p className="text-[15px] text-ink-soft mt-3 leading-relaxed">
                  Quadratics are secure. Circle equations are nearly complete. Differentiation still needs timed practice on stationary points before the next mock.
                </p>
              </article>
            </div>
          )}

          {view === 'messages' && (
            <div className="space-y-4">
              <h1 className="font-display text-4xl">Messages</h1>
              <div className="rounded-[18px] bg-white border border-line p-5 space-y-3 min-h-[280px]">
                {progress.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-[14px] ${
                      message.from === 'teacher'
                        ? 'bg-paper-2 text-ink'
                        : 'bg-cobalt text-white ml-auto'
                    }`}
                  >
                    <p>{message.text}</p>
                    <p className={`text-[11px] mt-1 ${message.from === 'teacher' ? 'text-muted' : 'text-white/70'}`}>
                      {message.from === 'teacher' ? 'Hamza' : 'You'} · {message.time}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about homework or the next class"
                  className="flex-1 h-12 rounded-full border border-line bg-white px-4 text-[15px] outline-none focus:border-cobalt"
                />
                <button type="button" onClick={sendMessage} className="btn-primary cursor-pointer">
                  Send
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
