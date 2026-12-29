/** One small scene for each game on Favourite Games. Dota 2 uses the scene from About Me. */
import { type Scene, TAU, ease, clamp, poly, disc, oval, stroke } from './draw';

/** Warcraft III: axe against sword. */
const warcraft = (): Scene => ({
  draw(g, t, [bg, light, mid, deep]) {
    const LAP = 1.8, s = t % LAP, hit = s < 0.2 ? 1 - s / 0.2 : 0, swing = s < 0.2 ? 0 : Math.sin((Math.PI * (s - 0.2)) / (LAP - 0.2)) ** 1.4 * 0.55;
    g.lineCap = g.lineJoin = 'round'; disc(g, 80, 50, 42, light); g.lineWidth = 1.6; g.strokeStyle = mid; for (const r of [37, 28]) { g.beginPath(); g.arc(80, 50, r, 0, TAU); g.stroke(); }
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 + t * 0.15, x = 80 + 32.5 * Math.cos(a), y = 50 + 32.5 * Math.sin(a); g.save(); g.translate(x, y); g.rotate(a); stroke(g, i % 3 ? [[-2, -2], [2, 0], [-2, 2]] : [[0, -2.5], [0, 2.5], [2, 0], [-2, 0]], 1.2, mid); g.restore(); }
    // sword
    g.save(); g.translate(48, 88); g.rotate(0.72 - swing); poly(g, [[-4, -14], [-3.6, -72], [0, -80], [3.6, -72], [4, -14]], bg, deep); g.lineWidth = 1.6; g.stroke(); stroke(g, [[0, -18], [0, -70]], 1, mid); stroke(g, [[-12, -13], [12, -13]], 4.5, deep); stroke(g, [[0, -12], [0, 2]], 4, mid); disc(g, 0, 4, 3.6, deep); g.restore();
    // axe
    g.save(); g.translate(112, 88); g.rotate(-0.72 + swing); stroke(g, [[0, 4], [0, -74]], 4.4, deep); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-2, -70); g.quadraticCurveTo(-14, -72, -20, -80); g.quadraticCurveTo(-27, -60, -19, -42); g.quadraticCurveTo(-14, -51, -2, -52); g.closePath(); g.fillStyle = mid; g.fill(); g.strokeStyle = deep; g.stroke(); poly(g, [[2, -68], [13, -61], [2, -54]], mid, deep); g.restore();
    if (hit) for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 8 + 18 * (1 - hit); g.globalAlpha = hit; stroke(g, [[80 + r * 0.6 * Math.cos(a), 45 + r * 0.6 * Math.sin(a)], [80 + r * Math.cos(a), 45 + r * Math.sin(a)]], 2, deep); } g.globalAlpha = 1;
  },
});

