import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, CalendarClock, CheckCircle2, ClipboardCheck, ClipboardList, ExternalLink, FileCheck2, KeyRound, LayoutDashboard, MessageSquare, NotebookText, PlayCircle, Video, XCircle } from 'lucide-react';
import { StudentAssignments } from './Assignments';
import { PasswordForm } from './PasswordForm';
import { useStoredFiles } from './fileStore';
import { Overview } from './Overview';
import { card, Conversation, PageTitle, PdfGroups, PdfRow, StoredRow } from './parts';
import type { Student } from './portalData';
import { DAY_NAMES, localTime, nextStart, untilText } from './schedule';
import { Shell, type NavItem } from './Shell';
import { attendanceRate, changeOwnPassword, formatDate, homeworkFor, homeworkState, isFor, moduleProgress, safeLink, uid, unread, updateStudent, useData } from './store';

export type ViewId = 'overview' | 'modules' | 'live' | 'tests' | 'notes' | 'replays' | 'assignments' | 'quizzes' | 'attendance' | 'reports' | 'messages' | 'password';

const NAV: NavItem<ViewId>[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'modules', label: 'Modules', icon: BookOpen },
  { id: 'live', label: 'Live Classes', icon: Video },
  { id: 'tests', label: 'Tests', icon: ClipboardList },
  { id: 'notes', label: 'Notes', icon: NotebookText },
  { id: 'replays', label: 'Replays', icon: PlayCircle },
  { id: 'assignments', label: 'Assignments', icon: FileCheck2 },
  { id: 'quizzes', label: 'Quizzes', icon: ClipboardCheck },
  { id: 'attendance', label: 'Attendance', icon: CalendarClock },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'password', label: 'Password', icon: KeyRound },
];
export const isView = (id: string | null): id is ViewId => NAV.some((item) => item.id === id);

export const StatusBadge = ({ status }: { status: 'Present' | 'Late' | 'Absent' }) => (
  <span className={`rounded-full px-3 py-1 text-[14px] font-semibold ${{ Present: 'bg-mint text-white', Late: 'bg-highlighter', Absent: 'bg-pen-red text-white' }[status]}`}>{status}</span>
);

interface PortalDashboardProps {
  student: Student;
  preview: boolean;
  initialView?: ViewId;
  initialSection?: string;
  onLogout: () => void;
  onBackHome: () => void;
}

