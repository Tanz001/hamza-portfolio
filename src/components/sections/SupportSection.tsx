import { useRef, useState } from 'react';
import content from '../../data/content.json';
import { useReveal } from '../../hooks/useReveal';

/** What a parent would say, in the order of content.support.items. */
const SAYINGS = [
  '“They learn at a different pace from the class.”',
  '“The basics never really stuck.”',
  '“They’re good. We want the top grade.”',
  '“There’s a test next week!”',
];

export function SupportSection() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useReveal(ref);

  return (
    <section id="support" ref={ref} className="section-pad bg-white">
      <div className="wrap">
        <h2 data-split className="h2-editorial max-w-[12em]">Which one sounds like your child?</h2>
        <p data-rise className="mt-5 max-w-[58ch] text-[17px] leading-relaxed text-ink-soft">{content.support.intro}</p>

        <div data-rise className="mt-10 grid gap-3 lg:mt-14 lg:grid-cols-12 lg:gap-0">
          <div className="grid gap-3 lg:col-span-6 lg:gap-0" role="group" aria-label="Starting points">
            {SAYINGS.map((saying, i) => {
              const on = active === i;
              const item = content.support.items[i];
              return (
                <div key={saying}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    className={`font-hand w-full rounded-2xl px-5 py-5 text-left text-[clamp(1.75rem,2.9vw,2.6rem)] transition-colors duration-300 lg:rounded-r-none lg:px-8 lg:py-8 ${
                      on ? 'bg-highlighter' : 'bg-paper-2 hover:bg-line lg:bg-transparent lg:hover:bg-paper-2'
                    }`}
                  >
                    {saying}
                  </button>
                  {on && (
                    <div className="px-5 pb-5 pt-5 lg:hidden">
                      <h3 className="font-display text-[26px] leading-tight">{item.title}</h3>
                      <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">{item.body}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="relative hidden rounded-2xl bg-highlighter lg:col-span-6 lg:grid" aria-live="polite">
            {content.support.items.map((item, i) => (
              <div
                key={item.title}
                inert={active !== i}
                className={`col-start-1 row-start-1 flex flex-col justify-center p-14 transition-[opacity,transform] duration-500 ease-out ${
                  active === i ? 'opacity-100' : 'translate-y-5 opacity-0'
                }`}
              >
                <h3 className="font-display text-[clamp(1.9rem,2.9vw,2.8rem)] leading-[1.05]">{item.title}</h3>
                <p className="mt-5 max-w-[46ch] text-[18px] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
