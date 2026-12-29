import { useEffect, useRef, useState } from 'react';

const W = 640, H = 400, HOME = { x: -0.65, y: 0, w: 3.6 };
/* the picture starts from the colour of the page: dark ground in the dark theme, pale in the light one */
const DARK = [[34, 34, 38], [0, 73, 75], [0, 118, 121], [117, 184, 240], [243, 203, 75], [166, 82, 63], [34, 34, 38]];
const LIGHT = [[243, 245, 246], [213, 240, 239], [58, 169, 171], [117, 184, 240], [243, 203, 75], [217, 138, 119], [243, 245, 246]];
const colour = (stops: number[][], t: number) => { const p = (((t % 1) + 1) % 1) * (stops.length - 1), i = Math.floor(p), f = p - i; return stops[i].map((c, k) => c + (stops[i + 1][k] - c) * f); };

export default function Mandelbrot() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [v, setV] = useState(HOME);
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const see = () => setDark(document.documentElement.dataset.theme === 'dark'); see();
    const o = new MutationObserver(see); o.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => o.disconnect();
  }, []);
  const zoom = HOME.w / v.w;
  const deepest = zoom > 1e12;

  useEffect(() => {
    const g = ref.current!.getContext('2d')!, img = g.createImageData(W, H), s = v.w / W, stops = dark ? DARK : LIGHT;
    const max = Math.min(900, Math.round(120 + 45 * Math.log2(zoom)));
    let y = 0, frame = 0;
    const slice = () => {
      const until = performance.now() + 14;
      for (; y < H && performance.now() < until; y++) for (let x = 0; x < W; x++) {
        const cr = v.x + (x - W / 2) * s, ci = v.y + (y - H / 2) * s;
        let a = 0, b = 0, n = 0, a2 = 0, b2 = 0;
        while (n < max && a2 + b2 < 64) { b = 2 * a * b + ci; a = a2 - b2 + cr; a2 = a * a; b2 = b * b; n++; }
        const o = (y * W + x) * 4, c = n === max ? [24, 24, 27] : colour(stops, (n + 1 - Math.log2(Math.log2(a2 + b2) / 2)) / 48);
        img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      if (y < H) frame = requestAnimationFrame(slice);
    };
    slice();
    return () => cancelAnimationFrame(frame);
  }, [v, dark]);

  const move = (dx: number, dy: number, k = 1) => setV((p) => ({ x: p.x + dx * p.w, y: p.y + (dy * p.w * H) / W, w: Math.min(HOME.w, p.w * k) }));
  return (
    <div className="viz">
      <h4>Zoom into z² + c</h4>
      <p>Click anywhere on the picture to go three times deeper at that point. The formula never changes.</p>
      <canvas ref={ref} width={W} height={H} role="img" aria-label={`Mandelbrot set at ${zoom.toPrecision(2)} times magnification`} style={{ width: '100%', cursor: 'zoom-in' }}
        onClick={(e) => { if (deepest) return; const r = e.currentTarget.getBoundingClientRect(); move((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, 1 / 3); }} />
      <div className="row" style={{ marginTop: 14 }}>
        <button type="button" className="btn primary" disabled={deepest} onClick={() => move(0, 0, 0.5)}>Zoom in</button>
        <button type="button" className="btn" disabled={zoom <= 1} onClick={() => move(0, 0, 2)}>Zoom out</button>
        {([['Left', -1, 0], ['Right', 1, 0], ['Up', 0, -1], ['Down', 0, 1]] as const).map(([l, x, y]) => <button key={l} type="button" className="btn" onClick={() => move(x * 0.2, y * 0.2)}>{l}</button>)}
        <button type="button" className="btn" onClick={() => setV({ x: -0.743643887, y: 0.131825904, w: 0.0006 })}>Seahorse valley</button>
        <button type="button" className="btn" onClick={() => setV(HOME)}>Reset</button>
        <output>{zoom < 1e4 ? Math.round(zoom).toLocaleString('en') : zoom.toExponential(1)}×</output>
      </div>
    </div>
  );
}
