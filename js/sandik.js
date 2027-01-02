// İşaret fişeği, insansız hava aracıyla gelen destek sandığı, sandığın ateşle kırılması.
// Fişeği atan düşme yerini ve geliş yönünü hesaplar, herkes aynı bilgiyle aynı uçuşu izler (olay 'fs'). Hasar 'sh', kırılma 's' olayıyla gider.
import * as T from 'three';
import { N } from './net.js';
import * as Snd from './sound.js';
import { sandikKur, sandikAg, enkazKur, saglam, doku, YARI, zar } from './sandik-ag.js';
import { parasutKur, parasutAc, parasutSon, parasutKop, fisekAg, ihaKur, isik, ASKI } from './sandik-hava.js';
import * as TA from './tasit.js';
const V3 = T.Vector3, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), hyp = Math.hypot, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), yum = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const num = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? cl(v, a, b) : d, UP = new V3(0, 1, 0), AS = new V3(0, -1, 0), v1 = new V3(), v2 = new V3(), v3 = new V3(), q1 = new T.Quaternion(), m1 = new T.Matrix4(), ZA = new V3(0, 0, 1);
const RZ = [.83, .28]; // rüzgâr
let D, X, G; export const init = d => { D = d; X = d.X; G = X.G; };
// L: sandıklar, F: yanan fişekler, E: savrulan parçalar, U: yerine uçan eşyalar
export const S = { L: [], F: [], E: [], U: [], no: 0, dT: 0, hiz: {}, bek: new Set(), is: null, isT: 0, uzT: 0, kap: 0 };
const NO = n => Number.isInteger(n) && n > 0 && n < 10 || typeof n === 'string' && /^f[\w-]{1,14}$/.test(n), bul = n => S.L.find(s => s.n === n), ozet = n => { let h = D.A.toh | 0; for (const c of String(n)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };

// ================= KURULUM =================
export function temizle() { for (const s of S.L) { s.o?.removeFromParent(); s.pr?.geometry.dispose(); s.pr?.removeFromParent(); s.h?.o.removeFromParent(); s.ses?.kes(); } for (const f of S.F) fisekSil(f); for (const e of S.E) e.sil(); isinBit(); S.L = []; S.F = []; S.E = []; S.U = []; S.hiz = {}; S.bek.clear(); iz?.m.removeFromParent(); iz = null; if (G?.P) G.P.fsA = null; el?.removeFromParent(); sahip = null; }
export function kur() {
  temizle(); S.no = 0; doku(); iz = izKur(); G.scene.add(iz.m);
  // ilk görünüşte takılma olmasın diye her parça açılışta bir kez çizdirilir
  const g = S.is = new T.Group(), k = sandikKur(), h = ihaKur(), p = parasutKur(0, () => 0); k.dl.count = 1; k.dl.visible = true; g.add(k.o, h.o, p, isik(1, 0, 0, 1)); g.position.y = -90; g.traverse(o => { o.frustumCulled = false; }); G.scene.add(g); S.isT = 3;
  // odaya sonradan giren: daha önce atılmış fişeklerin sandıkları yerde durur, kırılmışlar hiç kurulmaz
  if (D.online()) for (const v of [...N.kv.values()]) if (v?.t === 'fs') fisekGel(v, 1);
}
function isinBit() { if (!S.is) return; S.is.traverse(o => { if (o.geometry?.morphAttributes?.position) o.geometry.dispose(); }); S.is.removeFromParent(); S.is = null; }

// ================= AÇIK YER BUL =================
// üstü açık, düz, kuru ve engelsiz mi
const kon = () => G.map.L.id === 'konya', bos = (x, z, m) => { const c = G.W.pos(G.W.cell(x, z)); return hyp(c.x - x, c.z - z) < m; };
function acikMi(x, z, sb) {
  const W = G.W, L = G.map.L; if (L.derin?.(x, z) > .05 || L.oda?.(x, z) || W.gn(x, z, v1).y < .91) return false; for (const [a, b] of KN5) if (!bos(x + a, z + b, .75)) return false;
  // şehirde ışın yalnız oyuncunun çevresini görür; uzak yer için kutular haritadan sorulur
  if (kon()) { if (W.katli(x, z)) return false; const g = W.gy(x, z); if (L.yakinKutu(x, z, 6).some(b => b.b[1] > g + .4 && x > b.a[0] - .9 && x < b.b[0] + .9 && z > b.a[2] - .9 && z < b.b[2] + .9)) return false; let ag = 0; L.agacYakin(x, z, 3, () => { ag = 1; }); if (ag) return false; }
  else { for (const [a, b] of KN5) if (W.ray(v1.set(x + a, W.gy(x + a, z + b) + 60, z + b), AS, 59.4)) return false; v2.set(x, W.gy(x, z), z); W.slide(v2, .85); if (hyp(v2.x - x, v2.z - z) > .03) return false; }
  if ((D.A.mp || []).some(m => hyp(m.x - x, m.z - z) < 2.2)) return false; return sb || !D.A.ar.some(v => hyp(v.x - x, v.z - z) < 3.4);
}
const KN5 = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
// sb: yalnız haritaya bakar (savaşta herkes kendi hesaplar); gor: aranan ek koşul, sağlanan yer yoksa boş döner
export function yerBul(x, z, sb, gor, en = 60) { for (let r = 0; r < en; r += r < 20 ? 1.7 : 3.5) for (let i = 0, n = r ? 10 : 1; i < n; i++) { const a = i / n * 6.283 + r, X1 = x + Math.cos(a) * r, Z1 = z + Math.sin(a) * r; if ((!gor || gor(X1, Z1)) && acikMi(X1, Z1, sb)) return { x: Math.round(X1 * 100) / 100, z: Math.round(Z1 * 100) / 100 }; } if (gor) return null; const c = G.W.pos(G.W.cell(x, z)); return { x: c.x, z: c.z }; }

// ================= UÇUŞ =================
const HIZ = 43, UZ = 560, T1 = .9, YA = .85, YOL = HIZ * T1 + HIZ * YA, TB = (UZ - YOL) / HIZ; // TB: bırakma anı
// uçuş yüksekliği: yol üstündeki en yüksek yerin ve yapının üstünde
function irtifa(x, z, a) { const g = G.W.gy(x, z), dx = Math.sin(a), dz = Math.cos(a); let y = g + 56; for (let i = -8; i <= 8; i++) y = Math.max(y, G.W.gy(x + dx * i * 26, z + dz * i * 26) + 40); if (kon()) { for (let i = -9; i <= 9; i++) for (const b of G.map.L.yakinKutu(x + dx * i * 25, z + dz * i * 25, 13)) y = Math.max(y, b.b[1] + 13); return y; } for (let k = 0; k < 4; k++) { v1.set(x - dx * 260, y - 6, z - dz * 260); v2.set(dx, 0, dz); if (!G.W.ray(v1, v2, 520)) break; y += 34; } return y; }
// n: kimlik, a: geliş yönü, bek: kaç saniye sonra, hazir: doğrudan yerde
export function birak(n, x, z, o = {}) {
  if (bul(n) || D.varmi('s' + n)) return null; if (S.L.length > 11) { const e = S.L.findIndex(s => s.al); if (e < 0) return null; sil(S.L[e]); } const h = ozet(n), r = zar(h), a = o.a ?? r() * 6.283, g = G.W.gy(x, z), y0 = irtifa(x, z, a), don = (h >>> 3 & 1) * PI / 2 + (r() - .5) * .16;
  const s = { n, x, z, g, a, y0, don, t: -(o.bek || 0), k: null, o: null, pr: null, h: null, ses: null, ind: 0, al: 0, hp: 100, as: 0, dl: [], dY: 0, sm: 0, pT: 0, sT: 0, f: o.f || 0, oy: o.oy || 0, m: new T.Matrix4(), mi: new T.Matrix4() }; S.L.push(s); if (o.hazir) { s.t = TB + 30; kurS(s); in_(s, 1); } if (S.bek.delete(n)) kir(s, 0); return s;
}
function kurS(s) { if (s.k) return; s.k = sandikKur(); s.o = s.k.o; G.scene.add(s.o); // kumaş, sandığın yanındaki en boş yöne yığılır
  let en = -1, yn = 0; for (let i = 0; i < 8; i++) { const a = Math.atan2(RZ[1], RZ[0]) + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * PI / 4, h = G.W.ray(v1.set(s.x, s.g + .9, s.z), v2.set(Math.cos(a), 0, Math.sin(a)), 7), d = h ? h.t : 7; if (d > en + .5) { en = d; yn = a; } } s.pr = parasutKur(yn, (x, z) => G.W.gy(s.x + x, s.z + z) - s.g, ozet(s.n)); s.pr.visible = false; G.scene.add(s.pr); }
function sil(s) { s.o?.removeFromParent(); s.pr?.removeFromParent(); s.pr?.geometry.dispose(); s.h?.o.removeFromParent(); s.ses?.kes(); if (s.bx) engel(s, 0); S.L = S.L.filter(q => q !== s); }
const engel = (s, on) => { const W = G.W, A = D.A; if (on) { const c = Math.abs(Math.sin(s.don)) > .7, w = c ? .36 : .56, d = c ? .56 : .36; s.bx = { a: [s.x - w, s.g - .15, s.z - d], b: [s.x + w, s.g + .70, s.z + d], m: 'wood', sd: 1 }; W.block(s.bx, true); A.eng.push(s.bx); } else if (s.bx) { W.block(s.bx, false); A.eng = A.eng.filter(b => b !== s.bx); s.bx = null; } };
// yere değme: sandık zemine oturur, kumaş söner
function in_(s, sessiz) {
  s.ind = 1; s.tI = 0; const n = G.W.gn(s.x, s.z, v1).clone(); if (n.y < .97) { const k = Math.sqrt((1 - .9409) / Math.max(1e-6, n.x * n.x + n.z * n.z)); n.set(n.x * k, .97, n.z * k); } q1.setFromUnitVectors(UP, n); s.o.quaternion.copy(q1).multiply(new T.Quaternion().setFromAxisAngle(UP, s.don)); s.o.position.set(s.x, s.g - .012, s.z); s.o.updateMatrixWorld(true); s.m.copy(s.o.matrixWorld); s.mi.copy(s.m).invert(); s.pr.position.set(s.x, s.g, s.z); s.pr.rotation.set(0, 0, 0); s.pr.visible = true; engel(s, 1); s.h?.o.removeFromParent(); if (!sessiz || s.t < TB + 60) s.sm = s.f ? 18 : 55; if (sessiz) { parasutSon(s.pr, 9); s.tI = 9; return; }
  const p = s.o.position, d = uzak(s); if (d < 160) { Snd.play('i_body', { g: 1.7, r: .42, pos: p }); Snd.play('i_wood', { g: 1.5, r: .5, pos: p }); Snd.play('door', { g: .7, r: .6, pos: p, at: .05 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = G.fx.puff(v2.set(s.x + Math.cos(a) * .6, s.g + .12, s.z + Math.sin(a) * .6), v3.set(Math.cos(a) * rnd(1.4, 2.6), rnd(.1, .5), Math.sin(a) * rnd(1.4, 2.6)), rnd(.35, .6), rnd(1.1, 2), .42, [.62, .53, .40]); q.dr = 3; } } if (d < 14) G.P.shy = (G.P.shy || 0) - .02;
}
const uzak = s => hyp(s.x - G.P.pos.x, s.z - G.P.pos.z);
function ucus(s, dt) {
  s.t += dt; if (s.t < 0) return; const dx = Math.sin(s.a), dz = Math.cos(s.a), u = -UZ + HIZ * s.t; if (!s.h && u < 900 && !s.hB) { kurS(s); s.h = ihaKur(); G.scene.add(s.h.o); s.ses = motor(); }
  if (s.h) { // düz gelir, sandığı bırakınca yatarak döner ve yükselir
    const k = Math.max(0, s.t - TB - 2.2), y = s.y0 + (k ? Math.min(60, k * k * .55) : 0) + Math.sin(s.t * .9) * .35, d = k ? .0009 * Math.pow(Math.min(k * HIZ, 900), 1.75) * .35 : 0, yt = k ? yum(0, 2.5, k) * .42 : Math.sin(s.t * .7) * .02, o = s.h.o; o.position.set(s.x + dx * u - dz * d, y, s.z + dz * u + dx * d); o.rotation.set(-yum(0, 3, k) * .10 - .015, s.a - Math.atan(d ? .0009 * 1.75 * .35 * Math.pow(Math.min(k * HIZ, 900), .75) : 0), yt, 'YXZ'); s.h.don(dt); s.ses?.yer(o.position, v1.set(dx * HIZ, 0, dz * HIZ)); if (u > 1100) { o.removeFromParent(); s.ses?.kes(); s.h = s.ses = null; s.hB = 1; } }
  if (s.ind) return; const e = s.t - TB, o = s.o; if (!o) return; if (e < 0) { if (s.h) { s.h.o.updateMatrixWorld(true); o.position.set(...ASKI).applyMatrix4(s.h.o.matrixWorld); o.quaternion.copy(s.h.o.quaternion).multiply(q1.setFromAxisAngle(UP, PI / 2)); } return; }
  // bırakılan sandık önce hızını taşır, paraşüt dolunca yavaşlar, tam yerine iner
  const yol = e < T1 ? HIZ * e : HIZ * T1 + HIZ * YA * (1 - Math.exp(-(e - T1) / YA)), yc = s.y0 + ASKI[1], y = e < T1 ? yc - 4.9 * e * e : yc - 4.9 * T1 * T1 - 5.4 * (e - T1) - (9.8 * T1 - 5.4) * .6 * (1 - Math.exp(-(e - T1) / .6)); if (!s.bS) { s.bS = 1; Snd.play('clink', { g: 1.4, r: .5, pos: o.position }); }
  o.position.set(s.x + dx * (yol - YOL), y, s.z + dz * (yol - YOL)); const kl = y - s.g, sal = cl(kl / 14) * yum(.6, 2, e), w = 1.35, sx = Math.sin(e * w) * .13 * sal + Math.exp(-e * .7) * .35 * yum(.7, 1.3, e), sz = Math.cos(e * w * .87 + 1) * .08 * sal; q1.setFromEuler(eu.set(sz * dz - sx * dx * 0, 0, 0)); eu.set(sx * dz + sz * dx, s.don + (s.a + PI / 2 - s.don) * Math.exp(-e * .5) + Math.sin(e * .6) * .25 * cl(kl / 20) * yum(1, 3, e), -sx * dx + sz * dz, 'XZY'); o.quaternion.setFromEuler(eu);
  const p = s.pr; p.visible = e > .55; if (p.visible) { p.position.copy(o.position); p.rotation.set(eu.x, 0, eu.z, 'XZY'); parasutAc(p, cl((e - .55) / 1.35), e); if (!s.pS && e > 1.1) { s.pS = 1; const d = o.position.distanceTo(G.P.pos), g = cl(1.3 - d / 190); if (g > 0) { Snd.play('i_body', { g: 2.2 * g, r: .35, pos: o.position }); Snd.cloth(.6 * g); Snd.burst(380, .8, .5, .5 * g, { f2: 120 }); } } } if (y <= s.g) in_(s);
}
const eu = new T.Euler(0, 0, 0, 'XZY');

// ================= HER KARE =================
export function adim(dt) {
  if (S.isT > 0 && (S.isT -= dt) <= 0) isinBit(); elAdim(dt); isikT = null;
  for (const s of [...S.L]) { if (!s.ind || s.h) ucus(s, dt); if (!s.ind) continue; const d = uzak(s); if (s.tI < 9) { s.tI += dt; parasutSon(s.pr, s.tI); }
    if (!s.al) { const uz = d > (G.P.dbn || G.P.scp ? 130 : 44); if (uz !== s.uz || s.asG !== s.as) { s.uz = uz; s.asG = s.as; s.k.m.geometry = uz ? sandikAg().uzak : sandikAg().as[s.as]; s.k.dl.visible = !uz && s.dl.length > 0; } s.o.visible = d < 520; s.pr.visible = d < 320; }
    else if ((s.kT = (s.kT || 0) + dt) > 60 && s.pr) { s.pr.position.y -= dt * .08; if (s.kT > 68) { s.pr.removeFromParent(); s.pr.geometry.dispose(); s.pr = null; } }
    // inen sandığın yanında kırmızı işaret dumanı
    if (s.sm > 0 && (s.pT -= dt) <= 0) { s.sm -= .16; s.pT = .16; if (d < 130) G.fx.puff(v1.set(s.x + rnd(-.2, .2) + .8, s.g + .15, s.z + rnd(-.2, .2)), v2.set(rnd(.1, .7), rnd(1.6, 2.6), rnd(-.3, .3)), rnd(.3, .55), rnd(3, 4.6), .26, [1.0, .20, .13]); }
    if (!s.al && D.varmi('s' + s.n)) kir(s, 0); if (!s.al) ezme(s); }
  if (D.online() && (S.dT -= dt) <= 0) { S.dT = .15; for (const s of S.L) if (s.dY >= 1 && !s.al) { N.olay({ t: 'sh', n: s.n, d: Math.round(Math.min(160, s.dY)) }); s.dY = 0; } }
  for (const e of S.E) e.adim(Math.min(dt, .04)); if (S.E.some(e => e.bit)) S.E = S.E.filter(e => e.bit ? (e.sil(), false) : true);
  for (const u of S.U) { u.t += dt; const k = cl(u.t / .62), m = u.e.m; m.visible = true; m.position.set(u.x + (u.e.x - u.x) * k, u.y + (u.e.y - u.y) * k + Math.sin(k * PI) * .75, u.z + (u.e.z - u.z) * k); m.rotation.x = (1 - k) * 5 * u.d; if (k >= 1) { m.rotation.x = 0; if (uzak(u.e) < 25) Snd.play(u.e.k === 'yelek' || u.e.k === 'bandaj' ? 'i_body' : 'i_metal', { g: .22, r: rnd(.7, 1.1), pos: u.e }); } } if (S.U.length) S.U = S.U.filter(u => u.t < .62);
  for (const f of S.F) fisekAdim(f, dt); if (S.F.some(f => f.bit)) S.F = S.F.filter(f => !f.bit); isikAdim(); if (iz) iz.adim(dt);
}
// hızla çarpan araç sandığı dağıtır
const ezme = s => { if (G.P.arac && G.P.kol === 0) ez1(s, G.P.arac); for (const q of D.A.bosL || []) if (q.v.bos && !s.al) ez1(s, q.v); }; // boşta yuvarlanan araç da dağıtır
const ez1 = (s, v) => { if (Math.abs(v.v) < 5) return; const f = Math.sign(v.v), dx = s.x - v.x, dz = s.z - v.z, l = dx * Math.sin(v.h) * f + dz * Math.cos(v.h) * f, y = Math.abs(dx * Math.cos(v.h) - dz * Math.sin(v.h)); if (l > 0 && l < (v.P?.L || 4.4) / 2 + 1.1 && y < (v.P?.W || 1.9) / 2 + .5) hasar(s, 200, v1.set(Math.sin(v.h) * v.v * .5, 1, Math.cos(v.h) * v.v * .5)); };

// ================= VURUŞ VE KIRILMA =================
const MN = [-YARI.x, 0, -YARI.z], MX = [YARI.x, .745, YARI.z];
// en yakın sandığa ışın: yerel kutuda çözülür
export function isin(o, d, mx) {
  let b = null; for (const s of S.L) { if (!s.ind || s.al) continue; v1.set(s.x - o.x, s.g + .37 - o.y, s.z - o.z); const al = v1.dot(d); if (al < -1 || al > mx + 1 || v1.lengthSq() - al * al > .75) continue; v1.copy(o).applyMatrix4(s.mi); v2.copy(d).transformDirection(s.mi); let t0 = 0, t1 = b ? b.t : mx, ek = -1; const O = [v1.x, v1.y, v1.z], K = [v2.x, v2.y, v2.z]; let ok = 1; for (let i = 0; i < 3 && ok; i++) { if (Math.abs(K[i]) < 1e-7) { if (O[i] < MN[i] || O[i] > MX[i]) ok = 0; continue; } let a = (MN[i] - O[i]) / K[i], c = (MX[i] - O[i]) / K[i]; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; ek = i; } if (c < t1) t1 = c; if (t0 > t1) ok = 0; } if (!ok || ek < 0) continue; const n = [0, 0, 0]; n[ek] = -Math.sign(K[ek]); b = { s, t: t0, p: o.clone().addScaledVector(d, t0), n: new V3(...n).transformDirection(s.m), ek, yn: n[ek], O, K, b: { m: 'wood' } }; } return b;
}
// delik izi: mermi asıl kalasın yüzüne iner, hangi kalas olduğu bilinir
function delik(h) {
  const { s, ek, yn, O, K } = h, P = t => [O[0] + K[0] * t, O[1] + K[1] * t, O[2] + K[2] * t]; let q = P(h.t), e; if (ek === 2) e = Math.abs(q[0]) > .52 ? .4232 : .4012; else if (ek === 0) e = Math.abs(q[2]) > .325 || Math.abs(q[1] - .415) < .05 ? .6232 : .6012; else e = Math.abs(Math.abs(q[0]) - .335) < .042 ? .7442 : .7222; q = P(((ek === 1 ? e : e * yn) - O[ek]) / K[ek]); q[ek] = ek === 1 ? e : e * yn; if (ek === 1 && yn < 0) return; if (q[1] < .10 && ek !== 1) return;
  const ad = ek === 1 ? 'k' + cl(Math.floor((q[2] + .42) / .14), 0, 5) : (ek === 2 ? (yn > 0 ? 'a' : 'b') : yn > 0 ? 'c' : 'd') + cl(Math.floor((q[1] - .095) / .12), 0, 4); if (!saglam(s.as, ad)) return; v1.set(ek === 0 ? yn : 0, ek === 1 ? 1 : 0, ek === 2 ? yn : 0); v2.set(ek === 0 ? 0 : 1, 0, ek === 0 ? 1 : 0); v3.crossVectors(v1, v2); const b = rnd(.045, .062); m1.makeBasis(v2.multiplyScalar(b * 1.55), v3.multiplyScalar(b), v1).setPosition(q[0], q[1], q[2]); s.dl.push({ m: m1.clone(), ad }); if (s.dl.length > 28) s.dl.shift(); delikYaz(s);
}
const delikYaz = s => { const d = s.k.dl; d.count = s.dl.length; s.dl.forEach((q, i) => d.setMatrixAt(i, q.m)); d.instanceMatrix.needsUpdate = true; d.visible = !s.uz && d.count > 0; };
// kıymık, toz ve tahta sesi
function kiymik(h, k = 1) { const f = G.fx, n = h.n; f.kirinti(h.p, n, Math.round(7 * k), 3.4, [.62, .47, .28], .0085, 1.3); f.kirinti(h.p, n, Math.round(4 * k), 2.2, [.20, .19, .12], .010, 1.4); let q = f.puff(v1.copy(h.p).addScaledVector(n, .04), v2.copy(n).multiplyScalar(1.5), .07 * (.7 + .3 * k), .5, .5, [.66, .54, .38]); q.dr = 4; f.puff(v1.copy(h.p).addScaledVector(n, .06), v2.copy(n).multiplyScalar(.5).add(v3.set(rnd(-.3, .3), .2, rnd(-.3, .3))), .13, 1.1, .22, [.70, .60, .46]); Snd.play('i_wood', { g: 1.1, r: rnd(.78, 1.1), pos: h.p, wet: .25 }); }
// silaha göre sandık hasarı: tabanca 10, tüfek 6, pompalı 2 atış
const HS = { pistol: 10.5, smg: 9, keles: 17, piyade: 19, sniper: 51, shotgun: 6.6, knife: 9 };
export function vur(h, w, dmg = 30, d) { const s = h.s; kiymik(h, w === 'shotgun' ? .45 : w === 'sniper' ? 1.7 : 1); if (w !== 'knife') delik(h); hasar(s, HS[w] ?? cl(dmg * .4, 5, 60), d ? v3.copy(d).multiplyScalar(w === 'shotgun' || w === 'sniper' ? 2.4 : 1.5) : null); }
// bıçak: en yakın vuruş yolu
export function bicak(o, P, rg, h) { for (const k of [0, .16, -.16, .3, -.3]) { const y = P.yaw + k, d = new V3(-Math.sin(y) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(y) * Math.cos(P.pitch)), q = isin(o, d, rg + .25); if (q) { vur(q, 'knife', 0, null); if (h) hasar(q.s, 9); P.shy += .012; return true; } } return false; }
// başkasının mermisi: yalnız iz bırakır
export const sek = h => { kiymik(h, .7); delik(h); };
const itme = new V3(); function hasar(s, k, d, gelen) { if (s.al) return; s.hp -= k; if (!gelen) { s.dY += k; s.biz = 1; } if (d) itme.copy(d); if (s.hp <= 0) return kir(s, !gelen || (X.C.host && !D.varmi('s' + s.n))); const as = s.hp > 66 ? 0 : s.hp > 33 ? 1 : 2; if (as !== s.as) asama(s, as); }
function asama(s, as) { s.as = as; s.dl = s.dl.filter(q => saglam(as, q.ad)); delikYaz(s); if (uzak(s) > 70) return; const p = v1.set(s.x, s.g + .5, s.z).clone(); Snd.play('i_wood', { g: 1.6, r: .55, pos: p }); Snd.play('door', { g: .8, r: 1.5, pos: p }); G.fx.kirinti(p, UP, 14, 3.2, [.62, .47, .28], .013, 1.6); G.fx.puff(p, v2.set(0, .5, 0), .4, 1.3, .3, [.68, .58, .44]); }
export function patlama(q) { for (const s of [...S.L]) { if (!s.ind || s.al) continue; const d = hyp(s.x - q.x, s.g + .3 - q.y, s.z - q.z); if (d < 5.2) hasar(s, 190 * (1 - d / 5.6), v3.set(s.x - q.x, 0, s.z - q.z).normalize().multiplyScalar(4.5 * (1 - d / 6)).setY(2.2)); } }
function kir(s, bizden) {
  if (s.al) return; if (!s.ind) { kurS(s); in_(s, 1); } s.al = 1; s.hp = 0; s.sm = 0; if (bizden) D.olay({ t: 's', n: s.n }, 's' + s.n); engel(s, 0); s.o.removeFromParent(); if (s.pr) parasutKop(s.pr, (x, z) => G.W.yer(s.x + x, s.z + z, s.g + 1, .3) - s.g); const d = uzak(s), c = new V3(s.x, s.g + .45, s.z);
  if (d < 150) { const e = enkazKur(s.m, itme, (x, z, y) => G.W.yer(x, z, y, .4), (p, q, l) => { const h = G.W.ray(p, q, l); return h ? h.t : 9; }); let n = 0; e.ses = (p, h) => { if (h > 1.6 && n++ < 14 && uzak(s) < 45) Snd.play('i_wood', { g: .35, r: rnd(.7, 1.3), pos: p }); }; G.scene.add(e.m); S.E.push(e); if (S.E.length > 3) S.E.shift().sil();
    Snd.play('i_wood', { g: 2.4, r: .42, pos: c }); Snd.play('i_wood', { g: 1.8, r: .7, pos: c, at: .04 }); Snd.play('door', { g: 1.5, r: .75, pos: c, at: .02 }); for (const t of [.12, .2, .31]) Snd.play('i_wood', { g: rnd(.7, 1.1), r: rnd(.8, 1.4), pos: c, at: t }); G.fx.kirinti(c, UP, 34, 4.2, [.62, .47, .28], .015, 1.9); for (let i = 0; i < 11; i++) { const a = rnd(0, 6.283), q = G.fx.puff(v1.set(s.x + Math.cos(a) * .3, s.g + rnd(.15, .7), s.z + Math.sin(a) * .3), v2.set(Math.cos(a) * rnd(1, 2.6), rnd(.3, 1.4), Math.sin(a) * rnd(1, 2.6)), rnd(.35, .65), rnd(1, 2), .38, [.68, .58, .44]); q.dr = 3.4; } }
  itme.set(0, 0, 0); dok(s, d);
}
// bot açınca da herkeste kırılır
export const botAc = s => kir(s, true);
// içindekiler: herkeste aynı eşya, aynı yer
const icerik = (s, r) => {
  const l = [], say = (...a) => l.push(a), sec = L => { let t = r() * L.reduce((q, e) => q + e[1], 0); for (const e of L) if ((t -= e[1]) < 0) return e[0]; return L[0][0]; }, ol = D.online();
  if (!s.f) { say('maske'); say('maske'); if (ol) { say('maske'); say('maske'); } say('silah', 'sniper', { sus: 1, uz: 1 }); }
  else { const a = sec([['sniper', 45], ['piyade', 30], ['keles', 25]]); say('silah', a, r() < .6 ? { sus: 1, uz: 1 } : { uz: 1 }); if (D.A.alan || r() < .5) say('maske'); if (r() < .22) say('fisek'); if (r() < .5) say('sus'); if (r() < .5) say('uz'); }
  say('mermi'); say('mermi'); say('yelek'); if (ol) say('yelek'); say('bomba'); say('bandaj'); say(r() < .5 ? 'agri' : 'enerji');
  const db = ['kn', 'd4', 'd8'].filter(D.var); if (db.length) { say(sec([['d8', 45], ['d4', 35], ['kn', 20]].filter(e => db.includes(e[0])))); if (r() < .4) say(db[r() * db.length | 0]); } return l.filter(e => e[0] === 'silah' || D.var(e[0]));
};
function dok(s, d) { const r = zar(ozet('i' + s.n)), l = icerik(s, r), a0 = r() * 6.283; l.forEach(([k, si, ek], i) => { const a = a0 + i * 2.399, u = .55 + .27 * Math.sqrt(i) + r() * .15; let q = u; while (q > .3 && !bos(s.x + Math.cos(a) * q, s.z + Math.sin(a) * q, .5)) q -= .2; const x = s.x + Math.cos(a) * q, z = s.z + Math.sin(a) * q, e = D.esya(k, x, G.W.yer(x, z, s.g, .6), z, si, ek, `s${s.n}-${i}`); if (!e.es) return; if (k === 'yelek') e.m.scale.set(.86, 1, .8); if (d < 60) S.U.push({ e, t: -i * .02, x: s.x, y: s.g + .4, z: s.z, d: i & 1 ? 1 : -1 }); }); }
// yakındaki sandık için ipucu; E ile açılmaz
export function ipucu() { const P = G.P; if (P.near) return; for (const s of S.L) if (s.ind && !s.al && uzak(s) < 2.7 && Math.abs(P.pos.y - s.g) < 2) { P.near = { hik: () => { P.near = null; X.amm('Kapağı çivili. Ateş et ya da bıçakla kır'); } }; document.getElementById('bE').textContent = 'Sandığı ateş ederek kır'; return; } }

// ================= FİŞEK =================
let el = null, iz = null, sahip = null, isikT = null; const fF = new V3(), fX = new V3(), fZ = new V3(), kP = new V3(), dY = new V3(), uY = new V3(), sG = new V3();
const ustKapali = () => { const p = X.cam.position, L = G.map.L; return !!(G.W.ray(v1.copy(p), UP, 70) || L.oda?.(p.x, p.z)); };
export function at() {
  const P = G.P; if (!G.ac || !P || P.dead || P.fsA || G.state !== 'play' || G.over || X.elsiz() || P.arac || P.rl || P.heal > 0 || P.rev || P.atk || P.is) return; if (!(P.fisek > 0)) return X.amm('İşaret fişeğin yok'); if (ustKapali()) return X.amm('Üstün kapalı, fişeği açıkta at'); if (S.L.filter(s => !s.al && !s.ind).length > 2) return X.amm('Hava araçları meşgul, birazdan dene'); P.fsA = { t: 0, at: 0 }; X.kapat?.(); Snd.cloth(.3); Snd.play('clink', { g: .35, r: 1.2, at: .16 });
}
// sol el tabancayı göğe kaldırır, tetiği çeker, indirir
const FS = 1.75, FA = .82; function elAdim(dt) {
  const P = G.P, a = P.fsA; if (a) { a.t += dt; P.draw = Math.max(P.draw || 0, .42); if (P.dead || P.heli || P.arac || a.t > FS) P.fsA = null; else if (!a.at && a.t > FA) { a.at = 1; a.g = 1; atesle(); } if (a.g) a.g = Math.max(0, a.g - dt * 5); } if (el) el.visible = !!P.fsA && !P.dead; if (!P.fsA) return; el ??= (() => { const m = new T.Mesh(fisekAg().tabanca, TA.boyaliMalzeme()); m.frustumCulled = false; return m; })(); if (el.parent !== X.cam) X.cam.add(el); el.visible = true; poz();
}
function poz() { const a = G.P.fsA, c = X.cam, e = yum(0, .42, a.t) * (1 - yum(1.28, FS, a.t)), gt = a.g || 0; kP.set(-.225 + .05 * e, -.46 + .43 * e - .02 * gt, -.30 - .17 * e); fF.set(0, 0, -1).applyQuaternion(c.quaternion).setY(0).normalize(); dY.copy(fF).multiplyScalar(.42).addScaledVector(UP, .3 + .62 * e + .10 * gt).normalize(); sG.set(1, 0, 0).applyQuaternion(c.quaternion).setY(0).normalize(); uY.crossVectors(sG, dY).normalize(); m1.makeBasis(sG, uY, v1.copy(dY).negate()); el.position.copy(kP); el.quaternion.copy(c.quaternion).invert().multiply(q1.setFromRotationMatrix(m1)); return q1; }
export function el_(H, C) { const a = G.P?.fsA; if (!a || G.P.dead || !el) return H; const q = poz().clone(); fF.copy(dY).addScaledVector(uY, -.30).normalize(); fX.copy(sG).addScaledVector(fF, -sG.dot(fF)).normalize(); fZ.crossVectors(fX, fF); const p = C(kP.x, kP.y, kP.z).add(v1.set(0, -.034, .024).applyQuaternion(q)).addScaledVector(fF, -.083).addScaledVector(fX, -.037); return { p, q: new T.Quaternion().setFromRotationMatrix(m1.makeBasis(fX, fF, fZ)), curl: .80 }; }
function atesle() {
  const P = G.P, c = X.cam; P.fisek--; X.smN(); el.updateMatrixWorld(true); const p = el.localToWorld(new V3(0, .03, -.17)); fF.set(0, 0, -1).applyQuaternion(c.quaternion).setY(0).normalize(); /* atanın gördüğü, duvar arkasında kalmayan bir yer */ const gz = X.cam.position.clone(), gor = (x, z) => hyp(x - P.pos.x, z - P.pos.z) > 4 && G.W.los(gz, new V3(x, G.W.gy(x, z) + .7, z)), q = yerBul(P.pos.x + fF.x * 11, P.pos.z + fF.z * 11, 0, gor, 14) || yerBul(P.pos.x, P.pos.z, 0, gor, 32) || yerBul(P.pos.x, P.pos.z), id = 'f' + (D.online() ? String(N.me).replace(/\W/g, '').slice(0, 5) : '') + (++S.no).toString(36), a = Math.atan2(-fF.x, -fF.z) + rnd(.35, .6) * (Math.random() < .5 ? -1 : 1); const d = { t: 'fs', id, p: [p.x, p.y, p.z].map(v => Math.round(v * 100)), h: [q.x, q.z].map(v => Math.round(v * 100)), a: Math.round(a * 100) }; D.olay(d, 'fs' + id); fisekGel(d, 0, 1);
  P.shy = (P.shy || 0) + .03; P.kyv = (P.kyv || 0) + .8; G.fx.puff(p, v1.copy(dY).multiplyScalar(2.5), .16, .9, .5, [.8, .74, .7]); G.loud = true; for (const e of G.E || []) if (!e.dead) e.hear?.(P.pos, 45); X.amm(P.fisek ? `Fişek atıldı, kalan ${P.fisek}` : 'Fişek atıldı'); X.later(2.6, () => { if (!P.dead) D.soyle(['M: Fişeğini gördük, insansız hava aracı yolda. Sandık {y} yönüne inecek, {m} metre.'], new V3(q.x, 0, q.z)); });
}
// d: { id, p: atış yeri, h: düşme yeri, a: geliş yönü }; eski: önceden atılmış
export function fisekGel(d, eski, ben) {
  if (!d || typeof d.id !== 'string' || !NO(d.id) || !Array.isArray(d.p) || !Array.isArray(d.h) || !d.p.slice(0, 3).concat(d.h.slice(0, 2)).every(v => typeof v === 'number' && Number.isFinite(v)) || d.p.length < 3 || d.h.length < 2) return; const L = 5e5, h = d.h.map(v => num(v, -L, L) / 100), p = new V3(...d.p.slice(0, 3).map(v => num(v, -L, L) / 100)); if (bul(d.id) || S.F.some(f => f.id === d.id)) return;
  if (eski) return void birak(d.id, h[0], h[1], { a: num(d.a, -2e3, 2e3) / 100, f: 1, hazir: 1 }); if (hyp(h[0] - p.x, h[1] - p.z) > 90) return; birak(d.id, h[0], h[1], { a: num(d.a, -2e3, 2e3) / 100, bek: 6, f: 1 });
  const c = isik(26, 3.2, 1.8, 1.1), g = isik(2.6, .22, .12, 9), b = p.distanceTo(G.P.pos), f = { id: d.id, p0: p, p: p.clone(), t: 0, y: 88, c, g, s: tis(), son: p.clone(), bit: 0 }; G.scene.add(c, g); S.F.push(f); if (S.F.length > 5) { fisekSil(S.F.shift()); }
  Snd.play('shot_shotgun', { g: cl(1.1 - b / 260, .1, .9), r: 1.45, pos: p }); Snd.burst(1500, .7, 1.5, .34 * cl(1.1 - b / 120), { type: 'bandpass', f2: 420 });
}
const fisekSil = f => { f.c.removeFromParent(); f.g.removeFromParent(); f.c.material.dispose(); f.g.material.dispose(); f.s?.kes(); f.bit = 1; };
const YAN = 30; function fisekAdim(f, dt) {
  f.t += dt; const t = f.t, cik = 1 - Math.exp(-t / 1.05), in1 = Math.max(0, t - 3.2), y = f.y * cik - in1 * 2.35 - Math.max(0, 0), rz = Math.max(0, t - 1) * .55; f.p.set(f.p0.x + RZ[0] * rz + Math.sin(t * .9) * .5 * yum(3, 5, t), f.p0.y + y, f.p0.z + RZ[1] * rz + Math.cos(t * .7) * .5 * yum(3, 5, t));
  const gy = G.W.gy(f.p.x, f.p.z), yan = t < .06 ? 0 : (t < 3.1 ? .42 : 1) * (1 - yum(YAN - 3, YAN, t)), tit = .82 + .18 * Math.sin(t * 47) * Math.sin(t * 31 + 1) + rnd(-.08, .08); if (!f.pop && t > 3.1) { f.pop = 1; const d = f.p.distanceTo(G.P.pos); Snd.play('shot_pistol', { g: cl(1 - d / 400, .12, .7), r: .55, pos: f.p }); G.fx.spark(f.p, UP, 18, 6, [14, 3, 1]); }
  const uz = f.p.distanceTo(X.cam.position), b = 1 + uz * .008; f.c.position.copy(f.p); f.g.position.copy(f.p); f.c.scale.setScalar(1.7 * b * (.6 + .4 * yan) * tit); f.g.scale.setScalar((G.night ? 15 : 13) * b * (.5 + .5 * yan) * (.94 + .06 * tit)); f.c.material.opacity = cl(yan * 1.6); f.g.material.opacity = yan * (G.night ? .55 : .42) * tit; f.s?.yer(f.p, yan * tit);
  // iz dumanı: çıkarken sık, yanarken ince
  const ad = f.p.distanceTo(f.son), ar = t < 3.2 ? .75 : .45; if (iz && yan > 0) { const n = Math.min(14, Math.floor(ad / ar)); for (let i = 1; i <= n; i++) { v1.copy(f.son).lerp(f.p, i / n); iz.koy(v1, t < 3.2 ? rnd(.20, .30) : rnd(.24, .4), t < 3.2 ? rnd(8, 13) : rnd(5, 8), t < 3.2 ? .55 : .42); } if (n) f.son.copy(f.p); } if (t > 4 && Math.random() < dt * 7) G.fx.spark(f.p, AS, 1, 1.5, [12, 2.4, .8]);
  f.isi = yan * tit; if (yan > .05 && (!isikT || uz < isikT.uz)) isikT = { f, uz }; if (t > YAN || f.p.y < gy + .3) fisekSil(f);
}
// çevreyi aydınlatan ışık: oyunun namlu alevi ışığı boşken fişeğe geçer, ışık sayısı değişmez
function isikAdim() {
  const l = G.fx?.fl; if (!l) return; if (sahip && (l.position.distanceToSquared(sahip.p) > .01)) { sahip = null; l.color.setHex(0xffb060); l.distance = 16; l.decay = 1.8; S.lB = G.t + .05; }
  if (!isikT || !G.night) { if (sahip) { sahip = null; l.color.setHex(0xffb060); l.distance = 16; l.decay = 1.8; l.intensity = 0; } return; } if (!sahip && (l.intensity > .6 || G.t < (S.lB || 0))) return; if ((S.kapT = (S.kapT || 0) - 1) <= 0) { S.kapT = 20; S.kap = ustKapali() ? 1 : 0; } S.kpK = (S.kpK || 0) + ((S.kap ? .06 : 1) - (S.kpK || 0)) * .08;
  const f = isikT.f; sahip ??= { p: new V3() }; sahip.p.copy(f.p); l.position.copy(f.p); l.color.setRGB(1, .13, .07); l.distance = 0; l.decay = 1.35; l.intensity = Math.min(640, 2.6 * Math.pow(isikT.uz, 1.35)) * f.isi * S.kpK; G.fx.fk = .01;
}

// ---- iz dumanı: tek çizimde çok sayıda yumuşak küme, fişeğe yakını kızarır
function izKur() {
  const n = matchMedia('(pointer:coarse)').matches ? 150 : 260, g = new T.InstancedBufferGeometry(), a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), b = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('yr', a); g.setAttribute('oz', b); a.usage = b.usage = T.DynamicDrawUsage; const P = Array.from({ length: n }, () => ({ t: 1, l: 1, p: new V3(), v: new V3(), s: 0, o: 0, r: 0 })); let i0 = 0, li = .5, lT = 0;
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: .7 }, f: { value: new V3(0, -999, 0) }, fk: { value: 0 } }, vertexShader: 'attribute vec4 yr;attribute vec3 oz;varying vec2 u;varying vec3 c;varying float o;uniform vec3 f;uniform float k,fk;void main(){u=position.xy;o=oz.x;float s=sin(oz.y),q=cos(oz.y);vec4 v=viewMatrix*vec4(yr.xyz,1.);v.xy+=mat2(q,s,-s,q)*position.xy*yr.w;gl_Position=projectionMatrix*v;float d=distance(yr.xyz,f);c=vec3(.80,.78,.77)*k+vec3(2.6,.22,.12)*fk/(1.+d*d*.10);}', fragmentShader: 'varying vec2 u;varying vec3 c;varying float o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float r=length(u),a=(1.-smoothstep(.15,1.,r))*(.45+.75*n(u*2.3+o*37.));if(a*o<.004)discard;gl_FragColor=vec4(c,a*o);}' })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false;
  return { m, koy(p, s, l, o) { const q = P[i0 = (i0 + 1) % n]; q.t = 0; q.l = l; q.p.copy(p); q.s = s; q.o = o; q.r = rnd(0, 6.28); q.v.set(RZ[0] * rnd(.5, 1.1) + rnd(-.15, .15), rnd(-.05, .25), RZ[1] * rnd(.5, 1.1) + rnd(-.15, .15)); m.visible = true; },
    adim(dt) { if (!m.visible) return; let c = 0; for (const q of P) { if (q.t >= q.l) continue; q.t += dt; const k = q.t / q.l; if (k >= 1) continue; q.p.addScaledVector(q.v, dt); q.r += dt * .12; a.setXYZW(c, q.p.x, q.p.y, q.p.z, q.s * (1 + 5.5 * Math.sqrt(k))); b.setXYZ(c, q.o * Math.min(1, k * 25) * Math.pow(1 - k, 1.5), q.r, 0); c++; } g.instanceCount = c; m.visible = c > 0; a.needsUpdate = b.needsUpdate = true; if ((lT -= dt) <= 0) { lT = .5; const p = G.P.pos; li = cl(G.fx.probe(p.x, p.y + 2.5, p.z) * .75, G.night ? .012 : .25, 1.1); } const U = m.material.uniforms; U.k.value = li; U.fk.value = isikT ? isikT.f.isi * (G.night ? 1 : .8) : 0; if (isikT) U.f.value.copy(isikT.f.p); } };
}

