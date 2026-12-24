import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import vaultData from '../../data/vault.json';
import { useReveal } from '../../hooks/useReveal';
import { gsap, preparePenPaths, prefersReducedMotion } from '../../lib/gsap';
import { KaTeXMath } from '../ui/KaTeXMath';
import { Modal } from '../ui/Modal';
import { PenCircle, PenCross, PenTick } from '../ui/RedPenMarks';

interface StudyVaultSectionProps {
  onBookClick: () => void;
}

type VideoItem = (typeof vaultData.videos)[number];
type MaterialItem = (typeof vaultData.materials)[number];
type Mode = 'student' | 'examiner';

const WORKING: Record<Mode, { latex: string; mark: string; note: string; ok: boolean }[]> = {
  student: [
    { latex: '(x - 3)^2 + 11', mark: '', note: '1 mark, p = 3', ok: true },
    { latex: '\\text{Minimum point: } (3,\\ 11)', mark: '', note: '3² never subtracted', ok: false },
  ],
  examiner: [
    { latex: '(x - 3)^2 - 3^2 + 11', mark: 'M1', note: 'subtract 3²', ok: true },
    { latex: '(x - 3)^2 + 2', mark: 'A1', note: 'exact form', ok: true },
    { latex: '\\text{Minimum point: } (3,\\ 2)', mark: 'B1', note: 'coordinates correct', ok: true },
  ],
};

