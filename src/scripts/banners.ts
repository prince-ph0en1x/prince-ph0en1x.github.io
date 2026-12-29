/** The four animated banners on the home page. Each scene keeps to the hue of its section and to what the section is about. */
import { DOTA } from './dota';

type Size = { w: number; h: number; u: number }; // u: one design pixel, at a banner height of 200
interface Scene {
  tick(dt: number): void;
  draw(g: CanvasRenderingContext2D, s: Size, c: string[]): void;
  /** A click, touch or drag at (x, y). May return a word to show in the corner. */
  poke(x: number, y: number, s: Size, drag: boolean): string | void;
  /** The current word, for scenes that move on by themselves. */
  word?(): string;
}
const TAU = Math.PI * 2;
const pickOne = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/** Research: a circuit. H puts a wire into superposition (it starts to wave), a second H undoes it, CNOT makes two wires wave together. */
function circuit(): Scene {
  const ROWS = 4, COLS = 6;
  type Gate = 'H' | 'T' | 'CNOT';
  const gates = new Map<string, Gate>([['0,0', 'H'], ['0,1', 'CNOT'], ['1,3', 'T'], ['2,2', 'H'], ['2,3', 'CNOT'], ['3,0', 'H'], ['3,1', 'T'], ['1,5', 'H']]);
  const amp = Array.from({ length: ROWS }, () => new Array(COLS + 1).fill(0));
  let goal = amp.map((r) => [...r]), linked = amp.map((r) => r.map(() => false)), phase = amp.map((r) => [...r]);
  const mate = (r: number) => (r === ROWS - 1 ? r - 1 : r + 1);
  const solve = () => {
    const a = new Array(ROWS).fill(0), p = new Array(ROWS).fill(0), l = new Array(ROWS).fill(false);
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const g = gates.get(`${r},${c}`);
        if (g === 'H') { if (!a[r]) a[r] = 1; else if (p[r] % 8 === 0) { a[r] = 0; l[r] = false; } else a[r] = 0.55; p[r] = 0; }
        if (g === 'T' && a[r]) p[r] += 1;
        if (g === 'CNOT' && a[r]) { const m = mate(r); a[m] = a[r]; p[m] = p[r]; l[r] = l[m] = true; }
      }
      for (let r = 0; r < ROWS; r++) { goal[r][c + 1] = a[r]; phase[r][c + 1] = p[r]; linked[r][c + 1] = l[r]; }
    }
  };
  solve();
  amp.forEach((r, i) => r.forEach((_, j) => (r[j] = goal[i][j])));
  const X = (s: Size, c: number) => s.w * (0.1 + 0.16 * c), Y = (s: Size, r: number) => s.h * (0.25 + 0.19 * r);
  let t = 0;
  return {
    tick(dt) { t += dt; amp.forEach((r, i) => r.forEach((v, j) => (r[j] = v + (goal[i][j] - v) * Math.min(1, dt * 6)))); },
    draw(g, s, [bg, line, wave, bright]) {
      const sweep = ((t * 0.16) % 1.15) * s.w;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c <= COLS; c++) {
          const from = c ? X(s, c - 1) : 0, to = c < COLS ? X(s, c) : s.w;
          g.beginPath();
          for (let x = from; x <= to + 2; x += 2) {
            const edge = Math.min(1, (x - from) / (12 * s.u), c < COLS ? (to - x) / (12 * s.u) : 1);
            g.lineTo(x, Y(s, r) + Math.max(0, edge) * amp[r][c] * 11 * s.u * Math.sin(x / (6 * s.u) - t * 4 + (phase[r][c] * Math.PI) / 4));
          }
          g.strokeStyle = amp[r][c] < 0.05 ? line : linked[r][c] ? bright : wave;
          g.lineWidth = 2.2 * s.u; g.stroke();
        }
      }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${13 * s.u}px "Inter Variable", sans-serif`;
      for (const [k, v] of gates) {
        const [r, c] = k.split(',').map(Number), x = X(s, c), y = Y(s, r), lit = Math.max(0, 1 - Math.abs(sweep - x) / (26 * s.u)), z = (11 + 3 * lit) * s.u;
        if (v === 'CNOT') {
          const y2 = Y(s, mate(r));
          g.strokeStyle = g.fillStyle = bright; g.lineWidth = 2.2 * s.u;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x, y2); g.stroke();
          g.beginPath(); g.arc(x, y, z * 0.45, 0, TAU); g.fill();
          g.beginPath(); g.arc(x, y2, z * 0.85, 0, TAU); g.fillStyle = line; g.fill(); g.stroke();
          g.beginPath(); g.moveTo(x - z * 0.85, y2); g.lineTo(x + z * 0.85, y2); g.moveTo(x, y2 - z * 0.85); g.lineTo(x, y2 + z * 0.85); g.stroke();
        } else { g.fillStyle = v === 'H' ? bright : wave; g.fillRect(x - z, y - z, z * 2, z * 2); g.fillStyle = bg; g.fillText(v, x, y + s.u); }
      }
      g.fillStyle = bright; for (let r = 0; r < ROWS; r++) { g.beginPath(); g.arc(sweep, Y(s, r), 2.6 * s.u, 0, TAU); g.fill(); }
    },
    poke(x, y, s, drag) {
      if (drag) return;
      const c = Math.max(0, Math.min(COLS - 1, Math.round((x / s.w - 0.1) / 0.16))), r = Math.max(0, Math.min(ROWS - 1, Math.round((y / s.h - 0.25) / 0.19)));
      let k = `${r},${c}`;
      const owner = [...gates].find(([o, v]) => { const [a, b] = o.split(',').map(Number); return v === 'CNOT' && b === c && mate(a) === r; });
      if (owner) k = owner[0];
      const now = gates.get(k), next: Gate | undefined = !now ? 'H' : now === 'H' ? 'T' : now === 'T' ? 'CNOT' : undefined;
      if (next) gates.set(k, next); else gates.delete(k);
      if (next === 'CNOT') { const m = mate(Number(k[0])); gates.delete(`${m},${c}`); for (const [o, v] of [...gates]) { const [a, b] = o.split(',').map(Number); if (o !== k && v === 'CNOT' && b === c && [Number(k[0]), m].includes(mate(a))) gates.delete(o); } }
      solve();
      return next ? `${next} gate` : 'Gate removed';
    },
  };
}

/** Musings: a mandala whose rings are the generations of a one-dimensional cellular automaton. */
function mandala(): Scene {
  const CELLS = 96, FOLD = 8, RULES = [90, 150, 22, 30, 126, 73];
  const seed = () => { const p = Array.from({ length: CELLS / FOLD }, () => +(Math.random() < 0.35)); p[0] = 1; return Array.from({ length: CELLS }, (_, i) => p[i % p.length]); };
  let rule = 0, f = 0, spin = 0, rush = 0, born = 0;
  const step = (row: number[]) => { const n = row.map((v, i) => (RULES[rule] >> (row[(i + CELLS - 1) % CELLS] * 4 + v * 2 + row[(i + 1) % CELLS])) & 1), sum = n.reduce((a, b) => a + b); return sum === 0 || sum === CELLS ? seed() : n; };
  let rings = [Array.from({ length: CELLS }, (_, i) => +(i % 12 === 0))];
  const grow = () => { rings.unshift(step(rings[0])); born++; if (rings.length > 26) rings.pop(); };
  for (let i = 0; i < 26; i++) grow();
  return {
    tick(dt) { rush *= Math.exp(-1.8 * dt); spin += dt * (0.05 + rush * 0.06); f += dt * (0.9 + rush * 9); while (f >= 1) { f--; grow(); } },
    draw(g, s, [bg, a, b, c]) {
      const gap = 10.5 * s.u, x = s.w / 2, y = s.h / 2, wedge = TAU / CELLS;
      rings.forEach((row, i) => {
        const r = (i + f) * gap + 6 * s.u;
        g.beginPath();
        row.forEach((v, k) => { if (!v) return; const t = k * wedge + spin; g.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r); g.arc(x, y, r, t, t + wedge * 0.94); g.arc(x, y, r + gap * 0.86, t + wedge * 0.94, t, true); g.closePath(); });
        g.fillStyle = [a, b, c][(born - i + 3000) % 3]; g.fill();
      });
      g.fillStyle = bg; g.beginPath(); g.arc(x, y, 19 * s.u, 0, TAU); g.fill();
      g.fillStyle = c; g.beginPath(); g.arc(x, y, (7 + 2.5 * Math.min(1, rush)) * s.u, 0, TAU); g.fill();
    },
    poke(x, y, s, drag) {
      if (!drag) rule = (rule + 1) % RULES.length;
      const at = Math.floor((((Math.atan2(y - s.h / 2, x - s.w / 2) - spin) / TAU) % 1 + 1) * CELLS);
      for (let k = 0; k < FOLD; k++) rings[0][(at + (k * CELLS) / FOLD) % CELLS] ^= 1;
      rush = drag ? Math.max(rush, 0.4) : 1;
      return `Rule ${RULES[rule]}`;
    },
  };
}

/** Creō: the seven notes of the sargam as strings; every pluck leaves a fractal flower. */
function strings(): Scene {
  const NOTES = [['सा', 'Sa'], ['रे', 'Re'], ['ग', 'Ga'], ['म', 'Ma'], ['प', 'Pa'], ['ध', 'Dha'], ['नि', 'Ni']];
  const amp = new Array(7).fill(0), at = new Array(7).fill(0.5);
  type Flower = { x: number; y: number; r: number; n: number; age: number; hue: number; turn: number };
  let flowers: Flower[] = [], t = 0, wait = 0.6, last = -1, idle = 0;
  const bloom = (x: number, y: number) => { flowers.push({ x, y, r: 17 + Math.random() * 10, n: pickOne([5, 6, 7]), age: 0, hue: Math.floor(Math.random() * 3), turn: Math.random() * TAU }); if (flowers.length > 11) flowers.shift(); };
  [[0.14, 0.62, 5], [0.42, 0.36, 7], [0.77, 0.6, 6], [0.9, 0.25, 5]].forEach(([x, y, n]) => { bloom(x, y); Object.assign(flowers.at(-1)!, { n, age: 2 }); });
  return {
    tick(dt) {
      t += dt; idle += dt; wait -= dt;
      amp.forEach((v, i) => (amp[i] = v * Math.exp(-1.5 * dt)));
      flowers.forEach((f) => (f.age += dt)); flowers = flowers.filter((f) => f.age < 9);
      if (wait < 0 && idle > 2) { wait = 0.9 + Math.random() * 0.8; const i = Math.floor(Math.random() * 7); amp[i] = 0.7; at[i] = 0.25 + Math.random() * 0.5; bloom((i + 0.5) / 7, at[i]); }
    },
    draw(g, s, [, dim, mid, bright]) {
      // each petal ends in a smaller copy of the whole flower, three generations deep
      const petals = (f: Flower, x: number, y: number, r: number, turn: number, depth: number) => {
        const k = 1 - Math.pow(1 - Math.max(0, Math.min(1, (f.age - depth * 0.35) / 0.7)), 3); // every generation opens after its parent
        if (!k) return;
        const R = r * k;
        for (let p = 0; p < f.n; p++) {
          const a = turn + (p / f.n) * TAU, cx = Math.cos(a), cy = Math.sin(a);
          // the smallest petals are a few pixels long: a short stroke looks the same and is far cheaper
          if (depth === 2) { g.moveTo(x + cx * R * 0.35, y + cy * R * 0.35); g.lineTo(x + cx * R * 0.95, y + cy * R * 0.95); continue; }
          g.moveTo(x + cx * R * 1.05, y + cy * R * 1.05);
          g.ellipse(x + cx * R * 0.6, y + cy * R * 0.6, R * 0.45, R * (1.15 / f.n), a, 0, TAU);
        }
      };
      const each = (f: Flower, x: number, y: number, r: number, turn: number, depth: number, stop: number) => {
        if (depth === stop) return petals(f, x, y, r, turn, depth);
        for (let p = 0; p < f.n; p++) { const a = turn + (p / f.n) * TAU; each(f, x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, r * 0.4, a, depth + 1, stop); }
      };
      for (const f of flowers) {
        const x = f.x * s.w, y = f.y * s.h, r = f.r * s.u, turn = f.turn + f.age * 0.06, tones = [dim, mid, bright];
        g.globalAlpha = Math.min(1, (9 - f.age) / 2.5);
        for (let depth = 0; depth < 3; depth++) { g.beginPath(); each(f, x, y, r, turn, 0, depth); g.fillStyle = g.strokeStyle = tones[(f.hue + depth) % 3]; if (depth < 2) g.fill(); else { g.lineWidth = (r * 0.16 * 2) / f.n; g.stroke(); } }
        g.beginPath(); g.arc(x, y, r * 0.2 * Math.min(1, f.age * 2), 0, TAU); g.fillStyle = tones[(f.hue + 1) % 3]; g.fill();
      }
      g.globalAlpha = 1;
      const end = s.h * 0.84;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${15 * s.u}px Mukta, sans-serif`;
      NOTES.forEach(([n], i) => {
        const x = ((i + 0.5) / 7) * s.w, A = amp[i];
        g.beginPath();
        for (let y = 0; y <= end; y += 4) { const p = y / end; g.lineTo(x + A * 9 * s.u * (Math.sin(p * Math.PI) * Math.cos(t * (26 + i * 3)) + 0.45 * Math.sin(p * TAU) * Math.cos(t * (47 + i * 4)) * (at[i] < 0.5 ? 1 : -1)), y); }
        g.strokeStyle = A > 0.06 ? bright : mid; g.lineWidth = (2.6 - i * 0.2) * s.u; g.stroke();
        g.fillStyle = A > 0.06 ? bright : mid; g.fillText(n, x, s.h * 0.92);
      });
    },
    poke(x, y, s, drag) {
      const i = Math.max(0, Math.min(6, Math.floor((x / s.w) * 7)));
      if (drag && i === last) return;
      last = i; idle = 0; amp[i] = 1; at[i] = y / s.h;
      bloom(drag ? (i + 0.5) / 7 : x / s.w, Math.min(0.78, y / s.h));
      return NOTES[i][1];
    },
  };
}

