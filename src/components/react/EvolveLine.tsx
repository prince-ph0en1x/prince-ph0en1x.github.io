import { useEffect, useRef, useState } from 'react';

const GOAL = "Hello World! I'm a genetic program unplugged from the matrix, living my clock ticks by random if-else.";
const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ !'.,-";
const pick = () => LETTERS[Math.floor(Math.random() * LETTERS.length)];
const score = (s: string) => [...s].reduce((n, c, i) => n + +(c === GOAL[i]), 0);
const breed = (s: string) => { let best = s, top = score(s); for (let k = 0; k < 40; k++) { const kid = [...s].map((c) => (Math.random() < 0.012 ? pick() : c)).join(''); const v = score(kid); if (v > top) { best = kid; top = v; } } return best; };

export default function EvolveLine() {
  const [line, setLine] = useState(GOAL);
  const [gen, setGen] = useState(0);
  const [live, setLive] = useState(false);
  const cur = useRef(GOAL);
  const n = score(line);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      const best = breed(cur.current);
      cur.current = best;
      setLine(best); setGen((g) => g + 1);
      if (best === GOAL) setLive(false);
    }, 45);
    return () => clearInterval(id);
  }, [live]);
  const run = () => { if (live) return setLive(false); if (cur.current === GOAL) { cur.current = [...GOAL].map(pick).join(''); setLine(cur.current); setGen(0); } setLive(true); };

  return (
    <div className="viz">
      <h4>Watch the line evolve</h4>
      <p>Start from random letters. Every generation has 40 children with a few mutations, and the fittest one survives.</p>
      <div aria-hidden="true" style={{ font: '20px/1.5 ui-monospace, Consolas, monospace', overflowWrap: 'anywhere', minHeight: 124 }}>
        {[...line].map((c, i) => <span key={i} style={c === GOAL[i] ? { fontWeight: 700 } : { color: 'var(--muted)', opacity: 0.8 }}>{c}</span>)}
      </div>
      <div style={{ height: 10, background: 'var(--bg)', margin: '14px 0' }} aria-hidden="true"><div style={{ height: '100%', width: `${(n / GOAL.length) * 100}%`, background: 'var(--c-sec)' }} /></div>
      <div className="row"><button type="button" className="btn primary" onClick={run}>{live ? 'Pause' : gen && line !== GOAL ? 'Continue' : gen ? 'Evolve again' : 'Evolve'}</button><span>Generation {gen}, {n} of {GOAL.length} letters right</span></div>
    </div>
  );
}
