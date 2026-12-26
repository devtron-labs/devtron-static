import { getCollection } from 'astro:content';

/** Where each collection's pages live. */
const BASE = {
  learn: '',
  legal: '',
  faq: '/faq',
  webinars: '/webinars',
  videos: '/videos',
  ebooks: '/ebooks',
} as const;

/** Every address of the site: files in src/pages and entries in src/content. */
export async function allPages() {
  const files = Object.keys(import.meta.glob('../pages/**/*.astro'))
    .filter((f) => !f.includes('404') && !f.includes('['))
    .map((f) => f.replace(/^\.\.\/pages|\.astro$/g, '').replace(/^\/index$/, '/'));
  const content = await Promise.all(
    (Object.keys(BASE) as (keyof typeof BASE)[]).map(async (name) =>
      (await getCollection(name)).map((e) => `${BASE[name]}/${e.id}`),
    ),
  );
  return [...files, ...content.flat()].sort();
}

/** Newest or most useful first, as set by "order" in the file. */
export const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) => a.data.order - b.data.order;
