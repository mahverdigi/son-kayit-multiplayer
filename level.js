// Harita: terk edilmiş dokuma fabrikası. Her şey eksenlere paralel kutulardan oluşur;
// çizim, çarpışma, yol bulma ve ışık hesabı aynı listeyi kullanır.
import { liman } from './level2.js';
import { gecit } from './level3.js';
import { tasova } from './level4.js';
export const level = id => { const L = id === 'liman' ? liman() : id === 'gecit' ? gecit() : id === 'tasova' ? tasova() : fab(), v = L.sun || [.35, 1, .42], l = Math.hypot(...v); v.forEach((c, i) => { SUN[i] = c / l; }); L.pg ??= { x0: PG.x0, z0: PG.z0, st: 1 }; L.pg.nx ??= PG.nx; L.pg.nz ??= PG.nz; return L; };
export const MATS = {           // al: ışık hesabı için ortalama renk, s: kaplamanın metre cinsinden boyu
  paint:   { tex: 'peeling_painted_wall', al: [.42, .44, .38], s: 2.6 },
  brick:   { tex: 'whitewashed_brick', al: [.46, .43, .39], s: 2.4 },
  stone:   { tex: 'whitewashed_brick', al: [.27, .235, .19], s: 2.1, col: [.56, .47, .37] },
  conc:    { tex: 'concrete_wall_008', al: [.38, .37, .35], s: 3 },
  floor:   { tex: 'garage_floor', al: [.27, .26, .25], s: 4, wet: 1 },
  floor2:  { tex: 'damaged_concrete_floor', al: [.29, .28, .26], s: 3.4, wet: .7 },
  tilew:   { tex: 'long_white_tiles', al: [.55, .55, .51], s: 1.8 },
  tilef:   { tex: 'worn_tile_floor', al: [.33, .30, .27], s: 2.2, wet: .6 },
  iron:    { tex: 'worn_corrugated_iron', al: [.24, .22, .20], s: 2.6, metal: 1 },
  green:   { tex: 'green_metal_rust', al: [.13, .19, .15], s: 1.6, metal: 1 },
  rust:    { tex: 'rusty_metal_02', al: [.22, .14, .10], s: 1.4, metal: 1 },
  wood:    { tex: 'wood_planks_grey', al: [.30, .26, .21], s: 1.8 },
  asphalt: { tex: 'worn_asphalt', al: [.17, .17, .17], s: 4, wet: 1 },
  // boyalı konteyner sacı: aynı doku, kendi rengi + oluk
  cred:    { tex: 'green_metal_rust', al: [.27, .08, .06], s: 1.9, metal: 1, tint: [.34, .075, .05] },
  cblue:   { tex: 'green_metal_rust', al: [.07, .13, .22], s: 1.9, metal: 1, tint: [.06, .13, .25] },
  cgreen:  { tex: 'green_metal_rust', al: [.09, .17, .13], s: 1.9, metal: 1, tint: [.07, .17, .12] },
  cyel:    { tex: 'green_metal_rust', al: [.32, .20, .07], s: 1.9, metal: 1, tint: [.42, .23, .05] },
  cgrey:   { tex: 'green_metal_rust', al: [.28, .28, .27], s: 1.9, metal: 1, tint: [.33, .33, .31] },
  cam:     { tex: 'garage_floor', al: [.05, .052, .055], s: 3, yuz: 1 }, // doğramalı, tozlu pencere
  panjur:  { tex: 'garage_floor', al: [.20, .19, .16], s: 3, yuz: 1 }, // inik panjur
  moloz:   { tex: 'broken_wall', al: [.27, .245, .21], s: 2.3, col: [.80, .765, .71] }, // moloz taş duvar
  siva:    { tex: 'rough_plaster_broken', al: [.36, .30, .21], s: 3 },
  siva2:   { tex: 'damaged_plaster', al: [.40, .37, .335], s: 2.8 },
  avlu:    { tex: 'concrete_pavers_02', al: [.23, .22, .20], s: 2, wet: .5, yuz: 1 }, // kenarı toprağa karışan kaldırım
  cement2: { tex: 'concrete_wall_008', al: [.27, .235, .17], s: 1.7, col: [.80, .68, .48] }, // toprak dolu siper duvarı
  lamp:    { tex: null, al: [.8, .8, .8], s: 1 },
};
export const B = { x0: -24.5, x1: 24.5, y0: -.5, y1: 8, z0: -18.5, z1: 28.5 };
export const PG = { nx: 49, nz: 47, ys: [.4, 1.4, 2.6, 4.6], x0: -24, z0: -18 };

