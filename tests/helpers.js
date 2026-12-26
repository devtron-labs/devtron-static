import { readdirSync } from 'node:fs';

/** Every page address, read from the build, so a new page is tested without editing a list. Build first. */
export const PAGES = readdirSync('dist', { recursive: true })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('.html') && f !== '404.html')
  .map((f) => '/' + f.replace(/\.html$/, '').replace(/^index$/, ''))
  .sort();

/** Opens a page with the scene's clock stopped. Tests move time themselves with step(). */
export async function open(page, url) {
  await page.addInitScript(() => {
    self.manual = true;
  });
  await page.goto(url);
  await page.waitForFunction(() => self.fleetApi, null, { timeout: 60_000 });
}

/** Moves the scene n frames ahead and draws only the last one. */
export const step = (page, n = 70) =>
  page.evaluate((count) => {
    const gl = WebGL2RenderingContext.prototype;
    const calls = ['drawElementsInstanced', 'drawArraysInstanced', 'drawArrays', 'drawElements'];
    const real = calls.map((c) => gl[c]);
    calls.forEach((c) => (gl[c] = () => {}));
    for (let i = 0; i < count - 1; i++) fleetApi.frame(0.05);
    calls.forEach((c, i) => (gl[c] = real[i]));
    fleetApi.wake();
    fleetApi.frame(0.02);
  }, n);