export function PortalDashboard({ student, preview, initialView, initialSection, onLogout, onBackHome }: PortalDashboardProps) {
  const data = useData();
  const files = useStoredFiles();
  const [view, setView] = useState<ViewId>(initialView ?? 'overview');
  const newMessages = unread(student, 'teacher');
  const due = homeworkFor(data, student).filter((h) => homeworkState(student, h.id).status === 'due').length;
  const classes = data.schedule.filter((c) => isFor(c, student.id));

  // Links from the website can open one part of a page, such as weekly tests.
  useEffect(() => {
    if (initialSection) document.getElementById(initialSection)?.scrollIntoView();
  }, [initialSection]);

  useEffect(() => {
    if (view === 'messages' && newMessages && !preview) updateStudent(student.id, (s) => s.messages.forEach((m) => m.from === 'teacher' && (m.read = true)));
  }, [view, newMessages, preview, student.id]);

  const go = (id: ViewId) => {
    setView(id);
    window.scrollTo(0, 0);
  };

  return (
    <Shell
      area="Student portal"
      groups={[NAV.map((n) => ({ ...n, count: n.id === 'messages' ? newMessages : n.id === 'assignments' ? due : 0 }))]}
      view={view}
      onView={go}
      person={student.name}
      detail={student.year}
      heading={student.course}
      onHome={onBackHome}
      onLogout={onLogout}
      banner={
        preview && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-highlighter px-4 py-2 text-[15px] sm:px-6 lg:px-9">
            <span>You are seeing the portal as {student.name}.</span>
            <button type="button" onClick={onLogout} className="min-h-11 font-semibold underline underline-offset-4">Back to admin</button>
          </div>
        )
      }
      action={
        <button type="button" onClick={() => go('assignments')} className="h-11 whitespace-nowrap rounded-full bg-highlighter px-4 text-[14px] font-semibold sm:px-5">
          Upload homework
        </button>
      }
    >
      {view === 'overview' && <Overview data={data} student={student} go={go} />}

      {view === 'modules' && (
        <div className="grid grid-cols-1 gap-4">
          <PageTitle title="Course modules">Each module has its lessons and the PDFs that go with them.</PageTitle>
          {data.modules.map((mod) => (
            <article key={mod.id} className={card}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-[24px] leading-tight">{mod.title}</h2>
                <span className="text-[16px] font-semibold tabular-nums">{moduleProgress(mod, student)}%</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-paper-2">
                <div className="h-full rounded-full bg-cobalt" style={{ width: `${moduleProgress(mod, student)}%` }} />
              </div>
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr]">
                <ul className="grid content-start gap-3">
                  {mod.lessons.map((lesson) => {
                    const done = student.lessonsDone.includes(lesson.id);
                    return (
                      <li key={lesson.id} className="flex items-center gap-3 text-[16px]">
                        <CheckCircle2 className={`h-5 w-5 shrink-0 ${done ? 'text-mint' : 'text-[#AEB7DF]'}`} />
                        {lesson.title}
                        <span className="sr-only">{done ? ', done' : ', not done yet'}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="grid content-start gap-2">
                  {mod.pdfs.map((pdf) => <PdfRow key={pdf.file} item={pdf} tone="tint" />)}
                  {files.filter((f) => f.group === `module:${mod.id}`).map((f) => <StoredRow key={f.id} file={f} canRemove={false} />)}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {view === 'tests' && (
        <div className="grid grid-cols-1 gap-9">
          <PageTitle title="Tests">Download a paper, sit it in one go, then send your work to Hamza.</PageTitle>
          <PdfGroups prefix="tests" groups={data.tests} />
        </div>
      )}

      {view === 'notes' && (
        <div className="grid grid-cols-1 gap-9">
          <PageTitle title="Notes">Everything you need to revise, ready to download or print.</PageTitle>
          <PdfGroups prefix="notes" groups={data.notes} />
        </div>
      )}

      {view === 'live' && (
        <div className="grid grid-cols-1 gap-4">
          <PageTitle title="Live classes">The same slots every week, one to one with Hamza.</PageTitle>
          <div className={card}>
            <h2 className="font-display text-[24px]">Weekly schedule</h2>
            <ol className="mt-4">
              {[1, 2, 3, 4, 5, 6, 0].map((day) => {
                const today = classes.filter((c) => c.day === day).sort((a, b) => a.time.localeCompare(b.time));
                return (
                  <li key={day} className="grid grid-cols-[92px_1fr] items-start gap-3 border-t border-line py-3 sm:grid-cols-[150px_1fr]">
                    <span className={`pt-3 text-[16px] ${today.length ? 'font-semibold' : 'text-ink-soft'}`}>{DAY_NAMES[day]}</span>
                    {today.length ? (
                      <div className="grid grid-cols-1 gap-2">
                        {today.map((c) => {
                          const start = nextStart(c);
                          return (
                            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-highlighter p-4">
                              <div>
                                <h3 className="text-[17px] font-semibold leading-snug">{c.title}</h3>
                                <p className="mt-1 text-[15px]">{c.time} GMT, {c.minutes} minutes</p>
                                <p className="text-[15px]">{localTime(start)} your time. {untilText(start)}</p>
                              </div>
                              {safeLink(c.link) && (
                                <a href={safeLink(c.link)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-semibold text-white hover:bg-cobalt">
                                  Join class <ExternalLink className="h-4 w-4" />
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="py-3 text-[16px] text-ink-soft">No class</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}

      {view === 'replays' && (
        <div className="grid grid-cols-1 gap-4">
          <PageTitle title="Class recordings" />
          {data.recordings.map((item) => (
            <article key={item.id} className={`${card} flex flex-wrap items-center justify-between gap-4`}>
              <div>
                <h2 className="text-[17px] font-semibold">{item.title}</h2>
                <p className="mt-1 text-[15px] text-ink-soft">{[item.topic, item.length].filter(Boolean).join(', ')}</p>
              </div>
              {safeLink(item.link) ? (
                <a href={safeLink(item.link)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-cobalt px-5 text-[15px] font-semibold text-white hover:bg-ink">
                  <PlayCircle className="h-5 w-5" /> Watch
                </a>
              ) : (
                <span className="text-[15px] text-ink-soft">Link coming soon</span>
              )}
            </article>
          ))}
          {!data.recordings.length && <p className={card}>No recordings yet.</p>}
        </div>
      )}

      {view === 'assignments' && <StudentAssignments student={student} />}
      {view === 'quizzes' && <Quiz student={student} />}

      {view === 'attendance' && (
        <div className="grid grid-cols-1 gap-4">
          <PageTitle title="Attendance" />
          <div className={card}>
            {student.attendance.length ? (
              [...student.attendance].sort((a, b) => b.date.localeCompare(a.date)).map((row) => (
                <div key={row.id} className="flex items-center justify-between gap-3 border-b border-line py-4 last:border-b-0">
                  <div>
                    <p className="text-[16px] font-semibold">{row.topic}</p>
                    <p className="text-[14px] text-ink-soft">{formatDate(row.date)}</p>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
              ))
            ) : (
              <p className="text-[16px] text-ink-soft">No classes recorded yet.</p>
            )}
          </div>
        </div>
      )}

      {view === 'reports' && (
        <div className="grid grid-cols-1 gap-4">
          <PageTitle title="Parent progress report" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              ['Attendance', attendanceRate(student) === null ? 'No classes yet' : `${attendanceRate(student)}%`],
              ['Last quiz', student.quiz ? `${student.quiz.score} / ${student.quiz.total}` : 'Not taken yet'],
              ['Pace', student.pace || 'Not set'],
            ].map(([label, value]) => (
              <div key={label} className={card}>
                <p className="text-[15px] text-ink-soft">{label}</p>
                <p className="font-display mt-1 text-[28px] leading-tight">{value}</p>
              </div>
            ))}
          </div>
          <article className={card}>
            <h2 className="font-display text-[24px]">Notes for parents</h2>
            <p className="mt-3 max-w-[68ch] whitespace-pre-line text-[16px] leading-relaxed text-ink-soft">{student.parentNote || 'Hamza will add a note here after the next review.'}</p>
          </article>
        </div>
      )}

      {view === 'password' && (
        <div className="grid grid-cols-1 gap-4">
          <PageTitle title="Password">Change the password you use to sign in to this portal.</PageTitle>
          <div className={card}>
            {preview ? (
              <p className="text-[16px] text-ink-soft">Go back to the admin dashboard to reset this student’s password.</p>
            ) : (
              <PasswordForm requireCurrent submitLabel="Save password" onSave={changeOwnPassword} />
            )}
          </div>
        </div>
      )}

      {view === 'messages' && (
        <div className="grid grid-cols-1 gap-4">
          <PageTitle title="Messages" />
          <Conversation
            messages={student.messages}
            me="student"
            otherName="Hamza"
            placeholder="Ask about homework or the next class"
            onSend={(text) => updateStudent(student.id, (s) => s.messages.push({ id: uid(), from: 'student', text, at: Date.now(), read: false }))}
          />
        </div>
      )}
    </Shell>
  );
}

function Quiz({ student }: { student: Student }) {
  const { quiz } = useData();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const done = student.quiz;
  const shown = done?.answers ?? answers;
  const missing = quiz.filter((q) => answers[q.id] === undefined).length;

  return (
    <div className="grid grid-cols-1 gap-4">
      <PageTitle title="Quiz">{quiz.length ? 'Pick one answer for each question. It is marked straight away.' : 'There is no quiz at the moment.'}</PageTitle>
      {done && <p className="font-display rounded-2xl bg-cobalt p-6 text-[28px] text-white">You scored {done.score} out of {done.total}</p>}
      {quiz.map((q, index) => (
        <fieldset key={q.id} className={card}>
          <legend className="float-left mb-4 w-full text-[17px] font-semibold">{index + 1}. {q.prompt}</legend>
          <div className="clear-both grid grid-cols-1 gap-2">
            {q.options.map((option, i) => {
              const mine = shown[q.id] === i;
              const look = done && i === q.answer ? 'border-mint bg-mint/10' : done && mine ? 'border-pen-red bg-pen-red/10' : mine ? 'border-cobalt bg-cobalt/10' : 'border-line';
              return (
                <label key={i} className={`flex min-h-12 items-center gap-3 rounded-xl border-2 px-4 py-2 text-[16px] ${done ? '' : 'cursor-pointer hover:border-cobalt'} ${look}`}>
                  <input type="radio" name={q.id} checked={mine} disabled={!!done} onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))} className="h-5 w-5 accent-cobalt" />
                  {option}
                </label>
              );
            })}
          </div>
          {done && (
            <p className="mt-4 flex gap-2 text-[15px]">
              {shown[q.id] === q.answer ? <CheckCircle2 className="h-5 w-5 shrink-0 text-mint" /> : <XCircle className="h-5 w-5 shrink-0 text-pen-red" />}
              {q.hint}
            </p>
          )}
        </fieldset>
      ))}
      {!done && !!quiz.length && (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={!!missing}
            onClick={() => updateStudent(student.id, (s) => (s.quiz = { score: quiz.filter((q) => answers[q.id] === q.answer).length, total: quiz.length, answers, at: Date.now() }))}
            className="btn-primary"
          >
            Submit quiz
          </button>
          {!!missing && <p className="text-[15px] text-ink-soft">{missing} left to answer</p>}
        </div>
      )}
    </div>
  );
}
