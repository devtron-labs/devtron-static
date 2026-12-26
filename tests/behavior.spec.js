import { test, expect } from '@playwright/test';
import { open, step } from './helpers.js';

const scene = (page) => page.evaluate(() => fleetApi.name);

test('moving between pages keeps the script and the 3D scene alive', async ({ page }) => {
  await open(page, '/');
  await page.evaluate(() => {
    self.marker = document.getElementById('fleet');
  });
  await page.click('#top nav >> text=Pricing');
  await page.waitForURL('**/pricing');
  await expect(page).toHaveTitle(/^Devtron pricing/);
  await expect.poll(() => page.evaluate(() => document.getElementById('fleet') === self.marker)).toBe(true);
  await expect.poll(() => scene(page)).toBe('piles');
  await expect(page.locator('#top nav [aria-current]')).toHaveText('Pricing');
  await page.goBack();
  await expect.poll(() => scene(page)).toBe('flow');
});

test('pricing size carries into the demo form, and a form without a destination says so', async ({ page }) => {
  await open(page, '/pricing');
  await page.locator('#s-v').evaluate((e) => {
    e.value = 2400;
    e.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('[data-fit]')).toContainText('2,500');
  await page.locator('[data-size-cta]').first().click();
  await page.waitForURL('**/demo');
  await expect(page.locator('#dm-m')).toHaveValue(/2,400/);
  await page.fill('#dm-n', 'Test Person');
  await page.fill('#dm-e', 'test@example.com');
  await page.fill('#dm-c', 'Example');
  await page.click('form [type=submit]');
  await expect(page.locator('[data-sent]')).toContainText('preview');
  expect(await page.evaluate(() => dataLayer.map((x) => x.event))).toContain('cta_demo');
});

test('controls for the animation are icons beside it, never buttons among the calls to action', async ({ page }) => {
  await open(page, '/');
  const hold = page.locator('[data-do=hold]');
  expect(await hold.evaluate((e) => !!e.closest('.dock') && !e.closest('.act') && !e.textContent.trim())).toBe(true);
  await hold.click();
  await expect(hold).toHaveAttribute('aria-label', 'Let them through');
  await expect(page.locator('[data-say=hold]')).toHaveText('Held at the gate.');
  await expect(page.locator('.act [data-do]')).toHaveCount(0);
});

test('policies: the gate and the tabs', async ({ page }) => {
  await open(page, '/platform/security-compliance');
  await step(page, 20);
  await page.click('[data-pols] [aria-label=Tags]');
  await expect(page.locator('[data-say=approve]')).toContainText('owner tag');
  await page.locator('[role=tab] >> text=Image digest').click();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('[role=tab][aria-selected=true]').first()).toHaveText('Tags');
});

test('Atlas: dark page, rollback', async ({ page }) => {
  await open(page, '/atlas');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(19, 11, 72)');
  await page.locator('[data-do=roll]').click();
  await expect(page.locator('[data-say=roll]')).not.toHaveText('payments-api v2.41.0 is failing.');
});

test('integrations: search and filter', async ({ page }) => {
  await open(page, '/integrations');
  await page.fill('#find', 'argo');
  await expect(page.locator('[data-tool]:visible')).toHaveCount(1);
  await page.fill('#find', '');
  await page.click('[data-filter=tool] >> text=Monitoring');
  await expect(page.locator('[data-tool]:visible')).toHaveCount(2);
});

test('news: filter by kind hides years without a match', async ({ page }) => {
  await open(page, '/press-releases-and-news');
  await page.click('[data-filter=press] [data-v=interview]');
  await expect(page.locator('[data-press=news]:visible')).toHaveCount(0);
  await expect(page.locator('.years h3:visible')).toHaveText(['2025', '2023', '2021']);
});

test('videos: the player loads only after a click', async ({ page }) => {
  const asked = [];
  await page.route('**/*vimeo.com/**', (r) => {
    asked.push(r.request().url());
    return r.fulfill({ body: '' });
  });
  await open(page, '/videos/devsecops-policies-as-guardrails');
  expect(asked).toEqual([]);
  await page.click('[data-film]');
  await expect(page.locator('.film iframe')).toHaveAttribute('src', /879866269/);
  await expect.poll(() => asked.length).toBeGreaterThan(0);
});

test('phone menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/');
  const button = page.getByRole('button', { name: 'Menu' });
  await expect(button).toHaveText('');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#panel-all a[href="/pricing"]').first().click();
  await page.waitForURL('**/pricing');
  await expect(page.locator('#panel-all')).toBeHidden();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('text and links are still there', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.locator('a[href="/demo"]').count()).toBeGreaterThan(1);
  });
});
