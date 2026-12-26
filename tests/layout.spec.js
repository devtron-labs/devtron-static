// Finds text that overlaps, is cut off, leaves the screen or has the 3D scene showing behind it.
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { PAGES, open, step } from './helpers.js';

const SIZES = [[390, 844], [940, 760], [1366, 650], [1440, 900]]; // prettier-ignore

const textProblems = () => {
  const main = document.querySelector('main');
  const out = new Set();
  const seen = (e) => {
    const c = getComputedStyle(e);
    return c.visibility !== 'hidden' && +c.opacity > 0.05 && !e.closest('[data-off],.hp,[hidden]');
  };
  const lines = [];
  const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const t = n.textContent.trim();
    const e = n.parentElement;
    if (
      t.length < 2 ||
      !seen(e) ||
      e.closest('.toc,.prose table,details:not([open])>:not(summary),svg,select,option,textarea,script')
    )
      continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects())
      if (r.width > 3 && r.height > 3)
        lines.push({ e, t: t.slice(0, 40), l: r.left, r: r.right, top: r.top + scrollY, b: r.bottom + scrollY });
  }
  for (const a of lines) {
    if (a.r > innerWidth + 1 || a.l < -1) out.add(`off screen: ${a.t}`);
    for (let p = a.e; p && p !== main; p = p.parentElement) {
      if (getComputedStyle(p).overflowX === 'visible') continue;
      const q = p.getBoundingClientRect();
      if (a.r > q.right + 2 || a.b - scrollY > q.bottom + 2) {
        out.add(`cut off: ${a.t}`);
        break;
      }
    }
  }
  lines.sort((a, b) => a.top - b.top);
  lines.forEach((a, i) => {
    for (let j = i + 1; j < lines.length && lines[j].top < a.b - 5; j++) {
      const b = lines[j];
      if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 4 && Math.min(a.b, b.b) - Math.max(a.top, b.top) > 7)
        out.add(`overlap: "${a.t}" and "${b.t}"`);
    }
  });
  return [...out];
};

/** Share of an area whose colour is not the page's background. */
async function busy(png, box, ground) {
  const { data, info } = await sharp(png).extract(box).resize(60, 30, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); // prettier-ignore
  let hits = 0;
  for (let i = 0; i < data.length; i += info.channels)
    if (Math.abs(data[i] - ground[0]) + Math.abs(data[i + 1] - ground[1]) + Math.abs(data[i + 2] - ground[2]) > 60)
      hits++;
  return hits / (info.width * info.height);
}

for (const [width, height] of SIZES)
  for (const url of PAGES)
    test(`${width}x${height} ${url}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, url);
      await step(page);
      expect(await page.evaluate(textProblems)).toEqual([]);

      const problems = [];
      const stages = page.locator('main .stage, main .chap');
      for (let k = 0; k < (await stages.count()); k++) {
        await stages.nth(k).evaluate((e) => {
          const middle = e.classList.contains('chap') ? Math.max(0, (e.offsetHeight - innerHeight) / 2) : 0;
          scrollTo(0, e.getBoundingClientRect().top + scrollY + middle);
        });
        await page.waitForTimeout(60);
        await step(page);
        const texts = await stages.nth(k).evaluate((e) =>
          [...e.querySelectorAll('.txt>*,.top3>*,.plans>*>*')]
            .map((x) => ({ r: x.getBoundingClientRect(), t: x.textContent.trim().slice(0, 40) }))
            .map(({ r, t }) => ({ l: r.left, top: r.top, r: r.right, b: r.bottom, t }))
            .filter((x) => x.top < innerHeight && x.b > 70 && x.r > x.l),
        );
        const hide = (v) =>
          page.evaluate((x) => {
            for (const s of ['main', '#top']) document.querySelector(s).style.visibility = x;
          }, v);
        await hide('hidden');
        const png = await page.screenshot();
        await hide('');
        const ground = (await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).match(/\d+/g).map(Number); // prettier-ignore
        for (const x of texts) {
          const left = Math.max(0, Math.floor(x.l));
          const top = Math.max(0, Math.floor(x.top));
          const box = { left, top, width: Math.min(width, Math.floor(x.r)) - left, height: Math.min(height, Math.floor(x.b)) - top }; // prettier-ignore
          if (box.width < 4 || box.height < 4) continue;
          if ((await busy(png, box, ground)) > 0.015) problems.push(`scene behind text: ${x.t}`);
        }
      }
      expect(problems).toEqual([]);
    });
