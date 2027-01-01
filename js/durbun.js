// Dürbünler: kırmızı nokta, 2x, 4x, 8x. Modeller, silaha takıp sökme, mercek içi görüş ve nişan hesabı.
// Silah ekseni: +Z namlu, +Y yukarı, +X nişancının solu. Dürbünün kendi kökeni rayın üstü ve bağlantının ortasıdır.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GM, kitGeo, kitShared } from './people.js';
const V3 = T.Vector3, HP = Math.PI / 2, ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// m: büyütme, f: nişanda dikey görüş açısı, D: gözün merceğe uzaklığı, H: eksenin raydan yüksekliği, R: açık mercek yarıçapı, z: arka mercek, L: merceğin önünde silahın kesildiği uzaklık, tp/dn: geri tepmenin kaydırma ve dönme payı
export const OPT = {
  kn: { ad: 'Kırmızı nokta', kisa: 'Kırmızı nokta', m: 1, f: 57, D: .15, H: .034, R: .0157, z: -.0275, L: .062, tp: .6, dn: .55 },
  d2: { ad: '2x dürbün', kisa: '2x', m: 2, f: 41.3, D: .092, H: .037, R: .0168, z: -.0425, L: .002, tp: .86, dn: .2 },
  d4: { ad: '4x dürbün', kisa: '4x', m: 4, f: 21.3, D: .112, H: .039, R: .0160, z: -.0690, L: .002, tp: .84, dn: .12 },
  d8: { ad: '8x dürbün', kisa: '8x', m: 8, f: 10.8, D: .16, H: .040, R: .0186, z: -.1440, L: .002, tp: .84, dn: .2 }
};
export const DK = ['kn', 'd2', 'd4', 'd8'];
// hangi silaha hangisi takılır, silah hangisiyle gelir
export const UY = { smg: ['kn', 'd2', 'd4'], keles: ['kn', 'd2', 'd4'], piyade: ['kn', 'd2', 'd4', 'd8'], sniper: ['kn', 'd2', 'd4', 'd8'], shotgun: ['kn', 'd2'], pistol: ['kn'] }, GELEN = { smg: 'kn', keles: 'kn', piyade: 'd2', sniper: 'd8' }; /* 8.3-bulut: Keleş de kırmızı noktalı nişangahla gelir (afişteki gibi) */
export const uyar = (k, d) => !!UY[k]?.includes(d), gelen = k => GELEN[k] || '';
// ağda tek sayı: 0 silahın kendi dürbünü, 1-4 takılı olan, 5 sökülmüş
export const kod = (k, d) => (d || '') === gelen(k) ? 0 : d ? DK.indexOf(d) + 1 : 5, coz = (k, n) => { n |= 0; const d = n === 5 ? '' : DK[n - 1] || gelen(k); return d && !uyar(k, d) ? gelen(k) : d; };
// ray: üst yüzü, yarı genişliği, her dürbünün yeri
const RAY = { smg: { y: .1102, w: .0168, z: { kn: .040, d2: .034, d4: .050 } }, keles: { y: .0962, w: .0150, z: { kn: .010, d2: .012, d4: .008 }, kol: 1 }, piyade: { y: .1104, w: .0113, z: { kn: .036, d2: .030, d4: .036, d8: .033 } }, sniper: { y: .0946, w: .0111, z: { kn: .040, d2: .036, d4: .036, d8: .033 } }, shotgun: { y: .0920, w: .0108, z: { kn: .058, d2: .058 } }, pistol: { y: .0735, w: .012, z: { kn: -.004 } } };
// dürbünsüz kalan silahın katlanır gez ve arpacığı: yükseklik, gez ve arpacık yeri, arpacığın altı
const GEZ = { smg: { y: .1350, a: -.034, b: .2620, h: .1100, D: .20 }, piyade: { y: .1400, a: -.052, b: .4180, h: .0975, D: .19 }, sniper: { y: .1240, a: -.040, b: .1640, h: .0940, D: .125 } };

