import { SITE } from '@/config';
import { allPages } from '@/lib/pages';

export const GET = async () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await allPages()).map((p) => `  <url><loc>${SITE}${encodeURI(p)}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
