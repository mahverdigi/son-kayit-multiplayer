// Arkadaşlarla modunun düşmanları.
// Odadakilerden biri (yönetici) düşmanları kendi telefonunda yürütür, yerlerini odaya gönderir; ötekiler aynı düşmanları izler.
// İzleyenin mermisi kendi ekranında isabet ettiyse yöneticiye bildirilir. Yönetici çıkar ya da duraklatırsa sıradaki kişi kaldığı yerden sürdürür.
// Gelen her şey başka birinin sayfasından gelir: yalnız sınırları belli sayılar olarak okunur.
import * as T from 'three';
import { Enemy, level } from './enemy.js';
import { poseRestore, woundGrow, ekipLook } from './people.js';
import { N, botEkip } from './net.js';
import * as Snd from './sound.js';
import * as Acik from './acik.js';
import { at, elBos, BIRAK } from './taktik.js';
const V3 = T.Vector3, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), angd = a => Math.atan2(Math.sin(a), Math.cos(a));
const num = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d, int = (v, a, b, d = 0) => Math.round(num(v, a, b, d)), list = (v, n) => Array.isArray(v) ? v.slice(0, n).filter(Array.isArray) : [];
const KIND = ['smg', 'shotgun', 'pistol', 'sniper', 'keles', 'piyade'], ZONE = ['govde', 'bas', 'bacak', 'kol'], CALM = 0, HOT = 1, GIVEN = 2, DEAD = 3, SILENT = 9, SHOUT = 8;
const v1 = new V3(), v2 = new V3();
// foe: zorluk (0 düşman yok), nx: sonraki dalgaya kalan süre, left: ayakta kalan düşman
export const C = { foe: 0, host: false, ord: 0, at: 0, lu: 0, hid: null, wave: 0, nx: 0, left: 0, over: false, dn: 0, ids: 1, seq: 0, out: [], ack: new Map(), dmg: new Map(), got: 0, seen: -1, skip: new Set() };
const now = () => performance.now(), live = p => (!p.idle || p.raw?.hv) && p.raw && p.ord > 0 && now() - p.seen < 2800, up = p => live(p) && !p.down;
export const friendsUp = () => [...N.peers.values()].some(up);
// oyuna her girişte: sıraya en sondan girilir ki süren oyunu yönetenin yeri değişmesin
export function reset() { Object.assign(C, { host: false, ord: 0, at: Math.max(now() + 600, N.t0 + 3500), lu: now(), hid: null, foe: 0, wave: 0, nx: 0, left: 0, over: false, dn: 0, out: [], seen: -1 }); C.skip.clear(); }

