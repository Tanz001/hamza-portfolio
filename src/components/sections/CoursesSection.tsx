import { useRef, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import coursesData from '../../data/courses.json';
import { useReveal } from '../../hooks/useReveal';

interface CoursesSectionProps {
  onSelectPlan: (planName: string) => void;
}

const art = 'h-full w-full';

/** One drawing and one colour field per programme. */
const LOOK: Record<string, { field: string; button: string; drawing: ReactNode }> = {
  'gcse-grade-9': {
    field: 'bg-cobalt text-white',
    button: 'bg-white text-ink hover:bg-highlighter',
    drawing: (
      <svg viewBox="0 0 260 260" className={art} aria-hidden="true">
        <g className="draw-shift draw-turn">
          <path d="M52 34 214 18 232 236 70 250Z" fill="#182DB8" />
          <path d="M40 26 202 14 218 232 56 244Z" fill="#fff" />
          <path d="M62 62 122 58M64 84 150 78M76 210 190 202M75 192 162 186" stroke="#B9C3F7" strokeWidth="6" strokeLinecap="round" />
        </g>
        <g className="draw-shift draw-grow">
          <path d="M150 88C104 84 82 116 88 146C94 180 138 190 166 170C196 148 192 96 146 90" fill="none" stroke="#E02F3C" strokeWidth="6" strokeLinecap="round" />
          <text x="112" y="166" fontSize="86" fontWeight="700" fill="#E02F3C" fontFamily="Caveat, cursive">9</text>
        </g>
      </svg>
    ),
  },
  'alevel-9709': {
    field: 'bg-highlighter text-ink',
    button: 'bg-ink text-white hover:bg-cobalt',
    drawing: (
      <svg viewBox="0 0 260 260" className={art} aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const h = [58, 92, 122, 142, 148, 138, 112][i];
          return <rect key={i} className="draw-shift draw-up" style={{ transitionDelay: `${i * 40}ms` }} x={48 + i * 26} y={216 - h} width="22" height={h} fill="#2340F0" />;
        })}
        <path d="M24 186C70 96 118 50 158 54C194 58 218 96 244 148" fill="none" stroke="#0C1233" strokeWidth="6" strokeLinecap="round" />
        <path d="M20 216H246M32 20V236" stroke="#0C1233" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  'sat-750': {
    field: 'bg-ink text-white',
    button: 'bg-white text-ink hover:bg-highlighter',
    drawing: (
      <svg viewBox="0 0 260 260" className={art} aria-hidden="true">
        <path d="M20 200H244M60 20V244" stroke="#fff" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
        <g className="draw-shift draw-turn">
          <path d="M34 226 236 40" stroke="#E4FF45" strokeWidth="7" strokeLinecap="round" />
        </g>
        <path d="M34 62 236 176" stroke="#5D74FF" strokeWidth="7" strokeLinecap="round" />
        <circle className="draw-shift draw-grow" cx="136" cy="126" r="16" fill="#fff" stroke="#0C1233" strokeWidth="5" />
      </svg>
    ),
  },
  'foundation-bootcamp': {
    field: 'bg-paper-2 text-ink',
    button: 'bg-ink text-white hover:bg-cobalt',
    drawing: (
      <svg viewBox="0 0 260 260" className={art} aria-hidden="true">
        <path d="M130 130V34A96 96 0 0 1 130 226Z" fill="#2340F0" />
        <path d="M130 130V226A96 96 0 0 1 34 130Z" fill="#0C1233" />
        <path className="draw-shift draw-up" d="M120 120H24A96 96 0 0 1 120 24Z" fill="#E02F3C" />
        <g fill="#fff" fontSize="30" fontWeight="600" fontFamily="Familjen Grotesk, sans-serif" textAnchor="middle">
          <text x="176" y="141">½</text>
          <text x="92" y="182">¼</text>
          <text className="draw-shift draw-up" x="82" y="94">¼</text>
        </g>
      </svg>
    ),
  },
};

export function CoursesSection({ onSelectPlan }: CoursesSectionProps) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section id="courses" ref={ref} className="scroll-mt-[96px]! bg-white">
      <div className="wrap pb-10 lg:pb-14">
        <h2 data-split className="h2-editorial max-w-[13em]">Four programmes, each with one clear goal</h2>
      </div>

      <div className="grid md:grid-cols-2">
        {coursesData.flagship.map((course) => {
          const look = LOOK[course.id];
          return (
            <article key={course.id} className={`group grid grid-cols-1 overflow-hidden lg:min-h-[480px] xl:grid-cols-[1.25fr_1fr] ${look.field}`}>
              <div className="flex flex-col items-start justify-between gap-8 p-[clamp(24px,4vw,56px)]">
                <div>
                  <h3 className="font-display text-[clamp(1.9rem,3vw,2.9rem)] leading-[1.04]">{course.name.replace('A-Level', 'A\u2011Level')}</h3>
                  <p className="mt-4 max-w-[36ch] text-[17px] leading-relaxed">{course.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPlan(course.planParam)}
                  aria-label={`Book ${course.name}`}
                  className={`inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors ${look.button}`}
                >
                  Book this programme <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div data-rise className="mx-auto w-[min(72%,300px)] self-center pb-8 xl:order-none xl:w-full xl:max-w-[320px] xl:py-8 xl:pr-10">
                {look.drawing}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
