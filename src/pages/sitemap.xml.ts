import { SITE } from '@/config';
import legacy from '@/data/legacy-pages.json';

// New pages come from the files in src/pages. Pages still served by the current site are listed in src/data/legacy-pages.json.
const files = Object.keys(import.meta.glob('./**/*.astro')).filter((f) => !f.includes('404'));
const pages = files.map((f) => f.replace(/^\.|\.astro$/g, '').replace(/^\/index$/, '/'));

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages.sort(), ...legacy].map((p) => `  <url><loc>${SITE}${encodeURI(p)}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
