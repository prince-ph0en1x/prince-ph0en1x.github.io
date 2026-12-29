/** Small looping scenes for picture cards: Faves on About Me in Kadam yellow, sources and researchers on Interests in Peacock, the four Musings pages in blue, the six Creō pages in Terracotta. Drawn on a 160 × 100 grid. */
import { DOTA } from './dota';
import { type G, type Scene, TAU, ease, clamp, poly, disc, oval, stroke } from './draw';
import { tiles } from './tiles';

/** Art: Escher's cubes. A sixth of a turn flips each one between sticking out and sinking in. */
const art = (): Scene => ({
  draw(g, t, [bg, light, mid]) {
    const a = 14;
    for (let j = -1; j < 7; j++) for (let i = -1; i < 8; i++) {
      const x = a * Math.sqrt(3) * (i + (j & 1) / 2), y = 1.5 * a * j + 4, phase = t * 0.45 - (x + y) / 130;
      const turn = ((Math.floor(phase) + ease(Math.min(1, (phase - Math.floor(phase)) / 0.45))) * Math.PI) / 3;
      const at = (m: number) => [x + a * Math.cos(turn - (Math.PI * 5) / 6 + (m * Math.PI) / 3), y + a * Math.sin(turn - (Math.PI * 5) / 6 + (m * Math.PI) / 3)];
      [bg, mid, light].forEach((tone, k) => poly(g, [[x, y], at(2 * k), at(2 * k + 1), at(2 * k + 2)], tone));
    }
  },
});

/** Music: a santoor resting on a piano. One mallet strike and one key for every note. */
const music = (): Scene => {
  const TUNE = [0, 4, 7, 4, 9, 7, 5, 2, 1, 5, 8, 5, 7, 4, 3, 0], KEY = 16, BEAT = 0.42, TOP = 65, ROWS = 5;
  const note = (n: number) => TUNE[((n % 16) + 16) % 16];
  const half = (y: number) => 42 + ((y - 7) / 52) * 32; // half the width of the santoor at height y
  const rowY = (r: number) => 15 + r * 9.5;
  const row = (n: number) => ROWS - 1 - Math.floor(note(n) / 2);
  const spot = (n: number) => [80 + ((note(n) - 4.5) / 4.5) * 34, rowY(row(n))];
  return {
    draw(g, t, [bg, light, mid, deep]) {
      const beat = t / BEAT, now = Math.floor(beat), since = (beat - now) * BEAT, key = note(now);
      poly(g, [[80 - half(4), 4], [80 + half(4), 4], [80 + half(62), 62], [80 - half(62), 62]], deep);
      poly(g, [[80 - half(8) + 4, 8], [80 + half(8) - 4, 8], [80 + half(58) - 4, 58], [80 - half(58) + 4, 58]], mid);
      for (const x of [58, 102]) { disc(g, x, 34, 6, deep); for (let i = 0; i < 6; i++) disc(g, x + 3.4 * Math.cos((i * TAU) / 6), 34 + 3.4 * Math.sin((i * TAU) / 6), 1, mid); }
      for (let r = 0; r < ROWS; r++) {
        const y = rowY(r), w = half(y) - 7, last = [0, 1, 2, 3].find((k) => row(now - k) === r);
        const swing = last === undefined ? 0 : 2.4 * Math.exp(-(since + last * BEAT) * 4) * Math.sin(t * 70);
        g.strokeStyle = bg; g.lineWidth = 0.7;
        for (const d of [-1.4, 0, 1.4]) { g.beginPath(); g.moveTo(80 - w, y + d); g.quadraticCurveTo(80, y + d + swing * 2, 80 + w, y + d); g.stroke(); }
        for (const s of [-1, 1]) poly(g, [[80 + s * (w - 9) - 2, y + 3], [80 + s * (w - 9), y - 3.4], [80 + s * (w - 9) + 2, y + 3]], light, deep);
      }
      // keyboard
      g.fillStyle = deep; g.fillRect(0, TOP - 3, 160, 40);
      for (let k = 0; k < 10; k++) { const on = k === key && since < 0.3; g.fillStyle = on ? mid : light; g.fillRect(k * KEY + 0.6, TOP + (on ? 1.5 : 0), KEY - 1.2, 38); }
      g.fillStyle = deep; for (const k of [0, 1, 3, 4, 5, 7, 8]) g.fillRect((k + 1) * KEY - 4.5, TOP - 1, 9, 20);
      // two mallets taking turns, each travelling to its next string in time to strike it
      for (const s of [0, 1]) {
        const from = now - ((((now - s) % 2) + 2) % 2), p = (beat - from) / 2, a = spot(from), b = spot(from + 2), e = ease(p), lift = 13 * Math.sin(Math.PI * p);
        const x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - lift, side = s ? 1 : -1;
        g.lineCap = 'round';
        for (const [w, tone] of [[4.4, deep], [2, bg]] as const) { g.strokeStyle = tone; g.lineWidth = w; g.beginPath(); g.moveTo(x - side * 3, y - 3.5); g.quadraticCurveTo(x, y + 2, x + side * 12, y + 2); g.lineTo(x + side * 44, y + 16); g.stroke(); }
        if (p < 0.12) { g.strokeStyle = bg; g.lineWidth = 1; g.globalAlpha = 1 - p / 0.12; g.beginPath(); g.arc(a[0], a[1], 4 + p * 60, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      }
    },
  };
};

/** Books: a pop-up book. Every spread raises a scene from one of the books on the page; heights are measured up from the fold. */
const books = (): Scene => {
  type Pop = (g: G, t: number, c: string[]) => void;
  const line = (g: G, pts: number[][], w: number, tone: string) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = w; g.strokeStyle = tone; g.stroke(); };
  /** Don Quixote and his giant. */
  const quixote: Pop = (g, t, [bg, light, mid, deep]) => {
    poly(g, [[-52, 0], [-30, -7], [4, -11], [34, -9], [54, 0]], light, deep);
    poly(g, [[10, -8], [14, -40], [28, -40], [32, -8]], mid, deep); poly(g, [[12, -40], [21, -50], [30, -40]], deep); poly(g, [[18, -9], [18, -17], [24, -17], [24, -9]], deep);
    g.save(); g.translate(21, -40); g.rotate(t * 1.1);
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); poly(g, [[1, -4], [7, -5], [7, -23], [1, -23]], bg, deep); line(g, [[1, 0], [1, -24]], 1.4, deep); }
    disc(g, 0, 0, 2.2, deep); g.restore();
    const hop = Math.abs(Math.sin(t * 6)) * 1.6;
    g.save(); g.translate(-31 + 3 * Math.sin(t * 1.3), -9 - hop);
    for (const [x, d] of [[-7, 1], [-5, -1], [5, 1], [7, -1]]) line(g, [[x, -8], [x + d * 2.4 * Math.sin(t * 12), 1 + hop]], 1.5, deep);
    g.beginPath(); g.ellipse(0, -9, 9.5, 4, 0, 0, TAU); g.fillStyle = deep; g.fill();
    poly(g, [[5, -10], [11, -20], [17, -16], [16, -14], [12, -15], [9, -7]], deep); line(g, [[-9, -10], [-13, -5]], 1.6, deep);
    line(g, [[0, -12], [0, -22]], 3.4, mid); disc(g, 0, -25, 2.6, deep); line(g, [[-4, -27], [4, -27]], 1.4, deep); line(g, [[-6, -16], [28, -23]], 1.3, deep);
    g.restore();
  };
  /** The Lord of the Rings. */
  const rings: Pop = (g, t, [bg, light, mid, deep]) => {
    poly(g, [[-54, 0], [-40, -20], [-33, -14], [-22, -29], [-6, 0]], mid, deep); poly(g, [[6, 0], [24, -24], [33, -15], [42, -22], [55, 0]], mid, deep);
    poly(g, [[-30, 0], [-7, -34], [7, -34], [30, 0]], deep);
    const lava = light; line(g, [[-2, -34], [1, -25], [-3, -17], [2, -8], [-1, 0]], 2.4, lava); line(g, [[1, -25], [8, -16], [9, -9]], 1.6, lava);
    for (let i = 0; i < 6; i++) { const p = (t * 0.6 + i / 6) % 1, a = (i * 2.4) % 1.6 - 0.8; g.globalAlpha = 1 - p; disc(g, a * 26 * p, -35 - 26 * p + 14 * p * p, 1.8, mid); } g.globalAlpha = 1;
    const w = 10 * Math.cos(t * 1.5), y = -51 + 1.5 * Math.sin(t * 2);
    for (const [k, tone] of [[5, deep], [3, light]] as const) { g.beginPath(); g.ellipse(0, y, Math.max(1.4, Math.abs(w)), 10, 0, 0, TAU); g.lineWidth = k; g.strokeStyle = tone; g.stroke(); }
    void bg;
  };
  /** Alice in Wonderland: the cat goes, the grin stays. */
  const cheshire: Pop = (g, t, [bg, light, mid, deep]) => {
    line(g, [[-50, -5], [-20, -9], [18, -7], [50, -12]], 5, deep); line(g, [[-38, -7], [-44, -22]], 2.4, deep); line(g, [[38, -10], [46, -26]], 2.4, deep);
    for (const [x, y] of [[-44, -25], [-49, -17], [46, -29], [51, -20], [-36, -19]]) { g.beginPath(); g.ellipse(x, y, 6, 4, x, 0, TAU); g.fillStyle = mid; g.fill(); }
    g.globalAlpha = Math.max(0.06, Math.min(1, 0.55 + 0.9 * Math.cos(t * 1.4)));
    poly(g, [[-22, -36], [-20, -58], [-7, -48]], mid, deep); poly(g, [[22, -36], [20, -58], [7, -48]], mid, deep);
    g.beginPath(); g.ellipse(0, -30, 26, 21, 0, 0, TAU); g.fillStyle = mid; g.fill(); g.strokeStyle = deep; g.lineWidth = 1.4; g.stroke();
    for (const x of [-7, 0, 7]) line(g, [[x, -50 + Math.abs(x) * 0.15], [x * 0.7, -43]], 2.2, deep);
    for (const s of [-1, 1]) { line(g, [[s * 25, -33], [s * 18, -31]], 2.2, deep); line(g, [[s * 25, -26], [s * 19, -26]], 2.2, deep); }
    g.globalAlpha = 1;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 9, -35, 5, 4.6, 0, 0, TAU); g.fillStyle = bg; g.fill(); g.lineWidth = 1; g.strokeStyle = deep; g.stroke(); disc(g, s * 9 + 2 * Math.sin(t * 1.1), -35, 1.9, deep); }
    g.beginPath(); g.moveTo(-19, -27); g.quadraticCurveTo(0, -17, 19, -27); g.quadraticCurveTo(0, -5, -19, -27); g.closePath(); g.fillStyle = light; g.fill(); g.lineWidth = 1.6; g.stroke();
    for (const x of [-11, -5.5, 0, 5.5, 11]) { const u = x / 19; line(g, [[x, -22 - 5 * u * u], [x * 0.95, -16 - 11 * u * u]], 1.1, deep); }
  };
  /** The Universe in a Nutshell. */
  const cosmos: Pop = (g, t, [bg, light, mid, deep]) => {
    const orb = [[20, 6, 1.5, 2.6], [33, 10, 0.95, 3.8], [47, 14, 0.6, 3]], at = ([a, b, w]: number[], k: number) => { const q = t * w + k * 2; return [a * Math.cos(q), -36 + b * Math.sin(q), Math.sin(q)]; };
    const ring = ([a, b]: number[], from: number) => { g.beginPath(); g.ellipse(0, -36, a, b, 0, from, from + Math.PI); g.lineWidth = 1.2; g.strokeStyle = mid; g.stroke(); };
    const planets = (front: boolean) => orb.forEach((o, k) => { const [x, y, z] = at(o, k); if (z > 0 !== front) return; disc(g, x, y, o[3] + z * 0.8, deep); if (k === 1) { g.beginPath(); g.ellipse(x, y, 7.5, 2, -0.3, 0, TAU); g.lineWidth = 1.2; g.strokeStyle = deep; g.stroke(); } });
    orb.forEach((o) => ring(o, Math.PI)); planets(false);
    g.beginPath(); g.moveTo(-24, -14); g.quadraticCurveTo(-22, 0, 0, 0); g.quadraticCurveTo(22, 0, 24, -14); g.quadraticCurveTo(0, -5, -24, -14); g.fillStyle = mid; g.fill(); g.strokeStyle = deep; g.lineWidth = 1.4; g.stroke();
    for (const x of [-12, 0, 12]) line(g, [[x, -8 - Math.abs(x) * 0.12], [x * 0.7, -2]], 1, deep);
    line(g, [[0, -9], [0, -30]], 1.2, deep);
    for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + t * 0.3; line(g, [[10 * Math.cos(a), -36 + 10 * Math.sin(a)], [13 * Math.cos(a), -36 + 13 * Math.sin(a)]], 1.4, mid); }
    disc(g, 0, -36, 8, deep); disc(g, 0, -36, 6.6, light);
    orb.forEach((o) => ring(o, 0)); planets(true); void bg;
  };
  const POPS = [quixote, rings, cheshire, cosmos], LAP = 5.2;
  return {
    draw(g, time, c) {
      const [, light, mid, deep] = c, t = time - 1, n = Math.floor(t / LAP), s = t - n * LAP;
      g.lineWidth = 1.4; g.lineJoin = 'round'; g.lineCap = 'butt';
      poly(g, [[14, 95], [20, 67], [80, 71], [140, 67], [146, 95], [80, 98]], deep);
      const leaf = (dx: number, lift: number) => { // dx: how far the outer edge is from the fold
        const o = 80 + dx, f = 80 + dx * 1.09;
        poly(g, [[80, 70], [o, 66 - lift], [f, 91 - lift], [80, 95]], light, deep);
        if (Math.abs(dx) < 12) return;
        g.beginPath(); for (let i = 0; i < 4; i++) { const v = 0.36 + i * 0.16, y = 70 + 25 * v, k = 1 + 0.09 * v; g.moveTo(80 + dx * 0.14 * k, y - (4 + lift) * 0.14); g.lineTo(80 + dx * (i === 3 ? 0.55 : 0.86) * k, y - (4 + lift) * (i === 3 ? 0.55 : 0.86)); }
        g.lineWidth = 1.1; g.strokeStyle = mid; g.stroke(); g.lineWidth = 1.4;
      };
      leaf(-56, 0); leaf(56, 0);
      if (s < 0.9) { const a = ease(s / 0.9) * Math.PI; leaf(56 * Math.cos(a), 44 * Math.sin(a)); return; }
      const up = Math.min(1, (s - 0.9) / 0.55), q = up - 1, down = Math.max(0, (s - LAP + 0.4) / 0.4);
      const rise = (1 + 2.7 * q ** 3 + 1.7 * q * q) * (1 - down * down); // springs a little past upright, then settles
      if (rise < 0.02) return;
      g.save(); g.translate(80, 76); g.scale(1, rise); g.lineWidth = 1.2; POPS[((n % 4) + 4) % 4](g, t, c); g.restore();
    },
  };
};

