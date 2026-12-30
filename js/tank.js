// Ana muharebe tankı: kaynaklı gövde, tek tek baklalı palet, amortisörlü tekerler, dönen kule, yükselen ve geri tepen 120'lik top.
// Ön +Z, sürücünün solu +X, yer y=0. Ölçüler metre.
import * as T from 'three';
import { V3, PI, mix, cl, yum, R, DT, don, kut, takoz, lev, dolgu, torna, sil, cub, lama, boru, halat, halka, civata, civSira, kaynak, topak, ay, M, boya, birlestir, incelt, pisir, malzeme } from './tank-yapi.js';
export const YES = [.074, .083, .044], KOY = [.030, .031, .032], CEL = [.215, .205, .195], LAS = [.020, .019, .018], PAS = [.105, .058, .036], BEZ = [.135, .118, .070], CAM = [.012, .018, .020], TAH = [.19, .115, .055];
// yürüyen takım: yol tekerleri, avara (ön), cer dişlisi (arka), geri dönüş makaraları; mil çizgisi teker yüzünden .03 dışarıda
export const TK = { x: 1.450, r: .35, z: [2.42, 1.63, .84, .05, -.74, -1.53, -2.32], y: .431, av: [3.06, .80, .30], cer: [-3.10, .79, .3555], mk: [[1.95, 1.045], [.50, 1.055], [-.95, 1.055], [-2.25, 1.045]], n: 80 };
export const KULE = [0, 1.60, .12], NAMLU = [0, .41, 1.02], AGIZ = 4.98, GERI = .40; // düğüm yerleri; namlu ağzı yükseliş düğümünde
const iki = x => Array.isArray(x) ? x.flatMap(iki) : [x, ay(x)], inc = (l, m = .50) => [l].flat(9).map(g => incelt(g, DT.v ? m : m * 1.5));
const torba = () => { const g = []; return { g, k: (o, c, ...l) => { for (const x of l.flat(9)) g.push(boya(x, c, o)); } }; };
const yg = z => 1.14 + (3.70 - z) * .2935; // ön üst zırhın yüzeyi

