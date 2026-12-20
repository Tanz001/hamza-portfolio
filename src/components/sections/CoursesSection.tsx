import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import coursesData from '../../data/courses.json';
import { Modal } from '../ui/Modal';

interface CoursesSectionProps {
  onSelectPlan: (planName: string) => void;
}

type CourseItem = (typeof coursesData.tabs)[number]['courses'][number];

export function CoursesSection({ onSelectPlan }: CoursesSectionProps) {
  const [activeTabIdx, setActiveTabIdx] = useState(1); // Start on Cambridge
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);

  const activeTab = coursesData.tabs[activeTabIdx];

  return (
    <section id="courses" className="section-pad bg-paper">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 md:mb-12">
          <div className="max-w-[700px]">
            <p className="mono-label text-muted mb-4">Courses &amp; Curricula</p>
            <h2 className="h2-editorial text-ink">
              Pick your curriculum.{' '}
              <em className="italic highlight-swipe is-active">We&rsquo;ll map the rest.</em>
            </h2>
          </div>

          {/* Sliding Pill Tabs */}
          <div
            role="tablist"
            aria-label="Curriculum selector"
            className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1.5 rounded-full bg-paper-2 border border-line w-fit"
          >
            {coursesData.tabs.map((tab, idx) => {
              const isActive = idx === activeTabIdx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTabIdx(idx)}
                  className={`px-4 py-2 rounded-full text-[13px] sm:text-[14px] font-medium whitespace-nowrap shrink-0 transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-ink text-white shadow-sm'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active curriculum course cards */}
        <div
          key={activeTab.id}
          role="tabpanel"
          className={`grid grid-cols-1 gap-6 ${
            activeTab.courses.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
          }`}
        >
          {activeTab.courses.map((course) => (
            <article
              key={course.id}
              className="editorial-card editorial-card-hover p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4 text-[12px] font-mono text-muted">
                  <span>{course.codes}</span>
                  <span className="text-ink-soft">{course.duration}</span>
                </div>

                <h3 className="font-display text-[30px] leading-[1.08] text-ink mb-4">
                  {course.name}
                </h3>

                <ul className="space-y-2.5 text-[15px] text-ink-soft">
                  {course.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-mint shrink-0 mt-1" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-line flex items-center justify-between gap-4">
                <span className="text-[13px] font-medium text-ink-soft">
                  {course.outcome}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(course)}
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-cobalt hover:text-cobalt-dark whitespace-nowrap shrink-0 cursor-pointer group"
                >
                  <span>Details</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Bundles Row */}
        <div className="mt-14 pt-10 border-t border-line">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="mono-label text-muted">Bundles</p>
              <h3 className="font-display text-3xl text-ink mt-1">
                Full-syllabus tracks with built-in past papers
              </h3>
            </div>
            <p className="text-[13px] text-muted">
              Course names &amp; discounts are placeholders pending confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {coursesData.bundles.map((bundle) => (
              <article
                key={bundle.id}
                className="rounded-[20px] bg-paper-2 border border-line p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="mono-label text-[11px] text-coral mb-2">
                    {bundle.saveTag}
                  </div>
                  <h4 className="font-display text-[26px] leading-tight text-ink">
                    {bundle.name}
                  </h4>
                  <p className="text-[14px] text-ink-soft mt-2">
                    {bundle.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(bundle.planParam)}
                  className="inline-flex items-center justify-between w-full h-11 px-4 rounded-full bg-white border border-line text-[14px] font-medium text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors cursor-pointer"
                >
                  <span>Enroll in Bundle</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Course Details Lightbox */}
      <Modal
        isOpen={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        title={selectedCourse?.name ?? 'Course Details'}
      >
        {selectedCourse && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 mono-label text-[11px] text-muted">
              <span>{selectedCourse.codes}</span>
              <span>·</span>
              <span>Typical Duration: {selectedCourse.duration}</span>
              <span>·</span>
              <span className="text-coral">Placeholder syllabus summary</span>
            </div>

            <div className="rounded-[16px] bg-paper border border-line p-5">
              <p className="mono-label text-[11px] text-ink mb-3">What&rsquo;s Covered</p>
              <ul className="space-y-2.5 text-[15px] text-ink-soft">
                {selectedCourse.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-mint shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-[14px] text-ink-soft">
              Every enrolled student receives weekly examiner-annotated PDFs, recorded replays, and parent progress updates inside the Student LMS portal.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const name = selectedCourse.name;
                  setSelectedCourse(null);
                  onSelectPlan(name);
                }}
                className="btn-primary cursor-pointer"
              >
                <span>Book Free Trial for This Course</span>
                <ArrowRight className="w-4 h-4 btn-arrow" />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