/** Movies: the countdown at the head of a reel. */
const movies = (): Scene => ({
  draw(g, t, [bg, light, mid, deep]) {
    g.lineWidth = 1.4; g.strokeStyle = mid;
    g.beginPath(); g.moveTo(20, 50); g.lineTo(140, 50); g.moveTo(80, 0); g.lineTo(80, 100); g.stroke();
    disc(g, 80, 50, 37, light);
    g.beginPath(); g.moveTo(80, 50); g.arc(80, 50, 37, -Math.PI / 2, -Math.PI / 2 + (t % 1) * TAU); g.closePath(); g.fillStyle = mid; g.fill();
    g.strokeStyle = deep; for (const r of [37, 31]) { g.beginPath(); g.arc(80, 50, r, 0, TAU); g.stroke(); }
    g.fillStyle = deep; g.font = '600 46px Spectral, serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(String(3 - (Math.floor(t) % 3)), 80, 65);
    for (const x of [0, 142]) {
      g.fillStyle = deep; g.fillRect(x, 0, 18, 100);
      g.fillStyle = bg; for (let y = -14 + ((t * 28) % 14); y < 100; y += 14) g.fillRect(x + 5, y + 3, 8, 7);
    }
  },
});

/** Quotes: a few short ones from the page, typed out. */
const quotes = (): Scene => {
  const LINES = [['Simplicity is the ultimate sophistication.', 'Leonardo da Vinci'], ['The Universe is under no obligation to make sense to you', 'Neil deGrasse Tyson'], ['One often meets his destiny on the road he takes to avoid it.', 'Kung Fu Panda'], ['Every path is the right path.', 'Mr. Nobody']];
  let n = 0, age = 1.4;
  return {
    tick(dt) { age += dt; if (age > LINES[n][0].length / 17 + 3) { age = 0; n = (n + 1) % LINES.length; } },
    draw(g, _t, [, light, mid, deep]) {
      const [text, who] = LINES[n], typed = Math.floor(age * 17);
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.fillStyle = light; g.font = '600 80px Spectral, serif'; g.fillText('”', 114, 122);
      g.fillStyle = deep; g.font = 'italic 400 14px Spectral, serif';
      // break lines on the whole sentence, so words do not jump while they are typed
      let line = '', y = 30, used = 0, cx = 14, cy = y;
      const put = (s: string) => { const part = s.slice(0, Math.max(0, typed - used)); g.fillText(part, 14, y); if (part) { cx = 14 + g.measureText(part).width; cy = y; } used += s.length; y += 17; };
      for (const w of text.split(' ')) { const next = line ? `${line} ${w}` : w; if (g.measureText(next).width > 134) { put(`${line} `); line = w; } else line = next; }
      put(line);
      if (typed < text.length || age % 0.8 < 0.4) g.fillRect(cx + 1, cy - 11, 1.4, 14);
      if (typed > text.length) { g.fillStyle = mid; g.font = '500 9px "Inter Variable", sans-serif'; g.fillText(who, 14, 90); }
    },
  };
};

/** Games: mid lane in Dota 2. Two waves of creeps meet between the towers, and someone gets hooked. */
const games = (): Scene => {
  const LAP = 7, GROUND = 86, emblem = new Path2D(DOTA);
  const seg = (s: number, a: number, b: number) => Math.max(0, Math.min(1, (s - a) / (b - a)));
  return {
    draw(g, time, [bg, light, mid, deep]) {
      const s = (time + 3.6) % LAP;
      const bar = (x: number, y: number, w: number, hp: number, tone: string) => { g.fillStyle = deep; g.fillRect(x - w / 2 - 0.8, y - 0.8, w + 1.6, 4.4); g.fillStyle = bg; g.fillRect(x - w / 2, y, w, 2.8); g.fillStyle = tone; g.fillRect(x - w / 2, y, w * Math.max(0, hp), 2.8); };
      g.save(); g.translate(80, 40); g.scale(2.9, 2.9); g.translate(-12, -12); g.fillStyle = light; g.fill(emblem, 'evenodd'); g.restore();
      // ground, with the river across the middle
      g.fillStyle = deep; g.fillRect(0, GROUND, 160, 14);
      poly(g, [[70, GROUND], [90, GROUND], [98, 100], [62, 100]], mid);
      g.strokeStyle = light; g.lineWidth = 1; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = 73 + i * 5 + 2 * Math.sin(time * 2 + i); g.beginPath(); g.moveTo(x, GROUND + 4 + i * 3); g.lineTo(x + 6, GROUND + 4 + i * 3); g.stroke(); }
      // towers: Radiant rounded, Dire jagged
      poly(g, [[0, GROUND], [3, 52], [13, 52], [16, GROUND]], mid, deep); poly(g, [[-1, 53], [1, 45], [15, 45], [17, 53]], deep); disc(g, 8, 38, 6, deep); disc(g, 8, 38, 4.4, light);
      poly(g, [[138, GROUND], [142, 54], [136, 42], [144, 47], [147, 32], [150, 47], [158, 42], [152, 54], [156, GROUND]], deep); poly(g, [[144, 60], [147, 54], [150, 60], [147, 70]], mid);
      // creeps
      const wave = ease(seg(s, 0, 1.5)), clash = s > 1.5;
      for (const side of [-1, 1]) for (let k = 2; k >= 0; k--) {
        const dies = 3.6 + k * 1.1 + (side > 0 ? 0 : 0.5), gone = seg(s, dies, dies + 0.3), home = 84 + side * (5 + k * 7), x = 80 + side * 58 + (home - 80 - side * 58) * wave + (clash && !gone ? -side * Math.max(0, Math.sin(time * 7 + k * 2 + side)) * 2 : 0);
        if (gone >= 1 || (s < 0.5 && wave < 0.02)) continue;
        const y = GROUND - (clash ? 0 : Math.abs(Math.sin(time * 9 + k)) * 1.6);
        g.globalAlpha = 1 - gone; const tone = side < 0 ? mid : deep;
        poly(g, [[x - 3.4, y], [x - 2.8, y - 8], [x + 2.8, y - 8], [x + 3.4, y]], tone, deep); disc(g, x, y - 10, 2.7, tone);
        g.strokeStyle = deep; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - side * 2, y - 6); g.lineTo(x - side * 6.5, y - 10 + (clash ? 4 * Math.sin(time * 7 + k * 2 + side) : 0)); g.stroke();
        bar(x, y - 18, 6.4, 1 - seg(s, 1.6, dies), side < 0 ? mid : light); g.globalAlpha = 1;
      }
      // tower shots
      const shot = (time * 0.9) % 1; if (clash && s < 6.2) disc(g, shot < 0.5 ? 8 + 63 * shot * 2 : 147 - 58 * (shot * 2 - 1), (shot < 0.5 ? 38 : 42) + 34 * ((shot * 2) % 1) ** 2, 2, deep);
      // the hook
      const out = seg(s, 1.9, 2.5), pull = ease(seg(s, 2.65, 3.6)), chop = seg(s, 3.7, 5), dead = seg(s, 5, 5.3);
      const back = seg(s, 5.6, 7), px = 42, vx = s < 5.5 ? 122 - 58 * pull : 160 - 38 * back;
      const tip = s < 1.9 || s > 3.6 ? px + 12 : out < 1 ? px + 12 + (vx - px - 16) * out : vx - 4;
      // the one who gets caught: a mage in a pointed hood
      if (dead < 1 || s > 5.5) {
        const held = s > 2.5 && s < 3.6, bob = Math.abs(Math.sin(time * 5)) * (held ? 0 : 0.8);
        g.save(); g.globalAlpha = s < 5.5 ? 1 - dead : 1; g.translate(vx, GROUND - bob); g.rotate(held ? 0.22 : 0);
        g.strokeStyle = deep; g.lineWidth = 1.8; g.beginPath(); g.moveTo(9, 0); g.lineTo(9, -26); g.stroke(); disc(g, 9, -28, 3.4, deep); disc(g, 9, -28, 2, light);
        poly(g, [[-8, 0], [-3.5, -19], [3.5, -19], [8, 0]], light, deep); poly(g, [[-5.5, -18], [1, -32], [5.5, -18]], deep); disc(g, -0.6, -20, 2.2, bg);
        g.restore(); g.globalAlpha = s < 5.5 ? 1 - dead : 1; bar(vx, GROUND - 41, 18, s < 5.5 ? 1 - 0.3 * seg(s, 2.5, 2.7) - 0.7 * chop : 1, light); g.globalAlpha = 1;
      }
      // the butcher
      const swing = chop > 0 && chop < 1 ? Math.sin(time * 13) * 0.7 : 0;
      g.save(); g.translate(px, GROUND);
      for (const x of [-6, 5]) { g.fillStyle = deep; g.fillRect(x - 3, -7, 6, 7); }
      g.beginPath(); g.ellipse(0, -17, 13.5, 13, 0, 0, TAU); g.fillStyle = mid; g.fill(); g.lineWidth = 1.4; g.strokeStyle = deep; g.stroke();
      g.beginPath(); g.arc(-1, -14, 9, 0.35, Math.PI - 0.35); g.stroke(); for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(-1 + i * 3.4, -7.5 + Math.abs(i)); g.lineTo(-1 + i * 3.4, -3.8 - Math.abs(i) * 0); g.stroke(); }
      disc(g, 4, -32, 6, deep); disc(g, 4, -32, 4.7, mid); disc(g, 6, -33, 1.1, deep);
      g.save(); g.translate(-10, -21); g.rotate(0.15 + swing); g.strokeStyle = deep; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(-7, -9); g.stroke(); poly(g, [[-13, -8], [-4, -14], [-10, -25], [-19, -19]], light, deep); g.restore();
      g.restore();
      bar(px, GROUND - 47, 22, 0.9, mid);
      // chain and hook
      const hy = GROUND - 18; g.strokeStyle = deep; g.lineWidth = 1.5;
      for (let x = px + 11; x < tip - 3; x += 4.6) { g.beginPath(); g.ellipse(x + 2, hy, 2.6, 1.5, 0, 0, TAU); g.stroke(); }
      g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(tip - 2, hy); g.lineTo(tip + 3, hy); g.arc(tip + 3, hy + 4.5, 4.5, -Math.PI / 2, Math.PI * 0.8); g.stroke();
      // gold for the kill
      const gold = seg(s, 5, 6.2); if (gold > 0 && gold < 1) { g.globalAlpha = 1 - gold ** 3; g.fillStyle = deep; g.font = '700 11px "Inter Variable", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const y = 56 - 14 * gold; disc(g, 56, y - 4, 4.4, deep); disc(g, 56, y - 4, 3, light); g.fillStyle = deep; g.fillText('+300', 62, y); g.globalAlpha = 1; }
    },
  };
};

