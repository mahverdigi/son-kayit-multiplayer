// Merminin gerçek uçuşu: namlu hızı, hava direnci, düşüş, uçuş süresi. Yolundaki duvara, insana, araca kare kare bakılır.
import * as T from 'three';
import * as Snd from './sound.js'; import { kutuIsin } from './kutu.js';
const V3 = T.Vector3, g0 = 9.81, cl = (v, a, b) => Math.max(a, Math.min(b, v)), UP = new V3(0, 1, 0);
// v: namlu hızı m/sn, k: hava direnci 1/m, etk: etkili menzil, mx: merminin düşene kadar gidebildiği en uzak yer, gz: sabit nişan uzaklığı, sz: nişangâhın ayarlanabildiği uzaklık, del: delme gücü
export const BAL = {
  pistol: { v: 360, k: .0024, etk: 50, mx: 600, gz: 25, sz: 100, del: .35 },
  smg: { v: 400, k: .0022, etk: 150, mx: 800, gz: 50, sz: 250, del: .45 },
  keles: { v: 715, k: .00165, etk: 400, mx: 1500, gz: 100, sz: 600, del: 1 },
  piyade: { v: 800, k: .00105, etk: 700, mx: 2200, gz: 100, sz: 900, del: 1.3 },
  sniper: { v: 880, k: .0008, etk: 1000, mx: 3000, gz: 100, sz: 1500, del: 1.9 },
  shotgun: { v: 400, k: .009, etk: 40, mx: 250, gz: 25, sz: 40, del: .2 }
};
// x metrede kaç metre düşer, kaç saniyede varır, hızı ne olur
export const dusus = (b, x) => { const q = 2 * b.k * x; return g0 / (4 * b.k * b.k * b.v * b.v) * (Math.exp(q) - 1 - q); };
export const sure = (b, x) => (Math.exp(b.k * x) - 1) / (b.k * b.v), hiz = (b, x) => b.v * Math.exp(-b.k * x);
let X = null; const L = [], p1 = new V3(), d1 = new V3(), ac = new V3(), e1 = new V3();
export function kur(x) { X = x; }
export const temizle = () => { L.length = 0; };
export const ucan = () => L.length;
// namluyu z metreye göre yukarı kaldırır
export function sifirla(d, b, z) { const a = dusus(b, z) / z, y = Math.asin(cl(d.y, -1, 1)) + a, h = Math.hypot(d.x, d.z) || 1e-6, c = Math.cos(y) / h; return d.set(d.x * c, Math.sin(y), d.z * c); }
// uzun ışın: zemin hesabı düz yerde 150 m'de bittiği için parça parça sorulur
export function uzIsin(W, o, d, mx) { const q = o.clone(); for (let t = 0; t < mx; t += 90) { const w = W.ray(q, d, Math.min(90, mx - t)); if (w) { w.t += t; return w; } q.addScaledVector(d, 90); } return null; }
// S: aynı atışın ortak bilgisi; iz: ışıklı mermi
export function at(o, d, w, S, dmg, iz) { const b = BAL[w]; L.push({ p: o.clone(), v: d.clone().multiplyScalar(b.v), b, w, S, dmg, iz, gu: 1, x: 0, o: o.clone(), yk: null, haric: S.haric, t: 0 }); if (L.length > 260) L.shift(); const m = L[L.length - 1]; if (!git(m, 1 / 60)) L.splice(L.indexOf(m), 1); }
export function adim(dt) { for (let i = L.length - 1; i >= 0; i--) { const m = L[i]; if (!m) continue; if (!git(m, dt)) { const j = L.indexOf(m); if (j >= 0) L.splice(j, 1); } } }
const yakinMi = (e, o, d, mx, r) => { const p = e.o.position, x = p.x - o.x, y = p.y + .9 - o.y, z = p.z - o.z, t = cl(x * d.x + y * d.y + z * d.z, 0, mx), a = x - d.x * t, b = y - d.y * t, c = z - d.z * t; return a * a + b * b + c * c < r * r; };
function git(m, dt) {
  const G = X.G, W = G.W; let kal = dt, tur = 0; m.t += dt;
  while (kal > 1e-5 && tur++ < 40) {
    const h = Math.min(kal, 1 / 60), hz = m.v.length(); if (hz < 45 || m.x > m.b.mx || m.p.y < -60) return false;
    ac.copy(m.v).multiplyScalar(-m.b.k * hz); ac.y -= g0; d1.copy(m.v).multiplyScalar(h).addScaledVector(ac, h * h / 2); const l = d1.length(), d = d1.clone().divideScalar(l || 1); p1.copy(m.p);
    const r = parca(m, p1.clone(), d, l); if (r === 0) { if (m.iz && G.fx.izci) G.fx.izci(m.p, d, .02); return false; }
    const pay = r / l; if (m.S.duy) duyur(m, p1, d, r); m.p.copy(p1).addScaledVector(d, r); m.x += r; m.v.addScaledVector(ac, h * pay); kal -= h * Math.max(.02, pay);
    if (m.iz && m.x > 6) G.fx.izci?.(m.p, d, Math.min(dt, .04));
  }
  return true;
}
// bir parçalık yol: vurduğu yere kadar gider. 0: mermi bitti, yoksa ilerlediği yol
function parca(m, o, d, l) {
  const G = X.G; let w = isin1(G.W, o, d, l); { const h = hedefIsin(G, o, d, w ? w.t : l); if (h) { hedefVur(h, m, d); if (m.b.del < .3) return 0; m.gu *= .9; } } const mx = w ? w.t : l; let b = null;
  for (const e of G.A) { if (e.st === 'down' && !e.yara || e === m.son || !yakinMi(e, o, d, mx, 2.3)) continue; const h = e.hit(o, d, mx); if (h && (!b || h.t < b.t)) b = h; }
  for (const t of G.tg) { const h = t.hit(o, d, mx); if (h && (!b || h.t < b.t)) b = h; }
  if (G.ac) { const a = X.arac(o, d, b ? b.t : mx, m), s = X.sandik(o, d, Math.min(a ? a.t : 1e9, b ? b.t : 1e9, mx + (w?.b.sd ? .5 : 0)));
    if (s) { X.sandikVur(s, m, d); return 0; }
    if (a) { const g = X.aracVur(a, m, d); if (g <= 0) return 0; m.gu *= g; m.v.multiplyScalar(.75 + .25 * g); return a.t + .012; } }
  if (b) { X.vur(b, m, d); return 0; }
  if (!w) return l; if (w.b.sd) return 0;
  X.duvar(w, m, d); // ince tahta: tüfek mermisi deler, gücünün bir kısmı kalır
  if (/wood|crate|dolap/.test(w.b.m || '') && m.b.del >= 1 && m.gu > .35) { const q = w.p.clone().addScaledVector(d, .16), r = G.W.ray(q, e1.copy(d).negate(), .15); if (r && r.b === w.b && !W_ic(G.W, q)) { const k = .16 - r.t; m.gu *= cl(1 - k * 3.4 / m.b.del, .25, .9); m.v.multiplyScalar(.85); return w.t + k + .01; } }
  return 0;
}
// oyuncunun çevresindeki engel penceresinin (380 m) dışına çıkan mermi kendi çevresine bakar
export function isin1(W, o, d, l) {
  W.pkGec = 1; let w = W.ray(o, d, l); W.pkGec = 0; const K = W.K; if (!K?.yakinKutu || (Math.abs(o.x - W.px) < 330 && Math.abs(o.z - W.pz) < 330)) return w;
  let t = w ? w.t : l, h = null; for (const b of K.yakinKutu(o.x + d.x * l / 2, o.z + d.z * l / 2, l / 2 + 34)) { if (b.pk || o.y + Math.min(0, d.y) * l > b.b[1]) continue; let n; if (b.ht) { const q = b.ht, x = o.x - q.x, z = o.z - q.z; n = kutuIsin(q.P, x * q.c - z * q.s, o.y - q.y, x * q.s + z * q.c, d.x * q.c - d.z * q.s, d.y, d.x * q.s + d.z * q.c, t); if (n < 0) continue; } else { const ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9), a = (b.a[0] - o.x) * ix, c = (b.b[0] - o.x) * ix, e = (b.a[1] - o.y) * iy, f = (b.b[1] - o.y) * iy, g = (b.a[2] - o.z) * iz, i = (b.b[2] - o.z) * iz; n = Math.max(Math.min(a, c), Math.min(e, f), Math.min(g, i)); if (!(n > 1e-3 && n < t && n < Math.min(Math.max(a, c), Math.max(e, f), Math.max(g, i)))) continue; } if (n < t) { t = n; h = b; } }
  return h ? { t, b: h, n: d.clone().negate(), p: o.clone().addScaledVector(d, t) } : w;
}
// ---- atış alanındaki insan biçimli hedefler: delik kalır, puan ve uzaklık yazılır
const SIL = [[-.24, .45], [.24, .45], [.26, 1.25], [.1, 1.35], [.13, 1.62], [0, 1.72], [-.13, 1.62], [-.1, 1.35], [-.26, 1.25]], icte = (x, y) => { let c = false; for (let i = 0, j = 8; i < 9; j = i++) { const [a, b] = SIL[i], [e, f] = SIL[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) c = !c; } return c; };
export function hedefIsin(G, o, d, mx) { let r = null; for (const h of G.map?.L.hedefler || []) { const nx = h.s, nz = h.c, k = d.x * nx + d.z * nz; if (Math.abs(k) < .05) continue; const t = ((h.x - o.x) * nx + (h.z - o.z) * nz + (k < 0 ? .026 : -.004)) / k; if (t < .01 || t > (r ? r.t : mx)) continue; const X1 = o.x + d.x * t - h.x, Z1 = o.z + d.z * t - h.z, u = X1 * h.c - Z1 * h.s, y = o.y + d.y * t - h.y; if (Math.abs(u) < .3 && icte(u, y)) r = { t, h, u, y, p: new V3(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t), n: new V3(nx, 0, nz).multiplyScalar(k < 0 ? 1 : -1) }; } return r; }
function hedefVur(h, m, d) { const G = X.G, r = Math.hypot(h.u, h.y - .98), p = r < .04 ? 10 : r < .1 ? 9 : r < .17 ? 8 : h.y > 1.35 ? 9 : 6, uz = h.p.distanceTo(X.cam.position); G.fx.decal(h.p, h.n, m.w === 'shotgun' ? .045 : .075, 0); G.fx.kirinti(h.p, h.n, 5, 2.2, [.42, .34, .20], .006, .8); const g = cl(1.1 - uz / 300, .3, 1), at = Math.min(2, uz / 343); Snd.play('i_wood', { g: .8 * g, r: 1.3 + Math.random() * .2, at, wet: .3 }); (h.h.iz ??= []).push([h.u, h.y]); m.S.hdf = (m.S.hdf || 0) + 1; X.isaret(p >= 9 ? 1 : 0); X.yazi(`${p} puan, ${Math.round(uz)} m`); }
const W_ic = (W, q) => !!(W.ter && q.y < W.gy(q.x, q.z));
// yanından geçtiği düşman çatırtıyı duyar: siner, ateşin geldiği yönü anlar
function duyur(m, o, d, l) { for (const e of X.G.E) { if (e.dead || m.yk?.has(e) || !yakinMi(e, o, d, l, 3.2)) continue; (m.yk ??= new Set()).add(e); if (m.x < 3 && e.o.position.distanceTo(o) < 2.5) continue; const s = m.v.length() > 343 ? 1 : .55; X.siyrik(e, m, s); } }
// ---- isabet sesi: uzaktaysa ses hızıyla döner
export function vurusSesi(d, z, kask) { const g = cl(1.15 - d / 420, .34, 1), at = Math.min(2.6, d / 343); Snd.play('i_body', { g: g * 1.05, r: z === 'bas' ? 1.25 : .92 + Math.random() * .2, at, wet: d > 60 ? .5 : .15 }); if (kask) { Snd.play('i_metal', { g: g * .5, r: 1.5, at }); } if (d > 25) Snd.burst(z === 'bas' ? 1500 : 900, 1.1, .05, g * .4, { at, f2: 260, wet: .3 }); }
// ---- nişan uzaklığı: bakılan yerin ya da nişanın üstündeki düşmanın uzaklığı
export function uzaklik(o, d, mx, G) { let t = null; const w = uzIsin(G.W, o, d, mx); if (w) t = w.t; for (const e of G.A) { if (e.dead || !e.vis || (e.mate && !e.dusman)) continue; e1.copy(e.o.position).sub(o); e1.y += 1.15; const a = e1.dot(d); if (a > 4 && a < mx && (t === null || a < t + 3) && Math.sqrt(Math.max(0, e1.lengthSq() - a * a)) < Math.max(1.1, a * .018)) t = a; } return t; }
