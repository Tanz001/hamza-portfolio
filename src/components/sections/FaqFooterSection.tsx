import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Mail, MessageCircle, Plus, Youtube } from 'lucide-react';
import content from '../../data/content.json';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

interface FaqFooterSectionProps {
  onBookClick: () => void;
  onOpenLms: () => void;
}

export function FaqFooterSection({ onBookClick, onOpenLms }: FaqFooterSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const wordmarkFillRef = useRef<HTMLSpanElement>(null);

  const whatsappHref = `https://wa.me/${content.brand.whatsappNumber}?text=${encodeURIComponent(
    content.brand.whatsappPrefill
  )}`;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!wordmarkFillRef.current || !wordmarkRef.current) return;

      if (prefersReducedMotion()) {
        wordmarkFillRef.current.style.clipPath = 'inset(0 0% 0 0)';
        return;
      }

      gsap.fromTo(
        wordmarkFillRef.current,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: wordmarkRef.current,
            start: 'top 95%',
            end: 'bottom 85%',
            scrub: 0.6,
          },
        }
      );
    }, wordmarkRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Section 13: FAQ Accordion */}
      <section id="faq" className="section-pad bg-paper-2 border-t border-line">
        <div className="mx-auto max-w-[900px] px-5 sm:px-6">
          <div className="text-center mb-12">
            <p className="mono-label text-muted mb-4">Common Questions</p>
            <h2 className="h2-editorial text-ink">
              Answers before you{' '}
              <em className="italic highlight-swipe is-active">book.</em>
            </h2>
          </div>

          <div className="rounded-[20px] bg-white border border-line divide-y divide-line overflow-hidden shadow-[var(--shadow-card)]">
            {content.faq.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-5 sm:px-8 sm:py-6 flex items-center justify-between gap-4 text-left hover:bg-paper/60 transition-colors cursor-pointer"
                  >
                    <span className="font-display text-2xl sm:text-[26px] leading-snug text-ink">
                      {item.q}
                    </span>
                    <span
                      className={`h-9 w-9 rounded-full border border-line flex items-center justify-center shrink-0 text-ink transition-transform duration-300 ${
                        isOpen ? 'rotate-45 bg-ink text-white border-ink' : ''
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-400 ease-in-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 sm:px-8 sm:pb-7 text-[16px] leading-[1.65] text-ink-soft max-w-[68ch]">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Full-Width Cobalt CTA Band */}
      <section className="bg-cobalt text-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="mono-label text-white/75">Free 30-Minute Diagnostic</p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.0] tracking-tight">
              Ready to stop losing easy marks?
            </h2>
          </div>

          <button
            type="button"
            onClick={onBookClick}
            className="inline-flex items-center justify-center gap-2 h-14 px-8 rounded-full bg-white text-cobalt font-medium text-[15px] hover:bg-paper-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <span>Book Free Trial</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      {/* Footer in Indigo-night */}
      <footer className="bg-indigo-night text-paper pt-16 pb-10 overflow-hidden">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-10 pb-14 border-b border-white/12">
            <div className="space-y-3 max-w-sm">
              <div className="font-display text-3xl text-paper">
                {content.brand.name}
              </div>
              <p className="text-[15px] text-paper/70 leading-relaxed">
                MPhil Mathematics tutor (GCU Lahore). Live 1-to-1 exam preparation for UK GCSE, Cambridge O/A-Level, Digital SAT, AP &amp; National Boards.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-[14px]">
              <a
                href={`mailto:${content.brand.email}`}
                className="inline-flex items-center gap-2 text-paper/80 hover:text-highlighter transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>Email</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-paper/80 hover:text-mint transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </a>
              <a
                href={content.brand.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-paper/80 hover:text-highlighter transition-colors whitespace-nowrap"
              >
                <Youtube className="w-4 h-4 shrink-0" />
                <span>YouTube</span>
              </a>
              <button
                type="button"
                onClick={onOpenLms}
                className="inline-flex items-center gap-2 text-paper/80 hover:text-highlighter transition-colors whitespace-nowrap cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>Student LMS</span>
              </button>
            </div>
          </div>

          {/* Giant outlined wordmark filling on scroll */}
          <div ref={wordmarkRef} className="relative py-8 sm:py-12 select-none" aria-hidden="true">
            <div className="relative inline-block w-full text-center font-display uppercase leading-[0.88] tracking-[-0.02em] text-[clamp(2.8rem,11.5vw,10.2rem)] whitespace-nowrap">
              <span className="footer-wordmark-stroke block">HAMZA QAISER</span>
              <span
                ref={wordmarkFillRef}
                className="absolute inset-0 block text-paper"
                style={{ clipPath: 'inset(0 100% 0 0)' }}
              >
                HAMZA QAISER
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-paper/55">
            <span>&copy; {new Date().getFullYear()} Hamza Qaiser Mathematics. All rights reserved.</span>
            <span>UK · USA · UAE · Pakistan</span>
          </div>
        </div>
      </footer>
    </>
  );
}
