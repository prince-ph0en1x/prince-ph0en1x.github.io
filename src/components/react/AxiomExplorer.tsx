import { useEffect, useState } from 'react';

const AXIOMS = ['closure', 'commutativity', 'associativity', 'identity', 'inverses', 'divisibility'];
type Row = { name: string; notes: string; el: HTMLTableRowElement };

/** Reads the table in the article, so editing the table is all it takes to update this. */
export default function AxiomExplorer() {
  const [on, setOn] = useState([true, false, true, true, true, false]);
  const [rows, setRows] = useState<Record<string, Row>>({});
  const key = on.map(Number).join('');

  useEffect(() => {
    const table = [...document.querySelectorAll('table')].find((t) => t.querySelector('th')?.textContent?.trim() === 'A0');
    const found: Record<string, Row> = {};
    table?.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((el) => {
      const c = [...el.cells].map((x) => x.textContent!.trim());
      found[c.slice(0, 6).join('')] = { name: c[6], notes: c[7], el };
    });
    setRows(found);
  }, []);
  const hit = rows[key];

  return (
    <div className="viz">
      <h4>Build a structure</h4>
      <p>Switch axioms on and off to see which of the 64 combinations has a name.</p>
      <div className="row">
        {AXIOMS.map((a, i) => <button key={a} type="button" className="btn" aria-pressed={on[i]} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}>A{i} {a}</button>)}
      </div>
      <div aria-live="polite" style={{ minHeight: 116, marginTop: 20 }}>
        <div style={{ font: '500 32px/1.2 var(--font-serif)' }}>{hit ? (hit.name === '—' ? 'No consistent structure' : hit.name) : on[0] ? 'Not in the table' : 'Not closed'}</div>
        <p style={{ marginTop: 6 }}>{hit?.notes ?? (on[0] ? '' : 'Without closure (A0) the operation can leave the set.')}</p>
        {hit && <button type="button" className="btn" onClick={() => { hit.el.scrollIntoView({ block: 'center' }); hit.el.style.background = 'var(--marker)'; hit.el.style.color = '#222226'; setTimeout(() => hit.el.removeAttribute('style'), 2500); }}>Find it in the table</button>}
      </div>
    </div>
  );
}