// ---- gövde
function govde() {
  const { g, k } = torba(), K = M.KAM, D = M.DUZ, yd = yg(2.13), ym = yd + .085, ae = -3.62;
  const e = 1.10, w = 1.70;
  k(K, YES, inc([
    lev([[-e, 1.14, 3.70], [e, 1.14, 3.70], [e, yg(3.12), 3.12], [w, yg(3.12), 3.12], [w, yd, 2.13], [-w, yd, 2.13], [-w, yg(3.12), 3.12], [-e, yg(3.12), 3.12]], [0, 1, .3], .05, .014),
    lev([[-e, 1.14, 3.70], [e, 1.14, 3.70], [e, .54, 3.04], [-e, .54, 3.04]], [0, -.6, 1], .05, .014),
    lev([[-w, yd, 2.13], [w, yd, 2.13], [w, yd, -1.40], [-w, yd, -1.40]], [0, 1, 0], .04, .008),
    lev([[-w, yd, -1.40], [w, yd, -1.40], [w, ym, -1.52], [-w, ym, -1.52]], [0, 1, 1], .04, .008),
    lev([[-w, ym, -1.52], [w, ym, -1.52], [w, ym, ae], [-w, ym, ae]], [0, 1, 0], .04, .010),
    lev([[-w, ym, ae], [w, ym, ae], [w, 1.12, ae], [-w, 1.12, ae]], [0, 0, -1], .04, .010),
    iki(lev([[w, 1.12, 3.12], [w, yg(3.12), 3.12], [w, yd, 2.13], [w, yd, -1.40], [w, ym, -1.52], [w, ym, ae], [w, 1.12, ae]], [1, 0, 0], .04, .008)),
    iki(lev([[e, 1.12, 3.12], [w, 1.12, 3.12], [w, yg(3.12), 3.12], [e, yg(3.12), 3.12]], [0, 0, 1], .04, .008))]));
  k(D, YES, inc([
    lev([[-e, .52, 3.02], [e, .52, 3.02], [e, .52, -3.42], [-e, .52, -3.42]], [0, -1, 0], .04, .008),
    lev([[-e, .52, -3.42], [e, .52, -3.42], [e, 1.12, ae], [-e, 1.12, ae]], [0, -.3, -1], .04, .008),
    iki(lev([[e, .52, 3.02], [e, 1.14, 3.70], [e, 1.14, 3.12], [e, 1.12, 3.12], [e, 1.12, ae], [e, .52, -3.42]], [1, 0, 0], .04, .008)),
    iki(lev([[e, 1.12, 3.12], [w, 1.12, 3.12], [w, 1.12, ae], [e, 1.12, ae]], [0, -1, 0], .03, .006))], .6));
  // kaynak dikişleri
  k(D, YES, iki([kaynak([e + .004, yg(3.12) + .006, 3.128], [e + .004, 1.146, 3.69], .010), kaynak([w - .004, yg(3.09), 3.10], [w - .004, yd, 2.14], .010)]), kaynak([-e, 1.142, 3.708], [e, 1.142, 3.708], .012), kaynak([-w, yd + .002, 2.13], [w, yd + .002, 2.13], .009));
  // ön çamurluk: paletin önünü örter, ucunda lastik perde
  k(K, YES, iki([lev([[e + .05, yg(3.12) + .012, 3.10], [1.83, yg(3.12) + .012, 3.10], [1.83, 1.215, 3.52], [e + .05, 1.215, 3.52]], [0, 1, .2], .022, .006), lev([[e + .05, 1.215, 3.52], [1.83, 1.215, 3.52], [1.83, 1.06, 3.74], [e + .05, 1.06, 3.74]], [0, 1, 1], .022, .006), lev([[1.83, yg(3.12) + .012, 3.10], [1.83, 1.215, 3.52], [1.83, 1.06, 3.74], [1.83, 1.02, 3.10]], [1, 0, 0], .018, .005), lev([[e + .05, yg(3.12) + .012, 3.10], [e + .05, 1.215, 3.52], [e + .05, 1.06, 3.74], [e + .05, 1.00, 3.55], [e + .05, 1.10, 3.10]], [-1, 0, 0], .018, .005)]));
  k(M.LAS, LAS, iki(kut(.64, .24, .034, 1.485, .955, 3.728, .004, .06)));
  k(D, CEL, iki(civSira([1.22, 1.052, 3.752], [1.76, 1.052, 3.752], 5, [0, .1, 1], .012, .008)));
  // farlar: çelik yuva, mercek, karartma siperi ve boru koruma
  for (const s of [1, -1]) {
    const x = s * .86, z = 3.30, y = yg(z); k(K, YES, kut(.30, .035, .17, x, y + .025, z, .006, .285), don(kut(.29, .17, .16, 0, 0, 0, .014), x, y + .125, z));
    k(D, KOY, sil(.062, .030, x - .062, y + .130, z + .072, 'z', 14), sil(.062, .030, x + .070, y + .130, z + .072, 'z', 14)); k(M.LAM, [.62, .62, .56], sil(.050, .006, x - .062, y + .130, z + .101, 'z', 14)); k(M.LAM, [.05, .055, .05], sil(.050, .006, x + .070, y + .130, z + .101, 'z', 14)); k(M.LAM, [.42, .13, .015], sil(.026, .045, x + s * .175, y + .11, z + .03, 'z', 10));
    k(D, YES, kut(.14, .008, .05, x + .070, y + .196, z + .105, .002), boru([[x - .20, y, z + .10], [x - .20, y + .20, z + .15], [x - .15, y + .245, z + .15], [x + .15, y + .245, z + .15], [x + .20, y + .20, z + .15], [x + .20, y, z + .10]], .011, 6, 16), cub([x, y + .245, z + .15], [x, y - .01, z + .16], .009, 6), cub([x - .20, y + .19, z + .15], [x - .20, y + .01, z - .10], .010, 6), cub([x + .20, y + .19, z + .15], [x + .20, y + .01, z - .10], .010, 6));
  }
  // çeki kancaları ve halkaları
  k(D, YES, iki([kut(.05, .20, .16, .70, .93, 3.55, .010, -.55), kut(.05, .20, .16, .84, .93, 3.55, .010, -.55), kut(.05, .20, .14, .72, .92, -3.62, .010), kut(.05, .20, .14, .86, .92, -3.62, .010)]));
  k(M.CEL, CEL, iki([halka(.085, .021, .77, .84, 3.66, 'x', 14, 7, PI * 2), cub([.66, .93, 3.60], [.88, .93, 3.60], .024, 10), halka(.085, .021, .79, .85, -3.70, 'x', 14, 7), cub([.68, .92, -3.67], [.90, .92, -3.67], .024, 10)]));
  // ön zırhta yedek baklalar
  for (let i = 0; i < 5; i++) { const z = 3.02, x = (i - 2) * .187, y = yg(z) + .045; if (i === 2) continue; k({ ...M.KOY, kir: .5 }, [.075, .066, .058], don(birlestirH([kut(.165, .05, .52, 0, 0, 0, .010), kut(.10, .03, .20, 0, .035, .13, .006), kut(.10, .03, .20, 0, .035, -.13, .006), kut(.06, .07, .05, 0, .05, 0, .008)]), x, y, z, .285)); }
  k(D, YES, lama([-.52, yg(3.17) + .085, 3.17], [.52, yg(3.17) + .085, 3.17], .012, .05), lama([-.52, yg(2.87) + .085, 2.87], [.52, yg(2.87) + .085, 2.87], .012, .05)); k(D, CEL, iki([civata([.49, yg(3.17) + .09, 3.17], [0, 1, .28], .017, .012), civata([.49, yg(2.87) + .09, 2.87], [0, 1, .28], .017, .012)]));
  // sürücü kapağı ve üç periskop
  const hx = .72, hz = 1.92, hy = yd; k(K, YES, sil(.345, .034, hx, hy - .004, hz, 'y', 26, .33), sil(.285, .032, hx, hy + .030, hz, 'y', 26, .272, .010), kut(.10, .035, .22, hx + .32, hy + .045, hz - .06, .008)); k(D, KOY, boru([[hx - .10, hy + .06, hz + .05], [hx - .10, hy + .10, hz + .05], [hx + .06, hy + .10, hz + .05], [hx + .06, hy + .06, hz + .05]], .010, 6, 10));
  for (const [a, b, r] of [[-.22, 2.27, .32], [0, 2.32, 0], [.22, 2.27, -.32]]) per(k, hx + a, yg(b) + .01, b, -r, 1);
  // güverte: saplamalar, kapaklar, menteşeler
  k(K, YES, sil(.13, .022, -.75, yd - .002, 1.72, 'y', 18), sil(.095, .020, .30, yd - .002, 2.00, 'y', 14)); k(D, CEL, dai(-.75, yd + .018, 1.72, .105, 6), dai(.30, yd + .016, 2.00, .075, 5));
  k(D, YES, iki([kaldir(1.45, yd, 1.95), kaldir(1.45, ym, -3.35)]));
  // motor güvertesi: iki yuvarlak fan, yan emiş panjurları, sökülür kapaklar
  for (const s of [1, -1]) {
    const x = s * .80, z = -2.86, y = ym; k(D, KOY, sil(.47, .006, x, y - .001, z, 'y', 28)); k(K, YES, cember(.47, .52, .040, x, y, z, 30), cember(.075, .0, .045, x, y, z, 14)); k(D, YES, ...[.14, .205, .27, .335, .40].map(r => cember(r, r + .022, .028, x, y + .006, z, 24))); k(D, YES, ...Array.from({ length: 4 }, (_, i) => kut(.94, .016, .022, x, y + .016, z, 0, 0, i * PI / 4 + .2)));
    k(K, YES, kut(.44, .030, .74, x, y + .012, -1.96, .008)); k(D, KOY, kut(.36, .004, .64, x, y + .029, -1.96, 0)); k(D, YES, ...Array.from({ length: 11 }, (_, i) => kut(.37, .010, .050, x, y + .040, -2.25 + i * .058, 0, -.55))); k(D, CEL, civSira([x - s * .20, y + .027, -2.31], [x - s * .20, y + .027, -1.61], 5, [0, 1, 0], .012, .008), civSira([x + s * .20, y + .027, -2.31], [x + s * .20, y + .027, -1.61], 5, [0, 1, 0], .012, .008));
  }
  k(K, YES, kut(.46, .026, .80, 0, ym + .010, -1.98, .008), kut(.46, .026, .72, 0, ym + .010, -2.80, .008), kut(1.30, .026, .22, 0, ym + .010, -3.44, .008)); k(D, YES, kut(.10, .035, .06, -.14, ym + .030, -1.60, .006), kut(.10, .035, .06, .14, ym + .030, -1.60, .006), kut(.10, .035, .06, -.14, ym + .030, -2.42, .006), kut(.10, .035, .06, .14, ym + .030, -2.42, .006)); k(D, CEL, iki([civSira([.20, ym + .022, -2.34], [.20, ym + .022, -1.70], 4, [0, 1, 0], .012, .008), civSira([.20, ym + .022, -3.12], [.20, ym + .022, -2.52], 4, [0, 1, 0], .012, .008), civSira([.58, ym + .022, -3.51], [.10, ym + .022, -3.51], 3, [0, 1, 0], .012, .008)]));
  k(K, YES, iki(sil(.085, .030, 1.42, ym, -1.78, 'y', 16)), iki(sil(.022, .028, 1.42, ym + .030, -1.78, 'y', 8)));
  // çekme halatları: iki uçta göz, aralarda kelepçe
  for (const s of [1, -1]) { const y = yd + .030, a = 1.53; k({ ...M.CEL, kir: .35 }, [.13, .115, .10], halat([[s * a, y, 1.55], [s * (a + .02), y, .7], [s * a, y, -.3], [s * (a + .015), y + .01, -1.30], [s * a, y + .087, -1.62], [s * a, y + .085, -2.5], [s * (a - .05), y + .085, -3.25]], .019, 84)); k(M.CEL, CEL, halka(.055, .017, s * a, y, 1.655, 'y', 12, 6), cub([s * a, y, 1.60], [s * a, y, 1.46], .026, 8), halka(.055, .017, s * (a - .06), y + .085, -3.36, 'y', 12, 6), cub([s * (a - .055), y + .085, -3.31], [s * (a - .05), y + .085, -3.18], .026, 8)); k(D, YES, ...[1.05, -.05, -1.15, -2.05, -2.95].map(z => kut(.085, .050, .035, s * (a + (z < -2.5 ? -.035 : .012)), y + (z < -1.5 ? .092 : .008), z, .008))); }
  // takımlar: kürek, balta, küskü, kriko
  k({ ...M.BEZ, kir: .2 }, TAH, cub([-1.30, yd + .035, 1.62], [-1.30, yd + .035, .62], .017, 8), cub([-1.20, yd + .032, -.10], [-1.20, yd + .032, -.90], .016, 8)); k(M.KOY, KOY, kut(.17, .012, .24, -1.30, yd + .030, .50, .004), kut(.055, .030, .17, -1.17, yd + .030, -.92, .006), cub([1.30, yd + .028, 1.45], [1.30, yd + .028, -.30], .013, 7)); k(D, YES, ...[[-1.30, 1.40], [-1.30, .85], [-1.20, -.25], [-1.20, -.70], [1.30, 1.2], [1.30, .1]].map(([x, z]) => kut(.075, .040, .030, x, yd + .024, z, .006)), kut(.17, .15, .34, 1.27, yd + .075, -.85, .014)); k(M.KOY, KOY, sil(.045, .10, 1.27, yd + .15, -.85, 'y', 10));
  // arka: egzoz ızgaraları, stoplar, çeki kancası, telefon kutusu, dirsekler
  for (const s of [1, -1]) {
    const x = s * .93, y = 1.40, z = ae; k(D, PAS, kut(.92, .40, .05, x, y, z - .010, .010)); k(D, [.010, .009, .008], kut(.82, .31, .01, x, y, z - .036, 0)); k(D, [.085, .056, .038], ...Array.from({ length: 7 }, (_, i) => kut(.82, .010, .070, x, y - .135 + i * .045, z - .055, 0, .5)), ...[-.41, -.14, .14, .41].map(q => kut(.018, .33, .080, x + q, y, z - .050, 0)));
    k(D, YES, kut(.17, .13, .09, s * 1.53, 1.385, z - .045, .010)); k(M.LAM, [.26, .008, .006], sil(.034, .012, s * 1.565, 1.40, z - .102, 'z', 12)); k(M.LAM, [.30, .10, .01], sil(.024, .012, s * 1.49, 1.40, z - .102, 'z', 10)); k(D, YES, kut(.19, .012, .13, s * 1.53, 1.462, z - .055, .003));
    k(K, YES, lev([[s * 1.16, 1.12, ae - .01], [s * 1.80, 1.12, ae - .01], [s * 1.80, .98, ae - .10], [s * 1.16, .98, ae - .10]], [0, .4, -1], .02, .005)); k(M.LAS, LAS, kut(.62, .34, .016, s * 1.485, .80, ae - .115, .004, .05));
  }
  k(D, YES, kut(.30, .26, .06, 0, .86, ae + .075, .014), kut(.22, .30, .13, -.02, 1.40, ae - .065, .014), kut(.23, .02, .15, -.02, 1.56, ae - .070, .005)); k(M.KOY, KOY, sil(.055, .13, 0, .86, ae - .06, 'z', 12), kut(.13, .035, .06, 0, .955, ae - .06, .008), kut(.05, .13, .03, .02, 1.40, ae - .14, .006));
  k(D, CEL, civSira([-.12, .76, ae + .045], [.12, .76, ae + .045], 3, [0, 0, -1], .016, .012), civSira([-.12, .96, ae + .045], [.12, .96, ae + .045], 3, [0, 0, -1], .016, .012));
  // yan etekler: önde üç ağır blok, arkada tırtıklı ince levhalar
  for (const s of [1, -1]) {
    const E = g => s > 0 ? g : ay(g); let i = 0;
    for (const [z0, z1] of [[2.145, 3.075], [1.195, 2.125], [.245, 1.175]]) { const d = (R() - .5) * .012, ust = 1.50, a = 1.760 + d, b = 1.862 + d, kesik = i++ === 0 ? .20 : .012; k(K, YES, E(birlestirH([lev([[b, .74, z0], [b, .74, z1 - kesik], [b, .74 + kesik * 1.1, z1], [b, ust - .03, z1], [b, ust - .03, z0]], [1, 0, 0], .07, .014), lev([[a, ust, z0], [b, ust - .028, z0], [b, ust - .028, z1], [a, ust, z1]], [.3, 1, 0], .02, .006)]))); k(D, YES, E(birlestirH([kut(.035, .06, .13, b - .02, ust + .008, z0 + .18, .008), kut(.035, .06, .13, b - .02, ust + .008, z1 - .18, .008)]))); k(D, CEL, ...[[z0 + .10, 1.40], [z1 - .10, 1.40], [z0 + .10, .86], [z1 - .24, .86]].map(([z, y]) => E(civata([b, y, z], [1, 0, 0], .021, .014)))); }
    for (let j = 0; j < 4; j++) { const z1 = .225 - j * .93, z0 = z1 - .915, x = 1.815 + (R() - .5) * .008, eg = (R() - .5) * .018, alt = j === 3 ? .92 : .82; k(K, YES, E(don(birlestirH([lev([[0, alt, z0], [0, alt, z1], [0, 1.52, z1], [0, 1.52, z0 + (j === 3 ? .02 : 0)]], [1, 0, 0], .014, .004), ...[0, 1, 2].map(q => kut(.022, .030, .86, .008, alt + .13 + q * (1.36 - alt) / 2.6, (z0 + z1) / 2, .008))]), x, 0, 0, 0, 0, eg))); k(D, YES, E(kut(.030, .11, .10, x + .010, 1.50, z1 - .16, .007)), E(kut(.030, .11, .10, x + .010, 1.50, z0 + .16, .007))); k(D, CEL, E(civata([x + .024, 1.50, z1 - .16], [1, 0, 0], .016, .010)), E(civata([x + .024, 1.50, z0 + .16], [1, 0, 0], .016, .010))); }
    k(D, YES, ...[2.9, 1.9, 1.0, 0, -.9, -1.8, -2.7].map(z => E(kut(.12, .035, .05, 1.74, 1.43, z, .006))));
  }
  return g;
}
const birlestirH = l => birlestir(l);
const cember = (r0, r1, h, x, y, z, s) => (r1 > r0 ? torna([[r1, 0], [r1, h - .004], [r1 - .004, h], [r0 + .004, h], [r0, h - .004], [r0, 0]], s, 'y') : sil(r0, h, 0, 0, 0, 'y', s)).translate(x, y, z);
const dai = (x, y, z, r, n) => Array.from({ length: n }, (_, i) => civata([x + Math.cos(i / n * PI * 2) * r, y, z + Math.sin(i / n * PI * 2) * r], [0, 1, 0], .011, .008));
const kaldir = (x, y, z) => boru([[x, y - .01, z - .06], [x, y + .07, z - .055], [x, y + .095, z], [x, y + .07, z + .055], [x, y - .01, z + .06]], .013, 6, 10);
// periskop: çelik yuva, eğik siper, koyu cam
function per(k, x, y, z, ry, b = 1, w = .17) { k(M.DUZ, YES, don(birlestirH([kut(w * b, .085 * b, .085 * b, 0, .042 * b, 0, .008), kut(w * b * 1.04, .012, .115 * b, 0, .088 * b, .012, .004)]), x, y, z, 0, ry)); k(M.CAM, CAM, don(kut(w * b * .80, .048 * b, .006, 0, .048 * b, .0435 * b, 0), x, y, z, 0, ry)); }

