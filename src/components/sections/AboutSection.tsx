import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calculator,
  Compass,
  GraduationCap,
  Laptop,
  PenTool,
  Video,
} from 'lucide-react';
import content from '../../data/content.json';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { Modal } from '../ui/Modal';

interface AboutSectionProps {
  onBookClick: () => void;
}

type DegreeItem = (typeof content.about.degrees)[number];

const STACK_ICONS = [Video, Video, Calculator, Compass, PenTool, Laptop];

export function AboutSection({ onBookClick }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedDegree, setSelectedDegree] = useState<DegreeItem | null>(null);
  const [counts, setCounts] = useState<number[]>(content.about.counters.map(() => 0));
  const [barsFilled, setBarsFilled] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();

      if (reduced) {
        setCounts(content.about.counters.map((c) => c.value));
        setBarsFilled(true);
        return;
      }

      // Count up stats once
      const counterTrigger = {
        trigger: '.about-counters',
        start: 'top 85%',
        once: true,
        onEnter: () => {
          content.about.counters.forEach((counter, idx) => {
            const obj = { val: 0 };
            gsap.to(obj, {
              val: counter.value,
              duration: 1.5,
              ease: 'power1.out',
              onUpdate: () => {
                setCounts((prev) => {
                  const next = [...prev];
                  next[idx] = Math.round(obj.val);
                  return next;
                });
              },
            });
          });
        },
      };

      gsap.to({}, { scrollTrigger: counterTrigger });

      gsap.to(
        {},
        {
          scrollTrigger: {
            trigger: '.about-skills',
            start: 'top 85%',
            once: true,
            onEnter: () => setBarsFilled(true),
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-pad bg-paper"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        {/* Top 2-col mentor profile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Portrait with rotating circular badge */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-start">
            <div className="relative w-full max-w-[400px]">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-line bg-paper-2 shadow-[0_24px_54px_-22px_rgba(14,17,22,0.22)]">
                <img
                  src={content.brand.portraitUrl}
                  alt={content.brand.portraitAlt}
                  width={400}
                  height={500}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              {/* Rotating circular SVG badge */}
              <div
                aria-hidden="true"
                className="absolute -bottom-6 -right-4 sm:-right-7 h-28 w-28 sm:h-32 sm:w-32 rounded-full bg-white border border-line shadow-lg flex items-center justify-center p-1.5"
              >
                <svg viewBox="0 0 120 120" className="h-full w-full animate-slow-spin">
                  <defs>
                    <path
                      id="badgeCircle"
                      d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                    />
                  </defs>
                  <text className="fill-ink font-mono text-[9.5px] font-medium uppercase tracking-[0.16em]">
                    <textPath href="#badgeCircle">
                      BS 2024 · MPhil 2026 · GCU LAHORE ·
                    </textPath>
                  </text>
                </svg>
                <GraduationCap className="absolute w-6 h-6 text-cobalt" />
              </div>
            </div>
          </div>

          {/* Right Bio & Counters */}
          <div className="lg:col-span-7 space-y-6">
            <p className="mono-label text-muted">Meet Your Mentor</p>
            <h2 className="h2-editorial text-ink">
              Hi, I&rsquo;m <em className="italic highlight-swipe is-active">Hamza.</em>
            </h2>

            <div className="space-y-4 text-[17px] leading-[1.65] text-ink-soft max-w-[60ch]">
              {content.about.bioParagraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {/* Language tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="mono-label text-[11px] text-muted mr-1">Languages:</span>
              {content.about.languages.map((lang) => (
                <span
                  key={lang}
                  className="inline-flex items-center px-3.5 py-1 rounded-full bg-paper-2 border border-line text-[13px] font-medium text-ink"
                >
                  {lang}
                </span>
              ))}
            </div>

            {/* 3 Animated Counters */}
            <div className="about-counters grid grid-cols-3 gap-4 pt-6 border-t border-line">
              {content.about.counters.map((counter, idx) => (
                <div key={counter.label}>
                  <div className="font-display text-4xl sm:text-5xl text-ink tabular-nums leading-none">
                    {counts[idx]}
                    {counter.suffix}
                  </div>
                  <div className="mono-label text-[11px] text-muted mt-2">
                    {counter.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Credentials Bento */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
          {/* 2 Degree cards (clickable lightbox) */}
          {content.about.degrees.map((degree) => (
            <button
              key={degree.id}
              type="button"
              onClick={() => setSelectedDegree(degree)}
              className="lg:col-span-3 editorial-card editorial-card-hover p-6 text-left flex flex-col justify-between gap-6 cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="h-10 w-10 rounded-xl bg-paper-2 border border-line flex items-center justify-center text-cobalt">
                  <Award className="w-5 h-5" />
                </span>
                <span className="font-mono text-[12px] text-muted tabular-nums">
                  {degree.year}
                </span>
              </div>

              <div>
                <h3 className="font-display text-[26px] leading-tight text-ink">
                  {degree.title}
                </h3>
                <p className="text-[14px] text-ink-soft mt-1">{degree.institution}</p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cobalt group-hover:underline">
                <span>View credential</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}

          {/* Skills card with animated bars */}
          <div className="about-skills lg:col-span-3 editorial-card p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="mono-label text-[11px] text-muted">Core Strengths</span>
              <h3 className="font-display text-[26px] leading-tight text-ink mt-1">
                Pedagogy &amp; Rubrics
              </h3>
            </div>

            <div className="space-y-3">
              {content.about.skills.map((skill) => (
                <div key={skill.name} className="space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-ink-soft">{skill.name}</span>
                    <span className="font-mono text-[11px] text-ink tabular-nums">
                      {skill.value}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-paper-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cobalt transition-all duration-1000 ease-out"
                      style={{ width: barsFilled ? `${skill.value}%` : '0%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tech stack card */}
          <div className="lg:col-span-3 editorial-card p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="mono-label text-[11px] text-muted">Classroom Stack</span>
              <h3 className="font-display text-[26px] leading-tight text-ink mt-1">
                Built for Online Clarity
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {content.about.stack.map((tool, idx) => {
                const Icon = STACK_ICONS[idx % STACK_ICONS.length];
                return (
                  <div
                    key={tool}
                    className="flex items-center gap-2 rounded-xl bg-paper border border-line px-3 py-2 text-[13px] text-ink"
                  >
                    <Icon className="w-4 h-4 text-cobalt shrink-0" />
                    <span className="truncate">{tool}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Repeated primary CTA after Mentor */}
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={onBookClick}
            className="btn-primary cursor-pointer"
          >
            <span>Book Free 30-Min Trial</span>
            <ArrowRight className="w-4 h-4 btn-arrow" />
          </button>
        </div>
      </div>

      {/* Degree Lightbox Modal */}
      <Modal
        isOpen={Boolean(selectedDegree)}
        onClose={() => setSelectedDegree(null)}
        title={selectedDegree?.title ?? 'Academic Credential'}
      >
        {selectedDegree && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mono-label text-[11px] text-muted">
              <span>{selectedDegree.institution}</span>
              <span>·</span>
              <span>Class of {selectedDegree.year}</span>
            </div>
            <div className="rounded-[16px] bg-paper border border-line p-6 text-center space-y-2">
              <GraduationCap className="w-10 h-10 text-cobalt mx-auto" />
              <p className="font-display text-2xl text-ink">
                {selectedDegree.title}
              </p>
              <p className="text-[14px] text-ink-soft max-w-md mx-auto">
                {selectedDegree.summary}
              </p>
            </div>
            <p className="text-[13px] text-coral font-mono">
              {selectedDegree.statusNote}
            </p>
          </div>
        )}
      </Modal>
    </section>
  );
}
