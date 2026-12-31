import { useState } from 'react';
import { ArrowLeft, Eye, MessageSquare, Search, UserPlus } from 'lucide-react';
import { removeFilesWhere } from '../fileStore';
import { card, PageTitle } from '../parts';
import type { AttendanceStatus, Student } from '../portalData';
import { PasswordField, PasswordForm, passwordProblem } from '../PasswordForm';
import { attendanceRate, completion, homeworkFor, homeworkState, setStudentPassword, uid, update, updateStudent, useData } from '../store';
import type { AdminGo } from './AdminApp';
import { concern } from './AdminOverview';
import { Bar, btn, btnSoft, DeleteButton, Empty, Field, field, ListEditor, NumberField, Panel, SelectField } from './ui';

const today = () => new Date().toISOString().slice(0, 10);

function AddStudent({ onAdded, onCancel }: { onAdded: (id: string) => void; onCancel: () => void }) {
  const { students } = useData();
  const [form, setForm] = useState({ name: '', email: '', phone: '', course: '', year: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = () => {
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) return setError('Enter the student’s name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email. The student signs in with it.');
    if (students.some((s) => s.email.trim().toLowerCase() === email)) return setError('Another student already uses this email.');
    const passwordError = passwordProblem(form.password);
    if (passwordError) return setError(passwordError);
    if (form.password !== form.confirm) return setError('The two passwords do not match.');
    const id = uid();
    const student: Student = {
      name: form.name.trim(), email, phone: form.phone, course: form.course, year: form.year,
      id, code: form.password, active: true,
      lessonsDone: [], attendance: [], scores: [], quiz: null, homework: {}, messages: [], pace: '', parentNote: '',
    };
    update((d) => d.students.push(student));
    onAdded(id);
  };

  return (
    <Panel title="Add a student" note="Set the password the student will use to sign in. You can reset it later on their page.">
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="grid grid-cols-1 gap-4 sm:grid-cols-2" noValidate>
        <Field label="Full name" value={form.name} onChange={set('name')} />
        <Field label="Email" type="email" value={form.email} onChange={set('email')} />
        <Field label="Course" value={form.course} onChange={set('course')} placeholder="GCSE Mathematics Higher" />
        <Field label="Year or level" value={form.year} onChange={set('year')} placeholder="Year 11" />
        <Field label="Parent’s phone" type="tel" value={form.phone} onChange={set('phone')} />
        <PasswordField label="Password" value={form.password} onChange={set('password')} hint="At least 6 characters. Give this to the student." />
        <PasswordField label="Confirm password" value={form.confirm} onChange={set('confirm')} />
        {error && <p role="alert" className="text-[15px] text-pen-red sm:col-span-2">{error}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" className={btn}>Add student</button>
          <button type="button" onClick={onCancel} className={btnSoft}>Cancel</button>
        </div>
      </form>
    </Panel>
  );
}

function StudentPage({ student, go, onPreview }: { student: Student; go: AdminGo; onPreview: (id: string) => void }) {
  const data = useData();
  const set = (patch: Partial<Student>) => updateStudent(student.id, (s) => void Object.assign(s, patch));
  const homework = homeworkFor(data, student);
  const clash = data.students.some((s) => s.id !== student.id && s.email.trim().toLowerCase() === student.email.trim().toLowerCase());

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <button type="button" onClick={() => go('students')} className="inline-flex min-h-11 items-center gap-2 justify-self-start text-[15px] font-semibold text-cobalt"><ArrowLeft className="h-4 w-4" /> All students</button>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle title={student.name || 'Unnamed student'}>{[student.course, student.year].filter(Boolean).join(', ') || 'No course set'}</PageTitle>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => go('messages', student.id)} className={btn}><MessageSquare className="h-[18px] w-[18px]" /> Message</button>
          <button type="button" onClick={() => onPreview(student.id)} className={`${btnSoft} bg-white`}><Eye className="h-[18px] w-[18px]" /> See their portal</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        <Panel title="Details and login">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" value={student.name} onChange={(name) => set({ name })} />
            <Field label="Email" type="email" value={student.email} onChange={(email) => set({ email })} hint={clash ? 'Another student uses this email. Only the first can sign in.' : undefined} />
            <Field label="Parent’s phone" type="tel" value={student.phone} onChange={(phone) => set({ phone })} />
            <Field label="Course" value={student.course} onChange={(course) => set({ course })} />
            <Field label="Year or level" value={student.year} onChange={(year) => set({ year })} />
          </div>
          <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-3 text-[16px]">
            <input type="checkbox" checked={student.active} onChange={(e) => set({ active: e.target.checked })} className="h-5 w-5 accent-cobalt" />
            Active: can sign in to the portal
          </label>
        </Panel>

        <Panel title="Password" note="The student signs in with this password. Reset it here if they forget it.">
          <p className="mb-4 text-[16px]">Current password: <span className="font-mono font-semibold">{student.code || 'Not set'}</span></p>
          <PasswordForm submitLabel="Reset password" onSave={async (_current, next) => { await setStudentPassword(student.id, next); }} />
        </Panel>

        <Panel title="Lessons completed" note={`${completion(data, student)}% of the course. Tick a lesson when it is finished.`}>
          <div className="grid grid-cols-1 gap-5">
            {data.modules.map((m) => (
              <fieldset key={m.id}>
                <legend className="text-[16px] font-semibold">{m.title}</legend>
                {m.lessons.map((l) => (
                  <label key={l.id} className="flex min-h-10 cursor-pointer items-center gap-3 text-[16px]">
                    <input
                      type="checkbox"
                      checked={student.lessonsDone.includes(l.id)}
                      onChange={(e) => set({ lessonsDone: e.target.checked ? [...student.lessonsDone, l.id] : student.lessonsDone.filter((x) => x !== l.id) })}
                      className="h-5 w-5 accent-cobalt"
                    />
                    {l.title}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        </Panel>

        <Panel title="Test scores">
          <ListEditor
            items={student.scores}
            onChange={(scores) => set({ scores })}
            title={(t) => t.label}
            detail={(t) => `${t.score} out of ${t.outOf}`}
            addLabel="Add a score"
            create={() => ({ id: uid(), label: `Week ${student.scores.length + 1}`, score: 0, outOf: 20 })}
          >
            {(t, edit) => (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Test" value={t.label} onChange={(label) => edit({ label })} />
                <NumberField label="Score" value={t.score} max={t.outOf} onChange={(score) => edit({ score })} />
                <NumberField label="Out of" value={t.outOf} min={1} onChange={(outOf) => edit({ outOf, score: Math.min(t.score, outOf) })} />
              </div>
            )}
          </ListEditor>
        </Panel>

        <Panel title="Attendance" note={attendanceRate(student) === null ? undefined : `${attendanceRate(student)}% attended`}>
          <ListEditor
            items={student.attendance}
            onChange={(attendance) => set({ attendance })}
            title={(a) => a.topic}
            detail={(a) => `${a.date}, ${a.status}`}
            addLabel="Add a class"
            create={() => ({ id: uid(), date: today(), topic: 'Live class', status: 'Present' as AttendanceStatus })}
          >
            {(a, edit) => (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Topic" value={a.topic} onChange={(topic) => edit({ topic })} />
                <Field label="Date" type="date" value={a.date} onChange={(date) => date && edit({ date })} />
                <SelectField label="Status" value={a.status} options={[['Present', 'Present'], ['Late', 'Late'], ['Absent', 'Absent']]} onChange={(status) => edit({ status: status as AttendanceStatus })} />
              </div>
            )}
          </ListEditor>
        </Panel>

        <Panel title="Report for parents" note="Shown on the student’s Reports page.">
          <div className="grid grid-cols-1 gap-4">
            <Field label="Pace" value={student.pace} onChange={(pace) => set({ pace })} placeholder="On track" />
            <Field label="Note" rows={5} value={student.parentNote} onChange={(parentNote) => set({ parentNote })} placeholder="What is secure, what needs work, and what comes next." />
          </div>
        </Panel>

        <Panel title="Homework and quiz">
          <ul className="grid grid-cols-1 gap-2">
            {homework.map((h) => {
              const state = homeworkState(student, h.id);
              return (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-paper-2 p-4 text-[16px]">
                  <span className="font-semibold">{h.title}</span>
                  <span className="text-ink-soft">{state.status === 'marked' ? `${state.score ?? '–'} out of ${h.outOf}` : state.status === 'submitted' ? 'Waiting for you to mark' : 'Not handed in'}</span>
                </li>
              );
            })}
            <li className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-paper-2 p-4 text-[16px]">
              <span><span className="font-semibold">Quiz: </span>{student.quiz ? `${student.quiz.score} out of ${student.quiz.total}` : 'not taken yet'}</span>
              {student.quiz && <button type="button" onClick={() => set({ quiz: null })} className="min-h-11 font-semibold text-cobalt">Let them retake it</button>}
            </li>
          </ul>
          <button type="button" onClick={() => go('homework', student.id)} className={`${btn} mt-4`}>Open homework</button>
        </Panel>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5">
        <p className="text-[15px] text-ink-soft">Deleting removes this student, their messages, marks and uploaded files. It cannot be undone.</p>
        <DeleteButton
          wide
          what={student.name}
          onDelete={() => {
            const { id } = student;
            update((d) => {
              d.students = d.students.filter((s) => s.id !== id);
              // An empty list means everyone, so work set only for this student goes too.
              for (const key of ['homework', 'schedule'] as const) {
                const kept = d[key].filter((x) => !(x.studentIds.length === 1 && x.studentIds[0] === id));
                kept.forEach((x) => (x.studentIds = x.studentIds.filter((s) => s !== id)));
                d[key] = kept as never;
              }
            });
            void removeFilesWhere((g) => g.startsWith(`submission:${id}:`) || g.startsWith(`marked:${id}:`));
            go('students');
          }}
        />
      </div>
    </div>
  );
}

export function AdminStudents({ selectedId, go, onPreview }: { selectedId?: string; go: AdminGo; onPreview: (id: string) => void }) {
  const data = useData();
  const [query, setQuery] = useState('');
  const selected = data.students.find((s) => s.id === selectedId);
  if (selected) return <StudentPage key={selected.id} student={selected} go={go} onPreview={onPreview} />;

  const q = query.trim().toLowerCase();
  const list = data.students.filter((s) => `${s.name} ${s.email} ${s.course} ${s.year}`.toLowerCase().includes(q));

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle title="Students">Open a student to change anything about them.</PageTitle>
        {selectedId !== 'new' && <button type="button" onClick={() => go('students', 'new')} className={btn}><UserPlus className="h-[18px] w-[18px]" /> Add student</button>}
      </div>
      {selectedId === 'new' && <AddStudent onAdded={(id) => go('students', id)} onCancel={() => go('students')} />}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" />
        <input type="search" aria-label="Search students" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email or course" className={`${field} h-12 pl-12`} />
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => {
          const why = concern(s);
          return (
            <li key={s.id}>
              <button type="button" onClick={() => go('students', s.id)} className={`${card} flex h-full w-full flex-col text-left outline-offset-2 transition-shadow hover:shadow-[0_0_0_2px_var(--color-cobalt)]`}>
                <span className="flex w-full items-start justify-between gap-2">
                  <span className="font-display text-[24px] leading-tight">{s.name}</span>
                  {!s.active && <span className="rounded-full bg-line px-3 py-1 text-[14px] font-semibold">Paused</span>}
                </span>
                <span className="mt-1 text-[15px] text-ink-soft">{[s.course, s.year].filter(Boolean).join(', ')}</span>
                {why && <span className="mt-1 text-[15px] font-semibold text-pen-red">{why}</span>}
                <span className="mt-auto block w-full pt-6">
                  <span className="mb-2 flex justify-between text-[15px]"><span>Course completed</span><span className="font-semibold">{completion(data, s)}%</span></span>
                  <Bar value={completion(data, s)} label="Course completed" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!list.length && <Empty>{q ? `No student matches “${query}”.` : 'No students yet.'}</Empty>}
    </div>
  );
}
