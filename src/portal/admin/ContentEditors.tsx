import { useState } from 'react';
import { removeFile, removeFilesWhere, renameFile, useStoredFiles, type StoredFile } from '../fileStore';
import { PageTitle, StoredRow, Uploader } from '../parts';
import type { AttendanceStatus, WeeklyClass } from '../portalData';
import { DAY_NAMES, localTime, nextStart } from '../schedule';
import { isFor, uid, update, useData } from '../store';
import type { PdfGroup, PdfItem } from '../library';
import { AudienceField, btn, Empty, Field, ListEditor, NumberField, Panel, SelectField } from './ui';

/** One uploaded file with an editable title. */
function UploadedFile({ file }: { file: StoredFile }) {
  const [title, setTitle] = useState(file.title);
  const [note, setNote] = useState(file.note);
  const [editing, setEditing] = useState(false);
  return (
    <div className="grid grid-cols-1 gap-2">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1"><StoredRow file={file} canRemove={false} /></div>
        <button type="button" aria-expanded={editing} aria-label={`Rename ${file.title}`} onClick={() => setEditing(!editing)} className="min-h-11 px-2 text-[15px] font-semibold text-cobalt">Rename</button>
        <button type="button" aria-label={`Remove ${file.title}`} onClick={() => removeFile(file.id)} className="min-h-11 px-2 text-[15px] font-semibold text-pen-red">Remove</button>
      </div>
      {editing && (
        <form onSubmit={(e) => { e.preventDefault(); void renameFile(file, title.trim() || file.name, note.trim()); setEditing(false); }} className="grid grid-cols-1 gap-3 rounded-2xl bg-paper-2 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Title" value={title} onChange={setTitle} />
          <Field label="Description" value={note} onChange={setNote} />
          <button type="submit" className={`${btn} h-12`}>Save</button>
        </form>
      )}
    </div>
  );
}

