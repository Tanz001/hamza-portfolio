import { useId, useState } from 'react';
import { KaTeXMath } from '../ui/KaTeXMath';
import { PenTick } from '../ui/RedPenMarks';

const frame = 'h-full w-full flex flex-col justify-between gap-5 p-6 sm:p-9';

/** Coordinates: 40px per unit, origin at (200, 170) in a 400x260 view. */
const plot = (f: (x: number) => number, from = -5, to = 5) =>
  Array.from({ length: 101 }, (_, i) => {
    const x = from + ((to - from) * i) / 100;
    return `${i ? 'L' : 'M'}${(200 + x * 40).toFixed(1)} ${Math.max(-60, Math.min(340, 170 - f(x) * 40)).toFixed(1)}`;
  }).join('');

function Grid({ stroke }: { stroke: string }) {
  return (
    <g stroke={stroke} fill="none">
      <path
        strokeOpacity=".22"
        d={[...Array(9)].map((_, i) => `M${40 * (i + 1)} 0V260`).join('') + [...Array(6)].map((_, i) => `M0 ${10 + 40 * (i + 1)}H400`).join('')}
      />
      <path strokeOpacity=".8" strokeWidth="1.5" d="M0 170H400M200 0V260" />
    </g>
  );
}

function Parabola() {
  const id = useId();
  const [a, setA] = useState(1);
  return (
    <div className={`${frame} bg-cobalt text-white`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[16px]">Drag to change the number. Watch the shape.</p>
        <KaTeXMath latex={`y=${a.toFixed(1)}x^2-1`} className="text-[20px]" />
      </div>
      <svg viewBox="0 0 400 260" className="min-h-0 w-full flex-1" role="img" aria-label={`Parabola with a equal to ${a.toFixed(1)}`}>
        <Grid stroke="#fff" />
        <path d={plot((x) => a * x * x - 1)} fill="none" stroke="#E4FF45" strokeWidth="5" strokeLinecap="round" />
        <circle cx="200" cy="210" r="7" fill="#fff" stroke="#0C1233" strokeWidth="3" />
      </svg>
      <label htmlFor={id} className="flex items-center gap-4 text-[16px]">
        <span className="w-20 shrink-0 tabular-nums">a = {a.toFixed(1)}</span>
        <input id={id} className="range" type="range" min="-2" max="2" step="0.1" value={a} onChange={(e) => setA(+e.target.value)} />
      </label>
    </div>
  );
}

function MarkScheme() {
  const rows = [
    ['x^2-5x+6=0', 'question', ''],
    ['(x-2)(x-3)=0', 'factorise', 'M1'],
    ['x-2=0\\ \\text{ or }\\ x-3=0', 'equate each factor', 'M1'],
    ['x=2,\\quad x=3', 'both answers', 'A1'],
  ];
  return (
    <div className={`${frame} squared bg-white text-ink`}>
      <p className="text-[16px] text-ink-soft">Every line of working is worth something.</p>
      <div className="grid gap-5 sm:gap-7">
        {rows.map(([latex, note, mark]) => (
          <div key={note} className="flex items-center justify-between gap-3">
            <div>
              <KaTeXMath latex={latex} className="text-[17px] sm:text-[23px]" />
              <p className="text-[14px] text-ink-soft">{note}</p>
            </div>
            {mark && (
              <span className="font-hand flex items-center gap-2 text-[34px] text-pen-red">
                <PenTick className="h-7 w-8" /> {mark}
              </span>
            )}
          </div>
        ))}
      </div>
      <p className="font-hand text-[34px] text-pen-red">3/3, method shown. Well done!</p>
    </div>
  );
}

function AreaStrips() {
  const id = useId();
  const [n, setN] = useState(6);
  const f = (x: number) => 3.4 - 0.17 * (x - 0.5) ** 2 + 0.35 * Math.sin(x * 1.6);
  const width = 8 / n;
  return (
    <div className={`${frame} bg-ink text-white`}>
      <p className="text-[16px]">More strips, better area. That is integration.</p>
      <svg viewBox="0 0 400 260" className="min-h-0 w-full flex-1" role="img" aria-label={`Area under a curve split into ${n} strips`}>
        <Grid stroke="#fff" />
        {Array.from({ length: n }, (_, i) => {
          const x = -4 + i * width;
          const h = Math.max(0, f(x + width / 2)) * 40;
          return <rect key={i} x={200 + x * 40} y={170 - h} width={width * 40} height={h} fill="#2340F0" stroke="#0C1233" strokeWidth={n > 24 ? 0.6 : 2} />;
        })}
        <path d={plot(f, -4.6, 4.6)} fill="none" stroke="#E4FF45" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <label htmlFor={id} className="flex items-center gap-4 text-[16px]">
        <span className="w-20 shrink-0 tabular-nums">{n} strips</span>
        <input id={id} className="range" type="range" min="2" max="48" value={n} onChange={(e) => setN(+e.target.value)} />
      </label>
    </div>
  );
}

function Specification() {
  return (
    <div className={`${frame} bg-highlighter text-ink`}>
      <p className="text-[16px]">One lesson plan per specification.</p>
      <ul className="font-display grid gap-1 text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.06]">
        {['Edexcel', 'AQA', 'OCR', 'Cambridge (CAIE)', 'US Common Core', 'College Board'].map((board) => (
          <li key={board} className="flex items-center gap-4">
            <PenTick className="h-7 w-8 shrink-0" />
            {board}
          </li>
        ))}
      </ul>
      <span />
    </div>
  );
}

function Resources() {
  const sheets = [
    ['PDF revision notes', 'left-[7%] top-[8%] -rotate-6 bg-highlighter'],
    ['Annotated worked solutions', 'right-[7%] top-[12%] rotate-3 bg-white'],
    ['Recorded replays', 'left-[10%] top-[48%] rotate-2 bg-white'],
    ['Auto-graded quizzes', 'right-[8%] top-[52%] -rotate-[5deg] bg-highlighter'],
  ];
  return (
    <div className="relative h-full w-full overflow-hidden bg-cobalt">
      {sheets.map(([title, place]) => (
        <div key={title} className={`squared absolute flex h-[42%] w-[44%] flex-col justify-between rounded-md p-4 text-ink sm:p-6 ${place}`}>
          <p className="font-display text-[clamp(1.1rem,1.9vw,1.7rem)] leading-tight">{title}</p>
          <svg viewBox="0 0 160 44" className="w-4/5" fill="none" stroke="#2340F0" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
            <path d="M3 5H150M3 22H118M3 39H136" />
          </svg>
        </div>
      ))}
    </div>
  );
}

function ParentReport() {
  const lines: [string, number[], string][] = [
    ['Topic mastery', [42, 55, 63, 78], '#2340F0'],
    ['Mock exams', [35, 44, 58, 70], '#E02F3C'],
    ['Speed', [28, 36, 41, 60], '#0C1233'],
  ];
  return (
    <div className={`${frame} squared bg-paper-2 text-ink`}>
      <div className="flex flex-wrap justify-between gap-2 text-[16px]">
        <p className="font-semibold">Parent update</p>
        <p className="text-ink-soft">Example report</p>
      </div>
      <svg viewBox="0 0 400 260" className="min-h-0 w-full flex-1" role="img" aria-label="Example report: mastery, mock scores and speed rising over eight weeks">
        <path d="M30 10V220H390" fill="none" stroke="#0C1233" strokeWidth="2" />
        {lines.map(([name, values, colour]) => (
          <g key={name}>
            <polyline points={values.map((v, i) => `${50 + i * 72},${220 - v * 2.4}`).join(' ')} fill="none" stroke={colour} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {values.map((v, i) => <circle key={i} cx={50 + i * 72} cy={220 - v * 2.4} r="5" fill="#fff" stroke={colour} strokeWidth="3" />)}
            <text x="277" y={225 - values[3] * 2.4} fontSize="14" fontWeight="600" fill={colour}>{name}</text>
          </g>
        ))}
        {[2, 4, 6, 8].map((w, i) => <text key={w} x={50 + i * 72} y="242" fontSize="13" textAnchor="middle" fill="#3C4364">Week {w}</text>)}
      </svg>
    </div>
  );
}

export const METHOD_VISUALS = [Parabola, MarkScheme, AreaStrips, Specification, Resources, ParentReport];
