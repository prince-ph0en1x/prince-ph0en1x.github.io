/** Everything here only rearranges text that is already on the page. Without JavaScript each block reads as plain lists and paragraphs. */
type Attrs = Record<string, string | boolean | ((e: any) => void)>;
const el = <T extends HTMLElement = HTMLElement>(tag: string, attrs: Attrs = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag) as T;
  for (const [k, v] of Object.entries(attrs)) typeof v === 'function' ? n.addEventListener(k, v) : v !== false && n.setAttribute(k, v === true ? '' : v);
  n.append(...kids);
  return n;
};
const btn = (label: string, click: () => void, cls = 'btn') => el<HTMLButtonElement>('button', { type: 'button', class: cls, click }, label);
const tag = (n: string) => n.toUpperCase();
const kids = (n: Element, sel: string) => [...n.children].filter((c): c is HTMLElement => c.matches(sel));
const holdsHash = (n: Element) => { const id = decodeURIComponent(location.hash.slice(1)); return !!id && [...n.querySelectorAll('[id],[name]')].concat(n).some((x) => x.id === id || x.getAttribute('name') === id); };

/* header */
const root = document.documentElement;
document.getElementById('theme')?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
});
const burger = document.querySelector<HTMLButtonElement>('.burger');
burger?.addEventListener('click', () => burger.setAttribute('aria-expanded', String(document.getElementById('menu')!.classList.toggle('open'))));
const mores = document.querySelectorAll<HTMLButtonElement>('.more');
const closeMenus = (keep?: Element) => mores.forEach((m) => m !== keep && m.setAttribute('aria-expanded', 'false'));
mores.forEach((m) => m.addEventListener('click', () => { closeMenus(m); m.setAttribute('aria-expanded', String(m.getAttribute('aria-expanded') !== 'true')); }));
document.addEventListener('click', (e) => { if (!(e.target as Element).closest('.menu')) closeMenus(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenus(); });

/* search: the code and the text of the site load when the field is first used */
const find = document.querySelector<HTMLFormElement>('#find');
find?.addEventListener('focusin', () => import('./search').then((m) => m.search(find)), { once: true });
document.addEventListener('keydown', (e) => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target as Element).closest?.('input, textarea, select, [contenteditable]')) { e.preventDefault(); find?.querySelector('input')!.focus(); } });

/* background film: plays only when motion is welcome; controls stay available either way */
document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]').forEach((v) => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {}); });

/* one card at a time */
function deck(n: HTMLElement) {
  const list = n.querySelector('ul,ol')!;
  const items = kids(list, 'li');
  const label = n.getAttribute('label') ?? 'Card';
  items.forEach((li) => { const d = el('div'); d.append(...li.childNodes); li.append(d); });
  let i = 0;
  const out = el('output', { 'aria-live': 'polite' });
  const go = (k: number) => { i = (k + items.length) % items.length; items.forEach((li, j) => li.classList.toggle('on', j === i)); out.textContent = `${label} ${i + 1} of ${items.length}`; };
  const all = btn('Show all', () => { const on = n.classList.toggle('all'); all.textContent = on ? 'One at a time' : 'Show all'; step.forEach((b) => (b.hidden = on)); out.hidden = on; });
  const step = [btn('Previous', () => go(i - 1)), btn('Next', () => go(i + 1), 'btn primary'), btn('Random', () => go(i + 1 + Math.floor(Math.random() * (items.length - 1))))];
  n.classList.add('ready');
  n.append(el('div', { class: 'deck-bar' }, ...step, all, out));
  go(0);
}

/* `*Theme* - a; b; ~~c~~` becomes a heading with chips */
function chips(n: HTMLElement) {
  const list = n.querySelector('ul')!;
  list.classList.add('chip-set');
  for (const li of kids(list, 'li')) {
    const first = li.firstChild!;
    let title = '';
    if (first instanceof HTMLElement && tag(first.tagName) === 'EM') { title = first.textContent!; first.remove(); }
    else { const t = first.textContent ?? ''; title = t.split(' - ')[0]; first.textContent = t.slice(title.length); }
    if (li.firstChild) li.firstChild.textContent = li.firstChild.textContent!.replace(/^\s*-\s*/, '');
    const box = el('div', { class: 'chips' });
    let cur = el('span');
    const flush = () => { const s = cur.textContent!.trim(); if (s && s !== '...') { if (cur.querySelector('del')) cur.className = 'past'; box.append(cur); } cur = el('span'); };
    for (const c of [...li.childNodes]) {
      if (c.nodeType === 3) c.textContent!.split(';').forEach((s, k) => { if (k) flush(); cur.append(s); });
      else { if (c instanceof HTMLElement && c.tagName === 'A') { flush(); box.append(el('span', { class: 'more-link', style: 'background:none' }, c)); } else cur.append(c); }
    }
    flush();
    li.replaceChildren(el('span', { class: 'chip-head' }, title.trim()), box);
  }
  const past = list.querySelectorAll('.past').length;
  if (past) { const b = btn('Current interests only', () => b.setAttribute('aria-pressed', String(n.classList.toggle('current')))); b.setAttribute('aria-pressed', 'false'); b.style.marginBottom = '18px'; n.prepend(b); }
  n.classList.add('ready');
}

