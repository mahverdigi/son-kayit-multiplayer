// Hayatta kalmada botların aklı: yerden eşya toplar, destek sandığına gider, alan daralınca araca atlayıp güvenli yere sürer.
// Hepsini yönetici yürütür. Sürülen araçların yeri ve içindekiler odaya w[15] ile gider, ötekiler al() ile izler.
import * as T from 'three';
import * as Snd from './sound.js';
import * as Sandik from './sandik.js';
import * as Canta from './canta.js';
import { TUR } from './kutu.js';
const V3 = T.Vector3, PI = Math.PI, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0], angd = a => Math.atan2(Math.sin(a), Math.cos(a)), t1 = new V3(), t2 = new V3(), UP = new V3(0, 1, 0);
const num = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? cl(v, a, b) : d;
let B, G, A; export const init = b => { B = b; A = b.A; G = b.G; };
// S.c: sürüşler, S.on: başkasının yönettiği oyunda araçta oturanlar
export const S = { c: [], ag: null, akT: 0, akK: '', gt: {}, on: new Set(), say: { surus: 0, bindi: 0, esya: 0, sandik: 0, vardi: 0 } };
export function temizle() { S.c = []; S.is = null; S.isK = ''; S.akK = ''; S.gt = {}; S.on = new Set(); S.say = { surus: 0, bindi: 0, esya: 0, sandik: 0, vardi: 0 }; }
const konya = () => G.map.L.id === 'konya', PK = 50000;

// ================= YOL AĞI =================
// bütün yolların noktaları düğümdür; farklı yolların yakın noktaları kavşakta birleşir
function* agKur(L) {
  const x = [], z = [], g = [], b = [], H = new Map(), C = 12; for (const y of L.yollar) { if (y.p.length < 2) continue; let o = -1; for (const [a, c] of y.p) { const i = x.length; x.push(B.KX(a)); z.push(B.KZ(c)); g.push(y.g); b.push([]); if (o >= 0) { b[o].push(i); b[i].push(o); } o = i; } yield; }
  const yol = []; { let i = 0; L.yollar.forEach((y, k) => { if (y.p.length < 2) return; for (let j = 0; j < y.p.length; j++) yol[i++] = k; }); }
  for (let i = 0; i < x.length; i++) { const k = Math.floor(x[i] / C) * 65536 + Math.floor(z[i] / C); H.has(k) ? H.get(k).push(i) : H.set(k, [i]); if (!(i & 255)) yield; }
  for (let i = 0; i < x.length; i++) { if (!(i & 63)) yield; const u = Math.floor(x[i] / C), v = Math.floor(z[i] / C); for (let p = u - 1; p <= u + 1; p++) for (let q = v - 1; q <= v + 1; q++) for (const j of H.get(p * 65536 + q) || []) if (j > i && yol[j] !== yol[i] && hyp(x[j] - x[i], z[j] - z[i]) < 10) { b[i].push(j); b[j].push(i); } }
  return { L, x, z, g, b, H, C, n: x.length };
}
const dugum = (x, z, r = 60) => { const { H, C } = S.ag, k = Math.ceil(r / C), u = Math.floor(x / C), v = Math.floor(z / C); let b = -1, bd = r; for (let p = u - k; p <= u + k; p++) for (let q = v - k; q <= v + k; q++) for (const i of H.get(p * 65536 + q) || []) { const d = hyp(S.ag.x[i] - x, S.ag.z[i] - z); if (d < bd) { bd = d; b = i; } } return b; };
// hedef alandan geriye doğru en kısa yollar: her düğümün sıradaki düğümü
function* akis(a, h, key) {
  const D = new Float32Array(a.n).fill(1e9), N = new Int32Array(a.n).fill(-1), hd = [], hk = []; // ikili yığın
  const it = (d, i) => { let k = hd.length; hd.push(d); hk.push(i); while (k) { const p = k - 1 >> 1; if (hd[p] <= d) break; hd[k] = hd[p]; hk[k] = hk[p]; k = p; } hd[k] = d; hk[k] = i; };
  const al = () => { const i = hk[0], d = hd.pop(), q = hk.pop(), n = hd.length; if (n) { let k = 0; for (; ;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && hd[c + 1] < hd[c]) c++; if (hd[c] >= d) break; hd[k] = hd[c]; hk[k] = hk[c]; k = c; } hd[k] = d; hk[k] = q; } return i; };
  let n = 0; for (let i = 0; i < a.n; i++) if (hyp(a.x[i] - h.x, a.z[i] - h.z) < Math.max(12, h.r * .45)) { D[i] = 0; it(0, i); n++; } if (!n) { let b = 0, bd = 1e9; for (let i = 0; i < a.n; i++) { const d = hyp(a.x[i] - h.x, a.z[i] - h.z); if (d < bd) { bd = d; b = i; } } D[b] = 0; it(0, b); }
  const bit = new Uint8Array(a.n); let say = 0; yield; while (hd.length) { if (!(++say & 127)) yield; const i = al(); if (bit[i]) continue; bit[i] = 1; for (const j of a.b[i]) { const d = D[i] + hyp(a.x[i] - a.x[j], a.z[i] - a.z[j]) * (a.g[j] < 3.6 ? 1.35 : 1); if (d < D[j]) { D[j] = d; N[j] = i; it(d, j); } } }
  S.ag = a; S.D = D; S.N = N; S.akK = key;
}
// yol hesabı kare başına en çok 2 ms sürer; bitene kadar eski yollar geçerlidir, bittiyse true döner
function* hesap(L, h, k) { const a = S.ag?.L === L ? S.ag : yield* agKur(L); yield* akis(a, h, k); }
function isle() { if (!S.is) return; const t = performance.now(); do { if (S.is.next().done) { S.is = null; S.isK = ''; return; } } while (performance.now() - t < 2); }
function hazirla() { const L = G.map.L, h = A.alan.b, k = `${A.alan.faz}|${Math.round(h.x)}|${Math.round(h.z)}`; if (S.ag?.L === L && S.akK === k) return true; if (S.isK !== k || S.isL !== L) { S.is = hesap(L, { x: h.x, z: h.z, r: h.r }, k); S.isK = k; S.isL = L; } return false; }

