// Sürücünün elleri: çemberi dışından kavrar, parmaklar arkaya dolanır, direksiyonla birlikte döner.
import * as T from 'three';
import { bone, armIK } from './people.js';
const V3 = T.Vector3, Q = T.Quaternion, PI = Math.PI, EX = new V3(1, 0, 0), EY = new V3(0, 1, 0);
// an: elin çemberdeki yeri, q: avucun çembere yatması, eg: parmakların yukarı eğimi, ge: bilekten kavrama yerine, av: el ekseninden çembere, don: el en çok bu kadar çevrilir
export const EL = { an: .24, q: .62, eg: .28, ge: .088, av: .030, don: 1.0, par: [[.92, 1.10, .62], [.98, 1.15, .66], [1.02, 1.18, .70], [1.05, 1.20, .72]], bas: [.30, .50, .80], bas2: [.18, .30] };
const AD = ['index', 'middle', 'ring', 'pinky'], m0 = new T.Matrix4(), p0 = new V3(), s0 = new V3(), x = new V3(), y = new V3(), z = new V3(), c = new V3(), rd = new V3(), up = new V3(), pal = new V3(), fg = new V3(), f0 = new V3(), w = new V3(), pole = new V3(), hq = new Q(), dq = new Q();
// kemiğin durgun (bağlanma anındaki) yönü: ref'e göre
const durgun = o => o._durg ??= (() => { let sk = null; o.traverse(q => { if (q.isSkinnedMesh) sk ??= q.skeleton; }); const m = new Map(); sk?.bones.forEach((b, i) => m.set(b, sk.boneInverses[i].clone().invert())); return (b, ref = b.parent) => { const a = m.get(b), p = m.get(ref), q = new Q(); if (!a || !p) return b === ref ? q : b.quaternion.clone(); m0.copy(p).invert().multiply(a).decompose(p0, q, s0); return q; }; })();
function parmak(o) { // sol elin parmakları; sağa aynası yazılır
  const D = durgun(o), H = bone(o, 'handL'), L = []; AD.forEach((n, i) => { for (let j = 0; j < 3; j++) { const b = bone(o, `f_${n}0${j + 1}L`); if (b) L.push([`f_${n}0${j + 1}`, D(b).multiply(dq.setFromAxisAngle(EX, EL.par[i][j]))]); } });
  const t = bone(o, 'thumb01L'); if (t) { const rel = D(t, H), yn = EY.clone().applyQuaternion(rel), h = new V3(...EL.bas).normalize(), pr = t.parent === H ? new Q() : D(t.parent, H); L.push(['thumb01', pr.invert().multiply(new Q().setFromUnitVectors(yn, h)).multiply(rel)]); for (const j of [2, 3]) { const b = bone(o, `thumb0${j}L`); if (b) L.push([`thumb0${j}`, D(b).multiply(dq.setFromAxisAngle(EX, EL.bas2[j - 2]))]); } }
  return L;
}
export function direksiyonEl(o, v, cam, sol = true) {
  const d = v.m.d, g = d.parent, r = g.userData.r || .185, a = Math.max(-EL.don, Math.min(EL.don, d.rotation.z)); g.updateWorldMatrix(true, false); const e = g.matrixWorld.elements; x.set(e[0], e[1], e[2]).normalize(); y.set(e[4], e[5], e[6]).normalize(); z.set(e[8], e[9], e[10]).normalize(); c.set(e[12], e[13], e[14]);
  for (const s of sol ? [1, -1] : [-1]) { const an = a + (s > 0 ? EL.an : PI - EL.an), cs = Math.cos(an), sn = Math.sin(an), cq = Math.cos(EL.q), sq = Math.sin(EL.q); rd.copy(x).multiplyScalar(cs).addScaledVector(y, sn); up.copy(x).multiplyScalar(-sn * s).addScaledVector(y, cs * s); pal.copy(rd).multiplyScalar(-cq).addScaledVector(z, sq); f0.copy(z).multiplyScalar(cq).addScaledVector(rd, sq); fg.copy(f0).multiplyScalar(Math.cos(EL.eg)).addScaledVector(up, Math.sin(EL.eg)); w.copy(c).addScaledVector(rd, r).addScaledVector(fg, -EL.ge).addScaledVector(pal, -EL.av); pal.multiplyScalar(s); hq.setFromRotationMatrix(m0.makeBasis(pal, fg, f0.crossVectors(pal, fg))); pole.set(s * .6, -.55, -.1).applyQuaternion(o.quaternion).add(cam.position); armIK(o, s > 0 ? 'L' : 'R', w, pole, 1, hq); }
  const P = window.__elYeni || !o._par ? (o._par = parmak(o)) : o._par; for (const [n, q] of P) { if (sol) bone(o, n + 'L')?.quaternion.copy(q); bone(o, n + 'R')?.quaternion.set(q.x, -q.y, -q.z, q.w); }
}