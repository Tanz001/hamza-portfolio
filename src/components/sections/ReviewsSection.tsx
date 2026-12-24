import { useEffect, useRef, useState } from 'react';
import reviewsData from '../../data/reviews.json';
import { useReveal } from '../../hooks/useReveal';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

export function ReviewsSection() {
  const ref = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const first = useRef(true);
  const [active, setActive] = useState(0);
  const review = reviewsData.items[active];
  useReveal(ref);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (prefersReducedMotion()) return;
    const tween = gsap.from(quoteRef.current!.querySelectorAll('span > span'), {
      yPercent: 110,
      duration: 0.75,
      ease: 'expo.out',
      stagger: 0.014,
    });
    return () => void tween.revert();
  }, [active]);

  return (
    <section id="reviews" ref={ref} className="section-pad bg-highlighter">
      <div className="wrap">
        <h2 className="text-[18px] font-semibold">What students and parents say</h2>

        <blockquote
          ref={quoteRef}
          key={review.id}
          aria-live="polite"
          className="font-display mt-6 flex min-h-[7.6em] max-w-[21em] flex-wrap content-start text-[clamp(1.9rem,4.7vw,4.4rem)] leading-[1.06] tracking-[-0.035em] md:min-h-[4.4em]"
        >
          <span className="sr-only">{review.quote}</span>
          {`“${review.quote}”`.split(' ').map((word, i) => (
            <span key={i} aria-hidden="true" className="-mb-[0.14em] mr-[0.24em] inline-block overflow-hidden pb-[0.14em]">
              <span className="inline-block">{word}</span>
            </span>
          ))}
        </blockquote>

        <div className="mt-10 grid border-t-2 border-ink md:grid-cols-3" role="group" aria-label="Choose a review">
          {reviewsData.items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              className="group relative py-4 pr-6 text-left md:py-6"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -top-[5px] h-2 origin-left bg-ink transition-transform duration-500 ${active === i ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'}`}
              />
              <span className="block text-[18px] font-semibold">{item.author}</span>
              <span className="block text-[16px]">{item.role}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