// ================= ARAÇLA ALANA GELİŞ =================
const uzak = (p, L) => { let d = 1e9; for (const q of L) d = Math.min(d, hyp(q.pos.x - p.x, q.pos.z - p.z)); return d; };
// her .35 saniyede: alanın dışında kalan ekipler araç arar
export function plan(L) {
  if (!konya() || !A.alan || A.alan.faz > 3 || (B.pvp() && G.t < 70)) return; const h = A.alan.b, gr = {}; for (const b of A.bot) if (!(b.dp >= 0) && !b.ar) (gr[b.g] ??= []).push(b);
  for (const g in gr) { const l = gr[g], x = l.reduce((s, b) => s + b.x, 0) / l.length, z = l.reduce((s, b) => s + b.z, 0) / l.length, d = hyp(x - h.x, z - h.z) - h.r * .9, k = g + '|' + A.alan.faz; if (d < 120) continue; const t = S.gt[k] ??= G.t + rnd(3, 32); if (G.t < t || S.c.length > 23) continue; if (!hazirla()) break; S.gt[k] = G.t + 45; const n = dugum(x, z, 240); if (n < 0 || !(S.D[n] < 1e8) || uzak({ x, z }, L) < 170) continue; const c = { g: +g, bots: l.slice(0, 4), i: n, x: S.ag.x[n], z: S.ag.z[n], h: 0, hz: 0, v: null, ek: [], st: 'yol', sT: 0, t0: G.t, dT: 0 }; for (const b of c.bots) b.ar = c; S.c.push(c); S.say.surus++; }
  // yakınımızda, ayakta olan ekipler: çevrede araç varsa ona koşar
  const ac = {}; for (const e of B.canli()) if (e.bot && !e.otur && !e.nobet && !e.dv) (ac[e.gid] ??= []).push(e);
  for (const g in ac) { const l = ac[g], p = l[0].o.position, d = hyp(p.x - h.x, p.z - h.z) - h.r * .9, k = 'y' + g + '|' + A.alan.faz; if (d < 100 || l.some(e => e.sees || e.st === 'combat' || e.st === 'cover') || S.gt[k] > G.t) continue; if (!hazirla()) break; S.gt[k] = G.t + 14; const q = aracBul(p, 75); if (!q) continue; const n = dugum(q.x, q.z, 45); if (n < 0 || !(S.D[n] < 1e8)) continue; const v = q.q ? B.Hasar.donustur(q.q) : q.v; if (!v) continue; const ek = l.filter(e => hyp(e.o.position.x - v.x, e.o.position.z - v.z) < 60).slice(0, 1 + v.P.koltuk.length); if (!ek.length) continue; const c = { g: +g, bots: [], i: n, x: v.x, z: v.z, h: v.h, hz: 0, v, ek, st: 'kos', t: 26, sT: 0, t0: G.t, dT: 0, hp: v.hp }; for (const e of ek) { e.dv = c; e.hdf = null; } S.c.push(c); S.say.surus++; }
}
// boş ve sağlam en yakın araç
function aracBul(p, r) { let b = null, bd = r; const s = new Set(S.c.map(c => c.v)); for (const v of A.ar) { if (v.ol || v.oto || v.t === 'tank' || s.has(v) || G.P.arac === v || Math.abs(v.v) > .3 || B.dolu(v).size) continue; const d = hyp(v.x - p.x, v.z - p.z); if (d < bd) { bd = d; b = { v, x: v.x, z: v.z }; } } for (const q of G.map.L.park) { if (q.yok || q[7]) continue; const d = hyp(q[1] - p.x, q[3] - p.z); if (d < bd) { bd = d; b = { q, x: q[1], z: q[3] }; } } return b; }
// görünür olacak sürüşe, hiçbir oyuncunun görmediği yerdeki park etmiş araç verilir
function aracVer(c, L) { let b = null, bd = 1e9; for (const q of G.map.L.park) { if (q.yok || q[7] || TUR[q[0]].koltuk.length + 1 < Math.min(3, c.bots.length)) continue; const d = hyp(q[1] - c.x, q[3] - c.z); if (d < bd && uzak({ x: q[1], z: q[3] }, L) > 260) { bd = d; b = q; } } return b ? B.Hasar.donustur(b) : null; }
const serit = (i, j) => { const a = S.ag, dx = a.x[j] - a.x[i], dz = a.z[j] - a.z[i], l = hyp(dx, dz) || 1, o = a.g[j] * .42; return [a.x[j] - dz / l * o, a.z[j] + dx / l * o]; };
function otur(c, dt, u) { const v = c.v; c.ek.forEach((e, k) => { if (e.dead || e.gone || e.sil) return; const g = B.koltuk(v, k); v.m.g.localToWorld(t1.set(g[0], g[1] - (k ? .72 : .74), g[2])); e.vis = u < 120; e.o.visible = v.m.o.visible; B.oturt(e, dt, t1.x, t1.y, t1.z, v.h); }); }
function indir(c, Q) {
  const v = c.v, h = A.alan.b; c.hz = 0; if (v) { v.v = 0; v.oto = null; } let k = 0; for (const e of c.ek) { e.dv = null; if (e.dead || e.gone || e.sil) continue; if (e.otur) { B.kaldir(e); v.m.o.localToWorld(t1.set(k % 2 ? -1.75 : 1.75, 0, k > 1 ? -1 : .3)); const q = G.W.cell(t1.x, t1.z); if (q >= 0) e.o.position.copy(G.W.pos(q)); e.home.copy(e.o.position); } k++; e.path = []; e.know = Q ? Q.pos.clone() : B.yer([h.x + rnd(-1, 1) * h.r * .4, h.z + rnd(-1, 1) * h.r * .4]); e.st = 'hunt'; e.t = rnd(.1, .6); e.goT = G.t + 8; e.lootT = G.t + rnd(1, 5); }
  for (const b of c.bots) { b.ar = null; b.x = c.x + rnd(-2, 2); b.z = c.z + rnd(-2, 2); b.y = 0; } if (v && k) Snd.play('door', { g: .7, r: 1, pos: v.m.o.position }); S.c = S.c.filter(q => q !== c);
}
export function adim(dt, L) {
  if (!A.alan) return; isle(); if (!S.c.length) return; hazirla(); if (!S.D) return; const a = S.ag, h = A.alan.b;
  for (const c of [...S.c]) {
    c.bots = c.bots.filter(b => A.bot.includes(b)); c.ek = c.ek.filter(e => !e.gone && !e.sil); const v = c.v, sag = c.ek.filter(e => !e.dead); if (v) { c.x = v.x; c.z = v.z; } let Q = null, u = 1e9; for (const p of L) { const m = hyp(c.x - p.pos.x, c.z - p.pos.z); if (m < u) { u = m; Q = p; } }
    if (!c.bots.length && !sag.length) { if (v) { v.oto = null; v.v = v.ol ? 0 : c.hz || 0; if (v.v > 1) B.birak(v); else v.v = 0; } /* 2 Oca: sürücüsü vurulan bot aracı da yuvarlanarak durur */ for (const e of c.ek) { e.dv = null; if (e.otur) B.kaldir(e); } S.c = S.c.filter(q => q !== c); continue; }
    if (v && (G.P.arac === v || B.dolu(v).size)) { indir(c, Q); continue; }
    if (v?.ol) { for (const e of sag) { if (!e.otur) continue; B.kaldir(e); e.dv = null; e.o.position.set(v.x + rnd(-2, 2), v.y, v.z + rnd(-2, 2)); e.damage('govde', 999, UP); } indir(c, Q); continue; }
    if (c.st === 'kos') { // araca koşup binerler
      c.t -= dt; const ya = sag.filter(e => hyp(e.o.position.x - v.x, e.o.position.z - v.z) < 4.2); if (sag.some(e => e.sees)) { indir(c, Q); continue; } if ((c.dT -= dt) <= 0) { c.dT = 1.2; const e = sag.find(e => !ya.includes(e) && (!e.path.length || e.yn <= 0)); if (e) { e.know = G.W.randomNear(t2.set(v.x, v.y, v.z), 1.2, 3); e.st = 'hunt'; e.yn = 14; e.goto(e.know); } }
      if (ya.length === sag.length || c.t <= 0) { if (!ya.length) { indir(c, null); continue; } for (const e of sag) if (!ya.includes(e)) e.dv = null; c.ek = ya; for (const e of ya) { e.path = []; e.yn = 0; } c.st = 'yol'; v.oto = c; v.buf = null; c.h = v.h; c.i = dugum(v.x, v.z, 60); if (c.i < 0) { indir(c, null); continue; } S.say.bindi++; Snd.play('door', { g: .7, r: 1, pos: v.m.o.position }); } continue; }
    // yakına gelen sürüş gerçek araca döner, uzaklaşan yine sayıyla yürür
    if (!c.ek.length && c.bots.length && u < 330) { if (u < 150 && !v) { indir(c, null); continue; } if (!v && !(c.bek > G.t)) { c.bek = G.t + 4; const q = aracVer(c, L); if (q) { const j = S.N[c.i], [x, z] = j >= 0 ? serit(c.i, j) : [c.x, c.z]; void x; void z; c.v = q; q.x = c.x; q.z = c.z; q.h = c.h; q.y = G.W.gy(c.x, c.z); q.oto = c; q.buf = null; c.hp = q.hp; B.yerles(q, 1); } } if (c.v && B.canli().length + c.bots.length <= B.azami() + 6) { for (const b of c.bots) { const e = B.dogur({ x: c.x, y: G.W.gy(c.x, c.z), z: c.z }, { kind: b.k, g: b.g }); e.bot = 1; e.gid = b.g; e.dv = c; e.cn = b.cn; e.can0 = e.hp; c.ek.push(e); } A.bot = A.bot.filter(b => !c.bots.includes(b)); c.bots = []; S.say.bindi++; } }
    else if (c.ek.length && u > 430) { for (const e of sag) { A.bot.push(c.bots[c.bots.push({ x: c.x, z: c.z, y: 0, g: e.gid, k: e.lk || (e.kind === 'sniper' ? 'sniper' : undefined), cn: e.cn, ar: c }) - 1]); e.dispose(); e.sil = 1; } G.E = G.E.filter(e => !e.sil); c.ek = []; }
    // sıradaki hedef nokta
    let j = S.N[c.i]; const w = c.v; const vardi = j < 0 || (hyp(c.x - h.x, c.z - h.z) < h.r * .55 && G.t - c.t0 > 6);
    if (!w) { if (vardi) { S.say.vardi++; indir(c, null); continue; } let y = 12.5 * dt; while (y > 0 && j >= 0) { const dx = a.x[j] - c.x, dz = a.z[j] - c.z, l = hyp(dx, dz); if (l > .01) c.h = Math.atan2(dx, dz); if (l <= y) { c.x = a.x[j]; c.z = a.z[j]; c.i = j; j = S.N[j]; y -= l; } else { c.x += dx / l * y; c.z += dz / l * y; y = 0; } } for (const b of c.bots) { b.x = c.x; b.z = c.z; b.y = 0; } continue; }
    let dur = vardi || c.st === 'dur'; if (!dur && (c.sT -= dt) <= 0) { c.sT = .3; if (w.hp < c.hp - 1 || c.ek.some(e => e.dead || e.hp < (e.can0 ?? 100) - 1)) c.st = 'dur'; else if (Q && u < (G.night ? 30 : 48) && c.ek.length && Math.abs(angd(Math.atan2(Q.pos.x - w.x, Q.pos.z - w.z) - w.h)) < 1.3 && G.W.los(t1.set(w.x, w.y + 1.6, w.z), t2.set(Q.pos.x, Q.pos.y + 1.4, Q.pos.z))) c.st = 'dur'; for (const e of c.ek) e.can0 = e.hp; c.hp = w.hp; // önünde duran araç
      c.on = 0; for (const q of A.ar) if (q !== w) { const dx = q.x - w.x, dz = q.z - w.z, il = dx * Math.sin(w.h) + dz * Math.cos(w.h), yn = Math.abs(dx * Math.cos(w.h) - dz * Math.sin(w.h)); if (il > 0 && il < 6 + c.hz * .8 && yn < 1.9) c.on = 1; } if (c.on) { if ((c.tk = (c.tk || 0) + .3) > 4) c.st = 'dur'; } else c.tk = 0; }
    dur = vardi || c.st === 'dur'; let ileri = 5 + c.hz * .55, k = 0; while (j >= 0 && k++ < 12) { const [x, z] = serit(c.i, j), d = hyp(x - w.x, z - w.z), gec = d < ileri; if (!gec) break; c.i = j; j = S.N[j]; } if (j < 0 && !vardi) j = c.i;
    let hd = dur || c.on ? 0 : 13.5; if (!dur && j >= 0) { const [x, z] = serit(c.i, j), da = angd(Math.atan2(x - w.x, z - w.z) - w.h); hd *= cl(1.1 - Math.abs(da) * 1.05, .22, 1); const dn = cl(da * 2.6, -1.5, 1.5) * cl(c.hz / 3, .25, 1); w.h = angd(w.h + dn * dt); w.st = cl(da * .9, -.5, .5); }
    c.hz += cl(hd - c.hz, -9 * dt, 3.6 * dt); w.v = c.hz; w.x += Math.sin(w.h) * c.hz * dt; w.z += Math.cos(w.h) * c.hz * dt; c.x = w.x; c.z = w.z; c.h = w.h; for (const b of c.bots) { b.x = c.x; b.z = c.z; b.y = 0; } if (u < 380) B.yerles(w, dt); else w.y = G.W.gy(w.x, w.z); if (c.ek.length) otur(c, dt, u);
    if (dur && c.hz < .4) { if (vardi) S.say.vardi++; indir(c, vardi ? null : Q); }
  }
}

