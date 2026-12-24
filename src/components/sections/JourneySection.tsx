import { useEffect, useRef, useState } from 'react';
import content from '../../data/content.json';
import { useReveal } from '../../hooks/useReveal';
import { ScrollTrigger, prefersReducedMotion } from '../../lib/gsap';

/** Progress curve, both axes 0 to 1. */
const f = (t: number) => 0.1 + 0.78 * t ** 1.7;
const CURVE = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${(i * 12.5).toFixed(1)} ${(1000 * (1 - f(i / 80))).toFixed(1)}`).join('');

export function JourneySection() {
  const ref = useRef<HTMLElement>(null);
  const curveRef = useRef<SVGSVGElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useReveal(ref);

  useEffect(() => {
    const place = (p: number) => {
      if (!curveRef.current || !dotRef.current) return;
      curveRef.current.style.clipPath = `inset(-20px ${(1 - p) * 100}% -20px 0)`;
      dotRef.current.style.left = `${p * 100}%`;
      dotRef.current.style.top = `${(1 - f(p)) * 100}%`;
      setActive(Math.min(3, Math.floor(p * 4 + 0.02)));
    };
    if (prefersReducedMotion()) {
      place(1);
      return;
    }
    place(0);
    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => place(Math.min(1, self.progress * 1.08)),
    });
    return () => trigger.kill();
  }, []);

  return (
    <section id="journey" ref={ref} className="bg-cobalt text-white lg:tall:h-[300vh] motion-reduce:lg:tall:h-auto">
      <div className="squared-light py-20 lg:tall:sticky lg:tall:top-0 lg:tall:h-screen lg:tall:py-0">
        <div className="wrap flex h-full flex-col lg:tall:pb-12 lg:tall:pt-24">
          <h2 data-split className="h2-editorial max-w-[12em]">From first diagnostic to weekly progress</h2>

          <div className="relative hidden min-h-0 flex-1 lg:tall:block" aria-hidden="true">
            <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <path d={CURVE} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeDasharray="5 7" vectorEffect="non-scaling-stroke" />
            </svg>
            <svg ref={curveRef} viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <path d={CURVE} fill="none" stroke="#E4FF45" strokeWidth="6" vectorEffect="non-scaling-stroke" />
            </svg>
            {content.journey.map((step, i) => (
              <span
                key={step.title}
                className={`absolute bottom-0 border-l-2 transition-colors duration-500 ${i <= active ? 'border-white' : 'border-white/30'}`}
                style={{ left: `${i * 25}%`, height: `${f(i / 4) * 100}%` }}
              >
                <i className={`absolute -left-[9px] -top-2 h-4 w-4 rounded-full border-2 border-white transition-colors duration-500 ${i <= active ? 'bg-white' : 'bg-cobalt'}`} />
              </span>
            ))}
            <div ref={dotRef} className="absolute -ml-4 -mt-4 h-8 w-8 rounded-full border-[5px] border-ink bg-highlighter" />
          </div>

          <ol className="mt-10 grid gap-9 border-l-2 border-white pl-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-0 lg:border-0 lg:pl-0 lg:tall:mt-0">
            {content.journey.map((step, i) => (
              <li
                key={step.title}
                className={`transition-opacity duration-500 lg:border-l-2 lg:pl-5 lg:pr-6 lg:pt-2 ${i <= active ? 'lg:border-white' : 'lg:border-white/30 lg:tall:opacity-60'}`}
              >
                <h3 className="font-display text-[clamp(1.5rem,1.9vw,1.9rem)] leading-[1.08] lg:tall:min-h-[2.16em]">{step.title}</h3>
                <p className="mt-3 text-[16px] font-medium leading-snug">{step.subtitle}</p>
                <p className="mt-2 text-[16px] leading-relaxed text-white/85 lg:tall:hidden xl:tall:block">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
