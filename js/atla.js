// Pencereden atlama: denizliğe tutun, bacağını aşır, öbür yana in. Üst kattan dışarı atlanırsa düşüş yaralar.
import * as Snd from './sound.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), yum = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const bosMu = (G, x, z, y) => { const W = G.W, K = W.kt && W.katta(x, z), L = K && y > K.lev[1] - .7 ? K.wl[W.kat(K, y)] : W.yakin(x, z), r = .24; return !L.some(b => b.e ? Math.hypot(x - b.e.x, z - b.e.z) < b.e.r + r : b.b[1] > y + .32 && b.a[1] < y + 1.6 && x > b.a[0] - r && x < b.b[0] + r && z > b.a[2] - r && z < b.b[2] + r); };
// önümde atlanabilir pencere var mı
export function bul(G) {
  const P = G.P, pen = G.map.L.pen; if (!pen || P.dead || P.vlt || P.arac || P.heli || P.tir) return null; const x = P.pos.x, z = P.pos.z, bx = -Math.sin(P.yaw), bz = -Math.cos(P.yaw); let e = null, ed = 1.05;
  for (const q of pen) { if (q[6] || q[7]) continue; const X = q[0] === 'x', c = q[1], s = X ? z - c : x - c, u = X ? x : z, d = Math.abs(s); if (d > ed || d < .1 || u < q[2] - .12 || u > q[3] + .12) continue; const h = q[4] - P.pos.y; if (h < .35 || h > 1.5 || q[5] - q[4] < .9) continue; const g = -Math.sign(s); if ((X ? bz : bx) * g < .55) continue; ed = d; e = { q, X, c, g, u: clamp(u, q[2] + .34, q[3] - .34) }; }
  if (!e) return null; for (const m of [.62, .85, 1.1, 1.5]) for (const k of [0, .25, -.25, .55, -.55, .9, -.9]) { const u = e.u + k, a = e.c + e.g * m, hx = e.X ? u : a, hz = e.X ? a : u, y = G.W.yer(hx, hz, P.pos.y, .6); if (u > e.q[2] + .3 - m * .6 && u < e.q[3] - .3 + m * .6 && P.pos.y - y < 10.5 && bosMu(G, hx, hz, y)) return { ...e, u: Math.max(e.q[2] + .3, Math.min(e.q[3] - .3, u)), hx, hz, y }; } return null;
}
export function atla(G) { const a = bul(G), P = G.P; if (!a) return false; P.vlt = { t: 0, x0: P.pos.x, z0: P.pos.z, y0: P.pos.y, sx: a.X ? a.u : a.c, sz: a.X ? a.c : a.u, sy: a.q[4], hx: a.hx, hz: a.hz, vy: 0, dus: 0 }; P.rl = null; P.vx = P.vz = 0; P.crouch = false; Snd.cloth(.3); Snd.play('i_conc', { g: .25, r: .7, at: .12 }); return true; }
// true: atlama sürüyor, yürüme işlemez
export function adim(G, dt, hurt) {
  const P = G.P, v = P.vlt; if (!v) return false; if (P.dead) { P.vlt = null; return false; } v.t += dt; if (v.t > 4 || !Number.isFinite(P.pos.y)) { /* 2 Oca: atlama hiçbir zaman bitmezse (zemin yüksekliği okunamazsa) oyuncu yerinde donup kalmasın */ P.vlt = null; if (!Number.isFinite(P.pos.y)) P.pos.y = v.y0; return false; } P.draw = Math.max(P.draw, .35); const T1 = .42, T2 = .80; P.at = 0;
  if (!v.dus) { const a = yum(0, T1, v.t), b = yum(T1, T2, v.t), up = v.sy - .28; P.pos.x = (v.x0 + (v.sx - v.x0) * a) + (v.hx - v.sx) * b; P.pos.z = (v.z0 + (v.sz - v.z0) * a) + (v.hz - v.sz) * b; const son = Math.max(G.W.yer(v.hx, v.hz, v.y0, .6), v.sy - 1.6); P.pos.y = v.t < T1 ? v.y0 + (up - v.y0) * a : up + (son - up) * b; P.eyT = 1.58 - .62 * yum(0, T1 * .8, v.t) + .62 * yum(T2 * .85, T2, v.t); P.shy -= dt * .10 * (v.t < T1 ? 1 : -.6); P.roll += dt * .30 * (v.t < T1 ? 1 : -1); if (v.t >= T2) { v.dus = 1; v.yb = P.pos.y; } }
  if (v.dus) { const y = G.W.yer(P.pos.x, P.pos.z, P.pos.y, .1); if (P.pos.y - y > .06) { v.vy -= 9.8 * dt; P.pos.y = Math.max(y, P.pos.y + v.vy * dt); P.eyT = 1.58; } if (P.pos.y - y <= .06) { P.pos.y = y; const h = v.yb - y; P.vlt = null; P.shy -= .03 + Math.min(.1, h * .03); Snd.step({ g: .7 }); Snd.cloth(.2); if (h > 3.5) hurt((h - 3.3) * 10); return true; } }
  P.at = P.pos.y - G.W.yer(P.pos.x, P.pos.z, P.pos.y, .1); return true;
}
