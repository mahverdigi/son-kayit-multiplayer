// Zemine göre ayak sesi ve taşıt motoru. Sesler açılışta hesapla çizilir, dosya inmez.
// Ayak: her adım tek vuruştur; her zeminin tınısı başkadır, yürüme ile koşma da ayrılır.
export const ZEMIN = ['beton', 'fayans', 'toprak', 'cakil', 'ot', 'ahsap', 'metal'];
const R = Math.random, rnd = (a, b) => a + R() * (b - a), PI2 = Math.PI * 2;
// süzülmüş gürültü: at saniyede başlar, t sönme süresi, f/q süzgeç, atk yumuşak giriş
function gur(x, sr, at, t, g, f, q, atk = 0) {
  const s = at * sr | 0, m = Math.min(x.length - s, t * 6 * sr | 0), F = Math.min(f, sr * .42), w = PI2 * F / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, b = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, k = Math.exp(-1 / (t * sr)), n = g * Math.sqrt(sr * q / (F * 3.2)), A = atk * sr;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, e = n; for (let i = 0; i < m; i++) { const v = R() * 2 - 1, y = b * (v - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[s + i] += y * e * (i < A ? i / A : 1); e *= k; }
}
// çınlama: vurulan şeyin kendi sesi
function cin(x, sr, at, f, t, g) { const s = at * sr | 0, m = Math.min(x.length - s, t * 7 * sr | 0), k = Math.exp(-1 / (t * sr)), w = PI2 * f / sr, A = Math.min(.0025, .35 / f) * sr; let e = g; for (let i = 0; i < m; i++) { x[s + i] += Math.sin(w * i) * e * (i < A ? i / A : 1); e *= k; } }
// iki kademeli alçak geçiren: tizi keser
function kis(x, sr, f) { for (let p = 0; p < 2; p++) { const k = 1 - Math.exp(-PI2 * f / sr); let l = 0; for (let i = 0; i < x.length; i++) x[i] = l += (x[i] - l) * k; } return x; }
// gerçek ayak kaydı, kalınlaştırılmış; ilk vuruştan sonra söner
function kayit(x, sr, src, g, hiz, f, son) { if (!src) return; const y = new Float32Array(x.length), k = Math.exp(-1 / (son * sr)); let e = g, m = 1e-6; for (const v of src) m = Math.max(m, Math.abs(v)); for (let i = 0; i < y.length; i++) { const p = i * hiz, j = p | 0; if (j + 1 >= src.length) break; y[i] = (src[j] + (src[j + 1] - src[j]) * (p - j)) / m * e; if (i > .016 * sr) e *= k; } kis(y, sr, f); for (let i = 0; i < x.length; i++) x[i] += y[i]; }
// bot topuğu: kalından daha kalına inen vuruş
function topuk(x, sr, f1, f2, t, g) { const m = Math.min(x.length, t * 7 * sr | 0), k = Math.exp(-1 / (t * sr)), A = .003 * sr; let e = g, w = 0; for (let i = 0; i < m; i++) { w += PI2 * (f1 + (f2 - f1) * Math.exp(-i / (.012 * sr))) / sr; x[i] += Math.sin(w) * e * (i < A ? i / A : 1); e *= k; } }
const surt = (x, sr, f, t, g, q = .55) => gur(x, sr, .008, t, g, f, q, .020); // tabanın sürtünmesi
// ince zeminlerin kaydı ve vuruşu
function katE(x, src, g, lp, at = 0, sr = 1) { if (!src) return; const s = at * sr | 0; let l = 0; for (let i = 0; i < src.length && s + i < x.length; i++) { l += (src[i] - l) * lp; x[s + i] += l * g; } }
function kat(x, src, g, lp, sr, son = .045) { if (!src) return; let l = 0, l2 = 0; const k = Math.exp(-1 / (son * sr)); let e = g; for (let i = 0; i < src.length && i < x.length; i++) { l += (src[i] - l) * lp; l2 += (l - l2) * lp; x[i] += l2 * e; if (i > .012 * sr) e *= k; } }
function taban(x, sr, f, t, g) { cin(x, sr, 0, f, t, g); gur(x, sr, 0, t * .55, g * .55, f * 2.6, .6, .002); }
const surtD = (x, sr, f, t, g, q = .55) => gur(x, sr, .010, t, g, f, q, .022);
// Zemin başına ses, kullanıcının dinleyip seçtiği. İlk sayı çizim yolu: 0 topuk ve burun ayrı, 1 tek vuruş, 2 kalın bot (sonda tiz sınırı)
const CIZ = {
  beton: [2, (x, sr, k) => { kayit(x, sr, k, .6, rnd(.50, .60), 420, .045); topuk(x, sr, 60, 105, .038, .62); gur(x, sr, .004, .060, .42, 1300, .5, .025); gur(x, sr, .030, .055, .22, 2100, .5, .045); }, 2300],
  fayans: [0, (x, sr, k, d) => { katE(x, k, .5, .9); gur(x, sr, 0, .004, 1, 4300, .9); cin(x, sr, 0, rnd(1250, 1450), .012, .34); cin(x, sr, 0, 108, .022, .45); gur(x, sr, d, .005, .6, 5200, 1); cin(x, sr, d, rnd(1600, 1800), .010, .2); }],
  toprak: [1, (x, sr, k) => { kat(x, k, .35, .16, sr); taban(x, sr, rnd(66, 78), .034, .46); gur(x, sr, 0, .034, .62, 300, .7, .003); surtD(x, sr, 760, .044, .50); }],
  cakil: [1, (x, sr, k) => { kat(x, k, .15, .2, sr); taban(x, sr, 80, .026, .20); surtD(x, sr, 2300, .045, .46); for (let i = 0; i < 90; i++) { const u = R(); gur(x, sr, .004 + u * .11, rnd(.003, .008), rnd(.09, .26) * (1 - u * .75), rnd(1300, 4200), 1.1, .001); } }],
  ot: [1, (x, sr, k) => { kat(x, k, .14, .12, sr); taban(x, sr, 70, .028, .22); gur(x, sr, 0, .055, .50, 2900, .5, .020); gur(x, sr, .020, .060, .32, 4600, .5, .045); }],
  ahsap: [2, (x, sr, k) => { kayit(x, sr, k, 1.1, rnd(.50, .58), 520, .050); topuk(x, sr, 62, 118, .044, .85); gur(x, sr, 0, .036, .55, 230, .6, .004); surt(x, sr, 420, .050, .36); }, 1000],
  metal: [1, (x, sr, k) => { const p = rnd(.95, 1.05); kat(x, k, .55, .50, sr, .03); for (const [f, t, g] of [[172, .034, .34], [318, .046, .44], [492, .042, .34], [728, .024, .16]]) cin(x, sr, 0, f * p, t, g); gur(x, sr, 0, .009, .75, 1900, .6, .0015); surtD(x, sr, 2400, .026, .24); }]
};
// kulağa eşit gelsin: en gür 50 ms ölçü alınır, tepe 1'i aşmaz. Botta hafif doyurma var, telefonda da duyulsun
function esitle(x, sr) { const w = sr * .05 | 0; let mx = 0, pk = 1e-6; for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i])); for (let i = 0; i < x.length; i += w) { let q = 0; for (let j = i; j < Math.min(x.length, i + w); j++) q += x[j] * x[j]; mx = Math.max(mx, Math.sqrt(q / w)); } const k = 1 / Math.max(pk, mx / .20), z = sr * .03; for (let i = 0; i < x.length; i++) x[i] *= k * Math.min(1, (x.length - i) / z); return x; }
function esitleBot(x, sr) { let pk = 1e-6; for (const v of x) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] / pk * 2.4); const w = sr * .05 | 0; let mx = 0; pk = 1e-6; for (const v of x) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < x.length; i += w) { let q = 0; for (let j = i; j < Math.min(x.length, i + w); j++) q += x[j] * x[j]; mx = Math.max(mx, Math.sqrt(q / w)); } const k = 1 / Math.max(pk, mx / .26), z = sr * .03; for (let i = 0; i < x.length; i++) x[i] *= k * Math.min(1, (x.length - i) / z); return x; }
export const adimCiz = (z, kos, sr, kay) => { const [y, c, f] = CIZ[z], x = new Float32Array(sr * (y === 1 ? .34 : .36) | 0); c(x, sr, kay, y ? 0 : kos ? rnd(.036, .050) : rnd(.078, .098)); if (y === 2) { if (kos) topuk(x, sr, 70, 150, .030, .35); return esitleBot(kis(x, sr, f * (kos ? 1.1 : 1)), sr); } if (kos) y ? cin(x, sr, 0, 74, .026, .20) : cin(x, sr, 0, 62, .034, .55); return esitle(x, sr); };
export const ADIM_N = 4;
// ---- motor: silindirler tek tek ateşler, döngü eksiz döner. tok: yük altındaki kalın ses
export const MOTOR_F = 40;
export function motorCiz(sr, tok, vurus) {
  const N = 48, n = Math.round(sr * N / MOTOR_F), x = new Float32Array(n), SI = [1, .84, .95, .78], ek = (i, v) => { x[(i % n + n) % n] += v; };
  for (let c = 0; c < N; c++) {
    const at = (c + rnd(-.03, .03)) / N * n | 0, g = SI[c % 4] * rnd(.9, 1.1);
    for (const [f, t, a] of tok ? [[62, .024, 1], [118, .017, .85], [205, .012, .6], [390, .008, .34], [760, .005, .2]] : [[58, .020, 1], [104, .014, .6], [230, .008, .3]]) { const m = t * 6 * sr | 0, w = PI2 * f / sr, k = Math.exp(-1 / (t * sr)); let e = a * g; for (let i = 0; i < m; i++) { ek(at + i, Math.sin(w * i) * e); e *= k; } }
    let l = 0, e = vurus * g * (tok ? 1.2 : 1); const m = .012 * sr | 0, k = Math.exp(-1 / (.0022 * sr)); for (let i = 0; i < m; i++) { const v = R() * 2 - 1; l += (v - l) * .45; ek(at + i, (v - l) * e); e *= k; }
  }
  let q = 0; for (const v of x) q += v * v; const k = .22 / Math.sqrt(q / n); for (let i = 0; i < n; i++) x[i] = Math.tanh(x[i] * k * 1.6) / 1.3; return x;
}
// vites: hıza göre devir çıkar, vites değişince düşer. u: hızın en çok hıza oranı
const UST = [.20, .42, .68, 9], ALT = [-1, .14, .34, .58];
export function devir(m, u, gaz) { m.g ??= 0; if (u > UST[m.g]) { m.g++; m.sus = .22; } else if (u < ALT[m.g]) m.g--; const t = m.g === 3 ? 1.02 : UST[m.g]; return u < .02 ? .20 + gaz * .34 : Math.min(1, .30 + .66 * u / t); }