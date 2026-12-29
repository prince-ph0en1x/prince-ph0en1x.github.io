import { visit, SKIP } from 'unist-util-visit';

const text = (n) => (n.type === 'text' ? n.value : (n.children ?? []).map(text).join(''));

/** Heading ids identical to the ones Jekyll (kramdown) generated, so old deep links keep working: ASCII only, no leading digits. */
export const kramdownId = (raw) =>
  raw.replace(/^[^a-zA-Z]+/, '').replace(/[^a-zA-Z0-9 -]/g, '').replace(/ /g, '-').toLowerCase() || 'section';

/** `<x-poems>` holds one poem under each h3. Wraps every poem and puts a contents list in front; without JavaScript they simply follow one another. */
function bindPoems(tree) {
  const at = (s) => tree.children.findIndex((n) => n.type === 'raw' && n.value.trim() === s);
  const from = at('<x-poems>'), to = at('</x-poems>');
  if (from < 0) return;
  const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
  const poems = [];
  for (const n of tree.children.slice(from + 1, to)) { if (n.tagName === 'h3') poems.push(el('section', { className: ['poem'] }, [])); poems.at(-1)?.children.push(n); }
  const list = poems.map(({ children: [h] }) => el('li', {}, [el('a', { href: `#${h.properties.id}` }, [{ type: 'text', value: text(h).trim() }])]));
  const fold = { type: 'raw', value: '<script>if(matchMedia("(max-width:860px)").matches)document.currentScript.previousElementSibling.open=false</script>' };
  tree.children.splice(from, to - from + 1, el('x-poems', {}, [
    el('details', { open: true }, [el('summary', {}, [{ type: 'text', value: 'Contents' }]), el('ol', {}, list)]), fold,
    el('div', { className: ['poems'] }, poems),
  ]));
}

/** Some tables keep private notes in commented-out columns; those would show as blank columns. */
function dropEmptyColumns(table) {
  const rows = [];
  visit(table, 'element', (n) => { if (n.tagName === 'tr') rows.push(n); });
  const cells = (r) => r.children.filter((c) => c.type === 'element');
  const blank = (n) => n.type === 'text' ? !n.value.trim() : n.type === 'comment' || n.type === 'mdxTextExpression' ? true : n.type === 'raw' ? !n.value.replace(/<!--[\s\S]*?-->/g, '').trim() : n.tagName !== 'img' && (n.children ?? []).every(blank);
  for (let i = Math.max(...rows.map((r) => cells(r).length)) - 1; i >= 0; i--)
    if (rows.every((r) => !cells(r)[i] || blank(cells(r)[i]))) rows.forEach((r) => { const c = cells(r)[i]; if (c) r.children.splice(r.children.indexOf(c), 1); });
}

export function rehypeContent() {
  return (tree) => {
    const seen = new Map();
    visit(tree, (node, i, parent) => {
      // Notes hidden in HTML comments were never published by the old site.
      if (node.type === 'comment' || (node.type === 'raw' && /^\s*<!--[\s\S]*-->\s*$/.test(node.value))) {
        parent.children.splice(i, 1);
        return [SKIP, i];
      }
      if (node.type === 'raw') node.value = node.value.replace(/<!--[\s\S]*?-->/g, '');
      if (node.type !== 'element') return;
      const p = (node.properties ??= {});
      if (/^h[1-6]$/.test(node.tagName) && !p.id) {
        const id = kramdownId(node.data?.raw ?? text(node));
        const n = seen.get(id) ?? -1;
        seen.set(id, n + 1);
        p.id = n >= 0 ? `${id}-${n + 1}` : id;
      }
      if (node.tagName === 'li') {
        let first = node.children.find((c) => c.type !== 'text' || c.value.trim()); let box = node;
        if (first?.tagName === 'p') { box = first; first = box.children[0]; }
        const date = first?.type === 'text' && first.value.match(/^\s*(\d{4}-\d\d-\d\d): /);
        if (date) { first.value = first.value.slice(date[0].length); box.children.splice(box.children.indexOf(first), 0, { type: 'element', tagName: 'time', properties: { dateTime: date[1] }, children: [{ type: 'text', value: date[1] }] }, { type: 'text', value: ' ' }); }
      }
      if (node.tagName === 'img') Object.assign(p, { loading: 'lazy', decoding: 'async' });
      if (node.tagName === 'table') {
        dropEmptyColumns(node);
        parent.children[i] = { type: 'element', tagName: 'div', properties: { className: ['table-wrap'], tabIndex: 0, role: 'region', ariaLabel: 'Table' }, children: [node] };
        return SKIP;
      }
      if (node.tagName === 'a' && /^https?:/.test(p.href ?? '')) p.rel = 'noopener';
    });
    bindPoems(tree);
  };
}