const RB = (w, h, d, r = .002, x = 0, y = 0, z = 0, rx = 0, rz = 0, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.05, h / 2.05, d / 2.05)).rotateX(rx).rotateZ(rz).translate(x, y, z), BX = (w, h, l, x, y, z, rz = 0) => new T.BoxGeometry(w, h, l).rotateZ(rz).translate(x, y, z);
const CZ = (r, l, x, y, z, s = 28, r2 = r) => new T.CylinderGeometry(r2, r, l, s).rotateX(HP).translate(x, y, z), VY = (r, h, x, y, z, s = 24, r2 = r) => new T.CylinderGeometry(r2, r, h, s).translate(x, y, z), VX = (r, h, x, y, z, s = 24, r2 = r) => new T.CylinderGeometry(r2, r, h, s).rotateZ(-HP).translate(x, y, z);
const LT = (p, s = 40) => new T.LatheGeometry(p.map(q => new T.Vector2(q[0], q[1])), s).rotateX(HP), DS = (r, y, z, arka, s = 40) => (arka ? new T.CircleGeometry(r, s).rotateY(Math.PI) : new T.CircleGeometry(r, s)).translate(0, y, z);
// tırtıl: düğmenin çevresindeki dişler
const tir = (r, h, n, x, y, z, ax) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28318, c = Math.cos(a) * r, s = Math.sin(a) * r, g = new T.BoxGeometry(.0011, h, .0011).rotateY(-a); return ax === 'y' ? g.translate(x + c, y, z + s) : ax === 'x' ? g.translate(c, 0, s).rotateZ(-HP).translate(x, y, z) : g.translate(c, 0, s).rotateX(HP).translate(x, y, z); });
const LAT = (p, y, s) => LT(p, s).translate(0, y, 0);
// ayar kulesi: bilezik, tırtıllı başlık, üstünde para yuvası; ax yönü 'y', sol (+1) ya da sağ (-1)
const kule = (o, lo, ax, sg, r, y, z, d) => { const C = (q, h, t, s) => ax === 'y' ? VY(q, h, 0, y + t, z, s) : VX(q, h, sg * t, y, z, s); o.black.push(C(r * .92, .005, d + .0015), C(r, .0062, d + .0078)); if (lo) return; o.black.push(...(ax === 'y' ? tir(r, .0052, Math.round(r * 2900), 0, y + d + .0078, z, 'y') : tir(r, .0052, Math.round(r * 2900), sg * (d + .0078), y, z, 'x'))); o.hole.push(C(r * .985, .0009, d + .0043, 28)); o.bolt.push(ax === 'y' ? BX(r * 1.15, .0006, .0013, 0, y + d + .0110, z) : BX(.0006, r * 1.15, .0013, sg * (d + .0110), y, z)); };
// ray bağlantısı: tabla, iki çene, sıkma cıvatası; kol: yandan tutan ayak (KELEŞ)
const taban = (o, lo, w, L, kol) => {
  o.gunm.push(RB(w * 2 + .009, .0062, L, .0016, 0, .0022, 0));
  if (kol) { o.gunm.push(RB(.0052, .058, L * .92, .0018, .0186, -.0252, 0), RB(.0075, .016, L * .98, .002, .0200, -.0480, 0), RB(.0095, .0095, L * .9, .0025, .0150, .0008, 0)); if (!lo) { for (const z of [-.3, .3]) o.bolt.push(VX(.0036, .0036, .0222, -.0150, L * z, 18)), o.hole.push(VX(.0018, .0006, .0241, -.0150, L * z, 6)); o.bolt.push(RB(.0042, .0062, .030, .0015, .0252, -.0480, -.002), VX(.0048, .0050, .0240, -.0480, .011, 18)); } o.gunm.push(RB(.004, .010, L * .86, .0014, -.0158, -.0022, 0)); return; }
  for (const s of [1, -1]) o.gunm.push(RB(.0048, .0098, L * (s > 0 ? .96 : .8), .0014, s * (w + .0024), -.0034, 0), RB(.0032, .0030, L * .8, .0008, s * (w + .0004), -.0070, 0));
  for (const z of L > .05 ? [-.28, .28] : [0]) { o.bolt.push(VX(.0024, w * 2 + .0126, 0, -.0036, L * z, 12), VX(.0050, .0030, w + .0058, -.0036, L * z, 6)); if (!lo) o.bolt.push(VX(.0042, .0024, -(w + .0056), -.0036, L * z, 18)), o.hole.push(BX(.0008, .0064, .0010, -(w + .0070), -.0036, L * z)); }
};
// boruyu tutan halka: ayak, alt ve üst yarım, dört cıvata
const halka = (o, lo, r, H, z, w = .0125) => { o.gunm.push(RB(.0205, H - r + .002, w, .0022, 0, (H - r) / 2, z), CZ(r + .0034, w - .001, 0, H, z, lo ? 18 : 36)); for (const s of [1, -1]) { o.gunm.push(RB(.0088, .0082, w, .0016, s * (r + .0040), H, z)); if (!lo) { o.hole.push(BX(.0094, .0007, w + .0004, s * (r + .0040), H + .0003, z)); for (const q of [-.0033, .0033]) o.bolt.push(VY(.0017, .0022, s * (r + .0052), H + .0048, z + q, 12)); } } };
// önden kesiti verilen pencere çerçevesi (tabanca için açık nişangâh)
const cerceve = (w, h, r, t, d, y, z) => { const R = (s, a, b, q) => { s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b); return s; }, s = R(new T.Shape(), w / 2 + t, h / 2 + t, r + t); s.holes.push(R(new T.Path(), w / 2, h / 2, r)); return new T.ExtrudeGeometry(s, { depth: d - .0014, bevelEnabled: true, bevelThickness: .0007, bevelSize: .0006, bevelSegments: 2, curveSegments: 6 }).translate(0, y, z - d / 2 + .0007); };