/* a book of poems, one page at a time; the address follows the poem, so links to a poem and the Back button work */
function book(n: HTMLElement) {
  const page = n.querySelector<HTMLElement>('.poems')!, list = n.querySelector('details')!;
  const poems = kids(page, '.poem'), links = [...list.querySelectorAll('a')];
  const id = (k: number) => links[k].hash;
  const find = () => links.findIndex((a) => a.hash === location.hash);
  const small = matchMedia('(max-width: 860px)');
  let at = 0;
  const out = el('output', { 'aria-live': 'polite' });
  const show = (k: number) => {
    at = k;
    poems.forEach((p, j) => p.classList.toggle('on', j === k));
    links.forEach((a, j) => (j === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const box = links[k].parentElement!.parentElement!, y = links[k].offsetTop - box.offsetTop;
    if (y < box.scrollTop || y > box.scrollTop + box.clientHeight - 48) box.scrollTop = y - box.clientHeight / 2;
    out.textContent = `${k + 1} of ${poems.length}`;
    prev.disabled = k === 0; next.disabled = k === poems.length - 1;
    onward.hidden = next.disabled; if (!next.disabled) onward.textContent = `Next: ${links[k + 1].textContent}`;
  };
  const turn = (k: number) => { if (k < 0 || k >= poems.length) return; history.pushState(null, '', id(k)); show(k); if (page.getBoundingClientRect().top < 64) page.scrollIntoView({ behavior: 'instant' }); };
  const prev = btn('Previous', () => turn(at - 1)), next = btn('Next', () => turn(at + 1), 'btn primary'), onward = btn('', () => turn(at + 1));
  const random = btn('Random', () => turn((at + 1 + Math.floor(Math.random() * (poems.length - 1))) % poems.length));
  const all = btn('Show all', () => { const on = n.classList.toggle('all'); all.textContent = on ? 'One at a time' : 'Show all'; [prev, next, random, out].forEach((b) => (b.hidden = on)); page.scrollIntoView({ behavior: 'instant' }); });
  page.prepend(el('div', { class: 'deck-bar' }, prev, next, random, all, out));
  page.append(el('div', { class: 'deck-bar onward' }, onward));
  page.addEventListener('keydown', (e) => { if (n.classList.contains('all') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') turn(at + 1); if (e.key === 'ArrowLeft') turn(at - 1); });
  const follow = () => { const k = find(); if (k < 0) return; show(k); if (small.matches) list.open = false; (n.classList.contains('all') ? poems[k] : page).scrollIntoView({ behavior: 'instant' }); };
  n.classList.add('ready');
  show(Math.max(0, find()));
  follow();
  addEventListener('hashchange', follow);
}

/* paragraphs, or sections with pictures, along a line */
function steps(n: HTMLElement) {
  const labels = (n.getAttribute('labels') ?? '').split('|');
  const parts = kids(n, n.querySelector(':scope > section') ? 'section' : 'p');
  if (parts.length !== labels.length) return;
  const show = (k: number) => { parts.forEach((p, j) => (p.hidden = j !== k)); tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === k)); t.tabIndex = j === k ? 0 : -1; t.classList.toggle('done', j <= k); }); next.hidden = k === parts.length - 1; at = k; bar.scrollLeft = tabs[k].offsetLeft - bar.offsetLeft - (bar.clientWidth - tabs[k].offsetWidth) / 2; };
  let at = 0;
  const tabs = labels.map((l, k) => { const b = btn(l, () => show(k), ''); b.setAttribute('role', 'tab'); return b; });
  const next = btn('Next', () => show(at + 1), 'btn primary');
  const all = btn('Read all', () => { parts.forEach((p) => (p.hidden = false)); bar.hidden = next.hidden = all.hidden = true; });
  const bar = el('div', { class: 'stepper', role: 'tablist' }, ...tabs);
  arrows(bar, tabs);
  parts.forEach((p) => p.setAttribute('role', 'tabpanel'));
  n.prepend(bar);
  n.append(el('div', { class: 'deck-bar' }, next, all));
  show(0);
}
function arrows(bar: HTMLElement, tabs: HTMLButtonElement[]) {
  bar.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const t = tabs[(tabs.indexOf(document.activeElement as HTMLButtonElement) + d + tabs.length) % tabs.length]; t.click(); t.focus(); });
}

