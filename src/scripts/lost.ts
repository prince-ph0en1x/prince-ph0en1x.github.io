/** Conway's Game of Life, started from a "404" that dies out by itself after 41 generations. Each digit has its own colour; a new cell takes the colour most of its three parents have, or the fourth when all differ. */
const SEED = ['#..#.....##.....#..#', '#..#....#..#....#..#', '#..#....#..#....#..#', '####....#..#....####', '...#....#..#.......#', '...#....#..#.......#', '...#.....##........#'];
const W = 72, H = 27, X0 = 26, Y0 = 10, PACE = 170, HOLD = 1400, TOP = 5, ROWS = 18; // only rows 7 to 21 are ever used, so the rest of the board is not shown
const canvas = document.querySelector<HTMLCanvasElement>('#lost canvas')!, g = canvas.getContext('2d')!;
const out = document.querySelector<HTMLOutputElement>('#lost output')!, again = document.querySelector<HTMLButtonElement>('#lost button')!;
const COLOURS = ['--c-research', '--c-musings', '--c-creo', '--c-me'];
let cells = new Uint8Array(W * H), trail = new Float32Array(W * H), tint = new Uint8Array(W * H), age = 0, timer = 0;

const seed = () => { cells.fill(0); trail.fill(0); age = 0; SEED.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') { const i = (y + Y0) * W + x + X0; cells[i] = x < 6 ? 1 : x < 14 ? 2 : 3; } })); };
const step = () => {
  const next = new Uint8Array(W * H); let alive = 0; age++;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, near = [i - W - 1, i - W, i - W + 1, i - 1, i + 1, i + W - 1, i + W, i + W + 1].map((k) => cells[k]).filter(Boolean);
    if (cells[i] && (near.length === 2 || near.length === 3)) next[i] = cells[i];
    else if (!cells[i] && near.length === 3) next[i] = near.find((c, k) => near.indexOf(c) !== k) ?? 10 - near[0] - near[1] - near[2];
    if (next[i]) alive++;
    trail[i] *= 0.86; if (cells[i]) { trail[i] = 1; tint[i] = cells[i]; }
  }
  cells = next; return alive;
};
const draw = () => {
  const s = canvas.width / W, style = getComputedStyle(canvas), probe = document.createElement('i'); canvas.after(probe);
  const colours = COLOURS.map((c) => { probe.style.color = `var(${c})`; return getComputedStyle(probe).color; }); probe.remove();
  g.fillStyle = style.backgroundColor; g.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < W * H; i++) {
    const a = cells[i] ? 1 : trail[i] * 0.3; if (a < 0.02) continue;
    g.globalAlpha = a; g.fillStyle = colours[(cells[i] || tint[i]) - 1]; g.fillRect((i % W) * s + s * 0.08, (Math.floor(i / W) - TOP) * s + s * 0.08, s * 0.84, s * 0.84);
  }
  g.globalAlpha = 1;
};
const live = () => {
  const alive = step(); draw();
  out.textContent = alive ? `Generation ${age}` : `Extinct after ${age} generations`;
  if (alive) timer = window.setTimeout(live, PACE); else { again.hidden = false; const fade = () => { if (trail.some((v) => v > 0.05)) { step(); age--; draw(); timer = window.setTimeout(fade, PACE); } }; fade(); }
};
const start = () => { clearTimeout(timer); again.hidden = true; seed(); draw(); out.textContent = 'Generation 0'; timer = window.setTimeout(live, HOLD); };
again.addEventListener('click', start);
new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(canvas.clientWidth * d); canvas.height = Math.round((canvas.width * ROWS) / W); draw(); }).observe(canvas);
new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { seed(); draw(); again.textContent = 'Play'; again.hidden = false; again.addEventListener('click', () => (again.textContent = 'Again')); } else start();
export {};