// ================= SESLER =================
const ucSes = (yap) => { const A = Snd.ctx(); if (!A) return null; const p = A.createPanner(), g = A.createGain(); p.panningModel = 'HRTF'; p.distanceModel = 'linear'; p.rolloffFactor = 0; g.gain.value = 0; g.connect(p).connect(Snd.cikis()); const k = yap(A, g); return { yer(q, a) { const t = A.currentTime, c = G.P.pos, y = G.P.cy, X1 = q.x - c.x, Y1 = q.y - c.y, Z1 = q.z - c.z, D1 = Math.max(1, hyp(X1, Y1, Z1)), rx = (X1 * Math.cos(y) - Z1 * Math.sin(y)) / D1, rz = (X1 * Math.sin(y) + Z1 * Math.cos(y)) / D1; if (p.positionX) { p.positionX.setTargetAtTime(rx, t, .05); p.positionY.setTargetAtTime(Y1 / D1, t, .05); p.positionZ.setTargetAtTime(rz, t, .05); } else p.setPosition(rx, Y1 / D1, rz); k.ayar(t, hyp(q.x - c.x, q.y - c.y, q.z - c.z), q, a); }, kes() { const t = A.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .15); setTimeout(() => { k.L.forEach(s => { try { s.stop(); } catch { } }); p.disconnect(); }, 900); }, g }; };
let gr = null; const gurultu = A => { if (gr?.sampleRate === A.sampleRate) return gr; gr = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = gr.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return gr; };
// pistonlu motor ve itici pervane: yaklaşırken tizleşir, uzaklaşırken kalınlaşır
const motor = () => ucSes((A, g) => { const f = A.createBiquadFilter(), L = [], O = [[87, 'sawtooth', .34], [130.5, 'sawtooth', .20], [174, 'square', .09], [43.5, 'triangle', .34]].map(([h, t, k]) => { const o = A.createOscillator(), a = A.createGain(); o.type = t; o.frequency.value = h; a.gain.value = k; o.connect(a).connect(f); o.start(); L.push(o); return [o, h]; }), n = A.createBufferSource(), nf = A.createBiquadFilter(), ng = A.createGain(), l = A.createOscillator(), lg = A.createGain(); n.buffer = gurultu(A); n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 520; nf.Q.value = .6; ng.gain.value = .5; l.frequency.value = 29; lg.gain.value = .28; l.connect(lg).connect(ng.gain); n.connect(nf).connect(ng).connect(f); n.start(); l.start(); L.push(n, l); f.type = 'lowpass'; f.frequency.value = 500; f.connect(g); let so = null; return { L, ayar(t, d, q, v) { const vr = so === null ? 0 : cl((d - so.d) / Math.max(.004, t - so.t), -60, 60); so = { d, t }; const dp = 340 / (340 + vr); for (const [o, h] of O) o.frequency.setTargetAtTime(h * dp, t, .12); g.gain.setTargetAtTime(.62 * Math.pow(cl(1 - d / 900), 2) * Math.min(1, 95 / Math.max(60, d) + .10), t, .12); f.frequency.setTargetAtTime(260 + 1500 * Math.pow(cl(1 - d / 420), 2), t, .15); } }; });
const tis = () => ucSes((A, g) => { const n = A.createBufferSource(), f = A.createBiquadFilter(); n.buffer = gurultu(A); n.loop = true; f.type = 'bandpass'; f.frequency.value = 3600; f.Q.value = .5; n.connect(f).connect(g); n.start(); return { L: [n], ayar(t, d, q, k) { g.gain.setTargetAtTime(.20 * k * cl(1 - d / 170) ** 1.5, t, .05); } }; });

// ================= ODADAN GELENLER =================
export function gelen(id, d) {
  if (d.t === 'fs') { const h = S.hiz[id] = (S.hiz[id] || []).filter(t => performance.now() - t < 2e4); if (h.length >= 4) return; h.push(performance.now()); fisekGel(d); }
  else if (d.t === 'sh') { const s = NO(d.n) && bul(d.n); if (s && s.ind) hasar(s, num(d.d, 0, 160), null, 1); }
  else if (d.t === 's' && NO(d.n)) { const s = bul(d.n); if (s) kir(s, 0); else if (S.bek.size < 40) S.bek.add(d.n); }
}
