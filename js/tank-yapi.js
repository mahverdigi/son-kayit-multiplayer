// Tankın yapı taşları: pahlı levha, döküm parça, cıvata, kaynak; boya malzemesi ve köşelere pişirilen kapanma gölgesi.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { probeLit } from './gfx.js';
export const V3 = T.Vector3, PI = Math.PI, mix = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), yum = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let sd = 11; export const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
// ---- ham ağ: p konum, n normal, k kenar (boyanın sıyrıldığı yer)
const ham = () => ({ p: [], n: [], k: [] }), A = new V3(), Bv = new V3(), C = new V3();
const geo = o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('kn', new T.Float32BufferAttribute(o.k, 1)); return g; };
// yüz: köşeler hangi sırada gelirse gelsin dışa bakar; N: köşe normalleri (yoksa düz yüz)
function yuz(o, l, d, k = 0, N = null, ucg = null) {
  A.set(0, 0, 0); for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; A.x += (a[1] - b[1]) * (a[2] + b[2]); A.y += (a[2] - b[2]) * (a[0] + b[0]); A.z += (a[0] - b[0]) * (a[1] + b[1]); } const u = A.length(); if (u < 1e-10) return; A.divideScalar(u); const ters = A.x * d[0] + A.y * d[1] + A.z * d[2] < 0; if (ters) A.negate(); const n = [A.x, A.y, A.z];
  const T3 = ucg || Array.from({ length: l.length - 2 }, (_, i) => [0, i + 1, i + 2]); for (const [a, b, c] of T3) for (const i of ters ? [a, c, b] : [a, b, c]) { o.p.push(...l[i]); o.n.push(...(N ? N[i] : n)); o.k.push(Array.isArray(k) ? k[i] : k); }
}
// ayrıntı: 1 yakın (birkaç adım), 0 orta (pahsız, az dilimli)
export const DT = { v: 1 };
export const don = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
// pahlı kutu
export function kut(w, h, d, x = 0, y = 0, z = 0, bv = .006, rx = 0, ry = 0, rz = 0) {
  const a = [w / 2, h / 2, d / 2], b = DT.v ? Math.min(w, h, d) < .032 ? 0 : Math.min(bv, w * .32, h * .32, d * .32) : bv < .012 ? 0 : bv, o = ham(), S = [-1, 1]; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, m = (i + 2) % 3; for (const s of S) { const P = (u, v) => { const q = [0, 0, 0]; q[i] = s * a[i]; q[j] = u * (a[j] - b); q[m] = v * (a[m] - b); return q; }, n = [0, 0, 0]; n[i] = s; yuz(o, [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], n); if (b > 0) for (const t of S) { const E = (yan, v) => { const q = [0, 0, 0]; q[i] = s * (yan ? a[i] - b : a[i]); q[j] = t * (yan ? a[j] : a[j] - b); q[m] = v * (a[m] - b); return q; }, e = [0, 0, 0]; e[i] = s; e[j] = t; yuz(o, [E(0, -1), E(0, 1), E(1, 1), E(1, -1)], e, 1); } } }
  if (b > 0) for (const s of S) for (const t of S) for (const u of S) yuz(o, [[s * a[0], t * (a[1] - b), u * (a[2] - b)], [s * (a[0] - b), t * a[1], u * (a[2] - b)], [s * (a[0] - b), t * (a[1] - b), u * a[2]]], [s, t, u], 1);
  return don(geo(o), x, y, z, rx, ry, rz);
}
// üstü daralan kutu (diş, takoz): a üst/alt en oranı, c üst/alt boy oranı
export const takoz = (w, h, d, x, y, z, a = .4, c = .35) => { const g = kut(w, h, d, 0, 0, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * a, p.getY(i), p.getZ(i) * c); g.computeVertexNormals(); return g.translate(x, y, z); };
// zırh levhası: düzlemdeki köşeleri verilir, dis yönüne bakar, içeri t kadar kalındır, dış kenarı pahlıdır
export function lev(l, dis, t = .04, bv = .010) {
  const o = ham(), n = l.length, N = new V3(); for (let i = 0; i < n; i++) { const a = l[i], b = l[(i + 1) % n]; N.x += (a[1] - b[1]) * (a[2] + b[2]); N.y += (a[2] - b[2]) * (a[0] + b[0]); N.z += (a[0] - b[0]) * (a[1] + b[1]); } N.normalize(); if (N.x * dis[0] + N.y * dis[1] + N.z * dis[2] < 0) { N.negate(); l = l.slice().reverse(); }
  const P = l.map(p => new V3(...p)), ic = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], e1 = p.clone().sub(a).normalize(), e2 = b.clone().sub(p).normalize(), m1 = N.clone().cross(e1), m2 = N.clone().cross(e2), m = m1.clone().add(m2).normalize(), c = Math.max(.35, m.dot(m1)); return p.clone().addScaledVector(m, bv / c); }), ar = v => [v.x, v.y, v.z], d = [N.x, N.y, N.z];
  const u = P[1].clone().sub(P[0]).normalize(), v = N.clone().cross(u), t2 = ic.map(p => new T.Vector2(p.dot(u), p.dot(v))), ucg = n > 4 ? T.ShapeUtils.triangulateShape(t2, []) : null; yuz(o, ic.map(ar), d, 0, null, ucg);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = P[i].clone().addScaledVector(N, -bv), b = P[j].clone().addScaledVector(N, -bv), e = P[j].clone().sub(P[i]).normalize(), y = e.clone().cross(N); yuz(o, [ar(ic[i]), ar(ic[j]), ar(b), ar(a)], ar(y.clone().add(N)), 1); if (t > bv) yuz(o, [ar(a), ar(b), ar(P[j].clone().addScaledVector(N, -t)), ar(P[i].clone().addScaledVector(N, -t))], ar(y), .15); }
  return geo(o);
}
// iki halka arasındaki yan levhalar (alttan üste) ve üst kapak
export function dolgu(alt, ust, { t = .05, bv = .010, kapak = 1, taban = 0 } = {}) { const n = alt.length, l = [], m = [0, 0, 0]; for (const p of [...alt, ...ust]) for (let i = 0; i < 3; i++) m[i] += p[i] / (2 * n); for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [alt[i], alt[j], ust[j], ust[i]], o = [0, 1, 2].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4 - m[k]); l.push(lev(q, o, t, bv)); } if (kapak) l.push(lev(ust, [0, 1, 0], t, bv)); if (taban) l.push(lev(alt, [0, -1, 0], t, bv)); return l; }
// torna: pr = [[yarıçap, boy], ...]; ek ekseni boyunca. Kısa kademeler pah sayılır
export function torna(pr, s = 16, ek = 'y', kE = .022) { if (!DT.v) s = Math.max(5, Math.ceil(s * .62));
  const o = ham(); for (let i = 0; i < pr.length - 1; i++) { const [r0, a0] = pr[i], [r1, a1] = pr[i + 1], u = Math.hypot(r1 - r0, a1 - a0); if (u < 1e-7) continue; const nr = (a1 - a0) / u, na = -(r1 - r0) / u, k = u < kE ? 1 : 0; for (let j = 0; j < s; j++) { const t0 = j / s * PI * 2, t1 = (j + 1) / s * PI * 2, P = (r, a, t) => [Math.cos(t) * r, a, Math.sin(t) * r], Nn = t => [Math.cos(t) * nr, na, Math.sin(t) * nr], tm = (t0 + t1) / 2, l = [P(r0, a0, t0), P(r0, a0, t1), P(r1, a1, t1), P(r1, a1, t0)], N = [Nn(t0), Nn(t1), Nn(t1), Nn(t0)], d = Nn(tm); if (r0 < 1e-6) yuz(o, [l[0], l[2], l[3]], d, k, [d, N[2], N[3]]); else if (r1 < 1e-6) yuz(o, [l[0], l[1], l[2]], d, k, [N[0], N[1], d]); else yuz(o, l, d, k, N); } }
  const g = geo(o); return ek === 'z' ? g.rotateX(PI / 2) : ek === 'x' ? g.rotateZ(-PI / 2) : g;
}
// pahlı silindir: tabanı (x,y,z), boyu ek yönünde
export const sil = (r, l, x, y, z, ek = 'y', s = 16, r2 = r, b = Math.min(.005, l * .25, r * .3)) => torna([[0, 0], [r - b, 0], [r, b], [r2, l - b], [r2 - b, l], [0, l]], s, ek).translate(x, y, z);
const yon = (g, a, b) => { const q = new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), C.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); return g.applyQuaternion(q).translate(...a); };
export const cub = (a, b, r, s = 8, r2 = r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return yon(torna([[0, 0], [r, 0], [r2, l], [0, l]], s, 'y', 0), a, b); };
export const lama = (a, b, w, d, bv = .004) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return yon(kut(w, l, d, 0, l / 2, 0, bv), a, b); };
export const boru = (l, r, s = 7, n = 0) => { if (!DT.v) { s = 3; n = (n || l.length * 5) >> 1; } else s = Math.min(s, 5); const g = new T.TubeGeometry(new T.CatmullRomCurve3(l.map(p => new V3(...p)), false, 'catmullrom', .5), n || l.length * 5, r, s).toNonIndexed(); g.deleteAttribute('uv'); g.setAttribute('kn', new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };
// bükülmüş çelik halat: damarları gerçekten kabarık
export const halat = (l, r, n) => { const c = new T.CatmullRomCurve3(l.map(p => new V3(...p)), false, 'catmullrom', .5), u = c.getLength(), S = (n || Math.round(u / .035)) >> (DT.v ? 0 : 2), s = DT.v ? 8 : 4, F = c.computeFrenetFrames(S), o = ham(), q = [], m = []; for (let i = 0; i <= S; i++) { const p = c.getPointAt(i / S), w = i / S * u / .16 * PI * 2; q.push([]); m.push([]); for (let j = 0; j < s; j++) { const t = j / s * PI * 2, e = 1 + .13 * Math.cos(t * 5 - w); A.copy(F.normals[i]).multiplyScalar(Math.cos(t)).addScaledVector(F.binormals[i], Math.sin(t)); m[i].push([A.x, A.y, A.z]); q[i].push([p.x + A.x * r * e, p.y + A.y * r * e, p.z + A.z * r * e]); } } for (let i = 0; i < S; i++) for (let j = 0; j < s; j++) { const k = (j + 1) % s; yuz(o, [q[i][j], q[i][k], q[i + 1][k], q[i + 1][j]], m[i][j], 0, [m[i][j], m[i][k], m[i + 1][k], m[i + 1][j]]); } return geo(o); };
export const halka = (r, w, x, y, z, ek = 'y', s = 20, t = 6, ac = PI * 2) => { if (!DT.v) { s = 8; t = 4; } const g = new T.TorusGeometry(r, w, t, s, ac).toNonIndexed(); g.deleteAttribute('uv'); if (ek === 'y') g.rotateX(PI / 2); else if (ek === 'x') g.rotateY(PI / 2); g.setAttribute('kn', new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g.translate(x, y, z); };
// altıgen cıvata başı; n: baktığı yön
export const civata = (p, n, r = .013, h = .010) => yon(torna(DT.v ? [[r, 0], [r * .92, h], [0, h]] : [[r * 1.1, 0], [0, h * 1.1]], 6, 'y'), p, [p[0] + n[0], p[1] + n[1], p[2] + n[2]]);
export const civSira = (a, b, k, n, r, h) => Array.from({ length: k }, (_, i) => { const q = k > 1 ? i / (k - 1) : 0; return civata([0, 1, 2].map(j => mix(a[j], b[j], q)), n, r, h); });
// kaynak dikişi: balık pulu gibi üst üste binen küçük kabartılar
export function kaynak(a, b, r = .010) { const u = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = DT.v ? Math.max(2, Math.round(u / .055)) : 1, o = ham(), s = 4, q = [], m = [], e = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), f = Math.abs(e.y) < .9 ? new V3(0, 1, 0) : new V3(1, 0, 0), x = f.clone().cross(e).normalize(), y = e.clone().cross(x); for (let i = 0; i <= n; i++) { const t = i / n, w = r * (i % 2 ? 1 : .72) * (.85 + R() * .3); q.push([]); m.push([]); for (let j = 0; j < s; j++) { const c = j / s * PI * 2; A.copy(x).multiplyScalar(Math.cos(c)).addScaledVector(y, Math.sin(c)); m[i].push([A.x, A.y, A.z]); q[i].push([mix(a[0], b[0], t) + A.x * w, mix(a[1], b[1], t) + A.y * w, mix(a[2], b[2], t) + A.z * w]); } } for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) { const k = (j + 1) % s; yuz(o, [q[i][j], q[i][k], q[i + 1][k], q[i + 1][j]], m[i][j], 0, [m[i][j], m[i][k], m[i + 1][k], m[i + 1][j]]); } return geo(o); }
// üç eksende ezilebilen küre (torba, çanta)
export const topak = (w, h, d, x, y, z, ry = 0, s = 12) => { if (!DT.v) s = 8; const g = new T.SphereGeometry(1, s, s * .7 | 0).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal; g.deleteAttribute('uv'); for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.abs(v) ** .62, a = f(p.getX(i)), b = f(p.getY(i)), c = f(p.getZ(i)), bz = 1 + .05 * Math.sin(a * 7 + c * 5) + .04 * Math.sin(b * 9 + a * 4); p.setXYZ(i, a * w / 2 * bz, b * h / 2 * bz, c * d / 2 * bz); A.set(n.getX(i) / w, n.getY(i) / h, n.getZ(i) / d).normalize(); n.setXYZ(i, A.x, A.y, A.z); } g.setAttribute('kn', new T.BufferAttribute(new Float32Array(p.count), 1)); return don(g, x, y, z, 0, ry); };
// öteki yan: x ters çevrilir, üçgen yönü düzeltilir
export const ay = g0 => { const g = g0.clone(); for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, r = a.array; if (s === 3 && k !== 'color') for (let i = 0; i < r.length; i += 3) r[i] = -r[i]; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < s; j++) { const e = r[(i + 1) * s + j]; r[(i + 1) * s + j] = r[(i + 2) * s + j]; r[(i + 2) * s + j] = e; } } return g; };

