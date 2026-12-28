import { useEffect, useState, type ReactNode } from 'react';
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';

export type NavItem<Id extends string> = { id: Id; label: string; icon: LucideIcon; count?: number };

interface ShellProps<Id extends string> {
  area: string;
  groups: NavItem<Id>[][];
  view: Id;
  onView: (id: Id) => void;
  person: string;
  detail: string;
  heading: string;
  action?: ReactNode;
  banner?: ReactNode;
  onHome: () => void;
  onLogout: () => void;
  children: ReactNode;
}

/** Sidebar, top bar and page area, used by the student portal and the admin dashboard. */
export function Shell<Id extends string>({ area, groups, view, onView, person, detail, heading, action, banner, onHome, onLogout, children }: ShellProps<Id>) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  return (
    <div className="min-h-screen bg-paper-2 text-ink lg:grid lg:grid-cols-[260px_1fr]">
      {open && <button type="button" aria-label="Close sidebar" className="fixed inset-0 z-30 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col bg-indigo-night text-white transition-[transform,visibility] duration-300 lg:visible lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${open ? 'translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <button type="button" onClick={onHome} className="text-left">
            <span className="font-display block text-[24px] leading-none">Hamza Qaiser</span>
            <span className="mt-1.5 block text-[14px] text-white/70">{area}</span>
          </button>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label={area} className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-3 pb-3">
          {groups.map((group, i) => (
            <div key={i} className={i ? 'mt-3 border-t border-white/15 pt-3' : ''}>
              {group.map(({ id, label, icon: Icon, count }) => (
                <button
                  key={id}
                  type="button"
                  aria-current={view === id ? 'page' : undefined}
                  onClick={() => {
                    onView(id);
                    setOpen(false);
                  }}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition-colors lg:min-h-10 ${view === id ? 'bg-cobalt text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="flex-1">{label}</span>
                  {!!count && <span className="min-w-6 rounded-full bg-highlighter px-1.5 text-center text-[13px] font-bold leading-6 text-ink"><span className="sr-only">, new: </span>{count}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-3 border-t border-white/15 p-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold">{person}</p>
            <p className="truncate text-[13px] text-white/70">{detail}</p>
          </div>
          <button type="button" aria-label="Log out" title="Log out" onClick={onLogout} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 hover:bg-white/10">
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        {banner}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label="Open sidebar" aria-expanded={open} onClick={() => setOpen(true)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate text-[16px] font-semibold">{heading}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">{action}</div>
        </header>
        <main className="mx-auto max-w-[1280px] p-4 pb-20 sm:p-6 lg:p-9">{children}</main>
      </div>
    </div>
  );
}