/** Food: something is always tossing in the pan. */
const food = (): Scene => {
  const BITS = Array.from({ length: 9 }, (_, i) => ({ x: 44 + i * 6.5, high: 34 + ((i * 17) % 26), late: ((i * 7) % 9) * 0.012, kind: i % 3, spin: i % 2 ? 1 : -1 }));
  const LAP = 1.7;
  return {
    draw(g, t, [, light, mid, deep]) {
      const lap = (t % LAP) / LAP, flick = lap < 0.18 ? Math.sin((lap / 0.18) * Math.PI) : 0;
      for (let i = 0; i < 6; i++) { const x = 42 + i * 11, h = 9 + 5 * Math.sin(t * 9 + i * 2.1); g.beginPath(); g.moveTo(x - 5, 100); g.quadraticCurveTo(x - 4, 100 - h * 0.6, x + Math.sin(t * 7 + i) * 2, 99 - h); g.quadraticCurveTo(x + 4, 100 - h * 0.6, x + 5, 100); g.fillStyle = i % 2 ? mid : light; g.fill(); }
      for (const b of BITS) {
        const p = Math.max(0, Math.min(1, (lap - 0.1 - b.late) / 0.62)), y = 70 - flick * 5 - b.high * 4 * p * (1 - p), a = p * TAU * b.spin;
        g.save(); g.translate(b.x + 4 * Math.sin(p * Math.PI) * b.spin, y); g.rotate(a + b.kind);
        if (b.kind === 0) disc(g, 0, 0, 3.6, light); else if (b.kind === 1) { g.fillStyle = mid; g.fillRect(-4, -4, 8, 8); } else { g.beginPath(); g.moveTo(-7, 1); g.quadraticCurveTo(0, -5, 7, 1); g.quadraticCurveTo(0, -1, -7, 1); g.fillStyle = deep; g.fill(); }
        g.restore();
      }
      g.save(); g.translate(70, 72 - flick * 5); g.rotate(-flick * 0.09);
      g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-34, 15, -20, 15); g.lineTo(20, 15); g.quadraticCurveTo(34, 15, 40, 0); g.closePath(); g.fillStyle = deep; g.fill();
      g.beginPath(); g.moveTo(37, 5); g.lineTo(82, -8); g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = deep; g.stroke();
      g.restore();
    },
  };
};

/** Favourite Sources: falling through the Library of Babel, hexagon after hexagon of books, without end. */
const babel = (): Scene => {
  const STEP = 0.5, LETTERS = 'abcdefghilmnopqrstuvxz,.';
  const hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  return {
    draw(g, t, c) {
      // the depths are dark in the dark theme, and full of light in the light one
      const [ABYSS, light, mid, PALE] = c, wall = c === LIGHT ? '#B4DEDD' : '#00494B', haze = c === LIGHT ? '213,240,239' : '0,48,47';
      const turn = 0.35 * Math.sin(t * 0.11) + 0.26, cx = 80 + 5 * Math.sin(t * 0.31), cy = 50 + 4 * Math.cos(t * 0.27), fall = t * 0.16, floor = Math.floor(fall);
      const at = (i: number, u: number, z: number) => {
        const a = turn + (i * TAU) / 6, b = a + TAU / 6, r = 118 / z;
        return [cx + r * (Math.cos(a) * (1 - u) + Math.cos(b) * u), cy + r * (Math.sin(a) * (1 - u) + Math.sin(b) * u)];
      };
      const quad = (i: number, u: number, v: number, near: number, far: number, tone: string) => poly(g, [at(i, u, near), at(i, v, near), at(i, v, far), at(i, u, far)], tone);
      g.fillStyle = ABYSS; g.fillRect(0, 0, 160, 101);
      for (let k = 14; k >= -1; k--) {
        const z = 1 + (k - (fall - floor)) * STEP, id = floor + k; if (z < 0.45) continue;
        for (let i = 0; i < 6; i++) {
          const door = (i + id * 2) % 6 === 0;
          quad(i, 0, 1, z, z + STEP, wall);
          if (door) { quad(i, 0.3, 0.7, z + 0.08, z + 0.42, ABYSS); quad(i, 0.45, 0.55, z + 0.1, z + 0.18, PALE); }
          else for (let shelf = 0; shelf < 2; shelf++) {
            const top = z + 0.05 + shelf * 0.19, count = k > 7 ? 4 : 11;
            for (let b = 0; b < count; b++) {
              const h = hash(id * 61 + i * 17 + shelf * 7 + b), u = 0.06 + (b * 0.88) / count;
              if (h > 0.07) quad(i, u, u + 0.76 / count, top + h * 0.045, top + 0.155, [light, mid, PALE, mid, light][Math.floor(h * 97) % 5]);
            }
          }
          quad(i, 0, 1, z + STEP * 0.86, z + STEP * 0.93, light); // the gallery and its low railing
        }
        g.strokeStyle = PALE; g.lineWidth = Math.max(0.3, 1.3 / z); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(...(at(i, 0, z + STEP) as [number, number])); g.closePath(); g.stroke();
      }
      const dark = g.createRadialGradient(cx, cy, 5, cx, cy, 74); dark.addColorStop(0, ABYSS); dark.addColorStop(0.18, `rgba(${haze},.82)`); dark.addColorStop(1, `rgba(${haze},0)`);
      g.fillStyle = dark; g.fillRect(0, 0, 160, 101);
      g.fillStyle = PALE; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < 16; i++) {
        const life = t * 0.13 + i / 16, lap = Math.floor(life), p = life - lap, z = 0.9 + p * p * 7, h = hash(i * 13 + lap), a = h * TAU + p * 1.5, r = (62 * (0.35 + hash(i + lap * 5) * 0.6)) / z;
        g.globalAlpha = Math.min(1, p * 8) * (1 - p) ** 0.6; g.font = `italic 500 ${Math.max(1, 17 / z)}px Spectral, serif`;
        g.save(); g.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); g.rotate(a + t * (h - 0.5)); g.fillText(LETTERS[Math.floor(h * 997) % LETTERS.length], 0, 0); g.restore();
      }
      g.globalAlpha = 1;
    },
  };
};

/** Favourite Researchers: on the shoulders of giants. Everyone stands on someone larger, and in time becomes the giant for the next. */
const giants = (): Scene => {
  const Q = 0.42, X = 14, Y = -80, LAP = 5.5; // size of the next figure, and where on the shoulder it stands
  const figure = (g: G, t: number, k: number, [bg, light, mid, deep]: string[]) => {
    const coat = [mid, deep, light][((k % 3) + 3) % 3], trim = coat === light ? deep : light, look = 0.06 * Math.sin(t * 0.9 + k * 2), kind = ((k % 3) + 3) % 3;
    const limb = (pts: number[][], w: number, tone: string) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = w; g.strokeStyle = tone; g.stroke(); };
    g.lineJoin = g.lineCap = 'round';
    const hem = 1.5 * Math.sin(t * 1.4 + k);
    g.beginPath(); g.moveTo(-18 + hem, 0); g.lineTo(-13, -52); g.quadraticCurveTo(-22, -66, -20, -76); g.quadraticCurveTo(-14, -81, -4, -82); g.lineTo(6, -82); g.quadraticCurveTo(17, -81, 21, -76); g.quadraticCurveTo(22, -64, 14, -52); g.lineTo(19 + hem, 0); g.closePath();
    g.lineWidth = 2.4; g.strokeStyle = bg; g.stroke(); g.fillStyle = coat; g.fill();
    limb([[1, -79], [1, -52], [2 + hem * 0.5, -2]], 1.4, trim); limb([[-13, -52], [14, -52]], 2.6, trim); for (const y of [-72, -65, -58]) disc(g, 4.5, y, 1.1, trim);
    // the arm with a book
    limb([[19, -73], [24, -58], [13, -47]], 9, bg); limb([[19, -73], [24, -58], [13, -47]], 6.6, coat);
    g.save(); g.translate(9, -47); g.rotate(-0.15); g.fillStyle = bg; g.fillRect(-7, -8, 14, 17); g.fillStyle = trim; g.fillRect(-5.8, -6.8, 11.6, 14.6); g.fillStyle = coat; g.fillRect(-3.4, -3.6, 6.8, 1.6); g.fillRect(-3.4, -0.4, 4.6, 1.6); g.restore();
    // head
    g.fillStyle = bg; g.fillRect(-4.6, -86, 9.2, 7); disc(g, 0, -92, 9, bg); disc(g, 0, -92, 7.8, trim === deep ? mid : light);
    if (kind === 0) for (let i = 0; i < 9; i++) { const a = -2.5 + i * 0.52; disc(g, 1 + 8 * Math.cos(a), -92.5 + 8 * Math.sin(a), 3, deep); }
    else if (kind === 1) { g.beginPath(); g.moveTo(-7, -90); g.quadraticCurveTo(-6, -72, 2, -71); g.quadraticCurveTo(8, -76, 7.6, -90); g.quadraticCurveTo(0, -84, -7, -90); g.fillStyle = mid; g.fill(); g.strokeStyle = bg; g.lineWidth = 0.8; g.stroke(); limb([[-9, -97], [9, -97]], 4, mid); poly(g, [[-7, -98], [-5, -105], [6, -105], [8, -98]], mid); }
    else { g.beginPath(); g.arc(0, -93, 8.4, Math.PI * 1.02, Math.PI * 2.12); g.fillStyle = deep; g.fill(); }
    // telescope, and the arm that holds it
    g.save(); g.translate(-5, -92); g.rotate(0.3 + look); limb([[0, 0], [-30, 0]], 6.6, bg); limb([[0, 0], [-16, 0]], 3.2, trim); limb([[-15, 0], [-29, 0]], 4.8, trim); limb([[-15, -1.6], [-15, 1.6]], 2, coat); g.restore();
    limb([[-18, -73], [-30, -76], [-20, -93]], 9, bg); limb([[-18, -73], [-30, -76], [-20, -93]], 6.4, coat); disc(g, -20, -94, 3.4, trim === deep ? mid : light);
  };
  return {
    draw(g, t, c) {
      const [, light, mid, deep] = c, n = Math.floor(t / LAP), p = t / LAP - n, S = 0.6 * Q ** -p, cx = 80, cy = 17;
      // the sky they are looking at
      g.strokeStyle = light; g.lineWidth = 0.7; for (const r of [24, 44, 66, 90]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
      for (let i = 0; i < 26; i++) { const r = [24, 44, 66, 90][i % 4], a = i * 2.4 + (t * 0.5) / (1 + (i % 4)), s = 0.8 + ((i * 7) % 5) * 0.28 + 0.3 * Math.sin(t * 3 + i); disc(g, cx + r * Math.cos(a), cy + r * Math.sin(a), Math.max(0.3, s), i % 3 ? mid : deep); }
      // every figure is a copy of the one below, smaller and mirrored; the camera closes in on the point they lead to
      for (let k = n - 2; k < n + 6; k++) {
        const z = S * Q ** (k - n), m = k % 2 ? 1 : -1; if (z * 100 < 1.2) break;
        g.save(); g.translate(cx - (z * m * X) / (1 + Q), cy - (z * Y) / (1 - Q)); g.scale(z * m, z); figure(g, t, k, c); g.restore();
      }
      const glow = 1 + 0.25 * Math.sin(t * 4); g.save(); g.translate(cx, cy); g.rotate(t * 0.3); g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 1.1 : (i % 4 ? 3.2 : 5.6) * glow; g.lineTo(r * Math.cos((i * TAU) / 16), r * Math.sin((i * TAU) / 16)); } g.closePath(); g.fillStyle = deep; g.fill(); g.restore();
    },
  };
};