// ---- kule (kendi düğümünde: y=0 kule halkası)
function kule() {
  const { g, k } = torba(), K = M.KAM, D = M.DUZ, ty = .72, cev = l => [...l.map(([x, z]) => [x, z]), ...l.slice().reverse().map(([x, z]) => [-x, z])];
  const alt = cev([[.42, 1.12], [1.34, .60], [1.38, -1.00], [1.20, -2.02]]).map(([x, z]) => [x, .085, z]), ust = cev([[.42, 1.04], [1.25, .57], [1.30, -1.00], [1.12, -1.98]]).map(([x, z]) => [x, ty, z]);
  k(D, KOY, sil(1.03, .12, 0, -.03, 0, 'y', 40)); k(K, YES, inc(dolgu(alt, ust, { t: .05, bv: .012, kapak: 1, taban: 1 }), .30));
  // ok ucu ön modüller: iki eğik yüz, uçta keskin kenar
  for (const s of [1, -1]) {
    const E = g => s > 0 ? g : ay(g), n0 = [.40, .37, 2.10], n1 = [1.50, .37, 1.06], u0 = [.40, .715, 1.06], u1 = [1.36, .735, .52], a0 = [.40, .085, 1.42], a1 = [1.46, .085, .62], o1 = [1.50, .37, .44];
    k(K, YES, inc([lev([n0, n1, u1, u0], [.2, 1, .6], .05, .014), lev([n0, n1, a1, a0], [.2, -1, .6], .05, .014), lev([n0, u0, a0], [-1, 0, 0], .04, .010), lev([n1, u1, [1.36, .60, .40], o1], [1, .5, 0], .03, .008), lev([n1, a1, [1.42, .085, .40], o1], [1, -.4, 0], .03, .008)].map(E), .30));
    k(D, YES, E(kaynak([.405, .372, 2.098], [1.495, .372, 1.062], .008))); k(D, CEL, ...[[.55, .85], [1.20, .85], [.55, .18], [1.20, .18]].map(([x, q]) => { const p = x < .8 ? .12 : .82, a = [0, 1, 2].map(i => mix(n0[i], n1[i], p)), b = [0, 1, 2].map(i => mix(u0[i], u1[i], p)); return E(civata([0, 1, 2].map(i => mix(a[i], b[i], q)), [.30, .86, .42], .020, .012)); }));
    // yan kompozit bloklar: aralarında derz
    for (const [z0, z1] of [[-.12, .385], [-.64, -.135]]) k(K, YES, inc(dolgu([[1.30, .085, z0], [1.46, .085, z0], [1.46, .085, z1], [1.30, .085, z1]], [[1.24, .715, z0], [1.385, .70, z0], [1.385, .70, z1], [1.24, .715, z1]], { t: .03, bv: .012 }).map(E), .32)), k(D, CEL, ...[[z0 + .07, .62], [z1 - .07, .62], [z0 + .07, .15], [z1 - .07, .15]].map(([z, y]) => E(civata([mix(1.462, 1.387, (y - .085) / .615), y, z], [1, .1, 0], .018, .012))));
    // sis havanları: 2 sıra 4 boru, öne ve yana açılır
    k(D, YES, E(kut(.05, .26, .50, 1.375, .44, -.95, .010, 0, 0, .06))); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const ac = .55 + i * .22, z = -.76 - i * .125, y = .36 + j * .145, d = [Math.sin(ac) * .88, .30, Math.cos(ac) * .88], a = [1.40, y, z], b = [a[0] + d[0] * .23, a[1] + d[1] * .23, a[2] + d[2] * .23]; k(D, YES, E(cub(a, b, .043, 12))); k(D, KOY, E(cub([a[0] + d[0] * .222, a[1] + d[1] * .222, a[2] + d[2] * .222], [a[0] + d[0] * .232, a[1] + d[1] * .232, a[2] + d[2] * .232], .036, 12)), E(cub([a[0] + d[0] * .08, a[1] + d[1] * .08, a[2] + d[2] * .08], [a[0] + d[0] * .10, a[1] + d[1] * .10, a[2] + d[2] * .10], .047, 12))); }
    // arka yan sandıklar
    k(K, YES, inc(dolgu([[1.22, .15, -1.98], [1.42, .15, -1.90], [1.46, .15, -1.24], [1.32, .15, -1.24]], [[1.14, .66, -1.98], [1.38, .66, -1.90], [1.42, .66, -1.24], [1.26, .66, -1.24]], { t: .02, bv: .012, taban: 1 }).map(E), .32)); k(D, YES, E(kut(.016, .045, .055, 1.435, .56, -1.42, .004)), E(kut(.016, .045, .055, 1.418, .56, -1.74, .004)), E(boru([[1.45, .36, -1.48], [1.485, .36, -1.48], [1.485, .36, -1.66], [1.44, .36, -1.68]], .008, 5, 8)));
    // tutamak ve kaldırma halkası
    k(D, YES, E(kaldir(.92, .69, .80)), E(kaldir(1.02, ty, -1.72)));
  }
  // çatı: kaymaz kaplama levhaları
  k(M.KAY, YES, kut(.62, .008, .72, .52, ty + .004, .42, .002), kut(.50, .008, .34, -.05, ty + .004, -.98, .002));
  // nişancı görüşü: çatıya gömülü zırhlı yuva
  { const x = -.60, z = .82, y = ty - .035; k(K, YES, dolgu([[x - .25, y, z - .30], [x + .23, y, z - .30], [x + .23, y, z + .20], [x - .25, y, z + .20]], [[x - .22, y + .20, z - .27], [x + .20, y + .20, z - .27], [x + .20, y + .20, z + .16], [x - .22, y + .20, z + .16]], { t: .03, bv: .010 })); k(D, KOY, kut(.36, .135, .012, x - .01, y + .105, z + .182, .004, -.20)); k(M.CAM, [.020, .012, .030], kut(.20, .100, .012, x - .075, y + .105, z + .190, .002, -.20)); k(M.CAM, CAM, kut(.09, .100, .012, x + .095, y + .105, z + .190, .002, -.20)); k(D, YES, kut(.44, .016, .10, x - .01, y + .200, z + .19, .005, -.06)); k(D, CEL, dai(x - .01, y + .200, z - .06, .15, 6)); }
  // komutan panoramik görüşü
  { const x = -.42, z = .20, y = ty; k(K, YES, sil(.155, .06, x, y - .01, z, 'y', 22, .145), sil(.115, .17, x, y + .05, z, 'y', 22), don(birlestirH([kut(.29, .27, .26, 0, .135, 0, .040), kut(.30, .018, .30, 0, .275, .02, .006)]), x, y + .215, z, 0, .14)); k(M.CAM, [.022, .012, .032], don(kut(.15, .13, .010, -.03, .150, .131, .002), x, y + .215, z, 0, .14)); k(M.CAM, CAM, don(kut(.05, .10, .010, .092, .150, .131, .002), x, y + .215, z, 0, .14)); k(D, CEL, dai(x, y + .045, z, .134, 8)); }
  // komutan kulesi: sekiz periskop, kapak
  { const x = -.56, z = -.42, y = ty; k(K, YES, sil(.40, .05, x, y - .012, z, 'y', 32, .385), sil(.30, .115, x, y + .03, z, 'y', 28), sil(.275, .045, x, y + .145, z, 'y', 28, .255, .012), sil(.05, .02, x, y + .19, z, 'y', 10)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + PI / 8; per(k, x + Math.sin(a) * .335, y + .03, z + Math.cos(a) * .335, a, 1.05, .165); } k(D, KOY, boru([[x - .08, y + .19, z + .13], [x - .08, y + .225, z + .13], [x + .08, y + .225, z + .13], [x + .08, y + .19, z + .13]], .010, 6, 10), kut(.14, .05, .08, x, y + .165, z - .29, .010)); }
  // doldurucu kapağı ve ray üstünde makineli tüfek
  { const x = .52, z = -.42, y = ty; k(K, YES, sil(.375, .045, x, y - .012, z, 'y', 30, .36), sil(.285, .055, x, y + .03, z, 'y', 26, .265, .014), kut(.18, .045, .09, x, y + .05, z - .31, .010)); k(D, KOY, boru([[x - .08, y + .083, z - .02], [x - .08, y + .12, z - .02], [x + .08, y + .12, z - .02], [x + .08, y + .083, z - .02]], .010, 6, 10)); k(M.KOY, KOY, cember(.335, .358, .028, x, y + .030, z, 30)); per(k, x, y + .03, z + .315, 0, 1.0);
    const mx = x + .02, mz = z + .36, my = y + .30; k(M.KOY, KOY, cub([mx, y + .04, mz], [mx, my - .05, mz], .024, 8), kut(.075, .06, .10, mx, my - .055, mz, .008), kut(.062, .085, .46, mx, my, mz - .03, .008), kut(.050, .035, .30, mx, my + .055, mz - .02, .006), torna([[.024, 0], [.024, .10], [.017, .11], [.015, .56], [.022, .57], [.026, .66], [.012, .66]], 10, 'z').translate(mx, my + .005, mz + .20), cub([mx, my - .025, mz + .20], [mx, my - .025, mz + .46], .009, 6), kut(.030, .10, .035, mx, my - .075, mz - .19, .006, .3), kut(.035, .09, .22, mx, my - .005, mz - .36, .012), kut(.010, .035, .012, mx, my + .09, mz - .12, .002), kut(.010, .045, .012, mx, my + .055, mz + .70, .002)); k(D, YES, kut(.11, .15, .20, mx + .10, my - .055, mz + .02, .008)); k(M.CEL, [.40, .27, .10], ...Array.from({ length: 6 }, (_, i) => cub([mx + .085 - i * .010, my + .025 + Math.sin(i * .6) * .012, mz - .02 + (i % 2) * .002], [mx + .085 - i * .010, my + .025 + Math.sin(i * .6) * .012, mz + .055], .0055, 5))); }
  // patlama panelleri, havalandırma, antenler, rüzgâr ölçer
  k(K, YES, kut(.86, .026, .68, -.50, ty + .012, -1.42, .008), kut(.86, .026, .68, .50, ty + .012, -1.42, .008), sil(.105, .07, .02, ty - .01, -.60, 'y', 20, .085, .02), sil(.09, .045, 1.02, ty - .01, -.35, 'y', 16)); k(D, CEL, iki([civSira([.12, ty + .024, -1.13], [.88, ty + .024, -1.13], 5, [0, 1, 0], .013, .009), civSira([.12, ty + .024, -1.71], [.88, ty + .024, -1.71], 5, [0, 1, 0], .013, .009)]));
  for (const [x, z, h] of [[-.98, -1.80, 2.5], [.98, -1.86, 2.1]]) { k(D, YES, sil(.055, .04, x, ty - .01, z, 'y', 14)); k(M.LAS, LAS, sil(.034, .15, x, ty + .03, z, 'y', 12, .022)); k(M.KOY, KOY, cub([x, ty + .17, z], [x + .02, ty + .17 + h, z - .10], .0075, 5, .0028)); }
  k(D, YES, sil(.035, .04, .10, ty, -1.90, 'y', 12), cub([.10, ty + .03, -1.90], [.10, ty + .52, -1.90], .013, 7), sil(.034, .10, .10, ty + .52, -1.90, 'y', 12, .026), sil(.045, .012, .10, ty + .60, -1.90, 'y', 12));
  // arka sepet: boru çatı, tel örgü, çantalar, bidonlar, sarılı branda
  { const z0 = -2.02, z1 = -2.62, xs = 1.10, y0 = .16, y1 = .60, b = (a, c, r = .013) => cub(a, c, r, 6); k(D, YES, iki([b([xs, y1, z0], [xs, y1, z1]), b([xs, y0, z0], [xs, y0, z1]), b([xs, y0, z1], [xs, y1, z1]), b([xs / 3, y0, z1], [xs / 3, y1, z1], .010), b([xs, y0, (z0 + z1) / 2], [xs, y1, (z0 + z1) / 2], .010), b([xs / 3, y0, z0], [xs / 3, y0, z1], .010)]), b([-xs, y1, z1], [xs, y1, z1]), b([-xs, y0, z1], [xs, y0, z1]), b([-xs, .38, z1], [xs, .38, z1], .009));
    k(D, YES, ...Array.from({ length: 21 }, (_, i) => kut(.006, y1 - y0, .006, -1.0 + i * .10, (y0 + y1) / 2, z1, 0)), ...Array.from({ length: 5 }, (_, i) => kut(2 * xs, .006, .006, 0, y0 + .073 * (i + 1), z1 + .006, 0)), ...Array.from({ length: 9 }, (_, i) => kut(.006, .006, z0 - z1, -1.0 + i * .25, y0, (z0 + z1) / 2, 0)));
    k(M.BEZ, BEZ, topak(.50, .30, .40, -.76, .33, -2.31, .1, 16), topak(.44, .26, .36, -.28, .31, -2.33, -.15, 16), don(torna([[.02, -.48], [.115, -.46], [.125, -.2], [.12, .1], [.125, .3], [.115, .46], [.02, .48]], 14, 'x'), -.42, .60, -2.28, 0, .05)); k(M.BEZ, [.075, .080, .048], topak(.40, .34, .38, .20, .34, -2.32, .3, 16), topak(.34, .22, .30, .20, .60, -2.30, -.4, 14)); k(M.BEZ, [.05, .045, .035], ...[-.75, -.42, -.10].map(x => cember(.128, .134, .03, 0, 0, 0, 14).rotateZ(PI / 2).translate(x, .60, -2.28)));
    for (const x of [.58, .80]) { k(D, YES, kut(.165, .42, .33, x, .37, -2.33, .022)); k(D, YES, kut(.02, .30, .25, x + .080, .36, -2.33, .008), boru([[x, .575, -2.42], [x, .625, -2.40], [x, .625, -2.28], [x, .575, -2.26]], .010, 6, 8), sil(.028, .035, x, .57, -2.21, 'y', 10)); } k(M.KOY, [.10, .085, .055], kut(.22, .17, .34, 1.0 - .005, .255, -2.33, .010)); }
  k(D, YES, iki(boru([[1.36, .30, -.70], [1.43, .30, -.70], [1.43, .30, -.69]], .008, 5, 6)));
  return g;
}

