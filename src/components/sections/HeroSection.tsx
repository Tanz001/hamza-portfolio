import { useEffect, useRef } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import content from '../../data/content.json';
import { gsap, preparePenPaths, prefersReducedMotion } from '../../lib/gsap';
import { KaTeXMath } from '../ui/KaTeXMath';
import { PenCircle, PenTick } from '../ui/RedPenMarks';

interface HeroSectionProps {
  onBookClick: () => void;
  onSeeVault: () => void;
}

export function HeroSection({ onBookClick, onSeeVault }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();
      const highlightEls = sectionRef.current?.querySelectorAll('.highlight-swipe');

      if (reduced) {
        highlightEls?.forEach((el) => el.classList.add('is-active'));
        preparePenPaths(cardRef.current);
        return;
      }

      // Reveal hero copy lines crisply without locking visibility
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        ease: 'expo.out',
        stagger: 0.09,
        clearProps: 'transform,opacity',
      });

      // Trigger highlighter swipe slightly after headline lands
      const hlTimer = window.setTimeout(() => {
        highlightEls?.forEach((el, idx) => {
          window.setTimeout(() => el.classList.add('is-active'), idx * 180);
        });
      }, 450);

      // Prepare and draw red-pen examiner marks in sequence
      const paths = preparePenPaths(cardRef.current);
      if (paths.length > 0) {
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 0.7,
          ease: 'power2.inOut',
          stagger: 0.42,
          delay: 0.55,
        });
      }

      gsap.from('.pen-label-fade', {
        opacity: 0,
        y: 6,
        duration: 0.55,
        ease: 'power2.out',
        stagger: 0.42,
        delay: 0.75,
        clearProps: 'transform,opacity',
      });

      return () => {
        window.clearTimeout(hlTimer);
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28 bg-paper"
    >
      {/* Faint graph-paper background fading smoothly into Paper at bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 graph-paper-bg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left 6 cols: Editorial Value Prop */}
          <div className="lg:col-span-6 space-y-6">
            {/* Eyebrow pill requested by brief */}
            <div className="hero-reveal inline-flex flex-wrap items-center gap-2.5 rounded-full bg-white border border-line px-4 py-1.5 shadow-[0_1px_0_rgba(14,17,22,0.04)]">
              <span className="mono-label text-[11px] text-ink">
                {content.brand.eyebrow}
              </span>
              <span aria-hidden="true" className="text-line">|</span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-mint">
                <span className="h-2 w-2 rounded-full bg-mint" aria-hidden="true" />
                {content.brand.availabilityNote}
              </span>
            </div>

            <h1 className="hero-reveal h1-editorial text-ink">
              Maths marks aren&rsquo;t lost on{' '}
              <em className="italic highlight-swipe">ability.</em>{' '}
              They&rsquo;re lost on{' '}
              <em className="italic highlight-swipe">method.</em>
            </h1>

            <p className="hero-reveal text-[17px] sm:text-[18px] leading-[1.6] text-ink-soft max-w-[54ch]">
              {content.hero.subheadline}
            </p>

            {/* CTAs */}
            <div className="hero-reveal flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onBookClick}
                className="btn-primary cursor-pointer"
              >
                <span>{content.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 btn-arrow" />
              </button>
              <button
                type="button"
                onClick={onSeeVault}
                className="btn-secondary cursor-pointer"
              >
                {content.hero.secondaryCta}
              </button>
            </div>

            {/* Trust row in mono labels */}
            <div className="hero-reveal pt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 mono-label text-[11px] text-muted">
              {content.hero.trustRow.map((item, index) => (
                <span key={item} className="inline-flex items-center gap-3">
                  <span>{item}</span>
                  {index < content.hero.trustRow.length - 1 && (
                    <span aria-hidden="true" className="text-line">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Right 6 cols: Signature Annotated Solution Card */}
          <div className="lg:col-span-6 relative pt-6 pb-10 px-2 sm:px-6 lg:pl-10 flex justify-center">
            <div ref={cardRef} className="relative w-full max-w-[490px]">
              {/* Secondary offset card behind */}
              <div
                aria-hidden="true"
                className="absolute -right-2 sm:-right-5 top-7 bottom-2 left-6 rounded-[20px] bg-paper-2 border border-line rotate-[3deg] shadow-[0_12px_32px_-16px_rgba(14,17,22,0.12)] flex items-end justify-end p-5"
              >
                <span className="mono-label text-[11px] text-muted">
                  Student attempt: 2/4 marks
                </span>
              </div>

              {/* Primary Annotated Solution Paper Card */}
              <div className="relative rounded-[20px] bg-white border border-line shadow-[0_24px_54px_-20px_rgba(14,17,22,0.18)] p-6 sm:p-8 animate-card-float">
                {/* Card top header */}
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-line/80">
                  <span className="mono-label text-[11px] text-ink-soft">
                    Q4 · Quadratic Method Check
                  </span>
                  <span className="mono-label text-[11px] text-muted tabular-nums">
                    [4 Marks]
                  </span>
                </div>

                {/* Problem statement */}
                <div className="mt-4 mb-5 flex items-baseline gap-2 text-[15px] text-ink-soft">
                  <span className="font-medium text-ink">Solve:</span>
                  <KaTeXMath latex="2x^2 - 7x + 3 = 0" className="text-[17px] text-ink" />
                </div>

                {/* 4-line worked solution with red-pen annotations */}
                <div className="space-y-4">
                  {/* Line 1: M1 tick */}
                  <div className="relative flex items-center justify-between gap-3 py-1">
                    <KaTeXMath
                      latex="(2x - 1)(x - 3) = 0"
                      className="text-[16px] sm:text-[18px] text-ink"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <PenTick className="w-6 h-5" />
                      <span className="pen-label-fade font-mono text-[12px] font-semibold text-pen-red">
                        M1
                      </span>
                    </div>
                  </div>

                  {/* Line 2 */}
                  <div className="relative flex items-center justify-between gap-3 py-1">
                    <KaTeXMath
                      latex="2x - 1 = 0 \quad\text{or}\quad x - 3 = 0"
                      className="text-[15px] sm:text-[17px] text-ink"
                    />
                    <span className="pen-label-fade text-[11px] font-mono text-muted">
                      step
                    </span>
                  </div>

                  {/* Line 3: A1 tick */}
                  <div className="relative flex items-center justify-between gap-3 py-1">
                    <KaTeXMath
                      latex="2x = 1 \quad\text{or}\quad x = 3"
                      className="text-[15px] sm:text-[17px] text-ink"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <PenTick className="w-6 h-5" />
                      <span className="pen-label-fade font-mono text-[12px] font-semibold text-pen-red">
                        A1
                      </span>
                    </div>
                  </div>

                  {/* Line 4: Circled final answer */}
                  <div className="relative flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="relative inline-flex items-center px-5 py-2.5">
                      <KaTeXMath
                        latex="x = \tfrac{1}{2}, \quad x = 3"
                        className="relative z-10 text-[17px] sm:text-[19px] font-medium text-ink"
                      />
                      <div className="pointer-events-none absolute -inset-1">
                        <PenCircle className="w-full h-full" />
                      </div>
                    </div>
                    <span className="pen-label-fade inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-pen-red">
                      <PenTick className="w-4 h-4" />
                      full marks
                    </span>
                  </div>
                </div>

                {/* Handwritten-style margin note */}
                <div className="pen-label-fade mt-6 pt-4 border-t border-dashed border-line flex items-start justify-between gap-3">
                  <p className="font-display italic text-[20px] leading-snug text-pen-red">
                    &ldquo;Show this step, it&rsquo;s worth a mark.&rdquo;
                  </p>
                  <span className="mono-label text-[10px] text-pen-red shrink-0 pt-1">
                    4 / 4
                  </span>
                </div>
              </div>

              {/* Floating Chip 1: Placeholder Stat Chip (top-left) */}
              <div className="hidden sm:flex absolute -top-5 -left-6 z-20 items-center gap-2 rounded-full bg-highlighter text-ink px-4 py-2 border border-ink/10 shadow-[0_10px_24px_-10px_rgba(14,17,22,0.2)] rotate-[-3deg]">
                <span className="text-[13px] font-semibold tabular-nums">
                  {content.hero.statChip}
                </span>
                <span className="mono-label text-[9px] text-ink/70 border-l border-ink/20 pl-2">
                  Placeholder
                </span>
              </div>

              {/* Floating Chip 2: 64px Hamza Portrait Circle + GCU Lahore badge (bottom-left) */}
              <div className="absolute -bottom-7 -left-3 sm:-left-8 z-20 flex items-center gap-3 rounded-full bg-white border border-line p-1.5 pr-4 shadow-[0_14px_30px_-10px_rgba(14,17,22,0.18)]">
                <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full overflow-hidden border border-line bg-paper-2 shrink-0">
                  <img
                    src={content.brand.portraitUrl}
                    alt={content.brand.portraitAlt}
                    width={64}
                    height={64}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-ink leading-tight whitespace-nowrap">
                    {content.brand.name}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 mono-label text-[10px] text-cobalt whitespace-nowrap">
                    <GraduationCap className="w-3 h-3 shrink-0" />
                    <span>{content.hero.badgeLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
