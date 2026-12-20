import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import content from '../../data/content.json';
import { gsap, preparePenPaths, prefersReducedMotion } from '../../lib/gsap';
import { PenCross, PenTick, PenUnderline } from '../ui/RedPenMarks';

interface ProblemSectionProps {
  onBookClick: () => void;
}

export function ProblemSection({ onBookClick }: ProblemSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();
      const highlight = sectionRef.current?.querySelector('.highlight-swipe');

      if (reduced) {
        highlight?.classList.add('is-active');
        preparePenPaths(sectionRef.current);
        return;
      }

      gsap.from('.problem-card', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.08,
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
          duration: 0.7,
          ease: 'power2.inOut',
          stagger: 0.14,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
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

  return (
    <section
      id="why"
      ref={sectionRef}
      className="section-pad bg-paper"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="max-w-[780px] mb-12 md:mb-16">
          <p className="mono-label text-muted mb-4">Where marks quietly disappear</p>
          <h2 className="h2-editorial text-ink">
            Your child knows the topic.{' '}
            <em className="italic highlight-swipe">The mark scheme</em>{' '}
            doesn&rsquo;t care.
          </h2>
        </div>

        {/* 3 Problem cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.problem.cards.map((card, index) => (
            <article
              key={card.title}
              className="problem-card editorial-card editorial-card-hover p-7 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-paper border border-line">
                    {index === 0 && <PenCross className="w-6 h-6" />}
                    {index === 1 && <PenUnderline className="w-8 h-4" />}
                    {index === 2 && <PenTick className="w-6 h-5" />}
                  </div>
                  <span className="font-mono text-[12px] font-medium text-pen-red tracking-wide">
                    {card.markTag}
                  </span>
                </div>

                <h3 className="font-display text-[30px] leading-[1.08] text-ink mb-3">
                  {card.title}
                </h3>
                <p className="text-[16px] leading-[1.6] text-ink-soft">
                  {card.body}
                </p>
              </div>

              <div className="pt-4 border-t border-line/70 flex items-center justify-between mono-label text-[11px] text-muted">
                <span>Pattern 0{index + 1}</span>
                <span>Fixed in diagnostic</span>
              </div>
            </article>
          ))}
        </div>

        {/* Wide Cobalt CTA Bar */}
        <div className="problem-card mt-8 rounded-[20px] bg-cobalt text-white px-7 py-7 sm:px-10 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_18px_40px_-16px_rgba(43,75,255,0.45)]">
          <div>
            <p className="font-display text-3xl sm:text-4xl leading-tight">
              {content.problem.barCopy}
            </p>
            <p className="text-white/80 text-[15px] mt-1">
              Bring one recent test paper — we&rsquo;ll map every missing method mark together.
            </p>
          </div>
          <button
            type="button"
            onClick={onBookClick}
            className="inline-flex items-center justify-center gap-2 h-14 px-7 rounded-full bg-white text-cobalt font-medium text-[15px] hover:bg-paper-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <span>{content.problem.barCta}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
