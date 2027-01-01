// Duruşlar: yere yatma, sürünme, zıplama, düşme, alçak engelden aşma ve yaralı yürüyüşünün kuralları.
// Kişi alanları: yat (yerde), hav (yerden kesileli geçen sn, yoksa null), havV (düşey hız), yara (vurulmuş, iki büklüm), yaraD (diz çökme 0-1), yaraK (kalan güç 0-1).
// Presence alanı hr: 1 yatıyor, 2 zıpladı, 4 yaralı diz çöktü.
import { Vector3 as V3 } from 'three';
import * as Snd from './sound.js';
import * as Atla from './atla.js';
import { bone, rotW, armIK } from './people.js';
const kis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), rnd = (a, b) => a + Math.random() * (b - a);
const G0 = 9.81, YER = .34, v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), v5 = new V3(), UP = new V3(0, 1, 0);
let X, G; export const init = x => { X = x; G = x.G; };
const mesgul = P => !!(P.dead || P.arac || P.heli || P.tir || P.vlt || P.asn || P.tel || P.dbn);
const isik = P => { X.$('bYt')?.classList.toggle('on', !!P.yat); if (!P.crouch) X.$('bC').classList.remove('on'); };

// ---- yere yatma
export function yat(on) {
  const P = G.P; if (!P || G.state !== 'play') return false; on ??= !P.yat; if (!!P.yat === on) return false;
  if (on) { if (mesgul(P) || P.hav != null) return false; if ((G.W.K?.derin?.(P.pos.x, P.pos.z) ?? 0) > .3) { X.amm('Suda yatılmaz'); return false; } P.yat = true; P.crouch = false; X.inp.auto = false; P.yatS = 0; Snd.cloth(.32); }
  else { P.yat = false; Snd.cloth(.26); }
  isik(P); return true;
}
// ---- zıplama: yatıyorsa kalkar, çömeldiyse doğrulur, önünde alçak engel varsa üstünden aşar
export function zipla() {
  const P = G.P; if (!P || G.state !== 'play') return; if (P.yat) return yat(false); if (mesgul(P) || P.hav != null || P.yatK > .15 || P.inT > 0) return;
  if (P.crouch) { P.crouch = false; Snd.cloth(.14); return isik(P); } if (as()) return; if (P.stam < .05) { Snd.breath(.1, true); return X.amm('Nefesin yetmiyor'); }
  let v = 3.12; if (P.sec) v *= .95; if (P.hp < 30) v *= .85; const u = G.W.ray(v1.set(P.pos.x, P.pos.y + P.eyeY, P.pos.z), UP, 1.2); if (u) v = Math.min(v, Math.sqrt(2 * G0 * Math.max(.015, u.t - .16)));
  P.hav = 0; P.havV = v; P.havZ = 1; P.stam = Math.max(0, P.stam - .045); P.pos.y += .01; P.shy -= .018 * X.SET.shake; Snd.cloth(.24); Snd.step({ g: .3, h: 1 }); for (const e of G.E) e.noise(P.pos, 5);
}
// önümdeki engel aşılabilir mi: çit, duvar, araç, pencere denizliği, balkon korkuluğu. Tepesi boyumu geçmez, ardı boştur; aşağısı üç kata kadar olabilir
const EN_DUS = 10.5; function plan(ds = 1.05) {
  const P = G.P, W = G.W, bx = -Math.sin(P.yaw), bz = -Math.cos(P.yaw), { x, y, z } = P.pos; v2.set(bx, 0, bz); let t = null; for (const h of [.4, .65, .95]) { const w = W.ray(v1.set(x, y + h, z), v2, ds); if (w && (t === null || w.t < t)) t = w.t; } if (t === null) return null;
  // ince korkuluk, kalın duvar ve üstünde lento olan pencere için ayrı ayrı bakılır
  const HL = []; for (const S of [2.25, 1.75]) for (const o of [.02, .1, .35, .8]) { const u = W.ray(v1.set(x + bx * (t + o), y + S, z + bz * (t + o)), v3.set(0, -1, 0), S - .3), h = u ? S - u.t : 0; if (h > .34 && h < S - .06 && h < 1.9 && !HL.some(q => Math.abs(q - h) < .05)) HL.push(h); } HL.sort((a, b) => b - a);
  for (const h of HL) for (const D of [.5, .72, 1, 1.3, 1.65, 2.05, 2.35, 2.8, 3.3]) {
    const hx = x + bx * (t + D), hz = z + bz * (t + D), g = W.yer(hx, hz, y + .1, .5); if (y - g > EN_DUS || g - y > .9) continue; v4.set(hx, g, hz); W.slide(v4, .26); if (Math.hypot(v4.x - hx, v4.z - hz) > .04) continue;
    if (W.ray(v1.set(x, y + h + .16, z), v2, t + D) || W.ray(v1.set(x, y + h + .7, z), v2, t + D)) break; const o = t + Math.min(D * .5, .3); return { x, y, z, sx: x + bx * o, sz: z + bz * o, h, hx, hz, dus: y - g };
  } return null;
}
function as() {
  const P = G.P, q = plan(); if (!q) return false; P.vlt = { t: 0, x0: q.x, z0: q.z, y0: q.y, sx: q.sx, sz: q.sz, sy: q.y + q.h, hx: q.hx, hz: q.hz, vy: 0, dus: 0 }; P.rl = null; P.vx = P.vz = 0; P.crouch = false; isik(P); P.stam = Math.max(0, P.stam - .035); Snd.cloth(.3); Snd.play('i_conc', { g: .2, r: .7, at: .12 }); return true;
}
// ekrandaki ipucu: önümdeki engelin ardındaki düşüş (yoksa 0). Saniyede beş kez bakılır
let evT = 0, evS = 0; export function engelVar() { const P = G.P; if (!P || P.yat || P.hav != null || P.vlt || P.arac || P.heli || P.dead || P.speed > 3.2) return evS = 0; if (Math.abs(G.t - evT) < .2) return evS; evT = G.t; const q = plan(.75); return evS = q && q.h > .55 ? Math.max(.1, q.dus) : 0; }
// ---- her karede, yürümeden önce
export function adim(dt) {
  const P = G.P; P.yatK ??= 0; if (P.yat && (mesgul(P) || P.bay)) { P.yat = false; isik(P); if (!P.dead) P.yatK = 0; } if (P.inT > 0) P.inT -= dt;
  const k0 = P.yatK; P.yatK = kis(k0 + (P.yat ? dt / .74 : -dt / .86), 0, 1); if (P.yatK !== k0) { P.draw = Math.max(P.draw, .34); if (P.yat && P.yatK > .82 && !P.yatS) { P.yatS = 1; Snd.play('i_body', { g: .32, r: .82 }); Snd.play('clink', { g: .12, r: .8, wet: .1 }); P.shy -= .02 * X.SET.shake; for (const e of G.E) e.noise(P.pos, 3); } }
  if (P.yatK > .5) { const a = kis(P.pitch, -.6, .8); P.pitch += (a - P.pitch) * Math.min(1, dt * 9); }
}
// yürüme hızı: null ise eski kural
export function hiz(P, K) { if (P.yat || P.yatK > 0) return P.yatK >= 1 ? (K.ShiftLeft || X.inp.run ? .92 : .64) : .28; if (P.inT > 0) return 1.25; return null; }
// göz yüksekliği: önce dizler, sonra eller, en son göğüs yere iner
export function goz(P, dt) {
  P.eyB = ez(P.eyB ?? P.eyeY, P.crouch ? 1.02 : 1.58, 8, dt); if (P.bay) { const d = P.bay.y?.d || 0; P.eyB = P.eyeY = ez(P.eyeY, 1.14 - .5 * d, 7, dt); return P.eyeY; } if (P.dead) return P.eyeY;
  const k = P.yatK, a = yum(0, .45, k), b = yum(.5, 1, k); let y = P.eyB * (1 - a) + Math.min(P.eyB, .9) * a; y = y * (1 - b) + YER * b; if (P.dipT < 1) { P.dipT = Math.min(1, P.dipT + dt / .42); y -= P.dipA * Math.sin(Math.PI * Math.pow(P.dipT, .7)); } if (P.hav != null) y -= .05 * yum(.05, .3, P.hav); return y;
}
// kameraya eklenen salınım: yatarken elini yere koyar, sürünürken omuz omuza kayar
export function kam(P, r) {
  const k = P.yatK || 0; if (k > 0 && k < 1) { const s = Math.sin(k * Math.PI); r.x -= .2 * s; r.z += (P.yat ? .075 : -.06) * s; }
  if (k > .9 && P.speed > .15) { const s = kis(P.speed / .6, 0, 1) * X.SET.shake, b = P.bob * 2.6; r.z += Math.sin(b) * .034 * s; r.y += Math.cos(b) * .012 * s; r.x += Math.abs(Math.sin(b)) * -.012 * s; } if (P.hav != null) r.x += kis(P.havV * -.012, -.03, .07);
}
// ---- düşey hareket: yerde zemini izler, boşlukta düşer
export function dikey(dt) {
  const P = G.P, W = G.W, p = P.pos; if (P.hav == null) { if (!W.ter && !W.kt) return; const g = W.yer(p.x, p.z, p.y); if (p.y - g > .8 && !P.dead) { P.hav = 0; P.havV = 0; P.havZ = 0; } else { if (W.ter) p.y = ez(p.y, g, 15, dt); return; } }
  P.hav += dt; P.havV -= G0 * dt; if (P.havV > 0 && W.ray(v1.set(p.x, p.y + P.eyeY, p.z), UP, .16)) P.havV = 0; const g = W.yer(p.x, p.z, p.y, .24); p.y += P.havV * dt; if (p.y > g) return; if (P.havV > 0) { p.y = g; return; }
  const v = -P.havV; p.y = g; P.hav = null; P.havZ = 0; P.dipT = 0; P.dipA = .05 + .035 * kis(v - 2, 0, 6); P.inT = .16 + .05 * kis(v - 3, 0, 8); P.shy -= .012 * v * X.SET.shake; P.roll += rnd(-.02, .02); P.vx *= .6; P.vz *= .6; Snd.step({ g: Math.min(.95, .2 + v * .09), h: v > 4 ? 2 : 1 }); Snd.cloth(.2); for (const e of G.E) e.noise(p, v > 5 ? 15 : 8); if (v > 8.4) { Snd.play('i_body', { g: 1, r: .7 }); X.hurt((v - 8) * 11, P.yaw); }
}
// yatan gövdeye gelen mermi: baştan ayağa beş küre
export function yatVur(P, o, d) {
  const bx = Math.sin(P.yaw), bz = Math.cos(P.yaw); let b = null; for (let i = 0; i < 5; i++) { const x = P.pos.x + bx * i * .36, z = P.pos.z + bz * i * .36; v1.set(x, i ? G.W.yer(x, z, P.pos.y) + .17 : P.pos.y + .27, z).sub(o); const t = v1.dot(d), r = i ? .2 : .13; if (t < 0 || v1.lengthSq() - t * t > r * r) continue; if (!b || t < b.t) b = { t, k: i ? (i > 2 ? .7 : 1) : 1.6 }; } return b;
}
export const surun = () => { Snd.cloth(.13); if (Math.random() < .3) Snd.play('clink', { g: .05, r: rnd(.8, 1.1), wet: .1 }); };
export const ag = P => P.bay ? (P.bay.y?.d > .5 ? 4 : 0) : (P.yat ? 1 : 0) | (P.hav != null && P.havZ ? 2 : 0);