/** The Night Is Long: dervishes turning while the moon crosses the sky, or the sun in the light theme. */
const night = (): Scene => {
  type Tones = { sky: string; land: string; cloth: string; fold: string; legs: string; hat: string; skin: string; star: string };
  const NIGHT: Tones = { sky: '#3A1710', land: '#6B3125', cloth: '#FBE3DC', fold: '#E3A08F', legs: '#6B3125', hat: '#A6523F', skin: '#E3A08F', star: '#FBE3DC' };
  const DAY: Tones = { sky: '#FBE3DC', land: '#E3A08F', cloth: '#A6523F', fold: '#6B3125', legs: '#6B3125', hat: '#6B3125', skin: '#C77E6B', star: '#E3A08F' };
  const dervish = (g: G, x: number, y: number, size: number, turn: number, { cloth, fold: crease, legs, hat, skin }: Tones) => {
    g.save(); g.translate(x, y); g.scale(size, size); g.lineCap = g.lineJoin = 'round';
    oval(g, 0, 0, 27, 4, 'rgba(0,0,0,.28)');
    stroke(g, [[-2, -14], [-2, -1]], 3, legs); stroke(g, [[2, -14], [3, -1]], 3, legs);
    const rim = (a: number) => { const w = Math.sin(3 * (a - turn)), r = 31 + 3.5 * w; return [r * Math.cos(a), -13 + r * 0.24 * Math.sin(a) + 2.6 * Math.sin(3 * (a - turn) + 1)]; };
    const N = 54; // cloth is painted from the back round to the front
    for (const front of [false, true]) for (let i = 0; i < N; i++) {
      const a = (i * TAU) / N, b = ((i + 1.15) * TAU) / N; if (Math.sin((a + b) / 2) > 0 !== front) continue;
      const fold = Math.sin(9 * (a - turn)); poly(g, [[4.5 * Math.cos(a), -42 + Math.sin(a)], rim(a), rim(b), [4.5 * Math.cos(b), -42 + Math.sin(b)]], fold > 0.35 ? crease : cloth);
    }
    const d = Math.cos(turn), arm = (s: number, hand: number) => stroke(g, [[s * 5, -55], [s * 15, -57 + (hand + 57) * 0.45], [s * 25, hand]], 4.6, cloth);
    arm(-d, -60); poly(g, [[-5, -41], [-7, -57], [7, -57], [5, -41]], cloth); stroke(g, [[-4.6, -42], [4.6, -42]], 2.8, hat); arm(d, -73);
    disc(g, d * 26, -74.5, 1.8, skin); disc(g, -d * 26, -60, 1.8, skin);
    g.rotate(0.13); g.translate(-7, 0); disc(g, 0, -63, 4.4, skin); poly(g, [[-3.9, -65.4], [-3.1, -79], [3.1, -79], [3.9, -65.4]], hat); g.restore();
  };
  return {
    draw(g, t, c) {
      const day = c === LIGHT, look = day ? DAY : NIGHT, { sky, land, star } = look;
      g.fillStyle = sky; g.fillRect(0, 0, 160, 101);
      for (let i = 0; i < 46; i++) { const a = i * 2.4 + t * 0.025, r = 13 * Math.sqrt(i + 1); g.globalAlpha = 0.45 + 0.45 * Math.sin(t * 2 + i * 1.7); disc(g, 80 + r * Math.cos(a), 24 + r * 0.8 * Math.sin(a), 0.5 + (i % 4) * 0.2, star); } g.globalAlpha = 1;
      const p = (t / 26 + 0.1) % 1, mx = -10 + 180 * p, my = 34 - 20 * Math.sin(Math.PI * p); 
      if (day) { for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 + t * 0.2, r = 14.5 + Math.sin(t * 2 + i * 2); stroke(g, [[mx + 11.5 * Math.cos(a), my + 11.5 * Math.sin(a)], [mx + r * Math.cos(a), my + r * Math.sin(a)]], 1.4, look.hat); } disc(g, mx, my, 9, look.cloth); }
      else { disc(g, mx, my, 9, star); disc(g, mx + 4.5 - 9 * p, my - 2, 7.8, sky); }
      g.fillStyle = land; g.fillRect(0, 74, 160, 27); // a skyline of domes
      for (const [x, r] of [[12, 13], [38, 8], [122, 9], [149, 14]]) { g.beginPath(); g.arc(x, 74, r, Math.PI, TAU); g.fill(); stroke(g, [[x, 74 - r], [x, 69 - r]], 1, land); }
      for (const x of [27, 134]) { g.fillRect(x - 1.6, 48, 3.2, 28); poly(g, [[x - 2.4, 48], [x, 40], [x + 2.4, 48]], land); }
      dervish(g, 27, 88, 0.5, t * 2.7 + 2, look); dervish(g, 134, 87, 0.47, t * 2.9 + 4, look); dervish(g, 80, 95, 1, t * 2.5, look);
    },
  };
};

/** Sargam: a harmonium breathing beside a pair of tabla. */
const sargam = (): Scene => {
  const BEAT = 0.4, NOTES = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि'], RUN = [0, 2, 4, 3, 5, 4, 2, 1, 3, 5, 6, 5, 4, 2, 1, 0];
  return {
    draw(g, t, [bg, light, mid, deep]) {
      const beat = t / BEAT, now = Math.floor(beat), since = beat - now, note = RUN[now % 16];
      g.lineJoin = g.lineCap = 'round';
      g.fillStyle = light; g.fillRect(0, 88, 160, 13);
      // the names of the notes float up from the keys
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let k = 0; k < 7; k++) { const n = now - k, p = (beat - n) / 7; if (n < 0) continue; const which = RUN[n % 16]; g.globalAlpha = (1 - p) ** 1.3; g.fillStyle = deep; g.font = `600 ${11 - 2 * p}px Mukta, sans-serif`; g.fillText(NOTES[which], 19 + which * 9 + 3 * Math.sin(p * 6 + n), 32 - p * 27); } g.globalAlpha = 1;
      // harmonium: bellows behind, box, keys
      const open = 0.5 + 0.5 * Math.sin(t * 2.1), top = 45 - 7 * open; g.lineWidth = 1.2;
      const side = (s: number) => Array.from({ length: 7 }, (_, i) => [46 + s * (i % 2 ? 31 : 27.5), 60 - ((60 - top) * i) / 6]);
      poly(g, [...side(-1), ...side(1).reverse()], mid, deep); for (let i = 1; i < 6; i++) { const y = 60 - ((60 - top) * i) / 6, w = i % 2 ? 31 : 27.5; stroke(g, [[46 - w, y], [46 + w, y]], 1, deep); }
      g.fillStyle = deep; g.fillRect(15, top - 3, 62, 4);
      poly(g, [[12, 58], [80, 58], [84, 69], [8, 69]], deep);
      for (let k = 0; k < 14; k++) { const on = k === note * 2 && since < 0.7, a = 13.5 + k * 4.65, b = 10.2 + k * 5.15; poly(g, [[a, 59.2], [a + 4, 59.2], [b + 4.5, on ? 68.8 : 67.6], [b, on ? 68.8 : 67.6]], on ? mid : bg); }
      for (let k = 0; k < 13; k++) if (![2, 6, 9].includes(k)) stroke(g, [[17.6 + k * 4.7, 59.5], [16.4 + k * 4.95, 63.5]], 2, deep);
      poly(g, [[8, 69], [84, 69], [84, 90], [8, 90]], mid, deep); for (const x of [24, 46, 68]) { oval(g, x, 79.5, 7, 5, deep); for (let i = 0; i < 6; i++) disc(g, x + 3.6 * Math.cos((i * TAU) / 6), 79.5 + 2.4 * Math.sin((i * TAU) / 6), 0.8, mid); }
      // tabla: the small drum on every beat, the large one on most
      const drum = (x: number, w: number, low: number, bulge: number, hit: boolean, lag: number) => {
        const y = 62; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w - bulge, 74, x - low - bulge * 0.4, 90, x - low, 91); g.lineTo(x + low, 91); g.bezierCurveTo(x + low + bulge * 0.4, 90, x + w + bulge, 74, x + w, y); g.closePath(); g.fillStyle = mid; g.fill(); g.strokeStyle = deep; g.stroke();
        g.beginPath(); for (let i = 0; i <= 8; i++) { const u = -1 + i / 4; g.lineTo(x + u * (i % 2 ? low : w), i % 2 ? 88 : 65 + 3 * (1 - u * u)); } g.lineWidth = 0.9; g.strokeStyle = bg; g.stroke();
        oval(g, x, y, w + 1.5, w * 0.34 + 1.2, deep); oval(g, x, y, w - 0.6, w * 0.34 - 0.4, bg); const dip = hit ? 1.6 * Math.exp(-since * 5) * Math.cos(since * 22) : 0; oval(g, x - lag, y + dip, w * 0.4, w * 0.13, deep);
        if (hit) for (const k of [0, 0.2, 0.4]) { const p = since * 0.8 + k; if (p < 1) { g.globalAlpha = 1 - p; g.beginPath(); g.ellipse(x, y - p * 24, w * (0.6 + p * 0.7), w * 0.34 * (0.6 + p * 0.7), 0, 0, TAU); g.lineWidth = 1.3; g.strokeStyle = deep; g.stroke(); g.globalAlpha = 1; } }
      };
      const bass = ![5, 6, 9, 10, 13].includes(now % 16);
      drum(102, 11.5, 12, 1, true, 0); drum(135, 17, 8, 7, bass, 3);
    },
  };
};

