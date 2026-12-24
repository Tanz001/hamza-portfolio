import {
  Calculator,
  Compass,
  GraduationCap,
  Languages,
  Laptop,
  PenTool,
  UserRound,
  Video,
} from 'lucide-react';
import content from '../../data/content.json';

const STACK_ICONS = [PenTool, Calculator, Compass, Video, Laptop];

export function FacultySection() {
  const rows = [
    { label: 'Name', value: content.faculty.name, icon: UserRound },
    { label: 'Role', value: content.faculty.role, icon: GraduationCap },
    { label: 'Qualifications', value: content.faculty.qualifications, icon: GraduationCap },
    { label: 'Experience', value: content.faculty.experience, icon: GraduationCap },
    { label: 'Languages', value: content.faculty.languages, icon: Languages },
  ];

  return (
    <section id="faculty" className="section-pad bg-paper-2 border-y border-line">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <h2 className="h2-editorial text-ink">{content.faculty.heading}</h2>
            <p className="text-[16px] text-ink-soft mt-4 max-w-[36ch]">
              One lead educator, one consistent classroom — from the first diagnostic to exam week.
            </p>
          </div>

          <div className="lg:col-span-8 editorial-card p-6 sm:p-8">
            <dl className="divide-y divide-line">
              {rows.map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 py-4 first:pt-0"
                  >
                    <dt className="sm:col-span-4 inline-flex items-center gap-2 text-[14px] font-medium text-ink">
                      <Icon className="w-4 h-4 text-cobalt shrink-0" />
                      {row.label}
                    </dt>
                    <dd className="sm:col-span-8 text-[15px] text-ink-soft leading-relaxed">
                      {row.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="pt-5 mt-2 border-t border-line">
              <p className="text-[14px] font-medium text-ink mb-3">Classroom tech stack</p>
              <div className="flex flex-wrap gap-2">
                {content.faculty.stack.map((tool, idx) => {
                  const Icon = STACK_ICONS[idx % STACK_ICONS.length];
                  return (
                    <span
                      key={tool}
                      className="inline-flex items-center gap-2 rounded-full bg-paper border border-line px-3.5 py-2 text-[13px] text-ink"
                    >
                      <Icon className="w-4 h-4 text-cobalt" />
                      {tool}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