// ---- top: kalkan (yükselir) ve namlu (geri teper)
function kalkan() {
  const { g, k } = torba(), D = M.DUZ, s = [[.37, -.02], [.37, .20], [.27, .50]], ab = s.map(([x, z]) => [x, z]), hal = [...ab, ...ab.slice().reverse().map(([x, z]) => [-x, z])];
  k(M.KAM, YES, inc(dolgu(hal.map(([x, z]) => [x, z > .4 ? -.19 : -.27, z]), hal.map(([x, z]) => [x, z > .4 ? .19 : .27, z]), { t: .05, bv: .016, taban: 1 }), .25)); k(D, YES, torna([[.225, .47], [.225, .55], [.215, .56], [.165, .60], [.165, .47]], 26, 'z'), kaynak([-.25, .195, .503], [.25, .195, .503], .008)); k(M.LAS, [.028, .027, .025], torna([[.172, .57], [.182, .60], [.168, .63], [.180, .66], [.166, .69], [.176, .72], [.150, .74]], 22, 'z', 0));
  k(D, KOY, sil(.040, .05, -.265, .02, .42, 'z', 14), sil(.022, .11, -.265, .02, .42, 'z', 10)); k(D, [.004, .004, .004], sil(.010, .002, -.265, .02, .53, 'z', 8, .010, 0)); k(D, CEL, civSira([.30, .23, .10], [-.30, .23, .10], 5, [0, 1, 0], .016, .010).map(q => q.translate(0, .045, 0)), dai(0, 0, 0, .195, 8).map(q => q.rotateX(PI / 2).translate(0, 0, .562)));
  k(D, YES, iki(kaldir(.30, .27, .08)));
  return g;
}
function namlu() {
  const { g, k } = torba(), K = M.KAM, D = M.DUZ, tz = (pr, s = 26) => torna(pr, s, 'z', .012), z = AGIZ;
  k(K, YES, tz([[.118, .60], [.150, .62], [.150, 1.10], [.144, 1.115], [.144, 1.86], [.112, 1.90]]), tz([[.108, 1.90], [.112, 1.94], [.138, 2.02], [.142, 2.08], [.142, 2.68], [.138, 2.74], [.108, 2.84], [.104, 2.86]], 30), tz([[.104, 2.86], [.108, 2.88], [.106, 3.76], [.098, 3.78]]), tz([[.098, 3.78], [.102, 3.80], [.099, z - .20], [.090, z - .185]]));
  k(D, YES, ...[1.12, 1.84, 2.90, 3.74, 3.82, z - .24].map((q, i) => tz([[.10, q - .018], [(i < 2 ? .152 : .110) - (i === 5 ? .004 : 0), q - .018], [(i < 2 ? .152 : .110) - (i === 5 ? .004 : 0), q + .018], [.10, q + .018]], 24))); k(D, KOY, ...[1.12, 2.90, 3.82].map((q, i) => kut(.05, .030, .03, 0, i ? .114 : .160, q, .005)));
  k({ ...M.KOY, kir: .05 }, [.060, .060, .058], tz([[.088, z - .19], [.092, z - .18], [.092, z - .06], [.098, z - .05], [.098, z - .008], [.090, z], [.0605, z], [.0605, z - .02]], 28)); k({ m: [.95, 0], tur: 0, kir: 0, ao: 1 }, [.0025, .0025, .0025], ic(.060, z - .001, z - .55)); k(D, KOY, kut(.055, .055, .10, 0, .115, z - .09, .008)); k(D, CEL, dai(0, 0, 0, .092, 6).map(q => q.rotateX(PI / 2).translate(0, 0, z - .012)));
  return g;
}
// namlunun içi: içe bakan karanlık boru
const ic = (r, z1, z0) => { const g = torna([[r, z0], [r, z1]], 20, 'z', 0), n = g.attributes.normal, a = g.attributes.position; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); for (let i = 0; i < a.count; i += 3) { const x = a.getX(i + 1), y = a.getY(i + 1), z = a.getZ(i + 1); a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, y, z); } const t = torna([[0, z0], [r, z0]], 20, 'z', 0).rotateY(PI).translate(0, 0, 2 * z0); return birlestir([g, t]); };

