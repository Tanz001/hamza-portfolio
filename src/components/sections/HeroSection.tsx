import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import content from '../../data/content.json';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { LiveGraph } from '../ui/LiveGraph';

interface HeroSectionProps {
  onBookClick: () => void;
  onOpenLms: () => void;
}

export function HeroSection({ onBookClick, onOpenLms }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-word', { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.07, delay: 0.1 });
      gsap.from('.hero-in', { y: 28, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, delay: 0.55 });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden bg-cobalt text-white lg:min-h-[max(100svh,700px)] lg:flex lg:items-center"
    >
      <div className="wrap pointer-events-none relative z-10 pt-28 lg:py-28">
        <div className="lg:w-[52%]">
          <h1
            aria-label={content.hero.headline}
            className="font-display text-[clamp(3rem,6.6vw,6.5rem)] leading-[0.94] tracking-[-0.045em]"
          >
            {content.hero.headline.split(' ').map((word, i) => (
              <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] mr-[0.22em] align-top">
                <span className="hero-word inline-block">{word}</span>
              </span>
            ))}
          </h1>

          <p className="hero-in mt-7 max-w-[34em] text-[17px] leading-relaxed text-white/90 lg:text-[18px]">
            {content.hero.subheadline}
          </p>

          <div className="hero-in pointer-events-auto mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={onBookClick} className="btn-primary btn-mark">
              Book a free 30-min trial
              <ArrowRight className="btn-arrow h-4 w-4" />
            </button>
            <button type="button" onClick={onOpenLms} className="btn-secondary btn-line">
              Student portal
            </button>
          </div>

          <div className="hero-in mt-9 flex items-center gap-4">
            <span className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white">
              <img src={content.brand.portraitUrl} alt="" width={64} height={64} className="h-full w-full origin-[50%_50%] scale-[2.2] object-cover object-top" />
            </span>
            <p className="text-[15px] leading-snug text-white/85">
              <strong className="block font-semibold text-white">{content.brand.name}</strong>
              {content.hero.trustRow.join(', ')}
            </p>
          </div>
        </div>
      </div>

      <div className="relative mt-8 h-[440px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
        <LiveGraph />
      </div>
    </section>
  );
}
