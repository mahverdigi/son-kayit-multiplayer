// Harita 3: Karageçit. Dağların arasında üç yol: vadi, batı sırtı, doğu kanyonu.
// Yürünen yerler [x, z, yükseklik, yarı genişlik] noktalarından geçen yollarla tarif edilir; aralarında kaya yükselir.
const WAYS = [
  [[0, 38, 0, 7.5], [-3, 26, .4, 6.5], [2, 14, .9, 6], [0, 1, 1.2, 9], [-4, -11, 1.9, 6], [0, -22, 3.2, 6.5], [3, -31, 4, 12]],
  [[0, 38, 0, 6], [-18, 34, 1.6, 4.2], [-29, 24, 4.2, 3.8], [-35, 10, 7, 6.5], [-34, -5, 7.5, 5], [-28, -18, 6.2, 4], [-15, -27, 4.6, 4], [3, -31, 4, 8]],
  [[0, 38, 0, 6], [16, 34, .4, 5], [29, 28, 0, 3.4], [34, 15, -.6, 3.1], [33, 4, -1, 3.8], [33, -10, -1, 3.7], [36, -17, .4, 3], [28, -25, 2.8, 3.6], [14, -30, 4, 4.5], [3, -31, 4, 8]],
  [[-35, 10, 7, 4], [-22, 8, 4.6, 2.9], [-10, 3, 1.8, 3.4], [0, 1, 1.2, 6]],
  [[0, 1, 1.2, 5], [14, 0, 1.6, 3.2], [24, 6, .4, 3], [33, 6, -.9, 3.2]],
  [[2, 14, .9, 4], [14, 17, 3.6, 4.6]], [[14, 17, 3.6, 2.6], [24, 6, .4, 2.6]],
  [[-28, -18, 6.2, 3], [-13, -15, 3.6, 2.8], [-4, -11, 1.9, 4]],
];
// yapıların oturduğu düz alanlar: x0, z0, x1, z1, yükseklik
const PADS = [[-6.4, -44.6, 14.4, -29.6, 4], [-9.6, .6, -1.6, 8, 1.2], [3.2, -7.4, 10.4, -.2, 1.2], [-39, 6.6, -31.6, 13.6, 7], [29.6, -10.4, 36.4, 3.2, -1], [-36.2, -7.2, -31.8, -2.8, 7.5], [3.2, 22.4, 7.6, 30.4, .5], [-11, -29, -3.8, -25, 4], [10.6, -30, 14.2, -22.8, 3.9]];
const fr = v => v - Math.floor(v), hs = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453), sm = t => t * t * (3 - 2 * t), ss = (a, b, x) => sm(Math.max(0, Math.min(1, (x - a) / (b - a))));
export const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v; };
const rg = (x, y) => { let s = 0, a = .5, f = 1, w = 1; for (let i = 0; i < 5; i++) { const n = 1 - Math.abs(ns(x * f + i * 17, y * f + i * 9) * 2 - 1); s += n * n * a * w; w = Math.min(1, n * 1.6); a *= .5; f *= 2.07; } return s; };
const SG = WAYS.flatMap(w => w.slice(1).map((b, i) => [w[i], b]));
// en yakın yola uzaklık ve o noktadaki zemin yüksekliği
export function way(x, z) { let kS = 0, hS = 0, e = 1e9; for (const [a, b] of SG) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), w = a[3] + (b[3] - a[3]) * t, q = d / w, k = 1 / (.12 + q * q * q) ** 2; kS += k; hS += k * (a[2] + (b[2] - a[2]) * t); e = Math.min(e, d - w); } return { h: hS / kS, e }; }
export function raw(x, z) {
  const w = way(x, z), wob = (ns(x * .23 + 5, z * .23) - .5) * 1.7 + (ns(x * .7, z * .7 + 8) - .5) * .7, e = Math.max(0, w.e + wob), R = Math.max(0, Math.max(Math.abs(x) - 44, Math.abs(z) - 42)); let P = 0, ph = 0; for (const p of PADS) { const d = Math.hypot(Math.max(p[0] - x, 0, x - p[2]), Math.max(p[1] - z, 0, z - p[3])), k = 1 - ss(0, 2.6, d); if (k > P) { P = k; ph = p[4]; } }
  const c = rg(x * .055 + 3, z * .055), f = rg(x * .19, z * .19 + 7), rise = (e * e / (e + .7)) * 1.75, cap = 7 + 13 * c, up = cap * (1 - Math.exp(-rise / cap)) + (f - .35) * 3.4 * Math.min(1, e / 3.2) + (ns(x * .9, z * .9) - .5) * .9 * Math.min(1, e);
  const fl = w.h + (ns(x * .16 + 40, z * .16) - .5) * .7 + (ns(x * .55, z * .55 + 21) - .5) * .22; const kn = Math.hypot((x + 20) / 13, (z - 2) / 10), op = .1 + .9 * ss(.62, 1.15, kn); let y = fl + up * op; if (R > 0) { const m = Math.min(1, R / 26); y += Math.min(70, R * .55) * (.25 + 1.25 * rg(x * .012 + 9, z * .012 + 2)) * m; } return y + (ph - y) * P;
}
let TC = null;
export function terrain() {
  if (TC) return TC; const x0 = -60, z0 = -57, c = .75, w = 161, h = 153, d = new Float32Array(w * h); let mx = -99; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) mx = Math.max(mx, d[j * w + i] = raw(x0 + i * c, z0 + j * c));
  const gy = (x, z) => { let u = (x - x0) / c, v = (z - z0) / c; u = u < 0 ? 0 : u > w - 1.001 ? w - 1.001 : u; v = v < 0 ? 0 : v > h - 1.001 ? h - 1.001 : v; const i = u | 0, j = v | 0, k = j * w + i, a = u - i, b = v - j; return (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + w] * (1 - a) + d[k + w + 1] * a) * b; };
  return TC = { x0, z0, c, w, h, d, mx, gy, x1: x0 + (w - 1) * c, z1: z0 + (h - 1) * c, n: (x, z) => { const a = gy(x - .4, z) - gy(x + .4, z), b = gy(x, z - .4) - gy(x, z + .4), l = Math.hypot(a, .8, b); return [a / l, .8 / l, b / l]; } };
}
export function gecit() {
  const ter = terrain(), gy = ter.gy, boxes = [], props = [], lamps = [], conts = [], signs = [], extra = [], rocks = [], bags = []; let Y = 0, sd = 4711; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rn = (a, b) => a + R() * (b - a);
  const box = (x0, y0, z0, x1, y1, z1, m, o = {}) => { const b = { a: [x0, y0 + Y, z0], b: [x1, y1 + Y, z1], m, ...o }; boxes.push(b); return b; };
  const wall = (ax, c, s, e, y0, y1, m, op = [], t = .25) => { const put = (p, q, l, h) => { if (q - p < .01 || h - l < .01) return; ax === 'x' ? box(p, l, c - t / 2, q, h, c + t / 2, m) : box(c - t / 2, l, p, c + t / 2, h, q, m); }; let p = s; for (const [a, b, l, h] of [...op].sort((i, j) => i[0] - j[0])) { put(p, a, y0, y1); put(a, b, y0, Math.min(Math.max(l, y0), y1)); put(a, b, Math.max(Math.min(h, y1), y0), y1); p = b; } put(p, e, y0, y1); };
  const wall2 = (ax, c, s, e, h, lo, hi, op) => { wall(ax, c, s, e, 0, 1.3, lo, op); wall(ax, c, s, e, 1.3, h, hi, op); };
  const bars = (ax, c, a, b, l, h, n) => { const r = .02; for (let i = 1; i < n; i++) { const p = a + (b - a) * i / n; ax === 'x' ? box(p - r, l, c - r, p + r, h, c + r, 'rust', { noc: 1 }) : box(c - r, l, p - r, c + r, h, p + r, 'rust', { noc: 1 }); } };
  const P = (n, x, z, r = 0, y = 0) => props.push({ n, x, z, r, y: gy(x, z) + y });

  // --- komuta binası (kuzey)
  Y = 4; box(-4.12, -.3, -43.12, 12.12, .015, -31.88, 'floor2');
  wall2('x', -32, -4.12, 12.12, 3.1, 'conc', 'paint', [[3, 4.6, 0, 2.3], [-2.6, -.4, 1, 2.3], [7.5, 10.5, 1, 2.3]]); wall2('x', -43, -4.12, 12.12, 3.1, 'conc', 'paint', [[6.5, 9, 1.2, 2.3]]);
  wall2('z', -4, -42.87, -32.13, 3.1, 'conc', 'paint', [[-36.4, -35.1, 0, 2.2]]); wall2('z', 12, -42.87, -32.13, 3.1, 'conc', 'paint', [[-36, -34, 1, 2.3]]);
  wall2('x', -37.5, -3.87, 11.87, 3.1, 'paint', 'paint', [[5, 6.3, 0, 2.2], [-2.6, -1.3, 0, 2.2]]); wall2('z', 1, -42.87, -37.63, 3.1, 'paint', 'paint', []);
  box(-4.5, 3.1, -43.5, 12.5, 3.36, -31.5, 'conc'); box(2.4, 2.55, -31.88, 5.2, 2.66, -30.6, 'iron'); bars('x', -32, -2.6, -.4, 1, 2.3, 4); bars('x', -32, 7.5, 10.5, 1, 2.3, 6); bars('x', -43, 6.5, 9, 1.2, 2.3, 5);
  P('desk', 10.4, -34.2, 90, .02); P('chair', 9.4, -34.4, 80, .02); P('desk', -2.2, -41.8, 0, .02); P('chair', -2.1, -40.7, 170, .02); P('desk', 10.6, -41.9, 0, .02); P('chair', 10.4, -40.8, 190, .02); P('rack', -3.5, -33.2, 90, .02); P('rack', 11.4, -38.6, 90, .02); P('crate', .2, -42.2, 8, .02); P('crate', .3, -42.3, 90, .37);
  box(7.6, 0, -37, 9.6, 1.05, -36.4, 'wood'); box(1.4, 0, -42.8, 2.2, 1.9, -41.6, 'green');

  // --- konteynerler ve sandıklar (karargâh önü, kontrol noktası)
  const C = (x, c, ax, m, y = 0, op = 0) => { const l = 3.03, w = 1.22, h = 2.6, X = ax === 'x', b = (u0, y0, v0, u1, y1, v1, mm = m) => X ? box(x + u0, y + y0, c + v0, x + u1, y + y1, c + v1, mm) : box(x + v0, y + y0, c + u0, x + v1, y + y1, c + u1, mm); if (!op) b(-l, -.3, -w, l, h, w); else { b(-l, -.3, -w, l, .03, w, 'wood'); b(-l, .03, -w, l, h, -w + .07); b(-l, .03, w - .07, l, h, w); b(-l, h - .07, -w + .07, l, h, w - .07); if (op === 1) b(-l, .03, -w + .07, -l + .07, h - .07, w - .07); } conts.push({ x, z: c, ax, y: y + Y, m, op, n: conts.length }); };
  Y = gy(-7.4, -27); C(-7.4, -27, 'x', 'cgreen'); Y = gy(12.4, -26.4); C(12.4, -26.4, 'z', 'cgrey', 0, 2); Y = gy(5.4, 26.6); C(5.4, 26.6, 'z', 'cgreen');
  const crate = (x, z, w, d, h) => { Y = gy(x, z); box(x - w / 2, -.5, z - d / 2, x + w / 2, h, z + d / 2, 'cgreen'); };
  crate(-1.6, -26, 1.6, 1.2, 1.15); crate(6.4, -24.6, 1.4, 1.4, 1.3); crate(15.4, -31.6, 1.2, 2, 1.2); crate(-3.8, 16.6, 1.4, 1.2, 1.1); crate(-31, -20.4, 1.2, 1.2, 1.1);

  // --- köy yıkıntısı (orta): taş duvarlar, tepeleri kırık
  const ruin = (x0, z0, x1, z1, gaps) => { Y = 1.2; const side = (ax, c, s, e, g) => { let p = s; while (p < e - .05) { const q = Math.min(e, p + rn(.7, 1.3)); let on = true; for (const [a, b] of g) if (p < b - .05 && q > a + .05) on = false; if (on) { const h = .9 + 2 * ns(p * .45 + c * 3.1, c * 1.7) + rn(-.15, .15); ax === 'x' ? box(p, -.4, c - .21, q, h, c + .21, 'stone') : box(c - .21, -.4, p, c + .21, h, q, 'stone'); } p = q; } }; side('x', z0, x0, x1, gaps[0]); side('x', z1, x0, x1, gaps[1]); side('z', x0, z0 + .21, z1 - .21, gaps[2]); side('z', x1, z0 + .21, z1 - .21, gaps[3]); };
  ruin(-8.8, 1.6, -2.6, 7.2, [[[-4.6, -3.2]], [], [[3.4, 4.8]], [[4.6, 6]]]); ruin(4, -6.6, 9.6, -1.2, [[[6, 7.4]], [[4.8, 6.2]], [], [[-4.6, -3.4]]]);
  Y = 1.2; box(-8.6, 0, 4.9, -7, .8, 6.9, 'wood'); box(7.8, 0, -6.3, 9.3, 1, -5.2, 'wood'); wall('x', 9.4, -1, 3.2, -.4, .95, 'stone', [], .5); wall('z', 10.6, 2.6, 6.4, -.4, .9, 'stone', [], .5); wall('x', -10.4, -8, -4.6, -.2, 1.5, 'stone', [], .5);

  // --- batı sırtındaki gözetleme sığınağı
  Y = 7; wall('z', -33, 8, 12.5, -.3, 2.4, 'conc', [[8.7, 11.8, 1.15, 1.62]], .4); wall('z', -38, 8, 12.5, -.3, 2.4, 'conc', [], .4); wall('x', 8, -38.2, -32.8, -.3, 2.4, 'conc', [[-35.4, -34.2, 1.15, 1.6]], .4); wall('x', 12.5, -38.2, -32.8, -.3, 2.4, 'conc', [[-37.2, -35.9, 0, 2.05]], .4); box(-38.7, 2.4, 7.3, -32.2, 2.85, 13.2, 'conc'); box(-37.8, -.3, 8.2, -33.2, .015, 12.3, 'floor2'); P('milcrate', -34.6, 8.9, 0, .02); P('crate', -37.4, 9, 90, .02);
  // telsiz direği
  Y = 7.5; for (const a of [-1, 1]) for (const b of [-1, 1]) box(-34 + a * .8 - .06, -.3, -5 + b * .8 - .06, -34 + a * .8 + .06, 11, -5 + b * .8 + .06, 'rust'); for (let y = 1.7; y < 11; y += 1.55) for (const a of [-1, 1]) { box(-34.8, y, -5 + a * .8 - .03, -33.2, y + .06, -5 + a * .8 + .03, 'rust', { noc: 1 }); box(-34 + a * .8 - .03, y, -5.8, -34 + a * .8 + .03, y + .06, -4.2, 'rust', { noc: 1 }); } box(-34.03, 11, -5.03, -33.97, 15, -4.97, 'rust', { noc: 1 }); box(-35.2, 0, -7, -33.9, 1.5, -6.3, 'green');

  // --- doğu kanyonunda çığ tüneli
  Y = -1; box(30, -.4, -9, 30.5, 2.9, 2, 'conc'); for (let z = -8.8; z < 2.2; z += 2.65) box(35.3, -.4, z, 35.75, 2.9, z + .45, 'conc'); box(29.4, 2.9, -9.7, 36.3, 3.3, 2.7, 'conc'); for (let z = -8.6; z < 2; z += 2.65) box(30.5, 2.6, z, 35.3, 2.9, z + .25, 'conc'); P('barrel1', 31.1, -7.4, 20); P('barrel3', 31.2, -6.7, 70); P('milcrate', 31.6, -2.4, 90);

  // --- beton engeller, kum torbaları
  const jersey = (x, z, ax) => { Y = gy(x, z); const X = ax === 'x'; X ? (box(x - 1.1, -.3, z - .28, x + 1.1, .34, z + .28, 'conc'), box(x - 1.1, .34, z - .13, x + 1.1, .92, z + .13, 'conc')) : (box(x - .28, -.3, z - 1.1, x + .28, .34, z + 1.1, 'conc'), box(x - .13, .34, z - 1.1, x + .13, .92, z + 1.1, 'conc')); };
  jersey(-5.6, 22.6, 'x'); jersey(-1.6, 24.4, 'x'); jersey(1.9, 21, 'x'); jersey(18, 33.2, 'z'); jersey(-1.8, -19.6, 'x'); jersey(3.2, -18, 'x'); jersey(-17, 32.8, 'z');
  const bag = (x, z, ax, n, rows = 5) => { const y = gy(x, z) - .1, l = n * .5 / 2, X = ax === 'x', h = rows * .19; bags.push({ x, z, y, ax, n, rows }); extra.push({ a: [x - (X ? l : .2), y - .2, z - (X ? .2 : l)], b: [x + (X ? l : .2), y + h, z + (X ? .2 : l)], n: 'torba', al: [.25, .21, .15], prop: 1 }); };
  bag(-3.4, 19.4, 'x', 5); bag(-5, 20.3, 'z', 3); bag(4.8, 18.2, 'x', 4); bag(1.4, -9.4, 'x', 5); bag(-7.2, -8.4, 'x', 4); bag(11.9, 18.4, 'z', 5); bag(13.6, 14.4, 'x', 5); bag(-30.9, 15.6, 'z', 4); bag(-30.6, 4.2, 'z', 5); bag(-30.4, -8, 'z', 5); bag(-26.8, -14.8, 'x', 4); bag(-.4, -28.6, 'x', 5); bag(7.8, -28.8, 'x', 5); bag(-10.4, -31, 'z', 4); bag(31.6, 12, 'x', 4, 4); bag(34.6, -13.6, 'x', 3, 5); bag(23, 4, 'z', 4); bag(-20.4, 6.6, 'z', 4); bag(-14, -17, 'z', 3);
  P('barrel3', 4.2, 22.8, 0); P('barrel1', 3.6, 23.2, 40); P('milcrate', 16.4, 17.6, 90); P('crate', -5.9, 18.6, 20); P('barrel3', -11.4, -27.6, 0); P('barrel1', -11.8, -28.4, 70); P('barrel3', 9.9, -23.6, 0); P('cement', 10.6, .8, 0); P('cement', 10.7, .8, 90, .18); P('barrel1', -2.4, -9.6, 0); P('milcrate', 27, 27.6, 40);

  // --- lambalar
  const L = (x, y, z, ax, d, n, col, fl = 0) => { const h = ax === 'x' ? [.6, .04, .07] : [.07, .04, .6], b = { a: [x - h[0], y - h[1], z - h[2]], b: [x + h[0], y + h[1], z + h[2]], m: 'lamp', noc: 1, lamp: lamps.length }; boxes.push(b); lamps.push({ x, y, z, ax, d, n, col, fl, a: b.a, b: b.b }); };
  const S = [1, .62, .26], K = [.8, .95, 1], W = [1, .93, .8], pole = (x, z, dx) => { Y = gy(x, z); box(x - .09, -.4, z - .09, x + .09, 5.5, z + .09, 'wood'); box(Math.min(x, x + dx), 5.1, z - .035, Math.max(x, x + dx), 5.17, z + .035, 'iron', { noc: 1 }); L(x + dx, Y + 5.04, z, 'x', 0, 44, S); };
  pole(-6.8, 21.4, 1); pole(-1.2, -3.4, 1); pole(9.6, -29, -1); pole(-29.8, 8.6, -1); pole(27.4, 26.4, 1); pole(-5.4, -24.6, 1);
  L(3.8, 6.42, -31.7, 'x', 0, 14, K); L(8, 7.02, -34.6, 'x', 8, 9, W); L(-1, 7.02, -34.8, 'x', 7, 0, W); L(7, 7.02, -40.4, 'x', 8, 9, K); L(-1.6, 7.02, -40.2, 'x', 7, 6, W, 1); L(33, 1.52, -5.8, 'x', 0, 12, S); L(33, 1.52, .6, 'x', 0, 10, S, 1); L(-35.6, 9.3, 10.4, 'x', 4, 5, W);

  // --- görev yerleri
  const start = [0, 38.6, 0], exit = [16, 34.6, 2.8], ev = (x, z, y) => [x, gy(x, z) + y, z];
  const evid = [ev(10.4, -33.8, .81), ev(-2.6, -41.7, .81), ev(-34.6, 8.9, .33), ev(-7.8, 5.7, .81), ev(8.5, -5.8, 1.01), ev(31.6, -2.4, .33), ev(16.4, 17.6, .32), ev(12.4, -26.4, .06), ev(-31, -20.4, 1.11)];
  const ipu = [['Karargâh binasının içini ara, masaların üstünde olabilir.', 'Karargâha ön kapıdan gir. Sağdaki masaya bak.'],
    ['Telsiz odalarını biliyoruz, karargâhın içinde. Orayı kontrol et.', 'Karargâha gir, soldaki telsiz odasına geç. Arka duvardaki masaya bak.'],
    ['Batı sırtında bir gözetleme sığınağı var. İçini kontrol et.', 'Batı sırtındaki beton sığınağa gir. Vadiye bakan köşedeki yeşil sandığın üstüne bak.'],
    ['Köydeki yıkık evlerin içinde olabilir, kontrol et.', 'Köyün batısındaki yıkık eve gir. Köşedeki tahta sandığın üstüne bak.'],
    ['Köydeki yıkık evlerden birinde olabilir, içlerini kontrol et.', 'Köyün doğusundaki yıkık eve gir. Köşedeki tahta sandığın üstüne bak.'],
    ['Doğu kanyonunu kontrol et, çığ tünelinin içinde olabilir.', 'Doğu kanyonundaki çığ tüneline gir. Kapalı duvarın dibindeki yeşil sandığa bak.'],
    ['Vadiye tepeden bakan bir mevzi var. Oraya bak.', 'Vadinin doğusundaki tepeye çık. Kum torbalarının yanındaki yeşil sandığa bak.'],
    ['Karargâhın önündeki konteynerleri kontrol et.', 'Karargâhın önünde, doğu taraftaki iki ucu açık gri konteynerin içine bak.'],
    ['Batı sırtını kuzeye doğru izle, yol üstünde bir şey bırakmışlar.', 'Batı sırtının kuzey ucunda büyük yeşil bir sandık var. Üstüne bak.']];
  const spawn = [[-4, 17.6], [4, 13], [-6, 4.4], [6.8, -3.8], [1, -8], [-5.6, -13], [2, -19], [-2, -24.4], [9, -25.6], [-15, -26.4], [15, -29.4], [-36, 10.4], [-31.6, 6], [-33, -8.4], [-28.6, -17], [-14.6, -15], [-21, 8.4], [14.6, 16.4], [23.8, 7], [33, 8.6], [33, -4], [35.6, -15.6], [28.4, -24], [32.8, 17], [-28, 23], [-9.4, -31.4]];
  const back = [[-15, -27], [17, -29.6], [-28.4, -18], [28, -25], [2, -26]], wave = [.4, 3.2], team = [[-1.7, 40.2], [1.7, 40.3], [0, 41.4]], host = [9.6, -39.6], guards = [[2.6, -40.6], [7.4, -39.2]], hall = [[9, -35.8], [-1.4, -34], [3, -35.4]], menu = { cam: [1.4, 3, 17.6, .16, .05], foe: [-.6, 11.4] };
  const keep = [[5.4, 32], [5.4, 34], [3.8, -28], [3.6, -24.5], [3.4, -21], start, exit, wave, ...spawn, ...back, ...team, menu.foe, [menu.cam[0], menu.cam[2]]].map(p => [p[0], p[1]]).concat(evid.map(p => [p[0], p[2]]));
  // --- kayalar: siper olacak boyda olanlar yolda, büyükleri yamaç dibinde
  const near = (x, z, r) => boxes.some(b => x > b.a[0] - r && x < b.b[0] + r && z > b.a[2] - r && z < b.b[2] + r) || extra.some(b => x > b.a[0] - r && x < b.b[0] + r && z > b.a[2] - r && z < b.b[2] + r) || props.some(p => Math.hypot(p.x - x, p.z - z) < r + 1);
  const rock = (x, z, r, q = rn(.62, .95)) => { const ry = r * q, y = gy(x, z) + ry * .38, k = { x, y, z, r, ry, s: R() * 3 | 0, a: R() * 6.28, c: rn(.8, 1.15) }; rocks.push(k); extra.push({ a: [x - r * .76, y - ry * .8, z - r * .76], b: [x + r * .76, y + ry * .82, z + r * .76], n: 'kaya', al: [.25, .235, .21], prop: 1, e: k }); };
  const far = (x, z, r, g) => rocks.every(k => Math.hypot(k.x - x, k.z - z) > k.r + r + g) && keep.every(p => Math.hypot(p[0] - x, p[1] - z) > r + 1.3) && !near(x, z, r + .75);
  let t = 0; while (rocks.length < 46 && t++ < 5000) { const x = rn(-42, 42), z = rn(-40, 40), r = rn(.55, 1.35), w = way(x, z); if (w.e < -r - .9 && far(x, z, r, 1.9)) rock(x, z, r); }
  t = 0; while (rocks.length < 104 && t++ < 9000) { const x = rn(-46, 46), z = rn(-43, 43), r = rn(.8, 2.3), w = way(x, z); if (w.e > -.7 && w.e < 1.9 && far(x, z, r, -.5)) rock(x, z, r, rn(.6, 1.05)); }
  // --- çamlar
  const trees = []; t = 0; while (trees.length < 150 && t++ < 9000) { const x = rn(-58, 58), z = rn(-55, 55), w = way(x, z), n = ter.n(x, z), s = rn(.75, 1.35); if (n[1] < .62 || (Math.hypot((x + 20) / 13, (z - 2) / 10) < 1 && R() < .8) || w.e < -1.4 || trees.some(q => Math.hypot(q.x - x, q.z - z) < 1.7) || near(x, z, .9) || keep.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.6) || rocks.some(k => Math.hypot(k.x - x, k.z - z) < k.r + .3)) continue; const y = gy(x, z); trees.push({ x, y, z, s, a: R() * 6.28 }); if (w.e < 1.5) extra.push({ a: [x - .13, y - .3, z - .13], b: [x + .13, y + 5 * s, z + .13], n: 'wood', al: [.12, .09, .06], prop: 1 }); }

  Y = 0; signs.push({ t: 'KARARGÂH', x: 3.8, y: 6.78, z: -31.86, r: 0, w: 1.9, c: 1 }, { t: 'TELSİZ ODASI', x: -1.9, y: 6.38, z: -37.36, r: 0, w: 1, c: 3 }, { t: 'YETKİSİZ GİRİLMEZ', x: 5.7, y: 6.42, z: -37.36, r: 0, w: 1.1, c: 3 }, { t: 'KARAGEÇİT 1840 M', x: 5.4, y: gy(5.4, 26.6) + 1.5, z: 29.65, r: 0, w: 2, c: 2 }, { t: 'ÇIĞ TÜNELİ', x: 33, y: 2.1, z: 2.72, r: 0, w: 2.2, c: 1 });
  return { id: 'gecit', ter, boxes, props, lamps, conts, signs, extra, rocks, bags, trees, pg: { x0: -48, z0: -46, st: 2 }, nav: { x0: -48, z0: -45, w: 128, h: 120, c: .75 }, bd: { x0: -46.5, x1: 46.5, z0: -44, z1: 43.5 }, sun: [.66, .72, .3], gun: 63, gy0: 2, lmM: 6, see: 1.35,
    inB: p => p[1] > gy(p[0], p[2]) - .02, out: (x, z) => way(x, z).e > 4, zone: (x, z) => x > -4 && x < 12 && z < -32 ? 'room' : 'hall', open: () => true, soil: true, zm: 43.5, envP: [0, 4.4, 12], menu, wave, back, start, exit, exitT: 'güneydoğudaki toplanma noktasına git', enter: 'Geçidi aş, üç delili bul', name: 'Karageçit',
    team, door: [5, 6.3, 0, 2.2], dz: -37.5, dy: 4, host, guards, hall, evid, ipu, spawn, inside: p => p.x > -4 && p.x < 12 && p.z < -32.2, room: q => q.z < -37.5 && q.x > 1, mk0: [3.8, 5.4, -31.5], sq: [p => p[1] > -30, p => p[1] < -23],
    txt: { a: 'Ekiple karargâha ulaş', b: 'Kartal ekibi, rehine geçidin kuzeyindeki karargâhta. Vadi, sırt ya da kanyon: yolu sen seç.', c: 'İçeridesiniz. Rehine kilitli kapının arkasında.', d: 'Rehineyi toplanma noktasına götür', e: 'Toplanma noktası güneydoğuda, geçidin girişinde. Rehineyi oraya götürün.', f: 'Dikkat, dağdan yeni silahlılar iniyor!', g: 'Rehine sağ salim geçitten çıktı.' } };
}
