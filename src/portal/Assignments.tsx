import { useState } from 'react';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { content } from '../data/site';
import { fileBlob, useStoredFiles, type StoredFile } from './fileStore';
import { card, PageTitle, PdfRow, StoredRow, Uploader } from './parts';
import type { Homework, Student } from './portalData';
import { formatDate, homeworkFor, homeworkState, isLate, updateStudent, useData } from './store';

/** Opens the phone's share sheet with the files, or a WhatsApp chat where files cannot be shared. */
async function sendToTeacher(files: StoredFile[], text: string) {
  const list = await Promise.all(files.map(async (f) => {
    const blob = await fileBlob(f);
    return new File([blob], f.name, { type: blob.type });
  }));
  if (navigator.canShare?.({ files: list })) {
    try {
      await navigator.share({ files: list, text });
      return;
    } catch (error) {
      if ((error as DOMException).name === 'AbortError') return;
    }
  }
  window.open(`https://wa.me/${content.brand.whatsappNumber}?text=${encodeURIComponent(`${text}\nI will attach the file in this chat.`)}`, '_blank', 'noopener');
}

function HomeworkCard({ homework, student, files }: { homework: Homework; student: Student; files: StoredFile[] }) {
  const { id, title } = homework;
  const state = homeworkState(student, id);
  const [note, setNote] = useState(state.note);
  const group = `submission:${student.id}:${id}`;
  const mine = files.filter((f) => f.group === group);
  const worksheets = files.filter((f) => f.group === `homework:${id}`);
  const returned = files.filter((f) => f.group === `marked:${student.id}:${id}`);
  const open = state.status === 'due';
  const late = open && isLate(homework);

  const set = (status: 'due' | 'submitted') =>
    updateStudent(student.id, (s) => {
      s.homework[id] = { ...homeworkState(s, id), status, note: note.trim(), at: Date.now() };
    });

  return (
    <article className={`${card} grid grid-cols-1 gap-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[24px] leading-tight">{title}</h2>
          <p className={`mt-1 text-[15px] ${late ? 'font-semibold text-pen-red' : 'text-ink-soft'}`}>{homework.due ? `${late ? 'Was due' : 'Due'} ${formatDate(homework.due)}` : 'No due date'}</p>
        </div>
        {state.status === 'marked' ? (
          <span className="font-hand text-[40px] leading-none text-pen-red">{state.score ?? '–'} / {homework.outOf}</span>
        ) : (
          <span className={`rounded-full px-4 py-1.5 text-[14px] font-semibold ${open ? 'bg-highlighter' : 'bg-mint text-white'}`}>{open ? 'To do' : 'Submitted'}</span>
        )}
      </div>

      {homework.instructions && <p className="max-w-[68ch] whitespace-pre-line text-[16px]">{homework.instructions}</p>}
      {state.feedback && (
        <div className="rounded-2xl bg-highlighter p-5">
          <h3 className="text-[16px] font-semibold">Feedback from Hamza</h3>
          <p className="mt-1 whitespace-pre-line text-[16px]">{state.feedback}</p>
        </div>
      )}
      {returned.map((f) => <StoredRow key={f.id} file={{ ...f, note: 'Marked copy' }} canRemove={false} />)}

      {state.status !== 'marked' && (homework.worksheet || !!worksheets.length) && (
        <div className="grid grid-cols-1 gap-2">
          <h3 className="text-[16px] font-semibold">Worksheet</h3>
          {homework.worksheet && <PdfRow tone="tint" item={{ title: 'Worksheet', detail: 'Print it, or work on paper', file: homework.worksheet }} />}
          {worksheets.map((f) => <StoredRow key={f.id} file={f} canRemove={false} />)}
        </div>
      )}

      {(open || !!mine.length) && (
        <div>
          <h3 className="mb-2 text-[16px] font-semibold">Your solved work</h3>
          <div className="grid grid-cols-1 gap-2">
            {mine.map((f) => <StoredRow key={f.id} file={f} canRemove={open} />)}
            {open && <Uploader group={group} label={mine.length ? 'Add another page' : 'Choose your file or take a photo'} />}
          </div>
        </div>
      )}

      {open && (
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor={`note-${id}`} className="mb-2 block text-[16px] font-semibold">Note for Hamza (optional)</label>
            <textarea id={`note-${id}`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="w-full resize-none rounded-xl border border-[#AEB7DF] px-4 py-3 text-[16px] outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/25" placeholder="I got stuck on question 6." />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" disabled={!mine.length} onClick={() => set('submitted')} className="btn-primary">Submit homework <Send className="h-4 w-4" /></button>
            {!mine.length && <p className="text-[15px] text-ink-soft">Upload at least one file to submit.</p>}
          </div>
        </div>
      )}

      {state.status === 'submitted' && (
        <div className="rounded-2xl bg-paper-2 p-5">
          <p className="flex gap-3 text-[16px]"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint" />Handed in. You can also send the file to Hamza on WhatsApp.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => sendToTeacher(mine, `Homework from ${student.name}: ${title}${state.note ? `\n${state.note}` : ''}`)} className="btn-primary bg-mint hover:bg-ink"><MessageCircle className="h-5 w-5" /> Send to Hamza</button>
            <button type="button" onClick={() => set('due')} className="btn-secondary">Change my files</button>
          </div>
        </div>
      )}
    </article>
  );
}

export function StudentAssignments({ student }: { student: Student }) {
  const data = useData();
  const files = useStoredFiles();
  const order = { due: 0, submitted: 1, marked: 2 };
  const list = homeworkFor(data, student).sort((a, b) => order[homeworkState(student, a.id).status] - order[homeworkState(student, b.id).status]);
  return (
    <div className="grid grid-cols-1 gap-4">
      <PageTitle title="Homework">Download the worksheet, solve it, then upload a photo or PDF of your work.</PageTitle>
      {list.map((h) => <HomeworkCard key={h.id} homework={h} student={student} files={files} />)}
      {!list.length && <p className={card}>No homework yet.</p>}
    </div>
  );
}