// ---- yürüyen takım parçaları (dış yüz +x)
function teker() { const { g, k } = torba(), r = TK.r, s = 22, L = { ...M.LAS, kir: .62, ao: .80 }, C = { ...M.DUZ, kir: .72, ao: .62 }; k(L, LAS, torna([[r - .055, .036], [r, .046], [r, .156], [r - .008, .166], [r - .055, .168]], s, 'x'), torna([[r - .055, -.168], [r, -.156], [r, -.046], [r - .055, -.036]], s, 'x')); k(C, YES, torna([[r - .054, .160], [r - .066, .164], [r - .085, .120], [.185, .098], [.150, .150], [.112, .164]], s, 'x')); k(C, YES, sil(.105, .050, .150, 0, 0, 'x', 14, .080, .008)); k(M.CEL, CEL, sil(.030, .014, .198, 0, 0, 'x', 8)); k({ ...M.CEL, ao: .7, kir: .4 }, CEL, ...Array.from({ length: 8 }, (_, i) => civata([.146, Math.cos(i * PI / 4) * .132, Math.sin(i * PI / 4) * .132], [1, 0, 0], .015, .016))); k(C, [.05, .055, .03], torna([[0, -.150], [r - .054, -.150]], s, 'x'), torna([[r - .055, -.05], [.26, -.02], [.26, .02], [r - .055, .05]], 16, 'x')); return birlestir(g); }
function avara() { const { g, k } = torba(), r = TK.av[2], s = 22, C = { ...M.DUZ, kir: .70, ao: .62 }; k({ ...M.CEL, kir: .5, ao: .75 }, CEL, torna([[r - .05, .045], [r, .05], [r, .156], [r - .006, .163], [r - .05, .165]], s, 'x'), torna([[r - .05, -.165], [r, -.156], [r, -.05], [r - .05, -.045]], s, 'x')); k(C, YES, torna([[r - .048, .158], [r - .07, .110], [.14, .085], [.11, .150], [.0, .156]], s, 'x'), torna([[r - .05, -.05], [.20, -.02], [.20, .02], [r - .05, .05]], 16, 'x'), torna([[0, -.150], [r - .05, -.150]], s, 'x'), ...Array.from({ length: 6 }, (_, i) => kut(.05, .13, .022, .105, .185, 0, 0).rotateX(i * PI / 3))); k(M.CEL, CEL, ...Array.from({ length: 6 }, (_, i) => civata([.150, Math.cos(i * PI / 3 + .5) * .075, Math.sin(i * PI / 3 + .5) * .075], [1, 0, 0], .013, .012))); return birlestir(g); }
function cer() { const { g, k } = torba(), r = TK.cer[2], S = { ...M.CEL, kir: .45, ao: .8 }, C = { ...M.DUZ, kir: .70, ao: .65 }; for (const x of [.245, -.245]) { k(S, CEL, torna([[.225, x - .022], [r - .030, x - .022], [r - .030, x + .022], [.225, x + .022]], 24, 'x')); k(S, CEL, ...Array.from({ length: 12 }, (_, i) => lev([[0, r - .045, -.062], [0, r - .045, .062], [0, r + .028, .020], [0, r + .028, -.020]].map(p => [x + .020, p[1], p[2]]), [1, 0, 0], .040, .004).rotateX((i + .5) * PI / 6))); } k(C, YES, torna([[.235, .262], [.20, .225], [.165, .215], [.15, .275], [.10, .290], [0, .292]], 24, 'x'), torna([[.20, .22], [.17, .10], [.17, -.10], [.20, -.22]].reverse(), 18, 'x'), torna([[0, -.262], [.235, -.262]], 20, 'x')); k(M.CEL, CEL, ...Array.from({ length: 12 }, (_, i) => civata([.262, Math.cos(i * PI / 6) * .262, Math.sin(i * PI / 6) * .262], [1, 0, 0], .012, .012))); return birlestir(g); }
// bakla: x enine, z ilerleme, +y iç yüz (tekerlerin gezdiği yüz)
function bakla() { const { g, k } = torba(), h = .184, S = { ...M.CEL, m: [.50, .7], kir: .55, ao: .85 }; k(S, [.125, .112, .100], kut(.245, .044, .138, .150, 0, 0, .010), kut(.245, .044, .138, -.150, 0, 0, .010), kut(.070, .036, .100, 0, 0, 0, 0)); k(S, [.19, .178, .165], takoz(.056, .082, .100, 0, .059, 0)); k({ ...M.LAS, kir: .60, ao: .9 }, LAS, kut(.200, .032, .116, .152, -.034, 0, .007), kut(.200, .032, .116, -.152, -.034, 0, .007)); for (const s of [1, -1]) { k(S, [.17, .155, .14], kut(.050, .056, .120, s * .300, -.002, h / 2, .010)); k(M.CEL, CEL, civata([s * .325, -.002, h / 2], [s, 0, 0], .014, .010)); } k(S, [.10, .09, .08], cub([-.285, 0, h / 2 - .026], [.285, 0, h / 2 - .026], .017, 4), cub([-.285, 0, h / 2 + .026], [.285, 0, h / 2 + .026], .017, 4)); return birlestir(g); }
function kol() { const { g, k } = torba(), C = { ...M.DUZ, kir: .5, ao: .6 }; k(C, YES, lama([0, 0, 0], [0, 0, -.42], .075, .10, .014), sil(.085, .16, -.09, 0, 0, 'x', 14), sil(.062, .20, -.02, 0, -.42, 'x', 12)); return birlestir(g); }

