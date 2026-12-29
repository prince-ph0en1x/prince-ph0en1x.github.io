import { useState } from 'react';

const MARKS = [
  { at: Math.log2(1e9), name: 'a billion' },
  { at: Math.log2(6.022e23), name: 'atoms in 12 g of carbon' },
  { at: Math.log2(1.33e50), name: 'atoms in the Earth' },
  { at: Math.log2(1e80), name: 'protons in the observable universe' },
];
const LOG = Math.log10(2), MAX = 300;
const UNITS = ['bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB'];
const decimal = (n: number) => { if (n < 40) return (2 ** n).toLocaleString('en'); const e = Math.floor(n * LOG); return <>{(10 ** (n * LOG - e)).toFixed(1)} × 10<sup>{e}</sup></>; };
const memory = (n: number) => { const b = n + 4, u = Math.floor(b / 10); return u < UNITS.length ? `${2 ** (b - u * 10)} ${UNITS[u]}` : 'more than any computer has'; };

export default function PowersOfTwo() {
  const [n, setN] = useState(50);
  const passed = MARKS.filter((m) => n >= m.at).at(-1);
  return (
    <div className="viz">
      <h4><label htmlFor="qubits">{n} qubits</label></h4>
      <p>Each extra qubit doubles the number of amplitudes. The scale below counts doublings, so a small step is a huge factor.</p>
      <input id="qubits" type="range" min={1} max={MAX} value={n} onChange={(e) => setN(+e.target.value)} style={{ width: '100%', height: 44 }} />
      <div style={{ position: 'relative', height: 30, background: 'var(--bg)' }} aria-hidden="true">
        <div style={{ height: '100%', width: `${(n / MAX) * 100}%`, background: 'var(--c-sec)' }} />
        {MARKS.map((m) => <span key={m.name} style={{ position: 'absolute', left: `${(m.at / MAX) * 100}%`, top: 0, bottom: 0, width: 2, background: 'var(--ink)' }} />)}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 18px' }}>
        {MARKS.map((m) => <li key={m.name} style={{ margin: 0 }}><button type="button" className="btn" style={{ width: '100%', textAlign: 'left', marginBottom: 4 }} aria-pressed={n >= m.at} onClick={() => setN(Math.ceil(m.at))}>{Math.ceil(m.at)} qubits pass {m.name}</button></li>)}
      </ul>
      <div aria-live="polite">
        <div style={{ font: '500 28px/1.3 var(--font-serif)' }}>{decimal(n)} amplitudes</div>
        <p style={{ marginTop: 4 }}>Writing them all down takes {memory(n)} (16 bytes each).{passed && ` That is more than ${passed.name}.`} Measuring gives back {n} {n === 1 ? 'bit' : 'bits'}.</p>
      </div>
    </div>
  );
}