// ================= LOOT =================
const DEG = { knife: 0, pistol: 0, shotgun: 1, smg: 2, keles: 3, piyade: 4, sniper: 4 };
const cn = o => o.cn ??= { band: 0, enj: 0, agr: 0, fg: 0, sg: 0, maske: 0, tb: 0 };
// eşya bu bota yarar mı
const yarar = (e, k, si) => { const c = e.cn || {}; return k === 'silah' ? DEG[si] > DEG[e.kind] : k === 'bandaj' ? (c.band || 0) < 4 : k === 'agri' ? (c.agr || 0) < 2 : k === 'enerji' ? (c.enj || 0) < 2 : k === 'bomba' ? (c.fg || 0) < 2 : k === 'maske' ? !e.maske : k === 'yelek' ? !e.yelek : k === 'mermi' ? !e.mer : false; };
function aldi(e, k, si) { const c = cn(e); if (k === 'silah') { e.silahAl?.(si); e.lk = si; } else if (k === 'bandaj') { c.band = Math.min(5, c.band + 2); } else if (k === 'agri') c.agr++; else if (k === 'enerji') c.enj++; else if (k === 'bomba') { c.fg++; c.sg++; if (e.fr !== undefined) e.fr++; } else if (k === 'maske') { e.maske = 1; c.maske = 1; } else if (k === 'yelek') { e.yelek = 1; if (e.hp !== undefined) e.hp = 100; } else if (k === 'mermi') { e.mer = 1; c.tb = 17; } S.say.esya++; }
// yaralı bot çatışma yokken bandaj sarar
const sar = e => { if (e.hp < 70 && !e.sees && e.cn?.band > 0 && !(e.bnT > G.t)) { e.bnT = G.t + 9; e.cn.band--; e.hp = Math.min(100, e.hp + 40); } };
const bosta = e => !e.dead && !e.otur && !e.dv && !e.nobet && !e.sees && e.st !== 'combat' && e.st !== 'cover' && e.st !== 'surrender';
export function loot(L) {
  for (const s of Sandik.S.L) if (s.ind && !s.al) sandikaGit(s, L);
  for (const e of B.canli()) { if (!e.bot || !bosta(e)) { if (e.hdf) e.hdf = null; continue; } sar(e); const p = e.o.position, o = e.hdf;
    if (o) { const d = hyp(o.x - p.x, o.z - p.z); if (o.s ? o.s.al : o.l ? !G.loot.includes(o.l) : !A.es.includes(o.e)) { e.hdf = null; e.crouch = false; continue; } if ((o.t -= .35) <= 0) { e.hdf = null; e.crouch = false; e.lootT = G.t + rnd(6, 14); continue; } if (d < (o.s ? 2.4 : 1.7)) { e.path = []; e.yn = .8; e.crouch = true; if ((o.b = (o.b || 0) + .35) < (o.s ? 2.4 : 1.1)) continue; if (o.s) { Sandik.botAc(o.s); S.say.sandik++; } else if (o.l) { const l = o.l; if (l.k === 'ct' || l.t === 'ct') { const c = cn(e), q = l.ic || {}; for (const k in c) c[k] = Math.min(k === 'maske' ? 1 : 5, c[k] + (+q[k] || 0)); S.say.esya++; } else aldi(e, 'silah', l.k); B.kaldirLoot(l); } else { aldi(e, o.e.k, o.e.si); B.esyaSil(o.e); Snd.cloth(d < 20 ? .05 : 0); } e.crouch = false; e.hdf = null; e.lootT = G.t + (o.s ? .5 : rnd(1.5, 7)); } else if (!e.path.length && !(o.y > G.t)) { o.y = G.t + 3; e.know = t1.set(o.x, o.h, o.z).clone(); e.st = 'hunt'; e.yn = 9; e.goto(e.know); } continue; }
    if (e.lootT > G.t) continue; e.lootT = G.t + rnd(2, 5); const hc = A.alan; if (hc && hyp(p.x - hc.b.x, p.z - hc.b.z) > hc.b.r * .9 && !e.sdk && Math.random() < .6) continue; let b = null, bd = e.sdk > G.t ? 40 : 24; const tut = (x, y, z) => S0.some(q => q.hdf && hyp(q.hdf.x - x, q.hdf.z - z) < .4) || L.some(q => hyp(q.pos.x - x, q.pos.z - z) < 7) || Math.abs(y - p.y) > 1.8, S0 = G.E;
    for (const q of A.es) { if (!q.es || q.dl && !q.dl.ac || q.depo) continue; const d = hyp(q.x - p.x, q.z - p.z); if (d < bd && yarar(e, q.k, q.si) && !tut(q.x, q.y, q.z)) { bd = d; b = { e: q, x: q.x, z: q.z, h: q.y }; } }
    for (const l of G.loot) { const w = l.b.m?.position; if (!w || !l.b.keep) continue; const d = hyp(w.x - p.x, w.z - p.z); if (d < bd && (l.t === 'ct' || l.k === 'ct' || DEG[l.k] > DEG[e.kind]) && !tut(w.x, w.y, w.z)) { bd = d; b = { l, x: w.x, z: w.z, h: w.y }; } }
    if (b) { b.t = 6 + bd * .7; e.hdf = b; if (e.mg) { e.mg.rolT = 1; e.mg = e.mv = null; e.av = 0; } e.path = []; } }
  // uzaktakiler zamanla donanır
  for (const b of A.bot) { if (G.t < 40 || Math.random() > .35 / 70) continue; const k = pick(['bandaj', 'silah', 'enerji', 'agri', 'bomba', 'mermi', 'bandaj']), c = cn(b); if (k === 'silah') { if (!b.k) b.k = pick(['keles', 'piyade', 'smg', 'keles']); } else if (k === 'bandaj') c.band = Math.min(4, c.band + 1); else if (k === 'enerji') c.enj = Math.min(2, c.enj + 1); else if (k === 'agri') c.agr = Math.min(2, c.agr + 1); else if (k === 'bomba') c.fg = Math.min(2, c.fg + 1); else c.tb = 17; }
}
// inen destek sandığına en yakın iki ekip gider
function sandikaGit(s, L) {
  const al = A.alan; if (hyp(s.x - al.x, s.z - al.z) > al.r - 10) return; if (!s.bg) { if (s.bgT === undefined) s.bgT = G.t + rnd(4, 12); if (G.t < s.bgT) return; const m = {}; for (const b of A.bot) if (!b.ar && !(b.dp >= 0)) m[b.g] = Math.min(m[b.g] ?? 1e9, hyp(b.x - s.x, b.z - s.z)); for (const e of B.canli()) if (e.bot && bosta(e)) m[e.gid] = Math.min(m[e.gid] ?? 1e9, hyp(e.o.position.x - s.x, e.o.position.z - s.z)); s.bg = Object.keys(m).map(Number).filter(g => m[g] < (konya() ? 900 : 90)).sort((a, b) => m[a] - m[b]).slice(0, 2); if (!s.bg.length) { s.bg = null; s.bgT = G.t + 15; return; } s.bT = G.t + 240; }
  if (G.t > s.bT) { s.bg = null; s.bgT = G.t + 90; return; }
  for (const b of A.bot) if (s.bg.includes(b.g) && !b.ar && !(b.dp >= 0)) { b.hd = { x: s.x, z: s.z, t: G.t + 1 }; if (hyp(b.x - s.x, b.z - s.z) < 7 && uzak(s, L) > 175 && (s.bB = (s.bB || 0) + .35) > 7) { const n = new Set(A.es); Sandik.botAc(s); S.say.sandik++; const y = A.es.filter(e => !n.has(e)), ek = A.bot.filter(q => q.g === b.g && hyp(q.x - s.x, q.z - s.z) < 60); let k = 0; for (const e of y) { const q = ek[k % ek.length]; if (!q || k > 6) break; if (e.k === 'silah') q.k = e.si; else if (!['bandaj', 'agri', 'enerji', 'bomba', 'maske', 'yelek', 'mermi'].includes(e.k)) continue; else { const c = cn(q); if (e.k === 'bandaj') c.band += 2; else if (e.k === 'agri') c.agr++; else if (e.k === 'enerji') c.enj++; else if (e.k === 'bomba') c.fg++; else if (e.k === 'maske') c.maske = 1; } k++; S.say.esya++; B.esyaSil(e); } return; } }
  const l = B.canli().filter(e => e.bot && s.bg.includes(e.gid) && bosta(e) && !e.hdf); for (const e of l) { const d = hyp(e.o.position.x - s.x, e.o.position.z - s.z); e.sdk = G.t + 25; if (d < 60 && !l.some(q => q.hdf?.s) && !G.E.some(q => q.hdf?.s === s)) { if (e.mg) { e.mg.rolT = 1; e.mg = e.mv = null; e.av = 0; } e.path = []; e.hdf = { s, x: s.x, z: s.z, h: s.g, t: 45 }; } else if (!(e.sgT > G.t)) { e.sgT = G.t + rnd(5, 9); e.goT = G.t + 10; if (e.mg) { e.mg.rolT = 1; e.mg = e.mv = null; e.av = 0; } e.know = G.W.randomNear(t1.set(s.x, s.g, s.z), 2, 7) || t1.clone(); if (e.st === 'patrol' || e.st === 'guard') { e.st = 'hunt'; e.path = []; e.t = .2; } } }
}
// topladıkları ölünce çantasında yere düşer
export function oldu(e) { const c = e.cn; e.cn = null; if (e.dv && S.c.includes(e.dv) && e.otur) B.kaldir(e); if (!c || !B.yonetici() || !(c.band || c.enj || c.agr || c.fg || c.sg || c.maske)) return; const p = e.o.position; Canta.koy('ct', new V3(p.x + .3, p.y + .6, p.z), c); }