/** Small drawings of the three handouts, in the same order as vault.json. */
function Handout({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 320 200" className="block w-full" aria-hidden="true">
      <g className="draw-shift draw-up">
        <path d="M50 24H270V240H50Z" fill="#fff" />
        <path d="M70 50H176" stroke="#0C1233" strokeWidth="7" strokeLinecap="round" />
        {kind === 'Assessment' &&
          [0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(70 ${76 + i * 30})`}>
              <rect width="18" height="18" rx="3" fill="none" stroke="#2340F0" strokeWidth="3" />
              {i !== 2 && <path d="M3 10l5 6L20-3" fill="none" stroke="#E02F3C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
              <path d={`M34 10H${[150, 118, 168, 132][i]}`} stroke="#C3CBF3" strokeWidth="6" strokeLinecap="round" />
            </g>
          ))}
        {kind === 'Worked solutions' && (
          <>
            <path d="M160 72V200" stroke="#C3CBF3" strokeWidth="3" />
            <path d="M70 82H140M70 106H126M70 130H144M70 154H118M70 178H134" stroke="#2340F0" strokeWidth="6" strokeLinecap="round" />
            <path d="M176 82H246M176 106H228" stroke="#C3CBF3" strokeWidth="6" strokeLinecap="round" />
            <rect x="174" y="126" width="80" height="46" rx="5" fill="#E4FF45" />
            <path d="M184 142H238M184 157H222" stroke="#0C1233" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        {kind === 'Quizzes' && (
          <>
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <circle key={`${r}${c}`} cx={82 + c * 30} cy={86 + r * 30} r="9" fill={[1, 3, 0, 2][r] === c ? '#0C1233' : 'none'} stroke="#0C1233" strokeWidth="3" />
              ))
            )}
            <circle cx="232" cy="92" r="22" fill="#E4FF45" stroke="#0C1233" strokeWidth="4" />
            <path d="M232 79V92L241 98" fill="none" stroke="#0C1233" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </g>
    </svg>
  );
}

export function StudyVaultSection({ onBookClick }: StudyVaultSectionProps) {
  const [mode, setMode] = useState<Mode>('student');
  const [seen, setSeen] = useState(false);
  const [shown, setShown] = useState<VideoItem>(vaultData.videos[1]);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [activeMaterial, setActiveMaterial] = useState<MaterialItem | null>(null);
  const ref = useRef<HTMLElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  useReveal(ref);

  // The pen only starts once the paper is on screen, and again on every switch.
  useEffect(() => {
    const el = paperRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!paperRef.current) return;
    const paths = preparePenPaths(paperRef.current);
    if (!seen || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(paths, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut', stagger: 0.28, delay: 0.25 });
      gsap.from('.pen-note', { opacity: 0, x: -10, duration: 0.4, stagger: 0.28, delay: 0.5 });
      gsap.from('.pen-score', { scale: 1.8, opacity: 0, rotate: -14, duration: 0.5, ease: 'back.out(1.6)', delay: 1.1 });
    }, paperRef);
    return () => ctx.revert();
  }, [mode, seen]);

  const examiner = mode === 'examiner';

  return (
    <section id="vault" ref={ref} className="bg-white">
      <div className="bg-[#D3222F] text-white">
        <div className="wrap section-pad grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-5">
            <h2 data-split className="h2-editorial">Same question. One line is worth two marks.</h2>
            <p data-rise className="mt-6 max-w-[42ch] text-[17px] leading-relaxed">
              {examiner
                ? 'Always write the −3² term explicitly. That single line secures M1 even if you mis-add at the end.'
                : 'The student remembers halving 6 to get 3, but forgets to subtract 3² = 9. Switch to the examiner’s version to see the step that earns the marks.'}
            </p>
            <div data-rise role="group" aria-label="Choose which working to view" className="mt-8 inline-flex rounded-full bg-[#9E121D] p-1.5">
              {(['student', 'examiner'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={`h-11 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold transition-colors sm:px-6 ${mode === m ? 'bg-white text-ink' : 'text-white hover:bg-white/15'}`}
                >
                  {m === 'student' ? 'Student attempt' : 'Full-mark answer'}
                </button>
              ))}
            </div>
          </div>

          <div data-rise className="lg:col-span-7">
            <div ref={paperRef} className="squared relative rounded-sm bg-white px-5 pb-8 pt-6 text-ink shadow-[0_28px_60px_-20px_rgba(60,0,6,0.6)] sm:px-10 sm:pb-10 lg:rotate-[1.4deg]">
              <div className="flex justify-between gap-4 text-[15px] text-ink-soft">
                <span>Cambridge 4024 / GCSE Higher</span>
                <span className="whitespace-nowrap">[3 marks]</span>
              </div>
              <p className="mt-4 text-[17px] leading-relaxed">
                Write <KaTeXMath latex="x^2 - 6x + 11" className="mx-0.5" /> in the form{' '}
                <KaTeXMath latex="(x - p)^2 + q" className="mx-0.5" />, then state the minimum point.
              </p>

              <div className="mt-7 grid min-h-[300px] content-start gap-6 sm:gap-7" aria-live="polite">
                {WORKING[mode].map((row, i, all) => (
                  <div key={mode + i} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <span className={`relative inline-block ${examiner && i === all.length - 1 ? 'px-5 py-2.5 sm:-ml-5' : ''}`}>
                      <KaTeXMath latex={row.latex} className="text-[19px] sm:text-[25px]" />
                      {examiner && i === all.length - 1 && <PenCircle className="absolute inset-0 h-full w-full" />}
                    </span>
                    <span className="flex items-center gap-2.5 text-pen-red">
                      {row.ok ? <PenTick className="h-7 w-8" /> : <PenCross className="h-6 w-6" />}
                      <span className="pen-note font-hand text-[25px] sm:text-[29px]">
                        {row.mark && <b>{row.mark} </b>}{row.note}
                      </span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <span key={mode} className="pen-score font-hand inline-block text-[64px] leading-none text-pen-red sm:text-[84px]">
                  {examiner ? '3/3' : '1/3'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap section-pad">
        <h2 data-split className="h2-editorial max-w-[12em]">Watch a lesson before you book one</h2>

        <div data-rise className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <button
            type="button"
            onClick={() => setActiveVideo(shown)}
            aria-label={`Open preview: ${shown.title}`}
            className="group relative aspect-video overflow-hidden rounded-2xl bg-ink lg:col-span-7"
          >
            {vaultData.videos.map((video) => (
              <img
                key={video.id}
                src={video.thumbnail}
                alt=""
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.04] ${video.id === 'vid-intro' ? 'object-[50%_16%]' : ''} ${video.id === shown.id ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
            <span className="absolute bottom-5 left-5 flex h-16 w-16 items-center justify-center rounded-full bg-highlighter text-ink transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
              <Play className="ml-1 h-7 w-7 fill-ink" />
            </span>
          </button>

          <ul className="flex flex-col justify-between lg:col-span-5">
            {vaultData.videos.map((video) => {
              const on = video.id === shown.id;
              return (
                <li key={video.id} className="border-t border-line last:border-b">
                  <button
                    type="button"
                    onMouseEnter={() => setShown(video)}
                    onFocus={() => setShown(video)}
                    onClick={() => {
                      setShown(video);
                      setActiveVideo(video);
                    }}
                    className="block w-full py-4 text-left lg:py-5"
                  >
                    <span className={`block text-[14px] transition-colors ${on ? 'text-cobalt' : 'text-muted'}`}>{video.topic}</span>
                    <span className={`mt-1 block text-[18px] font-semibold leading-snug transition-colors ${on ? 'text-ink' : 'text-ink-soft'}`}>
                      {video.title.replace(/^Demo \d: /, '')}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <h3 data-split className="font-display mt-[clamp(64px,8vw,112px)] text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">
          What lands in your folder after class
        </h3>
        <div className="mt-8 grid gap-8 md:grid-cols-3 md:gap-6">
          {vaultData.materials.map((item, i) => (
            <button key={item.id} type="button" data-rise onClick={() => setActiveMaterial(item)} className="group block text-left">
              <span className={`block overflow-hidden rounded-2xl ${['bg-paper-2', 'bg-cobalt', 'bg-ink'][i]}`}>
                <Handout kind={item.kind} />
              </span>
              <span className="mt-5 block text-[19px] font-semibold leading-snug group-hover:text-cobalt">{item.title}</span>
              <span className="mt-2 block text-[16px] leading-relaxed text-ink-soft">{item.detail}</span>
            </button>
          ))}
        </div>
      </div>

      <Modal
        isOpen={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        title={activeVideo?.title ?? 'Lesson preview'}
        maxWidthClass="max-w-3xl"
      >
        {activeVideo && (
          <div className="space-y-4">
            {activeVideo.youtubeId ? (
              <div className="aspect-video w-full overflow-hidden rounded-[16px] bg-ink">
                <iframe
                  title={activeVideo.title}
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-ink">
                <img
                  src={activeVideo.thumbnail}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-white">
                  <p className="font-display text-xl sm:text-3xl max-w-lg">
                    {activeVideo.title}
                  </p>
                  <p className="text-sm text-white/80 mt-3 max-w-md">
                    The full recording will be added here. Book a trial to see the same teaching live.
                  </p>
                </div>
              </div>
            )}
            <p className="text-[15px] text-ink-soft">{activeVideo.summary}</p>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(activeMaterial)}
        onClose={() => setActiveMaterial(null)}
        title={activeMaterial?.title ?? 'Study material'}
      >
        {activeMaterial && (
          <div className="space-y-4">
            <p className="text-[15px] text-ink-soft leading-relaxed">
              {activeMaterial.detail} Sample packs are shared during the free diagnostic so you can see the exact notes your child would receive.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveMaterial(null);
                onBookClick();
              }}
              className="btn-primary cursor-pointer"
            >
              <span>Request samples in the free trial</span>
              <ArrowRight className="w-4 h-4 btn-arrow" />
            </button>
          </div>
        )}
      </Modal>
    </section>
  );
}
