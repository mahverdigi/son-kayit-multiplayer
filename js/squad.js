// Ekip arkadaşları ve rehine: takip, mevzi, çatışma, yaralanma.
import * as T from 'three';
import { Enemy } from './enemy.js';
import { personFreeze } from './people.js';
import * as Snd from './sound.js'; import { dostGit } from './durus.js';
const V3 = T.Vector3, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], angd = a => Math.atan2(Math.sin(a), Math.cos(a));
const v1 = new V3(), v2 = new V3();
export class Mate extends Enemy {
  constructor(G, x, z, o) {
    super(G, x, z, { kind: o.kind || 'smg', look: o.look ?? 5 }); this.mate = true; this.name = o.name; this.slot = o.slot; this.civ = !!o.civ; this.st = 'mate'; this.yaw = o.yaw ?? Math.PI; this.skill = 1.2; this.nerve = 1; this.goal = null; this.gT = Math.random() * .4; this.cT = -9; this.sayT = 0; this.path = [];
  }
  // takım arkadaşları kendi sesinden korkmaz
  hear() { } noise() { } scare() { } yield() { }
  say(t, k = 6) { const G = this.G; if (G.t < this.sayT || G.t < (G.sqT || 0)) return; this.sayT = G.t + k; G.sqT = G.t + 2.6; G.sayAs?.(t, this.name, this.slot); }
  pickT(dt) {
    if (this.civ || this.st !== 'mate') { this.tgt = null; return; } if ((this.tT = (this.tT || 0) - dt) > 0 && this.tgt && !this.tgt.dead) return; this.tT = rnd(.18, .3); const G = this.G, e = this.eye; let b = null, bs = 1e9;
    for (const x of G.E) { if (x.dead || x.st === 'surrender') continue; const p = x.o.position, d = Math.hypot(p.x - e.x, p.z - e.z), rg = (G.night ? 20 : 30) * (G.map.L.duy ? 2.2 : 1); if (d > rg) continue; const a = Math.abs(angd(Math.atan2(p.x - e.x, p.z - e.z) - this.yaw)); if (a > 1.75 && d > 3 && !(G.t - this.cT < 4)) continue; const s = d - (this.tgt?.ref === x ? 4 : 0) + (x.st === 'combat' ? 0 : 5); if (s < bs && G.W.los(e, v1.set(p.x, x.eye.y - .25, p.z))) { bs = s; b = x; } }
    const n = b?.tp || null; if (n && n !== this.tgt) { this.seenT = 0; if (G.t - this.cT > 7) { const P = G.P, p = b.o.position, r = angd(Math.atan2(p.x - P.pos.x, p.z - P.pos.z) - (P.yaw + Math.PI)), w = Math.abs(r) < .45 ? 'önde' : Math.abs(r) > 2.5 ? 'arkada' : r > 0 ? 'solda' : 'sağda', m = Math.round(P.pos.distanceTo(p) / 5) * 5; this.say(G.loud ? `Temas ${w}, ${m || 5} metre!` : `Biri ${w}. Görmedi bizi.`, 5); } } this.tgt = n;
  }
  canSee() { if (!this.tgt) return false; const p = this.tgt.pos; return this.G.W.los(this.eye, v1.set(p.x, p.y + this.tgt.eyeY - .2, p.z)); }
  // oyuncunun izini takip eder; durunca çevreye dağılıp her yönü gözler
  want2() {
    const G = this.G, P = G.P, W = G.W, a = this.o.position; if (this.civ || G.order === 'follow' || !G.oP) { const tr = G.trail, still = !(G.t >= G.mvT && G.t - G.mvT <= 1.4) && !this.civ; if (!still) { this.sec = null; return tr[Math.max(0, tr.length - 2 - this.slot * 2)] || P.pos; } if (this.sec && this.sec.distanceTo(P.pos) < 5) return this.sec;
        let b = null, bs = 1e9; for (let i = 0; i < 8; i++) { const q = W.randomNear(P.pos, 1.5, 3.6); if (!W.los(v1.set(P.pos.x, P.pos.y + 1.2, P.pos.z), v2.set(q.x, q.y + 1.2, q.z))) continue; let s = q.distanceTo(a) * .5; for (const m of G.M) if (m !== this && !m.dead) s += Math.max(0, 1.9 - q.distanceTo(m.sec || m.o.position)) * 4; const f = angd(Math.atan2(q.x - P.pos.x, q.z - P.pos.z) - (P.yaw + Math.PI)); if (Math.abs(f) < .5) s += 5; if (s < bs) { bs = s; b = q; } } return this.sec = b || a.clone(); }
    if (!this.post || this.post.k !== G.oN) { this.post = W.randomNear(G.oP, this.slot ? .7 : 0, 1 + this.slot * .7).clone(); this.post.k = G.oN; } return this.post;
  }
  out(w, s, a) { const r = this.bR ??= [0, 0, false]; r[0] = w; r[1] = s; r[2] = a; return r; }
  brain(dt, d, dirP, want) {
    const G = this.G, P = G.P, pos = this.o.position; let sp = 0, aim = false; if (this.st === 'bound') return this.out(Math.atan2(P.pos.x - pos.x, P.pos.z - pos.z), 0, false); if (this.st === 'down') { this.crouch = false; const q = dostGit(this, dt); return this.out(q[0], q[1], false); }
    const dx = P.pos.x - pos.x, dz = P.pos.z - pos.z, dp = Math.hypot(dx, dz) || .01, hot = G.t - this.cT < 3.5;
    { const kr = this.kurtar(dt, hot); if (kr) return kr; } /* 1 Oca: yaralı ekip arkadaşını kaldırma */
    if (this.sees && this.tgt) { aim = true; want = dirP; this.cT = G.t; if (G.loud && !(this.reload > 0) && this.seenT > .35 + Math.min(.6, d * .025)) this.fireAt(dt, d); }
    else if (hot && this.know) { aim = true; want = Math.atan2(this.know.x - pos.x, this.know.z - pos.z); }
    if (this.reload > 0 && (this.reload -= dt) <= 0) this.mag = this.w.mag; if (!hot && this.mag < this.w.mag * .4 && !(this.reload > 0)) this.reload = 2.2;
    // takıldıysa yolu yeniden bul; çok geride ve görünmüyorsa oyuncunun arkasına yetiş
    if (this.path.length) { if ((this.skT = (this.skT || 0) + dt) > 1.2) { this.skT = 0; if (this.skP && this.skP.distanceTo(pos) < .25) { this.path = []; this.goal = null; const q = G.W.pos(G.W.dugum({ x: pos.x + rnd(-.5, .5), y: pos.y, z: pos.z + rnd(-.5, .5) })); pos.x = q.x; pos.z = q.z; } this.skP = pos.clone(); } }
    if (G.order === 'follow' && dp > 13 && !this.vis) { if ((this.lgT = (this.lgT || 0) + dt) > 6) { this.lgT = 0; const q = G.trail[0]; if (q && q.distanceTo(P.pos) > 3) { pos.copy(q); this.path = []; this.goal = null; } } } else this.lgT = 0;
    // nereye
    if ((this.gT -= dt) <= 0 && this.heavy()) { this.gT = rnd(.3, .5);
      if (hot && G.loud && !this.civ && dp < 9 && G.order === 'follow') { if ((this.cvT = (this.cvT || 0) - .4) <= 0) { this.cvT = rnd(2, 4.5); const c = this.cov(); this.crouch2 = Math.random() < .55; if (c && c.distanceTo(P.pos) < 7.5 && Math.random() < .7) this.goto(c); } }
      else { const g = this.want2(), l = Math.hypot(g.x - pos.x, g.z - pos.z), tol = this.path.length ? .35 : G.t - G.mvT > 1.4 ? .5 : 1.1; if (l > tol) { if (!this.path.length || !this.goal || this.goal.distanceTo(g) > .8) { this.goal = g.clone(); this.goto(g); } } else this.path = []; } }
    const ps = P.speed, far = Math.max(0, dp - 3.2 - this.slot * 1.3); if (this.path.length) sp = this.reload > 0 ? 1.8 : P.crouch && !hot && dp < 8 ? 1.25 : hot ? 2.7 : far > 3.5 || ps > 3 ? 3.7 : far > .8 || ps > 1.6 ? 2.35 : 1.6;
    const low = this.crouch2 && hot && !this.path.length || this.reload > 0 && !this.path.length; this.crouch = low || ((P.crouch || P.yat) && !hot && dp < 9) || (this.civ && (hot || G.t - (G.shotT ?? -9) < 3));
    if (!this.path.length && !aim) { const out = this.slot === 0 ? P.yaw + Math.PI : Math.atan2(-dx, -dz); want = out + Math.sin(performance.now() * .00045 + this.ph) * .55; }
    // oyuncu yere yatınca durmuş arkadaş da yatar; yürümesi gerekince önce kalkar
    { const bx = pos.x - Math.sin(this.yaw) * 1.5, bz = pos.z - Math.cos(this.yaw) * 1.5; this.yat = !!(P.yat && P.yatK >= 1 && !this.civ && !this.path.length && dp < 9 && (this.yat || !hot && !aim && this.spd < .15 && G.W.los(v1.set(pos.x, pos.y + .35, pos.z), v2.set(bx, G.W.yer(bx, bz, pos.y) + .35, bz)))); if (this.yatK > .06) sp = 0; if (this.yat && !aim) want = P.yaw + Math.PI + (this.slot - 1) * .5; }
    // oyuncuya yol ver
    if (dp < .78 && !P.dead) { const k = (.78 - dp) / dp; pos.x -= dx * k; pos.z -= dz * k; G.W.slide(pos, .28); }
    return this.out(want, sp, aim && !this.civ);
  }
  // 1 Oca: yaralı ekip arkadaşına en yakın sağlam arkadaş gider (hepsi birden koşmaz). Ateş altındayken önce çatışır, sakinleşince gidip 5 sn'de kaldırır
  kurtar(dt, hot) {
    const G = this.G, pos = this.o.position, ok = q => q && q.st === 'down' && !q.dead && !q.civ && G.P.rev?.m !== q;
    if (this.civ || this.st !== 'mate' || this.reload > 0 || G.P.dead && G.mode === 'online') { this.kurM = null; this.kurK = 0; return null; }
    let m = this.kurM; if (!ok(m)) { this.kurM = null; this.kurK = 0; m = null; if ((this.kuT = (this.kuT || 0) - dt) > 0) return null; this.kuT = .5;
      for (const q of G.M) { if (!ok(q)) continue; const k = q.kurtaran; if (k && k !== this && !k.dead && k.st === 'mate' && k.kurM === q) continue; const d = q.o.position.distanceTo(pos); if (d > 40) continue; let en = true; for (const o of G.M) if (o !== this && !o.civ && !o.dead && o.st === 'mate' && o.o.position.distanceTo(q.o.position) < d - .5) { en = false; break; } if (en) { m = q; break; } }
      if (!m) return null; this.kurM = m; m.kurtaran = this; this.say(`${m.name}, geliyorum!`, 8); }
    if (hot || this.sees) { this.kurK = 0; return null; }
    const p = m.o.position, d = Math.hypot(p.x - pos.x, p.z - pos.z), yon = Math.atan2(p.x - pos.x, p.z - pos.z);
    if (d > 1.3) { if ((this.kgT = (this.kgT || 0) - dt) <= 0 && this.heavy()) { this.kgT = rnd(.7, 1.1); this.goto(p.clone()); } this.kurK = 0; this.crouch = false; return this.out(yon, this.path.length ? 3.3 : 1.3, false); }
    this.path = []; this.crouch = true; this.kurK = (this.kurK || 0) + dt; if (this.kurK >= 5) { m.revive(); m.kurtaran = null; this.kurM = null; this.kurK = 0; this.say(`Kalk ${m.name}, seni tuttum!`, 6); }
    return this.out(yon, 0, false);
  }
  fireAt(dt, d) {
    if (this.cd > 0 || this.flinch > 0 || !this.tgt) return; const G = this.G, w = this.w, tp = this.tgt, a = this.eye, p = this.o.position; if (Math.abs(angd(Math.atan2(tp.pos.x - p.x, tp.pos.z - p.z) - this.yaw)) > .22) return;
    // ateş hattında dost varsa bekle, yana kay
    const lx = tp.pos.x - p.x, lz = tp.pos.z - p.z, ll = Math.hypot(lx, lz); for (const q of [G.P, ...G.M.filter(m => m !== this && m.st !== 'down').map(m => m.tp)]) { if (q.dead && q !== G.P) continue; const x = q.pos.x - p.x, z = q.pos.z - p.z, al = (x * lx + z * lz) / ll, sd = Math.abs(x * lz - z * lx) / ll; if (al > .2 && al < ll && sd < .5) { this.cd = .25; if (!this.path.length && Math.random() < .5) this.goto(G.W.randomNear(p, 1, 2.6)); return; } }
    if (this.mag <= 0) { this.reload = 2.2; this.say('Şarjör değiştiriyorum!', 9); return; }
    if (this.burst <= 0) this.burst = rnd(...w.burst) | 0 || 1; this.burst--; this.mag--; this.cd = this.burst > 0 ? w.rpm : w.rpm + rnd(...w.pause) * 1.25; this.rV += w.pel ? 9 : 4.6; this.trig = 1; const mz = this.gun.localToWorld(this.gun.userData.muzzle.clone()); G.fx.muzzle(mz, v1.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).clone(), .8); Snd.shot(w.snd, p, false);
    const t = new V3(tp.pos.x, tp.pos.y + tp.eyeY - .32, tp.pos.z), sp = w.spr * 1.15 * (1 + tp.speed * .25 + this.spd * .3) * this.armH; for (let i = 0; i < (w.pel || 1); i++) { const r = t.clone().sub(a).normalize(); r.x += (Math.random() + Math.random() - 1) * sp * 1.4; r.y += (Math.random() + Math.random() - 1) * sp * 1.2; r.z += (Math.random() + Math.random() - 1) * sp * 1.4; G.mateShot(a.clone(), r.normalize(), w.dmg * 1.15, this); }
  }
  damage(z, dmg, dir) {
    if (this.dead || this.st === 'down') return; const G = this.G; if (dir && this.st !== 'bound') this.jolt(dir, z, .5 + dmg / 60); this.hp -= dmg * ({ bas: 2, govde: .8, bacak: .5, kol: .4 })[z]; this.flinch = .35; this.hitT = G.t; Snd.play('p' + (1 + Math.random() * 4 | 0), { g: 1, r: rnd(.88, 1), pos: this.o.position, wet: .4 }); if (this.st !== 'bound') { this.upp(z === 'bas' ? 'Hit_Head' : 'Hit_Chest', { re: 1, once: 1 }); this.fireA = .3; }
    if (this.hp <= 0) { this.down(); return 'down'; } if (this.hp < 50) this.say('Vuruldum, idare ediyorum!', 14); return 'hit';
  }
  down() { const G = this.G; this.st = 'down'; this.bleed = 60; this.path = []; this.hp = 0; this.gun.visible = false; this.reload = 0; this.yr = null; this.yT = 1.6; this.yara = !this.civ; if (this.yara) { G.sqT = 0; this.sayT = 0; this.say('Vuruldum! Yardım edin!'); G.fx.drops(this.o.position, null, 5, .35); return; } poseOff(this); const a = this.act('Death01'); a.reset(); a.setLoop(T.LoopOnce); a.clampWhenFinished = true; a.timeScale = 1.2; a.enabled = true; a.setEffectiveWeight(1); a.play(); for (const k in this.ac) if (this.ac[k] !== a) this.ac[k].fadeOut(.12); this.up = this.lo = null; if (this.civ) return G.civDead?.(this); G.sqT = 0; this.sayT = 0; this.say('Yaralandım! Yardım edin!'); }
  revive() { this.st = 'mate'; this.yara = false; this.kaldir = 0; this.spd = 0; this.hp = 60; this.gun.visible = !this.civ; this.mx.stopAllAction(); this.up = this.lo = null; this.low('Crouch_Idle_Loop'); this.upp('Pistol_Idle_Loop'); this.limp = .85; this.armH = 1.2; this.cT = this.G.t; this.sayT = this.G.sqT = 0; this.say('Sağ ol. Ayaktayım.'); }
  free() { this.st = 'mate'; this.su = 0; this.sayT = this.G.sqT = 0; this.say('Allah razı olsun! Peşinizdeyim.'); }
  update(dt) { if (this.yara && !this.dead) { this.yaraK = Math.max(0, this.bleed / 60); if ((this.bleed -= dt) > 0) return super.update(dt); this.yara = false; this.dead = true; this.armed = false; this.dz = 'govde'; this.dk = .4; this.dt = 0; this.mvV = new V3(); this.fall(true); return this.G.mateLost?.(this); } if (this.dead && this.rag) return super.update(dt); if (this.st === 'down' && !this.dead) { this.dt = (this.dt || 0) + dt; if (this.dt < 10) this.mx.update(dt); if ((this.bleed -= dt) <= 0) { this.dead = true; this.G.mateLost?.(this); } return; } if (this.dead) { if (!this.frz) { this.frz = 1; personFreeze(this.o); } return; } this.dt = 0; if (this.hp > 0 && this.hp < 100 && this.G.t - (this.hitT || 0) > 8) this.hp = Math.min(100, this.hp + dt * 3); super.update(dt); }
}
const poseOff = m => { m.o.userData.psOk = false; };
// rehine: silahsız, bağlı; çözülünce peşinden gelir
export class Civ extends Mate { constructor(G, x, z) { super(G, x, z, { name: 'Rehine', slot: 1, look: 6, civ: true, kind: 'pistol' }); this.st = 'bound'; this.gun.visible = false; this.su = 1; } }