/** Carrom: the whole square board from above. The striker sends one piece into a corner pocket. */
const carrom = (): Scene => ({
  draw(g, t, [bg, light, mid, deep]) {
    const s = t % 5, X = 80, Y = 50;
    g.fillStyle = deep; g.fillRect(X - 47, Y - 47, 94, 94); g.fillStyle = light; g.fillRect(X - 42, Y - 42, 84, 84);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { disc(g, X + a * 37.5, Y + b * 37.5, 4.5, deep); stroke(g, [[X + a * 31, Y + b * 31], [X + a * 17, Y + b * 17]], 0.8, mid); }
    for (let i = 0; i < 4; i++) { g.save(); g.translate(X, Y); g.rotate((i * TAU) / 4); for (const y of [27, 31]) stroke(g, [[-23, y], [23, y]], 0.8, mid); disc(g, -23, 29, 2, mid); disc(g, 23, 29, 2, mid); g.restore(); }
    g.lineWidth = 1; g.strokeStyle = mid; g.beginPath(); g.arc(X, Y, 14.5, 0, TAU); g.stroke();
    const piece = (x: number, y: number, tone: string, r = 2.9) => { disc(g, x, y, r, deep); disc(g, x, y, r - 0.7, tone); disc(g, x, y, r * 0.35, deep); };
    piece(X, Y, mid); for (let i = 0; i < 6; i++) if (i !== 1) piece(X + 6.2 * Math.cos((i * TAU) / 6), Y + 6.2 * Math.sin((i * TAU) / 6), i % 2 ? deep : bg);
    // the shot: along the baseline, up to the piece, piece to the pocket
    const from = [X - 19 + 16 * ease(clamp(s / 1.2)), Y + 29], T = [X + 17, Y + 8], go = clamp((s - 1.9) / 0.32), roll = clamp((s - 2.22) / 0.6), sunk = clamp((s - 2.8) / 0.2), out = clamp((s - 4.4) / 0.4);
    const hit = [T[0] - 5, T[1] - 0.5 + 5], D = [X + 37.5, Y + 37.5];
    if (s > 1.2 && s < 1.9) { g.setLineDash([1.5, 2]); stroke(g, [from, hit], 0.8, deep); g.setLineDash([]); }
    g.globalAlpha = 1 - sunk; if (sunk < 1) piece(T[0] + (D[0] - T[0]) * (1 - (1 - roll) ** 2), T[1] + (D[1] - T[1]) * (1 - (1 - roll) ** 2), bg, 2.9 * (1 - sunk * 0.4));
    g.globalAlpha = 1 - out; const x = from[0] + (hit[0] - from[0]) * go + 7 * roll, y = from[1] + (hit[1] - from[1]) * go - 4 * roll; disc(g, x, y, 4.2, deep); disc(g, x, y, 3.3, mid); disc(g, x, y, 1.7, bg); g.globalAlpha = 1;
  },
});

/** Monument Valley: a walk inside a triangle that cannot exist. */
const monument = (): Scene => {
  const S = 2.6, U = 10.6, X = 69, Y = 63, at = (a: number, b: number) => [X + U * (a + b / 2), Y - U * b * 0.866];
  const ARM = [[0, S, 0], [-1, S + 1, 0], [-1, -2, S + 3], [S + 3, -2, -1], [S + 3, -1, -2], [0, -1, S + 1]];
  return {
    draw(g, t, [bg, light, mid, deep]) {
      disc(g, 116, 27, 12, light); for (let i = 0; i < 3; i++) { const x = ((t * 3 + i * 70) % 210) - 25, y = 20 + i * 17; oval(g, x, y, 14, 2.6, light); oval(g, x + 8, y - 2.4, 8, 2.6, light); }
      const y0 = Math.sin(t * 1.1) * 1.4; g.save(); g.translate(0, y0);
      g.lineJoin = 'round'; g.lineWidth = 0.7; [light, mid, deep].forEach((tone, k) => poly(g, ARM.map((p) => at(p[(3 - k) % 3], p[(4 - k) % 3])), tone, bg));
      // the walker, to and fro along the inner ledge
      const lap = (t * 0.16) % 1, there = lap < 0.5 ? lap * 2 : 2 - lap * 2, face = lap < 0.5 ? 1 : -1, [x, y] = at(0.35 + 1.9 * there, 0), step = Math.sin(t * 9);
      g.save(); g.translate(x, y); g.scale(face, 1); g.lineCap = 'round'; stroke(g, [[0, -4], [1.4 * step, -0.4]], 1, deep); stroke(g, [[0, -4], [-1.4 * step, -0.4]], 1, deep); poly(g, [[-2.8, -3], [0, -9.5], [2.8, -3]], mid); disc(g, 0, -9.6, 1.7, deep); poly(g, [[-2, -10.2], [0.2, -16], [2, -10.2]], mid); g.restore(); g.restore();
      for (let i = 0; i < 3; i++) { g.beginPath(); for (let k = 0; k <= 160; k += 4) g.lineTo(k, 92 + i * 3.4 + Math.sin(k * 0.14 + t * 1.5 + i * 2)); g.lineTo(160, 101); g.lineTo(0, 101); g.closePath(); g.globalAlpha = 0.6; g.fillStyle = i === 2 ? mid : light; g.fill(); g.globalAlpha = 1; }
    },
  };
};