// ---- palet yolu: çemberlere dıştan teğet kapalı eğri [z, y]; di: tekerlerin düşey kayması
export function yol(di) {
  const C = TK.z.map((z, i) => [z, TK.y + (di ? di[i] : 0), TK.r + .032, 0]); C.push([TK.cer[0], TK.cer[1], TK.cer[2], 1]); for (const [z, y] of TK.mk.slice().reverse()) C.push([z, y, .105, 2]); C.push([TK.av[0], TK.av[1], TK.av[2] + .032, 1]);
  const n = C.length, N = C.map((a, i) => { const b = C[(i + 1) % n], dz = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dz, dy), uz = dz / D, uy = dy / D, p = (a[2] - b[2]) / D, q = Math.sqrt(1 - p * p); return [uz * p - uy * q, uy * p + uz * q]; }), L = [];
  for (let i = 0; i < n; i++) { const c = C[i], a = N[(i + n - 1) % n], b = N[i]; let t0 = Math.atan2(a[1], a[0]), dt = Math.atan2(b[1], b[0]) - t0; while (dt > 2.5) dt -= PI * 2; while (dt < -3.7) dt += PI * 2; const m = Math.max(1, Math.ceil(Math.abs(dt) / .16)); for (let j = 0; j <= m; j++) { const t = t0 + dt * j / m; L.push([c[0] + Math.cos(t) * c[2], c[1] + Math.sin(t) * c[2]]); } const d = C[(i + 1) % n]; if (c[3] === 2 || d[3] === 2) { const p = L[L.length - 1], q = [d[0] + b[0] * d[2], d[1] + b[1] * d[2]], u = Math.abs(q[0] - p[0]); if (u > .5) for (let j = 1; j < 6; j++) { const t = j / 6; L.push([mix(p[0], q[0], t), mix(p[1], q[1], t) - .055 * u / 1.4 * 4 * t * (1 - t)]); } } }
  return L;
}