// ---- modeller: malzeme adına göre parça listesi
function parca(k, si, lo) {
  const o = { black: [], gunm: [], rub: [], bolt: [], hole: [], coat: [] }, O = OPT[k], H = O.H, ry = RAY[si] || { w: .0111 }, S = lo ? 18 : 44, cm = lo || si === 'esya';
  if (k === 'kn' && si === 'pistol') { // kapağa vidalı küçük açık nişangâh
    const y = .0190; o.black.push(RB(.0250, .0052, .0450, .0016, 0, .0016, -.002), RB(.0190, .0080, .0380, .0016, 0, -.0040, -.002), RB(.0250, .0110, .0140, .0022, 0, .0058, -.0170), cerceve(.0215, .0165, .0045, .0021, .0085, y, .0130), RB(.0220, .0060, .0170, .001, 0, .0060, .0060));
    o.bolt.push(...[1, -1].map(s => VY(.0023, .0012, s * .0082, .0072, -.0040, 14)), VX(.0024, .0012, -.0127, .0052, -.0170, 14)); o.hole.push(...[1, -1].map(s => VY(.0011, .0005, s * .0082, .0080, -.0040, 6)), BX(.0050, .0022, .0016, 0, .0088, -.0104), BX(.0009, .0024, .0060, .0127, .0050, -.0170)); o.bolt.push(BX(.0022, .0010, .0010, 0, .0090, -.0100));
    if (!lo) o.black.push(...[1, -1].map(s => RB(.0026, .0060, .0150, .001, s * .0118, .0070, .0070)), ...[0, 1, 2].map(i => BX(.0008, .0052, .0008, .0126, .0052, -.0205 + i * .0020))); if (lo) o.coat.push(new T.PlaneGeometry(.0215, .0165).translate(0, y, .014)); return o;
  }
  if (k === 'kn') { // kapalı boru, 31 mm açıklık
    o.black.push(LAT([[.0160, -.0300], [.0186, -.0304], [.0199, -.0292], [.0203, -.0278], [.0203, -.0205], [.0196, -.0195], [.0190, -.0190], [.0190, .0170], [.0196, .0175], [.0205, .0186], [.0205, .0300], [.0198, .0318], [.0186, .0324], [.0164, .0320], [.0161, .0300], [.0160, .0100], [.0160, -.0300]], H, S), RB(.0275, .0140, .0400, .0035, 0, H - .0242, -.001), RB(.0215, .0120, .0300, .003, 0, .0105, -.001));
    kule(o, lo, 'y', 1, .0070, H, .0050, .0180); kule(o, lo, 'x', -1, .0070, H, .0050, .0180);
    o.black.push(VX(.0104, .0070, .0215, H - .0010, -.0060, 30), VX(.0092, .0055, .0270, H - .0010, -.0060, 30)); o.rub.push(LAT([[.0192, -.0275], [.0210, -.0270], [.0210, -.0215], [.0192, -.0210]], H, S), LAT([[.0203, .0240], [.0212, .0246], [.0212, .0286], [.0203, .0292]], H, S));
    if (!lo) { o.black.push(...tir(.0104, .0050, 30, .0215, H - .0010, -.0060, 'x')); o.hole.push(BX(.0004, .0012, .0076, .0299, H - .0010, -.0060)); o.bolt.push(...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 5.2 + .6; return BX(.0004, .0012, .0012, .0299, H - .0010 + Math.cos(a) * .0072, -.0060 + Math.sin(a) * .0072); }), ...[-1, 1].flatMap(s => [-.012, .012].map(z => VX(.0016, .0010, s * .0140, H - .0240, z, 12)))); }
    taban(o, lo, ry.w, .0380, ry.kol); if (cm) o.coat.push(DS(.0160, H, .0290), DS(.0160, H, -.0270, 1)); return o;
  }
  if (k === 'd2') { // kısa prizmalı dürbün
    o.black.push(RB(.0400, .0405, .0480, .0070, 0, H, .0010), RB(.0300, .0100, .0440, .0030, 0, .0125, .0010), LAT([[.0172, -.0455], [.0200, -.0455], [.0212, -.0440], [.0212, -.0310], [.0204, -.0225], [.0150, -.0190]], H, S), LAT([[.0150, .0190], [.0204, .0225], [.0204, .0290], [.0212, .0305], [.0212, .0400], [.0205, .0414], [.0186, .0418], [.0182, .0410], [.0180, .0360]], H, S));
    o.rub.push(LAT([[.0170, -.0435], [.0172, -.0480], [.0186, -.0492], [.0214, -.0490], [.0226, -.0474], [.0226, -.0440], [.0218, -.0425], [.0222, -.0412], [.0218, -.0398], [.0222, -.0385], [.0218, -.0372], [.0222, -.0359], [.0212, -.0340]], H, S));
    kule(o, lo, 'y', 1, .0084, H, .0040, .0195); kule(o, lo, 'x', -1, .0084, H, .0040, .0193); o.black.push(VX(.0122, .0060, .0220, H, -.0040, 32), VX(.0108, .0050, .0272, H, -.0040, 32));
    if (!lo) { o.black.push(...tir(.0122, .0048, 34, .0222, H, -.0040, 'x'), ...[-1, 1].map(s => RB(.0020, .0050, .0360, .0008, s * .0203, H - .0140, .0010))); o.hole.push(...[-1, 1].flatMap(s => [0, 1, 2].map(i => BX(.0008, .0014, .0150, s * .0201, H + .0085 + i * .0030, -.0130))), BX(.0004, .0014, .0090, .0299, H, -.0040)); o.bolt.push(...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283; return BX(.0004, .0013, .0013, .0299, H + Math.cos(a) * .0085, -.0040 + Math.sin(a) * .0085); }), ...[-1, 1].flatMap(s => [-.015, .017].map(z => VX(.0018, .0010, s * .0152, .0130, z, 12)))); }
    taban(o, lo, ry.w, .0520, ry.kol); o.coat.push(DS(.0184, H, .0370, 0, S)); if (cm) o.coat.push(DS(.0172, H, -.0440, 1, S)); return o;
  }
  if (k === 'd4') { // 32 mm ön mercekli orta boy dürbün
    o.black.push(LAT([[.0162, -.0715], [.0190, -.0722], [.0204, -.0712], [.0208, -.0696], [.0208, -.0600], [.0202, -.0590], [.0202, -.0510], [.0196, -.0480], [.0162, -.0400], [.0152, -.0385], [.0152, .0190], [.0158, .0215], [.0190, .0360], [.0198, .0395], [.0202, .0410], [.0202, .0690], [.0196, .0708], [.0184, .0712], [.0178, .0700], [.0176, .0600]], H, S), RB(.0320, .0320, .0260, .0070, 0, H, -.0065));
    o.rub.push(LAT([[.0161, -.0690], [.0163, -.0728], [.0174, -.0740], [.0196, -.0737], [.0209, -.0722], [.0211, -.0690], [.0206, -.0676]], H, S), LAT([[.0202, -.0588], [.0212, -.0582], [.0212, -.0520], [.0202, -.0514]], H, S)); if (!lo) o.rub.push(...tir(.0212, .0060, 44, 0, H, -.0551, 'z'));
    kule(o, lo, 'y', 1, .0092, H, -.0065, .0150); kule(o, lo, 'x', -1, .0092, H, -.0065, .0150); o.black.push(VX(.0112, .0090, .0200, H, -.0065, 30), VX(.0098, .0060, .0270, H, -.0065, 30)); if (!lo) { o.black.push(...tir(.0112, .0072, 30, .0202, H, -.0065, 'x')); o.hole.push(BX(.0004, .0012, .0080, .0302, H, -.0065), CZ(.0204, .0007, 0, H, .0440, S), CZ(.0204, .0007, 0, H, .0650, S)); }
    o.gunm.push(RB(.0205, .0085, .0640, .0024, 0, .0085, -.0060)); halka(o, lo, .0152, H, -.0290); halka(o, lo, .0152, H, .0135); taban(o, lo, ry.w, .0640, ry.kol); o.coat.push(DS(.0178, H, .0640, 0, S)); if (cm) o.coat.push(DS(.0162, H, -.0700, 1, S)); return o;
  }
  // 8x: 30 mm boru, 50 mm ön mercek, açık ayar kuleleri
  o.black.push(LAT([[.0192, -.1470], [.0207, -.1462], [.0215, -.1440], [.0215, -.1060], [.0208, -.1045], [.0198, -.0790], [.0192, -.0775], [.0153, -.0630], [.0151, -.0610], [.0151, .0550], [.0156, .0590], [.0268, .1150], [.0278, .1190], [.0282, .1230], [.0282, .1810], [.0276, .1832], [.0258, .1835], [.0252, .1825], [.0252, .1700]], H, lo ? 18 : 48), RB(.0330, .0330, .0360, .009, 0, H, 0));
  { const C = (r, h, x, y, ax) => ax ? VX(r, h, x, y, 0, 30) : VY(r, h, x, y, 0, 30); o.black.push(C(.0118, .008, 0, H + .0185), C(.0128, .013, 0, H + .0300), C(.0118, .008, -.0195, H, 1), C(.0128, .011, -.0300, H, 1), C(.0132, .013, .0225, H, 1), C(.0120, .006, .0320, H, 1));
    if (!lo) { o.black.push(...tir(.0128, .0088, 34, 0, H + .0312, 0, 'y'), ...tir(.0128, .0080, 34, -.0312, H, 0, 'x'), ...tir(.0132, .0090, 34, .0225, H, 0, 'x'), ...tir(.0204, .0180, 40, 0, H, -.0905, 'z')); o.hole.push(VY(.0122, .0010, 0, H + .0228, 0, 30), VX(.0122, .0010, -.0238, H, 0, 30), CZ(.0217, .0008, 0, H, -.1320, 44)); o.bolt.push(VY(.0040, .0008, 0, H + .0366, 0, 18), VX(.0040, .0008, -.0356, H, 0, 18), ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283; return new T.BoxGeometry(.0004, i % 4 ? .0010 : .0020, .0004).translate(Math.cos(a) * .0129, H + .0246, Math.sin(a) * .0129); }), RB(.0040, .0030, .0110, .0010, .0100, H + .0190, -.0905)); } }
  halka(o, lo, .0151, H, -.0450, .017); halka(o, lo, .0151, H, .0450, .017); o.rub.push(CZ(.0219, .009, 0, H, -.1370, 44), CZ(.0286, .0025, 0, H, .1270, 44), CZ(.0286, .0025, 0, H, .1760, 44)); { const a = { black: o.black, gunm: [], bolt: o.bolt, hole: o.hole }; for (const z of [-.045, .045]) { const q = { gunm: [], bolt: [], hole: [] }; taban(q, lo, ry.w, .021); for (const n in q) a[n].push(...q[n].map(g => g.translate(0, 0, z))); } o.gunm.push(...a.gunm); }
  o.coat.push(DS(.0254, H, .1755, 0, S)); if (cm) o.coat.push(DS(.0190, H, -.1450, 1, S)); return o;
}
// katlanır gez ve arpacık
function gezler(si) {
  const q = GEZ[si], o = { black: [], gunm: [], rub: [], bolt: [], hole: [], coat: [] }, r = RAY[si], y0 = r.y, hw = si === 'smg' ? .010 : .0098; o.gunm.push(RB(hw * 2 + .004, .0075, .0170, .0015, 0, y0 + .0022, q.a), RB(hw * 2 + .002, .0075, .0150, .0015, 0, q.h + .0022, q.b));
  o.black.push(LAT([[.0042, -.0016], [.0068, -.0016], [.0074, -.0008], [.0074, .0008], [.0068, .0016], [.0042, .0016], [.0042, -.0016]], 0, 26).translate(0, q.y, q.a), RB(.0070, q.y - y0 - .0065, .0030, .001, 0, (q.y + y0) / 2 - .0034, q.a), ...[1, -1].map(s => RB(.0026, q.y - y0 + .0050, .0085, .001, s * .0098, (q.y + y0) / 2 + .0020, q.a)));
  o.black.push(RB(.0085, q.y - q.h - .0070, .0070, .0012, 0, (q.y + q.h) / 2 - .0030, q.b), RB(.0016, .0090, .0022, .0004, 0, q.y - .0045, q.b), ...[1, -1].map(s => RB(.0022, .0150, .0080, .0009, s * .0072, q.y - .0010, q.b, 0, s * -.16))); o.bolt.push(VX(.0021, hw * 2 + .006, 0, y0 + .0030, q.a, 12), VX(.0021, hw * 2 + .004, 0, q.h + .0030, q.b, 12)); return o;
}
const RNK = { black: [0x1d1f22, 7], gunm: [0x3a3d41, 7], rub: [0x212325, 4], bolt: [0x90959a, 7], hole: [0x070809, 4], coat: [0x24406e, 7] }, PB = {}, KB = {}, duz = g => { g = g.index ? g.toNonIndexed() : g; for (const n in g.attributes) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); return g; };
const bir = (ad, f) => PB[ad] ??= (() => { const o = f(), r = {}; for (const n in o) if (o[n].length) { r[n] = mergeGeometries(o[n].map(duz)); r[n].computeBoundingSphere(); } return r; })();
const parcalar = (k, si, lo) => k ? bir([k, si, lo ? 1 : 0].join(), () => parca(k, si, lo)) : bir('gez,' + si, () => gezler(si));
// yerde duran ya da küçük resmi çekilen dürbün: tek ağ
export function esya(k, si = 'sniper', ince) { const n = [k, si, ince ? 1 : 0].join(), g = KB[n] ??= kitGeo(Object.entries(parcalar(k, si, !ince)).map(([m, q]) => [0, q, ...RNK[m]])), o = new T.Mesh(g, kitShared()); o.castShadow = true; return o; }

