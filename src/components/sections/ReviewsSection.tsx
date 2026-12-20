import { Star } from 'lucide-react';
import reviewsData from '../../data/reviews.json';

export function ReviewsSection() {
  return (
    <section
      id="reviews"
      className="section-pad bg-paper-2 border-y border-line"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-[680px]">
            <p className="mono-label text-muted mb-4">Reviews &amp; Outcomes</p>
            <h2 className="h2-editorial text-ink">
              What parents and students{' '}
              <em className="italic highlight-swipe is-active">say.</em>
            </h2>
          </div>

          <p className="text-[13px] text-ink-soft rounded-xl bg-white border border-line px-4 py-2.5 max-w-[380px]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-coral block mb-0.5">
              Placeholder Data Notice
            </span>
            {reviewsData.placeholderNotice}
          </p>
        </div>

        {/* 3-col masonry layout */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-5 space-y-5">
          {reviewsData.items.map((review) => (
            <article
              key={review.id}
              className="break-inside-avoid editorial-card editorial-card-hover p-6 sm:p-7 space-y-5"
            >
              {/* 5 Highlighter-yellow outline stars */}
              <div className="flex items-center justify-between gap-3">
                <div
                  className="flex items-center gap-1"
                  aria-label={`${review.stars} out of 5 stars`}
                >
                  {Array.from({ length: review.stars }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-[#C9A000] fill-highlighter/35 stroke-[2]"
                    />
                  ))}
                </div>
                <span className="mono-label text-[10px] text-muted">
                  {review.flag} · {review.country}
                </span>
              </div>

              <blockquote className="text-[16px] leading-[1.6] text-ink">
                &ldquo;{review.quote}&rdquo;
              </blockquote>

              <div className="pt-4 border-t border-line/80 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-ink">
                    {review.author}
                  </div>
                  <div className="text-[13px] text-muted">{review.role}</div>
                </div>
                <span className="mono-label text-[10px] text-cobalt">
                  {review.result}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
