/**
 * Website content: the JSON files, with the teacher's saved edits applied on top.
 * Edits live in Supabase, so every visitor sees the same site.
 */
import { supabase, supabaseConfigured, throwIf } from '../lib/supabase';
import contentJson from './content.json';
import coursesJson from './courses.json';
import popularJson from './popularCourses.json';
import pricingJson from './pricing.json';
import reviewsJson from './reviews.json';
import vaultJson from './vault.json';

export const content = structuredClone(contentJson);
export const coursesData = structuredClone(coursesJson);
export const popularCourses = structuredClone(popularJson);
export const pricingData = structuredClone(pricingJson);
export const reviewsData = structuredClone(reviewsJson);
export const vaultData = structuredClone(vaultJson);

const { brand, hero, about } = contentJson;
const fromFiles = {
  contact: {
    email: brand.email,
    whatsappNumber: brand.whatsappNumber,
    whatsappPrefill: brand.whatsappPrefill,
    youtubeUrl: brand.youtubeUrl,
  },
  text: { headline: hero.headline, subheadline: hero.subheadline, aboutHeading: about.heading, bio: about.bio },
  faq: contentJson.faq,
  programmes: coursesJson.flagship.map(({ name, detail }) => ({ name, detail })),
  popular: popularJson.categories,
  plans: pricingJson.plans,
  reviews: reviewsJson.items,
  videos: vaultJson.videos.map(({ title, topic, summary, youtubeId }) => ({ title, topic, summary, youtubeId })),
};
export type SiteEdits = typeof fromFiles;

let saved: Partial<SiteEdits> = {};

export const readSite = (): SiteEdits => structuredClone({ ...fromFiles, ...saved });

function apply() {
  const s = readSite();
  Object.assign(content.brand, s.contact);
  Object.assign(content.hero, { headline: s.text.headline, subheadline: s.text.subheadline });
  Object.assign(content.about, { heading: s.text.aboutHeading, bio: s.text.bio });
  content.faq = s.faq;
  coursesData.flagship.forEach((c, i) => Object.assign(c, s.programmes[i]));
  popularCourses.categories = s.popular;
  pricingData.plans = s.plans;
  reviewsData.items = s.reviews;
  vaultData.videos.forEach((v, i) => Object.assign(v, s.videos[i]));
}

async function writeSite() {
  if (!supabaseConfigured) return;
  throwIf((await supabase.from('site_content').upsert({ id: 1, payload: saved })).error);
}

export async function loadSite() {
  if (!supabaseConfigured) {
    apply();
    return;
  }
  try {
    const { data, error } = await supabase.from('site_content').select('payload').eq('id', 1).maybeSingle();
    throwIf(error);
    saved = data?.payload && typeof data.payload === 'object' ? data.payload as Partial<SiteEdits> : {};
    apply();
  } catch {
    saved = {};
    apply();
  }
}

/** Saves one part. Only parts that were edited are stored, so the rest still follows the JSON files. */
export function saveSite<K extends keyof SiteEdits>(part: K, value: SiteEdits[K]) {
  saved = { ...saved, [part]: value };
  apply();
  void writeSite().catch((error) => console.error(error));
}

export const exportSite = () => structuredClone(saved);
export function replaceSite(next: Partial<SiteEdits>) {
  saved = next && typeof next === 'object' ? next : {};
  apply();
  void writeSite().catch((error) => console.error(error));
}

apply();
