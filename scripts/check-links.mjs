// Checks every link and file in the built site. Run `npm run build` first.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist';
if (!existsSync(root)) {
  console.error('Run "npm run build" first.');
  process.exit(1);
}

const pages = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'));
const found = new Map();
for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf8');
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const clean = url.replaceAll('&amp;', '&');
    if (!found.has(clean)) found.set(clean, page);
  }
}

const home = readFileSync(join(root, 'index.html'), 'utf8');
const ownSite = home.match(/rel="canonical" href="([^"]+)"/)?.[1] ?? '';
let broken = 0;
const report = (state, url, page) => {
  if (state === 'BROKEN') broken += 1;
  console.log(`${state.padEnd(14)} ${url}${state === 'BROKEN' ? `  (in ${page})` : ''}`);
};

for (const [url, page] of found) {
  if (/^(mailto:|data:)/.test(url)) continue;
  if (url.startsWith('#') || url.startsWith('/#')) {
    const id = url.split('#')[1];
    const html = url.startsWith('/#') ? home : readFileSync(join(root, page), 'utf8');
    report(html.includes(`id="${id}"`) ? 'ok' : 'BROKEN', url, page);
  } else if (url.startsWith('/')) {
    const file = join(root, decodeURIComponent(url.split(/[?#]/)[0]));
    report(existsSync(file) ? 'ok' : 'BROKEN', url, page);
  } else if (!(url === ownSite || url === `${ownSite}404/`)) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) });
      // LinkedIn, Google Scholar and some others refuse scripts, so open those yourself.
      report(res.ok ? 'ok' : [404, 410].includes(res.status) ? 'BROKEN' : 'check by hand', url, page);
    } catch {
      report('check by hand', url, page);
    }
  }
}
console.log(broken ? `\n${broken} broken` : '\nNo broken links found.');
process.exit(broken ? 1 : 0);
