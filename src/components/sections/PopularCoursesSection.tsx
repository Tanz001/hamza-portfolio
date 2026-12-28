import { useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { popularCourses as data } from '../../data/site';
import { useReveal } from '../../hooks/useReveal';

interface PopularCoursesSectionProps {
  onSelectPlan: (planName: string) => void;
}

export function PopularCoursesSection({ onSelectPlan }: PopularCoursesSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState(data.categories[0].id);
  const active = data.categories.find((c) => c.id === activeId)!;
  useReveal(ref);

  return (
    <section id="popular-courses" ref={ref} className="section-pad bg-paper-2">
      <div className="wrap">
        <h2 data-split className="h2-editorial">Popular courses</h2>

        <div role="group" aria-label="Course type" className="mt-8 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {data.categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === activeId}
              onClick={() => setActiveId(c.id)}
              className={`h-12 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-colors ${c.id === activeId ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-highlighter'}`}
            >
              {c.tab}
            </button>
          ))}
        </div>

        <div aria-live="polite" className="mt-9">
          <h3 className="font-display text-[clamp(1.6rem,2.8vw,2.4rem)] leading-tight">{active.title}</h3>
          <p className="mt-3 max-w-[64ch] text-[17px] leading-relaxed text-ink-soft">{active.intro}</p>

          <div key={active.id} className="mt-8 grid gap-4 md:grid-cols-2 lg:gap-5">
            {active.courses.map((course, i) => (
              <article key={course.id} className="course-in flex flex-col rounded-2xl bg-white p-6 sm:p-8" style={{ animationDelay: `${i * 70}ms` }}>
                <p className="text-[15px] text-ink-soft">{course.level}</p>
                <h4 className="font-display mt-1 text-[clamp(1.5rem,2.3vw,2rem)] leading-[1.08]">{course.name}</h4>
                <p className="mt-4 text-[16px]"><strong className="font-semibold">{course.duration}</strong>, {course.classes}</p>
                <ul className="mb-7 mt-4 grid gap-2.5 text-[16px] text-ink-soft">
                  {course.covers.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-cobalt" strokeWidth={3} />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
                  <p>
                    <span className="font-display block text-[clamp(2.4rem,3.6vw,3.2rem)] leading-none">{course.usd}</span>
                    <span className="mt-1 block text-[15px] text-ink-soft">{course.pkr}, fixed price</span>
                  </p>
                  <button
                    type="button"
                    aria-label={`Book ${course.name}`}
                    onClick={() => onSelectPlan(`${course.name} (${course.duration}, ${course.usd})`)}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-cobalt px-6 text-[15px] font-semibold text-white transition-colors hover:bg-ink"
                  >
                    Book now <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