/** About Me: the figure from the About Me photo, made of loose dots. A press scatters them and they settle as the next favourite thing. */
function portrait(): Scene {
  // outline traced from the photo, in its own pixels
  const FIGURE = [[468,112],[470,101],[480,94],[492,92],[504,96],[511,104],[512,116],[508,127],[504,138],[501,148],[502,156],[518,163],[526,174],[532,190],[536,210],[527,213],[530,232],[537,250],[543,268],[547,284],[555,298],[553,310],[543,315],[534,306],[533,320],[534,350],[536,380],[538,410],[550,424],[571,431],[570,438],[545,440],[517,438],[515,425],[514,400],[507,370],[499,340],[492,352],[490,375],[489,400],[492,415],[488,426],[487,443],[466,444],[464,434],[469,420],[463,395],[462,365],[461,330],[459,308],[446,300],[444,285],[440,262],[438,240],[437,216],[431,214],[434,195],[442,175],[455,163],[474,155],[475,146],[471,134],[467,122]];
  type G = CanvasRenderingContext2D;
  const poly = (g: G, pts: number[][]) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
  const disc = (g: G, x: number, y: number, rx: number, ry = rx, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
  const cut = (g: G, f: () => void) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over'; };
  // each picture is drawn around (0, 0) in a box about 170 wide and 150 high
  const PICTURES: [string, (g: G) => void][] = [
    ['Me', (g) => poly(g, FIGURE.map(([x, y]) => [(x - 498) * 0.47, (y - 268) * 0.47]))],
    ['Art', (g) => { disc(g, 0, 4, 76, 56, -0.15); cut(g, () => { disc(g, 34, 26, 15, 12); [[-46, 6], [-28, -24], [6, -33], [40, -20]].forEach(([x, y]) => disc(g, x, y, 10)); }); }],
    ['Music', (g) => { disc(g, -38, 48, 22, 16, -0.4); disc(g, 42, 34, 22, 16, -0.4); g.fillRect(-26, -48, 9, 96); g.fillRect(54, -62, 9, 96); poly(g, [[-26, -50], [63, -66], [63, -40], [-26, -24]]); }],
    ['Books', (g) => {
      for (const m of [-1, 1]) poly(g, [[4, -36], [26, -48], [54, -52], [84, -46], [84, 44], [54, 38], [26, 42], [4, 54]].map(([x, y]) => [x * m, y]));
      cut(g, () => { g.lineWidth = 5; g.beginPath(); for (const m of [-1, 1]) for (const y of [-26, -6, 14]) { g.moveTo(70 * m, y - 4); g.quadraticCurveTo(42 * m, y - 10, 18 * m, y + 4); } g.stroke(); });
    }],
    ['Movies', (g) => {
      g.fillRect(-72, -18, 144, 82);
      g.save(); g.translate(-72, -26); g.rotate(-0.2); g.fillRect(0, -22, 146, 22);
      cut(g, () => { for (const x of [16, 54, 92, 130]) poly(g, [[x, 2], [x + 14, 2], [x + 26, -24], [x + 12, -24]]); });
      g.restore();
      cut(g, () => poly(g, [[-14, 2], [-14, 46], [26, 24]]));
    }],
    ['Quotes', (g) => { for (const x of [-42, 38]) { disc(g, x, 20, 29); poly(g, [[x - 29, 20], [x - 27, -12], [x - 12, -38], [x + 16, -52], [x + 20, -40], [x + 4, -26], [x - 2, -8]]); } }],
    ['Games', (g) => { g.save(); g.scale(6.2, 6.2); g.translate(-12, -12); g.fill(new Path2D(DOTA), 'evenodd'); g.restore(); }],
    ['Food', (g) => {
      g.beginPath(); g.arc(0, 2, 72, 0, Math.PI); g.closePath(); g.fill(); g.fillRect(-28, 68, 56, 8);
      g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
      for (const x of [-34, 0, 34]) { g.moveTo(x, -14); g.bezierCurveTo(x - 20, -32, x + 20, -46, x, -66); }
      g.stroke();
    }],
  ];
  const COUNT = 1000;
  const spots = PICTURES.map(([, paint]) => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 360;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.setTransform(2, 0, 0, 2, 200, 180); paint(g);
    const d = g.getImageData(0, 0, 400, 360).data;
    let area = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) area++;
    const step = Math.sqrt(area / COUNT) * 0.98, pts: number[][] = [];
    for (let y = step / 2, odd = 0; y < 360; y += step, odd = 1 - odd) for (let x = (odd * step) / 2; x < 400; x += step) if (d[(Math.floor(y) * 400 + Math.floor(x)) * 4 + 3] > 128) pts.push([(x - 200) / 2, (y - 180) / 2]);
    for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return { pts, size: step / 4 };
  });
  const dots = Array.from({ length: COUNT }, (_, i) => { const [x, y] = spots[0].pts[i % spots[0].pts.length]; return { x, y, vx: 0, vy: 0, lag: Math.random(), tone: Math.random() < 0.2 ? 1 : 0 }; });
  const air = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.6, v: 0.006 + Math.random() * 0.014, k: Math.random() * TAU }));
  let now = 0, t = 0, since = 0, size = spots[0].size, wander = 7;
  const turnTo = (n: number) => { now = n % PICTURES.length; since = 0; };
  return {
    word: () => PICTURES[now][0],
    tick(dt) {
      t += dt; since += dt; wander -= dt;
      if (wander < 0) { turnTo(now + 1); wander = now ? 4.5 : 7; }
      const { pts } = spots[now];
      size += (spots[now].size - size) * Math.min(1, dt * 4);
      dots.forEach((d, i) => {
        const [x, y] = pts[i % pts.length], pull = since > d.lag * 0.5 ? 34 : 0, sway = Math.sin(t * 1.3 + y * 0.05) * 1.1;
        d.vx += (pull * (x + sway - d.x) - 8.5 * d.vx) * dt; d.vy += (pull * (y - d.y) - 8.5 * d.vy) * dt;
        d.x += d.vx * dt; d.y += d.vy * dt;
      });
      air.forEach((a) => (a.y = (a.y - a.v * dt + 1.05) % 1.05));
    },
    draw(g, s, [, light, mid, deep]) {
      g.fillStyle = light;
      for (const a of air) { g.beginPath(); g.arc((a.x + Math.sin(t * 0.4 + a.k) * 0.012) * s.w, a.y * s.h, a.r * s.u, 0, TAU); g.fill(); }
      const cx = s.w / 2, cy = s.h * 0.53, r = size * 0.92 * s.u;
      for (const tone of [0, 1]) {
        g.beginPath();
        for (const d of dots) if (d.tone === tone) { const x = cx + d.x * s.u, y = cy + d.y * s.u; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
        g.fillStyle = tone ? mid : deep; g.fill();
      }
    },
    poke(x, y, s, drag) {
      const px = (x - s.w / 2) / s.u, py = (y - s.h * 0.53) / s.u, power = drag ? 90 : 420, reach = drag ? 26 : 70;
      for (const d of dots) { const dx = d.x - px, dy = d.y - py, r = Math.hypot(dx, dy) || 1, f = power * Math.exp(-r / reach) * (0.5 + d.lag); d.vx += (dx / r) * f; d.vy += (dy / r) * f; }
      wander = 7;
      if (drag) return;
      turnTo(now + 1);
      return PICTURES[now][0];
    },
  };
}