/** Artfulness: one of the drawings on the page, a feather that comes apart into birds. */
const feather = (): Scene => {
  const LAP = 11, FLOCK = 17, BARBS = 74;
  const spine = (u: number) => [(1 - u) ** 2 * 36 + 2 * u * (1 - u) * 46 + u * u * 96, (1 - u) ** 2 * 94 + 2 * u * (1 - u) * 44 + u * u * 10];
  const along = (u: number) => { const [a, b] = [spine(u - 0.01), spine(u + 0.01)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const barb = (u: number, side: number) => { const [x, y] = spine(u), [dx, dy] = along(u), v = (u - 0.2) / 0.8, w = 19 * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.06)) ** 0.75, f = 9 * (1 - v * 0.4); return [[x, y], [x + dx * f * 0.4 - side * dy * w * 0.6, y + dy * f * 0.4 + side * dx * w * 0.6], [x + dx * f - side * dy * w, y + dy * f + side * dx * w]]; };
  return {
    draw(g, t, [bg, light, mid, deep]) {
      const s = t % LAP, drawn = clamp(s / 2.6), fade = 1 - clamp((s - LAP + 0.9) / 0.8);
      const glow = g.createRadialGradient(70, 50, 10, 70, 50, 95); glow.addColorStop(0, bg); glow.addColorStop(0.55, bg); glow.addColorStop(1, light); g.fillStyle = glow; g.fillRect(0, 0, 160, 101);
      g.lineCap = g.lineJoin = 'round'; g.globalAlpha = fade;
      const leaves = (k: number) => 3 + k * 0.27, from = (k: number) => 0.97 - k * 0.031; // birds go from the tip down
      const gone = (u: number) => { const k = Math.floor((0.985 - u) / 0.031); return k < FLOCK && s > leaves(Math.max(0, k)); };
      const inks = [light, deep, mid].map((tone) => ({ tone, path: new Path2D() }));
      for (let i = 0; i < BARBS; i++) for (const side of [-1, 1]) {
        const u = 0.2 + (i * 0.8) / BARBS; if (u > drawn * 1.02 || (side > 0 && gone(u)) || (side < 0 && u > 0.8 && gone(u - 0.17))) continue;
        const [a, b, c] = barb(u, side), { path } = inks[(i * 7 + side) % 5 === 0 ? 0 : (i + side) % 3 ? 1 : 2]; path.moveTo(a[0], a[1]); path.quadraticCurveTo(b[0], b[1], c[0], c[1]);
      }
      g.lineWidth = 1.5; for (const { tone, path } of inks) { g.strokeStyle = tone; g.stroke(path); }
      g.beginPath(); for (let u = 0; u <= drawn; u += 0.02) g.lineTo(...(spine(u) as [number, number])); g.lineWidth = 1.5; g.strokeStyle = deep; g.stroke();
      for (let k = 0; k < FLOCK; k++) {
        const age = s - leaves(k); if (age < 0) continue;
        const [, , [x0, y0]] = barb(from(k), 1), h = (k * 0.618) % 1, x = x0 + age * (9 + 7 * h) + 2.5 * Math.sin(age * 2 + k), y = y0 + 9 * age * (0.35 - h) - age * age * 0.9 * h, z = Math.min(1, 0.35 + age * 0.5) * (4.2 + 3 * h), f = Math.sin(age * (9 + 3 * h) + k) * 0.75;
        g.beginPath(); g.moveTo(x - z, y - z * f); g.quadraticCurveTo(x - z * 0.4, y - z * 0.5 * f - z * 0.35, x, y); g.quadraticCurveTo(x + z * 0.4, y - z * 0.5 * f - z * 0.35, x + z, y - z * f); g.quadraticCurveTo(x + z * 0.4, y - z * 0.1 * f, x + z * 0.12, y + z * 0.38); g.lineTo(x - z * 0.12, y + z * 0.38); g.quadraticCurveTo(x - z * 0.4, y - z * 0.1 * f, x - z, y - z * f); g.fillStyle = k % 3 ? deep : mid; g.fill();
      }
      if (s < 3.1) { // the pencil
        const [x, y] = spine(drawn), lift = clamp((s - 2.6) / 0.5), wag = s < 2.6 ? 5 * Math.sin(s * 26) : 0, d = along(Math.min(0.98, drawn)); g.globalAlpha = 1 - lift;
        g.save(); g.translate(x - d[1] * wag, y + d[0] * wag - lift * 14); g.rotate(0.75); poly(g, [[0, 0], [-2.6, -7], [2.6, -7]], bg, deep); poly(g, [[-2.6, -7], [2.6, -7], [2.6, -34], [-2.6, -34]], mid, deep); poly(g, [[-2.6, -34], [2.6, -34], [2.6, -38], [-2.6, -38]], light, deep); poly(g, [[0, 0], [-0.9, -2.5], [0.9, -2.5]], deep); g.restore();
      }
      g.globalAlpha = 1;
    },
  };
};

/** Clichik: a camera. Every click shows the next view through the lens. */
const camera = (): Scene => {
  const LAP = 3.6, X = 78, Y = 57, R = 31;
  const river = (g: G, t: number, [bg, light, mid, deep]: string[]) => {
    g.fillStyle = bg; g.fillRect(40, 20, 80, 80); disc(g, 88, 42, 7, light); for (const r of [11, 15]) { g.beginPath(); g.arc(88, 42, r, 0, TAU); g.lineWidth = 0.8; g.strokeStyle = light; g.stroke(); }
    poly(g, [[40, 66], [48, 54], [58, 50], [64, 51], [66, 45], [69, 45], [70, 50], [84, 53], [96, 60], [112, 66]], deep); g.fillStyle = mid; g.fillRect(40, 66, 80, 34);
    g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = 46 + ((i * 23 + t * 5) % 68); stroke(g, [[x, 69 + i * 1.8], [x + 7, 69 + i * 1.8]], 0.9, light); }
  };
  const city = (g: G, t: number, c: string[]) => {
    const day = c === LIGHT, [sky, one, two, spark] = day ? [c[0], c[2], '#C77E6B', c[1]] : ['#3A1710', '#6B3125', '#87402F', '#FBE3DC'], pane = '#FBE3DC';
    g.fillStyle = sky; g.fillRect(40, 20, 80, 80); for (let i = 0; i < 14; i++) disc(g, 46 + ((i * 29) % 66), 27 + ((i * 13) % 20), 0.6, spark);
    for (let i = 0; i < 9; i++) { const h = 18 + ((i * 17) % 23), x = 44 + i * 8; g.fillStyle = i % 2 ? one : two; g.fillRect(x, 90 - h, 8, h); for (let k = 0; k < 8; k++) if ((i * 5 + k * 3 + Math.floor(t * 0.7 + i)) % 4) { g.fillStyle = pane; g.fillRect(x + 1.6 + (k % 2) * 3, 92.5 - h + (k >> 1) * 4.5, 1.7, 2.2); } }
  };
  const branches = (g: G, t: number, [bg, light, , deep]: string[]) => {
    g.fillStyle = light; g.fillRect(40, 20, 80, 80); disc(g, 92, 40, 13, bg); g.lineCap = 'round';
    const limbs = Array.from({ length: 7 }, () => new Path2D()), grow = (x: number, y: number, a: number, len: number, n: number) => { const sway = 0.03 * Math.sin(t * 1.3 + n), u = x + len * Math.cos(a + sway), v = y + len * Math.sin(a + sway); limbs[n].moveTo(x, y); limbs[n].lineTo(u, v); if (n > 0) { grow(u, v, a - 0.42, len * 0.76, n - 1); grow(u, v, a + 0.5, len * 0.7, n - 1); } };
    grow(58, 96, -1.35, 17, 6); g.strokeStyle = deep; limbs.forEach((path, n) => { g.lineWidth = 0.5 + n * n * 0.13; g.stroke(path); });
  };
  const VIEWS = [river, branches, city];
  return {
    draw(g, t, c) {
      const [bg, , mid, deep] = c === LIGHT ? c : ['#FBE3DC', '', '#B5604C', '#2A110B'], n = Math.floor(t / LAP), s = t - n * LAP;
      // the shutter closes at the end of a lap and opens at the start of the next, on a new view
      const shut = Math.max(clamp((s - LAP + 0.16) / 0.16), 1 - clamp(s / 0.28)), flash = clamp(1 - s / 0.55), press = s > LAP - 0.4 || s < 0.15 ? 2 : 0;
      g.lineJoin = 'round'; g.lineWidth = 1.4;
      g.fillStyle = deep; g.fillRect(24, 13 + press, 13, 8); poly(g, [[54, 18], [61, 7], [95, 7], [102, 18]], deep); poly(g, [[62, 16], [66, 10], [90, 10], [94, 16]], mid);
      g.beginPath(); g.roundRect(8, 17, 144, 78, 7); g.fillStyle = mid; g.fill(); g.strokeStyle = deep; g.stroke();
      g.fillStyle = deep; g.fillRect(8, 33, 144, 45); g.beginPath(); for (let i = 0; i < 32; i++) { const x = 14 + (i % 4) * 7 + (i > 15 ? 108 : 0) + ((i >> 2) % 2) * 3, y = 38 + ((i >> 2) % 4) * 11; g.moveTo(x, y); g.arc(x, y, 0.9, 0, TAU); } g.fillStyle = mid; g.fill();
      g.beginPath(); g.roundRect(122, 21, 22, 9, 2); g.fillStyle = bg; g.fill(); g.strokeStyle = deep; g.stroke();
      disc(g, X, Y, R + 9, deep); disc(g, X, Y, R + 7.4, mid);
      const focus = 0.5 * Math.sin(t * 0.9) + n * 0.4; g.beginPath(); for (let i = 0; i < 40; i++) { const a = (i * TAU) / 40 + focus, r = i % 5 ? 4.6 : 3; g.moveTo(X + (R + r) * Math.cos(a), Y + (R + r) * Math.sin(a)); g.lineTo(X + (R + 7) * Math.cos(a), Y + (R + 7) * Math.sin(a)); } g.lineWidth = 1; g.strokeStyle = deep; g.stroke();
      disc(g, X, Y, R + 2, deep);
      g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip();
      const zoom = 1.06 + 0.1 * (s / LAP); g.save(); g.translate(X, Y); g.scale(zoom, zoom); g.translate(-X, -Y); VIEWS[n % 3](g, t, c); g.restore();
      // seven blades around the opening
      const open = (R * 0.94 - 3 * Math.sin(t * 1.7) ** 2) * (1 - shut), spin = shut * 1.1, corner = (i: number, r: number, twist = 0) => { const a = (i * TAU) / 7 + spin + twist; return [X + r * Math.cos(a), Y + r * Math.sin(a)]; };
      for (let i = 0; i < 7; i++) poly(g, [corner(i, open), corner(i + 1, open), corner(i + 1, 48, 0.75), corner(i, 48, 0.75)], i % 2 ? '#6B3125' : '#5A281E', '#87402F');
      g.globalAlpha = 0.3; g.beginPath(); g.ellipse(X - 13, Y - 15, 8, 4, -0.8, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1; g.restore();
      if (flash > 0) { const f = g.createRadialGradient(133, 25, 2, 133, 25, 70); f.addColorStop(0, `rgba(255,255,255,${flash})`); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 160, 101); }
    },
  };
};