// ---- mercek: nişan işareti göz neredeyse oraya göre çizilir (sonsuzda), merminin gideceği yeri gösterir
const ISK = { value: 1 }; export const isik = (gece, kol) => { ISK.value = gece ? .05 : 1; kol?.traverse(o => { if (o.isMesh && o.name !== 'cam') for (const m of [].concat(o.material)) kes(m); }); }; // kol: büyütenlerin içinde parmak görünmesin
const camMal = (t, R, kare) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uR: { value: R }, uA: { value: 0 }, uI: ISK, uTr: { value: t }, uKr: { value: kare ? 1 : 0 } }, vertexShader: 'varying vec3 vL,vE;void main(){vL=position;mat3 m=mat3(modelViewMatrix);vE=-(modelViewMatrix[3].xyz*m);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 vL,vE;uniform float uR,uA,uI,uTr,uKr;
float ciz(float d,float w,float p){return clamp((w-d)/p+.5,0.,1.);}
void main(){vec2 q=vL.xy/uR;float r=uKr>.5?max(abs(q.x)*.77,abs(q.y)):length(q);vec3 d=normalize(vL-vE);vec2 a=d.xy/max(d.z,.05);a.x=-a.x;float p=max(length(vec2(dFdx(a.x),dFdy(a.x))),length(vec2(dFdx(a.y),dFdy(a.y))))+1e-6;float l=length(a),kr=0.,sy=0.,pr=0.;
 float fr=pow(1.-clamp(abs(d.z),0.,1.),2.);vec3 cam=vec3(.012,.020,.026)*uI+mix(vec3(.16,.07,.24),vec3(.07,.24,.22),smoothstep(-.6,.8,q.y+q.x*.4))*uI*(.22+fr)*smoothstep(1.05,.15,length(q-vec2(-.25,.35)));
 if(uTr<1.5){kr=ciz(l,max(.0021,p*1.9),p);pr=exp(-l*l/(.0052*.0052))*.30;float ka=smoothstep(.90,1.,r);vec3 c=cam+vec3(.03,.10,.10)*uI*(1.-uA);float al=mix(.42,.05,uA);al=max(al,ka*.55);c=mix(c,vec3(0.),ka);float k=max(kr,pr);gl_FragColor=vec4(mix(c,vec3(13.,.10,.05),k),mix(al,1.,k)*step(r,1.));return;}
 vec2 e=vE.xy/max(abs(vE.z),.02);float g=length(q-e*5.5);float ic=max(smoothstep(.915,.965,r),smoothstep(.90,1.06,g));
 if(uTr<3.){kr=max(ciz(l,max(.0015,p*1.7),p),ciz(abs(l-.0170),max(.00065,p*.8),p)*step(.42,abs(atan(a.x,-a.y))));vec2 b=abs(a);sy=max(ciz(b.y,max(.00035,p*.5),p)*step(.021,b.x)*step(b.x,.060),ciz(b.x,max(.00035,p*.5),p)*step(.021,-a.y)*step(-a.y,.060));sy=max(sy,max(ciz(b.y,.0016,p)*step(.060,b.x),ciz(b.x,.0016,p)*step(.060,-a.y)));for(int i=1;i<4;i++)sy=max(sy,ciz(abs(a.y+.021+float(i)*.0085),max(.0003,p*.5),p)*step(b.x,.0052-float(i)*.0009));}
 else{vec2 b=abs(a);kr=max(ciz(b.y,max(.00020,p*.55),p)*step(b.x,.0042),ciz(b.x,max(.00020,p*.55),p)*step(b.y,.0042))*step(.0010,l);kr=max(kr,ciz(l,max(.00055,p*1.5),p));sy=max(ciz(b.y,max(.00016,p*.5),p)*step(.0058,b.x),ciz(b.x,max(.00016,p*.5),p)*step(.0058,b.y)*step(a.y,.034));sy=max(sy,max(ciz(b.y,.0011,p)*step(.036,b.x),ciz(b.x,.0011,p)*step(.036,-a.y)));for(int i=1;i<5;i++){float m=.0058+float(i)*.0060,u=i==2||i==4?.0030:.0018;sy=max(sy,max(ciz(abs(b.x-m),max(.00014,p*.5),p)*step(b.y,u),ciz(abs(-a.y-m),max(.00014,p*.5),p)*step(b.x,u)));}}
 float k=smoothstep(.35,.85,uA);vec3 c=mix(cam,vec3(.004)*uI,max(ic,sy*k));float al=mix(.985,.045,k);al=max(al,max(ic,sy*k*.93));kr*=k*(1.-ic);gl_FragColor=vec4(mix(c,vec3(9.5,.07,.03),kr),max(al,kr));}` });
// eldeki silahta merceğin içinden bakılan yerde silahın kendi parçaları çizilmez
const KO = { value: new T.Vector4(0, 0, 0, 0) }, KN = { value: new T.Vector4(0, 0, -1, 0) };
function kes(m) { if (m.userData.kes || !m.isMeshStandardMaterial) return; m.userData.kes = 1; const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uKo = KO; sh.uniforms.uKn = KN; sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec4 uKo,uKn;\nvoid main() {\nif(uKo.w>0.){vec3 kp=-vViewPosition;float kb=dot(kp,uKn.xyz);if(kb<1.8&&dot(kp-uKo.xyz,uKn.xyz)>uKn.w&&length(kp*(dot(uKo.xyz,uKn.xyz)/kb)-uKo.xyz)<uKo.w)discard;}'); }; m.customProgramCacheKey = () => k.call(m) + 'K'; m.needsUpdate = true; }

// ---- silaha giydir. du verilmezse silahın kendi dürbünü. low: uzaktan görünen silah (parçalar tek ağa birleşecek)
const ESKI = ['sight', 'glass', 'dot', 'rings', 'lens'];
export function giydir(g, si, du, low) {
  const u = g.userData, r = RAY[si]; if (!r) return g; if (du === undefined || (du && !uyar(si, du))) du = gelen(si); if (u.du === du) return g; u.du = du; const s0 = u.si0 ??= u.sight.clone(); // ilk nişan yeri: kalça duruşu ona göre
  if (!low) g.traverse(o => { if (o.isMesh) kes(o.material); });
  for (const o of g.children) if (o.isMesh && ESKI.includes(o.name)) o.visible = gelen(si) ? false : o.name === 'dot' ? !du : true;
  u.opt?.removeFromParent(); u.opt = null; u.cam = null; if (!du && !gelen(si)) { u.sight.copy(s0); return g; }
  const q = u.opt = new T.Group(), P = parcalar(du, si, low); for (const n in P) { const o = new T.Mesh(P[n], GM[n]); o.name = 'sight'; o.frustumCulled = false; o.castShadow = !!low; o.renderOrder = -1; q.add(o); if (!low) kes(GM[n]); }
  if (!du) { u.sight.set(0, GEZ[si].y, GEZ[si].a); g.add(q); return g; }
  const O = OPT[du], pi = si === 'pistol', H = pi ? .0190 : O.H, zc = pi ? .0130 : O.z; q.position.set(0, r.y, r.z[du]); g.add(q); u.sight.set(0, r.y + H, r.z[du] + zc);
  if (!low) { const c = u.cam = new T.Mesh(pi ? new T.PlaneGeometry(.0215, .0165).rotateY(Math.PI) : new T.CircleGeometry(O.R + (O.m > 1 ? .0008 : .0004), 48).rotateY(Math.PI), camMal(O.m, pi ? .00825 : O.R, pi)); c.name = 'cam'; c.position.set(0, H, zc); c.renderOrder = 60; c.frustumCulled = false; q.add(c); }
  if (pi && !low && u.slide) { g.updateMatrixWorld(true); const x = u.slide.position[u.slideAx]; u.slide.position[u.slideAx] = u.slide0; g.updateMatrixWorld(true); u.slide.attach(q); u.slide.position[u.slideAx] = x; }
  return g;
}
// uzaktan görünen tabancaya ayrı ağ olarak eklenir (silahın kaplaması kendine özgü)
export const tabancaya = g => { const o = esya('kn', 'pistol'); o.name = 'sight'; o.position.set(0, RAY.pistol.y, RAY.pistol.z.kn); g.add(o); return g; };

// ---- nişan: eldeki silahın kalça ve göz hizası, görüş açısı, hassasiyet
const o0 = { m: 1, f: 57, tp: .35, dn: 1 }; let elde = null; const op = P => OPT[P.du?.[P.w]] || o0;
export const el = P => op(P), tam = P => op(P).m > 7;
export function yer(w, g, u) { if (u.yr?.du === u.du) return u.yr; const s = u.sight, z = u.si0 || s, o = OPT[u.du]; return u.yr = { du: u.du, hip: [g.hip[0], g.hip[1] + s.y - z.y, g.hip[2] - (s.z - z.z)], ads: o ? [0, 0, w === 'pistol' ? -.36 : -o.D] : gelen(w) ? [0, 0, -GEZ[w].D] : g.ads }; }
export const dar = P => 74 - op(P).f, tamF = OPT.d8.f, has = (P, SET) => { const m = op(P).m; return m > 1 ? SET.scS * 1.2 / m : SET.adsS; }, buyur = P => P.ads > .4 ? op(P).m : 1, mercek = P => { const m = op(P).m; return m > 1 ? .34 - .28 * ss(.2, .9, P.ads) : .34; };
// büyüten dürbünde kamera silahın tam baktığı yere oturur, sarsıntı azalır
export function kam(P, r) { if (op(P).m < 2 || P.ads < .2 || P.dead) return; const k = ss(.2, .92, P.ads); r.x += (Math.max(-1.5, Math.min(1.5, P.pitch + P.sy + P.shy * .35)) - r.x) * k; r.y += (P.yaw + P.sx + P.shx * .35 - r.y) * k; r.z += (P.roll * .3 - (P.lk || 0) * .23 - r.z) * k; } // 1 Oca: eğilince dürbünlü görüntü de eğik kalır
const a1 = new V3(), a2 = new V3(), m1 = new T.Matrix4();
// her karede: merceğin yeri kamera uzayında; içinden bakınca silahın önü görünmez
export function kare(g, cam, A) {
  const u = g?.userData, c = u?.cam; if (u?.sus && !u.susK) { u.susK = 1; u.sus.traverse(o => { if (o.isMesh) kes(o.material); }); } if (!c || !g.visible || A < .02) { KO.value.w = 0; if (c) c.material.uniforms.uA.value = 0; elde = null; return; } elde = u; c.material.uniforms.uA.value = A; const O = OPT[u.du]; c.updateWorldMatrix(true, false); m1.multiplyMatrices(cam.matrixWorldInverse, c.matrixWorld); a1.setFromMatrixPosition(m1); a2.set(0, 0, 1).transformDirection(m1);
  const pi = c.material.uniforms.uKr.value > .5; KO.value.set(a1.x, a1.y, a1.z, pi ? 0 : O.R * ss(O.m > 1 ? .30 : .1, O.m > 1 ? .75 : .6, A)); KN.value.set(a2.x, a2.y, a2.z, O.m > 1 ? .0012 : O.L);
}
export const bitir = () => { KO.value.w = 0; };
// ---- oyunla bağlantı
export const gecer = (k, d) => d === undefined || (d && !uyar(k, d)) ? gelen(k) : d, ilk = () => Object.fromEntries(Object.keys(UY).map(k => [k, gelen(k)]));
export const goz = g => g.userData.sight.clone().applyQuaternion(g.quaternion).add(g.position); // nişan noktası, silahlar grubunun içinde
export const hasG = (P, SET) => { const m = op(P).m; return m > 1 ? SET.scS * 1.68 / m : .8 * SET.gyA; };
// başkalarına bildirilen: üç silahın dürbünü tek sayıda
export const agYaz = P => kod(P.prim, P.du?.[P.prim]) + 6 * (P.sec ? kod(P.sec, P.du?.[P.sec]) : 0) + 36 * kod('pistol', P.du?.pistol), agOku = (n, pr, se) => { const o = { pistol: coz('pistol', (n / 36 | 0) % 6) }; if (se) o[se] = coz(se, (n / 6 | 0) % 6); if (pr) o[pr] = coz(pr, n % 6); return o; };