/** Baba Is You: a rule made of blocks. Pushing the last word into place makes it true. */
const baba = (): Scene => ({
  draw(g, t, [bg, light, mid, deep]) {
    const C = 22, s = t % 6.4, col = (i: number) => 25 + i * C, push = Math.min(2, [0, 1].reduce((a, k) => a + ease(clamp((s - 1.2 - k * 0.5) / 0.25)), 0)), leave = clamp((s - 5.9) / 0.5), rule = s > 2.1 && s < 5.9, Y = 36;
    g.strokeStyle = light; g.lineWidth = 0.6; for (let x = 14; x < 160; x += C) stroke(g, [[x, 0], [x, 100]], 0.6, light); for (let y = 3; y < 100; y += C) stroke(g, [[0, y], [160, y]], 0.6, light);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 1 - leave;
    const block = (x: number, word: string[], tone: string) => { g.fillStyle = rule ? tone : bg; g.fillRect(x - 9.5, Y - 9.5, 19, 19); g.lineWidth = 1.6; g.strokeStyle = tone; g.strokeRect(x - 9.5, Y - 9.5, 19, 19); g.fillStyle = rule ? bg : tone; g.font = `800 ${word.length > 1 ? 9.5 : word[0].length > 2 ? 8.6 : 12}px "Inter Variable", sans-serif`; word.forEach((w, i) => g.fillText(w, x, Y + 0.6 + (word.length > 1 ? (i - 0.5) * 8.4 : 0))); };
    block(col(0), ['BA', 'BA'], deep); block(col(1), ['IS'], mid); block(col(4) - push * C, ['YOU'], deep);
    // the creature: pushes from the right, then is free to hop about
    const free = s > 2.6, walk = free ? s - 2.6 : 0, hop = free ? Math.abs(Math.sin(walk * 6)) * 7 : s < 1.2 ? Math.abs(Math.sin(s * 8)) * 2 : 0, x = free ? col(3) + 9 * Math.sin(walk * 1.9) : col(5) - push * C + 2, y = (free ? Y + C * 2 * ease(clamp(walk / 0.7)) : Y) + 9 - hop;
    g.lineCap = g.lineJoin = 'round'; for (const k of [-5, -2, 2, 5]) stroke(g, [[x + k, y - 4], [x + k + 0.8 * Math.sin(t * 12 + k), y]], 1.8, deep);
    g.beginPath(); g.ellipse(x, y - 8, 9, 5.6, 0, 0, TAU); g.fillStyle = bg; g.fill(); g.lineWidth = 1.6; g.strokeStyle = deep; g.stroke(); stroke(g, [[x - 7, y - 12], [x - 7.5, y - 17]], 2.4, deep); stroke(g, [[x - 2.5, y - 13.5], [x - 2, y - 18]], 2.4, deep); disc(g, x - 6, y - 8.6, 1, deep); disc(g, x - 2.6, y - 8.6, 1, deep);
    if (rule) for (let i = 0; i < 6; i++) { const p = (s * 1.4 + i / 6) % 1; g.globalAlpha = (1 - p) * (1 - leave); disc(g, col(i / 2) - 4, Y - 13 - p * 9, 1.4 * (1 - p) + 0.3, mid); } g.globalAlpha = 1;
  },
});