/** Website: this site's home page putting itself together, then trying the other theme. */
const website = (): Scene => {
  const LAP = 10, ADDRESS = 'aritrasarkar.com', TITLE = 'sat + chit + anand → me';
  const drop = (p: number) => { const q = p - 1; return p <= 0 ? 0 : 1 + 2.4 * q ** 3 + 1.4 * q * q; };
  const page = (g: G, t: number, s: number, [bg, light, mid, deep]: string[]) => {
    g.fillStyle = light; g.fillRect(0, 0, 160, 101); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = deep; g.fillRect(8, 8, 144, 86); g.fillStyle = bg; g.fillRect(9.5, 20, 141, 72.5);
    for (let i = 0; i < 3; i++) disc(g, 15 + i * 6, 14, 1.8, i === 1 ? mid : light);
    g.fillStyle = bg; g.fillRect(36, 10.5, 86, 7); g.fillStyle = deep; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '500 5.5px "Inter Variable", sans-serif';
    const typed = Math.floor(clamp(s / 1.2) * ADDRESS.length); g.fillText(ADDRESS.slice(0, typed), 39, 14.3); if (s < 1.3 && t % 0.5 < 0.3) g.fillRect(39.5 + g.measureText(ADDRESS.slice(0, typed)).width, 11.5, 0.7, 5);
    disc(g, 141, 14, 3.2, bg); disc(g, 142.5, 13, 2.6, deep); // the theme switch
    const head = Math.floor(clamp((s - 1.4) / 1.1) * TITLE.length); g.font = '400 10px "Yatra One", serif'; const w = g.measureText(TITLE).width; g.fillStyle = deep; g.fillText(TITLE.slice(0, head), 80 - w / 2, 30);
    for (let i = 0; i < 4; i++) {
      const p = clamp((s - 2.6 - i * 0.35) / 0.5); if (p <= 0) continue;
      const x = 9.5 + i * 35.25, y = 39 - 26 * (1 - drop(p)), tone = [mid, light, mid, light][i], ink = i % 2 ? deep : bg; g.save(); g.globalAlpha = Math.min(1, p * 2);
      g.beginPath(); g.rect(x, Math.max(20, y), 35.25, 53.5 + Math.min(0, 39 - y)); g.clip();
      g.fillStyle = tone; g.fillRect(x, y, 35.3, 54); g.fillStyle = i % 2 ? bg : light; g.globalAlpha *= 0.55; g.fillRect(x, y, 35.3, 25); g.globalAlpha = Math.min(1, p * 2);
      const cx = x + 17.6, cy = y + 12.5;
      if (i === 0) for (let k = 0; k < 3; k++) { g.beginPath(); for (let u = 0; u <= 33; u += 1.5) g.lineTo(x + 1 + u, cy - 7 + k * 7 + (u > 8 + k * 6 ? 1.6 * Math.sin(u * 0.9 - t * 4) : 0)); g.lineWidth = 0.9; g.strokeStyle = deep; g.stroke(); g.fillStyle = deep; g.fillRect(x + 6 + k * 6, cy - 9 + k * 7, 4, 4); }
      if (i === 1) for (let r = 2; r < 12; r += 3) for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8 + t * 0.5 * (r % 2 ? 1 : -1); disc(g, cx + r * Math.cos(a), cy + r * Math.sin(a), 0.5 + r * 0.08, k % 2 ? deep : mid); }
      if (i === 2) for (let k = 0; k < 5; k++) { const u = x + 5 + k * 6.3; g.beginPath(); g.moveTo(u, y); g.quadraticCurveTo(u + 2 * Math.sin(t * 18 + k) * Math.max(0, Math.sin(t * 2 + k * 1.3)), cy, u, y + 25); g.lineWidth = 0.8; g.strokeStyle = deep; g.stroke(); if (k % 2) for (let j = 0; j < 5; j++) disc(g, u + 2.4 * Math.cos((j * TAU) / 5 + t), cy - 3 + k * 2 + 2.4 * Math.sin((j * TAU) / 5 + t), 1.3, deep); }
      if (i === 3) { disc(g, cx, cy - 6, 3, deep); g.beginPath(); g.moveTo(cx - 5, cy + 12.5); g.quadraticCurveTo(cx - 6, cy - 3, cx, cy - 3); g.quadraticCurveTo(cx + 6, cy - 3, cx + 5, cy + 12.5); g.fillStyle = deep; g.fill(); }
      const more = clamp((s - 4.3 - i * 0.12) / 0.5); stroke(g, [[x + 4, y + 32], [x + 4 + 15 * more, y + 32]], more ? 3 : 0.01, ink); stroke(g, [[x + 4, y + 38], [x + 4 + 24 * more, y + 38]], more ? 1.3 : 0.01, ink);
      for (let k = 0; k < 4; k++) if (s > 4.9 + i * 0.1 + k * 0.08) { g.strokeStyle = ink; g.lineWidth = 1; g.strokeRect(x + 4 + k * 6.5, y + 43.5, 4, 4); } g.restore();
    }
  };
  return {
    draw(g, t, c) {
      const s = t % LAP, wipe = ease(clamp((s - 6.8) / 0.8)), back = clamp((s - LAP + 0.5) / 0.5);
      page(g, t, s, c);
      if (wipe > 0) { g.save(); g.beginPath(); g.arc(141, 14, 175 * wipe, 0, TAU); g.clip(); page(g, t, s, [...c].reverse()); g.restore(); }
      const go = ease(clamp((s - 5.6) / 1)), x = 96 + 46 * go, y = 74 - 59 * go, tap = s > 6.6 && s < 6.85 ? 0.8 : 1;
      if (s > 5 && s < 9) { g.save(); g.translate(x, y); g.scale(tap, tap); poly(g, [[0, 0], [0, 11], [2.7, 8.6], [4.6, 12.8], [6.5, 12], [4.7, 7.9], [8.2, 7.6]], c[3], c[0]); g.restore(); }
      if (back > 0) { g.globalAlpha = back; g.fillStyle = c[1]; g.fillRect(0, 0, 160, 101); g.globalAlpha = 1; }
    },
  };
};

/** Recipes: everything goes into one pot. */
const recipes = (): Scene => {
  const GAP = 0.95, X = 80, Y = 47;
  const item = (g: G, kind: number, [bg, light, mid, deep]: string[]) => {
    g.lineWidth = 1.2; g.lineCap = g.lineJoin = 'round';
    if (kind === 0) { disc(g, 0, 0, 6.5, deep); for (const [r, c] of [[5.5, bg], [4.2, light], [3.2, bg], [1.8, light]] as const) disc(g, 0, 0, r, c); } // onion
    if (kind === 1) { g.beginPath(); g.moveTo(-9, 3); g.quadraticCurveTo(0, 5, 7, -4); g.quadraticCurveTo(8, 0, 4, 4); g.quadraticCurveTo(-2, 8, -9, 3); g.fillStyle = mid; g.fill(); g.strokeStyle = deep; g.stroke(); stroke(g, [[7, -4], [9, -8]], 1.8, deep); } // chilli
    if (kind === 2) { for (const [w, tone] of [[1.1, deep], [0, bg]] as const) { stroke(g, [[4, -4], [11, -10]], 3 + 2 * w, tone); disc(g, 11, -12, 2.3 + w, tone); disc(g, 13, -9.4, 2.3 + w, tone); } g.beginPath(); g.ellipse(-1, 1, 8.5, 6.5, -0.7, 0, TAU); g.fillStyle = mid; g.fill(); g.strokeStyle = deep; g.stroke(); stroke(g, [[-5, 2], [0, -2]], 1.4, light); } // meat on the bone
    if (kind === 3) { g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(0, -8, 10, 0); g.quadraticCurveTo(0, 8, -10, 0); g.fillStyle = light; g.fill(); g.strokeStyle = deep; g.stroke(); stroke(g, [[-12, 0], [8, 0]], 1, deep); for (const x of [-4, 0, 4]) { stroke(g, [[x - 2, 0], [x + 1, -2.6]], 0.8, deep); stroke(g, [[x - 2, 0], [x + 1, 2.6]], 0.8, deep); } } // bay leaf
    if (kind === 4) for (let i = 0; i < 6; i++) disc(g, 5 * Math.cos(i * 2.4), 5 * Math.sin(i * 2.4 + 1), 1.5, deep); // peppercorns
  };
  return {
    draw(g, t, c) {
      const [bg, light, mid, deep] = c; g.lineJoin = g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const p = (t * 0.28 + i / 4) % 1, x = X - 21 + i * 14; g.globalAlpha = Math.sin(Math.PI * p) * 0.8; g.beginPath(); for (let k = 0; k <= 12; k++) g.lineTo(x + 3.5 * Math.sin(k * 0.55 + t * 1.6 + i), 40 - p * 22 - k * 1.7); g.lineWidth = 3; g.strokeStyle = light; g.stroke(); } g.globalAlpha = 1;
      // fire under the pot
      for (let i = 0; i < 9; i++) { const x = 50 + i * 7.5, h = 10 + 5 * Math.sin(t * 8 + i * 2.3), lean = 2 * Math.sin(t * 6 + i); g.beginPath(); g.moveTo(x - 5, 97); g.quadraticCurveTo(x - 4, 96 - h * 0.6, x + lean, 96 - h); g.quadraticCurveTo(x + 4, 96 - h * 0.6, x + 5, 97); g.fillStyle = i % 2 ? mid : light; g.fill(); }
      stroke(g, [[42, 97], [112, 94]], 5, deep); stroke(g, [[48, 93], [118, 98]], 5, deep);
      // pot, then what is inside it
      g.beginPath(); g.moveTo(X - 33, Y); g.bezierCurveTo(X - 35, Y + 7, X - 47, Y + 10, X - 45, Y + 22); g.bezierCurveTo(X - 43, Y + 38, X - 24, Y + 42, X, Y + 42); g.bezierCurveTo(X + 24, Y + 42, X + 43, Y + 38, X + 45, Y + 22); g.bezierCurveTo(X + 47, Y + 10, X + 35, Y + 7, X + 33, Y); g.closePath(); g.fillStyle = deep; g.fill();
      g.beginPath(); g.moveTo(X - 38, Y + 19); g.quadraticCurveTo(X, Y + 32, X + 38, Y + 19); g.lineWidth = 1.4; g.strokeStyle = mid; g.stroke(); for (let i = -4; i <= 4; i++) disc(g, X + i * 8, Y + 30.5 - i * i * 0.42, 1.3, light);
      oval(g, X, Y, 38, 9, deep); oval(g, X, Y, 34.5, 7, bg); oval(g, X, Y + 1, 32.5, 5.8, mid);
      const stir = t * 2.4, lx = X + 17 * Math.cos(stir), ly = Y + 1 + 2.8 * Math.sin(stir);
      g.lineWidth = 0.9; g.strokeStyle = light; for (const k of [0.45, 0.75]) { g.beginPath(); g.ellipse(X, Y + 1, 32 * k, 5.6 * k, 0, stir - 2.2, stir - 0.3); g.stroke(); }
      for (let i = 0; i < 7; i++) { const p = (t * 1.1 + i * 0.37) % 1; g.globalAlpha = 1 - p; g.beginPath(); g.ellipse(X - 24 + ((i * 19) % 48), Y + 1 + ((i * 7) % 5) - 2, 1 + 2.2 * p, 0.6 + p, 0, 0, TAU); g.lineWidth = 0.8; g.strokeStyle = bg; g.stroke(); } g.globalAlpha = 1;
      // ladle
      for (const [w, tone] of [[5, bg], [2.8, deep]] as const) stroke(g, [[lx, ly], [X + 34 + 8 * Math.cos(stir), 6 + 2 * Math.sin(stir)]], w, tone);
      oval(g, lx, ly + 0.5, 6, 2.2, deep);
      // ingredients, one after another from either side
      const now = Math.floor(t / GAP);
      for (let n = now; n > now - 3; n--) {
        const p = (t - n * GAP) / 1.5, side = n % 2 ? 1 : -1, land = X - side * 7; if (n < 0) continue;
        if (p < 1) { const x = land + side * 58 * (1 - p), y = Y - 1 - 62 * p * (1 - p) * 1.25 - 16 * (1 - p); g.save(); g.translate(x, y); g.rotate(side * p * 5 + n); item(g, n % 5, c); g.restore(); }
        else if (p < 1.35) { const q = (p - 1) / 0.35; g.globalAlpha = 1 - q; for (let i = 0; i < 6; i++) disc(g, land + (i - 2.5) * 4.5 * q, Y - 14 * q * (1 - q) * (2.2 + (i % 3)), 1.5, mid); g.globalAlpha = 1; }
      }
      // the near rim hides whatever has sunk
      g.beginPath(); g.ellipse(X, Y, 36.3, 8, 0, 0.12, Math.PI - 0.12); g.lineWidth = 2.6; g.strokeStyle = deep; g.stroke();
    },
  };
};

