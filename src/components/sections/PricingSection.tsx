import { useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import pricingData from '../../data/pricing.json';
import { useReveal } from '../../hooks/useReveal';

interface PricingSectionProps {
  onSelectPlan: (planName: string) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const [currency, setCurrency] = useState<'USD' | 'PKR'>('USD');
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  const [hourly, ...monthly] = pricingData.plans;
  const price = (plan: (typeof pricingData.plans)[number]) =>
    (currency === 'USD' ? plan.priceUsd : plan.pricePkr).replace(/ \/ (month|hr)$/, '');

  return (
    <section id="pricing" ref={ref} className="section-pad bg-white">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 data-split className="h2-editorial max-w-[11em]">Clear prices, by the month or the hour</h2>
            <p data-rise className="mt-5 text-[17px] text-ink-soft">{pricingData.reassurance}</p>
          </div>
          <div role="group" aria-label="Pricing currency" className="inline-flex rounded-full bg-paper-2 p-1.5">
            {(['USD', 'PKR'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                aria-pressed={currency === curr}
                onClick={() => setCurrency(curr)}
                className={`h-11 rounded-full px-6 text-[15px] font-semibold transition-colors ${currency === curr ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-0 lg:pt-5">
          {monthly.map((plan, i) => (
            <article
              key={plan.id}
              data-rise
              className={`flex flex-col p-7 sm:p-9 ${
                plan.featured
                  ? 'relative z-10 rounded-2xl bg-cobalt text-white lg:-my-5 lg:py-14'
                  : `rounded-2xl bg-paper-2 ${i === 0 ? 'lg:rounded-r-none' : 'lg:rounded-l-none'}`
              }`}
            >
              <h3 className="font-display text-[clamp(1.6rem,2.2vw,2rem)] leading-tight">{plan.name}</h3>
              <p className={`mt-2 min-h-[3em] text-[15px] ${plan.featured ? 'text-white/85' : 'text-ink-soft'}`}>{plan.target}</p>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
                <span key={currency} className="font-display text-[clamp(2.6rem,4.6vw,4.4rem)] leading-none tabular-nums">{price(plan)}</span>
                <span className="text-[16px]">a month</span>
              </p>
              <ul className="mt-8 grid gap-3.5 text-[16px]">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex gap-3">
                    <Check className={`mt-0.5 h-5 w-5 shrink-0 ${plan.featured ? 'text-highlighter' : 'text-cobalt'}`} strokeWidth={3} />
                    {feat}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-10">
                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.name)}
                  aria-label={`Choose ${plan.name}`}
                  className={`btn-primary w-full ${plan.featured ? 'btn-mark' : 'bg-ink hover:bg-cobalt'}`}
                >
                  Choose this plan <ArrowRight className="btn-arrow h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <article data-rise className="mt-4 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 rounded-2xl border-2 lg:flex-nowrap border-ink p-7 sm:px-9 lg:mt-10">
          <div>
            <h3 className="font-display text-[clamp(1.6rem,2.2vw,2rem)] leading-tight">{hourly.name}</h3>
            <p className="mt-1 max-w-[52ch] text-[16px] text-ink-soft">{hourly.cadence}. {hourly.included}. {hourly.target}.</p>
          </div>
          <p className="flex shrink-0 items-baseline gap-x-2 max-sm:flex-wrap">
            <span className="font-display text-[clamp(2rem,3vw,2.8rem)] leading-none tabular-nums">{price(hourly)}</span>
            <span className="text-[16px]">an hour</span>
          </p>
          <button type="button" onClick={() => onSelectPlan(hourly.name)} className="btn-secondary">
            Book by the hour
          </button>
        </article>
      </div>
    </section>
  );
}