/** God is a Cube: a cube rolls round the board by following a short program. */
const cube = (): Scene => {
  const N = 3, WAY = [[1, 0], [0, 1], [-1, 0], [0, -1]], STEP = 0.62, U = 12.5;
  const flat = (x: number, y: number, z: number) => [97 + (x - y) * U * 0.94, 27 + (x + y) * U * 0.52 - z * U];
  return {
    draw(g, t, [bg, light, mid, deep]) {
      const now = Math.floor(t / STEP), p = ease(clamp((t / STEP - now) / 0.8)), n = ((now % (4 * N)) + 4 * N) % (4 * N), side = Math.floor(n / N), k = n % N; g.lineJoin = 'round'; g.lineWidth = 0.8;
      let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += WAY[Math.floor(i / N)][0]; cy += WAY[Math.floor(i / N)][1]; }
      for (let x = 0; x <= N; x++) for (let y = 0; y <= N; y++) { const edge = x === 0 || y === 0 || x === N || y === N; poly(g, [flat(x, y, 0), flat(x + 1, y, 0), flat(x + 1, y + 1, 0), flat(x, y + 1, 0)], edge ? light : bg, mid); }
      for (const [a, b] of [[[0, N + 1], [N + 1, N + 1]], [[N + 1, N + 1], [N + 1, 0]]]) poly(g, [flat(a[0], a[1], 0), flat(b[0], b[1], 0), flat(b[0], b[1], -0.45), flat(a[0], a[1], -0.45)], mid);
      // turn about the leading bottom edge
      const [dx, dy] = WAY[side], a = (p * Math.PI) / 2, ox = cx + 0.5 + dx / 2, oy = cy + 0.5 + dy / 2;
      const spin = (x: number, y: number, z: number) => { const u = (x - ox) * dx + (y - oy) * dy, w = z, r = u * Math.cos(a) + w * Math.sin(a), h = -u * Math.sin(a) + w * Math.cos(a); return [x + (r - u) * dx, y + (r - u) * dy, h]; };
      const V = Array.from({ length: 8 }, (_, i) => spin(cx + (i & 1), cy + ((i >> 1) & 1), i >> 2));
      const FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
      for (const f of FACES) { const q = f.map((i) => flat(V[i][0], V[i][1], V[i][2])), area = q.reduce((sum, [x, y], i) => { const [X, Y] = q[(i + 1) % 4]; return sum + x * Y - X * y; }, 0); if (area <= 0) continue; const A = V[f[0]], B = V[f[1]], C = V[f[3]], nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]); poly(g, q, Math.abs(nz) > 0.7 ? mid : deep, bg); void nx; const m = [0, 1].map((i) => (q[0][i] + q[2][i]) / 2); disc(g, m[0], m[1], 1.7, bg); }
      // the program
      for (let i = 0; i < 4; i++) { const y = 14 + i * 21, on = i === side; g.fillStyle = on ? deep : light; g.fillRect(10, y, 17, 17); g.save(); g.translate(18.5, y + 8.5); g.rotate(Math.atan2((WAY[i][0] + WAY[i][1]) * 0.52, (WAY[i][0] - WAY[i][1]) * 0.94)); g.lineCap = 'round'; stroke(g, [[-5, 0], [5, 0]], 2, on ? bg : deep); stroke(g, [[1.5, -3.5], [5, 0], [1.5, 3.5]], 2, on ? bg : deep); g.restore(); for (let j = 0; j < N; j++) disc(g, 32, y + 3.5 + j * 5, 1.4, on && j <= k ? deep : light); }
    },
  };
};