/** Sanatana Dharma: Advaita. One sun shines in many pots; when the pots go, only the one sun was ever there. */
const advaita = (): Scene => {
  const LAP = 13, POTS = [[16, 11, 25], [47, 14, 31], [80, 12, 36], [113, 15, 28], [145, 11, 33]], ORDER = [3, 1, 0, 2, 4], SX = 80, SY = 25, FLOOR = 93;
  return {
    draw(g, t, [bg, light, mid, deep]) {
      const s = t % LAP, gone = POTS.map((_, i) => clamp((s - 5 - ORDER[i] * 0.6) / 1.6)), back = clamp((s - LAP + 1.4) / 1.2), one = gone.reduce((a, b) => a + ease(b), 0) * (1 - back);
      const R = 10 + one * 1.5; g.lineCap = g.lineJoin = 'round';
      for (let i = 0; i < 6; i++) { const p = (t * 0.09 + i / 6) % 1; g.globalAlpha = (1 - p) * (0.45 + one * 0.11); g.beginPath(); g.arc(SX, SY, R + p * 105, 0, TAU); g.lineWidth = 1.4; g.strokeStyle = light; g.stroke(); } g.globalAlpha = 1;
      g.fillStyle = light; g.fillRect(0, FLOOR, 160, 8);
      POTS.forEach(([x, w, h], i) => {
        const d = gone[i], tone = i % 2 ? deep : mid, y = FLOOR - h * 0.47, r = w * 0.52, solid = Math.max(1 - d * 1.6, back);
        if (solid > 0) {
          g.globalAlpha = solid; const top = FLOOR - h, neck = w * 0.52;
          g.beginPath(); g.moveTo(x - neck, top + 2); g.lineTo(x - neck, top + 5); g.bezierCurveTo(x - w * 1.35, top + h * 0.34, x - w * 1.15, FLOOR - 2, x - w * 0.45, FLOOR); g.lineTo(x + w * 0.45, FLOOR); g.bezierCurveTo(x + w * 1.15, FLOOR - 2, x + w * 1.35, top + h * 0.34, x + neck, top + 5); g.lineTo(x + neck, top + 2); g.closePath(); g.fillStyle = tone; g.fill();
          oval(g, x, top + 2, neck + 2.2, 2.6, tone); oval(g, x, top + 1.7, neck, 1.5, bg);
          for (let k = -5; k <= 5; k++) { const v = (k / 5.5) * r, half = Math.sqrt(r * r - v * v); stroke(g, [[x - half + 0.9 * Math.sin(t * 3 + k * 0.6 + i), y + v], [x + half + 0.9 * Math.sin(t * 3 + k * 0.6 + i), y + v]], (r / 5.5) * 0.9, bg); } // its sun, on moving water
          g.globalAlpha = 1;
        }
        if (d > 0 && d < 1) { const p = ease(d), q = Math.sin(Math.PI * p) * (x - SX) * 0.18; disc(g, x + (SX - x) * p + q, y + (SY - y) * p, r, bg); disc(g, x + (SX - x) * p + q, y + (SY - y) * p, r * 0.8, mid); }
      });
      disc(g, SX, SY, R + 1.6, bg); disc(g, SX, SY, R, mid); disc(g, SX, SY, R * 0.72, deep); disc(g, SX, SY, R * 0.3, bg);
    },
  };
};

/** Algorithmic Information: AI and quantum computing in one loop. A neural network sets the qubits, the measured odds come out, and they feed the next round. */
const aiqc = (): Scene => {
  const BEAT = 3, hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const IN = [28, 50, 72].map((y) => [13, y]), HID = [14, 38, 62, 86].map((y) => [45, y]), QU = [20, 50, 80].map((y) => [87, y]), R = 12.5;
  const angle = (n: number, k: number) => [0.35 + hash(n * 3.7 + k * 11) * 2.4, hash(n * 5.3 + k * 17) * TAU], odds = (n: number) => { const v = Array.from({ length: 8 }, (_, i) => 0.05 + hash(n * 9.1 + i * 3.3) ** 3); const m = Math.max(...v); return v.map((x) => x / m); };
  return {
    draw(g, t, [bg, light, mid, deep]) {
      const n = Math.floor(t / BEAT), p = t / BEAT - n; g.lineCap = g.lineJoin = 'round';
      const lit = (at: number) => Math.max(0, 1 - Math.abs(p - at) / 0.13);
      const wires = (A: number[][], B: number[][], from: number, seed: number) => {
        A.forEach((a, i) => B.forEach((b, j) => stroke(g, [a, b], 0.5 + 1.9 * hash(seed + i * 7 + j * 13 + n), light)));
        const q = (p - from) / 0.22; if (q > 0 && q < 1) A.forEach((a, i) => B.forEach((b, j) => { if (hash(seed + i * 5 + j * 3 + n * 2) > 0.3) disc(g, a[0] + (b[0] - a[0]) * ease(q), a[1] + (b[1] - a[1]) * ease(q), 1.5, deep); }));
      };
      // the way back, from the odds to the first layer
      g.setLineDash([3, 3]); g.lineDashOffset = -t * 9; stroke(g, [[137, 90], [137, 96.5], [13, 96.5], [13, 80]], 1.3, mid); g.setLineDash([]); poly(g, [[13, 77.5], [10.4, 82], [15.6, 82]], mid);
      wires(IN, HID, 0.02, 1); wires(HID, QU, 0.26, 50);
      for (const [x, y] of IN) { disc(g, x, y, 5 + lit(0.02), deep); disc(g, x, y, 2.6, bg); }
      HID.forEach(([x, y], i) => { disc(g, x, y, 6.2 + 1.4 * lit(0.25), mid); disc(g, x, y, 4.2 * hash(n * 3 + i) * lit(0.27) + 0.8, bg); });
      // the qubits are entangled: one thread runs through all three
      for (const side of [1, -1]) { g.beginPath(); for (let y = 20; y <= 80; y += 1.5) g.lineTo(87 + side * 3.4 * Math.sin((y - 20) * 0.42 + t * 3), y); g.lineWidth = 1.2; g.strokeStyle = mid; g.stroke(); }
      const swing = ease(clamp((p - 0.46) / 0.24));
      QU.forEach(([x, y], k) => {
        const [a0, f0] = angle(n - 1, k), [a1, f1] = angle(n, k), a = a0 + (a1 - a0) * swing, f = f0 + (f1 - f0 + TAU) * swing + t * 0.25;
        disc(g, x, y, R + 1.5, bg); g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = bg; g.fill(); g.strokeStyle = deep; g.stroke();
        g.lineWidth = 0.8; g.strokeStyle = mid; g.beginPath(); g.ellipse(x, y, R, R * 0.3, 0, 0, TAU); g.stroke(); stroke(g, [[x, y - R], [x, y + R]], 0.7, mid);
        const X = x + (R - 1.5) * Math.sin(a) * Math.cos(f), Y = y - (R - 1.5) * Math.cos(a) + R * 0.28 * Math.sin(a) * Math.sin(f); stroke(g, [[x, y], [X, Y]], 2, deep); disc(g, X, Y, 2.5, deep);
        // measured
        const m = (p - 0.7) / 0.14; if (m > 0 && m < 1) disc(g, x + R + (121 - x - R) * m, y + (50 - y) * 0.3 * m, 1.7, deep);
      });
      const was = odds(n - 1), will = odds(n), grow = ease(clamp((p - 0.78) / 0.2)); stroke(g, [[120, 10], [120, 90]], 1.4, deep);
      was.forEach((v, i) => { const w = 32 * (v + (will[i] - v) * grow), y = 12.5 + i * 9.7; g.fillStyle = w > 24 ? deep : mid; g.fillRect(122, y, w, 6.6); });
    },
  };
};

/** Society: dharma, the wheel that turns because everyone walks. People go round it hand in hand. */
const dharma = (): Scene => ({
  draw(g, t, [bg, light, mid, deep]) {
    const X = 80, Y = 103, R = 56; g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24 + t * 0.03; if (i % 2) poly(g, [[X, Y], [X + 170 * Math.cos(a), Y + 170 * Math.sin(a)], [X + 170 * Math.cos(a + TAU / 24), Y + 170 * Math.sin(a + TAU / 24)]], light); }
    disc(g, X, Y, R + 1.5, bg);
    // twenty-four spokes, as on the Ashoka Chakra
    const turn = -t * 0.16; g.save(); g.translate(X, Y); g.rotate(turn);
    for (let i = 0; i < 24; i++) { g.save(); g.rotate((i * TAU) / 24); poly(g, [[9, -0.7], [29, -1.9], [R - 4, 0], [29, 1.9], [9, 0.7]], mid); disc(g, (R - 6.5) * Math.cos(TAU / 48), (R - 6.5) * Math.sin(TAU / 48), 1.5, mid); g.restore(); }
    g.beginPath(); g.arc(0, 0, R - 2, 0, TAU); g.lineWidth = 4; g.strokeStyle = deep; g.stroke(); disc(g, 0, 0, 11, deep); disc(g, 0, 0, 6.5, bg); disc(g, 0, 0, 3.4, deep); g.restore();
    // eighteen people, twenty degrees apart; hands meet half way between them
    for (let k = 0; k < 18; k++) {
      const a = ((k * 20 + t * 2.4 + 100) % 360) - 180; if (Math.abs(a) > 100) continue;
      const kind = [0, 1, 0, 2, 1, 3][k % 6], tone = [deep, mid, deep, deep, deep, mid][k % 6], size = kind === 2 ? 0.72 : k % 4 ? 1.12 : 1.22, step = Math.sin(t * 5 + k * 1.9), other = -step;
      g.save(); g.translate(X, Y); g.rotate((a * Math.PI) / 180); g.translate(0, -R); const bob = -Math.abs(Math.cos(t * 5 + k * 1.9)) * 0.7;
      const arm = (s: number) => stroke(g, [[s * 2 * size, -17 * size + bob], [s * 7, -11.5 * size + bob], [s * 11.6, -10.8]], 2, tone); arm(1); arm(-1);
      stroke(g, [[0, -10 * size + bob], [1 + 1.5 * step, -5 * size], [4 * step, -0.8 - Math.max(0, Math.cos(t * 5 + k * 1.9))]], 2.5, tone); stroke(g, [[0, -10 * size + bob], [1 + 1.5 * other, -5 * size], [4 * other, -0.8 - Math.max(0, -Math.cos(t * 5 + k * 1.9))]], 2.5, tone);
      if (kind === 1) poly(g, [[-2.2 * size, -18 * size + bob], [2.2 * size, -18 * size + bob], [5.4 * size + step * 0.6, -3.6 * size], [-5.4 * size + step * 0.6, -3.6 * size]], tone);
      else stroke(g, [[0, -16 * size + bob], [0, -10.5 * size + bob]], 5.4 * size, tone);
      disc(g, 0.4, -23 * size + bob, 3.3 * size, tone); if (kind === 1) disc(g, -3 * size, -24.6 * size + bob, 1.8 * size, tone); if (kind === 3) { stroke(g, [[-3.6, -25.6 * size + bob], [3.8, -25.9 * size + bob]], 2.6, light); }
      g.restore();
    }
  },
});

