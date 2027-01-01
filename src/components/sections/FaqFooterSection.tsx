import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { content } from '../../data/site';
import { useReveal } from '../../hooks/useReveal';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

interface FaqFooterSectionProps {
  onBookClick: () => void;
  onOpenLms: () => void;
}

export function FaqFooterSection({ onBookClick, onOpenLms }: FaqFooterSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqRef = useRef<HTMLElement>(null);
  const footRef = useRef<HTMLElement>(null);
  useReveal(faqRef);
  useReveal(footRef);

  const whatsappHref = `https://wa.me/${content.brand.whatsappNumber}?text=${encodeURIComponent(content.brand.whatsappPrefill)}`;

  // The name is plotted letter by letter along a settling wave.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.mark-letter', {
        yPercent: (i) => 60 + Math.sin(i * 0.9) * 55,
        ease: 'none',
        scrollTrigger: { trigger: '.wordmark', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
      });
    }, footRef);
    return () => ctx.revert();
  }, []);

  const link = 'inline-block py-2 text-[17px] text-white/85 underline-offset-4 transition-colors hover:text-highlighter hover:underline';

  return (
    <>
      <section id="faq" ref={faqRef} className="section-pad bg-white">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-14">
          <h2 data-split className="h2-editorial self-start lg:sticky lg:top-28 lg:col-span-5">Questions parents ask first</h2>
          <div className="border-b-2 border-ink lg:col-span-7">
            {content.faq.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} data-rise className="border-t-2 border-ink">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-${idx}`}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="font-display flex w-full items-center justify-between gap-5 py-6 text-left text-[clamp(1.35rem,2.2vw,1.9rem)] leading-tight transition-colors hover:text-cobalt"
                    >
                      {item.q}
                      <Plus className={`h-7 w-7 shrink-0 transition-transform duration-500 ${isOpen ? 'rotate-45' : ''}`} />
                    </button>
                  </h3>
                  <div
                    id={`faq-${idx}`}
                    inert={!isOpen}
                    className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[60ch] pb-7 text-[17px] leading-relaxed text-ink-soft">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer ref={footRef} className="overflow-hidden bg-ink text-white">
        <div className="wrap pt-[clamp(72px,9vw,130px)]">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 data-split className="h2-editorial max-w-[11em]">Start with a clear picture of the next grade</h2>
              <button type="button" onClick={onBookClick} className="btn-primary btn-mark mt-9">
                Book a free 30-min trial <ArrowRight className="btn-arrow h-4 w-4" />
              </button>
            </div>
            <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-5">
              <p className="max-w-[34ch] text-[16px] leading-relaxed text-white/85">
                Global Online Mathematics Academy. UK, USA, Cambridge and national-board mathematics, taught online by an MPhil educator from GCU Lahore.
              </p>
              <ul>
                <li><a className={link} href={`mailto:${content.brand.email}`}>{content.brand.email}</a></li>
                <li><a className={link} href={whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp +{content.brand.whatsappNumber}</a></li>
                <li><a className={link} href={content.brand.youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a></li>
                <li><button type="button" className={link} onClick={onOpenLms}>Student portal</button></li>
              </ul>
            </div>
          </div>

          <div className="mt-16 flex flex-wrap justify-between gap-2 border-t border-white/25 pt-5 text-[15px] text-white/80">
            <span>© {new Date().getFullYear()} {content.brand.name} Mathematics</span>
            <span>UK, USA, UAE and Pakistan</span>
          </div>
        </div>
        <div className="wordmark font-display flex justify-center overflow-hidden whitespace-nowrap pb-20 text-[15.6vw] leading-[0.95] tracking-[-0.05em] md:pb-0" aria-hidden="true">
          {'Hamza Qaiser'.split('').map((ch, i) => (
            <span key={i} className="mark-letter inline-block text-cobalt">{ch === ' ' ? '\u00a0' : ch}</span>
          ))}
        </div>
      </footer>
    </>
  );
}
