import { useEffect, useId, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { Download, Eye, FileText, Trash2, UploadCloud } from 'lucide-react';
import { ACCEPT, addFile, checkFile, readableSize, removeFile, saveToDevice, useStoredFiles, type StoredFile } from './fileStore';
import type { PdfGroup, PdfItem } from './library';
import type { Message } from './portalData';
import { formatTime } from './store';

export const card = 'rounded-2xl bg-white p-5 sm:p-6';
const iconBtn = 'grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors';

export function PageTitle({ title, children }: { title: string; children?: string }) {
  return (
    <div>
      <h1 className="font-display text-[clamp(2rem,4vw,2.9rem)] leading-none">{title}</h1>
      {children && <p className="mt-3 max-w-[62ch] text-[16px] text-ink-soft">{children}</p>}
    </div>
  );
}

export function PdfRow({ item, tone = 'white' }: { item: PdfItem; tone?: 'white' | 'tint' }) {
  const href = `/pdfs/${item.file}`;
  return (
    <div className={`flex items-center gap-3 rounded-2xl p-3 sm:p-4 ${tone === 'tint' ? 'bg-paper-2' : 'bg-white'}`}>
      <span className="grid h-12 w-10 shrink-0 place-items-center rounded-md bg-cobalt text-[13px] font-bold text-white" aria-hidden="true">PDF</span>
      <div className="min-w-0 flex-1">
        <p className="text-[16px] font-semibold leading-snug">{item.title}</p>
        <p className="mt-0.5 text-[14px] leading-snug text-ink-soft">{item.detail}</p>
      </div>
      <a href={href} target="_blank" rel="noopener" aria-label={`Open ${item.title}`} className={`${iconBtn} max-sm:hidden hover:bg-line`}>
        <Eye className="h-5 w-5" />
      </a>
      <a href={href} download aria-label={`Download ${item.title}`} className={`${iconBtn} bg-ink text-white hover:bg-cobalt`}>
        <Download className="h-5 w-5" />
      </a>
    </div>
  );
}

export function StoredRow({ file, canRemove, tone = 'tint' }: { file: StoredFile; canRemove: boolean; tone?: 'white' | 'tint' }) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl p-3 sm:p-4 ${tone === 'tint' ? 'bg-paper-2' : 'bg-white'}`}>
      <FileText className="h-6 w-6 shrink-0 text-cobalt" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[16px] font-semibold">{file.title}</p>
        <p className="truncate text-[14px] text-ink-soft">{file.note ? `${file.note}. ` : ''}{readableSize(file.size)}</p>
      </div>
      <button type="button" aria-label={`Download ${file.title}`} onClick={() => saveToDevice(file)} className={`${iconBtn} bg-ink text-white hover:bg-cobalt`}>
        <Download className="h-5 w-5" />
      </button>
      {canRemove && (
        <button type="button" aria-label={`Remove ${file.title}`} onClick={() => removeFile(file.id)} className={`${iconBtn} text-pen-red hover:bg-line`}>
          <Trash2 className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

/** Tap or drop. Files are checked, then stored under `group`. */
export function Uploader({ group, label, title, note, onDone }: { group: string; label: string; title?: string; note?: string; onDone?: () => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const take = async (list: FileList | null) => {
    // Copy first: clearing the input below also empties the live FileList.
    const chosen = Array.from(list ?? []);
    if (!chosen.length) return;
    setBusy(true);
    const problems: string[] = [];
    for (const file of chosen) {
      const problem = checkFile(file);
      if (problem) {
        problems.push(problem);
        continue;
      }
      try {
        await addFile(file, { group, title, note });
      } catch {
        problems.push(`${file.name} could not be saved. This browser may be out of space or in private mode.`);
      }
    }
    setError(problems.join(' '));
    setBusy(false);
    if (input.current) input.current.value = '';
    if (problems.length < chosen.length) onDone?.();
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void take(e.dataTransfer.files);
  };

  return (
    <div>
      <input ref={input} id={id} type="file" multiple accept={ACCEPT} className="peer sr-only" onChange={(e) => take(e.target.files)} />
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-cobalt sm:p-5 ${over ? 'border-cobalt bg-highlighter' : 'border-[#AEB7DF] hover:border-cobalt hover:bg-paper-2'}`}
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cobalt text-white">
          <UploadCloud className="h-6 w-6" />
        </span>
        <span>
          <span className="block text-[16px] font-semibold">{busy ? 'Saving…' : label}</span>
          <span className="block text-[14px] text-ink-soft">PDF, photo or Word file, up to 20 MB</span>
        </span>
      </label>
      {error && <p role="alert" className="mt-2 text-[15px] text-pen-red">{error}</p>}
    </div>
  );
}

export function PdfGroups({ prefix, groups }: { prefix: string; groups: PdfGroup[] }) {
  const files = useStoredFiles();
  return (
    <div className="grid grid-cols-1 gap-12">
      {groups.map((group) => (
        <section key={group.id} id={group.id} className="scroll-mt-24">
          <h2 className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-tight">{group.title}</h2>
          <p className="mt-2 max-w-[68ch] text-[16px] leading-relaxed text-ink-soft">{group.intro}</p>
          <div className="mt-5 grid grid-cols-1 gap-3 xl:grid-cols-2">
            {group.items.map((item) => <PdfRow key={item.file} item={item} />)}
            {files.filter((f) => f.group === `${prefix}:${group.id}`).map((f) => <StoredRow key={f.id} file={f} canRemove={false} tone="white" />)}
          </div>
        </section>
      ))}
    </div>
  );
}

interface ConversationProps {
  messages: Message[];
  me: 'student' | 'teacher';
  otherName: string;
  placeholder: string;
  onSend: (text: string) => void;
}

export function Conversation({ messages, me, otherName, placeholder, onSend }: ConversationProps) {
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages.length]);
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft('');
  };
  return (
    <div className={card}>
      <div ref={list} aria-live="polite" className="grid max-h-[52vh] min-h-[220px] content-end gap-3 overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-3 text-[16px] sm:max-w-[70%] ${m.from === me ? 'justify-self-end bg-cobalt text-white' : 'justify-self-start bg-paper-2'}`}>
            <p className="whitespace-pre-line break-words">{m.text}</p>
            <p className={`mt-1 text-[13px] ${m.from === me ? 'text-white/85' : 'text-ink-soft'}`}>{m.from === me ? 'You' : otherName}, {formatTime(m.at)}</p>
          </div>
        ))}
        {!messages.length && <p className="self-center text-center text-[16px] text-ink-soft">No messages yet.</p>}
      </div>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <input aria-label={`Message to ${otherName}`} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} className="h-12 min-w-0 flex-1 rounded-full border border-[#AEB7DF] px-5 text-[16px] outline-none focus:border-cobalt" />
        <button type="submit" disabled={!draft.trim()} className="h-12 rounded-full bg-cobalt px-6 text-[15px] font-semibold text-white hover:bg-ink disabled:opacity-50">Send</button>
      </form>
    </div>
  );
}