// ---- izlenen düşman: yeri ve durumu yöneticiden gelir
class Foe extends Enemy {
  constructor(G, id, x, z, kind, look) { super(G, x, z, { kind, look }); this.id = id; this.born(); }
  born() { elBos(this); this.dgT = this.yn = 0; this.buf = []; this.shN = null; this.hcN = null; this.q = 0; this.shT = 0; this.path = []; this.sees = false; this.reload = 0; this.fl = 0; this.crouch = false; this.apN = this.aimP; }
  hear() { } noise() { } scare() { } tell() { } pickT() { this.tgt = null; }
  // a: [no, x, z, yön, namlu, durum, atış sayacı, yara sayacı, can, (bölge, itiş x, itiş z, vuran)]
  take(a, s) {
    const f = int(a[5], 0, 8191), st = f >> 8 & 3, sn = int(a[6], 0, 999), hc = int(a[7], 0, 999); this.fl = f; this.hp = num(a[8], 1, 100, 100);
    if (st === DEAD) { if (this.dead) return; const me = a[12] === N.me; this.by = me ? undefined : { friend: true, o: this.o }; this.dz = ZONE[int(a[9], 0, 3)]; this.dk = 1; v1.set(num(a[10], -100, 100) / 100, 0, num(a[11], -100, 100) / 100); if (!this.hp0) this.hp0 = this.B.spine003.getWorldPosition(new V3()); if (me && this.dz === 'bas') this.G.s.head++; return this.die(v1.lengthSq() > .01 ? v1.clone() : undefined, this.st === 'surrender'); }
    { const k = KIND[f & 3 | f >> 10 & 4]; if (k && k !== this.kind && KIND.includes(this.kind)) this.silahAl(k); }
    this.buf.push({ s, x: num(a[1], -5e5, 5e5) / 100, z: num(a[2], -5e5, 5e5) / 100, y: num(a[3], -5e5, 5e5) / 100, t: num(a[4], -150, 150) / 100, h: st !== DEAD && a.length > 9 ? num(a[9], -6000, 40000) / 100 : -99 }); if (this.buf.length > 40) this.buf.shift();
    if (this.shN !== null) this.q = Math.min(6, this.q + (sn - this.shN + 1000) % 1000); this.shN = sn;
    if (this.hcN !== null && hc !== this.hcN && !(this.G.t - (this.myT ?? -9) < .7)) { this.flinch = .35; this.jolt(v2.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).negate(), 'govde', .7); Snd.play('p' + (1 + Math.random() * 4 | 0), { g: 1.1, r: rnd(.85, .98), pos: this.o.position, wet: .4 }); } this.hcN = hc;
    if (st === GIVEN) { if (this.st !== 'surrender') super.yield(false); } else { const hot = st === HOT; if (hot && this.st !== 'combat') this.G.shout?.(this, ['Burada biri var!', 'Gördüm onu!', 'Polis! Dikkat edin!'][Math.random() * 3 | 0]); this.st = hot ? 'combat' : 'hunt'; this.sees = hot; }
  }
  update(dt) {
    if (this.dead) return super.update(dt); const G = this.G, o = this.o, pos = o.position, B = this.buf, h = N.peers.get(C.hid); poseRestore(o); woundGrow(o, dt); this.flinch = Math.max(0, this.flinch - dt); const vis = this.vis, ox = pos.x, oz = pos.z; let ap = this.apN;
    if (B.length && h) { // iki bilgi arasını doldurunca hareket akar
      const t = now() - h.off - clamp(95 + (h.jit || 0) * 2.2, 100, 420); let i = B.length - 1; while (i > 0 && B[i].s > t) i--; const a = B[i], b = B[i + 1] || a, k = b === a ? 0 : clamp((t - a.s) / (b.s - a.s), 0, 1), mix = n => a[n] + (b[n] - a[n]) * k, x = mix('x'), z = mix('z'), e = 1 - Math.exp(-dt * 20), far = Math.hypot(x - ox, z - oz) > 4; if (i > 2) B.splice(0, i - 2);
      pos.x += (x - pos.x) * (far ? 1 : e); pos.z += (z - pos.z) * (far ? 1 : e); this.yaw += angd(a.y + angd(b.y - a.y) * k - this.yaw) * e; ap = this.apN = mix('t'); if (G.W.ter || far) pos.y += ((G.W.katli && b.h > -60 ? b.h : G.W.yer(pos.x, pos.z, b.h ?? -99)) - pos.y) * (far ? 1 : Math.min(1, dt * 18)); if (far) this.spd = 0; else if (dt > 0) this.spd += (Math.hypot(pos.x - ox, pos.z - oz) / dt - this.spd) * Math.min(1, dt * 9);
    } else this.spd *= Math.exp(-dt * 8);
    o.rotation.y = this.yaw; const f = this.fl, aim = !!(f & 64), mvA = this.spd > .25 ? Math.atan2(pos.x - ox, pos.z - oz) : null; this.crouch = !!(f & 32); { const sr = this.st === 'surrender', g = sr ? 0 : f >> 10 & 3; if (sr && (f >> 10 & 3) === 1) this.kelepce(); this.egT = g === 1 ? 1 : g === 2 ? -1 : 0; this.coT = g === 3 ? .3 : 0; } this.egU(dt);
    if (f & 128 && !(this.reload > 0) && !this.rlD) { this.reload = 2.2; this.rlD = 1; } if (!(f & 128)) this.rlD = 0; if (this.reload > 0) this.reload -= dt;
    this.animate(dt, aim, mvA, vis, Math.hypot(G.P.pos.x - pos.x, G.P.pos.z - pos.z), ap); if (this.st === 'surrender') return;
    if (this.thT > 0) this.thT -= dt; this.shT -= dt; if (this.q > 0 && this.shT <= 0) { this.q--; this.shT = this.w.rpm * .9; this.shot(); }
  }
  shot() {
    const G = this.G, w = this.w, c = Math.cos(this.apN), d = new V3(Math.sin(this.yaw) * c, Math.sin(this.apN), Math.cos(this.yaw) * c), eye = this.eye, P = G.P; this.rV += w.pel ? 9 : 4.6; this.trig = 1; G.fx.muzzle(this.gun.localToWorld(this.gun.userData.muzzle.clone()), d.clone(), .9); Snd.shot(w.snd, this.o.position, !G.W.los(eye, v1.set(P.pos.x, P.pos.y + 1.5, P.pos.z)));
    d.x += rnd(-.04, .04); d.y += rnd(-.03, .03); d.z += rnd(-.04, .04); d.normalize(); const h = G.W.ray(eye, d, 60); G.fx.mermi(eye, d, h ? h.t : 60); if (h) G.fx.impact(h); if (P.dead) return; v1.set(P.pos.x, P.pos.y + P.eyeY, P.pos.z).sub(eye); const l = v1.dot(d); if (l > 1 && (!h || h.t > l) && v1.addScaledVector(d, -l).length() < 1.5) { Snd.whiz(); P.sup = Math.min(1, P.sup + .3); }
  }
  // benim mermim: tepkisi hemen görünür, canı yönetici düşürür
  damage(z, dmg, dir) {
    if (this.dead) return 'hit'; const G = this.G, zi = Math.max(0, ZONE.indexOf(z)), o = C.out.find(q => q[1] === this.id && q[2] === zi && q.t === G.t); if (o) o[3] += Math.round(dmg); else { const q = [++C.seq, this.id, zi, Math.round(dmg), Math.round(dir.x * 100), Math.round(dir.z * 100)]; q.t = G.t; C.out.push(q); if (C.out.length > 24) C.out.shift(); }
    if (this.myT !== G.t) { this.myT = G.t; this.flinch = .35; this.jolt(dir, z, .5 + dmg / 60); Snd.play('p' + (1 + Math.random() * 4 | 0), { g: 1.3, r: rnd(.85, .98), pos: this.o.position, wet: .4 }); if (this.st !== 'surrender') { this.upp(z === 'bas' ? 'Hit_Head' : 'Hit_Chest', { re: 1, once: 1 }); this.fireA = .3; } } return 'hit';
  }
  yield(quiet) { if (this.dead || this.st === 'surrender' || this.askT > this.G.t) return; this.askT = this.G.t + 1; C.out.push([++C.seq, this.id, quiet ? SILENT : SHOUT, 0, 0, 0]); }
}

