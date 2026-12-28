import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ClipboardList, FileCheck2, NotebookText } from 'lucide-react';
import { card, PdfRow } from './parts';
import type { PortalData, Student } from './portalData';
import { DAY_NAMES, localTime, nextClass, untilText } from './schedule';
import { attendanceRate, completion, formatDate, homeworkFor, homeworkState, isFor, isLate, moduleProgress, safeLink } from './store';

interface OverviewProps {
  data: PortalData;
  student: Student;
  go: (view: 'live' | 'modules' | 'tests' | 'notes' | 'assignments' | 'quizzes' | 'reports') => void;
}

const link = 'inline-flex items-center gap-2 py-2 text-[15px] font-semibold text-cobalt hover:underline underline-offset-4';

export function Overview({ data, student, go }: OverviewProps) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const schedule = data.schedule.filter((c) => isFor(c, student.id));
  const next = nextClass(schedule, now);
  const done = completion(data, student);
  const attended = attendanceRate(student);
  const nextLesson = data.modules.flatMap((m) => m.lessons).find((l) => !student.lessonsDone.includes(l.id));
  const homework = homeworkFor(data, student)
    .filter((h) => homeworkState(student, h.id).status === 'due')
    .sort((a, b) => (a.due || '9').localeCompare(b.due || '9'))[0];
  const scores = student.scores.slice(-6);
  const useful = [data.tests[1] ?? data.tests[0], data.notes[1], data.notes[0]].flatMap((g) => g?.items.slice(2, 3).map((item) => ({ ...item, detail: `${g.title}. ${item.detail}` })) ?? []);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() + i);
    return { date: d.getUTCDate(), day: d.getUTCDay(), classes: schedule.filter((c) => c.day === d.getUTCDay()) };
  });

  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
      {data.announcement && <p className="whitespace-pre-line rounded-2xl bg-highlighter p-5 text-[17px] font-semibold lg:col-span-12">{data.announcement}</p>}

      {/* Next class */}
      <section className="squared-light rounded-2xl bg-cobalt p-6 text-white sm:p-9 lg:col-span-8">
        <h1 className="font-display text-[clamp(2rem,4.4vw,3.3rem)] leading-none">Hello, {student.name.split(' ')[0]}</h1>
        {next ? (
          <>
            <p className="mt-8 text-[16px]">Next live class</p>
            <h2 className="font-display mt-1 max-w-[20em] text-[clamp(1.4rem,2.6vw,2rem)] leading-tight">{next.item.title}</h2>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <span className="rounded-full bg-highlighter px-5 py-2.5 text-[16px] font-semibold text-ink">{untilText(next.start, now)}</span>
              <span className="text-[16px]">{localTime(next.start)} your time, {next.item.minutes} minutes</span>
              {safeLink(next.item.link) && <a href={safeLink(next.item.link)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-5 py-2.5 text-[16px] font-semibold text-ink hover:bg-highlighter">Join class</a>}
            </div>
          </>
        ) : (
          <p className="mt-8 text-[18px]">No live class is planned yet. Hamza will add your slots here.</p>
        )}
        <button type="button" onClick={() => go('live')} className="mt-6 inline-flex items-center gap-2 py-2 text-[16px] font-semibold underline underline-offset-4">
          See the weekly schedule <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Progress ring */}
      <section className={`${card} flex items-center gap-6 lg:col-span-4 lg:flex-col lg:justify-center lg:text-center`}>
        <div className="relative h-32 w-32 shrink-0 lg:h-44 lg:w-44">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r="51" fill="none" stroke="#F1F3FE" strokeWidth="13" />
            <circle cx="60" cy="60" r="51" fill="none" stroke="#2340F0" strokeWidth="13" strokeLinecap="round" pathLength="100" strokeDasharray={`${done} 100`} className="ring-draw" />
          </svg>
          <span className="font-display absolute inset-0 grid place-items-center text-[34px] lg:text-[44px]">{done}%</span>
        </div>
        <div>
          <h2 className="text-[18px] font-semibold">Course completed</h2>
          <p className="mt-1 text-[15px] text-ink-soft">{attended === null ? 'No classes recorded yet' : `${attended}% attendance`}</p>
          <p className="text-[15px] text-ink-soft">{student.quiz ? `Last quiz ${student.quiz.score} out of ${student.quiz.total}` : 'Quiz not taken yet'}</p>
        </div>
      </section>

      {/* This week */}
      <section className={`${card} lg:col-span-12`}>
        <h2 className="font-display text-[24px]">Your next seven days</h2>
        <ol className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-3">
          {week.map((d, i) => (
            <li key={d.day}>
              <button
                type="button"
                onClick={() => go('live')}
                aria-label={`${DAY_NAMES[d.day]}, ${d.classes.length ? d.classes.map((c) => `${c.short} at ${c.time} GMT`).join(', ') : 'no class'}`}
                className={`flex h-full min-h-[84px] w-full flex-col rounded-xl p-1.5 text-center sm:min-h-[118px] sm:p-3.5 sm:text-left ${d.classes.length ? 'bg-highlighter' : 'bg-paper-2'}`}
              >
                <span className="text-[13px] sm:text-[14px]">{i === 0 ? 'Today' : DAY_NAMES[d.day].slice(0, 3)}</span>
                <span className="font-display text-[22px] leading-tight sm:text-[28px]">{d.date}</span>
                {d.classes.map((c) => (
                  <span key={c.id} className="mt-auto text-[13px] font-semibold leading-tight">
                    {c.time}<span className="hidden font-normal lg:block">{c.short}</span>
                  </span>
                ))}
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Homework and next lesson */}
      <section className={`${card} flex flex-col items-start lg:col-span-4`}>
        <FileCheck2 className="h-7 w-7 text-cobalt" />
        <h2 className="font-display mt-4 text-[24px]">{homework ? 'Homework to do' : 'No homework to do'}</h2>
        <p className="mt-2 text-[16px]">{homework ? homework.title : 'Everything is handed in.'}</p>
        {homework && <p className={`mt-1 text-[15px] ${isLate(homework) ? 'font-semibold text-pen-red' : 'text-ink-soft'}`}>{homework.due ? `${isLate(homework) ? 'Was due' : 'Due'} ${formatDate(homework.due)}` : 'No due date'}</p>}
        <button type="button" onClick={() => go('assignments')} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-cobalt px-6 text-[15px] font-semibold text-white hover:bg-ink lg:mt-auto">
          {homework ? 'Upload homework' : 'See feedback'} <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      <section className={`${card} lg:col-span-4`}>
        <h2 className="font-display text-[24px]">Modules</h2>
        <ul className="mt-4 grid gap-4">
          {data.modules.map((mod) => (
            <li key={mod.id}>
              <p className="flex justify-between gap-3 text-[15px]"><span className="font-semibold">{mod.title}</span><span className="tabular-nums">{moduleProgress(mod, student)}%</span></p>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-paper-2">
                <div className="h-full rounded-full bg-cobalt" style={{ width: `${moduleProgress(mod, student)}%` }} />
              </div>
            </li>
          ))}
        </ul>
        {nextLesson && <p className="mt-4 text-[15px] text-ink-soft">Up next: {nextLesson.title}</p>}
        <button type="button" onClick={() => go('modules')} className={link}>Open modules <ArrowRight className="h-4 w-4" /></button>
      </section>

      <section className={`${card} flex flex-col lg:col-span-4`}>
        <h2 className="font-display text-[24px]">Weekly test scores</h2>
        <ol className="mt-4 flex min-h-[150px] flex-1 items-end gap-3" aria-label="Weekly test scores">
          {scores.map((t, i) => (
            <li key={t.id} className="flex h-full flex-1 flex-col items-center justify-end">
              <span className="text-[15px] font-semibold tabular-nums">{t.score}<span className="sr-only"> out of {t.outOf}</span></span>
              <span className={`mt-1 w-full max-w-14 rounded-t-lg ${i === scores.length - 1 ? 'bg-cobalt' : 'bg-[#B9C3F7]'}`} style={{ height: `${(t.score / t.outOf) * 110}px` }} />
              <span className="mt-2 text-[13px] text-ink-soft">{t.label}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[14px] text-ink-soft">{scores.length ? `Marks out of ${scores[scores.length - 1].outOf}` : 'Your first score will appear here.'}</p>
        <button type="button" onClick={() => go('reports')} className={link}>See the full report <ArrowRight className="h-4 w-4" /></button>
      </section>

      {/* Downloads */}
      <section className="lg:col-span-12">
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-[24px]">Useful this week</h2>
          <div className="flex flex-wrap gap-x-6">
            <button type="button" onClick={() => go('tests')} className={link}><ClipboardList className="h-4 w-4" /> All tests</button>
            <button type="button" onClick={() => go('notes')} className={link}><NotebookText className="h-4 w-4" /> All notes</button>
            <button type="button" onClick={() => go('quizzes')} className={link}><BookOpen className="h-4 w-4" /> Take the quiz</button>
          </div>
        </div>
        <div className="mt-3 grid gap-3 xl:grid-cols-3">
          {useful.map((item) => <PdfRow key={item.file} item={item} />)}
        </div>
      </section>
    </div>
  );
}
