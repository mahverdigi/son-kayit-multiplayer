// Vurulanın bedeni: eklemleri birbirine bağlı ağırlıklar olarak düşer, duvara ve zemine çarpar.
import * as T from 'three';
import { bone, turn } from './people.js';
const V3 = T.Vector3, Q = T.Quaternion, rnd = (a, b) => a + Math.random() * (b - a), H = 1 / 90;
const NAMES = { hL: ['thighL', .1, 1], hR: ['thighR', .1, 1], sL: ['upper_armL', .095, 1], sR: ['upper_armR', .095, 1], nk: ['neck', .075, 1], hd: ['head', .1, 1.3], kL: ['shinL', .07, 1.2], kR: ['shinR', .07, 1.2], fL: ['footL', .075, 1.6], fR: ['footR', .075, 1.6], eL: ['forearmL', .05, 1.8], eR: ['forearmR', .05, 1.8], aL: ['handL', .045, 2.2], aR: ['handR', .045, 2.2] };
const X = new V3(), Y = new V3(), Z = new V3(), v = new V3(), w = new V3(), u = new V3(), m4 = new T.Matrix4(), qa = new Q(), qb = new Q(), qh = new Q(), qc = new Q();
export class Ragdoll {
  // vel: yürüyüş hızı, dir: mermi yönü, z: vurulan bölge, k: vuruş gücü
  constructor(o, W, vel, dir, z, hitP, k, onLand, soft, imp = { b: 0, s: 0 }) {
    this.o = o; this.W = W; this.t = 0; this.acc = 0; this.still = 0; this.done = false; this.onLand = onLand; o.updateMatrixWorld(true); const P = this.P = {}, B = this.B = {}; for (const n in NAMES) { const [b, r, im] = NAMES[n]; B[n] = bone(o, b); P[n] = { x: B[n].getWorldPosition(new V3()), p: new V3(), r, im, c: 0 }; }
    for (const n of ['hips', 'spine001', 'spine003']) B[n] = bone(o, n); v.subVectors(P.hd.x, P.nk.x).normalize(); P.hd.x.addScaledVector(v, .11); this.L = Object.values(P);
    this.q0 = {}; for (const n in B) this.q0[n] = B[n].quaternion.clone(); this.w0 = {}; for (const n of ['hips', 'spine001', 'spine003', 'nk', 'hd']) this.w0[n] = B[n].getWorldQuaternion(new Q());
    this.hipO = B.hips.getWorldPosition(new V3()).sub(this.mid(P.hL, P.hR, v)); this.fr(P.hL, P.hR, qh); this.iH = qh.clone().invert(); this.fr(P.sL, P.sR, qc); this.iC = qc.clone().invert();
    const C = this.C = [], tie = (a, b, k = 1, lo = 0, len) => C.push([P[a], P[b], (len ?? P[a].x.distanceTo(P[b].x)), k, lo]), TR = ['hL', 'hR', 'sL', 'sR', 'nk']; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) tie(TR[i], TR[j]);
    tie('nk', 'hd'); for (const S of ['L', 'R']) { tie('h' + S, 'k' + S); tie('k' + S, 'f' + S); tie('s' + S, 'e' + S); tie('e' + S, 'a' + S); const leg = P['h' + S].x.distanceTo(P['k' + S].x) + P['k' + S].x.distanceTo(P['f' + S].x), arm = P['s' + S].x.distanceTo(P['e' + S].x) + P['e' + S].x.distanceTo(P['a' + S].x); tie('h' + S, 'f' + S, .8, 1, leg * .42); tie('s' + S, 'a' + S, .5, 1, arm * .34); tie('hd', 's' + S, .9, 1, .2); tie('k' + S, 's' + S, .5, 1, .34); }
    tie('kL', 'kR', .7, 1, .15); tie('fL', 'fR', .6, 1, .13);
    // vuruşun itişi: vurulan yerden başlar
    dir = dir ? dir.clone().normalize() : new V3(); const near = L => L.reduce((a, b) => P[a].x.distanceTo(hitP) < P[b].x.distanceTo(hitP) ? a : b), push = {}; if (z === 'bas') { push.hd = 4.2; push.nk = 1.3; push.sL = push.sR = .5; } else if (z === 'bacak') { const n = hitP ? near(['kL', 'kR', 'fL', 'fR']) : 'kL'; push[n] = 3; push['h' + n[1]] = .5; } else if (z === 'kol') { const n = hitP ? near(['eL', 'eR', 'aL', 'aR']) : 'eL'; push[n] = 3.4; push['s' + n[1]] = 1.6; } else { const s = hitP ? near(['sL', 'sR']) : 'sL'; push.sL = push.sR = 1; push[s] = 2.1; push.nk = 1.1; push.hL = push.hR = .45; }
    const sway = new V3(rnd(-.45, .45), 0, rnd(-.45, .45)); for (const n in P) { const a = P[n], f = /[sn]/.test(n[0]) || n === 'hd' ? 1 : /h/.test(n[0]) ? .5 : .1; v.copy(vel).multiplyScalar(n[0] === 'f' ? .3 : 1).addScaledVector(sway, f).addScaledVector(dir, (push[n] || 0) * k + imp.b * (n[0] === 'f' ? .2 : n[0] === 'k' ? .5 : 1)); if (n[0] !== 'f') v.y += imp.b * .3; /* kasılma: kol ve dizler bir an sıçrar */ const ks = imp.s * (n[0] === 'a' ? 2.6 : n[0] === 'e' ? 1.7 : n[0] === 'k' ? .9 : n === 'hd' ? .7 : n[0] === 's' ? .5 : 0); if (ks) v.add(u.set(rnd(-1, 1), rnd(-.1, 1), rnd(-1, 1)).multiplyScalar(ks)); a.p.copy(a.x).addScaledVector(v, -H); }
    // başından vurulan bir anda boşalır, ötekilerin dizleri çözülerek çöker
    this.sk = imp.s; this.tw = rnd(.07, .12); this.tone = z === 'bas' ? .3 : z === 'bacak' ? rnd(.45, .6) : soft ? rnd(.5, .8) : rnd(.7, 1.15); this.hy = [P.hL.x.y, P.hR.x.y]; this.lag = rnd(-.18, .18); this.hdO = P.hd.x.distanceTo(this.mid(P.sL, P.sR, v)) * .97; this.hdT = z === 'bas' ? .05 : rnd(.25, .6); const c = P.nk.x; this.g0 = W.yer(c.x, c.z, o.position.y); this.bx = W.S.filter(b => b.b[1] > this.g0 + .04 && b.b[0] > c.x - 2.8 && b.a[0] < c.x + 2.8 && b.b[2] > c.z - 2.8 && b.a[2] < c.z + 2.8); o.userData.psOk = false;
    // son anlar: yarasını tutar, ayağını sürür, nefesi kesilir
    this.life = z === 'bas' ? 0 : rnd(1.4, 4.6); this.ph = rnd(0, 6); this.leg = Math.random() < .5 ? 'L' : 'R'; if (hitP && z === 'govde') { this.fr(P.sL, P.sR, qa).invert(); this.wl = hitP.clone().sub(this.mid(P.sL, P.sR, v)).applyQuaternion(qa); if (this.wl.length() > .6) this.wl = null; else this.wa = P.aL.x.distanceTo(hitP) < P.aR.x.distanceTo(hitP) ? 'L' : 'R'; } this.pose();
  }
  mid(a, b, r) { return r.addVectors(a.x, b.x).multiplyScalar(.5); }
  // gövdenin yönü: sol, yukarı, ön
  axes(L, R) { const P = this.P; X.subVectors(L.x, R.x).normalize(); this.mid(P.sL, P.sR, Y).sub(this.mid(P.hL, P.hR, u)); Y.addScaledVector(X, -Y.dot(X)).normalize(); Z.crossVectors(X, Y); }
  fr(L, R, q) { this.axes(L, R); return q.setFromRotationMatrix(m4.makeBasis(X, Y, Z)); }
  // döngülerde nesne üretmemek için hazır listeler
  lists() {
    const P = this.P, B = this.B; this.SS = ['L', 'R'].map(S => ({ h: P['h' + S], n: P['k' + S], f: P['f' + S], sh: P['s' + S], e: P['e' + S], a: P['a' + S] })); this.T4 = [P.sL, P.sR, P.hL, P.hR]; this.T3 = [P.nk, P.sL, P.sR]; for (const n in P) { P[n].ft = n[0] === 'f'; P[n].ld = /[shn]/.test(n[0]); }
    this.al = P.sL.x.distanceTo(P.eL.x); this.AM = []; for (const S of ['L', 'R']) for (const [a, b, e] of [['h', 'k', 'f'], ['s', 'e', 'a']]) this.AM.push([B[a + S], B[b + S], B[e + S], P[b + S], P[e + S]]);
  }
  sim() {
    if (!this.SS) this.lists(); const P = this.P, SS = this.SS, T4 = this.T4, T3 = this.T3, L = this.L, C = this.C, bx = this.bx, Wd = this.W, gy = (x, z, y) => Wd.yer(x, z, y, .16), t = this.t += H, late = t > this.life + .2; let mv = 0; for (let i = 0; i < L.length; i++) { const a = L[i]; v.subVectors(a.x, a.p); const q = v.lengthSq(); mv += q; v.multiplyScalar(a.c ? (late && q < 2e-7 ? .6 : .97) : .994); a.p.copy(a.x); a.x.add(v); a.x.y -= 9.8 * H * H; a.c = 0; } // yerde neredeyse duran eklem titremesin
    if (this.sk && t > this.tw) { const g = this.sk; this.sk = 0; for (const n of ['aL', 'aR', 'eL', 'eR', 'kL', 'kR', 'nk', 'hd']) { const a = P[n], f = n[0] === 'a' ? 1.6 : n[0] === 'e' ? 1 : .55; a.p.addScaledVector(u.set(rnd(-1, 1), rnd(-.3, .9), rnd(-1, 1)), -H * f * g); } } // ikinci seğirme
    if (this.life && t < this.life) { const q = 1 - t / this.life, on = Math.min(1, t * 2) * Math.min(1, q * 2.5);
      if (this.wl) { this.fr(P.sL, P.sR, qa); w.copy(this.wl).applyQuaternion(qa).add(this.mid(P.sL, P.sR, u)).addScaledVector(Z, .05); const a = P['a' + this.wa]; shove(a, v.subVectors(w, a.x).multiplyScalar(.06 * on), .008); }
      if (t > this.tone) { const g = Math.sin(t * 2.3 + this.ph), f = P['f' + this.leg], h = P['h' + this.leg]; if (g > 0) shove(f, v.subVectors(h.x, f.x).setY(0).multiplyScalar(.0022 * g * on), .002); const br = Math.max(0, Math.sin(t * 7 + this.ph)) * .0011 * on; for (let i = 0; i < 3; i++) T3[i].x.y += br; P.hd.x.addScaledVector(X, Math.sin(t * 1.7 + this.ph) * .0005 * on); } }
    const s = Math.min(1, t / this.tone);
    for (let it = 0; it < 9; it++) {
      for (let i = 0; i < C.length; i++) { const c = C[i], a = c[0], b = c[1], l = c[2]; v.subVectors(b.x, a.x); const d = v.length() || 1e-6; if (c[4] && d >= l) continue; v.multiplyScalar((d - l) / d * c[3] / (a.im + b.im)); a.x.addScaledVector(v, a.im); b.x.addScaledVector(v, -b.im); }
      this.axes(P.hL, P.hR); for (let i = 0; i < 2; i++) {
        const { h, n, f, sh, e, a } = SS[i];
        // diz öne, dirsek arkaya bükülür
        v.subVectors(f.x, h.x); let q = v.lengthSq() || 1, g = w.subVectors(n.x, h.x).dot(v) / q, d = w.addScaledVector(v, -g).dot(Z); if (d < .012) { d = .012 - d; n.x.addScaledVector(Z, d * .5); h.x.addScaledVector(Z, -d * .2); f.x.addScaledVector(Z, -d * .3); }
        v.subVectors(a.x, sh.x); q = v.lengthSq() || 1; g = w.subVectors(e.x, sh.x).dot(v) / q; d = w.addScaledVector(v, -g).dot(Z); if (d > .03) { d = (d - .03) * .35; e.x.addScaledVector(Z, -d * .5); a.x.addScaledVector(Z, d * .25); sh.x.addScaledVector(Z, d * .25); }
        // kalça geriye fazla açılmaz
        d = w.subVectors(n.x, h.x).dot(Z); if (d < -.1) { n.x.addScaledVector(Z, (-.1 - d) * .3); h.x.addScaledVector(Z, (d + .1) * .3); } this.mid(P.sL, P.hR, u).add(this.mid(P.sR, P.hL, w)).multiplyScalar(.5); for (let j = 0; j < 2; j++) { const c = j ? a : e, r = j ? .17 : .19; v.subVectors(c.x, u); d = v.length(); if (d < r && d > 1e-4) { const k = (r - d) / d * .5; c.x.addScaledVector(v, k); for (let m = 0; m < 4; m++) T4[m].x.addScaledVector(v, -k * .25); } }
      }
      if (s < 1) for (let i = 0; i < 2; i++) { const h = i ? P.hR : P.hL, q = Math.min(1, s * (1 + (i ? this.lag : -this.lag))), y = this.g0 + (this.hy[i] - this.g0) * (1 - q * q); if (h.x.y < y) h.x.y = y; } if (t < this.hdT) { this.mid(P.sL, P.sR, u).addScaledVector(Y, this.hdO).sub(P.hd.x).multiplyScalar(.04); P.hd.x.add(u); for (let i = 0; i < 3; i++) T3[i].x.addScaledVector(u, -.333); }
      for (let i = 0; i < 2; i++) { const { sh, e, a } = SS[i]; e.sk = sh.x.distanceTo(e.x) > this.al * 1.05; a.sk = e.sk || a.x.distanceTo(e.x) > this.al * 1.05; }
      for (let i = 0; i < L.length; i++) { const a = L[i], p = a.x, r = a.r, gr = gy(p.x, p.z, p.y) + r; if (p.y < gr) { p.y = gr; a.c = 1; } if (!a.sk) for (let j = 0; j < bx.length; j++) { const A = bx[j].a, B = bx[j].b, x0 = A[0] - r, x1 = B[0] + r; if (p.x <= x0 || p.x >= x1) continue; const y0 = A[1] - r, y1 = B[1] + r, z0 = A[2] - r, z1 = B[2] + r; if (p.y <= y0 || p.y >= y1 || p.z <= z0 || p.z >= z1) continue; const e0 = p.x - x0, e1 = x1 - p.x, e2 = p.z - z0, e3 = z1 - p.z, m = Math.min(e0, e1, e2, e3, y1 - p.y); if (m === e0) p.x = x0; else if (m === e1) p.x = x1; else if (m === e2) p.z = z0; else if (m === e3) p.z = z1; else p.y = y1; a.c = 1; } }
    }
    for (let i = 0; i < L.length; i++) { const a = L[i]; if (!a.c) continue; const vy = (a.p.y - a.x.y) / H, f = a.ft && s < .8 ? .15 : .45; if (!this.land && a.ld && a.x.y - gy(a.x.x, a.x.z, a.x.y) < .2) { this.land = 1; this.onLand?.(a.x, Math.abs(vy)); } a.p.x = a.x.x - (a.x.x - a.p.x) * f; a.p.z = a.x.z - (a.x.z - a.p.z) * f; a.p.y = a.x.y - Math.max(0, a.x.y - a.p.y) * .1; }
    if (t > Math.max(1.2, this.life + .3)) { this.still = mv < 6e-5 ? this.still + H : 0; if (this.still > .35 || t > 6 + this.life) this.done = true; }
  }
  step(dt) { if (this.done) return; this.acc = Math.min(.06, this.acc + dt); while (this.acc >= H && !this.done) { this.acc -= H; this.sim(); } this.pose(); }
  // getWorld… çağrıları üst kemikleri kendisi günceller; bütün alt ağacı her adımda dolaşmaya gerek yok
  set(b, q) { b.parent.getWorldQuaternion(qa); b.quaternion.copy(qa.invert().multiply(q)); }
  aim(b, from, to) { v.copy(from).sub(b.getWorldPosition(w)).normalize(); u.copy(to).sub(w).normalize(); turn(b, v, u); }
  pose() {
    if (!this.AM) this.lists(); const P = this.P, B = this.B, o = this.o, c = pC, t = pT; for (const n in this.q0) B[n].quaternion.copy(this.q0[n]); this.mid(P.hL, P.hR, c); o.position.x = c.x; o.position.z = c.z; const dH = this.fr(P.hL, P.hR, qH).multiply(this.iH), dC = this.fr(P.sL, P.sR, qC).multiply(this.iC);
    B.hips.position.copy(B.hips.parent.worldToLocal(c.add(t.copy(this.hipO).applyQuaternion(dH)))); this.set(B.hips, qb.copy(dH).multiply(this.w0.hips)); this.set(B.spine001, qb.copy(dH).slerp(dC, .4).multiply(this.w0.spine001)); this.set(B.spine003, qb.copy(dC).multiply(this.w0.spine003)); this.set(B.nk, qb.copy(dC).multiply(this.w0.nk));
    B.hd.getWorldPosition(t); B.nk.getWorldPosition(c); v.subVectors(t, c).normalize(); u.subVectors(P.hd.x, c).normalize(); u.lerp(v, .35).normalize(); turn(B.nk, v, u); B.hd.getWorldPosition(c); const hu = pH.set(0, 1, 0).applyQuaternion(B.hd.getWorldQuaternion(qb)); turn(B.hd, hu, t.copy(P.hd.x).sub(c).normalize().lerp(hu, .3).normalize());
    for (const m of this.AM) { this.aim(m[0], m[1].getWorldPosition(c), m[3].x); this.aim(m[1], m[2].getWorldPosition(c), m[4].x); }
  }
}
const pC = new V3(), pT = new V3(), pH = new V3(), qH = new Q(), qC = new Q(), shove = (a, d, m) => { const l = d.length(); if (l > m) d.multiplyScalar(m / l); a.x.add(d); a.p.addScaledVector(d, .82); };