// ---- yönetici seçimi: odaya önce giren yönetir
const top = () => Math.max(0, ...[...N.peers.values()].map(p => p.ord || 0));
function boss() { let b = C.ord ? { id: N.me, ord: C.ord, me: true } : null; for (const p of N.peers.values()) if (live(p) && (!b || p.ord < b.ord || (p.ord === b.ord && p.id < b.id))) b = p; return b; }
function toFoe(e) { Object.setPrototypeOf(e, Foe.prototype); if (!e.dead) e.born(); }
function toEnemy(G, e) { Object.setPrototypeOf(e, Enemy.prototype); if (N.pvp) { /* takımı numarasında yazılı */ e.tk = e.gid = e.id % 32; e.bot = 1; e.skill = 1.7; e.D = level(1.7); e.nerve = Math.min(.92, e.nerve + .1); } if (e.dead || e.st === 'surrender') return; Object.assign(e, { st: 'hunt', path: [], t: rnd(.2, 1), sees: false, seenT: 0, lost: 0, hn: 0, cv: null, ps: null, burst: 0, cd: rnd(.2, .6), reload: 0, mag: e.w.mag, crouch: false, nSh: e.shN || 0, nHt: e.hcN || 0, know: near(G, e.o.position) }); }
const players = G => [...(G.P.dead ? [] : [G.P]), ...G.M.filter(m => m.friend && !m.tp.dead).map(m => m.tp)];
const near = (G, a) => { let b = G.P.pos, bs = 1e9; for (const p of players(G)) { const d = p.pos.distanceTo(a); if (d < bs) { bs = d; b = p.pos; } } return b.clone(); };

