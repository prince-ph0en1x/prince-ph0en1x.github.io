/** The text of the site, one entry per heading, for the search field in the header. Made at build time; pages kept out of search engines and locked pages are left out. */
import { render } from 'astro:content';
import { allPages } from '../lib/content';
const plain = (s: string) => s
  .replace(/^import .*$/gm, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<\/?[a-zA-Z][^>]*>/g, ' ').replace(/^\[[^\]]+\]:.*$/gm, '')
  .replace(/!?\[([^\]]*)\]\((?:[^()\s]|\([^()]*\))*(?:\s"[^"]*")?\)/g, '$1').replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1').replace(/^\s*[-*]\s\[[ x]\]/gm, '')
  .replace(/^\s*\|?[-:| ]{4,}$/gm, '').replace(/&nbsp;|&emsp;/g, ' ').replace(/&amp;/g, '&').replace(/[*`|~]+|^#+ |^>\s?/gm, ' ').replace(/\s+/g, ' ').trim();
export const GET = async () => {
  const out: { u: string; p: string; h?: string; t: string }[] = [];
  for (const page of await allPages()) {
    const d = page.data; if (d.noindex || d.encrypted) continue;
    const url = encodeURI(d.permalink), { headings } = await render(page);
    const body = (page.body ?? '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^```.*\n([\s\S]*?)^```\s*$/gm, (_, code: string) => code.replace(/^#/gm, ' '));
    const parts = body.split(/^(?=#{1,6} )/m), first = /^#{1,6} /.test(parts[0]) ? '' : parts.shift()!;
    if (parts.length !== headings.length) throw new Error(`Search index: ${d.permalink} has ${headings.length} headings, but ${parts.length} were found in its text`);
    out.push({ u: url, p: d.title, t: [d.subtitle, d.description, plain(first), ...(d.cards ?? []).map((c) => `${c.title} ${c.text}`), ...(d.gallery ?? []).map((g) => [g.caption, g.title, g.medium, g.year].filter(Boolean).join(', '))].filter(Boolean).join(' ') });
    parts.forEach((part, i) => { const h = headings[i], t = plain(part.replace(/^.*\n?/, '')); if (h.text.trim()) out.push({ u: `${url}#${h.slug}`, p: d.title, h: h.text.trim(), t }); else if (t) out[out.length - 1].t += ` ${t}`; });
  }
  return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } });
};