// ================= ODA =================
const R = v => Math.round(v * 100);
export const pay = L => { if (!S.c.length) return 0; const l = L.filter(p => p !== G.P); if (!l.length) return 0; return S.c.filter(c => c.v && c.st !== 'kos' && l.some(q => hyp(q.pos.x - c.x, q.pos.z - c.z) < 620)).slice(0, 6).map(c => { const v = c.v; return [v.i, R(v.x), R(v.z), R(angd(v.h)), Math.round(v.v * 10), Math.max(0, Math.round(v.hp)), ...c.ek.map(e => e.otur && !e.dead ? e.id : 0)]; }); };
export function al(l) { if (!Array.isArray(l)) return; for (const a of l.slice(0, 6)) { if (!Array.isArray(a)) continue; const i = num(a[0], 0, 1e5) | 0, v = B.aracNo(i) || B.Hasar.bul(i); if (!v || G.P.arac === v) continue; const x = num(a[1], -5e5, 5e5) / 100, z = num(a[2], -5e5, 5e5) / 100, h = num(a[3], -1e3, 1e3) / 100, hp = num(a[5], 0, 5e3); if (hyp(v.x - x, v.z - z) > 12) { v.x = x; v.z = z; v.h = h; v.y = G.W.gy(x, z); } if (hp > 0) v.hp = Math.min(v.hp, hp); v.buf = { x, z, h, v: num(a[4], -200, 600) / 10, st: 0, t: G.t }; v.bosU = 0; v.bk = a.slice(6, 11); v.bkT = G.t; } }
// izleyende her kare: araçtaki botlar koltuğunda durur
export function izle(dt) { const s = new Set(); if (!B.yonetici()) { for (const c of S.c) { if (c.v) c.v.oto = null; for (const e of c.ek) { e.dv = null; if (e.otur) B.kaldir(e); } } S.c = []; }
  if (!B.yonetici()) for (const v of A.ar) { if (!v.bk) continue; if (G.t - v.bkT > 1.2 || v.ol) { v.bk = null; continue; } v.bk.forEach((id, k) => { const e = id && G.E.find(e => e.id === id); if (!e || e.dead || k > v.P.koltuk.length) return; const g = B.koltuk(v, k); v.m.g.localToWorld(t1.set(g[0], g[1] - (k ? .72 : .74), g[2])); e.vis = v.m.o.visible; e.o.visible = v.m.o.visible; B.oturt(e, dt, t1.x, t1.y, t1.z, v.h); s.add(e); }); } for (const e of S.on) if (!s.has(e) && e.otur) B.kaldir(e); S.on = s; }