const SCENES: Record<string, { make: () => Scene; light: string[]; dark: string[] }> = {
  research: { make: circuit, light: ['#D5F0EF', '#7FC4C4', '#007679', '#00302F'], dark: ['#00302F', '#00595B', '#3AA9AB', '#D5F0EF'] },
  musings: { make: mandala, light: ['#DCEEFD', '#75B8F0', '#3F8FD0', '#234A6B'], dark: ['#16324A', '#2F6391', '#75B8F0', '#DCEEFD'] },
  creo: { make: strings, light: ['#FBE3DC', '#E3A08F', '#A6523F', '#6B3125'], dark: ['#451E16', '#87402F', '#D98A77', '#FBE3DC'] },
  me: { make: portrait, light: ['#FBEAAE', '#F3CB4B', '#A67C08', '#5C4A10'], dark: ['#3A2F0A', '#5C4A10', '#C99A12', '#F3CB4B'] },
};

document.querySelectorAll<HTMLButtonElement>('.banner').forEach((box) => {
  const { make, light, dark } = SCENES[box.dataset.scene!], scene = make();
  const canvas = box.querySelector('canvas')!, g = canvas.getContext('2d')!, note = box.querySelector<HTMLElement>('.note')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const s: Size = { w: 0, h: 0, u: 1 };
  let visible = false, frame = 0, before = 0, down = false, touched = false;
  if (matchMedia('(pointer: coarse)').matches) note.textContent = note.textContent!.replace('Click', 'Tap');

  const paint = () => {
    if (!s.w) return;
    const c = document.documentElement.dataset.theme === 'dark' ? dark : light;
    g.fillStyle = c[0]; g.fillRect(0, 0, s.w, s.h);
    scene.draw(g, s, c);
  };
  const loop = (now: number) => { scene.tick(Math.min(0.05, (now - before) / 1000)); before = now; paint(); if (touched && scene.word && note.textContent !== scene.word()) note.textContent = scene.word(); frame = requestAnimationFrame(loop); };
  const run = () => { cancelAnimationFrame(frame); if (visible && !still.matches) { before = performance.now(); frame = requestAnimationFrame(loop); } else paint(); };
  const poke = (x: number, y: number, drag = false) => {
    const word = scene.poke(x, y, s, drag);
    touched = true;
    if (word) note.textContent = word;
    if (still.matches) { for (let i = 0; i < 40; i++) scene.tick(0.025); paint(); } // no motion: go straight to the result
  };
  const at = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  box.addEventListener('pointerdown', (e) => { if (e.button) return; down = true; poke(...at(e)); });
  box.addEventListener('pointermove', (e) => { if (down) poke(...at(e), true); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(n, () => (down = false));
  box.addEventListener('click', (e) => { if (e.detail === 0) poke(Math.random() * s.w, (0.25 + Math.random() * 0.5) * s.h); }); // keyboard

  new ResizeObserver(() => {
    const d = Math.min(2, devicePixelRatio || 1);
    s.w = box.clientWidth; s.h = box.clientHeight; s.u = s.h / 200;
    canvas.width = Math.round(s.w * d); canvas.height = Math.round(s.h * d); g.setTransform(d, 0, 0, d, 0, 0);
    paint();
  }).observe(box);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(box);
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  still.addEventListener('change', run);
  document.fonts.load('16px Mukta', 'सा').then(paint);
});
