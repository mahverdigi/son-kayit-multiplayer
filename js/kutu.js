// Taşıtların ölçüleri ve mermi kutuları: gövde, direkler ve tavan durdurur; cam boşluklarından mermi geçer.
// ---- ölçüler
export const TUR = {
  sedan:    { ad: 'Sedan', L: 4.36, W: 1.70, r: .31, wb: 2.52, zo: .06, bel: .93, on: .80, ark: .90, zA: .86, zB: .10, zC: -1.18, tav: 1.41, tA: .28, tC: -.72, renk: [[.33, .335, .33], [.24, .022, .018], [.030, .065, .125]], goz: [.36, 1.17, .02], koltuk: [[-.36, .06], [-.4, -.8], [.4, -.8]], hiz: 32.5, guc: 8.4, can: 420 },
  kamyonet: { ad: 'Kamyonet', L: 5.02, W: 1.82, r: .37, wb: 3.02, zo: .10, bel: 1.12, on: 1.00, ark: 1.10, zA: 1.06, zB: -.28, zC: -.40, tav: 1.76, tA: .54, tC: -.36, renk: [[.36, .36, .345], [.035, .085, .135], [.30, .25, .155]], goz: [.38, 1.42, .16], koltuk: [[-.38, .2], [-.45, -1.2, .2], [.45, -1.75, .2]], kasa: 1, hiz: 28.5, guc: 7.4, can: 520 },
  jip:      { ad: 'Arazi aracı', L: 3.98, W: 1.74, r: .39, wb: 2.42, zo: .02, bel: 1.02, on: 1.00, ark: 1.02, zA: .70, zB: -.30, zC: -1.95, tav: 1.80, tA: .52, tC: -.62, renk: [[.072, .084, .045], [.245, .195, .115]], goz: [.36, 1.36, -.08], koltuk: [[-.36, 0], [-.4, -1.05], [.4, -1.05]], acik: 1, hiz: 26, guc: 9.2, can: 480 },
  // askeri araçlar: kut = mermiyi durduran kutular [x0,y0,z0,x1,y1,z1]; dir = direksiyonun yeri
  taktik:   { ask: 1, ad: 'Taktik arazi aracı', L: 4.80, W: 2.12, r: .47, tw: .31, tx: .875, wb: 3.11, zo: .095, bel: 1.25, renk: [0], dir: [.46, 1.25, .34], goz: [.46, 1.56, -.02], koltuk: [[-.46, -.02], [-.46, -.90], [.46, -.90]], hiz: 30.5, guc: 8.8, can: 640,
    kut: [[-1.05, .50, -2.27, 1.05, 1.26, .82], [-1.05, .55, .82, 1.05, 1.18, 2.40], [-.92, 1.80, -1.06, .92, 1.90, .60], [-.98, 1.25, -1.10, .98, 1.55, -1.02], [.92, 1.25, -.18, 1.03, 1.83, -.04], [-1.03, 1.25, -.18, -.92, 1.83, -.04], [.90, 1.25, -1.10, 1.03, 1.83, -.92], [-1.03, 1.25, -1.10, -.90, 1.83, -.92], [.90, 1.25, .56, 1.03, 1.83, .80], [-1.03, 1.25, .56, -.90, 1.83, .80]] },
  kargo:    { ask: 1, ad: 'Askeri kamyon', L: 5.76, W: 2.18, r: .52, tw: .33, tx: .895, wb: 3.40, zo: .05, bel: 1.58, renk: [0], dir: [.48, 1.62, 2.16], goz: [.48, 1.98, 1.66], koltuk: [[-.48, 1.62], [-.80, -.70, .30], [.80, -1.30, .30]], hiz: 24.3, guc: 6.4, can: 760,
    kut: [[-1.08, .70, 1.04, 1.08, 1.58, 2.88], [-.98, 2.33, 1.03, .98, 2.44, 2.56], [-1.0, 1.58, 1.00, 1.0, 2.0, 1.06], [.97, 1.58, 1.04, 1.08, 2.36, 1.46], [-1.08, 1.58, 1.04, -.97, 2.36, 1.46], [-1.08, 1.05, -2.84, 1.08, 1.21, .56], [1.02, 1.21, -2.84, 1.10, 1.68, .56], [-1.10, 1.21, -2.84, -1.02, 1.68, .56], [-1.08, 1.21, -2.88, 1.08, 1.68, -2.80], [-1.08, 1.21, .52, 1.08, 1.68, .60], [-.50, .70, -2.80, .50, 1.05, 1.0]] },
  zirhli:   { ask: 1, ad: 'Zırhlı araç', L: 5.34, W: 2.28, r: .54, tw: .34, tx: .93, wb: 3.30, zo: .05, bel: 1.57, renk: [0], jr: [.225, .178, .105], dir: [.48, 1.57, .54], goz: [.48, 1.86, .12], koltuk: [[-.48, .10], [-.56, -.95], [.56, -.95]], hiz: 23, guc: 6.3, can: 1050,
    kut: [[-1.13, .66, -2.68, 1.13, 1.58, 1.10], [-1.13, .70, 1.10, 1.13, 1.52, 2.70], [-.95, 2.28, -2.60, .95, 2.38, .86], [-1.05, 1.57, -2.68, 1.05, 2.32, -2.56], [.94, 1.57, -1.10, 1.12, 2.32, .02], [-1.12, 1.57, -1.10, -.94, 2.32, .02], [.94, 1.57, -2.60, 1.12, 2.32, -1.75], [-1.12, 1.57, -2.60, -.94, 2.32, -1.75], [.94, 1.57, .86, 1.12, 2.32, 1.10], [-1.12, 1.57, .86, -.94, 2.32, 1.10]] },
  // tank: modeli js/tank.js, oyundaki hâli js/tank-oyun.js; sürücü ve nişancı kapalı zırhın içinde
  tank:     { ask: 1, ad: 'Tank', L: 7.5, W: 3.72, r: .35, wb: 4.77, zo: 0, bel: 1.6, renk: [0], goz: [-.45, 1.50, -.35], koltuk: [[.52, -.30, 0]], hiz: 21.8, guc: 3.6, can: 2600,
    kut: [[-1.86, .74, -3.64, 1.86, 1.62, 3.05], [-1.12, .50, -3.50, 1.12, 1.30, 3.62], [1.14, 0, -3.40, 1.80, .80, 3.35], [-1.80, 0, -3.40, -1.14, .80, 3.35], [-1.48, 1.60, -1.60, 1.48, 2.34, 1.75], [-.85, 2.30, -.80, .85, 2.62, .60]] },
};
// askeri araçlar insana ve kapılara göre küçültülür: asl modelin çizildiği ölçü, ötekiler (tekerlek, koltuk, mermi kutusu) oyundaki ölçü
for (const [t, k] of [['taktik', .87], ['kargo', .85], ['zirhli', .85]]) { const P = TUR[t], f = v => Array.isArray(v) ? v.map(f) : v * k; P.asl = { ...P }; P.olc = k; for (const a of ['L', 'W', 'r', 'tw', 'tx', 'wb', 'zo', 'bel', 'dir', 'goz', 'koltuk', 'kut']) P[a] = f(P[a]); }
// araçlar uzun dayanır: can bitince yanar ve patlar
for (const t in TUR) if (t !== 'tank') TUR[t].can = Math.round(TUR[t].can * 2.4);
const mix = (a, b, k) => a + (b - a) * k, ON = new Map();
function kutular(P) {
  if (P.kut) return P.kut;
  const W = P.W / 2 - .02, zF = P.L / 2, zR = -zF, L = [], h = P.tav, hx = y => W - .035 - (y - P.bel) * .30, f = P.r * 2 + .10;
  L.push([-W, .26, P.kasa ? P.zC : zR, W, P.bel, P.zA], [-W, .26, P.zA, W, (P.bel + P.on) / 2, zF - .06]);
  if (P.kasa) L.push([-W, .26, zR, W, f + .04, P.zC], [-W, f, zR, -W + .09, P.bel, P.zC], [W - .09, f, zR, W, P.bel, P.zC], [-W, f, zR, W, P.ark, zR + .07]);
  L.push([-hx(h), h - .06, P.acik ? zR + .2 : P.tC, hx(h), h + .04, P.tA]);
  const dir = (z0, z1, w) => { for (let i = 0; i < 4; i++) { const y0 = mix(P.bel, h, i / 4), y1 = mix(P.bel, h, (i + 1) / 4), z = mix(z0, z1, (i + .5) / 4), x = hx((y0 + y1) / 2), e = Math.abs(z1 - z0) / 8 + w / 2; L.push([x - .04, y0, z - e, x + .03, y1, z + e], [-x - .03, y0, z - e, -x + .04, y1, z + e]); } };
  dir(P.zA, P.tA, .05); if (!P.acik) { dir(P.zB, mix(P.tA, P.tC, .5) - (P.kasa ? .30 : 0), .08); dir(P.zC + .03, P.tC, .12); } else dir(P.tC, P.tC, .06);
  return L;
}
// ışın taşıtın kendi eksenlerinde verilir; en yakın kutunun uzaklığı, yoksa -1
export function kutuIsin(P, ox, oy, oz, dx, dy, dz, mx) {
  let L = ON.get(P); if (!L) ON.set(P, L = kutular(P)); const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let t = mx, v = false;
  for (const b of L) { const a = (b[0] - ox) * ix, c = (b[3] - ox) * ix, d = (b[1] - oy) * iy, e = (b[4] - oy) * iy, f = (b[2] - oz) * iz, g = (b[5] - oz) * iz, n = Math.max(Math.min(a, c), Math.min(d, e), Math.min(f, g)); if (n > 1e-3 && n < t && n < Math.min(Math.max(a, c), Math.max(d, e), Math.max(f, g))) { t = n; v = true; } }
  return v ? t : -1;
}