/** Age of Mythology: lightning over a temple. */
const mythology = (): Scene => ({
  draw(g, t, [bg, light, mid, deep]) {
    const s = t % 3.6, flash = s < 0.5 ? (1 - s / 0.5) * (Math.sin(s * 50) > -0.4 ? 1 : 0.3) : 0, n = Math.floor(t / 3.6); g.lineJoin = g.lineCap = 'round';
    if (flash) { g.globalAlpha = flash * 0.8; g.fillStyle = light; g.fillRect(0, 0, 160, 101); g.globalAlpha = 1; }
    poly(g, [[0, 101], [0, 74], [30, 58], [58, 80], [100, 76], [132, 54], [160, 72], [160, 101]], light);
    if (s < 0.5) { const x = 80 + ((n % 3) - 1) * 6; g.globalAlpha = Math.min(1, flash * 1.6); poly(g, [[x + 5, 0], [x - 9, 17], [x - 1, 17], [80, 34], [x + 10, 12], [x + 3, 12], [x + 15, 0]], deep); g.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const x = ((i * 41 + t * 3) % 200) - 20; oval(g, x, 4 + (i % 2) * 4, 21, 8, mid); }
    poly(g, [[80, 33], [122, 50], [38, 50]], deep); poly(g, [[80, 38], [104, 47.6], [56, 47.6]], mid); disc(g, 80, 44.6, 2.6, bg); g.fillStyle = deep; g.fillRect(40, 51, 80, 4.5);
    for (let i = 0; i < 6; i++) { const x = 46 + i * 13.6; g.fillStyle = deep; g.fillRect(x - 4.6, 55.5, 9.2, 2.6); g.fillRect(x - 4.6, 85, 9.2, 2.6); g.fillStyle = flash ? bg : mid; g.fillRect(x - 3.4, 58, 6.8, 27); for (const k of [-1.2, 1.2]) stroke(g, [[x + k, 59.5], [x + k, 84]], 0.6, deep); }
    for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? mid : deep; g.fillRect(38 - i * 5, 87.5 + i * 4.4, 84 + i * 10, 4.6); }
    for (const x of [20, 140]) { stroke(g, [[x - 5, 88], [x, 84], [x + 5, 88]], 2, deep); stroke(g, [[x, 84], [x, 99]], 3, deep); for (let i = 0; i < 3; i++) { const h = 9 + 3 * Math.sin(t * 8 + i * 2 + x); poly(g, [[x - 5 + i * 3.4, 83], [x - 3.4 + i * 3.4 + Math.sin(t * 6 + i), 83 - h], [x - 1.8 + i * 3.4, 83]], i % 2 ? deep : mid); } }
  },
});

/** Age of Empires: a trebuchet against a castle. */
const empires = (): Scene => ({
  draw(g, t, [bg, light, mid, deep]) {
    const s = t % 4, loose = 0.5, swing = s < 0.35 ? 0 : s < 0.75 ? ease((s - 0.35) / 0.4) : s < 2.6 ? 1 + 0.08 * Math.sin((s - 0.75) * 9) * Math.exp(-(s - 0.75) * 2) : 1 - ease(clamp((s - 2.6) / 1.2)), fly = clamp((s - loose - 0.12) / 1), hit = clamp((s - 1.62) / 0.7), shake = hit > 0 && hit < 1 ? Math.sin(hit * 40) * (1 - hit) * 0.9 : 0; g.lineJoin = g.lineCap = 'round';
    disc(g, 62, 26, 11, light); poly(g, [[0, 84], [30, 74], [70, 82], [110, 72], [160, 80], [160, 101], [0, 101]], light); g.fillStyle = mid; g.fillRect(0, 88, 160, 13);
    // castle
    g.save(); g.translate(shake, 0); const tower = (x: number, w: number, y: number, tone: string) => { g.fillStyle = tone; g.fillRect(x, y, w, 88 - y); for (let i = 0; i < 3; i++) g.fillRect(x - 1.5 + (i * (w - 1)) / 2.0 , y - 5, 4, 5.4); }; tower(116, 34, 54, mid); tower(107, 13, 41, deep); tower(143, 13, 41, deep); tower(126, 14, 34, deep);
    for (const [x, y] of [[113, 52], [149, 52], [133, 45]]) { g.fillStyle = bg; g.fillRect(x - 1.2, y, 2.4, 7); } g.beginPath(); g.moveTo(127, 88); g.lineTo(127, 76); g.arc(133, 76, 6, Math.PI, TAU); g.lineTo(139, 88); g.fillStyle = bg; g.fill(); for (const x of [130, 133, 136]) stroke(g, [[x, 72], [x, 88]], 0.8, deep); for (const y of [76, 80, 84]) stroke(g, [[127, y], [139, y]], 0.8, deep);
    stroke(g, [[133, 29], [133, 14]], 1.2, deep); g.beginPath(); g.moveTo(133, 14); for (let i = 0; i <= 6; i++) g.lineTo(133 + i * 2.2, 14 + Math.sin(t * 6 - i) * 0.25 * i); for (let i = 6; i >= 0; i--) g.lineTo(133 + i * 2.2, 21 + Math.sin(t * 6 - i) * 0.25 * i); g.fillStyle = mid; g.fill(); g.restore();
    if (hit > 0 && hit < 1) { g.globalAlpha = 1 - hit; for (let i = 0; i < 9; i++) { const a = 2 + i * 0.36; disc(g, 108 + 20 * hit * Math.cos(a), 58 + 16 * hit * Math.sin(a) * -1 + 24 * hit * hit, 1.6, deep); } disc(g, 107, 58, 5 + 8 * hit, light); g.globalAlpha = 1; }
    // trebuchet
    const px = 36, py = 58, ang = 2.55 - 3.4 * swing, L = 33, tipX = px + L * Math.cos(ang), tipY = py + L * Math.sin(ang), wx = px - 11 * Math.cos(ang), wy = py - 11 * Math.sin(ang);
    stroke(g, [[14, 86], [58, 86]], 3.4, deep); stroke(g, [[23, 86], [px, py], [50, 86]], 3, deep); stroke(g, [[29, 74], [44, 74]], 2, deep); for (const x of [19, 53]) { disc(g, x, 88, 4.4, deep); disc(g, x, 88, 1.6, light); }
    stroke(g, [[wx, wy], [tipX, tipY]], 2.8, mid); poly(g, [[wx - 5, wy + 2], [wx + 5, wy + 2], [wx + 4, wy + 11], [wx - 4, wy + 11]], deep); disc(g, px, py, 2.4, deep);
    if (s < loose + 0.12 || s > 3.7) disc(g, tipX, tipY - 2, 3.4, deep); else if (fly < 1) disc(g, 36 + 71 * fly, 24 - 40 * fly * (1 - fly) + 34 * fly * fly, 3.4, deep);
  },
});

