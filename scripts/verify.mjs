// Checks the built site: every old URL exists, every internal link, image and #anchor resolves, nothing is left unrendered.
import fs from 'node:fs';
import path from 'node:path';

const files = new Set(fs.readdirSync('dist', { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name).replaceAll('\\', '/').slice(4)));
const bad = [];
const target = (p) => { p = decodeURIComponent(p); return p.endsWith('/') ? `${p}index.html` : p; }; // exact case: GitHub Pages is case-sensitive
for (const u of JSON.parse(fs.readFileSync('scripts/url-manifest.json', 'utf8'))) if (!files.has(target(u))) bad.push(`missing old URL ${u}`);

const pages = [...files].filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((f) => [f, fs.readFileSync(`dist${f}`, 'utf8')]));
const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&#38;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const ids = Object.fromEntries(pages.map((f) => [f, new Set([...html[f].matchAll(/\s(?:id|name)="([^"]*)"/g)].map((m) => unescape(m[1])))]));
let links = 0;
for (const f of pages) {
  const base = `https://aritrasarkar.com${f.replace(/index\.html$/, '')}`;
  const body = html[f].replace(/<script[\s\S]*?<\/script>/g, '');
  for (const [, , raw] of body.matchAll(/\s(href|src|poster)="([^"]*)"/g)) {
    const url = unescape(raw);
    if (/^(mailto:|data:|javascript:)/.test(url)) continue;
    let u; try { u = new URL(url, base); } catch { bad.push(`${f}: bad URL ${url}`); continue; }
    if (u.hostname !== 'aritrasarkar.com') continue;
    links++;
    const t = target(u.pathname);
    if (!files.has(t)) bad.push(`${f}: broken ${url}`);
    else if (u.hash && ids[t] && !ids[t].has(decodeURIComponent(u.hash.slice(1)))) bad.push(`${f}: no anchor ${url}`);
  }
  if (/katex-error/.test(body)) bad.push(`${f}: formula did not render`);
  if (/\{%|\{\{\s|\{:\s*\.|\]\(http/.test(body.replace(/<(pre|code)[\s\S]*?<\/\1>/g, ''))) bad.push(`${f}: leftover source syntax: ${body.match(/.{40}(\{%|\{\{\s|\{:\s*\.|\]\(http).{40}/)?.[0]}`);
  if (/<!--(?!\[|astro)/.test(body.replace(/<!--\s*-->|<!--\/?\$?-->/g, ''))) bad.push(`${f}: hidden comment published: ${body.match(/<!--.{60}/)?.[0]}`);
  if (!/<h1/.test(body) && !/http-equiv="refresh"/.test(body)) bad.push(`${f}: no h1`);
}
console.log(`${pages.length} pages, ${links} internal links and images checked, ${bad.length} problems`);
if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); }
