/** Search in the header. Loaded, with the text of the site, when the field is first used. Nothing typed here leaves the browser. */
type Entry = { u: string; p: string; h?: string; t: string; title: string; text: string };
/** Lower case without accents, one character for one, so places found here are places in the original. */
const fold = (s: string) => s.toLowerCase().replace(/[^\x00-\x7f]/g, (c) => c.normalize('NFD')[0]).replace(/[’‘]/g, "'");
const SHOWN = 20;

export function search(form: HTMLFormElement) {
  const field = form.querySelector('input')!, panel = form.querySelector<HTMLElement>('.found')!, list = panel.querySelector('ul')!, note = panel.querySelector('output')!;
  let entries: Entry[] | undefined, failed = false;
  const links = () => [...list.querySelectorAll('a')];
  const open = (on: boolean) => { panel.hidden = !on; };

  /** the words that were searched for are marked */
  const marked = (text: string, words: string[]) => {
    const low = fold(text), hits = words.flatMap((w) => { const at: [number, number][] = []; for (let i = low.indexOf(w); i >= 0; i = low.indexOf(w, i + w.length)) at.push([i, i + w.length]); return at; }).sort((a, b) => a[0] - b[0]);
    const out: (string | Node)[] = []; let at = 0;
    for (const [a, b] of hits) { if (a < at) continue; const m = document.createElement('mark'); m.textContent = text.slice(a, b); out.push(text.slice(at, a), m); at = b; }
    return [...out, text.slice(at)];
  };
  const starts = (text: string, w: string) => { for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + 1)) if (!i || !/[a-z0-9]/.test(text[i - 1])) return i; return -1; };
  const score = (e: Entry, words: string[], all: string) => {
    let sum = 0; const page = fold(e.p), head = fold(e.h ?? '');
    for (const w of words) {
      const s = (starts(head, w) >= 0 ? 12 : head.includes(w) ? 5 : 0) + (starts(page, w) >= 0 ? (e.h ? 3 : 16) : 0) + (starts(e.text, w) >= 0 ? 4 + Math.min(4, e.text.split(w).length - 1) : e.text.includes(w) ? 1 : 0);
      if (!s) return 0; sum += s;
    }
    return sum + (words.length > 1 && e.text.includes(all) ? 10 : 0) + (head === all || (!e.h && page === all) ? 20 : 0);
  };
  const row = (e: Entry, words: string[]) => {
    const a = document.createElement('a'); a.href = e.u;
    const title = document.createElement('strong'); title.append(...marked(e.h ?? e.p, words)); a.append(title);
    if (e.h) { const from = document.createElement('span'); from.className = 'from'; from.textContent = e.p; a.append(from); }
    const at = Math.min(...words.map((w) => { const i = starts(e.text, w); return i < 0 ? (e.text.indexOf(w) + 1 || 1e9) - 1 : i; })), found = at < 1e8;
    const a0 = found ? Math.max(0, at - 50) : 0, a1 = a0 ? e.t.indexOf(' ', a0) + 1 : 0, bit = e.t.slice(a1, a1 + 150);
    if (bit) { const p = document.createElement('span'); p.append(a1 ? '… ' : '', ...marked(bit, words), a1 + 150 < e.t.length ? ' …' : ''); a.append(p); }
    const li = document.createElement('li'); li.append(a); return li;
  };
  const run = () => {
    const all = fold(field.value.trim()), words = [...new Set(all.split(/\s+/).filter(Boolean))];
    if (all.length < 2) { list.replaceChildren(); return open(false); }
    open(true);
    if (!entries) { list.replaceChildren(); note.textContent = failed ? 'Search could not be loaded. Check your connection and try again.' : 'Loading…'; return; }
    const hits = entries.map((e) => [score(e, words, all), e] as const).filter(([s]) => s).sort((a, b) => b[0] - a[0]);
    list.replaceChildren(...hits.slice(0, SHOWN).map(([, e]) => row(e, words))); list.scrollTop = 0;
    note.textContent = !hits.length ? `Nothing found for “${field.value.trim()}”` : hits.length > SHOWN ? `Best ${SHOWN} of ${hits.length} results` : `${hits.length} result${hits.length > 1 ? 's' : ''}`;
  };
  const load = async () => {
    if (entries) return; failed = false;
    try { const r = await fetch('/search.json'); if (!r.ok) throw new Error(String(r.status)); entries = ((await r.json()) as Entry[]).map((e) => ({ ...e, text: fold(e.t) })); } catch { failed = true; }
    if (field.value) run();
  };
  field.addEventListener('input', () => { if (failed) load(); run(); });
  field.addEventListener('focus', () => { load(); if (field.value) run(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); links()[0]?.click(); });
  form.addEventListener('keydown', (e) => {
    const all = links(), at = all.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === 'Escape') { if (!panel.hidden) { e.preventDefault(); open(false); field.focus(); open(false); } }
    if (e.key === 'ArrowDown' && all.length && !panel.hidden) { e.preventDefault(); all[Math.min(at + 1, all.length - 1)].focus(); }
    if (e.key === 'ArrowUp' && at >= 0) { e.preventDefault(); (all[at - 1] ?? field).focus(); }
  });
  list.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) open(false); });
  document.addEventListener('click', (e) => { if (!form.contains(e.target as Node)) open(false); });
  form.addEventListener('focusout', (e) => { if (e.relatedTarget && !form.contains(e.relatedTarget as Node)) open(false); });
  load();
}
