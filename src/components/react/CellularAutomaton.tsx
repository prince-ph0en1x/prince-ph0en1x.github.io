import { useEffect, useRef, useState } from 'react';

const COLS = 241, ROWS = 120;
const NAMED = [30, 54, 90, 110, 184];

export default function CellularAutomaton({ initialRule = 110 }: { initialRule?: number }) {
  const [rule, setRule] = useState(initialRule);
  const [seed, setSeed] = useState(0); // 0 = one live cell, otherwise a random row
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const draw = () => {
      const c = ref.current!, g = c.getContext('2d')!, css = getComputedStyle(c);
      g.fillStyle = css.backgroundColor; g.fillRect(0, 0, COLS, ROWS);
      g.fillStyle = css.color;
      let s = seed;
      const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      let row = Array.from({ length: COLS }, (_, i) => (seed ? +(rand() < 0.5) : +(i === (COLS >> 1))));
      for (let y = 0; y < ROWS; y++) {
        row.forEach((v, x) => v && g.fillRect(x, y, 1, 1));
        row = row.map((v, x) => (rule >> (row[(x + COLS - 1) % COLS] * 4 + v * 2 + row[(x + 1) % COLS])) & 1);
      }
    };
    draw();
    const o = new MutationObserver(draw);
    o.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => o.disconnect();
  }, [rule, seed]);

  return (
    <div className="viz">
      <h4>Rule {rule}</h4>
      <p>Each cell looks at itself and its two neighbours, then follows the table below. Click an outcome to flip it: eight bits of rule, and the rest unfolds downwards.</p>
      <div className="row" style={{ marginBottom: 14 }}>
        {[7, 6, 5, 4, 3, 2, 1, 0].map((n) => {
          const on = (rule >> n) & 1;
          const cell = (v: number, k: number) => <rect key={k} x={k * 14 + 1} y={1} width={12} height={12} fill={v ? 'var(--ink)' : 'var(--bg)'} stroke="var(--muted)" />;
          return (
            <button key={n} type="button" className="btn" style={{ padding: 7 }} aria-pressed={undefined} aria-label={`Neighbourhood ${n.toString(2).padStart(3, '0')} gives ${on}`} onClick={() => setRule(rule ^ (1 << n))}>
              <svg width="42" height="32" aria-hidden="true">{[4, 2, 1].map((b, k) => cell(n & b, k))}<rect x={15} y={18} width={12} height={12} fill={on ? 'var(--ink)' : 'var(--bg)'} stroke="var(--muted)" /></svg>
            </button>
          );
        })}
      </div>
      <canvas ref={ref} width={COLS} height={ROWS} role="img" aria-label={`Rule ${rule}, first ${ROWS} generations`} style={{ width: '100%', background: 'var(--bg)', color: 'var(--ink)', imageRendering: 'pixelated' }} />
      <div className="row" style={{ marginTop: 14 }}>
        <label className="row" style={{ flex: '1 1 260px' }}>Rule <input type="range" min={0} max={255} value={rule} onChange={(e) => setRule(+e.target.value)} style={{ flex: 1 }} /></label>
        {NAMED.map((r) => <button key={r} type="button" className="btn" aria-pressed={r === rule} onClick={() => setRule(r)}>{r}</button>)}
        <button type="button" className="btn" onClick={() => setSeed(seed ? 0 : 1 + Math.floor(Math.random() * 1e6))}>{seed ? 'Start from one cell' : 'Start from noise'}</button>
      </div>
    </div>
  );
}
