// Harita 2: Karaburun Limanı, 3 numaralı rıhtım. Konteyner sahası, gümrük deposu, idare binası.
export function liman() {
  const boxes = [], props = [], lamps = [], conts = [], signs = [];
  const box = (x0, y0, z0, x1, y1, z1, m, o = {}) => { const b = { a: [x0, y0, z0], b: [x1, y1, z1], m, ...o }; boxes.push(b); return b; };
  const wall = (ax, c, s, e, y0, y1, m, op = [], t = .25) => {
    const put = (p, q, l, h) => { if (q - p < .01 || h - l < .01) return; ax === 'x' ? box(p, l, c - t / 2, q, h, c + t / 2, m) : box(c - t / 2, l, p, c + t / 2, h, q, m); };
    let p = s; for (const [a, b, l, h] of [...op].sort((i, j) => i[0] - j[0])) { put(p, a, y0, y1); put(a, b, y0, Math.min(Math.max(l, y0), y1)); put(a, b, Math.max(Math.min(h, y1), y0), y1); p = b; } put(p, e, y0, y1);
  };
  const wall2 = (ax, c, s, e, h, lo, hi, op) => { wall(ax, c, s, e, 0, 2.1, lo, op); wall(ax, c, s, e, 2.1, h, hi, op); };
  const bars = (ax, c, a, b, l, h, n) => { const r = .025; for (let i = 1; i < n; i++) { const p = a + (b - a) * i / n; ax === 'x' ? box(p - r, l, c - r, p + r, h, c + r, 'rust', { noc: 1 }) : box(c - r, l, p - r, c + r, h, p + r, 'rust', { noc: 1 }); } const m = (l + h) / 2; ax === 'x' ? box(a, m - r, c - r, b, m + r, c + r, 'rust', { noc: 1 }) : box(c - r, m - r, a, c + r, m + r, b, 'rust', { noc: 1 }); };

  // --- zeminler
  box(-24.2, -.3, -4, 24.4, 0, 28.2, 'asphalt'); box(-24.2, -.3, -18.2, 4, 0, -4, 'floor'); box(4, -.3, -18.2, 24.2, 0, -4, 'tilef');
  // --- saha çevresi
  wall('z', -24.1, -3.87, 27.87, 0, 3, 'conc'); wall('x', 28, -24.2, 24.4, 0, 3, 'conc', [[-3.4, 3.4, 0, 2.7]]); box(-3.4, .05, 27.94, 3.4, 2.7, 28.02, 'green');
  box(24, 0, -4, 24.4, .42, 27.9, 'conc'); for (let z = -2; z < 28; z += 5) box(24.12, .42, z, 24.2, 1.05, z + .08, 'rust'); box(24.13, .98, -4, 24.19, 1.05, 21.6, 'rust', { noc: 1 });

  // --- gümrük deposu (sol, 6 m) ve idare (sağ, 3,1 m)
  const wU = [[-22.4, -19.2, 3.4, 5], [-9, -5.8, 3.4, 5]];
  wall2('x', -4, -24.12, 4, 6, 'conc', 'iron', [[-16.4, -11.6, 0, 4.2], [-2.4, -1.1, 0, 2.25], ...wU]);
  wall2('x', -18, -24.12, 4, 6, 'conc', 'brick', [[-20, -16, 3.4, 5], [-10, -6, 3.4, 5]]);
  wall2('z', -24, -17.87, -4.13, 6, 'conc', 'brick', [[-13, -9, 3.4, 5]]);
  wall2('z', 4, -17.87, -4.13, 6, 'conc', 'brick', [[-11.6, -10.3, 0, 2.25]]);
  for (const w of wU) bars('x', -4, w[0], w[1], 3.4, 5, 4); bars('x', -18, -20, -16, 3.4, 5, 5); bars('x', -18, -10, -6, 3.4, 5, 5); bars('z', -24, -13, -9, 3.4, 5, 5);
  wall2('x', -4, 4.12, 24.12, 3.3, 'tilew', 'paint', [[8, 9.6, 0, 2.3], [5, 7, 1, 2.3], [15, 18, 1, 2.3], [20, 22.4, 1, 2.3]]);
  wall2('x', -18, 4.12, 24.12, 3.3, 'paint', 'paint', [[6.5, 9, 1.1, 2.3]]);
  wall2('z', 24, -17.87, -4.13, 3.3, 'paint', 'paint', [[-9, -6, 1, 2.3], [-11.6, -10.4, 1, 2.2]]);
  bars('x', -4, 5, 7, 1, 2.3, 3); bars('x', -4, 15, 18, 1, 2.3, 4); bars('x', -4, 20, 22.4, 1, 2.3, 3); bars('x', -18, 6.5, 9, 1.1, 2.3, 3); bars('z', 24, -9, -6, 1, 2.3, 4);
  // koridor ve odalar
  const door = [15, 16.3, 0, 2.2];
  wall2('x', -10, 4.12, 23.87, 3.1, 'paint', 'paint', [[7.8, 9.4, 0, 2.3], [18.4, 19.7, 0, 2.2]]);
  wall2('x', -12, 4.12, 23.87, 3.1, 'paint', 'paint', [[6.4, 7.7, 0, 2.2], door]);
  wall2('z', 13, -9.87, -4.13, 3.1, 'paint', 'paint', [[-8.6, -7.3, 0, 2.2]]); wall2('z', 12, -17.87, -12.13, 3.1, 'paint', 'paint', []);
  // çatılar: depoda iki ışıklık
  let z = -18.12; const slits = [[-14.6, -13.2], [-8.8, -7.4]];
  for (const [a, b] of slits) { box(-24.12, 6, z, 4.12, 6.2, a, 'iron'); box(-24.12, 6, a, -21, 6.2, b, 'iron'); box(1, 6, a, 4.12, 6.2, b, 'iron'); for (let x = -18.4; x < 1; x += 2.6) box(x, 6, a, x + .1, 6.14, b, 'rust', { noc: 1 }); z = b; }
  box(-24.12, 6, z, 4.12, 6.2, -3.4, 'iron'); box(4.12, 3.1, -18.12, 24.12, 3.32, -3.88, 'conc');
  box(7.2, 2.62, -3.88, 10.4, 2.72, -2.7, 'rust'); // giriş saçağı
  for (const x of [-17.5, -10.5, -3.5]) { box(x - .22, 0, -11.2, x + .22, 5.7, -10.78, 'conc'); box(x - .32, 0, -11.3, x + .32, .3, -10.68, 'conc'); box(x - .09, 5.7, -17.87, x + .09, 6, -4.13, 'rust'); }
  box(-23.87, 5.6, -11.1, 3.87, 5.9, -10.88, 'rust');

  // --- konteynerler: 6,06 x 2,44 x 2,6. op: 0 kapalı, 1 bir ucu açık, 2 iki ucu açık
  const C = (x, c, ax, m, y = 0, op = 0) => {
    const l = 3.03, w = 1.22, h = 2.6, X = ax === 'x', b = (u0, y0, v0, u1, y1, v1, mm = m) => X ? box(x + u0, y + y0, c + v0, x + u1, y + y1, c + v1, mm) : box(x + v0, y + y0, c + u0, x + v1, y + y1, c + u1, mm);
    if (!op) b(-l, 0, -w, l, h, w); else { b(-l, 0, -w, l, .03, w, 'wood'); b(-l, .03, -w, l, h, -w + .07); b(-l, .03, w - .07, l, h, w); b(-l, h - .07, -w + .07, l, h, w - .07); if (op === 1) b(-l, .03, -w + .07, -l + .07, h - .07, w - .07); }
    conts.push({ x, z: c, ax, y, m, op, n: conts.length });
    if (op) for (const s of op === 2 ? [-1, 1] : [1]) for (const k of [-1, 1]) { const u = s * l, a = Math.min(u, u + s * 1.12), e = Math.max(u, u + s * 1.12); b(a, .08, k * w - .03, e, h - .08, k * w + .03); }
  };
  C(-20.6, 21, 'z', 'cred'); C(-20.6, 14.4, 'z', 'cblue'); C(-20.6, 14.6, 'z', 'cgreen', 2.6); C(-13.4, 17, 'x', 'cblue'); C(-13, 17, 'x', 'cyel', 2.6);
  C(-14.4, 9.4, 'x', 'cgreen', 0, 2); C(-20.6, 4.6, 'z', 'cyel'); C(-8.6, 3, 'z', 'cred'); C(-8.6, 3.1, 'z', 'cgrey', 2.6); C(-7.4, 22.6, 'x', 'cred');
  C(-3.6, 12.6, 'z', 'cgrey'); C(-3.6, 12.4, 'z', 'cblue', 2.6); C(4, 18.4, 'x', 'cblue'); C(3.6, 7.4, 'x', 'cyel', 0, 1); C(11.2, 22.4, 'z', 'cgreen'); C(13.75, 22.2, 'z', 'cred'); C(13.7, 22.5, 'z', 'cgrey', 2.6);
  C(10.4, 13, 'z', 'cred'); C(16.6, 8.6, 'x', 'cgrey'); C(16.9, 8.6, 'x', 'cgreen', 2.6); C(18.4, 16.6, 'z', 'cblue', 0, 2); C(10.2, 1.8, 'x', 'cgreen'); C(18.8, 1.6, 'z', 'cred');
  // beton bariyerler, paletler, bekçi kulübesi
  const jersey = (x, c, ax) => { const X = ax === 'x'; X ? (box(x - 1.1, 0, c - .28, x + 1.1, .34, c + .28, 'conc'), box(x - 1.1, .34, c - .13, x + 1.1, .92, c + .13, 'conc')) : (box(x - .28, 0, c - 1.1, x + .28, .34, c + 1.1, 'conc'), box(x - .13, .34, c - 1.1, x + .13, .92, c + 1.1, 'conc')); };
  jersey(1.4, 22.6, 'x'); jersey(-1.8, 21.2, 'x'); jersey(-14.6, 1.4, 'x'); jersey(-12, 2.6, 'z'); jersey(4.6, .2, 'x'); jersey(-.4, 3, 'x'); jersey(22, 11.4, 'x'); jersey(14.6, 13.2, 'x'); jersey(-17, 22.8, 'z'); jersey(21.6, 6, 'z'); jersey(6.6, 13.4, 'z');
  const pallet = (x, y, c, w = 1.2, d = 1) => { box(x - w / 2, y + .1, c - d / 2, x + w / 2, y + .14, c + d / 2, 'wood', { noc: y > .3 }); for (const k of [-.42, 0, .42]) box(x + k * w - .05, y, c - d / 2, x + k * w + .05, y + .1, c + d / 2, 'wood', { noc: 1 }); };
  for (let i = 0; i < 7; i++) pallet(-22.6, i * .14, .2); for (let i = 0; i < 4; i++) pallet(1, i * .14, -5.4); for (let i = 0; i < 6; i++) pallet(22, i * .14, -1.4);
  wall('x', 23.6, 5.2, 7.8, 0, 2.5, 'paint', [[5.6, 7.4, 1, 2]], .1); wall('x', 25.8, 5.2, 7.8, 0, 2.5, 'paint', [], .1); wall('z', 5.25, 23.65, 25.75, 0, 2.5, 'paint', [[24, 25.2, 0, 2.1]], .1); wall('z', 7.75, 23.65, 25.75, 0, 2.5, 'paint', [[24.1, 25.3, 1, 2]], .1); box(5.05, 2.5, 23.4, 7.95, 2.62, 26, 'iron');
  // depo içi: sandık yığınları, kantar, büro bölmesi
  for (const [x, c, w, d, h] of [[-21.6, -15.6, 2.4, 2, 1.9], [-14.4, -15.2, 2.6, 1.6, 1.3], [-7, -14.8, 1.8, 2.4, 2.2], [-13.6, -8.6, 2.2, 1.6, 1.2], [-6.4, -7.4, 2.6, 1.6, 1.7], [-20.8, -7.6, 1.8, 2.6, 1.3], [1.4, -15.8, 2.2, 2, 1.6]]) { box(x - w / 2, .12, c - d / 2, x + w / 2, h, c + d / 2, 'wood'); box(x - w / 2 + .1, 0, c - d / 2 + .1, x + w / 2 - .1, .12, c + d / 2 - .1, 'wood', { noc: 1 }); }
  box(-14.6, 1.3, -15.8, -13.4, 2.1, -14.8, 'wood'); box(-.6, 0, -9.4, 1.6, 1.05, -8.6, 'green');
  // idare: banko, rehine odası dolapları
  box(5.2, 0, -7, 7.6, 1.08, -6.4, 'wood'); box(5.2, 0, -8.6, 5.8, 1.08, -7, 'wood'); box(22.9, 0, -17.8, 23.86, 2, -15.4, 'green'); box(12.2, 0, -17.8, 13, 2, -16.2, 'green'); box(4.2, 0, -17.8, 4.9, 2, -13.4, 'green'); box(13.2, 0, -5, 14.4, 1.2, -4.2, 'green');

  // --- eşyalar
  const P = (n, x, c, r = 0, y = 0) => props.push({ n, x, z: c, r, y });
  P('desk', 20.6, -16.2, 0); P('chair', 20.5, -15.1, 170); P('desk', 16.4, -7, 90); P('chair', 15.4, -7.2, 80); P('desk', 21.6, -5.4, 0); P('chair', 21.4, -6.6, 10); P('desk', 9.6, -16.4, 0); P('chair', 9.4, -15.2, 160); P('chair', 11.8, -5.2, 200); P('chair', 11, -5.1, 180); P('rack', 11.4, -13.4, 90);
  P('rack', 23.4, -13.2, 90); P('crate', 14, -17.2, 8); P('crate', 14.1, -17.3, 95, .35); P('barrel1', -23, -5.2, 20); P('barrel3', -22.3, -4.9, 70); P('barrel3', 3.2, -12.8, 10); P('barrel1', 3.3, -13.5, 60); P('milcrate', -10, -16.6, 0); P('milcrate', -9.9, -16.5, 5, .3); P('cement', -17.4, -5.2, 10); P('cement', -17.3, -5.2, 95, .18); P('crate', -2.6, -16.8, 12);
  P('barrel3', -11.2, 13.6, 10); P('barrel3', -10.6, 14.2, 70); P('barrel1', -11.4, 14.4, 130); P('barrel1', 7.4, 10.4, 10); P('barrel3', 6.7, 10.9, 90); P('barrel3', 21.8, 22.6, 0); P('barrel1', 21.2, 23.2, 40); P('milcrate', .8, 10.6, 0); P('milcrate', .9, 10.7, 6, .3); P('crate', 14.6, 4.8, 12); P('cement', 15.6, -1.8, 0); P('cement', 15.7, -1.8, 95, .18); P('barrel3', 22.8, 15, 20); P('crate', -17.4, 12.2, 40); P('milcrate', -22.6, 9.8, 90); P('barrel1', 2.8, -2.6, 0); P('barrel3', 2.2, -2.9, 30); P('milcrate', -4.8, -1.8, 0); P('crate', 7.2, 24.7, 0);
  for (const [x, c] of [[-14, -14], [-14, -7.4], [-7, -14], [-7, -7.4], [-.6, -11]]) P('lamp', x, c, 0, 5.6);

  // --- lambalar
  const L = (x, y, c, ax, d, n, col, fl = 0) => { const h = ax === 'x' ? [.6, .04, .07] : [.07, .04, .6]; const b = box(x - h[0], y - h[1], c - h[2], x + h[0], y + h[1], c + h[2], 'lamp', { noc: 1, lamp: lamps.length }); lamps.push({ x, y, z: c, ax, d, n, col, fl, a: b.a, b: b.b }); };
  const W = [1, .93, .8], K = [.8, .95, 1], S = [1, .62, .26], G = [.78, 1, .82];
  const pole = (x, c, dx) => { box(x - .07, 0, c - .07, x + .07, 6.4, c + .07, 'rust'); box(Math.min(x, x + dx), 6.3, c - .04, Math.max(x, x + dx), 6.38, c + .04, 'rust', { noc: 1 }); L(x + dx, 6.24, c, 'x', 0, 64, S); };
  pole(-17, 19.6, 1.1); pole(.2, 15.6, 1.1); pole(7.6, 4.6, -1.1); pole(21.8, 13, -1.1); pole(8.6, 26.8, -1.1); pole(-17.2, .6, 1.1);
  L(-14, 4.5, -3.75, 'x', 0, 30, S); L(8.8, 2.55, -3.3, 'x', 0, 12, K); L(-14, 5.2, -14, 'x', 6, 16, W); L(-7, 5.2, -7.4, 'x', 6, 0, W); L(-.6, 5.2, -11, 'x', 6, 12, W, 1);
  L(8.6, 3.02, -7, 'x', 8, 9, K); L(18.6, 3.02, -7, 'x', 8, 7, W); L(9, 3.02, -11, 'x', 7, 5, G, 1); L(17, 3.02, -11, 'x', 7, 6, G); L(18, 3.02, -15, 'x', 8, 9, W); L(8, 3.02, -15, 'x', 7, 0, K);

  // --- yazılar: [metin, x, y, z, yön(derece), genişlik, renk]
  const Sg = (t, x, y, c, r, w, col = 0) => signs.push({ t, x, y, z: c, r, w, c: col });
  Sg('DEPO B', -9.2, 2.9, -3.86, 0, 2.6, 1); Sg('GÜMRÜK İDARESİ', 12.2, 2.6, -3.86, 0, 3.4, 2); Sg('3. RIHTIM', -23.96, 2, 8.6, 90, 3, 1); Sg('ÇIKIŞ', 2.6, 2.3, 27.86, 180, 1.1, 3); Sg('YETKİLİ PERSONEL', 13.7, 1.75, -11.86, 0, 1, 3); Sg('ARŞİV', 8.4, 1.75, -11.86, 0, .7, 3); Sg('SİGARA İÇİLMEZ', -4.6, 1.9, -4.14, 180, 1.4, 3); Sg('AZAMİ YÜK 2 TON', -23.86, 2.2, -7, 90, 1.8, 0);
  return { id: 'liman', boxes, props, lamps, conts, signs, slits: { a: slits, x: -21, n: 8, y: 6 }, rain: true, sea: true, sun: [.62, .80, .42], gun: 60, gy0: 0,
    inB: p => { const o = p[2] > -4 ? p[0] > -24 && p[0] < 24.6 && p[2] < 27.94 && p[1] < 7.2 : p[0] > -23.95 && p[0] < 23.95 && p[2] > -17.95 && p[1] < (p[0] < 4 ? 6.05 : 3.15); return o && p[1] > -.05; },
    out: () => false, zone: (x, z) => z > -4 ? 'hall' : x < 4 ? 'hall' : 'room', open: z => z > -4, zm: 27.2, envP: [0, 3, 1],
    menu: { cam: [-1, 1.5, 24.4, -.55, .06], foe: [3.6, 14.4] }, wave: [0, 0], back: [[-22, -16], [22, -5.4], [-22, 10], [22.6, 2], [-9, -12]],
    start: [0, 26, 0], exit: [22.2, 25, 2.6], exitT: 'rıhtımdaki bota git', enter: 'Limana gir, üç delili bul', name: 'Karaburun Limanı',
    team: [[-1.4, 26.6], [1.5, 26.7], [.2, 27.2]], door, host: [18.6, -16.2], guards: [[21.8, -13.4], [14.4, -14.6]], hall: [[21, -11], [6, -11], [9, -8.6]],
    evid: [[20.4, .8, -16.1], [16.4, .8, -6.6], [9.7, .8, -16.3], [-9.9, .62, -16.5], [.9, .62, 10.7], [-14.4, .06, 9.4], [.4, 1.07, -9]],
    ipu: [['İdare binasının içini ara, kapalı odalardan birinde olabilir.', 'İdare binasında yetkili personel yazan odaya gir. Arka duvardaki masaya bak.'],
      ['İdare binasındaki odaları kontrol et, masaların üstüne bak.', 'İdare binasının sahaya bakan ön odalarından sağdakine gir. Masanın üstünde olmalı.'],
      ['Belgeleri arşivde saklıyor olabilirler, idare binasına bak.', 'İdare binasında arşiv yazan odaya gir. Arka duvarın önündeki masaya bak.'],
      ['Depo B\'yi ara, sandıkların arasında olabilir.', 'Depo B\'nin arka duvarına git. Ortadaki yeşil sandığın üstüne bak.'],
      ['Konteyner sahasını ara, açıkta duran sandıklara bak.', 'Sahanın ortasında, konteynerlerin arasındaki yeşil sandığın üstüne bak.'],
      ['Konteynerlerin içini kontrol et, kapısı açık olan biri var.', 'Sahanın sol tarafında iki ucu açık yeşil konteynere gir. Yerde olmalı.'],
      ['Depo B\'yi kontrol et, içeride bir şey bırakmışlar.', 'Depo B\'nin sağ tarafındaki yeşil tezgâhın üstüne bak.']],
    spawn: [[-17, 6], [-11.6, 6.6], [-4, 7], [0, 5], [7, 16], [14.6, 17], [21.4, 18.4], [14, 5], [21.6, 9], [5, 3.6], [13.4, -1.2], [-13, -1.4], [-20, -2.2], [-18, -13], [-11, -11.6], [-3.4, -8.4], [-3, -14.6], [11, -7.6], [20, -8], [10, -11], [18, -14], [8, -14], [-17, 15.4], [-8, 13]],
  };
}
