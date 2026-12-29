import { getCollection, type CollectionEntry } from 'astro:content';
import type { Section } from '../data/site';

export type Page = CollectionEntry<'research' | 'musings' | 'creo' | 'faves' | 'site'>;

const names = ['research', 'musings', 'creo', 'faves', 'site'] as const;
export const allPages = async (): Promise<Page[]> => (await Promise.all(names.map((n) => getCollection(n)))).flat() as Page[];

export const sectionOf = (path: string): Section =>
  /^\/(research|pages)\//.test(path) ? 'research'
  : /^\/musings\//.test(path) ? 'musings'
  : path.startsWith('/creative-corner/') ? 'creo'
  : /^\/(me|faves)\//.test(path) ? 'me' : 'none';

/** The order of pages within each section, for the links at the end of a page: the menu's order, with pages the menu leaves out put after the one they belong to. */
const trails = [
  ['/research/interests/', '/research/interests/sources/', '/pages/1 - research/111_reading_list/', '/research/interests/researchers/', '/research/projects/', '/research/teaching_supervision_talks/', '/research/cv/'],
  ['/musings/my-dharma/', '/musings/agi/', '/musings/quantum/', '/musings/quantum/india/', '/musings/society/'],
  ['/creative-corner/the-night-is-long/', '/creative-corner/art-n-craft/', '/creative-corner/music/', '/creative-corner/photography/', '/creative-corner/recipes/', '/creative-corner/website/'],
  ['art', 'music', 'books', 'movies', 'quotes', 'games', 'food'].map((f) => `/faves/${f}/`),
];
export async function neighbours(permalink: string) {
  const trail = trails.find((t) => t.includes(permalink)) ?? [], at = trail.indexOf(permalink), pages = await allPages();
  const link = (url?: string) => { if (!url) return; const page = pages.find((p) => p.data.permalink === url); if (!page) throw new Error(`No page at ${url}`); return { url: encodeURI(url), title: page.data.title }; };
  return { prev: link(trail[at - 1]), next: at < 0 ? undefined : link(trail[at + 1]) };
}

const uncomment = (s: string) => s.replace(/<!--[\s\S]*?-->/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

/** Words per top-level part of an essay, so the overview can show where the weight lies. */
export function outline(body: string, headings: { depth: number; slug: string; text: string }[], top = Math.min(...headings.filter((h) => h.text.trim()).map((h) => h.depth))): { depth: number; slug: string; text: string; words: number }[] {
  const parts = uncomment(body).split(new RegExp(`^#{${top}} `, 'm')).slice(1);
  const heads = headings.filter((h) => h.depth === top);
  // One heading holding everything ('Posts') says nothing, so go a level deeper.
  if (heads.filter((h) => h.text.trim()).length < 4 && headings.filter((h) => h.depth === top + 1).length > 3) return outline(body, headings, top + 1);
  return heads
    .map((h, i) => ({ ...h, text: h.text.trim(), words: (parts[i] ?? '').replace(/https?:\S+|[|#*_`<>-]/g, ' ').split(/\s+/).filter(Boolean).length }))
    .filter((h) => h.text);
}
