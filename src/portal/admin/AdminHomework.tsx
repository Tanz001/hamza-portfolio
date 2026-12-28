import { useState } from 'react';
import { Plus } from 'lucide-react';
import { removeFilesWhere, useStoredFiles, type StoredFile } from '../fileStore';
import { PageTitle, PdfRow, StoredRow, Uploader } from '../parts';
import type { Homework, HomeworkState, Student } from '../portalData';
import { formatDate, formatTime, homeworkFor, homeworkState, uid, update, updateStudent, useData } from '../store';
import { AudienceField, btn, btnSoft, DeleteButton, Empty, Field, field, NumberField, Panel } from './ui';

function MarkCard({ student, homework, state, files }: { student: Student; homework: Homework; state: HomeworkState; files: StoredFile[] }) {
  const [score, setScore] = useState(state.score === null ? '' : String(state.score));
  const [feedback, setFeedback] = useState(state.feedback);
  const work = files.filter((f) => f.group === `submission:${student.id}:${homework.id}`);
  const marked = `marked:${student.id}:${homework.id}`;
  const n = Number(score);
  const valid = score.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= homework.outOf;
  const key = `${student.id}-${homework.id}`;

  const save = (status: 'marked' | 'due') =>
    updateStudent(student.id, (s) => {
      s.homework[homework.id] = { ...homeworkState(s, homework.id), status, feedback: feedback.trim(), score: status === 'marked' ? n : null, at: Date.now() };
    });

  return (
    <article className="rounded-2xl bg-paper-2 p-4 sm:p-5">
      <h3 className="text-[18px] font-semibold">{student.name}</h3>
      <p className="text-[15px] text-ink-soft">{homework.title}. {state.status === 'marked' ? 'Marked' : 'Handed in'} {formatTime(state.at)}</p>
      {state.note && <p className="mt-3 text-[16px]">“{state.note}”</p>}
      <div className="mt-4 grid grid-cols-1 gap-2">
        {work.map((f) => <StoredRow key={f.id} file={f} canRemove={false} tone="white" />)}
        {!work.length && <p className="text-[15px] text-ink-soft">No file in this browser.</p>}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[150px_1fr]">
        <div>
          <label htmlFor={`score-${key}`} className="mb-1.5 block text-[15px] font-semibold">Score out of {homework.outOf}</label>
          <input id={`score-${key}`} type="number" inputMode="decimal" min={0} max={homework.outOf} value={score} onChange={(e) => setScore(e.target.value)} className={`${field} h-12`} />
          {score.trim() !== '' && !valid && <p className="mt-1.5 text-[14px] text-pen-red">Use 0 to {homework.outOf}.</p>}
        </div>
        <Field label="Feedback" rows={3} value={feedback} onChange={setFeedback} placeholder="What went well, and the one thing to fix." />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2">
        {files.filter((f) => f.group === marked).map((f) => <StoredRow key={f.id} file={f} canRemove tone="white" />)}
        <div className="rounded-2xl bg-white"><Uploader group={marked} label="Attach the marked copy (optional)" /></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={!valid} onClick={() => save('marked')} className={btn}>{state.status === 'marked' ? 'Update mark' : 'Return to student'}</button>
        <button type="button" onClick={() => save('due')} className={`${btnSoft} bg-white`}>Ask to redo it</button>
      </div>
    </article>
  );
}

function HomeworkEditor({ homework, files, onClose }: { homework: Homework; files: StoredFile[]; onClose: () => void }) {
  const set = (patch: Partial<Homework>) => update((d) => void Object.assign(d.homework.find((h) => h.id === homework.id)!, patch));
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-line p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_190px_120px]">
        <Field label="Title" value={homework.title} onChange={(title) => set({ title })} />
        <Field label="Due" type="date" value={homework.due} onChange={(due) => set({ due })} />
        <NumberField label="Marks" min={1} value={homework.outOf} onChange={(outOf) => set({ outOf })} />
      </div>
      <Field label="Instructions" rows={3} value={homework.instructions} onChange={(instructions) => set({ instructions })} />
      <AudienceField value={homework.studentIds} onChange={(studentIds) => set({ studentIds })} />
      <div className="grid grid-cols-1 gap-2">
        {homework.worksheet && (
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1"><PdfRow item={{ title: 'Worksheet', detail: homework.worksheet, file: homework.worksheet }} /></div>
            <DeleteButton what="worksheet" onDelete={() => set({ worksheet: undefined })} />
          </div>
        )}
        {files.filter((f) => f.group === `homework:${homework.id}`).map((f) => <StoredRow key={f.id} file={f} canRemove tone="white" />)}
        <div className="rounded-2xl bg-white"><Uploader group={`homework:${homework.id}`} label="Upload a worksheet" /></div>
      </div>
      <div><button type="button" onClick={onClose} className={btn}>Done</button></div>
    </div>
  );
}

