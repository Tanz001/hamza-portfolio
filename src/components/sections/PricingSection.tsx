import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import pricingData from '../../data/pricing.json';

interface PricingSectionProps {
  onSelectPlan: (planName: string) => void;
  onBookClick: () => void;
}

export function PricingSection({ onSelectPlan, onBookClick }: PricingSectionProps) {
  const [currency, setCurrency] = useState<'USD' | 'PKR'>('USD');
  const rate = pricingData.currency.usdToPkrRate;

  const formatMoney = (usd: number) => {
    if (currency === 'USD') return `$${usd}`;
    const pkr = Math.round((usd * rate) / 100) * 100;
    return `Rs ${pkr.toLocaleString('en-US')}`;
  };

  return (
    <section id="pricing" className="section-pad bg-paper">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-[660px]">
            <p className="mono-label text-muted mb-4">Transparent Tuition</p>
            <h2 className="h2-editorial text-ink">
              Simple pricing.{' '}
              <em className="italic highlight-swipe is-active">No lock-in.</em>
            </h2>
          </div>

          {/* USD / PKR Currency Toggle */}
          <div className="flex items-center gap-3">
            <span className="mono-label text-[11px] text-muted">Currency</span>
            <div
              role="group"
              aria-label="Pricing currency"
              className="inline-flex items-center p-1 rounded-full bg-paper-2 border border-line"
            >
              {(['USD', 'PKR'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-mono font-medium transition-colors cursor-pointer ${
                    currency === curr
                      ? 'bg-ink text-white'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {pricingData.plans.map((plan) => {
            const isPopular = plan.featured;
            return (
              <article
                key={plan.id}
                className={`rounded-[20px] bg-white p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-300 hover:-translate-y-1 ${
                  isPopular
                    ? 'border-2 border-cobalt shadow-[0_22px_48px_-18px_rgba(43,75,255,0.28)] lg:-my-2 lg:py-9'
                    : 'border border-line shadow-[var(--shadow-card)]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 min-h-[22px]">
                    <span className="mono-label text-[11px] text-ink-soft">
                      {plan.cadence}
                    </span>
                    {isPopular && (
                      <span className="rounded-full bg-cobalt text-white mono-label text-[9px] px-2.5 py-1 whitespace-nowrap">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-[30px] leading-tight text-ink">
                      {plan.name}
                    </h3>
                    {plan.isPlaceholder && !isPopular && (
                      <span className="mono-label text-[10px] text-muted">
                        Suggested name (editable)
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 pt-1">
                    <span className="font-display text-[40px] sm:text-[44px] leading-none text-ink tabular-nums transition-opacity duration-200">
                      {plan.priceMinUsd && plan.priceMaxUsd
                        ? `${formatMoney(plan.priceMinUsd)}–${formatMoney(plan.priceMaxUsd)}`
                        : formatMoney(plan.priceUsd ?? 0)}
                    </span>
                    <span className="text-[14px] text-muted">{plan.period}</span>
                  </div>

                  <p className="text-[14px] leading-relaxed text-ink-soft">
                    {plan.description}
                  </p>

                  <ul className="space-y-2.5 pt-3 border-t border-line/80 text-[14px] text-ink-soft">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-mint shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.name)}
                  className={`inline-flex items-center justify-center gap-2 h-12 px-5 rounded-full font-medium text-[14px] transition-colors cursor-pointer whitespace-nowrap ${
                    isPopular
                      ? 'bg-cobalt text-white hover:bg-cobalt-dark'
                      : 'border border-ink text-ink hover:bg-ink hover:text-white'
                  }`}
                >
                  <span>Select Plan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>

        {/* Reassurance line + CTA */}
        <div className="mt-10 flex flex-col items-center gap-5 text-center">
          <p className="text-[15px] text-ink-soft">
            {pricingData.reassurance}{' '}
            <span className="text-muted text-[13px] font-mono">
              (PKR rate: 1 USD = {rate} PKR · editable in config)
            </span>
          </p>
          <button
            type="button"
            onClick={onBookClick}
            className="btn-primary cursor-pointer"
          >
            <span>Start With Free Diagnostic</span>
            <ArrowRight className="w-4 h-4 btn-arrow" />
          </button>
        </div>
      </div>
    </section>
  );
}
