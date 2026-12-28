import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { card } from '../parts';
import { useData } from '../store';

export const field = 'w-full rounded-xl border border-[#AEB7DF] bg-white px-4 text-[16px] outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/25';
export const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-cobalt px-5 text-[15px] font-semibold text-white transition-colors hover:bg-ink disabled:opacity-50 disabled:hover:bg-cobalt';
export const btnSoft = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-paper-2 px-5 text-[15px] font-semibold transition-colors hover:bg-line';
const small = 'grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-line disabled:opacity-30';

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  hint?: string;
  rows?: number;
  className?: string;
}

/** A labelled input. With `rows` it is a text area. */
export function Field({ label, value, onChange, type = 'text', placeholder, hint, rows, className = '' }: FieldProps) {
  const id = useId();
  const shared = { id, value, placeholder, 'aria-describedby': hint ? `${id}-hint` : undefined };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{label}</label>
      {rows ? (
        <textarea {...shared} rows={rows} onChange={(e) => onChange(e.target.value)} className={`${field} py-3 leading-relaxed`} />
      ) : (
        <input {...shared} type={type} onChange={(e) => onChange(e.target.value)} className={`${field} h-12`} />
      )}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[14px] text-ink-soft">{hint}</p>}
    </div>
  );
}

export function NumberField({ label, value, onChange, min = 0, max = 999, className = '' }: { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number; className?: string }) {
  const id = useId();
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = (raw: string) => {
    const n = Number(raw);
    if (raw.trim() && Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{label}</label>
      <input id={id} type="number" inputMode="decimal" min={min} max={max} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => { commit(text); if (!text.trim()) setText(String(value)); }} className={`${field} h-12`} />
    </div>
  );
}

/** A list typed one item per line. */
export function LinesField({ label, value, onChange, rows = 4 }: { label: string; value: string[]; onChange: (v: string[]) => void; rows?: number }) {
  const [text, setText] = useState(value.join('\n'));
  return (
    <Field
      label={label}
      hint="One per line"
      rows={rows}
      value={text}
      onChange={(next) => {
        setText(next);
        onChange(next.split('\n').map((l) => l.trim()).filter(Boolean));
      }}
    />
  );
}

export function SelectField({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} h-12`}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </div>
  );
}

/** First press asks, second press deletes. */
export function DeleteButton({ what, onDelete, wide }: { what: string; onDelete: () => void; wide?: boolean }) {
  const [asking, setAsking] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  if (asking) {
    return (
      <button type="button" onClick={onDelete} className="min-h-11 shrink-0 rounded-full bg-pen-red px-4 text-[14px] font-semibold text-white" aria-label={`Confirm: delete ${what}`}>
        Delete?
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Delete ${what}`}
      onClick={() => {
        setAsking(true);
        timer.current = window.setTimeout(() => setAsking(false), 4000);
      }}
      className={wide ? `${btnSoft} text-pen-red` : `${small} text-pen-red`}
    >
      <Trash2 className="h-[18px] w-[18px]" />
      {wide && 'Delete'}
    </button>
  );
}

export function Panel({ title, note, action, children, className = '' }: { title: string; note?: string; action?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <section className={`${card} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[24px] leading-tight">{title}</h2>
        {action}
      </div>
      {note && <p className="mt-1.5 max-w-[68ch] text-[15px] text-ink-soft">{note}</p>}
      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}

interface ListEditorProps<T> {
  items: T[];
  onChange: (items: T[]) => void;
  title: (item: T) => string;
  detail?: (item: T) => string;
  /** Makes a new item. Without it the list has a fixed length. */
  create?: () => T;
  addLabel?: string;
  min?: number;
  onDelete?: (item: T) => void;
  children: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
}

/** Add, edit, reorder and delete. Changes are saved as they are typed. */
export function ListEditor<T>({ items, onChange, title, detail, create, addLabel = 'Add', min = 0, onDelete, children }: ListEditorProps<T>) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    setOpen(null);
    onChange(next);
  };
  return (
    <div className="grid grid-cols-1 gap-2">
      {items.map((item, i) => {
        const name = title(item) || 'Untitled';
        const isOpen = open === i;
        return (
          <div key={i} className="rounded-2xl bg-paper-2">
            <div className="flex items-center gap-1 p-2 pl-4">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left">
                <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                <span className="min-w-0">
                  <span className="block truncate text-[16px] font-semibold">{name}</span>
                  {detail && <span className="block truncate text-[14px] text-ink-soft">{detail(item)}</span>}
                </span>
              </button>
              {create && (
                <>
                  <button type="button" aria-label={`Move ${name} up`} disabled={!i} onClick={() => move(i, i - 1)} className={`${small} max-sm:hidden`}><ArrowUp className="h-[18px] w-[18px]" /></button>
                  <button type="button" aria-label={`Move ${name} down`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} className={`${small} max-sm:hidden`}><ArrowDown className="h-[18px] w-[18px]" /></button>
                  {items.length > min && (
                    <DeleteButton
                      key={`${name}-${items.length}`}
                      what={name}
                      onDelete={() => {
                        setOpen(null);
                        onChange(items.filter((_, x) => x !== i));
                        onDelete?.(item);
                      }}
                    />
                  )}
                </>
              )}
            </div>
            {isOpen && <div className="grid grid-cols-1 gap-4 border-t border-line p-4 sm:p-5">{children(item, (patch) => onChange(items.map((x, n) => (n === i ? { ...x, ...patch } : x))))}</div>}
          </div>
        );
      })}
      {create && (
        <button
          type="button"
          onClick={() => {
            onChange([...items, create()]);
            setOpen(items.length);
          }}
          className="flex min-h-13 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#AEB7DF] text-[15px] font-semibold text-cobalt transition-colors hover:border-cobalt hover:bg-paper-2"
        >
          <Plus className="h-5 w-5" /> {addLabel}
        </button>
      )}
    </div>
  );
}

/** Nobody ticked means every student. */
export function AudienceField({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) {
  const { students } = useData();
  const chip = (on: boolean) => `min-h-11 rounded-full px-4 text-[15px] font-semibold transition-colors ${on ? 'bg-ink text-white' : 'border border-[#AEB7DF] bg-white hover:border-cobalt'}`;
  return (
    <fieldset>
      <legend className="mb-1.5 text-[15px] font-semibold">For</legend>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!value.length} onClick={() => onChange([])} className={chip(!value.length)}>Everyone</button>
        {students.map((s) => {
          const on = value.includes(s.id);
          return <button key={s.id} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== s.id) : [...value, s.id])} className={chip(on)}>{s.name}</button>;
        })}
      </div>
    </fieldset>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="rounded-2xl bg-paper-2 p-5 text-[16px] text-ink-soft">{children}</p>;

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div role="img" aria-label={`${label}: ${value}%`} className="h-2.5 overflow-hidden rounded-full bg-line">
      <div className="h-full rounded-full bg-cobalt" style={{ width: `${value}%` }} />
    </div>
  );
}