export function tick(G, dt) {
  const t = now(), gap = t - C.lu > 2500; C.lu = t;
  if ((gap || C.away) && N.peers.size && C.ord) { C.ord = 0; C.at = t + 1200; } C.away = false; // geri dönen, sıranın sonuna geçer
  if (N.foe === null) for (const p of N.peers.values()) if (p.raw && typeof p.raw.fo === 'number') { N.foe = num(p.raw.fo, 0, 30) / 10; break; }
  if (!C.ord && t > C.at && N.me) C.ord = top() + 1;
  clouds(G); const h = N.peers.get(C.hid); if (!N.pvp && !C.host && h?.raw && G.P.dead && int(h.raw.m?.[3], 0, 1)) return G.allDown();
  const b = boss(); if (b?.me) { if (!C.host) takeOver(G); hostTick(G, dt); } else { if (C.host) { C.host = false; for (const e of G.E) toFoe(e); } if (b) follow(G, b); }
}
// yönetimi devral: süren bir oyun varsa düşmanlar oldukları yerden devam eder
function takeOver(G) {
  const o = [...N.peers.values()].filter(p => p.raw && Array.isArray(p.raw.m)).sort((a, b) => b.seen - a.seen), a = o.find(p => !int(p.raw.m[3], 0, 1)), had = C.hid !== null; if (a && !had) follow(G, a); C.host = true; C.hid = N.me; C.dn = 0;
  if (!a && !had) { N.foe ??= G.foe0; C.foe = N.foe; C.wave = 0; C.nx = 15; C.over = false; } C.out = []; C.skip.clear(); for (const e of G.E) toEnemy(G, e); if (G.ac && had) Acik.devral();
}
// ---- izleyen: yöneticinin son bilgisini uygula
function follow(G, p) {
  const d = p.raw, nw = C.hid !== p.id; if (!d || !Array.isArray(d.m) || (!nw && C.seen === d.s)) return; if (nw) { for (const e of G.E) if (!e.dead && e.born) e.born(); C.skip.clear(); } C.hid = p.id; C.seen = d.s;
  C.foe = N.foe = num(d.m[0], 0, 30) / 10; C.wave = int(d.m[1], 0, 999); C.nx = num(d.m[2], 0, 60); C.left = int(d.m[4], 0, 20); bombaGel(G, p, d.b); if (G.ac) Acik.al(d.w);
  const ids = new Set(); for (const a of list(d.e, 28)) { const id = int(a[0], 1, 1e6); if (ids.has(id)) continue; ids.add(id); C.ids = Math.max(C.ids, id + 1); const f = int(a[5], 0, 8191), st = f >> 8 & 3; let e = G.E.find(q => q.id === id); if (e?.dead && st !== DEAD) { e.dispose(); G.E = G.E.filter(q => q !== e); e = null; }
    if (!e) { if (st === DEAD || C.skip.has(id)) { C.skip.add(id); continue; } e = new Foe(G, id, num(a[1], -5e5, 5e5) / 100, num(a[2], -5e5, 5e5) / 100, KIND[f & 3 | f >> 10 & 4] || 'smg', N.pvp ? ekipLook(botEkip(id % 32)) : Math.min(4, f >> 2 & 7)); e.yaw = num(a[3], -5e5, 5e5) / 100; if (st !== DEAD && a.length > 9) e.o.position.y = G.W.yer(e.o.position.x, e.o.position.z, num(a[9], -6000, 40000) / 100); G.E.push(e); } e.take(a, d.s); }
  if (G.E.some(e => !ids.has(e.id))) { for (const e of G.E) if (!ids.has(e.id)) e.dispose(); G.E = G.E.filter(e => ids.has(e.id)); }
  for (const a of list(d.a, 8)) if (typeof a[0] === 'string') { const n = int(a[1], 0, 1e9); C.ack.set(a[0], n); if (a[0] === N.me) C.out = C.out.filter(q => q[0] > n); }
  let mine = 0; for (const a of list(d.u, 8)) if (typeof a[0] === 'string') { const n = num(a[1], 0, 1e7); C.dmg.set(a[0], [n, num(a[2], -400, 400), typeof a[3] === 'string' ? a[3].slice(0, 16) : '']); if (a[0] === N.me) { mine = n; if (!nw && n > C.got) { G.wounded(Math.min(120, n - C.got), num(a[2], -400, 400) / 100); if (typeof a[3] === 'string' && a[3]) { C.kim = a[3].slice(0, 16); C.kimT = performance.now(); } } } } C.got = mine;
}
// ---- yönetici
const mark = (e, z) => { const n = { bas: 'head', govde: 'spine003', bacak: 'shinL', kol: 'upper_armR' }[z]; return e.B[n].getWorldPosition(new V3()); };
function hostTick(G, dt) {
  C.hid = N.me; for (const p of N.peers.values()) { if (!p.raw || !live(p)) continue; const last = C.ack.get(p.id) || 0; let mx = last;
    for (const q of list(p.raw.q, 24).sort((a, b) => a[0] - b[0])) { const n = int(q[0], 0, 1e9); if (n <= mx) continue; mx = n; const e = G.E.find(x => x.id === q[1]); if (!e || e.dead) continue; const k = int(q[2], 0, 9), by = p.fr; if (!by) continue; if (k >= SHOUT) { if (by.o.position.distanceTo(e.o.position) < (k === SILENT ? 4 : 16)) e.yield(k === SILENT, p.name); continue; }
      const z = ZONE[k] || 'govde', dir = new V3(num(q[4], -100, 100) / 100, 0, num(q[5], -100, 100) / 100); if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize(); G.bleed({ p: mark(e, z), z, e }, dir, .8); if (e.damage(z, num(q[3], 0, 170), dir, by) === 'die') e.killer = p.id; } if (mx !== last) C.ack.set(p.id, mx); }
  if (N.pvp) return Acik.host(dt); const down = G.P.dead && !friendsUp(); C.dn = down ? C.dn + dt : 0; if (C.dn > 3) { C.over = true; return G.allDown(); } if (G.ac) return Acik.host(dt); if (!C.foe) return;
  C.left = G.E.filter(e => !e.dead && e.st !== 'surrender').length; if (C.nx > 0) { if ((C.nx -= dt) <= 0) { C.nx = 0; spawn(G); } } else if (!C.left) C.nx = 12;
}
// dalga tek tek değil manga manga gelir: birbirine yakın üç kapı seçilir, kalabalıksa ikinci manga başka yandan
export const kume = L => { const y = b => L.slice().sort((p, q) => Math.hypot(p[0] - b[0], p[1] - b[1]) - Math.hypot(q[0] - b[0], q[1] - b[1])), t = l => [l[0], l[1] || l[0], l[2] || l[0]], a = y(L[0]); return [t(a), t(y(a[a.length - 1]))]; };
function spawn(G) {
  C.wave++; const all = players(G), n = Math.min(all.length > 2 ? 8 : 7, 1 + Math.ceil(C.wave * .8) + (all.length - 1 > 0 ? all.length - 1 : 0)), far = p => Math.min(99, ...all.map(q => Math.hypot(p[0] - q.pos.x, p[1] - q.pos.z)));
  G.E = G.E.filter(e => { if ((e.dead || e.st === 'surrender') && far([e.o.position.x, e.o.position.z]) > 7) { e.dispose(); return false; } return true; }); while (G.E.length > 6) G.E.shift().dispose();
  const open = p => far(p) > 11 && !all.some(q => G.W.los(v1.set(q.pos.x, q.pos.y + 1.5, q.pos.z), v2.set(p[0], G.W.gy(p[0], p[1]) + 1.5, p[1]))), S = [...G.map.L.spawn].sort(() => Math.random() - .5), ok = S.filter(open), L = ok.length ? ok : S.sort((a, b) => far(b) - far(a)).slice(0, 4);
  G.diff = C.foe + C.wave * .06; const Y = kume(L); for (let i = 0; i < n; i++) { const p = Y[i > 4 ? 1 : 0][(i % 5) % 3], e = new Enemy(G, p[0] + rnd(-.8, .8), p[1] + rnd(-.8, .8), { hunt: 1, kind: i === 3 && (G.map.L.see || 1) > 1 ? 'sniper' : undefined }); e.id = C.ids++; e.t = (i > 4 ? 6 : 0) + i * rnd(.4, .9); e.know = near(G, e.o.position); G.E.push(e); } C.left = n;
}
// yönettiğim oyunda arkadaşım vurulur, ateş eder, yürür
N.onFriend = (f, p) => {
  const G = f.G; f.onHurt = (d, e) => { if (!C.host || !live(p)) return; const o = C.dmg.get(p.id) || [0, 0], a = e ? Math.atan2(e.o.position.x - f.o.position.x, e.o.position.z - f.o.position.z) : 0; C.dmg.set(p.id, [Math.round((o[0] + d) * 10) / 10, Math.round(a * 100), e?.ad || '']); }; /* 2 Oca: vuran botun adı da gider; vurulan ölürse satırda o ad yazar */
  f.onStep = r => { if (C.host) for (const e of G.E) e.noise(f.o.position, r); };
  f.onShot = (w, sus) => { if (!C.host) return; if (!sus) G.loud = true; const d = v1.set(Math.sin(f.yaw) * Math.cos(f.aimP), Math.sin(f.aimP), Math.cos(f.yaw) * Math.cos(f.aimP)).clone(); for (const e of G.E) { if (e.dead) continue; v2.copy(e.eye).sub(f.eye); const l = v2.dot(d); if (l > 0 && l < 40 && v2.addScaledVector(d, -l).length() < 1.4 && G.W.los(f.eye, e.eye)) e.scare(w === 'shotgun' ? .3 : .13); e.hear(f.o.position, (w === 'shotgun' ? 40 : w === 'smg' ? 34 : 28) * (sus ? .27 : 1), .8); } };
};
// arkadaşın attığı sis herkeste çıkar, düşmanın da görüşünü keser
export const cloud = q => { N.cl = [(N.cl?.[0] || 0) + 1, Math.round(q.x * 100), Math.round(q.y * 100), Math.round(q.z * 100)]; };
export function clouds(G) { for (const p of N.peers.values()) { if (!p.raw) continue; const c = p.raw.c, n = Array.isArray(c) ? int(c[0], 0, 1e6) : 0; if (p.cn !== undefined && n > p.cn) { const q = new V3(num(c[1], -5e5, 5e5) / 100, num(c[2], -5e5, 5e5) / 100, num(c[3], -5e5, 5e5) / 100); G.fx.cloud(q, 13); if (C.host) for (const e of G.E) if (e.o.position.distanceTo(q) < 9) { e.scare(.1); e.hear(q, 9); } } p.cn = n; } }
// düşmanın attığı bomba herkeste aynı yayı çizer; zararı herkes kendi telefonunda hesaplar
export const bomba = (o, v, t, s) => { if (C.host) N.bm = [(N.bm?.[0] || 0) + 1, ...[o.x, o.y, o.z, v.x, v.y, v.z, s].map(q => Math.round(q * 100)), t]; };
function bombaGel(G, p, b) { const n = Array.isArray(b) ? int(b[0], 0, 1e6) : 0; if (p.bn !== undefined && n > p.bn) { const w = i => num(b[i], -5e5, 5e5) / 100, h = i => num(b[i], -1600, 1600) / 100; at(G, new V3(w(1), w(2), w(3)), new V3(h(4), h(5), h(6)), int(b[8], 0, 1), null, num(b[7], 50, 600, 450) / 100, true); const e = G.E.find(e => !e.dead && Math.hypot(e.o.position.x - w(1), e.o.position.z - w(3)) < 2); if (e) e.thT = BIRAK; } p.bn = n; }
// ---- odaya gönderilecek bilgi
const R = v => Math.round(v * 100);
const kno = k => { const i = Math.max(0, KIND.indexOf(k)); return i & 3 | (i & 4) << 10; };
function pack(e) {
  const p = e.o.position, st = e.dead ? DEAD : e.st === 'surrender' ? GIVEN : e.sees || e.st === 'combat' ? HOT : CALM, a = [e.id, R(p.x), R(p.z), R(angd(e.yaw)), R(e.aimP), kno(e.kind) | (N.pvp ? 0 : e.look & 7) << 2 | (e.crouch ? 32 : 0) | (e.aimN ? 64 : 0) | (e.reload > 0 ? 128 : 0) | st << 8 | (e.st === 'surrender' ? (e.kel ? 1 : 0) : e.egK > .4 ? 1 : e.egK < -.4 ? 2 : e.coK > .15 ? 3 : 0) << 10, (e.nSh || 0) % 1000, (e.nHt || 0) % 1000, Math.max(1, Math.round(e.hp))], W = e.G.W; if (!e.dead && (W.katli ? !e.otur && Math.abs(p.y - W.gy(p.x, p.z)) > .4 : W.kt && W.katta(p.x, p.z))) a.push(R(p.y));
  if (e.dead) { const d = e.dir || v1.set(0, 0, 0); a.push(Math.max(0, ZONE.indexOf(e.dz)), R(d.x), R(d.z), e.killer || (e.by ? 0 : N.me)); } return a;
}
export const G0 = { G: null };
N.sonBot = () => C.kim && performance.now() - C.kimT < 12e3 ? C.kim : '';
N.pay = () => N.pvp && !N.lobi?.bot ? { now: false, d: G0.G?.ac ? Acik.pay() : null } : ({ now: C.host && G0.G?.E.length > 0 || C.out.length > 0, get d() { const h = C.host, u = [...C.dmg].filter(([id]) => N.peers.has(id)), k = [...C.ack].filter(([id]) => N.peers.has(id)); return { ...(G0.G?.ac ? Acik.pay() : null), o: C.ord || null, fo: N.foe === null ? null : Math.round(N.foe * 10), q: C.out.length ? C.out.map(q => [...q]) : null, m: h ? [Math.round(C.foe * 10), C.wave, Math.round(C.nx * 10) / 10, C.over ? 1 : 0, C.left] : null, e: h && G0.G.E.length ? G0.G.E.filter(e => e.id).map(pack) : null, u: h && u.length ? u.map(([id, v]) => [id, ...v]) : null, a: h && k.length ? k : null, b: h && N.bm || null }; } });
