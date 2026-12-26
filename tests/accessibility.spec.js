import { test, expect } from '@playwright/test';
import { PAGES, open, step } from './helpers.js';

for (const url of PAGES)
  test(`accessible: ${url}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await open(page, url);
    await step(page, 20);
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    const found = await page.evaluate(async () => {
      const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] });
      return r.violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 160)}`);
    });
    expect(found).toEqual([]);
    expect(errors).toEqual([]);
  });