/** Quantum Quixote: Schrödinger's cat teaches the double slit. While nobody looks the cat is in two poses and the dots form stripes; when an eye opens there is one cat, and two bands. */
const weird = (): Scene => {
  const HALF = 7, hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, L = 38, T = 5, W = 117, H = 62, MY = 36, SLIT = 5.5;
  const bell = (y: number, m: number, w: number) => Math.exp(-(((y - m) / w) ** 2));
  const fall = (law: (y: number) => number, seed: number) => { const out: number[][] = []; for (let i = 0; out.length < 230; i++) { const y = 10 + 52 * hash(i * 1.7 + seed); if (hash(i * 2.3 + seed + 9) < law(y)) out.push([134 + 14 * hash(i * 3.1 + seed), y]); } return out; };
  const stripes = fall((y) => Math.cos((y - MY) * 0.31) ** 4 * bell(y, MY, 24), 3), bands = fall((y) => bell(y, MY - 14, 3.6) + bell(y, MY + 14, 3.6), 71);
  const cat = (g: G, t: number, pose: number, seen: boolean, [bg, , mid, deep]: string[]) => {
    g.save(); g.translate(17 + pose * 2.6, 93); g.rotate(pose * 0.05);
    g.beginPath(); g.moveTo(5, -3); g.bezierCurveTo(-14 - 3 * pose, 2, -17, -14, -11 + 2 * Math.sin(t * 2 + pose), -24 - 4 * pose); g.lineWidth = 3.4; g.strokeStyle = mid; g.stroke(); // tail
    g.beginPath(); g.moveTo(-9, 0); g.bezierCurveTo(-11, -16, -7, -28, 0, -31); g.bezierCurveTo(7, -28, 11, -16, 9, 0); g.closePath(); g.fillStyle = mid; g.fill(); oval(g, 0.5, -11, 4.6, 8, bg);
    const hx = 21, hy = -34 - 5 * pose; stroke(g, [[5, -22], [13, -22 - 2 * pose], [hx - 3, hy + 6]], 4, mid); stroke(g, [[hx - 5, hy + 9], [hx + 13, hy - 5]], 1.5, seen ? deep : mid);
    g.translate(0, -37); poly(g, [[-8.4, -2], [-8, -13], [-1.6, -7.4]], mid); poly(g, [[8.4, -2], [8, -13], [1.6, -7.4]], mid); oval(g, 0, 0, 9.4, 8.2, mid);
    const blink = !seen && pose < 0 ? 0.25 : t % 3.7 < 0.14 ? 0.3 : 2.5; for (const x of [-3.8, 3.8]) { oval(g, x, -1, 2.5, blink, bg); if (blink > 1) disc(g, x + 0.7, -1, 1.1, deep); }
    poly(g, [[-1.1, 2], [1.1, 2], [0, 3.4]], deep); for (const s of [-1, 1]) for (const k of [0, 1]) stroke(g, [[s * 4.5, 3 + k * 1.3], [s * 12, 1.8 + k * 3]], 0.6, deep);
    poly(g, [[-9, -10.4], [0, -14], [9, -10.4], [0, -6.8]], deep, bg); stroke(g, [[0, -10.4], [8, -8.6], [8.4, -4.8]], 0.9, deep); g.restore(); // mortarboard
  };
  return {
    draw(g, t, c) {
      const [bg, light, mid, deep] = c, lap = t % (2 * HALF), seen = lap >= HALF, s = lap % HALF, fade = clamp(s / 0.4) * clamp((HALF - s) / 0.5); g.lineCap = g.lineJoin = 'round';
      g.fillStyle = light; g.fillRect(0, 92, 160, 9);
      // the board is dark in both themes
      const day = c === LIGHT, board = day ? deep : '#0B1D2E', chalk = day ? bg : deep, wave = day ? light : mid;
      g.fillStyle = mid; g.fillRect(L - 2, T - 2, W + 4, H + 4); g.fillStyle = board; g.fillRect(L, T, W, H);
      g.save(); g.beginPath(); g.rect(L, T, W, H); g.clip(); g.globalAlpha = fade; g.lineWidth = 0.9; g.strokeStyle = wave;
      if (!seen) {
        g.save(); g.beginPath(); g.rect(L, T, 79 - L, H); g.clip(); for (let r = (t * 9) % 6; r < 34; r += 6) { g.beginPath(); g.arc(46, MY, r, -0.75, 0.75); g.stroke(); } g.restore();
        g.save(); g.beginPath(); g.rect(80, T, 53, H); g.clip(); for (const y of [MY - SLIT, MY + SLIT]) for (let r = (t * 9 + 2) % 6; r < 56; r += 6) { g.globalAlpha = fade * (1 - r / 75); g.beginPath(); g.arc(79, y, r, -1.3, 1.3); g.stroke(); } g.restore();
      } else for (let i = 0; i < 12; i++) { const p = (t * 0.75 + i / 12) % 1, up = i % 2 ? 1 : -1, x = 46 + 88 * p; disc(g, x, MY + up * (x < 79 ? (SLIT * (x - 46)) / 33 : SLIT + ((14 - SLIT) * (x - 79)) / 55), 1.3, chalk); }
      g.globalAlpha = 1; disc(g, 46, MY, 2.4, chalk); for (const [a, b] of [[9, MY - SLIT - 2], [MY - SLIT + 2, MY + SLIT - 2], [MY + SLIT + 2, 63]]) stroke(g, [[79, a], [79, b]], 2, chalk);
      g.globalAlpha = fade; (seen ? bands : stripes).slice(0, Math.floor(clamp(s / (HALF - 1.4)) * 230)).forEach(([x, y]) => disc(g, x, y, 0.75, chalk));
      // the watcher
      const open = seen ? ease(clamp((s - 0.1) / 0.5)) * clamp((HALF - s) / 0.4) : 0; g.globalAlpha = 1; g.translate(98, 14.5);
      if (open > 0.05) { g.setLineDash([1.5, 2]); stroke(g, [[-4, 3], [-17, 14]], 0.7 * open, chalk); g.setLineDash([]); }
      g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -11 * open + 2, 9, 0); g.quadraticCurveTo(0, 9 * open + 2, -9, 0); g.fillStyle = chalk; g.fill(); g.lineWidth = 1.1; g.strokeStyle = chalk; g.stroke(); if (open > 0.4) { disc(g, -1.5, 0.6, 3 * open, mid); disc(g, -1.8, 0.8, 1.4, board); } else for (const x of [-5, 0, 5]) stroke(g, [[x, 1.6], [x * 1.3, 4.4]], 0.9, chalk);
      g.restore();
      if (seen) cat(g, t, 0.4, true, c); else for (const pose of [-1, 1]) { g.globalAlpha = 0.52; cat(g, t, pose, false, c); g.globalAlpha = 1; }
      // the class, from behind
      [54, 81, 108, 135].forEach((x, i) => { const tone = i % 2 ? mid : deep, nod = 0.8 * Math.sin(t * 1.5 + i * 2), tilt = seen ? 0 : 1.6 * Math.sin(t * 1.1 + i); g.lineWidth = 1.4;
        if (seen && i === 2) stroke(g, [[x + 8, 95], [x + 12, 84], [x + 11 + Math.sin(t * 6), 74]], 3.4, tone);
        oval(g, x, 101, 12.5, 10, tone, bg); disc(g, x + tilt, 84 + nod, 6.8, bg); disc(g, x + tilt, 84 + nod, 5.8, tone); if (i === 1) disc(g, x + tilt, 77.6 + nod, 2.6, tone); if (i === 3) { disc(g, x + tilt - 6, 86 + nod, 2.4, tone); disc(g, x + tilt + 6, 86 + nod, 2.4, tone); } });
    },
  };
};

const SCENES: Record<string, () => Scene> = { art, music, books, movies, quotes, games, food, babel, giants, night, sargam, feather, camera, website, recipes, advaita, aiqc, dharma, weird, ...tiles };
const PALETTES: Record<string, string[][]> = {
  research: [['#D5F0EF', '#7FC4C4', '#007679', '#00302F'], ['#00302F', '#00595B', '#3AA9AB', '#D5F0EF']],
  musings: [['#DCEEFD', '#75B8F0', '#2F74AE', '#173350'], ['#173350', '#2B5A82', '#75B8F0', '#DCEEFD']],
  creo: [['#FBE3DC', '#E3A08F', '#A6523F', '#6B3125'], ['#451E16', '#87402F', '#D98A77', '#FBE3DC']],
  me: [['#FBEAAE', '#F3CB4B', '#A67C08', '#5C4A10'], ['#3A2F0A', '#5C4A10', '#C99A12', '#F3CB4B']],
};
const [LIGHT, DARK] = PALETTES[document.body.dataset.section!] ?? PALETTES.me;

/** One loop drives every card in view. When a page falls behind, cards take turns, up to three frames each. */
const active = new Set<(now: number) => void>();
let turns = 1, count = 0, gap = 16, last = 0, running = 0;
const tick = (now: number) => {
  gap += (Math.min(100, now - last) - gap) * 0.06; last = now;
  if (gap > 22 && turns < 3 && active.size > turns) { turns++; gap = 16; }
  let i = 0; count++; for (const step of active) if ((i++ + count) % turns === 0) step(now);
  running = active.size ? requestAnimationFrame(tick) : 0;
};
document.querySelectorAll<HTMLCanvasElement>('canvas.fave').forEach((canvas, n) => {
  const scene = SCENES[canvas.dataset.fave!](), g = canvas.getContext('2d')!, card = canvas.closest('.card')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 3.4 + n * 0.37, pace = 1, visible = false, before = 0;
  const paint = () => {
    const c = document.documentElement.dataset.theme === 'dark' ? DARK : LIGHT, k = canvas.width / 160;
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = c[0]; g.fillRect(0, 0, 160, 101);
    scene.draw(g, t, c);
  };
  const step = (now: number) => { const dt = Math.max(0, Math.min(0.1, (now - before) / 1000)) * pace; before = now; t += dt; scene.tick?.(dt); paint(); };
  const run = () => { if (visible && !still.matches) { before = performance.now(); active.add(step); if (!running) { last = before; gap = 16; running = requestAnimationFrame(tick); } } else { active.delete(step); paint(); } };
  if (still.matches) for (let i = 0; i < 60; i++) scene.tick?.(0.03);
  for (const [on, speed] of [['pointerenter', 1.8], ['focus', 1.8], ['pointerleave', 1], ['blur', 1]] as const) card.addEventListener(on, () => (pace = speed));
  new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(canvas.clientWidth * d); canvas.height = Math.round(canvas.clientHeight * d); paint(); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
  new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  still.addEventListener('change', run);
  document.fonts.ready.then(paint);
});
export {};
