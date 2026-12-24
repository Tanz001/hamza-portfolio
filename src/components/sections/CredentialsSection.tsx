import { Award } from 'lucide-react';
import content from '../../data/content.json';

export function CredentialsSection() {
  return (
    <section id="credentials" className="section-pad bg-paper-2 border-y border-line">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <h2 className="h2-editorial text-ink mb-10">{content.credentials.heading}</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {content.credentials.items.map((item) => (
            <article key={item.id} className="editorial-card p-7 flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <span className="h-10 w-10 rounded-xl bg-paper border border-line flex items-center justify-center text-cobalt">
                  <Award className="w-5 h-5" />
                </span>
                <span className="font-mono text-[12px] text-muted tabular-nums">
                  {item.year}
                </span>
              </div>
              <div>
                <h3 className="font-display text-[28px] leading-tight text-ink">
                  {item.title}
                </h3>
                <p className="text-[14px] text-ink-soft mt-2">{item.institution}</p>
                <p className="text-[15px] leading-relaxed text-ink-soft mt-4">
                  {item.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
