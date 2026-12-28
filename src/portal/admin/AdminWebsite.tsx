import { useState } from 'react';
import { readSite, saveSite, type SiteEdits } from '../../data/site';
import { PageTitle } from '../parts';
import { uid } from '../store';
import { Field, LinesField, ListEditor, Panel } from './ui';

const TABS = [
  ['contact', 'Contact'],
  ['prices', 'Prices'],
  ['courses', 'Courses'],
  ['text', 'Text and videos'],
  ['reviews', 'Reviews and FAQ'],
] as const;

/** Accepts a full YouTube link or just the video id. */
const youtubeId = (value: string) => value.trim().match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/)?.[1] ?? value.trim().replace(/[^\w-]/g, '');

export function AdminWebsite() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('contact');
  const [site, setSite] = useState(readSite);
  const save = <K extends keyof SiteEdits>(part: K, value: SiteEdits[K]) => {
    saveSite(part, value);
    setSite((s) => ({ ...s, [part]: value }));
  };
  const contact = (patch: Partial<SiteEdits['contact']>) => save('contact', { ...site.contact, ...patch });
  const text = (patch: Partial<SiteEdits['text']>) => save('text', { ...site.text, ...patch });

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <PageTitle title="Website">Changes are saved as you type. Open the website from this browser to see them.</PageTitle>
      <div role="group" aria-label="Part of the website" className="flex flex-wrap gap-2">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`min-h-11 rounded-full px-5 text-[15px] font-semibold ${tab === id ? 'bg-ink text-white' : 'bg-white hover:bg-line'}`}>{label}</button>
        ))}
      </div>

      {tab === 'contact' && (
        <Panel title="Contact details" note="Bookings and homework messages open in WhatsApp with this number.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="WhatsApp number" type="tel" value={site.contact.whatsappNumber} onChange={(v) => contact({ whatsappNumber: v.replace(/\D/g, '') })} hint={/^0/.test(site.contact.whatsappNumber) ? 'Start with the country code, for example 92, not 0.' : site.contact.whatsappNumber === '923000000000' ? 'This is a placeholder. Enter the real number.' : 'With country code, digits only'} />
            <Field label="Email" type="email" value={site.contact.email} onChange={(v) => contact({ email: v.trim() })} />
            <Field label="YouTube channel link" type="url" value={site.contact.youtubeUrl} onChange={(v) => contact({ youtubeUrl: v.trim() })} hint={/^https:\/\//.test(site.contact.youtubeUrl) ? undefined : 'Start with https://'} />
          </div>
          <Field className="mt-4" label="Message already typed for new enquiries" rows={3} value={site.contact.whatsappPrefill} onChange={(v) => contact({ whatsappPrefill: v })} />
        </Panel>
      )}

      {tab === 'prices' && (
        <Panel title="Monthly and hourly plans">
          <ListEditor items={site.plans} onChange={(v) => save('plans', v)} title={(p) => p.name} detail={(p) => `${p.priceUsd}, ${p.pricePkr}`}>
            {(p, set) => (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Name" value={p.name} onChange={(name) => set({ name })} />
                  <Field label="For" value={p.target} onChange={(target) => set({ target })} />
                  <Field label="Price in USD" value={p.priceUsd} onChange={(priceUsd) => set({ priceUsd })} />
                  <Field label="Price in PKR" value={p.pricePkr} onChange={(pricePkr) => set({ pricePkr })} />
                </div>
                {p.id === 'hourly' ? <Field label="What is included" rows={2} value={p.included} onChange={(included) => set({ included })} /> : <LinesField label="What is included" value={p.features} onChange={(features) => set({ features })} />}
              </>
            )}
          </ListEditor>
        </Panel>
      )}

      {tab === 'courses' && (
        <>
          <Panel title="Popular courses" note="Each group is a tab on the website.">
            <ListEditor
              items={site.popular}
              onChange={(v) => save('popular', v)}
              title={(c) => c.title}
              detail={(c) => `${c.courses.length} courses`}
              addLabel="Add a group"
              min={1}
              create={() => ({ id: uid(), tab: 'New group', title: 'New group', intro: '', courses: [] })}
            >
              {(c, set) => (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Tab name" value={c.tab} onChange={(t) => set({ tab: t })} />
                    <Field label="Heading" value={c.title} onChange={(title) => set({ title })} />
                  </div>
                  <Field label="Text under the heading" rows={2} value={c.intro} onChange={(intro) => set({ intro })} />
                  <div className="rounded-2xl bg-white p-4">
                    <h3 className="mb-3 text-[16px] font-semibold">Courses</h3>
                    <ListEditor
                      items={c.courses}
                      onChange={(courses) => set({ courses })}
                      title={(x) => x.name}
                      detail={(x) => `${x.usd}, ${x.pkr}`}
                      addLabel="Add a course"
                      create={() => ({ id: uid(), name: 'New course', level: '', duration: '1 month', classes: '12 live classes', covers: [], usd: '$0', pkr: 'PKR 0' })}
                    >
                      {(x, edit) => (
                        <>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field label="Name" value={x.name} onChange={(name) => edit({ name })} />
                            <Field label="Level" value={x.level} onChange={(level) => edit({ level })} />
                            <Field label="Duration" value={x.duration} onChange={(duration) => edit({ duration })} />
                            <Field label="Classes" value={x.classes} onChange={(classes) => edit({ classes })} />
                            <Field label="Price in USD" value={x.usd} onChange={(usd) => edit({ usd })} />
                            <Field label="Price in PKR" value={x.pkr} onChange={(pkr) => edit({ pkr })} />
                          </div>
                          <LinesField label="What it covers" value={x.covers} onChange={(covers) => edit({ covers })} />
                        </>
                      )}
                    </ListEditor>
                  </div>
                </>
              )}
            </ListEditor>
          </Panel>
          <Panel title="Main programmes" note="The four large blocks on the home page.">
            <ListEditor items={site.programmes} onChange={(v) => save('programmes', v)} title={(p) => p.name}>
              {(p, set) => (
                <>
                  <Field label="Name" value={p.name} onChange={(name) => set({ name })} />
                  <Field label="Description" rows={3} value={p.detail} onChange={(detail) => set({ detail })} />
                </>
              )}
            </ListEditor>
          </Panel>
        </>
      )}

      {tab === 'text' && (
        <>
          <Panel title="Top of the home page">
            <div className="grid grid-cols-1 gap-4">
              <Field label="Headline" value={site.text.headline} onChange={(headline) => text({ headline })} />
              <Field label="Introduction" rows={3} value={site.text.subheadline} onChange={(subheadline) => text({ subheadline })} />
            </div>
          </Panel>
          <Panel title="About Hamza">
            <div className="grid grid-cols-1 gap-4">
              <Field label="Heading" value={site.text.aboutHeading} onChange={(aboutHeading) => text({ aboutHeading })} />
              <Field label="Biography" rows={7} value={site.text.bio} onChange={(bio) => text({ bio })} />
            </div>
          </Panel>
          <Panel title="Lesson videos" note="Paste a YouTube link and the video plays on the website.">
            <ListEditor items={site.videos} onChange={(v) => save('videos', v)} title={(v) => v.title} detail={(v) => (v.youtubeId ? 'Video added' : 'No video yet')}>
              {(v, set) => (
                <>
                  <Field label="Title" value={v.title} onChange={(title) => set({ title })} />
                  <Field label="YouTube link" value={v.youtubeId} onChange={(link) => set({ youtubeId: youtubeId(link) })} hint="Only the video’s id is kept" />
                  <Field label="Description" rows={2} value={v.summary} onChange={(summary) => set({ summary })} />
                </>
              )}
            </ListEditor>
          </Panel>
        </>
      )}

      {tab === 'reviews' && (
        <>
          <Panel title="Reviews" note="Use real words from real students and parents, with their permission.">
            <ListEditor
              items={site.reviews}
              onChange={(v) => save('reviews', v)}
              title={(r) => r.author}
              detail={(r) => r.role}
              addLabel="Add a review"
              min={1}
              create={() => ({ id: uid(), quote: '', author: 'New review', role: '', country: '', flag: '', stars: 5 })}
            >
              {(r, set) => (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Name" value={r.author} onChange={(author) => set({ author })} />
                    <Field label="Who they are" value={r.role} onChange={(role) => set({ role })} placeholder="Parent, UK" />
                  </div>
                  <Field label="Review" rows={4} value={r.quote} onChange={(quote) => set({ quote })} />
                </>
              )}
            </ListEditor>
          </Panel>
          <Panel title="Common questions">
            <ListEditor items={site.faq} onChange={(v) => save('faq', v)} title={(f) => f.q} addLabel="Add a question" create={() => ({ q: 'New question', a: '' })}>
              {(f, set) => (
                <>
                  <Field label="Question" value={f.q} onChange={(q) => set({ q })} />
                  <Field label="Answer" rows={3} value={f.a} onChange={(a) => set({ a })} />
                </>
              )}
            </ListEditor>
          </Panel>
        </>
      )}
    </div>
  );
}