// ---- uzak görünüş: aynı ölçüler, ayrıntısız
function uzakG() {
  const { g, k } = torba(), K = M.KAM, yd = yg(2.13), ym = yd + .085, a = 3.70, b = -3.62, L0 = [[-1.10, 1.14, a], [1.10, 1.14, a], [1.70, yg(3.12), 3.12], [1.70, yd, 2.13], [-1.70, yd, 2.13], [-1.70, yg(3.12), 3.12]], q = (l, d) => lev(l, d, .02, 0);
  k(K, YES, inc([q(L0, [0, 1, .3]), q([[-1.1, 1.14, a], [1.1, 1.14, a], [1.1, .54, 3.04], [-1.1, .54, 3.04]], [0, -.6, 1]), q([[-1.7, yd, 2.13], [1.7, yd, 2.13], [1.7, ym, -1.5], [-1.7, ym, -1.5]], [0, 1, 0]), q([[-1.7, ym, -1.5], [1.7, ym, -1.5], [1.7, ym, b], [-1.7, ym, b]], [0, 1, 0]), q([[-1.7, ym, b], [1.7, ym, b], [1.7, 1.0, b], [-1.7, 1.0, b]], [0, 0, -1]), kut(2.2, .62, 6.4, 0, .83, -.25, 0), iki([kut(.10, .78, 2.84, 1.80, 1.12, 1.66, 0), kut(.03, .70, 3.70, 1.80, 1.17, -1.64, 0), kut(.66, .02, .60, 1.50, 1.24, 3.40, 0, .35), kut(.30, .17, .16, .86, 1.39, 3.30, 0)])], .7));
  k(M.DUZ, [.012, .011, .010], iki([kut(.82, .31, .02, .93, 1.40, b - .02, 0), sil(.46, .02, .80, ym, -2.86, 'y', 12)]));
  const Y = yol(null), pl = []; for (let i = 0; i < Y.length; i += 2) { const p = Y[i], r = Y[(i + 2) % Y.length < i ? 0 : i + 2] || Y[0], u = Math.hypot(r[0] - p[0], r[1] - p[1]); if (u < 1e-3) continue; const h = .05, nz = (r[1] - p[1]) / u, ny = -(r[0] - p[0]) / u, A0 = [p[0] - nz * h, p[1] - ny * h], B0 = [r[0] - nz * h, r[1] - ny * h]; pl.push(lev([[-.31, A0[1], A0[0]], [.31, A0[1], A0[0]], [.31, B0[1], B0[0]], [-.31, B0[1], B0[0]]], [0, -ny, -nz], .09, 0)); }
  const pt = birlestirH(pl), w = TK.z.map(z => sil(TK.r, .30, 1.325, TK.y, z, 'x', 12, TK.r, 0)); k({ ...M.KOY, kir: .6, ao: .85 }, [.085, .076, .068], pt.clone().translate(TK.x, 0, 0), pt.clone().translate(-TK.x, 0, 0)); k({ ...M.DUZ, kir: .6, ao: .7 }, [.050, .055, .030], iki(w), iki(sil(.30, .30, 1.325, TK.av[1], TK.av[0], 'x', 12, .30, 0)));
  return g;
}
function uzakK() {
  const { g, k } = torba(), K = M.KAM, c = l => [...l, ...l.slice().reverse().map(([x, z]) => [-x, z])], alt = c([[.96, 1.12], [1.44, .55], [1.44, -1.9], [1.10, -2.02]]).map(([x, z]) => [x, .085, z]), ust = c([[.90, 1.02], [1.36, .55], [1.38, -1.9], [1.05, -1.98]]).map(([x, z]) => [x, .72, z]);
  k(M.DUZ, KOY, sil(1.03, .12, 0, -.03, 0, 'y', 14)); k(K, YES, inc(dolgu(alt, ust, { t: .02, bv: 0 }), .6)); for (const s of [1, -1]) { const E = q => s > 0 ? q : ay(q), n0 = [.40, .37, 2.10], n1 = [1.50, .37, 1.06], u0 = [.40, .715, 1.06], u1 = [1.36, .735, .52], a0 = [.40, .085, 1.42], a1 = [1.46, .085, .62]; k(K, YES, inc([lev([n0, n1, u1, u0], [.2, 1, .6], .02, 0), lev([n0, n1, a1, a0], [.2, -1, .6], .02, 0), lev([n0, u0, a0], [-1, 0, 0], .02, 0), lev([n1, u1, a1], [1, 0, 0], .02, 0)].map(E), .7)); }
  k(K, YES, sil(.32, .18, -.56, .72, -.42, 'y', 12), sil(.36, .06, .52, .72, -.42, 'y', 12), kut(.28, .46, .27, -.42, .95, .20, 0), kut(.44, .20, .46, -.60, .78, .80, 0)); k(M.KOY, KOY, kut(.06, .09, .9, .54, 1.02, .10, 0), cub([-.98, .7, -1.8], [-.96, 3.3, -1.9], .010, 3), cub([.98, .7, -1.86], [1, 2.9, -1.96], .010, 3)); k(M.BEZ, BEZ, kut(1.5, .36, .50, -.2, .36, -2.32, 0)); k(M.DUZ, YES, kut(.5, .42, .44, .78, .37, -2.32, 0));
  return g;
}
const uzakN = () => { const { g, k } = torba(); k(M.KAM, YES, kut(.70, .50, .46, 0, 0, .22, 0), torna([[.150, .45], [.148, 1.86], [.112, 1.9], [.142, 2.08], [.142, 2.68], [.106, 2.86], [.099, AGIZ - .05], [.092, AGIZ], [0, AGIZ]], 9, 'z', 0)); return g; };

// ---- şablon yazılar: kule numarası, gövde numarası, küçük uyarılar
let yzM = null; const yaziM = () => yzM ??= (() => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(214,208,190,.92)'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = '900 118px "Arial Narrow",Arial,sans-serif'; x.fillText('2714', 160, 68); x.font = '700 34px Arial,sans-serif'; x.fillText('ÇEKİ', 400, 30); x.fillText('BASMAYIN', 400, 78); x.fillText('YAKIT', 400, 122); x.lineWidth = 9; x.strokeStyle = 'rgba(214,208,190,.92)'; x.strokeRect(30, 150, 92, 76); x.beginPath(); x.moveTo(30, 226); x.lineTo(76, 176); x.lineTo(122, 226); x.stroke();
  const d = x.getImageData(0, 0, 512, 256); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647, z = new Float32Array(33 * 17).map(r), n = (a, b) => { a /= 16; b /= 16; const i = a | 0, j = b | 0, u = a - i, v = b - j, q = (p, w) => z[w * 33 + p]; return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v); }; for (let i = 0; i < 512 * 256; i++) { const e = n(i % 512, i >> 9) * .75 + r() * .35; d.data[i * 4 + 3] *= e > .80 ? .15 : e > .66 ? .6 : 1; } x.putImageData(d, 0, 0); // eskimiş boya
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return probeLitY(t);
})();
import { probeLit as pLit } from './gfx.js';
const probeLitY = t => pLit(new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: 0xb8b8b0 }));
// köşe dört nokta (sol alt, sağ alt, sağ üst, sol üst), doku payı
function etiket(l) { const g = new T.BufferGeometry(), p = [], u = [], n = [], a = new V3(), b = new V3(); for (const [m, sag, yuk, w, h, [u0, v0, u1, v1]] of l) { a.set(...sag).normalize(); b.set(...yuk).normalize(); const N = a.clone().cross(b), q = (i, j) => [0, 1, 2].map(k => m[k] + a.getComponent(k) * i * w / 2 + b.getComponent(k) * j * h / 2 + N.getComponent(k) * .009), A = q(-1, -1), B = q(1, -1), C = q(1, 1), D = q(-1, 1); p.push(...A, ...B, ...C, ...A, ...C, ...D); u.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let i = 0; i < 6; i++) n.push(N.x, N.y, N.z); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g; }
const NO = [.02, .50, .60, .98], ISR = [.04, .08, .26, .44], YK = [.68, .47, .88, .58], BAS = [.60, .63, .96, .77];

// orta uzaklık takımı: pahsız, az dilimli; bakla dört parçadan
function bakla0() { const { g, k } = torba(), h = .184, S = { ...M.CEL, m: [.50, .7], kir: .55, ao: .85 }; k(S, [.125, .112, .100], kut(.56, .044, .138, 0, 0, 0, 0)); k(S, [.19, .178, .165], kut(.040, .080, .060, 0, .055, 0, 0)); k({ ...M.LAS, kir: .60, ao: .9 }, LAS, kut(.200, .030, .116, .152, -.034, 0, 0), kut(.200, .030, .116, -.152, -.034, 0, 0)); k(S, [.17, .155, .14], kut(.050, .056, .120, .300, -.002, h / 2, 0), kut(.050, .056, .120, -.300, -.002, h / 2, 0)); return birlestir(g); }
// ---- ortak ağlar bir kez kurulur
let AG = null; export const agKur = () => AG ??= (() => {
  const gv = birlestir(govde()), kl = birlestir(kule()), kn = birlestir(kalkan()), nm = birlestir(namlu()), bk = bakla(), tk = teker(), av = avara(), cr = cer(); DT.v = 0; const g0 = birlestir(govde()), k0 = birlestir(kule()), n0 = birlestir(kalkan()), m0 = birlestir(namlu()), b0 = bakla0(), t0 = teker(), a0 = avara(), c0 = cer(), kol0 = kol(); DT.v = 1; const ug = birlestir(uzakG()), uk = birlestir(uzakK()), un = birlestir(uzakN()), tasi = (g, v) => g.clone().translate(...v), kN = [KULE[0] + NAMLU[0], KULE[1] + NAMLU[1], KULE[2] + NAMLU[2]];
  // kapanma gölgesi: parçalar yerli yerindeyken hep birlikte pişirilir
  const pal = iki(kut(.62, .92, 6.4, 1.45, .53, 0, 0)), H = [[gv, [0, 0, 0]], [kl, KULE], [kn, kN], [nm, kN], [g0, [0, 0, 0]], [k0, KULE], [n0, kN], [m0, kN], [ug, [0, 0, 0]], [uk, KULE], [un, kN]]; for (const [g, v] of H) g.translate(...v); pisir(H.map(h => h[0]), [gv, kl, kn, nm, ...pal]); for (const [g, v] of H) g.translate(-v[0], -v[1], -v[2]);
  const e1 = etiket([[[-.02, .98, 3.522], [1, 0, 0], [0, .672, .74], .46, .18, NO], [[.02, 1.135, -3.624], [-1, 0, 0], [0, 1, 0], .40, .15, NO], [[-1.42, yg(2.13) + .085, -1.98], [-1, 0, 0], [0, 0, 1], .22, .07, YK], [[1.42, yg(2.13) + .085, -1.98], [-1, 0, 0], [0, 0, 1], .22, .07, YK]]);
  const yn = (s) => [s * 1.0, 0, 0], e2 = etiket([[[1.440, .40, -1.57], [-.10, 0, -1], [-.075, 1, 0], .52, .21, NO], [[-1.440, .40, -1.57], [-.10, 0, 1], [.075, 1, 0], .52, .21, NO], [[-.50, .745, -1.42], [1, 0, 0], [0, 0, -1], .40, .10, BAS]]);
  return { gv: [gv, g0], kl: [kl, k0], kn: [kn, n0], nm: [nm, m0], ug, uk, un, e1, e2, bk: [bk, b0], tk: [tk, t0], av: [av, a0], cr: [cr, c0], kol: kol0 };
})();