function fab() {
  const boxes = [], props = [], lamps = [];
  const box = (x0, y0, z0, x1, y1, z1, m, o = {}) => { const b = { a: [x0, y0, z0], b: [x1, y1, z1], m, ...o }; boxes.push(b); return b; };
  // duvar: ax 'x' ise z sabit; op: [başlangıç, bitiş, alt, üst]
  const wall = (ax, c, s, e, y0, y1, m, op = [], t = .25) => {
    const put = (p, q, l, h) => { if (q - p < .01 || h - l < .01) return; ax === 'x' ? box(p, l, c - t / 2, q, h, c + t / 2, m) : box(c - t / 2, l, p, c + t / 2, h, q, m); };
    let p = s;
    for (const [a, b, l, h] of [...op].sort((i, j) => i[0] - j[0])) { put(p, a, y0, y1); put(a, b, y0, Math.min(Math.max(l, y0), y1)); put(a, b, Math.max(Math.min(h, y1), y0), y1); p = b; }
    put(p, e, y0, y1);
  };
  const wall2 = (ax, c, s, e, h, lo, hi, op) => { wall(ax, c, s, e, 0, 2.1, lo, op); wall(ax, c, s, e, 2.1, h, hi, op); };

  // --- zeminler
  box(-24.2, -.3, -18.2, 6, 0, 8, 'floor'); box(-24.2, -.3, 8, 6, 0, 18.1, 'floor2');
  box(6, -.3, -18.2, 9, 0, 18.1, 'floor2'); box(9, -.3, -18.2, 24.2, 0, -7, 'wood');
  box(9, -.3, -7, 24.2, 0, 2, 'tilef'); box(9, -.3, 2, 24.2, 0, 18.1, 'floor2');
  box(-24.2, -.3, 18.1, 6.2, -.02, 28.2, 'asphalt');

  // --- dış duvarlar
  const nWin = []; for (let x = -22; x < 4; x += 5.2) nWin.push([x, x + 3.4, 3.2, 6.1]);
  wall2('x', -18, -24.12, 6, 7, 'paint', 'brick', nWin);
  wall2('x', -18, 6, 24.12, 3.1, 'paint', 'paint', [[11, 13.6, 1, 2.5], [18.5, 21.5, 1, 2.5]]);
  wall2('z', -24, -17.87, 17.87, 7, 'paint', 'brick', [[-13, -9.5, 3.2, 6.1], [-4, -.5, 3.2, 6.1], [11, 14, 2.4, 4]]);
  wall2('z', 24, -17.87, 17.87, 3.1, 'paint', 'paint', [[-14, -11, 1, 2.5], [-4, -2.6, 1.9, 2.6], [7, 8.6, 1.8, 2.6], [13, 14.6, 1.8, 2.6]]);
  wall2('x', 18, -24.12, 6, 5, 'conc', 'brick', [[-14, -10, 0, 3.6], [-22, -19, 2.4, 4], [-4, -1, 2.4, 4]]);
  wall2('x', 18, 6, 24.12, 3.1, 'conc', 'conc', []);
  // --- iç duvarlar
  wall2('x', 8, -23.87, 5.87, 7, 'paint', 'brick', [[-12.5, -9.2, 0, 3.2], [2, 3.4, 0, 2.25], [-21, -17, 3.4, 4.6]]);
  wall2('z', 6, -17.87, 17.87, 7, 'paint', 'brick', [[-14.2, -12.8, 0, 2.25], [1.6, 3, 0, 2.25], [13, 14.4, 0, 2.25], [-7, -4, 1.1, 2.2]]);
  wall2('z', 9, -17.87, 17.87, 3.1, 'paint', 'paint', [[-12, -10.7, 0, 2.2], [-3, -1.8, 0, 2.2], [9, 10.6, 0, 2.2]]);
  wall2('x', -7, 9.12, 23.87, 3.1, 'tilew', 'paint', [[20, 21.3, 0, 2.2]]);
  wall2('x', 2, 9.12, 23.87, 3.1, 'tilew', 'paint', [[11.2, 12.5, 0, 2.2]]);
  wall2('z', 16.5, -17.87, -7.12, 3.1, 'paint', 'paint', [[-9.6, -8.3, 0, 2.2], [-15.5, -12.5, 1, 2.1]]);
  // --- tavanlar (salonda ışıklık yarıkları)
  let z = -18.12;
  for (const [a, b] of [[-14.5, -12.9], [-6.2, -4.6], [2.6, 4.2]]) { box(-24.12, 7, z, 6.12, 7.2, a, 'iron'); box(-24.12, 7, a, -21, 7.2, b, 'iron'); box(2, 7, a, 6.12, 7.2, b, 'iron'); for (let x = -18.5; x < 2; x += 2.6) box(x, 7, a, x + .1, 7.14, b, 'rust', { noc: 1 }); z = b; }
  box(-24.12, 7, z, 6.12, 7.2, 8.12, 'iron');
  box(-24.12, 5, 8.12, 5.87, 5.2, 18.12, 'iron'); box(6.12, 3.1, -18.12, 24.12, 3.3, 18.12, 'conc');
  // --- taşıyıcılar
  for (const x of [-17, -9, -1]) for (const c of [-10, -1]) { box(x - .25, 0, c - .25, x + .25, 6.6, c + .25, 'conc'); box(x - .34, 0, c - .34, x + .34, .25, c + .34, 'conc'); }
  for (const c of [-10, -1]) box(-23.87, 6.6, c - .15, 5.87, 7, c + .15, 'rust');
  for (const x of [-17, -9, -1]) { box(x - .1, 6.65, -17.87, x + .1, 6.95, 7.87, 'rust'); box(x - .1, 4.7, 8.13, x + .1, 5, 17.87, 'rust'); }
  // pencere kayıtları
  const bars = (ax, c, a, b, l, h, n) => { const r = .025; for (let i = 1; i < n; i++) { const p = a + (b - a) * i / n; ax === 'x' ? box(p - r, l, c - r, p + r, h, c + r, 'rust', { noc: 1 }) : box(c - r, l, p - r, c + r, h, p + r, 'rust', { noc: 1 }); } const m = (l + h) / 2; ax === 'x' ? box(a, m - r, c - r, b, m + r, c + r, 'rust', { noc: 1 }) : box(c - r, m - r, a, c + r, m + r, b, 'rust', { noc: 1 }); };
  for (const w of nWin) bars('x', -18, w[0], w[1], 3.2, 6.1, 4);
  bars('z', -24, -13, -9.5, 3.2, 6.1, 4); bars('z', -24, -4, -.5, 3.2, 6.1, 4); bars('z', -24, 11, 14, 2.4, 4, 4);
  bars('x', -18, 11, 13.6, 1, 2.5, 3); bars('x', -18, 18.5, 21.5, 1, 2.5, 3); bars('z', 24, -14, -11, 1, 2.5, 3);
  // yarı açık sarmal kapı
  box(-14, 2.7, 17.94, -10, 3.6, 18.02, 'iron');

  // --- dokuma tezgâhları
  const loom = (x, c) => {
    box(x - 1.3, .12, c - .55, x - 1.1, 1.35, c + .55, 'green'); box(x + 1.1, .12, c - .55, x + 1.3, 1.35, c + .55, 'green');
    box(x - 1.1, .5, c - .5, x + 1.1, .85, c + .5, 'green'); box(x - 1.1, 1.05, c - .12, x + 1.1, 1.22, c + .12, 'rust');
    box(x - 1.35, 0, c - .6, x - 1.02, .12, c + .6, 'rust'); box(x + 1.02, 0, c - .6, x + 1.35, .12, c + .6, 'rust');
    box(x - 1.05, .87, c + .2, x + 1.05, 1.02, c + .42, 'conc');
  };
  for (const x of [-20.5, -13, -5]) for (const c of [-14, -6, 3]) loom(x, c);
  // boya kazanı, kumanda masası, palet yığınları, beton blok
  box(2.6, 0, -9, 4.8, 1.9, -6.8, 'green'); box(3.3, 1.9, -8.2, 4.1, 6.9, -7.6, 'rust');
  box(-23.8, 0, -8.4, -23, 1.8, -6.6, 'green');
  const pallet = (x, y, c, w = 1.2, d = 1) => { box(x - w / 2, y + .1, c - d / 2, x + w / 2, y + .14, c + d / 2, 'wood', { noc: y > .3 }); for (const k of [-.42, 0, .42]) box(x + k * w - .05, y, c - d / 2, x + k * w + .05, y + .1, c + d / 2, 'wood', { noc: 1 }); };
  for (let i = 0; i < 6; i++) pallet(-20.8, i * .14, 11, 1.2, 1); for (let i = 0; i < 4; i++) pallet(-6, i * .14, 15.6);
  box(-17.6, 0, 12.6, -16.6, 1.25, 14.4, 'wood'); box(-3.6, 0, 10.2, -2.2, 1.4, 11.4, 'wood'); box(-3.4, 1.4, 10.4, -2.4, 2.2, 11.2, 'wood');
  // soyunma odası bölmeleri ve dolaplar
  for (const x of [14.4, 16, 17.6, 19.2]) box(x - .03, .15, -6.87, x + .03, 2.05, -5.3, 'green');
  for (const x of [14.4, 16, 17.6]) if (x !== 16) box(x + .03, .15, -5.33, x + 1.0, 2.05, -5.28, 'green');
  box(15, 0, 1.4, 19.6, 1.9, 1.86, 'green'); box(13.2, 0, -2.6, 18.6, .45, -2.1, 'wood');
  box(23.2, .75, -5, 23.86, .9, -1.4, 'tilew'); box(23.4, 0, -4.8, 23.86, .75, -1.6, 'tilew');
  // depo rafları arası sandıklar
  box(15.4, 0, 9.2, 17, 1.1, 10.4, 'wood'); box(15.6, 1.1, 9.4, 16.6, 1.9, 10.2, 'wood');
  box(21.6, 0, 15.6, 23.8, 1.5, 17.7, 'wood');
  // avlu
  wall('x', 28, -24.2, 6.2, 0, 3, 'conc'); wall('z', -24.1, 18.12, 27.87, 0, 3, 'conc'); wall('z', 6.1, 18.12, 27.87, 0, 3, 'conc');
  box(-23.6, 0, 22, -21.4, 2.5, 27.6, 'iron'); box(1, 0, 24.6, 5.6, 2.5, 27.2, 'green');

  // --- eşyalar: [ad, x, z, derece, y]
  const P = (n, x, c, r = 0, y = 0) => props.push({ n, x, z: c, r, y });
  P('desk', 12.5, -16.4, 0); P('chair', 12.4, -15.2, 170); P('desk', 21, -12, 90); P('chair', 19.8, -12.2, 80); P('rack', 9.55, -15, 90); P('rack', 23.4, -8.6, 90);
  P('crate', 14.6, -8, 5); P('chair', 14.8, -13.2, 35);
  for (const x of [11.5, 13.2, 19.4, 21]) for (const c of [5.4, 13]) P('rack', x, c, 90);
  P('crate', 11.5, 5.4, 90, .06); P('cement', 13.2, 13, 90, .06); P('milcrate', 17.6, 14.8, 0); P('milcrate', 17.7, 14.9, 4, .3); P('barrel1', 10, 16.8, 20); P('barrel3', 10.8, 17, 0); P('barrel3', 10.3, 16, 60);
  P('barrel3', -2, 5.8, 10); P('barrel3', -1.2, 6.2, 70); P('barrel1', -1.7, 6.9, 130); P('barrel1', 4.9, -16.8, 10); P('barrel3', 4.2, -17, 90);
  P('crate', -9.2, -14.4, 12); P('crate', -9.1, -14.3, 95, .35); P('milcrate', -16.4, -2.6, 0); P('cement', -21.6, 6.6, 10); P('cement', -21.5, 6.6, 95, .18); P('cement', -20.8, 6.7, 0);
  P('cement', -20.8, 11, 0, .84); P('cement', -20.6, 11, 12, 1.02); P('barrel1', -22.9, 16.8, 0); P('barrel3', -22.2, 17, 40); P('milcrate', 3.6, 16.6, 0); P('crate', 3.4, 16.5, 8, .3); P('barrel3', 5.2, 11, 0);
  P('barrel3', -8, 19.2, 0); P('barrel1', -7.3, 19.4, 50); P('crate', 7.5, -17.2, 0); P('chair', 6.8, 6.5, 60); P('barrel3', 8.4, 17.2, 10);
  for (const [x, c] of [[-13, -10], [-5, -10], [-13, -1], [-5, -1], [-20.5, -1], [-20.5, -10], [1.5, -3]]) P('lamp', x, c, 0, 6.6);

  // --- lambalar: d/n gündüz-gece gücü (radyans); fl: titreme
  const L = (x, y, c, ax, d, n, col, fl = 0) => { const h = ax === 'x' ? [.6, .04, .07] : [.07, .04, .6]; const b = box(x - h[0], y - h[1], c - h[2], x + h[0], y + h[1], c + h[2], 'lamp', { noc: 1, lamp: lamps.length }); lamps.push({ x, y, z: c, ax, d, n, col, fl, a: b.a, b: b.b }); };
  const W = [1, .93, .8], C = [.8, .95, 1], S = [1, .62, .26], G = [.78, 1, .82];
  L(7.5, 3.02, -13.4, 'z', 9, 7, G, 1); L(7.5, 3.02, -4, 'z', 9, 0, G); L(7.5, 3.02, 5, 'z', 9, 6, G); L(7.5, 3.02, 14, 'z', 9, 0, G);
  L(12.6, 3.02, -13, 'x', 5, 6, W); L(20.4, 3.02, -13, 'x', 5, 0, W); L(13, 3.02, -2.4, 'x', 10, 9, C, 1); L(20, 3.02, -2.4, 'x', 10, 0, C);
  L(15, 3.02, 6, 'x', 10, 0, G); L(18.5, 3.02, 12.4, 'x', 10, 7, G); L(-12, 4.6, 12.5, 'x', 6, 10, W); L(0, 4.6, 12.5, 'x', 6, 0, W);
  L(-12, 3.95, 18.25, 'x', 0, 34, S); L(3, 2.85, 7.8, 'x', 6, 6, S); L(-23.8, 3, 2, 'z', 0, 12, S); L(4.9, 5.6, -13.4, 'z', 0, 14, C);
  const signs = []; const Sg = (t, x, y, c, r, w, col = 0) => signs.push({ t, x, y, z: c, r, w, c: col });
  Sg('DOKUMA 2', -15.6, 2.7, -17.86, 0, 2.6, 1); Sg('ÇIKIŞ', -8.6, 2.5, 7.86, 180, 1, 3); Sg('YANGIN', 5.86, 1.8, -10.4, -90, .9, 2); Sg('SİGARA İÇİLMEZ', -23.86, 1.9, 1.4, 90, 1.5, 3); Sg('DEPO', 9.14, 2.45, 7.6, 90, .9, 1); Sg('SOYUNMA', 9.14, 2.45, -1, 90, 1.1, 1); Sg('YÜKLEME', -8.6, 2.6, 18.14, 0, 2, 1);
  return { id: 'fab', boxes, props, lamps, conts: [], signs, slits: { a: [[-14.5, -12.9], [-6.2, -4.6], [2.6, 4.2]], x: -21, n: 9, y: 7 },
    inB: p => { const out = p[2] > 18.12 ? (p[0] > -24 && p[0] < 6 && p[2] < 27.9) : (p[0] > -23.95 && p[0] < 23.95 && p[2] > -17.95); return out && p[1] > -.05 && p[1] < (p[2] > 18.12 ? 5.4 : 7.05); },
    out: (x, z) => z > 18 && (x > 5.6 || z > 27.4), zone: x => x < 6 ? 'hall' : 'room', open: z => z > 18, zm: 17.5, envP: [-9, 2, -5], menu: { cam: [-12.6, 1.45, .6, -.36, .035], foe: [-9.7, -6.2] }, wave: [-9, -4], back: [[7.5, -16], [22, 12], [-21, -16], [20, -15]], exitT: 'yükleme kapısından çık', enter: 'Fabrikaya gir, üç delili bul', name: 'Kızıltepe Dokuma Fabrikası',
    start: [-12, 24.5, 0], exit: [-12, 23, 2.4],
    evid: [[12.9, .8, -16.35], [21.1, .8, -11.4], [17.6, .62, 14.8], [-16.4, .32, -2.5], [15.9, .46, -2.35], [3.6, .67, 16.5], [-6, .57, 15.6]],
    // telsiz ipuçları, delillerle aynı sırada: [genel, açık]
    ipu: [['Delillerden biri bürolarda olabilir, odaları kontrol et.', 'Fabrikanın sağ arka köşesindeki ilk büroya gir. Pencerenin önündeki masaya bak.'],
      ['Bir delil büro odalarında olabilir. Masaların üstüne bak.', 'Sağ arkadaki iki bürodan içeride kalanına geç. Dış duvarın yanındaki masada olmalı.'],
      ['Depoya bir şey saklamış olabilirler, rafların arasını kontrol et.', 'Sağ taraftaki depoya gir. Rafların arkasındaki yeşil sandıkların üstüne bak.'],
      ['Dokuma salonunu ara, tezgâhların arasında olabilir.', 'Büyük salonun sol tarafında, tezgâhların arasındaki yeşil sandığın üstüne bak.'],
      ['Soyunma odasını kontrol et, orada bir şey bırakmış olabilirler.', 'Sağdaki soyunma odasına gir. Ortadaki tahta sıranın üstüne bak.'],
      ['Yükleme bölümünü gözden kaçırma, girişin yakınında bir delil olabilir.', 'Yükleme kapısından girince sağ köşeye git. Sandıkların üstüne bak.'],
      ['Yükleme bölümünü ara, malzemelerin arasında olabilir.', 'Yükleme kapısından girince hemen sağında üst üste duran tahta paletlere bak.']],
    spawn: [[-20, 9.5], [-9, -8], [-17, -12], [-2.5, -3.5], [3.6, -2], [7.5, -16], [12, -10], [19, -15], [22, -9], [12.5, 0], [21.5, -.5], [16.8, 4], [22.4, 9], [12.4, 15.5], [-19, 3.5], [-9, 5.6], [2, 13], [-8.5, -16], [7.5, 7.6], [-22, -3.4], [17.6, 12]],
  };
}
export const SUN = (() => { const v = [.35, 1.0, .42], l = Math.hypot(...v); return v.map(c => c / l); })();

