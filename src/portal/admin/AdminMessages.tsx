import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Conversation, PageTitle } from '../parts';
import { uid, unread, update, updateStudent, useData } from '../store';
import type { AdminGo } from './AdminApp';
import { btn, Empty, Field, Panel } from './ui';

export function AdminMessages({ selectedId, go }: { selectedId?: string; go: AdminGo }) {
  const { students } = useData();
  const [everyone, setEveryone] = useState('');
  const [sent, setSent] = useState(false);
  const order = [...students].sort((a, b) => (b.messages.at(-1)?.at ?? 0) - (a.messages.at(-1)?.at ?? 0));
  const current = students.find((s) => s.id === selectedId);
  const waiting = current ? unread(current, 'student') : 0;

  useEffect(() => {
    if (current && waiting) updateStudent(current.id, (s) => s.messages.forEach((m) => m.from === 'student' && (m.read = true)));
  }, [current, waiting]);

  const sendAll = () => {
    const text = everyone.trim();
    update((d) => d.students.filter((s) => s.active).forEach((s) => s.messages.push({ id: uid(), from: 'teacher', text, at: Date.now(), read: false })));
    setEveryone('');
    setSent(true);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Messages" />
      <div className="grid items-start gap-4 lg:grid-cols-[320px_1fr] lg:gap-5">
        <ul className={`grid grid-cols-1 gap-2 ${current ? 'max-lg:hidden' : ''}`}>
          {order.map((s) => {
            const count = unread(s, 'student');
            const on = s.id === current?.id;
            return (
              <li key={s.id}>
                <button type="button" aria-pressed={on} onClick={() => go('messages', s.id)} className={`flex w-full items-center gap-3 rounded-2xl p-4 text-left transition-colors ${on ? 'bg-ink text-white' : 'bg-white hover:bg-line'}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold">{s.name}</span>
                    <span className={`block truncate text-[15px] ${on ? 'text-white/80' : 'text-ink-soft'}`}>{s.messages.at(-1)?.text ?? 'No messages yet'}</span>
                  </span>
                  {!!count && <span className="min-w-6 rounded-full bg-highlighter px-1.5 text-center text-[13px] font-bold leading-6 text-ink"><span className="sr-only">New: </span>{count}</span>}
                </button>
              </li>
            );
          })}
          {!students.length && <Empty>No students yet.</Empty>}
        </ul>
        {current ? (
          <div className="grid grid-cols-1 gap-3">
            <button type="button" onClick={() => go('messages')} className="inline-flex min-h-11 items-center gap-2 justify-self-start text-[15px] font-semibold text-cobalt lg:hidden"><ArrowLeft className="h-4 w-4" /> All messages</button>
            <h2 className="font-display text-[24px]">{current.name}</h2>
            <Conversation
              key={current.id}
              messages={current.messages}
              me="teacher"
              otherName={current.name.split(' ')[0]}
              placeholder="Write a reply"
              onSend={(text) => updateStudent(current.id, (s) => s.messages.push({ id: uid(), from: 'teacher', text, at: Date.now(), read: false }))}
            />
          </div>
        ) : (
          <Panel title="Message every student" note="Choose a student to reply to one person, or write to all active students here.">
            <Field label="Message" rows={4} value={everyone} onChange={(v) => { setEveryone(v); setSent(false); }} />
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button type="button" disabled={!everyone.trim()} onClick={sendAll} className={btn}>Send to everyone</button>
              {sent && <p role="status" className="text-[15px] text-mint">Sent</p>}
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