// ---- yürüyen takımın dizilişi: her bakla iki pimin arasına oturur
const KS = new T.Vector3(), mt = (a, i, x, y, z, c, s, t) => { i *= 16; a[i] = t; a[i + 1] = a[i + 2] = a[i + 3] = 0; a[i + 4] = 0; a[i + 5] = c; a[i + 6] = s; a[i + 7] = 0; a[i + 8] = 0; a[i + 9] = -s * t; a[i + 10] = c * t; a[i + 11] = 0; a[i + 12] = x; a[i + 13] = y; a[i + 14] = z; a[i + 15] = 1; };
function diz(m) {
  const N = TK.n, nw = TK.z.length, kl = m.ko.instanceMatrix.array, av = m.av.instanceMatrix.array, cr = m.cr.instanceMatrix.array;
  for (let k = 0; k < 2; k++) {
    const b = m.bk[k].instanceMatrix.array, w = m.te[k].instanceMatrix.array, s = k ? -1 : 1, x = s * TK.x, S = m.S[k], di = m.di[k], L = yol(di), n = L.length, U = [0]; for (let i = 0; i < n; i++) { const a = L[i], c = L[(i + 1) % n]; U.push(U[i] + Math.hypot(c[0] - a[0], c[1] - a[1])); }
    const p = U[n] / N, f = ((S % p) + p) % p; let j = 0, pz = 0, py = 0, ca = 0, en = 9; const at = u => { if (u >= U[n]) { u -= U[n]; j = 0; } while (j < n - 1 && U[j + 1] < u) j++; const a = L[j], c = L[(j + 1) % n], q = (u - U[j]) / (U[j + 1] - U[j] || 1); KS.set(0, a[1] + (c[1] - a[1]) * q, a[0] + (c[0] - a[0]) * q); };
    at(f); pz = KS.z; py = KS.y; for (let i = 0; i < N; i++) { at(f + (i + 1) * p); const dz = KS.z - pz, dy = KS.y - py, u = Math.hypot(dz, dy) || 1, uz = dz / u, uy = dy / u, o = i * 16; b[o] = -1; b[o + 1] = b[o + 2] = b[o + 3] = 0; b[o + 4] = 0; b[o + 5] = -uz; b[o + 6] = uy; b[o + 7] = 0; b[o + 8] = 0; b[o + 9] = uy; b[o + 10] = uz; b[o + 11] = 0; const mz = (pz + KS.z) / 2, my = (py + KS.y) / 2; b[o + 12] = x; b[o + 13] = my; b[o + 14] = mz; b[o + 15] = 1; const ez = Math.abs(my - TK.cer[1]) + (mz > TK.cer[0] ? 9 : 0); if (ez < en) { en = ez; ca = Math.atan2(mz - TK.cer[0], my - TK.cer[1]) - PI / 12; } pz = KS.z; py = KS.y; }
    for (let i = 0; i < nw; i++) { const a = S / TK.r + i * 1.3, y = TK.y + di[i]; mt(w, i, x, y, TK.z[i], Math.cos(a), Math.sin(a), s); const dy = -.16 + di[i], u = Math.hypot(dy, .39); mt(kl, k * nw + i, s * 1.20, TK.y + .16, TK.z[i] + .39, .39 / u, dy / u, 1); }
    mt(cr, k, x, TK.cer[1], TK.cer[0], Math.cos(ca), Math.sin(ca), s); const a = S / TK.av[2]; mt(av, k, x, TK.av[1], TK.av[0], Math.cos(a), Math.sin(a), s);
  }
  for (const q of [...m.bk, ...m.te, m.ko, m.av, m.cr]) q.instanceMatrix.needsUpdate = true;
}

// ---- araç: tasit() ile aynı düzen, kule ve top ayrı düğümde
export function tankKur(i, P, temas) {
  const A = agKur(), mm = malzeme(), o = new T.Group(), g = new T.Group(), kule = new T.Group(), top = new T.Group(), boru_ = new T.Group(), yk = [], uk = [], hep = [], iki_ = []; o.add(g); if (temas) o.add(temas(P)); kule.position.set(...KULE); top.position.set(...NAMLU); g.add(kule); kule.add(top); top.add(boru_);
  const ag = (geo, kap, l, golge = true) => { const m = new T.Mesh(geo[1] || geo, mm); if (geo[1]) iki_.push([m, geo]); m.castShadow = golge; m.receiveShadow = true; kap.add(m); l.push(m); hep.push(m); return m; }; ag(A.gv, g, yk); ag(A.kl, kule, yk); ag(A.kn, top, yk); ag(A.nm, boru_, yk); ag(A.ug, g, uk); ag(A.uk, kule, uk); ag(A.un, boru_, uk);
  for (const [e, kap] of [[A.e1, g], [A.e2, kule]]) { const m = new T.Mesh(e, yaziM()); m.receiveShadow = true; m.renderOrder = 1; kap.add(m); yk.push(m); }
  const cok = (geo, n, y = 0) => { const m = new T.InstancedMesh(geo[1] || geo, mm, n); if (geo[1]) iki_.push([m, geo, y]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); o.add(m); yk.push(m); hep.push(m); return m; }, nw = TK.z.length;
  const d = new T.Group(), m = { o, g, tk: [], d, P, t: 'tank', kule, top, boru: boru_, S: [0, 0], di: [new Float32Array(nw), new Float32Array(nw)], bk: [cok(A.bk, TK.n, 1), cok(A.bk, TK.n, -1)], te: [cok(A.tk, nw, 1), cok(A.tk, nw, -1)], ko: cok(A.kol, nw * 2), av: cok(A.av, 2), cr: cok(A.cr, 2), yk: null, ay: 0, diz() { diz(m); }, yakin(k, u, yan) { if (!m.oz) m.lod(k, u, yan); }, /* oyunda ayrıntıyı kameraya göre tank-oyun.js seçer */ lod(k, u = 99, yan = 0) { k = !!k; const y = k && u < (m.ay ? 9 : 7.5) ? yan < 0 ? -1 : 1 : 0; if (y !== m.ay) { m.ay = y; for (const [q, a, s] of iki_) q.geometry = a[y && (!s || s === y) ? 0 : 1]; } /* yan: bakanın bulunduğu yan (+1 sol, -1 sağ) */ if (k === m.yk) return; m.yk = k; for (const q of yk) q.visible = k; for (const q of uk) q.visible = !k; }, yandi() { const y = malzeme(1); for (const q of hep) q.material = y; for (const q of yk) if (q.material === yzM) q.visible = false, q.scale.setScalar(0); } };
  diz(m); m.yakin(true); return m;
}