// doğrudan ışığı oyunda hesaplanan haritalar (L.gun): güneş ve ay rengi, gökyüzü rengi. Işık hesabı (bake.html) aynı değerleri kullanır.
export const GUN = { d: [40, 33.5, 24.5], ds: [2.1, 2.42, 2.9], n: [.13, .18, .28], ns: [.010, .015, .026] };

// ---- eşya vekil kutuları (çarpışma + ışık)
const PS = { desk: [2, .79, .95], chair: [.55, .8, .55], rack: [.92, 1.9, .6], crate: [.83, .35, .41], milcrate: [1.82, .3, .98], cement: [.46, .18, .7], barrel1: [.5, .88, .5], barrel3: [.54, .93, .54] };
const PC = { desk: [.08, .08, .09], chair: [.6, .6, .58], rack: [.14, .13, .1], crate: [.2, .11, .07], milcrate: [.17, .17, .11], cement: [.45, .12, .1], barrel1: [.4, .05, .05], barrel3: [.1, .17, .3] };
export function proxies(L) {
  return [...(L.extra || []), ...L.props.filter(p => PS[p.n]).map(p => { let [w, h, d] = PS[p.n]; if (Math.round(p.r / 90) % 2) [w, d] = [d, w];
    return { a: [p.x - w / 2, p.y, p.z - d / 2], b: [p.x + w / 2, p.y + h, p.z + d / 2], n: p.n, al: PC[p.n], prop: 1, thin: p.n === 'rack' || p.n === 'chair' }; })];
}

