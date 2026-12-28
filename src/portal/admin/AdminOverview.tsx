import { useEffect, useState } from 'react';
import { ArrowRight, FilePlus2, MessageSquare, PencilLine, Tag, UserPlus } from 'lucide-react';
import type { Student } from '../portalData';
import { localTime, nextClass, untilText } from '../schedule';
import { attendanceRate, completion, formatTime, safeLink, toMark, unread, useData } from '../store';
import type { AdminGo } from './AdminApp';
import { Bar, Empty, Panel } from './ui';

const link = 'inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-cobalt underline-offset-4 hover:underline';
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A reason to look at this student, or an empty string. */
export function concern(s: Student) {
  const rate = attendanceRate(s);
  if (rate !== null && rate < 75) return `Attendance is ${rate}%`;
  const last = s.scores.at(-1);
  if (last && last.score / last.outOf < 0.5) return `Last test was ${last.score} out of ${last.outOf}`;
  return '';
}

/** Average percentage of each weekly test, in the order the labels first appear. */
function classAverages(students: Student[]) {
  const totals = new Map<string, number[]>();
  students.forEach((s) => s.scores.forEach((t) => totals.set(t.label, [...(totals.get(t.label) ?? []), (t.score / t.outOf) * 100])));
  return [...totals].map(([label, list]) => ({ label, count: list.length, average: Math.round(list.reduce((a, b) => a + b, 0) / list.length) })).slice(-8);
}

