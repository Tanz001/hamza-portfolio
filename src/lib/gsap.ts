import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Helper to draw SVG paths using stroke-dashoffset.
 * Immediately sets final state if reduced-motion is enabled.
 */
export function preparePenPaths(container: Element | null) {
  if (!container) return [];
  const paths = Array.from(container.querySelectorAll<SVGGeometryElement>('.pen-draw'));
  const reduced = prefersReducedMotion();

  paths.forEach((path) => {
    try {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = reduced ? '0' : `${length}`;
      if (reduced) {
        path.style.opacity = '1';
      }
    } catch {
      path.style.opacity = reduced ? '1' : '0';
    }
  });

  return paths;
}