// ---- yüzler ve ışık haritası yerleşimi (deterministik)
export const ATLAS = 2048;
export function faces(L) {
  // kutular 4 m'lik karelere dağıtılır: büyük haritada her nokta için bütün liste taranmaz
  const bs = L.boxes, kr = new Map(), kn = (x, z) => (Math.floor(x / 4) + 512) * 1024 + Math.floor(z / 4) + 512; for (const b of bs) if (!b.noc) for (let i = Math.floor(b.a[0] / 4); i <= Math.floor(b.b[0] / 4); i++) for (let j = Math.floor(b.a[2] / 4); j <= Math.floor(b.b[2] / 4); j++) { const k = (i + 512) * 1024 + j + 512, l = kr.get(k); l ? l.push(b) : kr.set(k, [b]); }
  const inside = (p) => { const l = kr.get(kn(p[0], p[2])); return !!l && l.some(b => p[0] > b.a[0] && p[0] < b.b[0] && p[1] > b.a[1] && p[1] < b.b[1] && p[2] > b.a[2] && p[2] < b.b[2]); };
  const inB = L.inB;
  const F = [];
  bs.forEach((b, bi) => {
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
      const u = ax === 0 ? 2 : 0, v = ax === 1 ? 2 : 1, c = s > 0 ? b.b[ax] : b.a[ax], w = b.b[u] - b.a[u], h = b.b[v] - b.a[v];
      if (!b.noc) { let vis = false; const nu = Math.min(12, 2 + Math.ceil(w / 1.5)), nv = Math.min(8, 2 + Math.ceil(h / 1.5));
        for (let i = 0; i < nu && !vis; i++) for (let j = 0; j < nv && !vis; j++) { const p = []; p[ax] = c + s * .03; p[u] = b.a[u] + w * (i + .5) / nu; p[v] = b.a[v] + h * (j + .5) / nv; if (inB(p) && !inside(p)) vis = true; }
        if (!vis) continue; }
      F.push({ bi, ax, s, u, v, c, w, h, m: b.m, b });
    }
  });
  let dens = 20;
  for (;; dens *= .96) {
    for (const f of F) { const k = f.b.noc ? .5 : 1; f.pw = Math.max(2, Math.ceil(f.w * dens * k)); f.ph = Math.max(2, Math.ceil(f.h * dens * k)); }
    const o = F.map((f, i) => i).sort((i, j) => F[j].ph - F[i].ph || F[j].pw - F[i].pw || i - j);
    let x = 0, y = 0, rh = 0, ok = true;
    for (const i of o) { const f = F[i], W = f.pw + 4, H = f.ph + 4; if (W > ATLAS) { ok = false; break; } if (x + W > ATLAS) { x = 0; y += rh; rh = 0; } if (y + H > ATLAS) { ok = false; break; } f.px = x + 2; f.py = y + 2; x += W; rh = Math.max(rh, H); }
    if (ok) break;
  }
  return { F, dens };
}
export function faceCorner(f, i, j) { const p = []; p[f.ax] = f.c; p[f.u] = f.b.a[f.u] + f.w * i; p[f.v] = f.b.a[f.v] + f.h * j; return p; }
