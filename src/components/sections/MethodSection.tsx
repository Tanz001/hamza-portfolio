import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap, preparePenPaths, prefersReducedMotion } from '../../lib/gsap';
import { PenTick } from '../ui/RedPenMarks';
import { KaTeXMath } from '../ui/KaTeXMath';

export function MethodSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [coeffA, setCoeffA] = useState<number>(1.0);

  // Build SVG path for parabola y = a*x^2 - 0.5
  const parabolaPath = useMemo(() => {
    const pts: string[] = [];
    const width = 320;
    const height = 160;
    const cx = width / 2;
    const cy = height * 0.72;
    const scaleX = 28;
    const scaleY = 18;

    for (let i = -50; i <= 50; i++) {
      const x = i / 10;
      const y = coeffA * x * x * 0.5 - 1.2;
      const px = cx + x * scaleX;
      const py = cy - y * scaleY;
      pts.push(`${i === -50 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [coeffA]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();
      const highlight = sectionRef.current?.querySelector('.highlight-swipe');

      if (reduced) {
        highlight?.classList.add('is-active');
        preparePenPaths(sectionRef.current);
        return;
      }

      gsap.from('.bento-tile', {
        y: 30,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        stagger: 0.06,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      const paths = preparePenPaths(sectionRef.current);
      if (paths.length > 0) {
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 0.75,
          ease: 'power2.inOut',
          stagger: 0.16,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 74%',
            once: true,
          },
        });
      }

      if (highlight) {
        gsap.to(highlight, {
          scrollTrigger: {
            trigger: highlight,
            start: 'top 88%',
            once: true,
            onEnter: () => highlight.classList.add('is-active'),
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const reportBars = [
    { label: 'W1', value: 58 },
    { label: 'W2', value: 66 },
    { label: 'W3', value: 74 },
    { label: 'W4', value: 82 },
    { label: 'W5', value: 90 },
  ];

  return (
    <section
      id="method"
      ref={sectionRef}
      className="section-pad bg-paper-2 border-y border-line"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="max-w-[780px] mb-12 md:mb-16">
          <p className="mono-label text-muted mb-4">The Method</p>
          <h2 className="h2-editorial text-ink">
            A teaching method built around{' '}
            <em className="italic highlight-swipe">how marks are earned.</em>
          </h2>
        </div>

        {/* Asymmetric Bento Grid (4 cols x 3 rows on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-fr">
          {/* Tile 1: Concept-First Teaching (large 2x2 tile with interactive slider) */}
          <article className="bento-tile editorial-card editorial-card-hover p-6 sm:p-7 md:col-span-2 lg:row-span-2 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="mono-label text-[11px] text-cobalt">01 · Visual Intuition</span>
                <KaTeXMath
                  latex={`y = ${coeffA.toFixed(1)}x^2 - 1.2`}
                  className="text-[14px] text-ink tabular-nums"
                />
              </div>
              <h3 className="font-display text-[32px] leading-[1.05] text-ink">
                Concept-First Teaching
              </h3>
              <p className="text-[15px] text-ink-soft mt-2 max-w-[46ch]">
                Drag the coefficient slider to see how equations reshape curves before memorizing a single rule.
              </p>
            </div>

            {/* Interactive SVG graph stage */}
            <div className="rounded-[16px] bg-paper border border-line p-4 sm:p-5">
              <svg
                viewBox="0 0 320 160"
                className="w-full h-44 sm:h-52 overflow-hidden"
                aria-label="Interactive quadratic graph"
              >
                {/* Faint grid */}
                {[40, 80, 120, 160, 200, 240, 280].map((gx) => (
                  <line key={gx} x1={gx} y1="0" x2={gx} y2="160" stroke="#E3DDD1" strokeWidth="1" />
                ))}
                {[32, 64, 96, 128].map((gy) => (
                  <line key={gy} x1="0" y1={gy} x2="320" y2={gy} stroke="#E3DDD1" strokeWidth="1" />
                ))}
                {/* Axes */}
                <line x1="0" y1="115" x2="320" y2="115" stroke="#3A4150" strokeWidth="1.2" />
                <line x1="160" y1="0" x2="160" y2="160" stroke="#3A4150" strokeWidth="1.2" />
                {/* Live curve */}
                <path
                  d={parabolaPath}
                  fill="none"
                  stroke="#2B4BFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Vertex marker */}
                <circle cx="160" cy="136.6" r="4.5" fill="#E5484D" />
              </svg>

              <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <label
                  htmlFor="coeff-slider"
                  className="mono-label text-[11px] text-ink-soft whitespace-nowrap"
                >
                  Coefficient a: <span className="text-cobalt tabular-nums">{coeffA.toFixed(1)}</span>
                </label>
                <input
                  id="coeff-slider"
                  type="range"
                  min="-1.4"
                  max="2.2"
                  step="0.1"
                  value={coeffA}
                  onChange={(e) => setCoeffA(parseFloat(e.target.value))}
                  className="w-full sm:w-56 accent-cobalt cursor-pointer"
                />
              </div>
            </div>
          </article>

          {/* Tile 2: M1/A1 Examiner Rubrics */}
          <article className="bento-tile editorial-card editorial-card-hover p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="mono-label text-[11px] text-muted">02 · Rubrics</span>
              <h3 className="font-display text-[26px] leading-[1.08] text-ink mt-1">
                M1/A1 Examiner Rubrics
              </h3>
            </div>

            <div className="rounded-[12px] bg-paper border border-line divide-y divide-line text-[13px]">
              {[
                { step: 'Factorise', code: 'M1' },
                { step: 'Equate roots', code: 'M1' },
                { step: 'Final answer', code: 'A1' },
              ].map((row) => (
                <div key={row.step} className="flex items-center justify-between px-3 py-2">
                  <span className="text-ink-soft">{row.step}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-pen-red font-semibold">
                    <PenTick className="w-3.5 h-3.5" />
                    {row.code}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[14px] text-ink-soft">
              Stop losing marks to method, not knowledge.
            </p>
          </article>

          {/* Tile 3: Digital Whiteboard */}
          <article className="bento-tile editorial-card editorial-card-hover p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="mono-label text-[11px] text-muted">03 · Live Board</span>
              <h3 className="font-display text-[26px] leading-[1.08] text-ink mt-1">
                Digital Whiteboard
              </h3>
            </div>

            <div className="rounded-[12px] bg-paper border border-line p-4 flex items-center justify-center min-h-[104px]">
              <svg viewBox="0 0 210 64" className="w-full h-16" aria-hidden="true">
                <path
                  d="M12 44 C32 14, 54 14, 72 44 C82 22, 108 16, 126 38 C142 20, 168 20, 196 34"
                  className="pen-draw"
                  fill="none"
                  stroke="#2B4BFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M18 52 L192 50"
                  className="pen-draw"
                  fill="none"
                  stroke="#E5484D"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className="text-[14px] text-ink-soft">
              Every line annotated live and saved as a clean PDF.
            </p>
          </article>

          {/* Tile 4: Desmos / GeoGebra Visuals */}
          <article className="bento-tile editorial-card editorial-card-hover p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="mono-label text-[11px] text-muted">04 · Graphing</span>
              <h3 className="font-display text-[26px] leading-[1.08] text-ink mt-1">
                Desmos / GeoGebra Visuals
              </h3>
            </div>

            <div className="rounded-[12px] bg-paper border border-line p-3">
              <svg viewBox="0 0 180 86" className="w-full h-20" aria-hidden="true">
                <line x1="12" y1="68" x2="168" y2="68" stroke="#E3DDD1" strokeWidth="1.5" />
                <line x1="90" y1="8" x2="90" y2="78" stroke="#E3DDD1" strokeWidth="1.5" />
                <path
                  d="M24 14 Q90 102 156 14"
                  className="pen-draw"
                  fill="none"
                  stroke="#2B4BFF"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M28 56 L152 24"
                  className="pen-draw"
                  fill="none"
                  stroke="#E5484D"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className="text-[14px] text-ink-soft">
              Speed up SAT and A-Level curve checks visually.
            </p>
          </article>

          {/* Tile 5: Personal LMS */}
          <article className="bento-tile editorial-card editorial-card-hover p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="mono-label text-[11px] text-muted">05 · Portal</span>
              <h3 className="font-display text-[26px] leading-[1.08] text-ink mt-1">
                Personal LMS
              </h3>
            </div>

            <div className="rounded-[12px] bg-paper border border-line p-4 flex items-center gap-4">
              <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0" aria-hidden="true">
                <circle cx="32" cy="32" r="25" fill="none" stroke="#E3DDD1" strokeWidth="6" />
                <circle
                  cx="32"
                  cy="32"
                  r="25"
                  fill="none"
                  stroke="#2B4BFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="157"
                  strokeDashoffset="28"
                  transform="rotate(-90 32 32)"
                />
                <text
                  x="32"
                  y="36"
                  textAnchor="middle"
                  className="fill-ink font-mono text-[12px] font-semibold"
                >
                  82%
                </text>
              </svg>
              <div className="text-[13px] leading-snug text-ink-soft">
                <div className="font-semibold text-ink">Syllabus Pace</div>
                <div>Replays, PDFs &amp; quizzes in one hub.</div>
              </div>
            </div>

            <p className="text-[14px] text-ink-soft">
              Never dig through chat links before an exam again.
            </p>
          </article>

          {/* Tile 6: Parent Progress Reports (wide 2-col tile bottom-left/right) */}
          <article className="bento-tile editorial-card editorial-card-hover p-6 sm:p-7 md:col-span-2 lg:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="max-w-[30ch]">
              <span className="mono-label text-[11px] text-muted">06 · Transparency</span>
              <h3 className="font-display text-[28px] leading-[1.08] text-ink mt-1">
                Parent Progress Reports
              </h3>
              <p className="text-[15px] text-ink-soft mt-2">
                Weekly scorecards track accuracy, timing, and attendance so parents stay informed without chasing updates.
              </p>
            </div>

            <div className="w-full sm:w-[240px] rounded-[14px] bg-paper border border-line p-4 shrink-0">
              <div className="flex items-center justify-between mono-label text-[10px] text-muted mb-3">
                <span>Weekly Accuracy</span>
                <span className="text-mint tabular-nums">+32 pts</span>
              </div>
              <div className="flex items-end justify-between gap-2 h-20">
                {reportBars.map((bar) => (
                  <div key={bar.label} className="flex-1 flex flex-col items-center gap-1.5">
                    <div className="w-full bg-paper-2 rounded-t-md h-16 flex items-end overflow-hidden">
                      <div
                        className={`w-full rounded-t-md ${bar.label === 'W5' ? 'bg-cobalt' : 'bg-ink/25'}`}
                        style={{ height: `${bar.value}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-muted tabular-nums">
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* Tile 7 (balanced bottom-right 2-col card): Examiner Past-Paper Loop */}
          <article className="bento-tile editorial-card editorial-card-hover p-6 sm:p-7 md:col-span-2 lg:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white">
            <div className="max-w-[34ch]">
              <span className="mono-label text-[11px] text-muted">07 · Exam Loop</span>
              <h3 className="font-display text-[28px] leading-[1.08] text-ink mt-1">
                Timed Past-Paper Debriefs
              </h3>
              <p className="text-[15px] text-ink-soft mt-2">
                Every mistake gets categorized as Concept, Algebra Slip, or Method Mark Leak — eliminating panic on exam day.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2.5 w-full sm:w-auto shrink-0">
              {[
                { label: 'Concept', val: 'Fix' },
                { label: 'Algebra', val: 'Drill' },
                { label: 'Rubric', val: 'M1/A1' },
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="rounded-[12px] bg-paper border border-line px-3.5 py-3 text-center"
                >
                  <div className="mono-label text-[10px] text-muted">{cell.label}</div>
                  <div className="font-mono text-[13px] font-semibold text-ink mt-1">
                    {cell.val}
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
