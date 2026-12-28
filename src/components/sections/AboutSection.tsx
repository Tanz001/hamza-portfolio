import { useEffect, useRef } from 'react';
import { content } from '../../data/site';
import { useReveal } from '../../hooks/useReveal';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

const LOGIC = 'the logic behind the formulas';

export function AboutSection() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.say-word',
        { opacity: 0.16 },
        { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 80%', end: 'bottom 55%', scrub: 0.4 } }
      );
      gsap.fromTo(
        '.about-photo img',
        { yPercent: -7 },
        { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.about-photo', start: 'top bottom', end: 'bottom top', scrub: true } }
      );
      gsap.from('.degree-line', {
        scaleX: 0,
        transformOrigin: 'left',
        ease: 'none',
        scrollTrigger: { trigger: '.degree-line', start: 'top 88%', end: 'top 50%', scrub: 0.5 },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const [before, after] = content.about.statement.split(LOGIC);
  const words = (text: string) =>
    text.trim().split(' ').filter(Boolean).map((word, i) => <span key={i}><span className="say-word">{word}</span>{' '}</span>);

  return (
    <section id="about" ref={ref} className="bg-white pb-[clamp(76px,9vw,136px)]">
      <div className="squared">
        <div className="wrap py-[clamp(90px,13vw,200px)]">
          <p className="say font-display max-w-[17em] text-[clamp(2.3rem,5.9vw,5.6rem)] leading-[1.02] tracking-[-0.04em]">
            {words(before)}
            <span className="hl hl-draw">{words(LOGIC)}</span>
            {words(after)}
          </p>
        </div>
      </div>

      <div className="wrap grid items-start gap-10 pt-[clamp(48px,6vw,96px)] lg:grid-cols-12 lg:gap-16">
        <figure className="about-photo aspect-[4/5] overflow-hidden rounded-2xl lg:sticky lg:top-24 lg:col-span-5">
          <img
            src={content.brand.portraitUrl}
            alt={content.brand.portraitAlt}
            width={960}
            height={821}
            loading="lazy"
            className="h-full w-full scale-[1.16] object-cover object-[48%_50%]"
          />
        </figure>

        <div className="lg:col-span-7">
          <h2 data-split className="h2-editorial">{content.about.heading}</h2>
          <p data-rise className="mt-7 max-w-[62ch] text-[17px] leading-[1.7] text-ink-soft">{content.about.bio}</p>

          <dl data-rise className="mt-10 grid grid-cols-3 gap-4 border-y border-line py-7">
            {content.about.counters.map((counter) => (
              <div key={counter.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-[14px] leading-snug text-ink-soft sm:text-[15px]">{counter.label}</dt>
                <dd className="font-display text-[clamp(3rem,6vw,5rem)] leading-none text-cobalt">
                  {counter.value}{counter.suffix}
                </dd>
              </div>
            ))}
          </dl>

          <dl data-rise className="grid gap-x-10 gap-y-6 pt-7 sm:grid-cols-2">
            {[
              ['Role', content.faculty.role],
              ['Languages', content.faculty.languages],
              ['Experience', content.faculty.experience],
              ['Classroom tools', content.faculty.stack.join(', ')],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[15px] font-semibold">{label}</dt>
                <dd className="mt-1 text-[16px] leading-relaxed text-ink-soft">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Qualifications sit on a number line */}
      <div id="credentials" className="wrap pt-[clamp(72px,8vw,120px)]">
        <h3 data-split className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">{content.credentials.heading}</h3>
        <div className="relative mt-10">
          <div className="degree-line absolute left-0 right-0 top-[11px] hidden h-[3px] bg-ink md:block" aria-hidden="true">
            <svg viewBox="0 0 12 20" className="absolute -right-0.5 -top-[8.5px] h-5 w-3" fill="none">
              <path d="M2 2l8 8-8 8" stroke="#0C1233" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <ol className="grid gap-9 md:grid-cols-3 md:gap-10">
            {[1, 0, 2].map((i) => content.credentials.items[i]).map((item) => (
              <li key={item.id} data-rise className="relative border-l-[3px] border-ink pl-6 md:border-0 md:pl-0">
                <span className="absolute -left-[13.5px] top-0.5 h-6 w-6 rounded-full border-[3px] border-ink bg-highlighter md:static md:block" aria-hidden="true" />
                <p className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-none text-cobalt md:mt-6">
                  {item.year === 'Practice' ? 'Every lesson' : item.year}
                </p>
                <h4 className="mt-3 text-[19px] font-semibold leading-snug">{item.title}</h4>
                <p className="mt-1 text-[15px] text-ink-soft">{item.institution}</p>
                <p className="mt-3 max-w-[40ch] text-[16px] leading-relaxed text-ink-soft">{item.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
