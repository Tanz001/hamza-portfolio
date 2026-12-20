import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  MessageSquare,
  PlayCircle,
  Video,
  XCircle,
} from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

interface LmsPreviewSectionProps {
  onOpenLogin: () => void;
  onCreateAccount: () => void;
}

type PanelId = 'modules' | 'live' | 'quizzes' | 'reports';

const SIDEBAR_ITEMS: { id: string; label: string; panel?: PanelId; icon: typeof BookOpen }[] = [
  { id: 'modules', label: 'Modules', panel: 'modules', icon: BookOpen },
  { id: 'live', label: 'Live Classes', panel: 'live', icon: Video },
  { id: 'replays', label: 'Replays', icon: PlayCircle },
  { id: 'quizzes', label: 'Quizzes', panel: 'quizzes', icon: ClipboardCheck },
  { id: 'assignments', label: 'Assignments', icon: FileCheck2 },
  { id: 'attendance', label: 'Attendance', icon: CalendarClock },
  { id: 'reports', label: 'Reports', panel: 'reports', icon: BarChart3 },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

const PANEL_ORDER: PanelId[] = ['modules', 'live', 'quizzes', 'reports'];

const PERKS = [
  'Live classes with instant board links',
  'Recorded replays organized by topic',
  'Auto-graded quizzes with examiner hints',
  'Attendance tracking & streak logs',
  'Parent progress scorecards every week',
  'Direct teacher-parent messaging',
];

export function LmsPreviewSection({ onOpenLogin, onCreateAccount }: LmsPreviewSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activePanel, setActivePanel] = useState<PanelId>('modules');

  // Pin & scrub panel switcher on desktop (>= 1024px)
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      if (prefersReducedMotion()) return;

      const ctx = gsap.context(() => {
        gsap.to(
          {},
          {
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: '+=110%',
              pin: true,
              scrub: 0.5,
              onUpdate: (self) => {
                const idx = Math.min(
                  PANEL_ORDER.length - 1,
                  Math.floor(self.progress * PANEL_ORDER.length)
                );
                setActivePanel(PANEL_ORDER[idx]);
              },
            },
          }
        );
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="lms"
      ref={sectionRef}
      className="bg-indigo-night text-paper py-20 lg:py-0 lg:min-h-screen flex items-center"
    >
      <div className="mx-auto max-w-[1240px] w-full px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left 4 cols: Copy, perks, CTAs */}
          <div className="lg:col-span-4 space-y-6">
            <p className="mono-label text-highlighter">Student LMS Portal</p>
            <h2 className="h2-editorial text-paper">
              Your child&rsquo;s{' '}
              <em className="italic highlight-swipe-dark is-active">own learning portal.</em>
            </h2>

            <ul className="space-y-2.5 text-[15px] text-paper/85">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-mint shrink-0 mt-1" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onCreateAccount}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white text-indigo-night font-medium text-[14px] hover:bg-paper-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenLogin}
                className="text-[14px] font-medium text-highlighter hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Student Login
              </button>
            </div>
          </div>

          {/* Right 8 cols: Browser-frame HTML/CSS Mockup */}
          <div className="lg:col-span-8">
            <div className="rounded-[20px] overflow-hidden border border-white/15 bg-[#0D133A] shadow-[0_32px_70px_-24px_rgba(0,0,0,0.6)]">
              {/* Browser Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-[#0A0F2E] border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  </div>
                  <span className="mono-label text-[11px] text-paper/70">
                    lms.hamzaqaiser.example
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[12px] font-mono tabular-nums">
                  <span className="text-mint">Completion: 74%</span>
                  <span className="hidden sm:inline text-white/30">|</span>
                  <span className="text-highlighter">Next live class in 02:14:09</span>
                </div>
              </div>

              {/* Dashboard Body */}
              <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[390px]">
                {/* Sidebar */}
                <aside className="hidden sm:flex sm:col-span-4 lg:col-span-3 flex-col gap-1 p-3 border-r border-white/10 bg-white/[0.02]">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.panel === activePanel;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => item.panel && setActivePanel(item.panel)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-left transition-colors ${
                          isActive
                            ? 'bg-cobalt text-white'
                            : item.panel
                              ? 'text-paper/75 hover:bg-white/5 hover:text-paper cursor-pointer'
                              : 'text-paper/45 cursor-default'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </aside>

                {/* Main Panel */}
                <div className="sm:col-span-8 lg:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-4 lms-scroll">
                  {activePanel === 'modules' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl text-paper">
                          Cambridge 9709 · Pure Mathematics 1
                        </h3>
                        <span className="mono-label text-[10px] text-paper/60">Module view</span>
                      </div>
                      {[
                        { title: '01. Quadratics & Discriminant', done: '6/6 lessons', pct: 100 },
                        { title: '02. Coordinate Geometry & Circles', done: '4/5 lessons', pct: 80 },
                        { title: '03. Differentiation & Tangents', done: '2/6 lessons', pct: 34 },
                      ].map((mod) => (
                        <div
                          key={mod.title}
                          className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                        >
                          <div className="flex items-center justify-between gap-2 text-[14px]">
                            <span className="font-medium text-paper">{mod.title}</span>
                            <span className="font-mono text-[11px] text-paper/65 tabular-nums">
                              {mod.done}
                            </span>
                          </div>
                          <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-cobalt rounded-full transition-all duration-500"
                              style={{ width: `${mod.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activePanel === 'live' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl text-paper">
                          Upcoming Live Session
                        </h3>
                        <span className="mono-label text-[10px] text-highlighter">Zoom + Whiteboard</span>
                      </div>

                      <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-[18px] font-medium text-paper">
                              Stationary Points &amp; Second Derivative Test
                            </div>
                            <div className="text-[13px] text-paper/70 mt-1">
                              Thu, 18:00 GMT · 60 min · 1-to-1 with Hamza Qaiser
                            </div>
                          </div>
                          <span className="rounded-full bg-mint/20 text-mint font-mono text-[11px] px-3 py-1">
                            Confirmed
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-[13px] text-paper/80 pt-2 border-t border-white/10">
                          <div>Pre-read PDF: 4 questions attached</div>
                          <div>Desmos board link ready</div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 flex items-center justify-between text-[13px] text-paper/75">
                        <span>Last Replay: Chain Rule Workshop (52m)</span>
                        <span className="font-mono text-highlighter">Watch</span>
                      </div>
                    </div>
                  )}

                  {activePanel === 'quizzes' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl text-paper">
                          Auto-Graded Topic Quiz
                        </h3>
                        <span className="mono-label text-[10px] text-mint">Score: 8 / 10</span>
                      </div>

                      <div className="rounded-xl border border-mint/40 bg-mint/10 p-4 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-mint shrink-0 mt-0.5" />
                        <div className="text-[14px]">
                          <div className="font-medium text-paper">Q3 · Discriminant condition for two real roots</div>
                          <div className="text-paper/75 text-[13px] mt-0.5">
                            Correct: b² − 4ac &gt; 0 (M1 + A1 awarded)
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-pen-red/50 bg-pen-red/10 p-4 flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-pen-red shrink-0 mt-0.5" />
                        <div className="text-[14px]">
                          <div className="font-medium text-paper">Q7 · Inverse function domain restriction</div>
                          <div className="text-paper/75 text-[13px] mt-0.5">
                            Note: Remember f⁻¹ domain equals the range of f(x). Reviewed in next class.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activePanel === 'reports' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl text-paper">
                          Weekly Parent Scorecard
                        </h3>
                        <span className="mono-label text-[10px] text-paper/65">Sample preview</span>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: 'Attendance', val: '100%' },
                          { label: 'Avg Quiz', val: '84%' },
                          { label: 'Mock Pace', val: 'On Track' },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5"
                          >
                            <div className="mono-label text-[10px] text-paper/60">{stat.label}</div>
                            <div className="font-display text-2xl text-paper mt-1 tabular-nums">
                              {stat.val}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                        <div className="mono-label text-[10px] text-paper/60 mb-3">
                          6-Week Method Mark Retention
                        </div>
                        <div className="flex items-end gap-2.5 h-24">
                          {[52, 60, 68, 75, 81, 88].map((h, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                              <div className="w-full h-20 bg-white/10 rounded-t-md flex items-end overflow-hidden">
                                <div
                                  className={`w-full rounded-t-md ${i === 5 ? 'bg-highlighter' : 'bg-cobalt'}`}
                                  style={{ height: `${h}%` }}
                                />
                              </div>
                              <span className="font-mono text-[10px] text-paper/55 tabular-nums">
                                W{i + 1}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Footer hint inside mockup */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-paper/50">
                    <span className="hidden lg:inline">Scroll or click sidebar to inspect views</span>
                    <span className="lg:hidden">Tap tabs below to preview portal views</span>
                    <span>Demo data</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile/tablet tabs under mockup */}
            <div className="mt-4 flex lg:hidden flex-wrap gap-2">
              {PANEL_ORDER.map((panel) => (
                <button
                  key={panel}
                  type="button"
                  onClick={() => setActivePanel(panel)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium capitalize transition-colors ${
                    activePanel === panel
                      ? 'bg-highlighter text-ink'
                      : 'bg-white/10 text-paper/80 hover:bg-white/15'
                  }`}
                >
                  {panel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
