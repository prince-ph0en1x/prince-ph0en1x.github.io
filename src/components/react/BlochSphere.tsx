import { useState } from 'react';

type C = [number, number];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const r = Math.SQRT1_2;
const GATES: Record<string, { m: [C, C, C, C]; says: string }> = {
  H: { m: [[r, 0], [r, 0], [r, 0], [-r, 0]], says: 'half a turn about the diagonal between x and z' },
  T: { m: [[1, 0], [0, 0], [0, 0], [r, r]], says: 'an eighth of a turn about z' },
  S: { m: [[1, 0], [0, 0], [0, 0], [0, 1]], says: 'a quarter turn about z' },
  X: { m: [[0, 0], [1, 0], [1, 0], [0, 0]], says: 'half a turn about x, a classical NOT' },
  Z: { m: [[1, 0], [0, 0], [0, 0], [-1, 0]], says: 'half a turn about z' },
};
const bloch = ([a, b]: [C, C]) => { const p = mul([a[0], -a[1]], b); return [2 * p[0], 2 * p[1], a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2]; };
const R = 120;
const project = ([x, y, z]: number[]) => { const t = -0.5, e = 0.35, u = x * Math.sin(t) + y * Math.cos(t), d = x * Math.cos(t) - y * Math.sin(t); return [150 + R * u, 150 - R * (z * Math.cos(e) - d * Math.sin(e)), d * Math.cos(e) + z * Math.sin(e)]; };
const ring = (f: (t: number) => number[]) => Array.from({ length: 73 }, (_, i) => project(f((i / 72) * 2 * Math.PI)).slice(0, 2).map((n) => n.toFixed(1)).join(',')).join(' ');
const num = (c: C) => { const f = (n: number) => String(+n.toFixed(2)).replace('-', '−'); const re = +c[0].toFixed(2), im = +c[1].toFixed(2); return !im ? f(re || 0) : !re ? `${f(im)}i` : `${f(re)} ${im < 0 ? '−' : '+'} ${f(Math.abs(im))}i`; };

export default function BlochSphere() {
  const start: [C, C] = [[1, 0], [0, 0]];
  const [path, setPath] = useState<{ g: string; s: [C, C] }[]>([{ g: '', s: start }]);
  const now = path[path.length - 1];
  const tip = project(bloch(now.s));
  const p1 = now.s[1][0] ** 2 + now.s[1][1] ** 2;
  const apply = (g: string) => { const [a, b, c, d] = GATES[g].m, [x, y] = now.s; setPath([...path.slice(-60), { g, s: [add(mul(a, x), mul(b, y)), add(mul(c, x), mul(d, y))] }]); };
  const axis = (v: number[], l: string) => { const [x, y] = project(v), [tx, ty] = project(v.map((n) => n * 1.17)); return <g key={l}><line x1={150} y1={150} x2={x} y2={y} stroke="var(--muted)" /><text x={tx} y={ty} fill="var(--muted)" fontSize="15" textAnchor="middle" dominantBaseline="middle">{l}</text></g>; };

  return (
    <div className="viz">
      <h4>Drive one qubit</h4>
      <p>Two gates, H and T, are enough to bring a qubit as close as you like to any point on this sphere. Alternate them and watch the trail spread.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center' }}>
        <svg viewBox="0 0 300 300" width="320" role="img" aria-label="Bloch sphere showing the current state">
          <circle cx={150} cy={150} r={R} fill="var(--bg)" stroke="var(--muted)" />
          <polyline points={ring((t) => [Math.cos(t), Math.sin(t), 0])} fill="none" stroke="var(--line)" strokeWidth="1.5" />
          <polyline points={ring((t) => [Math.cos(t), 0, Math.sin(t)])} fill="none" stroke="var(--line)" strokeWidth="1.5" />
          {axis([1, 0, 0], 'x')}{axis([0, 1, 0], 'y')}{axis([0, 0, 1], '|0⟩')}{axis([0, 0, -1], '|1⟩')}
          {path.map((p, i) => { const [x, y, d] = project(bloch(p.s)); return <circle key={i} cx={x} cy={y} r={3.5} fill="var(--c-sec)" opacity={d < 0 ? 0.4 : 0.9} />; })}
          <line x1={150} y1={150} x2={tip[0]} y2={tip[1]} stroke="var(--c-creo)" strokeWidth="4" />
          <circle cx={tip[0]} cy={tip[1]} r={8} fill="var(--c-creo)" />
        </svg>
        <div style={{ flex: '1 1 260px' }}>
          <div className="row">{Object.keys(GATES).map((g) => <button key={g} type="button" className={`btn${g === 'H' || g === 'T' ? ' primary' : ''}`} style={{ minWidth: 48 }} aria-label={`${g} gate, ${GATES[g].says}`} onClick={() => apply(g)}>{g}</button>)}
            <button type="button" className="btn" onClick={() => setPath([{ g: '', s: start }])}>Reset</button></div>
          <div aria-live="polite" style={{ marginTop: 18 }}>
            <div style={{ fontSize: 18 }}>({num(now.s[0])})|0⟩ + ({num(now.s[1])})|1⟩</div>
            <div style={{ display: 'flex', height: 30, margin: '12px 0 4px', background: 'var(--c-sec)' }} aria-hidden="true"><div style={{ width: `${p1 * 100}%`, marginLeft: 'auto', background: 'var(--c-creo)' }} /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>measure 0: {Math.round((1 - p1) * 100)}%</span><span>measure 1: {Math.round(p1 * 100)}%</span></div>
            <p style={{ marginTop: 12, minHeight: 48 }}>{now.g ? `${now.g} is ${GATES[now.g].says}.` : 'The qubit starts in |0⟩.'}{path.length > 1 && ` Applied: ${path.slice(1).slice(-14).map((p) => p.g).join(' ')}`}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
