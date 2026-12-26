// Serves dist/ the way the production server does: /pricing answers with pricing.html. Used by the tests.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const port = Number(process.argv[2] ?? 4330);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' }; // prettier-ignore

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = path === '/' ? '/index.html' : extname(path) ? path : `${path}.html`;
  const send = async (f, status) => {
    const body = await readFile(join('dist', f));
    res.writeHead(status, { 'Content-Type': types[extname(f)] ?? 'application/octet-stream' }).end(body);
  };
  await send(file, 200).catch(() => send('/404.html', 404));
}).listen(port, () => console.log(`http://localhost:${port}`));
