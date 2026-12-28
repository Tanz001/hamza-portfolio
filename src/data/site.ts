/**
 * Website content: the JSON files, with the admin's edits applied on top.
 *
 * Edits are kept in this browser (localStorage). The exported objects are
 * changed in place, so every section picks them up the next time it is shown.
 */
import contentJson from './content.json';
import coursesJson from './courses.json';
import popularJson from './popularCourses.json';
import pricingJson from './pricing.json';
import reviewsJson from './reviews.json';
import vaultJson from './vault.json';

const SITE_KEY = 'hq-site-content';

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

function readSaved(): Partial<SiteEdits> {
  try {
    const saved = JSON.parse(localStorage.getItem(SITE_KEY) ?? '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

export const readSite = (): SiteEdits => structuredClone({ ...fromFiles, ...readSaved() });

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

/** Saves one part. Only parts that were edited are stored, so the rest still follows the JSON files. */
export function saveSite<K extends keyof SiteEdits>(part: K, value: SiteEdits[K]) {
  localStorage.setItem(SITE_KEY, JSON.stringify({ ...readSaved(), [part]: value }));
  apply();
}

export const exportSite = readSaved;
export function replaceSite(saved: Partial<SiteEdits>) {
  localStorage.setItem(SITE_KEY, JSON.stringify(saved));
  apply();
}

try {
  apply();
} catch {
  // Saved edits that no longer fit the page must never stop the site from opening.
  localStorage.removeItem(SITE_KEY);
  apply();
}
window.addEventListener('storage', (e) => e.key === SITE_KEY && apply());
