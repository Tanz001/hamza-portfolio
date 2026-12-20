import content from '../../data/content.json';

export function TrustStrip() {
  return (
    <section
      aria-label="Exam boards and curricula"
      className="bg-paper-2 border-y border-line min-h-[96px] flex items-center py-6"
    >
      <div className="mx-auto max-w-[1240px] w-full px-5 sm:px-6 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
        <span className="mono-label text-muted shrink-0 whitespace-nowrap">
          {content.trustStrip.label}
        </span>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] sm:text-[15px] font-medium text-ink-soft">
          {content.trustStrip.boards.map((board, index) => (
            <span key={board} className="inline-flex items-center gap-4 whitespace-nowrap">
              <span className="text-ink">{board}</span>
              {index < content.trustStrip.boards.length - 1 && (
                <span aria-hidden="true" className="h-4 w-px bg-line" />
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
