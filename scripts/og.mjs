// Draws the share images in public/og from the pages themselves. Build first, then: npm run og [address ...]
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { step } from '../tests/helpers.js';

// Pages without a scene at the top borrow one, with their own headline.
const BORROW = {
  guides: ['/resources', 'Kubernetes and DevOps guides', 'What each tool or idea is, how it works and when to use it.'],
  legal: ['/about', 'Devtron terms and policies', 'Privacy, terms of use and the license agreement.'],
};
const HIDE = '#top nav,#top .btn,#mbtn,.txt .act,.txt .btn,.plans .btn,.txt [data-say],.stage .pick,.stage pre,.stage [data-say],.plans p,.plans label,.stage [data-dials],.stage .big,.stage [data-sumsay],.stage [data-tally],.stage form,.dock'; // prettier-ignore
const CSS = `${HIDE}{display:none!important}.stage{min-height:630px!important}.stage h1{font-size:62px!important}.stage p{font-size:23px!important}#top{background:none!important;padding-top:34px}.logo{width:190px!important;height:42px!important}`;

const seen = new Map();
for (const f of readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html') && f !== '404.html')) {
  const id = readFileSync(`dist/${f}`, 'utf8').match(/<main[^>]* data-p="([^"]+)"/)[1];
  const url = '/' + f.replaceAll('\\', '/').replace(/\.html$/, '').replace(/^index$/, ''); // prettier-ignore
  if (!seen.has(id) || url.length < seen.get(id).length) seen.set(id, url);
}
const only = process.argv.slice(2);
const server = spawn('node', ['scripts/serve.mjs', '4332'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
try {
  for (const [id, url] of seen) {
    if (only.length && !only.includes(url)) continue;
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.addInitScript(() => {
      self.manual = true;
    });
    const [from, title, text] = BORROW[id] ?? [url];
    await page.goto(`http://localhost:4332${from}`);
    await page.waitForFunction(() => self.fleetApi, null, { timeout: 60_000 });
    await page.addStyleTag({ content: CSS });
    await page.evaluate(
      ([title, text]) => {
        if (title) {
          document.querySelector('.stage h1').textContent = title;
          document.querySelector('.stage p').textContent = text;
        }
        dispatchEvent(new Event('resize'));
      },
      [title, text],
    );
    await step(page, 80);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `public/og/${id}.jpg`, type: 'jpeg', quality: 86 });
    await page.close();
    console.log(id, url);
  }
} finally {
  await browser.close();
  server.kill();
}
