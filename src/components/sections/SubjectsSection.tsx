import { useRef, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import coursesData from '../../data/courses.json';
import { useReveal } from '../../hooks/useReveal';

interface SubjectsSectionProps {
  onSeeCourses: () => void;
}

export function SubjectsSection({ onSeeCourses }: SubjectsSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(coursesData.curricula[0].id);
  useReveal(ref);

  return (
    <section id="subjects" ref={ref} className="section-pad bg-white">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 data-split className="h2-editorial max-w-[11em]">Find your syllabus</h2>
          <button type="button" data-rise onClick={onSeeCourses} className="group flex items-center gap-2 py-2 text-[16px] font-semibold text-cobalt">
            See the flagship programmes
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="mt-10 border-b-2 border-ink lg:mt-14">
          {coursesData.curricula.map((row) => {
            const isOpen = open === row.id;
            return (
              <div key={row.id} data-rise className="border-t-2 border-ink">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`syllabus-${row.id}`}
                    onClick={() => setOpen(isOpen ? null : row.id)}
                    className="group relative flex w-full items-center justify-between gap-5 py-6 text-left lg:py-8"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 origin-left bg-highlighter transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                    <span className="relative grid flex-1 gap-1 pl-4 lg:grid-cols-[1.7fr_1fr] lg:items-center lg:gap-8 lg:pl-6">
                      <span className="font-display text-[clamp(1.6rem,3.5vw,3.1rem)] leading-[1.05]">{row.region}</span>
                      <span className="text-[16px] lg:text-[18px]">{row.levels}</span>
                    </span>
                    <Plus className={`relative mr-4 h-7 w-7 shrink-0 transition-transform duration-500 lg:mr-6 ${isOpen ? 'rotate-45' : ''}`} />
                  </button>
                </h3>
                <div
                  id={`syllabus-${row.id}`}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <ul className="grid gap-x-10 gap-y-5 px-4 py-8 sm:grid-cols-2 lg:grid-cols-3 lg:px-6 lg:py-10">
                      {row.summary.replace(/\.$/, '').split(' | ').map((item) => (
                        <li key={item} className="text-[17px] leading-relaxed text-ink-soft lg:text-[18px]">{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