// ---- yaralı yürüyüşü: sendeleyerek birkaç adım, sonra dizinin üstüne çöküp yeniden doğrulma
// s: {t geçen süre, d diz çökme 0-1, T sıradaki değişime kalan, z çökük mü}; dönen: hız çarpanı
export function yaraAdim(s, dt, yuru) {
  if (s.t === undefined) { s.t = 0; s.d = 0; s.z = 1; s.T = rnd(1.5, 2.1); s.f = Math.random() * 6; } s.t += dt; s.T -= dt * (s.z || yuru ? 1 : .35); if (s.T <= 0) { s.z = s.z ? 0 : 1; s.T = s.z ? rnd(1.1, 1.8) : rnd(4, 7); } if (s.kal) { s.z = 0; s.T = Math.max(s.T, .4); }
  s.d = ez(s.d, s.z ? 1 : 0, s.z ? 6.5 : 2.4, dt); return s.kal ? 0 : (1 - s.d) ** 2 * (.45 + .55 * Math.max(0, Math.sin(s.t * 3.1 + s.f)) ** .7);
}
export const YHIZ = .72;
let kanT = 0;
// oyuncunun kendisi yaralı: hızını, sendelemesini ve kan izini verir
export function yaraHiz(dt, git) {
  const P = G.P, b = P.bay.y ??= {}; b.kal = G.t - P.bay.kt < 1.1; const k = yaraAdim(b, dt, git); P.yaw += (Math.sin(b.t * 1.13) * .1 + Math.sin(b.t * .47 + 1) * .07) * dt * (git ? 1.6 : .6) * k;
  if (b.z && !b.zO) { Snd.play('i_body', { g: .4, r: .8 }); Snd.cloth(.2); P.shy -= .04 * X.SET.shake; } b.zO = b.z; if ((kanT -= dt * (P.speed > .1 ? 1 : .25)) <= 0) { kanT = rnd(.5, 1); if (G.blood !== false) G.fx.drops(P.pos, null, 1, .14); } return YHIZ * k;
}
// iki büklüm bakış: baş önde, dünya sağa sola yatar
export function yaraKam(dt, ey) {
  const P = G.P, b = P.bay.y || {}, t = b.t || 0, d = b.d || 0; P.dt = Math.min(P.dt + dt, 3); X.LU.desat.value = .25 + .4 * kis(1 - P.bay.t / 60, 0, 1); P.roll = ez(P.roll, Math.sin(t * 1.25) * .075 + Math.sin(t * .53 + 2) * .05 + .06 * d, 5, dt); P.shy += (Math.sin(t * 1.9) * .0011 - .0016 * d) * X.SET.shake; return ey + Math.sin(t * 2.5) * .014 - .05 * Math.max(0, Math.sin(t * 3.1)) * kis(P.speed / .4, 0, 1);
}
// ekip arkadaşı yaralı: en yakın dosta doğru gıdım gıdım yürür, yanına varınca diz çöküp bekler
/* 1 Oca: yakında çatışan düşman varken yaralı, düşmanın göremediği yakın bir yere sürünür; bir ekip arkadaşı kaldırıyorsa kıpırdamaz */
const ST = new V3(), SQ = new V3();
function siperBul(e, d) { const p = e.o.position, g = d.eye || d.o.position; let b = null, bs = 1e9; for (let i = 0; i < 10; i++) { const q = G.W.randomNear(p, 1.2, 7); if (!q) continue; if (G.W.los(SQ.set(g.x, g.y, g.z), ST.set(q.x, q.y + .5, q.z))) continue; const s = q.distanceTo(p); if (s < bs) { bs = s; b = q.clone(); } } return b; }
export function dostGit(e, dt) {
  const P = G.P, p = e.o.position, s = e.yr ??= {}, ku = e.kurtaran?.kurM === e && e.kurtaran.kurK > 0 && !e.kurtaran.dead, r = P.rev?.m === e || ku; s.kal = r ? 1 : 0; e.kaldir = P.rev?.m === e ? kis(1 - P.rev.t / 2.6, 0, 1) : ku ? kis(e.kurtaran.kurK / 5, 0, 1) : 0;
  const tD = (e.thT = (e.thT || 0) - dt) <= 0 ? (e.thT = .7, e.th = G.E.find(x => !x.dead && x.st === 'combat' && x.o.position.distanceTo(p) < 40) || null) : e.th; if (tD && !tD.dead && !r && P.pos.distanceTo(p) > 6) { if (!e.sip || (e.sipT -= dt) <= 0) { e.sipT = 3.5; e.sip = siperBul(e, tD); } } else e.sip = null;
  const H = e.sip || P.pos, dx = H.x - p.x, dz = H.z - p.z, l = Math.hypot(dx, dz), git = !e.kal && !r && !P.dead && !P.arac && !P.heli && l > (e.sip ? .5 : 1.5) && l < 45;
  if ((e.yT = (e.yT || 0) - dt) <= 0) { e.yT = rnd(1.4, 2.2); if (git && e.heavy()) e.goto(H.clone()); } if (!git) e.path = []; const k = yaraAdim(s, dt, git); e.yaraD = s.d; if (s.z && !s.zO && l < 25) Snd.play('i_body', { g: .5, r: .8, pos: p.clone(), wet: .3 }); s.zO = s.z; yaraIz(e, dt, l);
  return [git && e.path.length ? e.yaw + Math.sin(s.t * 1.1) * .1 : Math.atan2(dx, dz) + Math.sin(s.t * .6) * .35, git ? YHIZ * k : 0];
}
export function yaraIz(e, dt, l) { if ((e.kiT = (e.kiT ?? .4) - dt * (e.spd > .1 ? 1 : .2)) > 0) return; e.kiT = rnd(.55, 1.1); if (l < 40 && G.blood !== false) G.fx.drops(e.o.position, null, 1, .14); }
// duruşun kendisi hareket.js'te; o yoksa bu sade hâl görünür: bel bükük, sol el karında, sağ el önde destek arıyor
export const POZ = { yara: null };
export function yaraPoz(e, dt) {
  if (POZ.yara) return POZ.yara(e, dt); const o = e.o, t = (e.yr?.t ?? (e.yrT = (e.yrT || 0) + dt)) + (e.ph || 0), d = e.yaraD || 0, sd = v1.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)).clone(), fw = v2.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)).clone(), sw = Math.sin(t * 1.25) * .13 + Math.sin(t * .53) * .07;
  rotW(bone(o, 'spine001'), sd, .62 + .1 * d + Math.sin(t * 2.5) * .03); rotW(bone(o, 'spine001'), fw, sw); rotW(bone(o, 'head'), sd, -.18 + .25 * d); const h = bone(o, 'hips').getWorldPosition(v3), k = v4.copy(h).addScaledVector(fw, .24).addScaledVector(UP, .12).addScaledVector(sd, .02);
  armIK(o, 'L', k.clone(), v5.copy(h).addScaledVector(sd, .7).addScaledVector(fw, .1).clone(), 1); k.copy(h).addScaledVector(fw, .58 + Math.sin(t * .9) * .1).addScaledVector(sd, -.34 + Math.sin(t * 1.3) * .08).addScaledVector(UP, .16 - .34 * d + Math.sin(t * 1.7) * .07); armIK(o, 'R', k.clone(), v5.copy(h).addScaledVector(sd, -.8).addScaledVector(UP, -.1).clone(), 1);
}