/** Built-in PDFs, uploaded files and an upload box for one place. */
function PdfEditor({ group, items, onItems }: { group: string; items: PdfItem[]; onItems: (items: PdfItem[]) => void }) {
  const files = useStoredFiles().filter((f) => f.group === group);
  return (
    <div className="grid grid-cols-1 gap-2">
      {items.length > 0 && (
        <ListEditor items={items} onChange={onItems} title={(p) => p.title} detail={(p) => p.detail} >
          {(p, set) => (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Title" value={p.title} onChange={(title) => set({ title })} />
                <Field label="Description" value={p.detail} onChange={(detail) => set({ detail })} />
              </div>
              <div className="flex flex-wrap gap-5">
                <a href={`/pdfs/${p.file}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-cobalt">Open PDF</a>
                <button type="button" onClick={() => onItems(items.filter((x) => x !== p))} className="min-h-11 text-[15px] font-semibold text-pen-red">Remove from the portal</button>
              </div>
            </>
          )}
        </ListEditor>
      )}
      {files.map((f) => <UploadedFile key={f.id} file={f} />)}
      <Uploader group={group} label="Upload a PDF" />
    </div>
  );
}

export function LibraryEditor({ kind }: { kind: 'tests' | 'notes' }) {
  const data = useData();
  const groups = data[kind];
  const set = (next: PdfGroup[]) => update((d) => void (d[kind] = next));
  const patch = (id: string, change: Partial<PdfGroup>) => set(groups.map((g) => (g.id === id ? { ...g, ...change } : g)));
  const files = useStoredFiles();

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title={kind === 'tests' ? 'Tests' : 'Notes'}>Change the headings and text, and add or remove PDFs. Students see the change straight away.</PageTitle>
      {groups.map((g) => (
        <Panel key={g.id} title={g.title || 'Untitled section'}>
          <PdfEditor group={`${kind}:${g.id}`} items={g.items} onItems={(items) => patch(g.id, { items })} />
        </Panel>
      ))}
      <Panel title="Sections" note="The headings students see on this page.">
        <ListEditor
          items={groups}
          onChange={set}
          title={(g) => g.title}
          detail={(g) => `${g.items.length + files.filter((f) => f.group === `${kind}:${g.id}`).length} PDFs`}
          addLabel="Add a section"
          create={() => ({ id: uid(), title: 'New section', intro: '', items: [] })}
          onDelete={(g) => void removeFilesWhere((x) => x === `${kind}:${g.id}`)}
        >
          {(g, edit) => (
            <>
              <Field label="Heading" value={g.title} onChange={(title) => edit({ title })} />
              <Field label="Text under the heading" rows={3} value={g.intro} onChange={(intro) => edit({ intro })} />
            </>
          )}
        </ListEditor>
      </Panel>
    </div>
  );
}

export function ModulesEditor() {
  const { modules } = useData();
  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Modules">Rename modules, change their lessons and add PDFs. Tick finished lessons on each student’s page.</PageTitle>
      <Panel title="Course modules">
        <ListEditor
          items={modules}
          onChange={(next) => update((d) => void (d.modules = next))}
          title={(m) => m.title}
          detail={(m) => `${m.lessons.length} lessons`}
          addLabel="Add a module"
          create={() => ({ id: uid(), title: 'New module', lessons: [], pdfs: [] })}
          onDelete={(m) => void removeFilesWhere((g) => g === `module:${m.id}`)}
        >
          {(m, set) => (
            <>
              <Field label="Module name" value={m.title} onChange={(title) => set({ title })} />
              <div className="rounded-2xl bg-white p-4">
                <h3 className="mb-3 text-[16px] font-semibold">Lessons</h3>
                <ListEditor items={m.lessons} onChange={(lessons) => set({ lessons })} title={(l) => l.title} addLabel="Add a lesson" create={() => ({ id: uid(), title: 'New lesson' })}>
                  {(l, edit) => <Field label="Lesson name" value={l.title} onChange={(title) => edit({ title })} />}
                </ListEditor>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <h3 className="mb-3 text-[16px] font-semibold">PDFs</h3>
                <PdfEditor group={`module:${m.id}`} items={m.pdfs} onItems={(pdfs) => set({ pdfs })} />
              </div>
            </>
          )}
        </ListEditor>
      </Panel>
    </div>
  );
}

function Register() {
  const { students, schedule } = useData();
  const active = students.filter((s) => s.active);
  const [classId, setClassId] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [saved, setSaved] = useState('');
  const chosen = schedule.find((c) => c.id === classId);
  const list = active.filter((s) => !chosen || isFor(chosen, s.id));
  const count = list.filter((s) => marks[s.id]).length;

  const save = () => {
    const name = topic.trim() || chosen?.title || 'Live class';
    update((d) =>
      d.students.forEach((s) => {
        const status = marks[s.id];
        if (status && list.some((x) => x.id === s.id)) s.attendance.push({ id: uid(), date, topic: name, status });
      })
    );
    setMarks({});
    setTopic('');
    setSaved(`Saved for ${count} ${count === 1 ? 'student' : 'students'}`);
  };

  return (
    <Panel title="Take attendance">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SelectField label="Class" value={classId} options={[['', 'Any class'], ...schedule.map((c): [string, string] => [c.id, `${DAY_NAMES[c.day]}: ${c.title}`])]} onChange={setClassId} />
        <Field label="Topic taught" value={topic} onChange={setTopic} placeholder={chosen?.title ?? 'Live class'} />
        <Field label="Date" type="date" value={date} onChange={setDate} />
      </div>
      <ul className="mt-4">
        {list.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3">
            <span className="text-[16px] font-semibold">{s.name}</span>
            <span role="group" aria-label={`Attendance for ${s.name}`} className="flex gap-1.5">
              {(['Present', 'Late', 'Absent'] as const).map((status) => (
                <button key={status} type="button" aria-pressed={marks[s.id] === status} onClick={() => { setSaved(''); setMarks((m) => ({ ...m, [s.id]: status })); }} className={`min-h-11 rounded-full px-4 text-[15px] font-semibold ${marks[s.id] === status ? { Present: 'bg-mint text-white', Late: 'bg-highlighter', Absent: 'bg-pen-red text-white' }[status] : 'bg-paper-2 hover:bg-line'}`}>{status}</button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {!list.length && <Empty>No active students.</Empty>}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" disabled={!count || !date} onClick={save} className={btn}>Save attendance</button>
        {saved && <p role="status" className="text-[15px] text-mint">{saved}</p>}
      </div>
    </Panel>
  );
}

export function ClassesEditor() {
  const { schedule } = useData();
  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Live classes">Classes repeat every week. Students see them in their own time zone.</PageTitle>
      <Panel title="Weekly schedule">
        <ListEditor
          items={schedule}
          onChange={(next) => update((d) => void (d.schedule = next))}
          title={(c) => c.title}
          detail={(c) => `${DAY_NAMES[c.day]}, ${c.time} GMT, ${c.minutes} minutes`}
          addLabel="Add a class"
          create={(): WeeklyClass => ({ id: uid(), day: 1, time: '18:00', minutes: 60, title: 'New class', short: 'Class', link: '', studentIds: [] })}
        >
          {(c, set) => (
            <>
              <Field label="Title" value={c.title} onChange={(title) => set({ title })} />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <SelectField label="Day" value={String(c.day)} options={[1, 2, 3, 4, 5, 6, 0].map((d) => [String(d), DAY_NAMES[d]])} onChange={(day) => set({ day: Number(day) })} />
                <Field label="Start time (GMT)" type="time" value={c.time} onChange={(time) => time && set({ time })} hint={`${localTime(nextStart(c))} your time`} />
                <NumberField label="Minutes" min={10} max={300} value={c.minutes} onChange={(minutes) => set({ minutes })} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Class link" type="url" value={c.link} onChange={(link) => set({ link })} placeholder="https://meet.google.com/…" hint="Students get a Join button when this is set" />
                <Field label="Short label" value={c.short} onChange={(short) => set({ short })} hint="Shown on the student’s week" />
              </div>
              <AudienceField value={c.studentIds} onChange={(studentIds) => set({ studentIds })} />
            </>
          )}
        </ListEditor>
      </Panel>
      <Register />
    </div>
  );
}

export function QuizEditor() {
  const { quiz, students } = useData();
  const taken = students.filter((s) => s.quiz);
  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Quiz">Marked automatically. Scores already earned do not change when you edit a question.</PageTitle>
      <Panel title="Questions">
        <ListEditor
          items={quiz}
          onChange={(next) => update((d) => void (d.quiz = next))}
          title={(q) => q.prompt}
          detail={(q) => `Answer: ${q.options[q.answer] ?? ''}`}
          addLabel="Add a question"
          create={() => ({ id: uid(), prompt: 'New question', options: ['', '', '', ''], answer: 0, hint: '' })}
        >
          {(q, set) => (
            <>
              <Field label="Question" rows={2} value={q.prompt} onChange={(prompt) => set({ prompt })} />
              <fieldset className="grid grid-cols-1 gap-2">
                <legend className="mb-1.5 text-[15px] font-semibold">Answers. Select the correct one.</legend>
                {q.options.map((o, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <input type="radio" name={`answer-${q.id}`} aria-label={`Answer ${i + 1} is correct`} checked={q.answer === i} onChange={() => set({ answer: i })} className="h-6 w-6 shrink-0 accent-cobalt" />
                    <input aria-label={`Answer ${i + 1}`} value={o} onChange={(e) => set({ options: q.options.map((x, n) => (n === i ? e.target.value : x)) })} className="h-12 w-full rounded-xl border border-[#AEB7DF] bg-white px-4 text-[16px] outline-none focus:border-cobalt" />
                  </div>
                ))}
              </fieldset>
              <Field label="Explanation" value={q.hint} onChange={(hint) => set({ hint })} hint="Shown after the quiz is submitted" />
            </>
          )}
        </ListEditor>
      </Panel>
      <Panel title="Results">
        {taken.length ? (
          <ul>
            {taken.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-2 text-[16px] first:border-t-0">
                <span className="font-semibold">{s.name}</span>
                <span className="flex items-center gap-5">
                  {s.quiz!.score} out of {s.quiz!.total}
                  <button type="button" aria-label={`Let ${s.name} retake the quiz`} onClick={() => update((d) => void (d.students.find((x) => x.id === s.id)!.quiz = null))} className="min-h-11 text-[15px] font-semibold text-cobalt">Allow retake</button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No one has taken this quiz yet.</Empty>
        )}
      </Panel>
    </div>
  );
}

export function RecordingsEditor() {
  const { recordings } = useData();
  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Recordings">Paste a Google Drive, Zoom or YouTube link and students get a Watch button.</PageTitle>
      <Panel title="Class recordings">
        <ListEditor
          items={recordings}
          onChange={(next) => update((d) => void (d.recordings = next))}
          title={(r) => r.title}
          detail={(r) => (r.link ? 'Link added' : 'No link yet')}
          addLabel="Add a recording"
          create={() => ({ id: uid(), title: 'New recording', topic: '', length: '', link: '' })}
        >
          {(r, set) => (
            <>
              <Field label="Title" value={r.title} onChange={(title) => set({ title })} />
              <Field label="Video link" type="url" value={r.link} onChange={(link) => set({ link })} placeholder="https://" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Topic" value={r.topic} onChange={(topic) => set({ topic })} />
                <Field label="Length" value={r.length} onChange={(length) => set({ length })} placeholder="45 min" />
              </div>
            </>
          )}
        </ListEditor>
      </Panel>
    </div>
  );
}
