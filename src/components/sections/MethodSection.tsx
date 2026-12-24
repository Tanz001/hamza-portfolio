import { useEffect, useRef, useState } from 'react';
import content from '../../data/content.json';
import { useReveal } from '../../hooks/useReveal';
import { METHOD_VISUALS } from './MethodVisuals';

export function MethodSection() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useReveal(ref);

  // Whichever text block crosses the middle of the screen owns the picture.
  useEffect(() => {
    const steps = ref.current?.querySelectorAll('[data-step]') ?? [];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: '-50% 0px -50% 0px' }
    );
    steps.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="method" ref={ref} className="section-pad bg-paper-2">
      <div className="wrap">
        <h2 data-split className="h2-editorial max-w-[14em]">See why it works, then score every mark</h2>
        <p data-rise className="mt-5 max-w-[52ch] text-[17px] text-ink-soft">
          Six classroom habits that turn understanding into exam-ready working. Try the graphs yourself.
        </p>

        <div className="mt-12 lg:mt-0 lg:grid lg:grid-cols-12 lg:gap-16">
          <div className="grid gap-14 lg:col-span-5 lg:block">
            {content.pillars.map((pillar, i) => {
              const Visual = METHOD_VISUALS[i];
              return (
                <article
                  key={pillar.title}
                  data-step={i}
                  className={`transition-opacity duration-500 lg:flex lg:min-h-[64vh] lg:flex-col lg:justify-center ${active === i ? '' : 'lg:opacity-35'}`}
                >
                  <div className="mb-6 aspect-square overflow-hidden rounded-2xl sm:aspect-[4/3] lg:hidden">
                    <Visual />
                  </div>
                  <h3 className="font-display text-[clamp(1.75rem,3vw,2.7rem)] leading-[1.06]">{pillar.title}</h3>
                  <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-ink-soft">{pillar.body}</p>
                </article>
              );
            })}
          </div>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-[13vh] h-[74vh] overflow-hidden rounded-2xl">
              {METHOD_VISUALS.map((Visual, i) => (
                <div
                  key={i}
                  inert={active !== i}
                  className="absolute inset-0 transition-[clip-path] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none"
                  style={{ clipPath: i <= active ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)' }}
                >
                  <Visual />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
