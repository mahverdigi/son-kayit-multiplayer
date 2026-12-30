// Düşmanların ekip aklı: biri bastırırken öteki dolanır, siperdekini bombayla çıkarır, tek kalan pusu kurar, nöbetçi boş dolaşmaz.
import * as T from 'three';
import * as Snd from './sound.js';
const V3 = T.Vector3, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], angd = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), v1 = new V3(), v2 = new V3(), v3 = new V3();
export const ATIS = .95, BIRAK = .42; // atma hareketi: süre, bombanın elden çıktığı an
const kat = e => e.D.tac < .6 ? 0 : e.D.tac < .95 ? 1 : 2; // kolay, orta, zor
export const cephane = e => { const k = kat(e); e.fr = Math.random() < [.4, .75, 1][k] ? 1 + (Math.random() < [0, .25, .6][k] ? 1 : 0) : 0; e.sm = Math.random() < [.15, .45, .7][k] ? 1 : 0; e.boT = rnd(.5, 2); };
// ---- bomba: engellerin üstünden aşan bir yay bulunursa atılır
export function yay(W, o, q) {
  const dx = q.x - o.x, dz = q.z - o.z, d = Math.hypot(dx, dz) || .1, dy = q.y - o.y;
  for (const a of [.5, .8, .28, 1.02]) {
    const c = Math.cos(a), k = 2 * c * c * (d * Math.tan(a) - dy); if (k <= 0) continue; const v = Math.sqrt(9.8 * d * d / k); if (v > 15) continue; const V = new V3(dx / d * c * v, Math.sin(a) * v, dz / d * c * v), S = d / (c * v); let ok = true; v1.copy(o);
    for (let i = 1; i <= 9 && ok; i++) { const t = S * .94 * i / 9; v2.set(o.x + V.x * t, o.y + V.y * t - 4.9 * t * t, o.z + V.z * t); v3.copy(v2).sub(v1); const l = v3.length(); if (W.blocked(v1, v3.divideScalar(l || 1), l + .04)) ok = false; v1.copy(v2); } if (ok) return V;
  } return null;
}
const EY = .36, el = e => { const p = e.o.position; return new V3(p.x + Math.sin(e.yaw) * .3, p.y + 1.78 - (e.thC ? EY : 0), p.z + Math.cos(e.yaw) * .3); };
function hazirla(e, q, tur) { // tur 1 parça tesirli, 0 sis
  const G = e.G, o = e.o.position, w = Math.atan2(q.x - o.x, q.z - o.z); v3.set(o.x + Math.sin(w) * .3, o.y + 1.78, o.z + Math.cos(w) * .3); const a = v3.clone(), al = a.clone().setY(a.y - EY); // siperde çömelmişse ayağa kalkmadan atar
  e.thC = (e.crouch || e.cv?.low) && yay(G.W, al.clone(), q) ? 1 : 0; if (!e.thC && !yay(G.W, a.clone(), q)) return false; v3.copy(e.thC ? al : a);
  e.thT = ATIS; e.thQ = q; e.thY = w; e.thK = tur; e.crouch = !!e.thC; const m = e.thM = new T.Mesh(G.fx.ng, G.fx.nm); m.position.copy(v3); G.scene.add(m); Snd.play('clink', { g: .5, r: 1.5, pos: o, wet: .2 }); return true;
}
export function elBos(e, dusur) { if (e.thM) { e.G.scene.remove(e.thM); e.thM = null; if (dusur && e.thK && e.thT < ATIS * .8) at(e.G, e.o.position.clone().setY(e.o.position.y + 1), new V3(rnd(-.8, .8), .6, rnd(-.8, .8)), 1, e, Math.max(.6, 5 - (ATIS - e.thT))); } e.thT = 0; }
// bomba havada: seken ses, yakındakiler kaçar, patlar ya da sis çıkar. iz: başkasının yönettiği düşman attı
export function at(G, o, v, tur, e, sure = 5 - (ATIS - BIRAK), iz) { /* 8.3-bulut: düşmanın bombası da pim çekildikten 5 sn sonra patlar */
  let n = 0; if (!iz) G.bmYay?.(o, v, tur, sure); const zor = e ? [.55, .8, 1][kat(e)] : [.55, .8, 1][G.diff < .8 ? 0 : G.diff < 1.4 ? 1 : 2];
  G.fx.nade(o, v, q => { if (n++ < 4) Snd.play('i_metal', { g: .75 / n, r: tur ? 1.3 : 1.6, pos: q, wet: .5 }); if (n === 1 && tur && !iz) for (const x of G.A) kacin(x, q); }, q => { if (tur) G.boom(q.clone(), zor, iz); else { if (!iz) G.sisCik(q); } }, tur ? sure : 1.7, tur);
}
export function atisAdim(e, dt) { // Enemy.update içinden
  const a = e.thT; e.thT -= dt; if (a > BIRAK && e.thT <= BIRAK) { const o = el(e), v = yay(e.G.W, o, e.thQ) || v3.set(e.thQ.x - o.x, 0, e.thQ.z - o.z).normalize().multiplyScalar(7).setY(4).clone(); if (e.thM) { e.G.scene.remove(e.thM); e.thM = null; } Snd.cloth(.12); at(e.G, o, v, e.thK, e); } if (e.thT <= 0) { e.thT = 0; e.cv = null; e.cvN = 0; }
}
// yakına düşen bombadan uzağa, mümkünse duvar arkasına koşar
export function kacin(e, q) {
  if (e.dead || e.friend || e.thT > 0 || ['surrender', 'down', 'bound'].includes(e.st)) return; const a = e.o.position, d0 = a.distanceTo(q); if (d0 > 6.5 || Math.random() > (e.mate ? 1 : [.55, .85, 1][kat(e)])) return; const W = e.G.W; let b = null, bs = -1e9; v2.set(q.x, q.y + .3, q.z);
  for (let i = 0; i < 9; i++) { const p = W.randomNear(a, 2.5, 8), d = hyp(p, q); if (d < d0) continue; const s = Math.min(d, 9) + (W.los(v2, v1.set(p.x, p.y + .9, p.z)) ? 0 : 5) - hyp(p, a) * .45; if (s > bs) { bs = s; b = p; } } if (!b) return; e.goto(b); e.dgT = 2.1; e.crouch = false; e.cv = null; e.yn = 0; if (!e.mate) e.G.shout?.(e, pick(['Bomba! Kaç!', 'Bomba!'])); }
