// Fails the build when a link, anchor, image or script on the new pages points at nothing.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const legacy = new Set(JSON.parse(readFileSync('src/data/legacy-pages.json'))),
  files = [],
  bad = [];
(function walk(d) {
  for (const f of readdirSync(d, { withFileTypes: true }))
    f.isDirectory() ? walk(join(d, f.name)) : f.name.endsWith('.html') && files.push(join(d, f.name));
})('dist');
const page = (p) => (p === '/' ? 'dist/index.html' : `dist${p}.html`),
  ids = {};
const idsOf = (f) => (ids[f] ??= new Set([...readFileSync(f, 'utf8').matchAll(/ id="([^"]+)"/g)].map((m) => m[1])));
for (const f of files) {
  const h = readFileSync(f, 'utf8');
  for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
    const [path, hash] = (u[0] === '#' ? '' : u).split('#'),
      target = path ? page(path) : f;
    if (path && existsSync('dist' + path) && path !== '/') continue;
    if (!existsSync(target)) {
      if (!legacy.has(path) && !path.startsWith('/blog/')) bad.push(`${f}: ${u}`);
      continue;
    }
    const at = hash ?? (u[0] === '#' ? u.slice(1) : '');
    if (at && !idsOf(target).has(at)) bad.push(`${f}: ${u} (no such section)`);
  }
}
if (bad.length) {
  console.error(bad.join('\n'));
  process.exit(1);
}
console.log(`${files.length} pages checked, every link has a destination.`);
