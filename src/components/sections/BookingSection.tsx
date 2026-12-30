import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Clock, MessageCircle } from 'lucide-react';
import { content } from '../../data/site';
import { useReveal } from '../../hooks/useReveal';
import { saveBooking } from '../../portal/remote';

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
  const [curriculum, setCurriculum] = useState('Cambridge IGCSE / O-Level (0580 / 4024)');
  const [timeZone, setTimeZone] = useState(content.booking.timeZones[0]);
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[1]);
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i + 1);
        return {
          key: d.toDateString(),
          weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
          date: d.getDate(),
          full: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
        };
      }),
    []
  );
  const [day, setDay] = useState(days[1]);
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  // The form is far taller than the confirmation, so bring the result into view.
  const doneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!submitted) return;
    doneRef.current?.focus({ preventScroll: true });
    doneRef.current?.scrollIntoView({ block: 'center' });
  }, [submitted]);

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
    setSending(true);
    void saveBooking({
      name: name.trim(),
      email: email.trim(),
      curriculum,
      preferredDay: day.full,
      preferredSlot,
      timeZone,
      notes: notes.trim(),
      plan: selectedPlan,
    }).then(() => setSubmitted(true)).catch(() => {
      setError('The request could not be saved. Please try again, or send it on WhatsApp.');
    }).finally(() => setSending(false));
  };

  const whatsappConfirmUrl = `https://wa.me/${content.brand.whatsappNumber}?text=${encodeURIComponent(
    `Hello Hamza, I would like to book the Free 30-Min Diagnostic Trial.\nName: ${name}\nEmail: ${email}\nCurriculum: ${curriculum}\nTime Zone: ${timeZone}\nPreferred Day: ${day.full}\nPreferred Time: ${preferredSlot}${notes.trim() ? `\nNotes: ${notes.trim()}` : ''}${selectedPlan ? `\nPlan Interest: ${selectedPlan}` : ''}`
  )}`;

  const field =
    'w-full rounded-xl border border-[#AEB7DF] bg-white px-4 text-[16px] text-ink placeholder:text-muted outline-none transition-colors focus:border-cobalt focus:ring-2 focus:ring-cobalt/25';
  const label = 'mb-2 block text-[15px] font-semibold text-ink';
  const chip = (on: boolean) =>
    `rounded-xl border text-[15px] font-medium transition-colors ${on ? 'border-cobalt bg-cobalt text-white' : 'border-[#AEB7DF] bg-white text-ink hover:border-cobalt'}`;

  return (
    <section id="booking" ref={ref} className="squared-light section-pad bg-cobalt text-white">
      <div className="wrap">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <h2 data-split className="h2-editorial">{content.booking.heading}</h2>
            <p data-rise className="mt-6 max-w-[42ch] text-[17px] leading-relaxed text-white/90">
              Thirty minutes, live and one to one. Morning, afternoon and evening slots for the UK, US, Middle East and Pakistan.
            </p>
            <ul data-rise className="mt-8 grid gap-4 text-[17px]">
              {content.booking.checks.map((item) => (
                <li key={item} className="flex gap-3">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-highlighter" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div data-rise className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl bg-white text-ink">
              {selectedPlan && (
                <div className="flex items-center justify-between gap-3 bg-highlighter px-6 py-2 text-[15px] sm:px-9">
                  <span className="text-ink">
                    Your plan: <strong>{selectedPlan}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={onClearPlan}
                    className="py-2 text-[14px] font-medium underline"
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
                <div ref={doneRef} tabIndex={-1} className="p-6 outline-none sm:p-10" role="status">
                  <h3 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight">One last step, {name.trim().split(' ')[0]}</h3>
                  <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-ink-soft">
                    Your request is ready: <strong className="text-ink">{day.full}, {preferredSlot} {timeZone}</strong> for {curriculum}. Send it on WhatsApp so Hamza can confirm the slot.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a href={whatsappConfirmUrl} target="_blank" rel="noopener noreferrer" className="btn-primary bg-mint hover:bg-ink">
                      <MessageCircle className="h-5 w-5" />
                      Send on WhatsApp
                    </a>
                    <button type="button" onClick={() => setSubmitted(false)} className="btn-secondary">
                      Edit details
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="grid gap-7 p-6 sm:p-9" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="booking-name" className={label}>Parent or student name</label>
                      <input id="booking-name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ayesha Khan" className={`${field} h-13`} />
                    </div>
                    <div>
                      <label htmlFor="booking-email" className={label}>Email</label>
                      <input id="booking-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={`${field} h-13`} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="booking-curriculum" className={label}>Curriculum</label>
                    <select id="booking-curriculum" value={curriculum} onChange={(e) => setCurriculum(e.target.value)} className={`${field} h-13`}>
                      <option>UK GCSE / IGCSE (Edexcel / AQA / OCR)</option>
                      <option>Cambridge IGCSE / O-Level (0580 / 4024)</option>
                      <option>Additional Mathematics (4037)</option>
                      <option>Cambridge A-Level (9709)</option>
                      <option>US Common Core / Algebra / Pre-Calculus</option>
                      <option>Digital SAT Math</option>
                      <option>AP Calculus AB / BC</option>
                      <option>National Boards (Matric / FSc / ICS)</option>
                      <option>Grades 1–8 Foundation</option>
                    </select>
                  </div>

                  <fieldset>
                    <legend className={label}>Preferred day</legend>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                      {days.map((d) => (
                        <button key={d.key} type="button" aria-label={d.full} aria-pressed={day.key === d.key} onClick={() => setDay(d)} className={`${chip(day.key === d.key)} py-2.5`}>
                          <span className="block text-[14px]">{d.weekday}</span>
                          <span className="font-display block text-[24px] leading-tight">{d.date}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className={label}>Preferred time</legend>
                    <div className="grid grid-cols-4 gap-2">
                      {TIME_SLOTS.map((slot) => (
                        <button key={slot} type="button" aria-pressed={preferredSlot === slot} onClick={() => setPreferredSlot(slot)} className={`${chip(preferredSlot === slot)} h-12 tabular-nums`}>
                          {slot}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Time zone">
                      {content.booking.timeZones.map((tz) => (
                        <button key={tz} type="button" aria-pressed={timeZone === tz} onClick={() => setTimeZone(tz)} className={`${chip(timeZone === tz)} min-h-12 px-2 py-1.5 leading-tight`}>
                          {tz}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <label htmlFor="booking-notes" className={label}>Exam date or weak topics (optional)</label>
                    <textarea id="booking-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Sitting May/June 2027, struggling with circle theorems and trigonometry." className={`${field} resize-none py-3`} />
                  </div>

                  {error && <p role="alert" className="text-[16px] font-medium text-pen-red">{error}</p>}

                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <span className="flex items-center gap-2 text-[15px] text-ink-soft">
                      <Clock className="h-4 w-4" />
                      Replies within 12 hours
                    </span>
                    <button type="submit" disabled={sending} className="btn-primary">
                      {sending ? 'Saving request…' : 'Request my free trial'}
                      <ArrowRight className="btn-arrow h-4 w-4" />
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