// siperdeki ya da kıpırdamayan hedefe bomba; açıkta kalana sis
export function bomba(e, dt, d) {
  if ((e.boT -= dt) > 0 || !(e.fr > 0 || e.sm > 0)) return; e.boT = rnd(.45, 1); const G = e.G, k = e.know, P = e.T; if (!k || !G.fx?.nade || G.mode === 'menu' || e.reload > 0 || e.flinch > 0 || e.yn > 0 || P.dead) return; if (G.frT - G.t > 40) G.frT = 0; const l = hyp(k, e.o.position), z = kat(e);
  if (e.fr > 0 && G.t > (G.bmB || 8) && G.t > (G.frT || 0) && l > 7.5 && l < 25 && (e.sees ? z > 0 && e.seenT > 3.5 && P.speed < .4 && l > 10 : e.lost > .9 && e.lost < 9 && e.gor) && Math.random() < [.3, .5, .7][z]) {
    for (const x of G.A) if (!x.dead && x !== e && (x.tk === e.tk || x.civ) && (!x.mate || x.civ) && !x.friend && hyp(x.o.position, k) < 6.5) return; const h = rnd(.2, 1.3) * e.D.err, a = rnd(0, 6.28), p = e.o.position, q = new V3(k.x + Math.cos(a) * h + (p.x - k.x) / l * .9, 0, k.z + Math.sin(a) * h + (p.z - k.z) / l * .9); q.y = G.W.yer(q.x, q.z, k.y) + .1;
    if (hazirla(e, q, 1)) { e.fr--; G.frT = G.t + [22, 11, 6.5][z] * rnd(.8, 1.3); G.shout?.(e, pick(['Bomba atıyorum!', 'Bombayla çıkarın onu!', 'El bombası!'])); return; }
  }
  if (e.sm > 0 && (e.hp < 55 || e.fear > .45) && (e.sees || e.lost < 2.5) && l > 9 && Math.random() < .5) sis(e, k);
}
export function sis(e, k) { const p = e.o.position, l = hyp(k, p), c = Math.min(4.5, l * .4), q = new V3(p.x + (k.x - p.x) / l * c, 0, p.z + (k.z - p.z) / l * c); q.y = e.G.W.yer(q.x, q.z, p.y) + .1; if (!hazirla(e, q, 0)) return false; e.sm--; e.G.shout?.(e, 'Sis atıyorum!'); return true; }
// ---- nöbet yerleri: sırtı duvara yakın, önü uzağı gören üç nokta; her birinin bakış yönü belli
export function nobet(e) {
  const G = e.G, W = G.W, H = e.home, L = [], S = []; for (let i = 0; i < 12; i++) { const q = W.randomNear(H, i ? 1.2 : 0, 10), o = v1.set(q.x, q.y + 1.5, q.z).clone(); let uz = 0, yon = 0, kisa = 9; for (let a = 0; a < 8; a++) { const w = a * .785 + .2, h = W.ray(o, v2.set(Math.sin(w), 0, Math.cos(w)), 24), t = h ? h.t : 24; if (t > uz) { uz = t; yon = w; } if (t < kisa) kisa = t; } let s = Math.min(uz, 20) * .4 + (kisa < 1.3 ? 3 : 0); for (const x of G.E) if (x !== e && !x.dead && x.rt) for (const r of x.rt) s -= Math.max(0, 4 - hyp(r, q)); q.bak = yon; S.push([s, q]); }
  S.sort((a, b) => b[0] - a[0]); for (const [, q] of S) if (L.length < 3 && !L.some(r => hyp(r, q) < 3.2)) L.push(q); return L;
}
// ---- pusu: hedefin geleceği yolu gören, ama uzaktan görünmeyen köşe
export function pusu(e, sure) {
  const G = e.G, W = G.W, a = e.o.position, k = e.know || e.T.pos, S = []; v3.set(k.x, k.y + 1.5, k.z); const goz = v3.clone();
  for (let i = 0; i < 12; i++) { const q = W.randomNear(a, 1, 12); if (W.los(goz, v1.set(q.x, q.y + 1.3, q.z))) continue; S.push([hyp(q, a) * .7 - Math.min(14, hyp(q, k)) * .4 + rnd(0, 3), q]); } S.sort((x, y) => x[0] - y[0]);
  for (const [, q] of S.slice(0, 2)) { const y = W.path(k, q); if (y.length < 3) continue; let b = null; v3.set(q.x, q.y + 1.3, q.z); for (let i = y.length - 2; i >= 0; i--) { const p = y[i], l = hyp(p, q); if (l > 13) break; if (l > 1.6 && W.los(v3, v1.set(p.x, p.y + 1.2, p.z))) b = p; else if (b) break; } if (!b) continue; e.st = 'guard'; e.gt = sure || rnd(12, 26); e.low1 = Math.random() < .55; e.crouch = false; e.cv = null; e.yn = 0; e.gl = Math.atan2(b.x - q.x, b.z - q.z); e.pu = 1; e.goto(q); return true; }
  return false;
}
// ---- dolanma: başka yönden, hedefin en az gördüğü yoldan
function dolan(e, k, yon) {
  const W = e.G.W, S = [], goz = new V3(k.x, k.y + 1.5, k.z); for (let i = 0; i < 14; i++) { const q = W.randomNear(k, 4.5, 12), an = Math.abs(angd(Math.atan2(q.x - k.x, q.z - k.z) - yon)); if (an < .85 || !W.los(goz, v1.set(q.x, q.y + 1.4, q.z))) continue; S.push([an * 3 - hyp(q, e.o.position) * .12 + Math.max(-2, Math.min(4, q.y - k.y)) * .7, q]); } S.sort((a, b) => b[0] - a[0]); let b = null, bs = -1e9;
  for (const [s, q] of S.slice(0, 2)) { const y = W.path(e.o.position, q); if (!y.length) continue; let g = 0, n = 0, L = 0; for (let i = 1; i < y.length; i++) L += hyp(y[i], y[i - 1]); if (L > 48) continue; for (let i = 0; i < y.length - 2; i += 2) { n++; if (W.los(goz, v1.set(y[i].x, y[i].y + 1.2, y[i].z))) g++; } const m = n ? g / n : 1, v = s - m * 6 - L * .05; if (v > bs) { bs = v; b = { q, y, m }; } }
  if (!b || b.m > .75) return false; b.y.shift(); Object.assign(e, { st: 'hunt', path: b.y, goalP: b.q, know: k.clone(), srch: k.clone(), yn: 12, cv: null, t: 0, crouch: false, flk: false, hn: 0 }); if (b.m > .35 && e.sm > 0) sis(e, k); return true;
}
// ================= MANGA: dört beş kişilik grup, görev paylaşımı ve sıra =================
// yerles: herkes uzakta kendi siperine geçer · sar: ikisi sırayla yanlara ilerler, kalanlar ateşle tutar · bas: iki yandan birden girilir
// ara: ses kesildiyse son görülen yere bakılır · cekil: yarısı düşerse geri çekilip toparlanırlar
const yakm = (m, e) => { let d = 1e9; for (const x of m.u) d = Math.min(d, hyp(x.o.position, e.o.position)); return d; };
const uygun = (G, e) => !(e.dead || e.gone || e.take || e.otur || e.mate || e.friend || e.kisi || e.grd || e.pu) && ['combat', 'hunt', 'cover', 'guard'].includes(e.st) && (e.mg || e.sees || e.st === 'combat' || e.st === 'cover' || e.av || G.t - (e.duyT ?? -99) < 15);
const birak = e => { e.mg = e.mv = null; e.rol = null; e.mR = 0; e.dur = 0; };
export const duy = (e, p) => { const m = e.mg; e.duyT = e.G.t; if (!m) return false; if (e.G.t - m.kt > 1.2 && !m.u.some(x => x.sees)) { m.K.copy(p); m.kt = e.G.t; if (m.faz === 'ara') { m.faz = 'yerles'; m.ft = 0; } } return m.u.length > 1 || m.faz !== 'ara'; };
// siper noktası: hedeften R uzakta, istenen yönde; çömelince gizli, doğrulunca gören yer en iyisi
function mevzi(e, m, a, R, uzak) {
  const G = e.G, W = G.W, K = m.K, goz = new V3(K.x, K.y + 1.5, K.z), c = new V3(K.x + Math.sin(a) * R, K.y, K.z + Math.cos(a) * R); if (W.ter) c.y = W.gy(c.x, c.z); let b = null, bs = 1e9;
  for (let i = 0; i < 12; i++) { const q = i < 9 ? W.randomNear(c, 0, R * .4 + 2) : W.randomNear(e.o.position, .5, 9), dq = hyp(q, K); if (i > 8 && dq < R * .6) continue; const giz = !W.los(goz, v1.set(q.x, q.y + .9, q.z)), gor = W.los(goz, v1.set(q.x, q.y + 1.52, q.z)); let s = Math.abs(dq - R) * .5 + Math.abs(angd(Math.atan2(q.x - K.x, q.z - K.z) - a)) * 3.4 + hyp(q, e.o.position) * .1 + (giz ? gor ? -4 : e.rol === 'manevra' ? -2.4 : 0 : uzak ? 1 : 4) + (uzak && !gor ? 5 : 0) - Math.max(-2, Math.min(6, q.y - K.y)) * (uzak ? .9 : .4); for (const x of m.u) if (x !== e && x.mv) s += Math.max(0, 3.6 - hyp(x.mv.p, q)) * 2; if (s < bs) { bs = s; b = { p: q, low: giz && gor }; } }
  return b;
}
const yolu = (e, p, R) => { const y = e.G.W.path(e.o.position, p); let L = 0; for (let i = 1; i < y.length; i++) L += hyp(y[i], y[i - 1]); if (!y.length || L > R * 3 + 34) return null; y.shift(); return y; };
// bir sonraki sipere koşar; yolun çoğu açıksa önce sis atar
function sicra(e, m, a, R, yn = 9) {
  const v = mevzi(e, m, a, R), y = v && yolu(e, v.p, R); if (!y || hyp(v.p, e.o.position) < 1.6) return false; e.mR = R; e.mA = a; e.mv = v; Object.assign(e, { st: 'hunt', path: y, goalP: v.p, yn, cv: null, t: 0, crouch: false, flk: false, hn: 0, dur: 0 });
  if (e.sm > 0 && kat(e) > 0) { let g = 0, n = 0; v3.set(m.K.x, m.K.y + 1.5, m.K.z); const goz = v3.clone(); for (let i = 0; i < y.length; i += 2) { n++; if (W_los(e, goz, y[i])) g++; } if (n > 2 && g / n > .55 && hyp(e.o.position, m.K) > 9) sis(e, m.K); } return true;
}
const W_los = (e, goz, p) => e.G.W.los(goz, v1.set(p.x, p.y + 1.2, p.z));
// komut verenin el işareti
const isaret = (e, p) => { if (!e || e.reload > 0 || e.thT > 0) return; e.isT = 1.1; e.isP = p.clone(); };
function roller(m) { // uzaktan destek, ateşle tutanlar, yandan ilerleyenler
  const G = m.G, u = m.u.slice(), n = u.length; m.rolT = 0; for (const e of u) e.rol = null; const s = u.filter(e => e.kind === 'sniper').sort((a, b) => hyp(b.o.position, m.K) - hyp(a.o.position, m.K))[0]; if (s && n > 1) s.rol = 'destek';
  const r = u.filter(e => !e.rol).sort((a, b) => (b.kind === 'shotgun' ? .5 : 0) + b.nerve + b.hp * .004 - (a.kind === 'shotgun' ? .5 : 0) - a.nerve - a.hp * .004), k = r.length > 2 ? 2 : r.length > 1 || (s && n > 1) ? 1 : 0; r.forEach((e, i) => { e.rol = i < k && !e.nob ? 'manevra' : 'ates'; e.adN = 0; });
  const A = u.filter(e => e.rol !== 'manevra'), c = A.length ? A : u; let x = 0, z = 0; for (const e of c) { x += e.o.position.x - m.K.x; z += e.o.position.z - m.K.z; } m.a0 = Math.atan2(x, z);
  const M = u.filter(e => e.rol === 'manevra'), yon = e => angd(Math.atan2(e.o.position.x - m.K.x, e.o.position.z - m.K.z) - m.a0); M.sort((a, b) => yon(b) - yon(a)); if (M.length === 2) { M[0].yan = 1; M[1].yan = -1; } else if (M[0]) M[0].yan = yon(M[0]) < 0 ? -1 : 1; let j = 0; for (const e of u) if (e.rol === 'ates') e.yan = j++ % 2 ? -1 : 1; for (const e of u) e.mv = null;
}
const HALKA = { destek: [27, 27], ates: [15, 13], manevra: [14, 11] };
function yerVer(m, e) { const o = m.ol, h = HALKA[e.rol] || HALKA.ates, R = h[0] * (e.rol === 'destek' ? 1 + (o - 1) * .9 : o), a = m.a0 + (e.rol === 'destek' ? 0 : e.rol === 'ates' ? e.yan * .42 : e.yan * 1.05); e.mR = R * .8; e.mA = a; if (e.nob) { e.mv = { p: e.nob.clone(), low: false }; return; } const v = mevzi(e, m, a, R, e.rol === 'destek'), y = v && yolu(e, v.p, R); e.mv = y ? v : { p: e.o.position.clone(), low: true }; if (y && e.st === 'hunt' && !(e.yn > 0)) { e.path = y; e.goalP = v.p; } }
const faz = (m, f) => { m.faz = f; m.ft = 0; };
const halka = (m, e) => (HALKA[e.rol] || HALKA.ates)[0] * (e.rol === 'destek' ? 1 + (m.ol - 1) * .9 : m.ol);
// uzaktan çatışmaya giren halkasına kadar siperden sipere, dokuz on metrelik sıçramalarla yaklaşır; aynı anda en çok iki kişi koşar
function yanas(m, e) { const K = m.K, p = e.o.position, l = hyp(p, K), h = halka(m, e), b = Math.atan2(p.x - K.x, p.z - K.z), a = m.a0 + (e.rol === 'destek' ? 0 : e.rol === 'ates' ? e.yan * .42 : e.yan * 1.05), R = Math.max(h, l - rnd(8, 12)); return sicra(e, m, b + Math.max(-.5, Math.min(.5, angd(a - b))), R, 6); }
export function manga(G, dt) {
  if (!G.mg || G.t < G.mgT || G.mgW !== G.W) G.mg = []; G.mgT = G.t; G.mgW = G.W; const M = G.mg;
  for (const e of G.E) { if (!uygun(G, e)) { if (e.mg) { e.mg.rolT = 1; birak(e); } continue; } if (e.mg) continue; let b = null, bd = 34; for (const m of M) if (m.u.length && m.u.length < 5 && m.tk === e.tk) { const d = yakm(m, e); if (d < bd) { bd = d; b = m; } } if (!b) M.push(b = { G, tk: e.tk, u: [], K: (e.know || e.srch || e.T.pos).clone(), kt: G.t, faz: 'yerles', ft: 0, n0: 0, sT: 3, ol: Math.min(1.45, G.map?.L.see || 1) }); b.u.push(e); e.mg = b; b.rolT = 1; b.n0 = Math.max(b.n0, b.u.length); }
  for (const m of M) {
    m.u = m.u.filter(e => !e.dead && !e.gone && e.mg === m); const u = m.u, n = u.length; if (!n) continue; const z = [1.5, 1, .72][kat(u[0])], gz = u.filter(e => e.sees), K = m.K; m.ft += dt; if (gz.length) { K.copy(gz[0].T.pos); m.kt = G.t; }
    m.K0 ??= K.clone(); if (hyp(m.K0, K) > 9 && m.faz !== 'bas') { m.K0.copy(K); m.rolT = 1; if (m.faz !== 'cekil') faz(m, 'yerles'); } if (m.rolT) roller(m);
    for (const e of u) if (!e.sees && !(e.yn > 0)) { const k = e.kS ??= new V3(1e4, 0, 0); if (hyp(k, K) > 2.2 * e.D.err + .8 || !e.know) { const h = rnd(0, 1.5) * e.D.err, a = rnd(0, 6.28); k.set(K.x + Math.cos(a) * h, K.y, K.z + Math.sin(a) * h); } e.know = k; if (e.st === 'guard') { e.st = 'hunt'; e.t = 0; e.path = []; e.crouch = false; } }
    const bos = u.find(e => !e.mv && !(e.yn > 0) && e.st === 'hunt'); if (bos && bos.heavy()) yerVer(m, bos);
    // yarısı düştüyse geri çekilir
    if (m.n0 > 2 && n <= m.n0 / 2 && m.cN !== n && m.faz !== 'cekil') { m.cN = n; faz(m, 'cekil'); m.n0 = n + 1; for (const e of u) if (!e.nob) { e.yn = 0; e.adN = 0; if (e.sm > 0 && e.sees && hyp(e.o.position, K) > 6) sis(e, K); e.flee(); e.mv = null; } G.shout?.(u[0], pick(['Çekilin! Çekilin!', 'Geri! Toparlanın!'])); continue; }
    const men = u.filter(e => e.rol === 'manevra' && !e.nob), tut = u.filter(e => e.rol !== 'manevra'), hazir = e => !(e.reload > 0) && !(e.thT > 0) && !(e.dgT > 0) && !(e.yn > 0) && !(e.flinch > 0) && e.st !== 'cover' && e.hp > 35 && !(e.sees && e.ps === 'out'), kes = G.t - m.kt;
    if (m.faz === 'yerles' || m.faz === 'sar') { if ((m.yT = (m.yT ?? 1.5) - dt) <= 0) { const U = u.filter(e => !e.nob && e.st === 'combat' && hyp(e.o.position, K) > halka(m, e) * 1.3 + 2), c = U.filter(hazir).sort((a, b) => hyp(b.o.position, K) - hyp(a.o.position, K))[0]; if (!U.length) m.yT = 1; else if (c && u.filter(e => e.yn > 0).length < (n > 3 ? 2 : 1) && c.heavy()) { m.yT = rnd(1.8, 3.4) * z; if (yanas(m, c)) { const k = u.find(e => e !== c && e.st === 'combat'); for (const e of u) if (e !== c) e.kb = G.t + 3; if (k && Math.random() < .5) { isaret(k, c.mv.p); G.shout?.(k, pick(['İlerle, koruyorum!', 'Koş! Ateşle tutuyorum!'])); } } } } }
    switch (m.faz) {
      case 'yerles': { const y = u.filter(e => (e.st === 'combat' && hyp(e.o.position, K) < halka(m, e) * 1.4 + 3) || (e.mv && hyp(e.mv.p, e.o.position) < 1.8)).length; if ((y >= n * .7 && m.ft > 5 * z) || m.ft > (u.some(e => hyp(e.o.position, K) > 30 * m.ol) ? 34 : 17) * z) { faz(m, kes > 13 * z || !men.length ? 'ara' : 'sar'); m.sT = rnd(1, 3) * z; m.sS = rnd(17, 27) * z; } break; }
      case 'sar': if (kes > 13 * z) { faz(m, 'ara'); break; }
        if ((m.sT -= dt) <= 0) { const c = men.filter(hazir).sort((a, b) => a.adN - b.adN)[0]; if (c && c.adN < 3 && !men.some(e => e.yn > 0) && c.heavy()) { const a = m.a0 + c.yan * (1.15 + .42 * c.adN), R = Math.max(6.5, (HALKA.manevra[1] - 2 * c.adN) * m.ol); c.adN++; if (sicra(c, m, a, R)) { const k = tut.find(e => e.st === 'combat') || tut[0]; isaret(k, c.mv.p); if (kat(c)) for (const e of tut) e.kb = G.t + 4; G.shout?.(k || c, pick(c.yan > 0 ? ['Sen sağdan ilerle!', 'Sağa geç, tutuyorum!'] : ['Sen soldan ilerle!', 'Sola geç, tutuyorum!'])); } } m.sT = rnd(3.6, 6.4) * z; }
        if (m.ft > m.sS && men.length && (n > 1 || kat(u[0]) > 1)) { faz(m, 'bas'); m.gir = 0; m.bk = rnd(1.6, 2.6); const b = tut.find(e => e.fr > 0 && hyp(e.o.position, K) < 24); if (b && kat(b)) { b.boT = 0; G.frT = Math.min(G.frT || 0, G.t + .2); } isaret(tut[0], K); G.shout?.(tut[0] || u[0], pick(['Hazır olun... üç, iki...', 'Sardık onu, hazır olun!'])); } break;
      case 'bas': for (const e of tut) e.kb = G.t + 1; if (!m.gir && m.ft > m.bk) { m.gir = 1; m.bL = men.filter(e => e.hp > 35 && !(e.thT > 0) && !(e.dgT > 0)); } if (m.bL?.length && m.bL[0].heavy()) { const e = m.bL.shift(), a = Math.atan2(e.o.position.x - K.x, e.o.position.z - K.z); if (e.mg === m && sicra(e, m, a + e.yan * .25, 3.6, 8)) { e.mR = 2.5; G.shout?.(e, pick(['Giriyorum!', 'Şimdi! Girin!'])); } }
        if (m.ft > 13 * z || (m.gir && m.ft > 5 && !men.length)) { m.a0 += rnd(-.6, .6); faz(m, 'yerles'); m.bL = null; for (const e of u) { e.adN = 0; e.mv = null; } } break;
      case 'ara': { const c = men[0] || u.find(e => !e.nob && e.kind !== 'sniper') || u[0]; if (kes < 1 || gz.length) { faz(m, 'yerles'); for (const e of u) e.mv = null; break; } if (!m.arB || m.arB !== c) { m.arB = c; c.mv = { p: G.W.randomNear(K, 0, 1.6), low: false }; c.path = []; c.t = 0; G.shout?.(c, pick(['Ben bakıyorum, kapıyı tut.', 'Sesi kesildi, bakıyorum.'])); }
        if (hyp(c.o.position, K) < 3 ? (m.arT = (m.arT || 0) + dt) > 2.5 : m.ft > 26) { m.arT = 0; m.arB = null; if (G.hunt && !c.T.dead) { K.copy(G.W.randomNear(c.T.pos, 1, 7 * c.D.err) || c.T.pos); m.kt = G.t; faz(m, 'yerles'); m.K0.copy(K); m.rolT = 1; } else { G.shout?.(c, pick(['Burada yok. Dağılın, arayın.', 'Kaçmış. Gözünüzü açın.'])); for (const e of u) { birak(e); e.av = 0; e.duyT = -99; e.srch = K.clone(); e.know = null; e.hn = 0; e.path = []; e.crouch = false; e.t = rnd(.3, 2.5); } m.u = []; } } break; }
      case 'cekil': if (m.ft > rnd(9, 15) * z) { faz(m, kes > 13 * z ? 'ara' : 'yerles'); m.rolT = 1; } break;
    }
  }
  if (M.length > 6 || M.some(m => !m.u.length)) G.mg = M.filter(m => m.u.length);
  // iki küçük artık grup birleşir
  for (const a of G.mg) for (const b of G.mg) if (a !== b && a.tk === b.tk && a.u.length && b.u.length && a.u.length + b.u.length < 6 && a.faz !== 'bas' && b.faz !== 'bas' && yakm(a, b.u[0]) < 26 && hyp(a.K, b.K) < 12) { for (const e of b.u) { e.mg = a; a.u.push(e); } b.u = []; a.rolT = 1; a.n0 = a.u.length; }
}
// mevziye giderken: açıkta koşar, gizliyken eğilerek ilerler, arada durup dinler. Hız döner
export function hiz(e, dt) {
  const p = e.o.position, m = e.mg, K = m ? m.K : e.know || p, l = hyp(p, K); if ((e.acT = (e.acT || 0) - dt) <= 0) { e.acT = .6; e.acik = l < 48 && e.G.W.los(v1.set(K.x, K.y + 1.5, K.z), v2.set(p.x, p.y + 1.25, p.z)); }
  if (e.dur > 0) { e.dur -= dt; e.crouch = true; return 0; } e.sic = (e.sic ?? rnd(5, 10)) - e.spd * dt; if (e.sic <= 0 && !e.acik && l < 36) { e.sic = rnd(6, 11); e.dur = rnd(.8, 1.9); }
  if (m?.faz === 'ara') { e.crouch = false; return 1.45; } if (e.acik) { e.crouch = false; return 3.7; } e.crouch = l < 21; return e.crouch ? 1.7 : l > 36 ? 2.9 : 2.2;
}
// mevzide beklerken: alçak siperin arkasında çömelir, arada doğrulup bakar
export function bekle(e, dt) { if (!e.mv.low) { e.crouch = !!(e.nob ? 0 : e.rol !== 'manevra' || e.pkS); return; } if ((e.pkT = (e.pkT ?? rnd(.6, 2)) - dt) <= 0) { e.pkS = !e.pkS; e.pkT = e.pkS ? rnd(1, 2.1) : rnd(1.6, 4.2); } e.crouch = !e.pkS; }
// keskin nişancının dürbünü nişan alırken parlar: oyuncu yerini anlayıp siper alabilsin
let parM; export function parilti(e) {
  const on = !e.dead && e.sees && e.st === 'combat' && !e.crouch && e.aK > .8 && e.seenT > .25 && !(e.reload > 0) && !e.G.night; if (!on) { if (e.pr) e.pr.visible = false; return; }
  if (!parM) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,250,235,1)'); r.addColorStop(.12, 'rgba(255,244,220,.85)'); r.addColorStop(.35, 'rgba(255,236,200,.16)'); r.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); parM = new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true }); parM.color.setScalar(5); }
  if (!e.pr) { e.pr = new T.Sprite(parM); e.gun.add(e.pr); const b = e.gun.userData.muzzle; e.pr.position.set(0, b.y + .07, b.z * .46); } e.pr.visible = true; const d = e.o.position.distanceTo(e.G.P.pos); e.pr.scale.setScalar((.10 + d * .009) * (.75 + .25 * Math.sin(e.G.t * 7 + e.ph)));
}
// ---- ekip yönetimi: saniyede iki üç kez, çatışmadaki her öbek için
export function ekip(G) {
  if (G.ekT - G.t > 1) G.ekT = 0; if (G.t < (G.ekT || 0)) return; const gec = Math.min(.8, G.t - (G.ekT || G.t) + .4); G.ekT = G.t + .4; if (G.mode !== 'menu' && G.mode !== 'talim') manga(G, gec); let L = G.E.filter(e => !e.dead && !e.take && !e.otur && e.know && (e.st === 'combat' || e.st === 'hunt' || e.st === 'cover' || (e.st === 'guard' && !e.grd)));
  while (L.length) {
    const b = L.find(e => e.sees) || L[0], g = L.filter(e => e.tk === b.tk && hyp(e.o.position, b.o.position) < 30); L = L.filter(e => !g.includes(e)); const n = g.length, P = b.T, gz = g.filter(e => e.sees); for (const e of g) { e.grN = Math.max(e.grN || 0, n); e.bas = false; if (e.sees) e.gor = 1; }
    // görenin bilgisi ötekilere geçer
    if (gz.length) for (const e of g) if (!e.sees && !(e.yn > 0) && e.lost > 1.1 && Math.random() < e.D.team * .5) { const k = G.W.randomNear(P.pos, 0, 1.6 * e.D.err); if (k) { e.know = k; e.lost = Math.min(e.lost, 1.4); e.gor = 1; } }
    if (n === 1) { const e = b; if (e.grN > 1 && !e.sees && !e.yalniz && e.lost > 1.5 && !(e.reload > 0) && Math.random() < e.D.tac && e.heavy()) { e.yalniz = 1; if (pusu(e, rnd(16, 32))) G.shout?.(e, pick(['Tek kaldım!', 'Herkes gitti...'])); } continue; }
    const yn = g.filter(e => e.yn > 0), ats = g.filter(e => e.st === 'combat' && (e.sees || e.lost < 4)); for (const e of ats) if (e.kb > G.t) { e.bas = true; if (e.ps === 'hide' && !(e.reload > 0)) e.pt = Math.min(e.pt, .5); }
    if (!b.mg && yn.length < (n > 4 ? 2 : 1) && ats.length && !(G.dlT > G.t && G.dlT - G.t < 30)) { const c = g.filter(e => !(e.yn > 0) && !(e.thT > 0) && !(e.dgT > 0) && !(e.reload > 0) && e.st !== 'cover' && e.hp > 45 && e.fear < .5 && e.nerve > .35 && e.kind !== 'sniper' && (ats.length > 1 || ats[0] !== e) && !(e.sees && e.ps === 'out')).sort((x, y) => (x.sees ? 1 : 0) - (y.sees ? 1 : 0) || y.stm - x.stm)[0]; if (c && Math.random() < c.D.tac * .5 && c.heavy()) { const k = P.pos, m = ats.find(e => e !== c) || ats[0]; if (dolan(c, k.clone(), Math.atan2(m.o.position.x - k.x, m.o.position.z - k.z))) { yn.push(c); G.dlT = G.t + rnd(5, 9); G.shout?.(m, pick(['Ben bastırıyorum, dolan!', 'Yandan gir, seni koruyorum!'])); } else G.dlT = G.t + 2; } }
    if (yn.length) for (const e of ats) if (!(e.yn > 0)) { e.bas = true; if (e.ps === 'hide' && !(e.reload > 0)) e.pt = Math.min(e.pt, .5); }
    // hedef şarjör değiştirirken ya da yaralıyken üstüne gidilir
    const zayif = P === G.P && (P.heal > 0 || P.hp < 30) && kat(b) > 0 && (!b.mg || b.mg.faz === 'sar' || b.mg.faz === 'bas'); if (zayif && gz.length && !(G.bkT > G.t && G.bkT - G.t < 30)) { const e = g.find(e => e.nerve > .5 && e.hp > 50 && e.fear < .35 && e.D.tac > .6 && !(e.reload > 0) && !(e.thT > 0) && hyp(e.o.position, P.pos) < 17 && hyp(e.o.position, P.pos) > 4); if (e && Math.random() < .2 * e.D.agg) { G.bkT = G.t + 18; Object.assign(e, { st: 'hunt', cv: null, crouch: false, know: P.pos.clone(), srch: P.pos.clone(), yn: 5, t: 0 }); e.goto(P.pos); G.shout?.(e, pick(['Şimdi! Üstüne gidin!', 'Zayıf düştü, bastırın!'])); } }
  }
}
// şarjör değiştiren haber verir, siperdekiler onu korumak için çıkar
export const koru = e => { const G = e.G; let v = 0; for (const x of G.E) if (x !== e && x.tk === e.tk && !x.dead && x.st === 'combat' && x.ps === 'hide' && !(x.reload > 0) && hyp(x.o.position, e.o.position) < 18) { x.pt = Math.min(x.pt, rnd(.1, .4)); v = 1; } if (v) G.shout?.(e, pick(['Şarjör! Koruyun beni!', 'Mermim bitti, koru!'])); };
