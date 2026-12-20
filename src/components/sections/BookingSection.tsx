import { useState, type FormEvent } from 'react';
import { ArrowRight, Calendar, Check, CheckCircle2, Clock, Globe2, MessageCircle } from 'lucide-react';
import content from '../../data/content.json';

interface BookingSectionProps {
  selectedPlan: string;
  onClearPlan: () => void;
}

const TIME_SLOTS = ['15:00', '16:30', '18:00', '19:30'];

export function BookingSection({ selectedPlan, onClearPlan }: BookingSectionProps) {
  const calendlyUrl =
    (import.meta.env.VITE_CALENDLY_URL as string | undefined) ||
    content.brand.calendlyUrl ||
    '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [curriculum, setCurriculum] = useState('Cambridge O-Level / IGCSE (4024)');
  const [timeZone, setTimeZone] = useState(content.booking.timeZones[0]);
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name or your child’s name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address so we can send the Zoom link.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const whatsappConfirmUrl = `https://wa.me/${content.brand.whatsappNumber}?text=${encodeURIComponent(
    `Hello Hamza, I just requested the Free 30-Min Diagnostic Trial.\nName: ${name}\nCurriculum: ${curriculum}\nTime Zone: ${timeZone}\nPreferred Time: ${preferredSlot}${selectedPlan ? `\nPlan Interest: ${selectedPlan}` : ''}`
  )}`;

  return (
    <section
      id="booking"
      className="relative section-pad bg-paper border-t border-line overflow-hidden"
    >
      {/* Graph-paper background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 graph-paper-bg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-paper to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 5 cols */}
          <div className="lg:col-span-5 space-y-6">
            <p className="mono-label text-cobalt">Free 30-Min Diagnostic</p>
            <h2 className="h2-editorial text-ink">
              Book your <em className="italic highlight-swipe is-active">free</em> diagnostic.
            </h2>

            <ul className="space-y-3.5 pt-2 text-[16px] text-ink-soft">
              {content.booking.checks.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="h-6 w-6 rounded-full bg-mint/15 text-mint flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Time zone selector chips */}
            <div className="pt-4 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 mono-label text-[11px] text-muted">
                <Globe2 className="w-3.5 h-3.5" />
                <span>Supported Time Zones</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {content.booking.timeZones.map((tz) => (
                  <button
                    key={tz}
                    type="button"
                    onClick={() => setTimeZone(tz)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-mono border transition-colors cursor-pointer ${
                      timeZone === tz
                        ? 'bg-ink text-white border-ink'
                        : 'bg-white text-ink-soft border-line hover:border-ink/40'
                    }`}
                  >
                    {tz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right 7 cols: Calendly iframe OR interactive fallback scheduler */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] bg-white border border-line shadow-[0_24px_54px_-20px_rgba(14,17,22,0.14)] overflow-hidden">
              {selectedPlan && (
                <div className="px-6 py-3 bg-paper-2 border-b border-line flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-ink">
                    Pre-selected plan: <strong className="text-cobalt">{selectedPlan}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={onClearPlan}
                    className="mono-label text-[10px] text-muted hover:text-ink cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              {calendlyUrl ? (
                <iframe
                  title="Schedule Free 30-Minute Diagnostic Trial"
                  src={`${calendlyUrl}${calendlyUrl.includes('?') ? '&' : '?'}hide_gdpr_banner=1`}
                  className="w-full min-h-[620px] border-0"
                />
              ) : submitted ? (
                <div className="p-8 sm:p-10 text-center space-y-5">
                  <div className="h-14 w-14 rounded-full bg-mint/15 text-mint flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-display text-4xl text-ink">
                    Diagnostic slot requested
                  </h3>
                  <p className="text-[16px] text-ink-soft max-w-md mx-auto">
                    Thank you, <strong>{name}</strong>. We logged your preference for{' '}
                    <strong>{curriculum}</strong> around{' '}
                    <strong>{preferredSlot} ({timeZone})</strong>. Send a quick WhatsApp message to lock the live calendar invite immediately.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={whatsappConfirmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-mint text-white font-medium text-[14px] hover:opacity-95 transition-opacity"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Confirm via WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="h-12 px-6 rounded-full border border-line text-ink text-[14px] font-medium hover:bg-paper-2 transition-colors cursor-pointer"
                    >
                      Edit Details
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-line">
                    <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink">
                      <Calendar className="w-4 h-4 text-cobalt" />
                      <span>Schedule Free 30-Min Trial</span>
                    </div>
                    <span className="mono-label text-[10px] text-muted">
                      Set VITE_CALENDLY_URL to embed live Calendly
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="booking-name" className="mono-label text-[11px] text-ink-soft block">
                        Parent / Student Name *
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ayesha Khan"
                        className="w-full h-11 rounded-xl border border-line bg-paper px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-cobalt focus:bg-white transition-colors outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="booking-email" className="mono-label text-[11px] text-ink-soft block">
                        Email Address *
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-11 rounded-xl border border-line bg-paper px-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-cobalt focus:bg-white transition-colors outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="booking-curriculum" className="mono-label text-[11px] text-ink-soft block">
                        Curriculum
                      </label>
                      <select
                        id="booking-curriculum"
                        value={curriculum}
                        onChange={(e) => setCurriculum(e.target.value)}
                        className="w-full h-11 rounded-xl border border-line bg-paper px-3 text-[15px] text-ink focus:border-cobalt focus:bg-white transition-colors outline-none"
                      >
                        <option>UK GCSE / IGCSE (Edexcel / AQA)</option>
                        <option>Cambridge O-Level / IGCSE (4024)</option>
                        <option>Additional Mathematics (4037)</option>
                        <option>Cambridge A-Level (9709)</option>
                        <option>Digital SAT Math</option>
                        <option>AP Calculus AB / BC</option>
                        <option>National Boards</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <span className="mono-label text-[11px] text-ink-soft block">
                        Preferred Slot ({timeZone.split(' ')[0]})
                      </span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setPreferredSlot(slot)}
                            className={`h-11 rounded-xl border text-[12px] font-mono tabular-nums transition-colors cursor-pointer ${
                              preferredSlot === slot
                                ? 'bg-cobalt text-white border-cobalt'
                                : 'bg-paper text-ink border-line hover:border-cobalt/50'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="booking-notes" className="mono-label text-[11px] text-ink-soft block">
                      Exam date or weak topics (optional)
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Sitting May/June 2027, struggling with circle theorems and trigonometry."
                      className="w-full rounded-xl border border-line bg-paper p-3.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-cobalt focus:bg-white transition-colors outline-none resize-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-[13px] font-medium text-pen-red">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
                      <Clock className="w-4 h-4" />
                      Replies within 12 hours
                    </span>
                    <button type="submit" className="btn-primary cursor-pointer">
                      <span>Request Free Trial</span>
                      <ArrowRight className="w-4 h-4 btn-arrow" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
