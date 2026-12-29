/** Shared by the animated picture cards, which are drawn on a 160 × 100 grid. */
export type G = CanvasRenderingContext2D;
/** c: background, light, mid, deep. */
export type Scene = { tick?(dt: number): void; draw(g: G, t: number, c: string[]): void };
export const TAU = Math.PI * 2;
export const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const poly = (g: G, pts: number[][], fill: string, line?: string) => {
  g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath();
  g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = line; g.stroke(); }
};
export const disc = (g: G, x: number, y: number, r: number, fill: string) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
export const oval = (g: G, x: number, y: number, a: number, b: number, fill: string, line?: string) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.stroke(); } };
export const stroke = (g: G, pts: number[][], w: number, tone: string) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineWidth = w; g.strokeStyle = tone; g.stroke(); };
