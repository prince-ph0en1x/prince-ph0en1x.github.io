import { useEffect, useRef, useState } from 'react';

type Item = { src: string; thumb: string; caption: string; w: number; h: number; title?: string; medium?: string; place?: string; year?: string; alt?: string };
const Blank = ({ of }: { of: string }) => <i><span className="sr-only">{of} to be added</span></i>;
const about = (p: Item) => p.caption || p.title || [p.alt, p.place].filter(Boolean).join(', ');
export default function Gallery({ items, look }: { items: Item[]; look: string }) {
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLDialogElement>(null);
  const go = (d: number) => setAt((i) => (i + d + items.length) % items.length);
  useEffect(() => { if (at >= 0 && !box.current!.open) box.current!.showModal(); }, [at]);
  const cur = items[at];
  return (
    <>
      <div className={`gallery ${look}`}>
        {items.map((p, i) => <button key={p.src} type="button" style={{ '--shape': p.w / p.h } as React.CSSProperties} aria-label={`Open picture ${i + 1}${about(p) ? `: ${about(p)}` : ''}`} onClick={() => setAt(i)}><img src={p.thumb} alt={p.alt ?? p.caption} width={p.w} height={p.h} loading="lazy" decoding="async" />{p.caption && <span>{p.caption}</span>}{p.title !== undefined && <span className="label"><b>{p.title || <Blank of="Title" />}</b>{p.medium || <Blank of="Medium" />}, {p.year || <Blank of="Year" />}</span>}{p.place !== undefined && <span className="label"><b>{p.place || <Blank of="Place" />}</b>{p.year || <Blank of="Year" />}</span>}</button>)}
      </div>
      <dialog ref={box} className="light" aria-label="Picture viewer" onClose={() => setAt(-1)} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
        {cur && (
          <div>
            <img src={cur.src} alt={about(cur) || `Picture ${at + 1}`} />
            <div className="row">
              <button type="button" className="btn" onClick={() => go(-1)}>Previous</button>
              <span>{[cur.caption, cur.title, cur.medium, cur.place, cur.year].filter(Boolean).map((x) => `${x}, `)}{at + 1} of {items.length}</span>
              <button type="button" className="btn" onClick={() => go(1)}>Next</button>
              <button type="button" className="btn" onClick={() => box.current!.close()}>Close</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