/** Chess: a knight tries its moves. */
const chess = (): Scene => {
  const C = 20, PATH = [[1, 3], [2, 1], [4, 2], [6, 1], [5, 3], [3, 4], [4, 2], [2, 3], [3, 1]], HOP = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  return {
    draw(g, t, [bg, light, mid, deep]) {
      const n = Math.floor(t / 1.5), p = ease(clamp((t / 1.5 - n - 0.55) / 0.4)), a = PATH[n % (PATH.length - 1)], b = PATH[(n % (PATH.length - 1)) + 1];
      for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? light : bg; g.fillRect(i * C, j * C, C + 0.3, C + 0.3); }
      if (!p) for (const [x, y] of HOP) { const X = a[0] + x, Y = a[1] + y; if (X >= 0 && X < 8 && Y >= 0 && Y < 5) disc(g, (X + 0.5) * C, (Y + 0.5) * C, X === b[0] && Y === b[1] ? 4.4 : 2.6, mid); }
      const x = (a[0] + (b[0] - a[0]) * p + 0.5) * C, y = (a[1] + (b[1] - a[1]) * p + 0.5) * C, lift = Math.sin(Math.PI * p); oval(g, x, y + 10, 10 - 2 * lift, 2.6, mid);
      g.save(); g.translate(x, y - 3 - 9 * lift); g.scale(1.45, 1.45); g.lineJoin = 'round'; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(-6, 9); g.lineTo(-5, 5.6); g.quadraticCurveTo(-3.6, 2, -0.6, -0.6); g.quadraticCurveTo(-3.4, 0, -5, 1.8); g.lineTo(-7.4, 0.4); g.quadraticCurveTo(-6.4, -4, -2.6, -7); g.lineTo(-2.4, -10); g.lineTo(0.2, -8); g.quadraticCurveTo(6.6, -6, 6.2, 5.6); g.lineTo(6.8, 9); g.closePath(); g.fillStyle = deep; g.fill(); g.strokeStyle = bg; g.stroke(); disc(g, -2.4, -4, 0.8, bg); stroke(g, [[-5, 6], [6, 6]], 0.8, bg); g.restore();
    },
  };
};

export const tiles = { warcraft, carrom, monument, baba, cube, mythology, empires, chess };