/* sections under h4 become tabs */
function tabset(n: HTMLElement) {
  const secs: HTMLElement[] = [];
  for (const c of [...n.children]) { if (c.tagName === 'H4') secs.push(el('section', { role: 'tabpanel' })); secs.at(-1)?.append(c); }
  n.append(...secs);
  const show = (k: number) => { secs.forEach((s, j) => (s.hidden = j !== k)); tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === k)); t.tabIndex = j === k ? 0 : -1; }); };
  const tabs = secs.map((s, k) => { const b = btn(s.firstElementChild!.textContent!.trim(), () => show(k)); b.setAttribute('role', 'tab'); const c = s.querySelectorAll(':scope > ul > li').length; if (c) b.append(el('span', { class: 'n' }, String(c))); return b; });
  const bar = el('div', { class: 'tabbar', role: 'tablist' }, ...tabs);
  arrows(bar, tabs);
  n.prepend(bar);
  if (n.hasAttribute('zoom')) n.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
    const holder = img.closest('p') ?? img.parentElement!;
    const link = img.closest('a');
    const z = el('div', { class: 'zoomer', tabindex: '0', role: 'region', 'aria-label': `${img.alt}, scrollable` }, img);
    const toggle = () => { b.textContent = z.classList.toggle('in') ? 'Zoom out' : 'Zoom in'; };
    const b = btn('Zoom in', toggle);
    img.addEventListener('click', (e) => { const r = img.getBoundingClientRect(); const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height; toggle(); z.scrollTo(fx * z.scrollWidth - z.clientWidth / 2, fy * z.scrollHeight - z.clientHeight / 2); });
    const bar = el('div', { class: 'deck-bar' }, b);
    if (link) { link.textContent = 'Open the full image'; bar.append(link); }
    holder.replaceWith(z, bar);
  });
  const sync = () => { const k = secs.findIndex(holdsHash); if (k >= 0) { show(k); document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } };
  show(0); sync(); addEventListener('hashchange', sync);
}

