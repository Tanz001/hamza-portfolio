import { useEffect, useRef, useState } from 'react';
import content from '../../data/content.json';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();

      if (lineFillRef.current && !reduced) {
        gsap.fromTo(
          lineFillRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: {
              trigger: '.journey-steps-wrap',
              start: 'top 65%',
              end: 'bottom 70%',
              scrub: 0.4,
            },
          }
        );
      } else if (lineFillRef.current) {
        lineFillRef.current.style.transform = 'scaleY(1)';
      }

      const cards = gsap.utils.toArray<HTMLElement>('.journey-step-card');
      cards.forEach((card, idx) => {
        gsap.to(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 55%',
            end: 'bottom 45%',
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="section-pad bg-paper"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Sticky left column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <p className="mono-label text-muted">How It Works</p>
            <h2 className="h2-editorial text-ink">
              From first call to{' '}
              <em className="italic highlight-swipe is-active">top grade</em>{' '}
              in 4 steps.
            </h2>
            <p className="text-[16px] text-ink-soft max-w-[40ch]">
              A calm, predictable cadence that removes guesswork for both students and parents from day one.
            </p>

            {/* Large active serif numeral (desktop) */}
            <div className="hidden lg:flex items-baseline gap-4 pt-4">
              <span className="font-display text-[120px] leading-none text-cobalt tabular-nums transition-all duration-300">
                {content.journey[activeIndex]?.number}
              </span>
              <span className="mono-label text-muted">
                / 0{content.journey.length}
              </span>
            </div>
          </div>

          {/* Right column: 4 step cards with scrubbed cobalt line */}
          <div className="lg:col-span-7 relative journey-steps-wrap pl-8 sm:pl-12 space-y-6">
            {/* Vertical track & cobalt scrubbed fill */}
            <div
              aria-hidden="true"
              className="absolute left-2 sm:left-3 top-6 bottom-6 w-[2px] bg-line rounded-full"
            />
            <div
              ref={lineFillRef}
              aria-hidden="true"
              className="absolute left-2 sm:left-3 top-6 bottom-6 w-[2px] bg-cobalt rounded-full origin-top"
            />

            {content.journey.map((step, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <article
                  key={step.number}
                  className={`journey-step-card relative editorial-card p-7 sm:p-9 transition-all duration-300 ${
                    isCurrent ? 'border-cobalt/40 shadow-[0_20px_44px_-16px_rgba(43,75,255,0.16)]' : ''
                  }`}
                >
                  {/* Marker node on vertical track */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[31px] sm:-left-[43px] top-10 h-4 w-4 rounded-full border-2 transition-colors duration-300 ${
                      isCurrent
                        ? 'bg-cobalt border-cobalt'
                        : 'bg-paper border-line'
                    }`}
                  />

                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="font-display text-4xl sm:text-5xl text-ink tabular-nums">
                      {step.number}
                    </span>
                    <span className="mono-label text-[11px] text-cobalt">
                      Step {idx + 1} of 4
                    </span>
                  </div>

                  <h3 className="font-display text-[32px] leading-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="text-[17px] font-medium text-ink mt-1.5">
                    {step.subtitle}
                  </p>
                  <p className="text-[15px] leading-[1.6] text-ink-soft mt-3 max-w-[54ch]">
                    {step.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
