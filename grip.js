// Parmakları silaha oturtur: her parmak, eklem eklem, silahın yüzeyine değene kadar kapanır.
// Silah başına bir kez, yüklemede hesaplanır; oyunda yalnız hazır açılar kullanılır.
import * as T from 'three';
import { bone, gripTarget } from './people.js';
const V3 = T.Vector3, Q = T.Quaternion, X = new V3(1, 0, 0), Z = new V3(0, 0, 1), CELL = .014;
const FN = [['index', .0100], ['middle', .0103], ['ring', .0098], ['pinky', .0086]];
// yüzeyi sık noktalara böler, hücrelere koyar
function cloud(gun, near, R) {
  const M = new Map(), a = new V3(), b = new V3(), c = new V3(), p = new V3(), iv = gun.matrixWorld.clone().invert(), m = new T.Matrix4(), put = (x, y, z) => { const k = `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`; let l = M.get(k); if (!l) M.set(k, l = []); l.push(x, y, z); };
  gun.traverse(o => {
    if (!o.isMesh || /^(sight|glass|dot|lens|rings|light)$/.test(o.name)) return; const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count; m.multiplyMatrices(iv, o.matrixWorld);
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(m); c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(m);
      const L = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)); p.copy(a).add(b).add(c).divideScalar(3); if (p.distanceTo(near) > R + L * .6) continue; const k = Math.min(60, Math.max(1, Math.ceil(L / .0045)));
      for (let s = 0; s <= k; s++) for (let t = 0; t <= k - s; t++) { const f = s / k, g = t / k; p.copy(a).multiplyScalar(1 - f - g).addScaledVector(b, f).addScaledVector(c, g); if (p.distanceToSquared(near) < R * R) put(p.x, p.y, p.z); }
    }
  });
  const dist = q => { let d = 1; const x = Math.floor(q.x / CELL), y = Math.floor(q.y / CELL), z = Math.floor(q.z / CELL); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const l = M.get(`${x + i},${y + j},${z + k}`); if (l) for (let n = 0; n < l.length; n += 3) { const e = (l[n] - q.x) ** 2 + (l[n + 1] - q.y) ** 2 + (l[n + 2] - q.z) ** 2; if (e < d) d = e; } } return Math.sqrt(d); };
  return { dist, put };
}
// elin silaha göre durduğu yerde parmak kemikleri zinciri
function chain(o, S, p, q, f, pose) {
  const h = bone(o, 'hand' + S), root = new T.Object3D(), sc = h.getWorldScale(new V3()); root.position.copy(p); root.quaternion.copy(q); root.scale.copy(sc); const B = [1, 2, 3].map(i => bone(o, `f_${f}0${i}${S}`)); if (B.some(b => !b)) return null;
  const up = []; for (let b = B[0].parent; b && b !== h; b = b.parent) up.unshift(b); let par = root; for (const b of up) { const n = new T.Object3D(); n.position.copy(b.position); n.quaternion.copy(b.quaternion); n.scale.copy(b.scale); par.add(n); par = n; }
  const J = B.map((b, i) => { const n = new T.Object3D(); n.position.copy(b.position); n.scale.copy(b.scale); n.quaternion.copy(pose?.['f_' + f + '0' + (i + 1) + S] || b.quaternion); par.add(n); par = n; return n; }); root.updateMatrixWorld(true);
  const w = J.map(n => n.getWorldPosition(new V3())), len = [w[0].distanceTo(w[1]), w[1].distanceTo(w[2])]; len[2] = Math.min(.026, len[1] * 1.02); return { root, J, B, len, sc: sc.x, q0: J.map(n => n.quaternion.clone()) };
}
const at = (C, i, t, side = 0) => C.J[i].localToWorld(new V3(0, C.len[i] * t / C.sc, side / C.sc));
const set = (C, i, x, z = 0) => { C.J[i].quaternion.copy(C.q0[i]); if (z) C.J[i].quaternion.multiply(new Q().setFromAxisAngle(Z, z)); C.J[i].quaternion.multiply(new Q().setFromAxisAngle(X, x)); };
// üç eklem birlikte kapanır; değen boğum ve öncesi durur, ucu kapanmayı sürdürür
function close(C, S, r, open, max, st = [.03, .035, .025]) {
  const A = open.slice(), fr = [0, 0, 0], near = i => { let d = 1; for (const t of i === 2 ? [.35, .7, 1] : [.4, .7, 1]) d = Math.min(d, S.dist(at(C, i, t))); return d; }, ap = () => { A.forEach((x, i) => set(C, i, x)); C.root.updateMatrixWorld(true); }; let ok = false;
  ap(); let pr = [0, 1, 2].map(near);
  for (let n = 0; n < 90 && fr.some(x => !x); n++) {
    const old = A.slice(); for (let i = 0; i < 3; i++) if (!fr[i]) { A[i] += st[i]; if (A[i] >= max[i]) { A[i] = max[i]; fr[i] = 1; } } ap(); const d = [0, 1, 2].map(near); let hit = -1; for (let i = 0; i < 3; i++) if (d[i] < r * .93 && d[i] < pr[i] - 1e-4) hit = i;
    if (hit >= 0) { ok = true; for (let i = 0; i <= hit; i++) { A[i] = Math.min(A[i], old[i]); fr[i] = 1; } ap(); pr = [0, 1, 2].map(near); } else pr = d;
  }
  return { ok, A, d: Math.min(near(0), near(1), near(2)) - r };
}
// bütün parmaklar; değecek yer bulamayan, yanındakinin açısını alır
function hand(o, S, side, p, q, L, pose, open, max, gap, st) {
  const R = L.map(([f, r]) => { const C = chain(o, side, p, q, f, pose); return C && { f, C, ...close(C, S, r, open, max, st) }; }).filter(Boolean), out = [];
  R.forEach((x, i) => { if (!x.ok) { const n = R.map((y, k) => [Math.abs(k - i), y]).filter(y => y[1].ok).sort((a, b) => a[0] - b[0])[0]; x.A = n ? n[1].A : [0, 0, 0]; } x.A.forEach((a, k) => set(x.C, k, a)); x.C.root.updateMatrixWorld(true); x.C.J.forEach((n, k) => out.push([x.C.B[k], n.quaternion.clone()])); gap[side + x.f] = [x.ok, +(x.d * 1000).toFixed(1), x.A.map(a => +a.toFixed(2)).join()]; });
  return { out, R };
}export function fitGrip(o, gun, kind) {
  const h = gun.userData.hold, pose = Object.fromEntries(h.f), U = gun.userData; gun.updateMatrixWorld(true); const fit = U.fit = { R: [], T: null, L: [], gap: {} }, lg = kind !== 'pistol' && kind !== 'knife';
  const S = cloud(gun, h.R.p, .19), body = [];
  { const c = hand(o, S, 'R', h.R.p, h.R.q, FN.slice(1), pose, [-.3, -.35, -.25], [.35, .6, .7], fit.gap); fit.R = c.out; c.R.forEach((x, k) => { for (let i = 0; i < 3; i++) for (let t = 0; t <= 1; t += .2) body.push([at(x.C, i, t), FN[k + 1][1]]); }); }
  // tetik parmağı: ucu tetiğe gelsin
  if (U.trg) { const C = chain(o, 'R', h.R.p, h.R.q, 'index', pose); let v = [0, 0, 0, 0], st = .3; const cost = a => { set(C, 0, a[0], a[3]); set(C, 1, a[1]); set(C, 2, a[2]); C.root.updateMatrixWorld(true); const e = at(C, 2, .62, .0085).distanceTo(U.trg); return e * e * 1e4 + .012 * (a[0] ** 2 + a[1] ** 2 + a[2] ** 2 + 2 * a[3] ** 2); }; let b = cost(v); for (let n = 0; n < 60 && st > .004; n++) { let ok = 0; for (let i = 0; i < 4; i++) for (const s of [st, -st]) { const w = v.slice(); w[i] = Math.max(-1.2, Math.min(1.3, w[i] + s)); if (i === 3) w[3] = Math.max(-.35, Math.min(.35, w[3])); const c = cost(w); if (c < b) { b = c; v = w; ok = 1; } } if (!ok) st *= .5; } cost(v); fit.T = C.J.map((n, i) => [C.B[i], n.quaternion.clone()]); fit.gap.trg = +(at(C, 2, .62, .0085).distanceTo(U.trg) * 1000).toFixed(1); }
  // sol el: uzun silahta el kundağı, tabancada sağ elin parmakları üstünde
  if (kind !== 'knife') {
    let p = h.L.p, q = h.L.q, SL; if (lg) { const e = new T.Object3D(), g = gripTarget(e, U.lh); p = g.p; q = g.hq; SL = cloud(gun, p, .2); } else { SL = S; for (const [c, r] of body) for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, k = Math.sqrt(1 - y * y), a = i * 2.4; SL.put(c.x + Math.cos(a) * k * r, c.y + y * r, c.z + Math.sin(a) * k * r); } }
    fit.L = (lg ? hand(o, SL, 'L', p, q, FN, null, [-.1, .05, 0], [1.35, 1.5, .9], fit.gap, [.05, .05, .035]) : hand(o, SL, 'L', p, q, FN, pose, [-.15, -.15, -.1], [.6, .6, .5], fit.gap)).out;
  }
  return fit;
}