export function AdminOverview({ go }: { go: AdminGo }) {
  const data = useData();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const active = data.students.filter((s) => s.active);
  const waiting = toMark(data);
  const inbox = data.students.filter((s) => unread(s, 'student'));
  const next = nextClass(data.schedule, now);
  const averages = classAverages(active);
  const hour = now.getHours();
  const summary = [
    waiting.length && `${plural(waiting.length, 'piece')} of homework to mark`,
    inbox.length && `new messages from ${plural(inbox.length, 'student')}`,
  ].filter(Boolean);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
      <section className="squared-light rounded-2xl bg-cobalt p-6 text-white sm:p-9 lg:col-span-8">
        <h1 className="font-display text-[clamp(2rem,4.2vw,3.2rem)] leading-none">Good {hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, Hamza</h1>
        <p className="mt-4 max-w-[36ch] text-[18px] leading-relaxed">{summary.length ? `You have ${summary.join(' and ')}.` : 'Nothing is waiting for you. All homework is marked and all messages are read.'}</p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          {([
            ['students', 'Add student', UserPlus],
            ['homework', 'Set homework', PencilLine],
            ['tests', 'Upload a PDF', FilePlus2],
            ['website', 'Change prices', Tag],
          ] as const).map(([view, label, Icon], i) => (
            <button key={view} type="button" onClick={() => go(view, view === 'students' ? 'new' : undefined)} className={`inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors ${i ? 'bg-white/15 hover:bg-white hover:text-ink' : 'bg-highlighter text-ink hover:bg-white'}`}>
              <Icon className="h-[18px] w-[18px]" /> {label}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col rounded-2xl bg-highlighter p-6 sm:p-7 lg:col-span-4">
        <h2 className="text-[16px] font-semibold">Next live class</h2>
        {next ? (
          <>
            <p className="font-display mt-2 text-[30px] leading-none">{untilText(next.start, now)}</p>
            <p className="mt-4 text-[17px] font-semibold leading-snug">{next.item.title}</p>
            <p className="mt-1 text-[15px]">{localTime(next.start)} your time</p>
            <p className="text-[15px]">{next.item.studentIds.length ? data.students.filter((s) => next.item.studentIds.includes(s.id)).map((s) => s.name).join(', ') : 'All students'}</p>
          </>
        ) : (
          <p className="mt-2 text-[17px]">No class is planned.</p>
        )}
        <div className="mt-auto flex flex-wrap gap-x-5 pt-4">
          {next && safeLink(next.item.link) && <a href={safeLink(next.item.link)} target="_blank" rel="noopener noreferrer" className={`${link} text-ink`}>Start class</a>}
          <button type="button" onClick={() => go('classes')} className={`${link} text-ink`}>Schedule and attendance <ArrowRight className="h-4 w-4" /></button>
        </div>
      </section>

      <Panel title="Homework to mark" className="lg:col-span-7" action={<button type="button" onClick={() => go('homework')} className={link}>All homework <ArrowRight className="h-4 w-4" /></button>}>
        {waiting.length ? (
          <ul className="grid grid-cols-1 gap-2">
            {waiting.slice(0, 4).map(({ student, homework, state }) => (
              <li key={student.id + homework.id}>
                <button type="button" onClick={() => go('homework', student.id)} className="flex w-full items-center justify-between gap-4 rounded-2xl bg-paper-2 p-4 text-left hover:bg-line">
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold">{student.name}</span>
                    <span className="block truncate text-[15px] text-ink-soft">{homework.title}</span>
                    <span className="block text-[14px] text-ink-soft">Handed in {formatTime(state.at)}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-cobalt px-5 py-2.5 text-[15px] font-semibold text-white">Mark</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No homework is waiting.</Empty>
        )}
      </Panel>

      <Panel title="New messages" className="lg:col-span-5" action={<button type="button" onClick={() => go('messages')} className={link}>Inbox <ArrowRight className="h-4 w-4" /></button>}>
        {inbox.length ? (
          <ul className="grid grid-cols-1 gap-2">
            {inbox.slice(0, 4).map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => go('messages', s.id)} className="flex w-full gap-3 rounded-2xl bg-paper-2 p-4 text-left hover:bg-line">
                  <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-cobalt" />
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold">{s.name}</span>
                    <span className="line-clamp-2 text-[15px] text-ink-soft">{s.messages.filter((m) => m.from === 'student').at(-1)?.text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No new messages.</Empty>
        )}
      </Panel>

      <Panel title="Students" className="lg:col-span-12" action={<button type="button" onClick={() => go('students')} className={link}>Manage students <ArrowRight className="h-4 w-4" /></button>}>
        {active.length ? (
          <ul>
            {active.map((s) => {
              const last = s.scores.at(-1);
              const why = concern(s);
              return (
                <li key={s.id} className="border-t border-line first:border-t-0">
                  <button type="button" onClick={() => go('students', s.id)} className="grid w-full items-center gap-x-6 gap-y-3 rounded-xl px-2 py-4 text-left hover:bg-paper-2 sm:grid-cols-[1.4fr_1fr] lg:grid-cols-[1.5fr_1.3fr_.7fr_.7fr]">
                    <span>
                      <span className="block text-[17px] font-semibold">{s.name}</span>
                      <span className={`block text-[15px] ${why ? 'font-semibold text-pen-red' : 'text-ink-soft'}`}>{why || s.course}</span>
                    </span>
                    <span className="block">
                      <span className="mb-2 flex justify-between text-[15px]"><span>Course completed</span><span className="font-semibold tabular-nums">{completion(data, s)}%</span></span>
                      <Bar value={completion(data, s)} label="Course completed" />
                    </span>
                    <span className="text-[15px] text-ink-soft max-lg:hidden"><span className="block text-[17px] font-semibold text-ink">{attendanceRate(s) === null ? 'None yet' : `${attendanceRate(s)}%`}</span>Attendance</span>
                    <span className="text-[15px] text-ink-soft max-lg:hidden"><span className="block text-[17px] font-semibold text-ink">{last ? `${last.score} / ${last.outOf}` : 'None yet'}</span>Last test</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty>Add your first student to see their progress here.</Empty>
        )}
      </Panel>

      <Panel title="Average weekly test score" note="All active students, as a percentage." className="lg:col-span-12">
        {averages.length ? (
          <ol className="flex h-[200px] items-stretch gap-3 border-b border-line sm:gap-6">
            {averages.map((a) => (
              <li key={a.label} title={`${a.label}: ${a.average}% from ${plural(a.count, 'student')}`} className="group flex max-w-[96px] flex-1 flex-col items-center justify-end">
                <span className="text-[15px] font-semibold tabular-nums">{a.average}%</span>
                <span className="mt-1.5 w-full max-w-[44px] rounded-t bg-cobalt transition-colors group-hover:bg-ink" style={{ height: `${a.average * 1.35}px` }} />
                <span className="py-2 text-center text-[14px] text-ink-soft">{a.label}</span>
              </li>
            ))}
          </ol>
        ) : (
          <Empty>Scores appear here after you add them to a student.</Empty>
        )}
      </Panel>
    </div>
  );
}
