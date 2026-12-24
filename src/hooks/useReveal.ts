import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, SplitText, preparePenPaths, prefersReducedMotion } from '../lib/gsap';

/**
 * Shared entrance motion for a section:
 *  [data-split]  headline rises line by line from behind a mask
 *  [data-rise]   block slides up, staggered with its neighbours
 *  .hl-draw      highlighter stroke is drawn across the words
 *  [data-pen]    red-pen paths inside are drawn in order
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    let cancelled = false;
    const ctx = gsap.context(() => {}, root);

    // Lines can only be measured once the web font is in.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'pb-[0.12em] -mb-[0.12em]',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 1,
                ease: 'expo.out',
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              }),
          });
        });

        const rise = gsap.utils.toArray<HTMLElement>('[data-rise]', root);
        if (rise.length) {
          gsap.set(rise, { y: 36, opacity: 0 });
          ScrollTrigger.batch(rise, {
            start: 'top 92%',
            once: true,
            onEnter: (els) =>
              gsap.to(els, {
                y: 0,
                opacity: 1,
                duration: 0.9,
                ease: 'expo.out',
                stagger: 0.08,
                clearProps: 'transform,opacity',
              }),
          });
        }

        root.querySelectorAll<HTMLElement>('.hl-draw').forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 78%',
            once: true,
            onEnter: () => el.classList.add('is-on'),
          });
        });

        root.querySelectorAll<HTMLElement>('[data-pen]').forEach((el) => {
          gsap.to(preparePenPaths(el), {
            strokeDashoffset: 0,
            duration: 0.55,
            ease: 'power2.inOut',
            stagger: 0.25,
            scrollTrigger: { trigger: el, start: 'top 75%', once: true },
          });
        });
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [ref]);
}