/* long lists: years, tags, search */
type Item = { nodes: HTMLElement[]; text: string; years: number[]; tags: string[] };
const splitList = (s: string) => s.split(/[;,]/).map((x) => x.trim()).filter(Boolean);
function filter(n: HTMLElement) {
  const mode = n.getAttribute('mode')!;
  const items: Item[] = [];
  const text = (h: HTMLElement) => h.textContent!.toLowerCase();
  const heads: HTMLElement[] = [];
  if (mode === 'reading') {
    let year = 0;
    for (const c of [...n.children] as HTMLElement[]) {
      if (/^H\d$/.test(c.tagName)) { year = Number(c.textContent!.match(/\d{4}/)?.[0] ?? 0); heads.push(c); }
      else if (c.tagName === 'UL') kids(c, 'li').forEach((li) => items.push({ nodes: [li], text: text(li), years: year ? [year] : [], tags: [...li.querySelectorAll('small')].flatMap((s) => splitList(s.textContent!)) }));
    }
  } else if (mode === 'companies' || mode === 'programs') {
    n.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((tr) => { const c = [...tr.cells].map((x) => x.textContent!.trim());
      items.push({ nodes: [tr], text: text(tr), years: mode === 'programs' && /^\d{4}/.test(c[2] ?? '') ? [Number(c[2].slice(0, 4))] : [], tags: mode === 'companies' ? splitList(c[1] ?? '') : [(c[1] ?? '').match(/^(Integrated|[A-Z][A-Za-z]*\.? ?[A-Z]?[a-z]*\.|[A-Z][A-Za-z]+)/)?.[0] ?? ''].filter(Boolean) }); });
  } else {
    n.querySelectorAll<HTMLElement>(':scope > ul > li').forEach((li) => {
      const s = li.textContent!;
      if (mode === 'projects') { const m = [...li.querySelectorAll('small')].map((x) => x.textContent!).find((x) => /['’‘]\d\d\)/.test(x)); items.push({ nodes: [li], text: text(li), years: m ? [2000 + Number(m.match(/['’‘](\d\d)\)/)![1])] : [], tags: m ? splitList(m.replace(/[()]/g, '').replace(/['’‘]\d\d/, '')) : [] }); }
      else if (mode === 'talks') items.push({ nodes: [li], text: text(li), years: [...li.querySelectorAll('li')].map((x) => Number(x.textContent!.trim().slice(0, 4))).filter((y) => y > 1990), tags: [...new Set([...li.querySelectorAll('a.ref')].map((a) => a.textContent!))] });
      else { const e = li.querySelector('em')?.textContent ?? ''; items.push({ nodes: [li], text: text(li), years: (e.match(/\d{4}/g) ?? []).map(Number), tags: [e.replace(/\d{4}/, '').trim()].filter(Boolean) }); void s; }
    });
  }
  if (!items.length) return;
  if (mode === 'reading') n.querySelectorAll('small strong').forEach((s) => { s.setAttribute('title', 'Major background work'); s.append(el('span', { class: 'sr-only' }, ' (major background work)')); });
  const tally = (get: (i: Item) => (string | number)[]) => { const m = new Map<string | number, number>(); items.forEach((i) => new Set(get(i)).forEach((k) => m.set(k, (m.get(k) ?? 0) + 1))); return m; };
  const byYear = tally((i) => i.years), byTag = tally((i) => i.tags);
  let year = Number(new URLSearchParams(location.search).get('year')) || 0, pick = '', q = '';
  if (!byYear.has(year)) year = 0;
  const ui = el('div', { class: 'filter-ui' });
  /* a list with tick boxes shows how much of it is done, and can show either half */
  let state = '';
  const ticked = (i: Item) => (i.nodes[0].querySelector<HTMLInputElement>('input[type=checkbox]')?.checked ? 'Read' : 'To read');
  const stateBtns: [string, HTMLElement][] = [];
  if (n.hasAttribute('progress')) {
    const done = items.filter((i) => ticked(i) === 'Read').length, sum = `${done} of ${items.length} read`;
    ui.append(el('div', { class: 'progress' }, el('strong', {}, sum), el('progress', { max: String(items.length), value: String(done), 'aria-label': sum })));
    const row = el('div', { class: 'row', role: 'group', 'aria-label': 'Show' });
    for (const [s, c] of [['To read', items.length - done], ['Read', done]] as const) { const b = btn(s, () => { state = state === s ? '' : s; run(); }); b.append(el('span', { class: 'n' }, String(c))); row.append(b); stateBtns.push([s, b]); }
    ui.append(row);
  }
  const yearBtns: [number, HTMLElement][] = [];
  if (byYear.size > 2 && mode !== 'service') {
    const ys = [...byYear.keys()].map(Number), max = Math.max(...byYear.values());
    const bar = el('div', { class: 'years', role: 'group', 'aria-label': 'Filter by year' });
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const c = byYear.get(y) ?? 0;
      const b = el<HTMLButtonElement>('button', { type: 'button', 'aria-label': `${y}: ${c}`, click: () => { year = year === y ? 0 : y; run(); } }, el('b', {}, c ? String(c) : ''), el('i', { style: `height:${c ? (c / max) * 80 : 0}px` }), el('span', {}, ys.length > 9 ? `’${String(y).slice(2)}` : String(y)));
      b.disabled = !c; if (!c) (b.children[1] as HTMLElement).style.minHeight = '1px';
      bar.append(b); yearBtns.push([y, b]);
    }
    ui.append(bar);
  }
  const tagBtns: [string, HTMLElement][] = [];
  if (byTag.size > 1) {
    const row = el('div', { class: 'row', role: 'group', 'aria-label': 'Filter by tag' });
    const sorted = [...byTag].sort((a, b) => b[1] - a[1]);
    sorted.forEach(([t, c], k) => { const b = btn(String(t), () => { pick = pick === t ? '' : String(t); run(); }); b.append(el('span', { class: 'n' }, String(c))); if (k >= 12) b.hidden = true; row.append(b); tagBtns.push([String(t), b]); });
    if (sorted.length > 12) { const m = btn(`${sorted.length - 12} more`, () => { tagBtns.forEach(([, b]) => (b.hidden = false)); m.remove(); }); row.append(m); }
    ui.append(row);
  }
  const search = el<HTMLInputElement>('input', { type: 'search', class: 'field', placeholder: 'Search this list', 'aria-label': 'Search this list', input: () => { q = search.value.trim().toLowerCase(); run(); } });
  const count = el('output', { 'aria-live': 'polite' });
  const clear = btn('Clear', () => { year = 0; pick = q = state = search.value = ''; run(); });
  ui.append(el('div', { class: 'row' }, search, clear, count));
  const run = () => {
    let shown = 0;
    for (const i of items) { const ok = (!year || i.years.includes(year)) && (!pick || i.tags.includes(pick)) && (!q || i.text.includes(q)) && (!state || ticked(i) === state); i.nodes.forEach((x) => (x.hidden = !ok)); shown += +ok; }
    heads.forEach((h) => { const ul = h.nextElementSibling; h.hidden = !!ul && ul.tagName === 'UL' && !kids(ul, 'li').some((l) => !l.hidden); });
    yearBtns.forEach(([y, b]) => b.setAttribute('aria-pressed', String(y === year)));
    ui.querySelector('.years')?.classList.toggle('some', !!year);
    tagBtns.forEach(([t, b]) => b.setAttribute('aria-pressed', String(t === pick)));
    stateBtns.forEach(([s, b]) => b.setAttribute('aria-pressed', String(s === state)));
    clear.hidden = !(year || pick || q || state);
    count.textContent = shown === items.length ? `${items.length} entries` : shown ? `${shown} of ${items.length}` : 'Nothing matches. Clear the filters to see everything.';
  };
  n.prepend(ui);
  run();
  if (year) n.scrollIntoView();
}

