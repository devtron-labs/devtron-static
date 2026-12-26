// Loaded on pages the current Framer site still serves. Framer changes pages inside the browser, so without this a link to
// /pricing on an old page would show the old pricing page. This makes links to new pages load normally.
import redirects from '@/data/redirects.json';
const pages = Object.keys(import.meta.glob('./**/*.astro'))
  .filter((f) => !f.includes('404'))
  .map((f) => f.replace(/^\.|\.astro$/g, '').replace(/^\/index$/, '/'));
export const GET = () =>
  new Response(
    `(() => {
  const moved = new Set(${JSON.stringify([...pages, ...Object.keys(redirects)])});
  addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const u = new URL(a.href, location.href), p = u.pathname.replace(/\\/$/, '') || '/';
    if (u.host === location.host && moved.has(p)) { e.preventDefault(); e.stopImmediatePropagation(); location.assign(u.href); }
  }, true);
})();
`,
    { headers: { 'Content-Type': 'text/javascript' } },
  );
