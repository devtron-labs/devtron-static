// Checks titles, descriptions, headings, canonical links, share images, structured data and image text on every built page.
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const bad = [];
const titles = new Map();
const files = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html') && f !== '404.html');
for (const f of files) {
  const h = readFileSync(`dist/${f}`, 'utf8');
  const url = '/' + f.replaceAll('\\', '/').replace(/\.html$/, '').replace(/^index$/, ''); // prettier-ignore
  const get = (r) => (h.match(r)?.[1] ?? '').replaceAll('&amp;', '&');
  const say = (m) => bad.push(`${url}: ${m}`);
  const title = get(/<title>(.*?)<\/title>/s);
  const description = get(/name="description" content="(.*?)"/s);
  if (title.length < 15 || title.length > 62) say(`title has ${title.length} characters, use 15 to 62`);
  if (titles.has(title)) say(`same title as ${titles.get(title)}`);
  titles.set(title, url);
  if (description.length < 110 || description.length > 160) say(`description has ${description.length} characters, use 110 to 160`); // prettier-ignore
  if ((h.match(/<h1/g) ?? []).length !== 1) say('needs exactly one h1');
  if (get(/rel="canonical" href="(.*?)"/) !== `https://devtron.ai${url}`) say('canonical link is wrong');
  const og = get(/og:image" content="https:\/\/devtron\.ai(.*?)"/);
  if (!og || !existsSync(`dist${og}`)) say(`share image is missing: ${og}`);
  for (const [, json] of h.matchAll(/<script[^>]*ld\+json[^>]*>(.*?)<\/script>/gs)) {
    try {
      JSON.parse(json);
    } catch {
      say('structured data is not valid JSON');
    }
  }
  for (const [img] of h.matchAll(/<img[^>]*>/g)) {
    if (!/\balt[=\s>]/.test(img)) say(`image without alt: ${img.slice(0, 90)}`);
  }
  const main = h.split('<main')[1].split('</main>')[0];
  const levels = [...main.matchAll(/<h([1-6])/g)].map((m) => +m[1]);
  if (levels.some((l, i) => i && l > levels[i - 1] + 1)) say('a heading level is skipped');
}
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
console.log(
  `${files.length} pages checked: titles, descriptions, headings, share images and structured data are fine.`,
);