/* [3.1.1] numbered propositions: indented, collapsible */
function tree(n: HTMLElement) {
  const rows = kids(n, 'p').map((p) => ({ p, id: p.textContent!.match(/^\s*\[([\d.]+)\]/)?.[1] ?? '' })).filter((r) => r.id);
  const closed = new Set<string>();
  const run = () => rows.forEach((r) => (r.p.hidden = [...closed].some((c) => r.id.startsWith(c + '.'))));
  const marks: [string, HTMLButtonElement][] = [];
  for (const r of rows) {
    r.p.style.marginLeft = `${(r.id.split('.').length - 1) * 26}px`;
    const t = r.p.firstChild!; t.textContent = t.textContent!.replace(/^\s*\[[\d.]+\]\s*/, '');
    if (rows.some((x) => x.id.startsWith(r.id + '.'))) {
      const b = btn('', () => { closed.has(r.id) ? closed.delete(r.id) : closed.add(r.id); draw(); }, 'num'); marks.push([r.id, b]); r.p.prepend(b);
    } else r.p.prepend(el('span', { class: 'num' }, r.id));
  }
  const draw = () => { marks.forEach(([id, b]) => { b.textContent = `${id} ${closed.has(id) ? '+' : '−'}`; b.setAttribute('aria-expanded', String(!closed.has(id))); }); run(); };
  const outline = btn('Outline only', () => { const some = closed.size; closed.clear(); if (!some) marks.forEach(([id]) => closed.add(id)); outline.textContent = some ? 'Outline only' : 'Show everything'; draw(); });
  n.classList.add('ready');
  n.prepend(el('div', { class: 'deck-bar', style: 'margin:0 0 12px' }, outline));
  draw();
}

const kinds: Record<string, (n: HTMLElement) => void> = { 'x-deck': deck, 'x-poems': book, 'x-chips': chips, 'x-steps': steps, 'x-tabs': tabset, 'x-filter': filter, 'x-tree': tree };
for (const [sel, run] of Object.entries(kinds)) document.querySelectorAll<HTMLElement>(sel).forEach((n) => { try { run(n); } catch (e) { console.error(sel, e); } });

/* animated cards on About Me, Interests, Musings and Creō */
if (document.querySelector('canvas.fave')) import('./faves');

/* contents list follows the reader */
const links = [...document.querySelectorAll<HTMLAnchorElement>('.aside a[href^="#"]')];
if (links.length) {
  const spots = links.map((a) => { const id = decodeURIComponent(a.hash.slice(1)); return document.getElementById(id) ?? document.getElementsByName(id)[0]; });
  let queued = false;
  const mark = () => { queued = false; let k = -1, best = -Infinity; spots.forEach((s, i) => { if (!s?.getClientRects().length && !s?.offsetParent) return; const y = s.getBoundingClientRect().top; if (y < 140 && y >= best) { best = y; k = i; } }); links.forEach((a, i) => a.classList.toggle('on', i === k)); };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
}
export {};