// ---- boya: c renk, m [pürüz, metal], tur 1 kamuflaj, .8 düz mat boya, .6 kaymaz kaplama, 0 boyasız; kir: toz ve çamur payı (sayı ya da 'y': yüksekliğe göre)
export const M = { KAM: { m: [.72, 0], tur: 1 }, DUZ: { m: [.72, 0], tur: .8 }, KAY: { m: [.90, 0], tur: .6 }, CEL: { m: [.42, .85], tur: 0 }, KOY: { m: [.58, .55], tur: 0 }, LAS: { m: [.90, 0], tur: 0 }, BEZ: { m: [.97, 0], tur: 0 }, CAM: { m: [.06, .25], tur: 0, kir: .02 }, LAM: { m: [.16, .1], tur: 0, kir: .08 } };
export function boya(g, c, o = M.KAM) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3), u = new Float32Array(n * 2), e = new Float32Array(n * 4), k = g.attributes.kn, p = g.attributes.position; for (let i = 0; i < n; i++) { const y = p.getY(i) + (o.y0 || 0); a.set(c, i * 3); u[i * 2] = o.m[0]; u[i * 2 + 1] = o.m[1]; e[i * 4] = o.ao ?? 1; e[i * 4 + 1] = o.kn ?? (k ? k.getX(i) : 0); e[i * 4 + 2] = o.tur; e[i * 4 + 3] = typeof o.kir === 'number' ? o.kir : (1 - yum(.45, 1.75, y)) * .85 + .06; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setAttribute('ek', new T.BufferAttribute(e, 4)); g.deleteAttribute('kn'); return g;
}
export const birlestir = l => mergeGeometries(l);
// uzun üçgenler bölünür ki kapanma gölgesi yüzeyin ortasında da okunsun
export function incelt(g, mx) {
  const N = Object.keys(g.attributes), S = N.map(k => g.attributes[k].itemSize), W = S.reduce((a, b) => a + b, 0), n = g.attributes.position.count, src = N.map(k => g.attributes[k].array), out = [], m2 = mx * mx, oku = i => { const v = new Float32Array(W); let o = 0; for (let j = 0; j < N.length; j++) for (let q = 0; q < S[j]; q++) v[o++] = src[j][i * S[j] + q]; return v; }, ip = N.indexOf('position'); let po = 0; for (let j = 0; j < ip; j++) po += S[j]; const u = (a, b) => (a[po] - b[po]) ** 2 + (a[po + 1] - b[po + 1]) ** 2 + (a[po + 2] - b[po + 2]) ** 2, or = (a, b) => a.map((q, i) => (q + b[i]) / 2), L = [];
  for (let i = 0; i < n; i += 3) { L.push([oku(i), oku(i + 1), oku(i + 2)]); while (L.length) { const [a, b, c] = L.pop(), x = u(a, b), y = u(b, c), z = u(c, a), e = Math.max(x, y, z); if (e <= m2) { out.push(a, b, c); continue; } if (e === x) { const m = or(a, b); L.push([a, m, c], [m, b, c]); } else if (e === y) { const m = or(b, c); L.push([a, b, m], [a, m, c]); } else { const m = or(c, a); L.push([a, b, m], [m, b, c]); } } }
  const r = new T.BufferGeometry(); let o = 0; N.forEach((k, j) => { const s = S[j], a = new Float32Array(out.length * s); for (let i = 0; i < out.length; i++) for (let q = 0; q < s; q++) a[i * s + q] = out[i][o + q]; o += s; r.setAttribute(k, new T.BufferAttribute(a, s)); }); return r;
}
// kapanma gölgesi: gövde küçük küplere yazılır, her köşeden yarım küreye bakılıp açıklık ölçülür
const YON = (() => { const l = []; for (let i = 0; i < 15; i++) { const y = 1 - (i + .5) / 15, r = Math.sqrt(1 - y * y), a = i * 2.39996; l.push([Math.cos(a) * r, y, Math.sin(a) * r]); } return l; })();
export function pisir(hedef, engel, { h = .05, yer = 0, x0 = -2.2, y0 = -.1, z0 = -4.6, w = 88, hh = 70, d = 230 } = {}) {
  const V = new Uint8Array(w * hh * d), koy = (x, y, z) => { const i = (x - x0) / h | 0, j = (y - y0) / h | 0, k = (z - z0) / h | 0; if (i >= 0 && j >= 0 && k >= 0 && i < w && j < hh && k < d) V[(k * hh + j) * w + i] = 1; };
  for (const g of engel) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) { const ax = p[i], ay_ = p[i + 1], az = p[i + 2], bx = p[i + 3] - ax, by = p[i + 4] - ay_, bz = p[i + 5] - az, cx = p[i + 6] - ax, cy = p[i + 7] - ay_, cz = p[i + 8] - az, n = Math.min(60, Math.ceil(Math.max(Math.hypot(bx, by, bz), Math.hypot(cx, cy, cz)) / (h * .8))) || 1; for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) koy(ax + bx * u / n + cx * v / n, ay_ + by * u / n + cy * v / n, az + bz * u / n + cz * v / n); } }
  const AD = [1.3, 2.4, 4, 6.5, 10, 15], AG = [1, 1, .85, .62, .4, .22], n = new V3(), t = new V3(), b = new V3(), M0 = new Map(); for (const g of hedef) { const P = g.attributes.position, N = g.attributes.normal, E = g.attributes.ek; for (let i = 0; i < P.count; i++) {
    n.fromBufferAttribute(N, i); const x = P.getX(i), y = P.getY(i), z = P.getZ(i), key = Math.round(x * 40) + ',' + Math.round(y * 40) + ',' + Math.round(z * 40) + ',' + Math.round(n.x * 3) + Math.round(n.y * 3) + Math.round(n.z * 3); let s = M0.get(key); if (s === undefined) { t.set(Math.abs(n.y) > .9 ? 1 : 0, Math.abs(n.y) > .9 ? 0 : 1, 0).cross(n).normalize(); b.copy(n).cross(t); let kp = 0, top = 0; const X = x + n.x * h * 1.1, Y = y + n.y * h * 1.1, Z = z + n.z * h * 1.1; for (const [a, c, e] of YON) { const dx = t.x * a + n.x * c + b.x * e, dy = t.y * a + n.y * c + b.y * e, dz = t.z * a + n.z * c + b.z * e, ag = .35 + c; top += ag; for (let q = 0; q < 6; q++) { const u = AD[q] * h, Yq = Y + dy * u, i1 = (X + dx * u - x0) / h | 0, j1 = (Yq - y0) / h | 0, k1 = (Z + dz * u - z0) / h | 0; if (Yq < yer || (i1 >= 0 && j1 >= 0 && k1 >= 0 && i1 < w && j1 < hh && k1 < d && V[(k1 * hh + j1) * w + i1])) { kp += ag * AG[q]; break; } } } s = cl(1 - kp / top * 1.12, .06, 1); M0.set(key, s); } E.setX(i, E.getX(i) * s); } }
}
// ---- malzeme: kamuflaj, solma, kir akıntısı, kenar sıyrığı, toz ve kabarık çamur; hepsi hesapla
const mT = []; export const malzeme = (yanik = 0) => mT[yanik] ??= (() => {
  const m = probeLit(new T.MeshStandardMaterial({ color: yanik ? new T.Color(.20, .175, .16) : 0xffffff, roughness: 1, metalness: 1, vertexColors: true, envMapIntensity: .95 }), sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ek;varying vec3 vR,vOn;varying vec2 vMt;varying vec4 vEk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vOn=normal;vMt=uv;vEk=ek;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vR,vOn;varying vec2 vMt;varying vec4 vEk;uniform highp sampler2D uNz;float tkR,tkM,tkH,tkA;
float ab(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
vec3 tkB(vec3 n,vec3 p,float h){vec3 x=dFdx(p),y=dFdy(p),a=cross(y,n),b=cross(n,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 an=abs(vOn);vec2 q=an.y>.62?vR.xz:an.x>an.z?vR.zy+vec2(1.7,9.):vR.xy+vec2(5.3,3.);float fw=length(fwidth(q)),y1=1.-smoothstep(.004,.020,fw),y2=1.-smoothstep(.0012,.0055,fw);
vec2 q2=mat2(.80,.60,-.60,.80)*q;float n1=ab(q2*1.3+3.)*.75+ab(q*3.1+7.)*.25,n2=ab(q2*4.3+11.)*.62+ab(q*9.7+2.)*.38,n3=mix(.5,ab(q*24.+5.),y1),n4=mix(.5,ab(q*95.),y2),tur=vEk.z,by=step(.5,tur);vec3 c=diffuseColor.rgb;tkA=vEk.x;
if(tur>.9){vec2 w0=vec2(vR.z+vR.x*.62,vR.y*1.25+vR.x*.40),w=vec2(ab(w0*1.35+7.),ab(w0*1.35+31.))*1.15;float a=ab(w0*.66+w*.62+3.)*.72+ab(w0*2.1+w+17.)*.28,b=ab(w0*.60-w*.60+51.)*.72+ab(w0*1.9+w+77.)*.28,e=(n3-.5)*.018;c=mix(c,vec3(.078,.050,.029),smoothstep(.545,.560,a+e));c=mix(c,vec3(.017,.019,.017),smoothstep(.590,.605,b+e));}
if(tur>.5&&tur<.7){c*=.80+.40*n4;}
c*=mix(1.,.76+.42*(n1*.55+n2*.45),by);c=mix(c,c*1.25+.012,by*clamp(vOn.y,0.,1.)*.45*n1);
float ak=by*smoothstep(.60,.95,ab(vec2(q.x*12.,q.y*.9+4.)))*(1.-an.y)*(.35+.65*n1);c=mix(c,vec3(.070,.054,.038),ak*.40);
float ch=smoothstep(.55,.66,vEk.y*.40+n3*.30+n2*.26)*step(.05,vEk.y)*by,ck=by*smoothstep(.83,.90,n3*.62+n2*.38)*smoothstep(.45,.62,n1)*.6;
vec3 as=mix(vec3(.050,.040,.032),vec3(.200,.190,.178),smoothstep(.60,.74,vEk.y*.40+n3*.30+n4*.10+n2*.20));c=mix(c,as,max(ch,ck*.7));
float mt=max(vMt.y*(1.-by),ch*.70),rf=mix(vMt.x+(n3-.5)*.14*by,.46,ch*.8);if(tur<.5&&vMt.y>.4){c*=.62+.72*n2*(.6+.8*n3);rf+=(n2-.5)*.30;}
float kr=vEk.w,ust=clamp(vOn.y,0.,1.),oy=(1.-vEk.x),tz=clamp((.03+.10*ust)*(.15+1.5*n1*(.4+n2))+kr*(.10+.58*n2)*(.55+.45*n3)+oy*(.04+.22*ust)*by,0.,.88)*step(.001,kr);
float cm=smoothstep(.70,.86,kr*.62+n1*.14+n2*.22+n3*.14+n4*.06-.04)*step(.12,kr);vec3 tR=vec3(.205,.168,.118)*(.80+.36*n3);c=mix(c,tR,tz);c=mix(c,vec3(.108,.080,.052)*(.70+.60*n3),cm*.88);
tkR=clamp(mix(mix(rf,.94,min(1.,tz*1.3)),.86,cm),.045,1.);tkM=mt*(1.-min(1.,tz*1.2))*(1.-cm);tkH=(n4*.00042*(tur>.5&&tur<.7?3.2:1.)+n3*.00038)*by+cm*(.0012+n3*.0010+n4*.0008)-ch*.0007+(1.-by)*n4*.00020;diffuseColor.rgb=c*mix(1.,.30+.70*vEk.x,.62)*diffuse;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tkR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=tkM;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=tkB(normal,-vViewPosition,tkH);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vEk.x;reflectedLight.indirectSpecular*=vEk.x*vEk.x;reflectedLight.directDiffuse*=.45+.55*vEk.x;reflectedLight.directSpecular*=vEk.x;');
  }); m.customProgramCacheKey = () => 'tankboya'; return m;
})();
