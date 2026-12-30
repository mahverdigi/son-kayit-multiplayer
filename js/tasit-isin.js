// Mermi, taşıtın görünen üçgenlerine çarpar: tekerlek arası, kabin altı ve pencere boşluğu gerçekten boştur.
import * as T from 'three';
import { agParca } from './tasit.js';
const V3 = T.Vector3, ON = new Map(), BOY = 6;
export const GOVDE = 1, CAM = 2, IC = 4, TEKER = 8; // tür; tekerleğin sırası n alanında
// ---- üçgen ağacı
function kur(t) {
  const { b, i, c, w, P } = agParca(t), par = [], ekle = (g, tur, n, dx = 0, dy = 0, dz = 0) => { if (!g) return; const p = g.attributes.position.array, q = g.index?.array, m = q ? q.length : p.length / 3; par.push([p, q, m / 3 | 0, tur, n, dx, dy, dz]); };
  ekle(b, GOVDE, 0); ekle(i, IC, 0); ekle(c, CAM, 0); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z], n) => ekle(w, TEKER, n, x * (P.tx ?? P.W / 2 - .125), P.r, P.zo + z * P.wb / 2));
  const N = par.reduce((s, q) => s + q[2], 0), V = new Float32Array(N * 9), K = new Uint8Array(N), S = new Uint8Array(N), C = new Float32Array(N * 3), I = new Uint32Array(N); let k = 0;
  for (const [p, q, n, tur, sn, dx, dy, dz] of par) for (let a = 0; a < n; a++, k++) { for (let j = 0; j < 3; j++) { const v = (q ? q[a * 3 + j] : a * 3 + j) * 3, o = k * 9 + j * 3; V[o] = p[v] + dx; V[o + 1] = p[v + 1] + dy; V[o + 2] = p[v + 2] + dz; } for (let j = 0; j < 3; j++) C[k * 3 + j] = (V[k * 9 + j] + V[k * 9 + 3 + j] + V[k * 9 + 6 + j]) / 3; K[k] = tur; S[k] = sn; I[k] = k; }
  const D = [], A = []; // kutu sınırları ve [ilk, adet | -sağ çocuk]
  const yap = (a, n) => { const me = A.length / 2, o = me * 6; A.push(0, 0); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, c0 = [1e9, 1e9, 1e9], c1 = [-1e9, -1e9, -1e9]; for (let q = a; q < a + n; q++) { const v = I[q] * 9; for (let j = 0; j < 9; j += 3) { const x = V[v + j], y = V[v + j + 1], z = V[v + j + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } for (let j = 0; j < 3; j++) { const u = C[I[q] * 3 + j]; if (u < c0[j]) c0[j] = u; if (u > c1[j]) c1[j] = u; } }
    D[o] = x0; D[o + 1] = y0; D[o + 2] = z0; D[o + 3] = x1; D[o + 4] = y1; D[o + 5] = z1; const e = c1.map((v, j) => v - c0[j]), ax = e[0] > e[1] ? (e[0] > e[2] ? 0 : 2) : e[1] > e[2] ? 1 : 2; if (n <= BOY || e[ax] < 1e-5) { A[me * 2] = a; A[me * 2 + 1] = n; return; }
    const m = (c0[ax] + c1[ax]) / 2; let i0 = a, i1 = a + n - 1; while (i0 <= i1) { if (C[I[i0] * 3 + ax] < m) i0++; else { const s = I[i0]; I[i0] = I[i1]; I[i1--] = s; } } let l = i0 - a; if (l < 1 || l >= n) l = n >> 1; yap(a, l); A[me * 2 + 1] = -(A.length / 2); yap(a + l, n - l); };
  if (N) yap(0, N); return { V, K, S, I, D: new Float32Array(D), A: new Int32Array(A), N, P };
}
export const ag = t => { let a = ON.get(t); if (!a) ON.set(t, a = kur(t)); return a; };
export const hazir = t => ON.has(t);
// ışın taşıtın kendi eksenlerinde; tur: bakılacak türler. En yakın üçgen
const YG = new Int32Array(96);
export function isin(t, ox, oy, oz, dx, dy, dz, mx, tur = 15) {
  const { V, K, S, I, D, A, N } = ag(t); if (!N) return null; const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let bt = mx, bk = -1, s = 0; YG[s++] = 0;
  while (s) { const me = YG[--s], o = me * 6, a = (D[o] - ox) * ix, b = (D[o + 3] - ox) * ix, c = (D[o + 1] - oy) * iy, d = (D[o + 4] - oy) * iy, e = (D[o + 2] - oz) * iz, f = (D[o + 5] - oz) * iz, n = Math.max(Math.min(a, b), Math.min(c, d), Math.min(e, f)), u = Math.min(Math.max(a, b), Math.max(c, d), Math.max(e, f)); if (u < Math.max(0, n) || n > bt) continue; const q = A[me * 2 + 1];
    if (q < 0) { YG[s++] = -q; YG[s++] = me + 1; continue; }
    for (let j = A[me * 2], je = j + q; j < je; j++) { const k = I[j]; if (!(K[k] & tur)) continue; const v = k * 9, x0 = V[v], y0 = V[v + 1], z0 = V[v + 2], ax = V[v + 3] - x0, ay = V[v + 4] - y0, az = V[v + 5] - z0, bx = V[v + 6] - x0, by = V[v + 7] - y0, bz = V[v + 8] - z0, px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, det = ax * px + ay * py + az * pz; if (det > -1e-10 && det < 1e-10) continue; const iv = 1 / det, tx = ox - x0, ty = oy - y0, tz = oz - z0, uu = (tx * px + ty * py + tz * pz) * iv; if (uu < 0 || uu > 1) continue; const qx = ty * az - tz * ay, qy = tz * ax - tx * az, qz = tx * ay - ty * ax, vv = (dx * qx + dy * qy + dz * qz) * iv; if (vv < 0 || uu + vv > 1) continue; const tt = (bx * qx + by * qy + bz * qz) * iv; if (tt > 1e-3 && tt < bt) { bt = tt; bk = k; } } }
  if (bk < 0) return null; const v = bk * 9, ax = V[v + 3] - V[v], ay = V[v + 4] - V[v + 1], az = V[v + 5] - V[v + 2], bx = V[v + 6] - V[v], by = V[v + 7] - V[v + 1], bz = V[v + 8] - V[v + 2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1, k = nx * dx + ny * dy + nz * dz > 0 ? -1 / l : 1 / l; return { t: bt, tur: K[bk], tn: S[bk], n: [nx * k, ny * k, nz * k], y: [ox + dx * bt, oy + dy * bt, oz + dz * bt] };
}
// dünyadaki ışın; M: taşıtın dünya matrisi
const mi = new T.Matrix4(), a1 = new V3(), a2 = new V3();
export function dunya(t, M, o, d, mx, tur) { mi.copy(M).invert(); a1.copy(o).applyMatrix4(mi); a2.copy(d).transformDirection(mi); const h = isin(t, a1.x, a1.y, a1.z, a2.x, a2.y, a2.z, mx, tur); if (!h) return null; h.yn = a2.clone(); h.p = o.clone().addScaledVector(d, h.t); h.n = new V3(...h.n).transformDirection(M); return h; }
// ---- yol kenarında duran araçlar (L.park): [tür, x, y, z, yön, eğim, renk]
const E = new T.Euler(0, 0, 0, 'YXZ'), Q = new T.Quaternion(), B1 = new V3(1, 1, 1);
export const parkM = q => q.M ??= new T.Matrix4().compose(new V3(q[1], q[2], q[3]), Q.setFromEuler(E.set(q[5], q[4], 0)), B1);
export function parkIsin(l, o, d, mx, tur = GOVDE | TEKER | IC) { let b = null; for (const q of l) { if (q.yok) continue; const x = q[1] - o.x, y = q[2] + .9 - o.y, z = q[3] - o.z, al = x * d.x + y * d.y + z * d.z; if (al < -4 || al > mx + 4 || x * x + y * y + z * z - al * al > 13) continue; const h = dunya(q[0], parkM(q), o, d, b ? b.t : mx, tur); if (h) { h.pk = q; b = h; } } return b; }
