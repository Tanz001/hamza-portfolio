import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/gsap';
import { KaTeXMath } from './KaTeXMath';

interface Fn {
  label: string;
  latex: string;
  f: (x: number) => number;
  d: (x: number) => number;
}

const FUNCTIONS: Fn[] = [
  { label: 'Quadratic', latex: 'y=\\tfrac12x^2-2', f: (x) => x * x * 0.5 - 2, d: (x) => x },
  { label: 'Cubic', latex: 'y=\\tfrac14x^3-x', f: (x) => (x * x * x) / 4 - x, d: (x) => 0.75 * x * x - 1 },
  { label: 'Sine', latex: 'y=2\\sin x', f: (x) => 2 * Math.sin(x), d: (x) => 2 * Math.cos(x) },
];

const REACH = 2.7;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const signed = (v: number) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2).replace('-', '−'));

/**
 * The hero picture: a coordinate plane with a tangent that follows the pointer.
 * Everything is written straight to the SVG each frame, so React renders only
 * when the function changes or the plane is resized.
 */
export function LiveGraph() {
  const hostRef = useRef<HTMLDivElement>(null);
  const curveRef = useRef<SVGPathElement>(null);
  const tangentRef = useRef<SVGLineElement>(null);
  const stepRef = useRef<SVGPathElement>(null);
  const dropRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState({ w: 0, h: 0, ox: 0, oy: 0, u: 80 });
  const boxRef = useRef(box);
  const morph = useRef({ from: 0, to: 0, t: 1 });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const wide = window.innerWidth >= 1024;
      const next = {
        w,
        h,
        ox: Math.round(wide ? w * 0.735 : w * 0.5),
        oy: Math.round(wide ? h * 0.56 : h * 0.55),
        u: wide ? clamp(w / 17, 64, 104) : clamp(w / 7, 48, 80),
      };
      boxRef.current = next;
      setBox(next);
    });
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const area = host?.closest('section');
    if (!host || !area) return;

    const still = prefersReducedMotion();
    let x = still ? 1.4 : -REACH;
    let target = 1.4;
    let lastTouch = -Infinity;
    let plotted = still ? 1 : 0;
    let previous = performance.now();
    let frame = 0;
    let running = false;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      const { w, ox, oy, u } = boxRef.current;
      if (!w || !curveRef.current) return;

      const m = morph.current;
      if (m.t < 1) m.t = still ? 1 : Math.min(1, m.t + dt / 0.9);
      const e = m.t < 0.5 ? 4 * m.t ** 3 : 1 - (-2 * m.t + 2) ** 3 / 2;
      const a = FUNCTIONS[m.from];
      const b = FUNCTIONS[m.to];
      const f = (v: number) => a.f(v) * (1 - e) + b.f(v) * e;
      const d = (v: number) => a.d(v) * (1 - e) + b.d(v) * e;

      if (plotted < 1) plotted = Math.min(1, plotted + dt / 1.6);
      if (!still && now - lastTouch > 2200) target = Math.sin(now / 2100) * 2.35;
      x += (target - x) * (still ? 1 : 1 - Math.exp(-dt * 7));

      const left = -ox / u - 0.2;
      const right = (w - ox) / u + 0.2;
      const end = left + (right - left) * (1 - (1 - plotted) ** 3);
      let path = '';
      for (let i = 0; i <= 150; i++) {
        const vx = left + ((end - left) * i) / 150;
        const py = clamp(oy - f(vx) * u, -3000, 3000);
        path += `${i ? 'L' : 'M'}${(ox + vx * u).toFixed(1)} ${py.toFixed(1)}`;
      }
      curveRef.current.setAttribute('d', path);

      const px = ox + x * u;
      const py = oy - f(x) * u;
      const slope = d(x);
      const half = (2.3 * u) / Math.hypot(1, slope);
      const t = tangentRef.current!;
      t.setAttribute('x1', String(px - half));
      t.setAttribute('y1', String(py + slope * half));
      t.setAttribute('x2', String(px + half));
      t.setAttribute('y2', String(py - slope * half));
      stepRef.current!.setAttribute('d', `M${px} ${py}h${u}v${-slope * u}`);
      dropRef.current!.setAttribute('d', `M${px} ${py}V${oy}M${px} ${py}H${ox}`);
      dotRef.current!.setAttribute('cx', String(px));
      dotRef.current!.setAttribute('cy', String(py));
      // Beside the step triangle, or above the point when there is no room.
      const fits = px + u + 14 < w - 148;
      const tagX = clamp(px + u + 14, 8, w - 148);
      const tagY = clamp(fits ? py - (slope * u) / 2 - 22 : py - Math.abs(slope) * u - 58, 84, boxRef.current.h - 120);
      tagRef.current!.style.transform = `translate(${tagX}px, ${tagY}px)`;
      valueRef.current!.textContent = signed(slope);
    };

    const start = () => {
      if (running) return;
      running = true;
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const { ox, u } = boxRef.current;
      const vx = (event.clientX - rect.left - ox) / u;
      if (vx < -REACH - 1.2 || event.clientY < rect.top || event.clientY > rect.bottom) return;
      target = clamp(vx, -REACH, REACH);
      lastTouch = performance.now();
    };

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(host);
    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerdown', onMove);
    return () => {
      stop();
      io.disconnect();
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerdown', onMove);
    };
  }, []);

  const choose = (next: number) => {
    if (next === index) return;
    morph.current = { from: index, to: next, t: 0 };
    setIndex(next);
  };

  const { w, h, ox, oy, u } = box;
  const ticks = [-4, -3, -2, -1, 1, 2, 3, 4];

  return (
    <div ref={hostRef} className="absolute inset-0 touch-pan-y select-none">
      <svg
        width={w}
        height={h}
        className="absolute inset-0 graph-fade"
        role="img"
        aria-label={`Graph of a ${FUNCTIONS[index].label.toLowerCase()} function with a moving tangent line`}
      >
        <defs>
          <pattern id="hero-minor" width={u / 2} height={u / 2} patternUnits="userSpaceOnUse" x={ox} y={oy}>
            <path d={`M${u / 2} 0H0V${u / 2}`} fill="none" stroke="#fff" strokeOpacity=".1" />
          </pattern>
          <pattern id="hero-major" width={u} height={u} patternUnits="userSpaceOnUse" x={ox} y={oy}>
            <path d={`M${u} 0H0V${u}`} fill="none" stroke="#fff" strokeOpacity=".2" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-minor)" />
        <rect width="100%" height="100%" fill="url(#hero-major)" />
        <path d={`M0 ${oy}H${w}M${ox} 0V${h}`} stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" />
        <g fill="#fff" fillOpacity=".8" fontSize="13">
          {ticks.map((n) => (
            <text key={`x${n}`} x={ox + n * u - 5} y={oy + 20}>{String(n).replace('-', '−')}</text>
          ))}
          {[-1, 1, 2, 3].map((n) => (
            <text key={`y${n}`} x={ox - 22} y={oy - n * u + 4}>{String(n).replace('-', '−')}</text>
          ))}
        </g>
        <path ref={dropRef} stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" strokeDasharray="4 5" fill="none" />
        <path ref={curveRef} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path ref={stepRef} fill="none" stroke="#E4FF45" strokeWidth="2" strokeDasharray="6 5" />
        <line ref={tangentRef} stroke="#E4FF45" strokeWidth="4" strokeLinecap="round" />
        <circle ref={dotRef} r="10" fill="#fff" stroke="#0C1233" strokeWidth="4" />
      </svg>

      <div
        ref={tagRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 rounded-lg bg-highlighter px-3 py-1.5 text-[15px] font-semibold text-ink whitespace-nowrap"
      >
        gradient <span ref={valueRef} className="tabular-nums">0.00</span>
      </div>

      <div
        role="group"
        aria-label="Choose a curve"
        className="absolute inset-x-5 bottom-5 z-20 flex justify-center gap-1.5 lg:inset-x-auto lg:bottom-8 lg:right-[max(clamp(20px,4vw,48px),calc((100%-1328px)/2+48px))]"
      >
        {FUNCTIONS.map((fn, i) => (
          <button
            key={fn.label}
            type="button"
            aria-label={`Plot the ${fn.label.toLowerCase()}`}
            aria-pressed={i === index}
            onClick={() => choose(i)}
            className={`h-11 rounded-full px-3 sm:px-4 text-[14px] whitespace-nowrap transition-colors ${
              i === index ? 'bg-white text-ink' : 'bg-cobalt-dark text-white hover:bg-ink'
            }`}
          >
            <KaTeXMath latex={fn.latex} />
          </button>
        ))}
      </div>
    </div>
  );
}