export function AdminHomework({ studentId }: { studentId?: string }) {
  const data = useData();
  const files = useStoredFiles();
  const [who, setWho] = useState(studentId ?? '');
  const [tab, setTab] = useState<'submitted' | 'marked'>('submitted');
  const [editing, setEditing] = useState('');

  const all = data.students
    .filter((s) => !who || s.id === who)
    .flatMap((student) => homeworkFor(data, student).map((homework) => ({ student, homework, state: homeworkState(student, homework.id) })));
  const shown = all.filter((x) => x.state.status === tab).sort((a, b) => (tab === 'submitted' ? a.state.at - b.state.at : b.state.at - a.state.at));

  const add = () => {
    const id = uid();
    update((d) => d.homework.unshift({ id, title: 'New homework', due: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10), instructions: '', outOf: 20, studentIds: [] }));
    setEditing(id);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Homework">Set work, download what students hand in, and return it with a mark.</PageTitle>

      <Panel title="Student work" action={
        <select aria-label="Student" value={who} onChange={(e) => setWho(e.target.value)} className={`${field} h-11 w-auto! max-w-full`}>
          <option value="">All students</option>
          {data.students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      }>
        <div role="group" aria-label="Show" className="mb-4 inline-flex rounded-full bg-paper-2 p-1">
          {([['submitted', 'To mark'], ['marked', 'Marked']] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`min-h-11 rounded-full px-5 text-[15px] font-semibold ${tab === id ? 'bg-ink text-white' : ''}`}>
              {label} ({all.filter((x) => x.state.status === id).length})
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3">
          {shown.map((x) => <MarkCard key={`${x.student.id}-${x.homework.id}-${x.state.status}`} {...x} files={files} />)}
          {!shown.length && <Empty>{tab === 'submitted' ? 'Nothing to mark.' : 'Nothing marked yet.'}</Empty>}
        </div>
      </Panel>

      <Panel title="Homework you have set" action={<button type="button" onClick={add} className={btn}><Plus className="h-[18px] w-[18px]" /> Set homework</button>}>
        <div className="grid grid-cols-1 gap-2">
          {data.homework.map((h) => {
            const students = data.students.filter((s) => s.active && (!h.studentIds.length || h.studentIds.includes(s.id)));
            const handed = students.filter((s) => homeworkState(s, h.id).status !== 'due').length;
            return (
              <div key={h.id} className="rounded-2xl bg-paper-2">
                <div className="flex items-center gap-2 p-3 pl-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-semibold">{h.title || 'Untitled'}</p>
                    <p className="text-[14px] text-ink-soft">{formatDate(h.due)}. {handed} of {students.length} handed in</p>
                  </div>
                  <button type="button" aria-label={`Edit ${h.title}`} aria-expanded={editing === h.id} onClick={() => setEditing(editing === h.id ? '' : h.id)} className={`${btnSoft} bg-white`}>{editing === h.id ? 'Close' : 'Edit'}</button>
                  <DeleteButton
                    what={h.title}
                    onDelete={() => {
                      update((d) => {
                        d.homework = d.homework.filter((x) => x.id !== h.id);
                        d.students.forEach((s) => delete s.homework[h.id]);
                      });
                      void removeFilesWhere((g) => g === `homework:${h.id}` || (/^(submission|marked):/.test(g) && g.endsWith(`:${h.id}`)));
                    }}
                  />
                </div>
                {editing === h.id && <HomeworkEditor homework={h} files={files} onClose={() => setEditing('')} />}
              </div>
            );
          })}
          {!data.homework.length && <Empty>No homework set.</Empty>}
        </div>
      </Panel>
    </div>
  );
}
