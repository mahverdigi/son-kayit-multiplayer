// Göreve giden kamyon: arkası açık kasa, geride akan yol, karşı sırada oturan arkadaş (Kaan). Harita ve silah burada seçilir.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeGun, gearMat, poseRestore, setupHold, bone, rotW } from './people.js';
import { Enemy } from './enemy.js';
import { pineKit } from './terrain.js';
const V3 = T.Vector3, C = new T.Color(), ax = new V3(), rnd = (a, b) => a + Math.random() * (b - a);
export const NAME = 'Kaan';
const FL = 1.05, N2 = 'float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const clean = g => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
const J = L => mergeGeometries(L.map(clean)), B = (w, h, d, x, y, z, r = .012, rx = 0, rz = 0) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1)).rotateX(rx).rotateZ(rz).translate(x, y, z);
// branda kesiti: yanlar dik, üst kavisli
const arch = r => { const p = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18, c = Math.cos(a), s = Math.sin(a); p.push(new T.Vector2(Math.sign(c) * Math.abs(c) ** .42 * (1.2 + r), 1.78 + s ** .55 * (1.28 + r))); } return p; };

class Usta extends Enemy {
  constructor(G, yaw) { super(G, 0, 0, { kind: 'smg', look: 5 }); this.mate = true; this.st = 'mate'; this.yaw = yaw; this.guns = { smg: this.gun }; this.th = [bone(this.o, 'thighL'), bone(this.o, 'thighR')]; this.el = [...this.th, this.B.shinL, this.B.shinR, this.B.spine001, this.B.head].filter(Boolean); this.sq = null; this.otur = true; }
  hear() { } noise() { } scare() { } yield() { } hit() { return null; } drip() { }
  hold(...a) { if (!this.bos) super.hold(...a); }
  setKind(k) { this.gun.visible = false; this.kind = k; if (!this.guns[k]) { const g = this.guns[k] = makeGun(k, true); setupHold(this.o, g, k); this.o.add(g); } this.gun = this.guns[k]; this.gun.visible = !this.bos; }
  // oturuş: kalça sırada, dizler bükük, baş kameraya döner
  tick(dt, x, z, look) {
    const o = this.o; if (this.sq) this.el.forEach((b, i) => b.quaternion.copy(this.sq[i])); poseRestore(o); o.position.set(x, FL + .47 + .1 - .95, z); o.rotation.y = this.yaw; this.vis = true; this.spd = 0; this.eye.set(x, FL + 1.25, z); this.animate(dt, false, null, true, 1, 0);
    /* döndürülen kemikler sonraki karede geri alınır, yoksa üst üste biner */ this.sq ??= this.el.map(() => new T.Quaternion()); this.el.forEach((b, i) => this.sq[i].copy(b.quaternion)); ax.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); this.th.forEach((b, i) => { if (b) rotW(b, ax, -1.42); }); for (const n of ['shinL', 'shinR']) if (this.B[n]) rotW(this.B[n], ax, 1.36); rotW(this.B.spine001, ax, .10);
    this.hy = (this.hy || 0) + (look - (this.hy || 0)) * Math.min(1, dt * 3); rotW(this.B.head, UP, this.hy); o.updateMatrixWorld(true);
  }
}
const UP = new V3(0, 1, 0);
function sky(night) {
  return new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { n: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform float n,t;${N2}
void main(){vec3 d=normalize(v);float a=atan(d.x,d.z),h=.035+.075*ns(vec2(a*5.+40.,1.))+.03*ns(vec2(a*17.+40.,4.))+.008*ns(vec2(a*90.+40.,7.));float cl=ns(d.xz/(d.y+.16)*1.1+t*.01)*.6+ns(d.xz/(d.y+.16)*2.7)*.4;vec3 day=mix(vec3(.80,.80,.76),vec3(.36,.47,.60),smoothstep(0.,.55,d.y));day=mix(day,vec3(.92,.90,.86),smoothstep(.42,.75,cl)*.7);vec3 ni=mix(vec3(.018,.022,.030),vec3(.004,.006,.012),smoothstep(0.,.5,d.y));day*=2.6;vec3 c=mix(day,ni*4.,n);vec3 hl=mix(mix(vec3(.30,.34,.33),vec3(.50,.53,.52),.45)*2.3,vec3(.012,.016,.022),n);c=mix(hl,c,smoothstep(h-.003,h+.003,d.y));gl_FragColor=vec4(c,1.);}` });
}
function road() {
  return new T.ShaderMaterial({ uniforms: { n: { value: 0 }, o: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 w;uniform float n,o;${N2}
void main(){float x=w.x,z=w.z-o,d=max(w.z,0.);float fx=fwidth(x)+.01,near=1.-smoothstep(12.,60.,d);float g=ns(vec2(x,z)*vec2(1.3,1.1)),f=ns(vec2(x,z)*9.);vec3 as=vec3(.135,.135,.138)*(.72+.35*ns(vec2(x*2.2,z*.35))+.25*(f-.5)*near);as*=1.-.22*smoothstep(.5,0.,abs(abs(x)-1.1));float cr=smoothstep(.47,.5,ns(vec2(x*1.7+ns(vec2(z*.7,3.))*2.,z*.6)))*smoothstep(.53,.5,ns(vec2(x*1.7+ns(vec2(z*.7,3.))*2.,z*.6)));as*=1.-.4*cr*near;
float ln=(1.-smoothstep(.06,.06+fx,abs(abs(x)-3.25)))+(1.-smoothstep(.065,.065+fx,abs(x)))*step(.5,fract(z/9.));as=mix(as,vec3(.62,.60,.54),ln*(.55+.35*f));vec3 gr=mix(vec3(.20,.185,.13),vec3(.115,.135,.065),smoothstep(.3,.65,g))*(.7+.6*ns(vec2(x,z)*3.7));vec3 di=vec3(.27,.235,.185)*(.75+.5*f);float e=abs(x)+.5*(g-.5);vec3 c=mix(as,di,smoothstep(3.6,3.75,e));c=mix(c,gr,smoothstep(4.6,6.2,e));
vec3 fg=mix(vec3(1.62,1.64,1.58),vec3(.035,.045,.06),n);float lamp=exp(-d*.10)*(1.-smoothstep(1.5,7.,abs(x)));c=mix(c*3.1,c*(vec3(.12,.15,.21)+vec3(1.1,.16,.07)*lamp*.55),n);gl_FragColor=vec4(mix(c,fg,1.-exp(-d*d*.00011-d*.002)),1.);}` });
}
export function build(G) {
  const s = new T.Scene(), K = new T.Group(); s.add(K); s.fog = new T.FogExp2(0xa4a8a2, .011); s.background = new T.Color(0x90948f);
  // ---- kasa
  const met = gearMat(0x3c4236, .6, .35, 3), wood = gearMat(0x6b553a, .82, 0, 3), tarp = gearMat(0x55533f, .96, 0, 3), dark = gearMat(0x1e2022, .7, .2, 3), grn = gearMat(0x3d3e34, .75, 0, 3), web = gearMat(0x8a7a55, .9, 0, 1);
  const add = (g, m) => { const q = new T.Mesh(g, m); K.add(q); return q; };
  { const o = arch(.03), i = arch(0).reverse(), sh = new T.Shape([...o, ...i]); add(new T.ExtrudeGeometry(sh, { depth: 4.5, bevelEnabled: false }).translate(0, 0, -2.3), tarp).material.side = T.DoubleSide; }
  add(J([...[-2.1, -1.2, -.3, .6, 1.5, 2.17].map(z => new T.TubeGeometry(new T.CatmullRomCurve3(arch(-.02).map(p => new V3(p.x, p.y, z))), 40, .017, 7)), ...[-.5, 0, .5].map(x => new T.CylinderGeometry(.011, .011, 4.4, 7).rotateX(Math.PI / 2).translate(x, 3.0, -.05)), B(2.44, .09, 4.5, 0, FL - .05, -.05), ...Array.from({ length: 11 }, (_, i) => B(.045, .012, 4.4, -1 + i * .2, FL, -.05, .004)), B(2.44, .7, .05, 0, FL + .35, -2.28), ...[1, -1].flatMap(k => [B(.05, .1, 4.5, k * 1.2, FL + .08, -.05), B(.05, .07, 4.5, k * 1.2, FL + .74, -.05), ...[-2.1, -1.2, -.3, .6, 1.5, 2.17].map(z => B(.04, .72, .06, k * 1.185, FL + .4, z)), ...[-1.9, -.9, .1, 1.1, 2.0].map(z => B(.035, .42, .035, k * .72, FL + .21, z))]), B(2.44, .44, .05, 0, FL - .22, 2.24)]), met);
  add(J([1, -1].flatMap(k => [...[0, 1, 2].map(i => B(.022, .17, 4.36, k * 1.2, FL + .23 + i * .2, -.05, .005)), ...[0, 1, 2].map(i => B(.115, .03, 4.3, k * (.75 + i * .135), FL + .45, -.05, .007)), B(.022, .2, 4.3, k * 1.13, FL + .85, -.05, .006)])), wood);
  add(J([B(2.3, .035, .06, 0, FL + .52, 2.23), ...[-.9, -.3, .3, .9].map(x => B(.05, .5, .02, x, FL + .26, 2.23, .006))]), web); // arkadaki bağ kayışları
  // sandık, çantalar, telsiz
  add(J([B(1.02, .4, .5, .08, FL + .21, 1.12, .015), B(.6, .3, .42, .92, FL + .62, .75, .015), B(.5, .26, .36, .93, FL + .91, .72, .015)]), grn); add(J([...[-.3, .46].map(x => B(.05, .42, .52, x, FL + .212, 1.12, .008)), B(.12, .05, .02, .08, FL + .26, 1.375, .006), B(.22, .34, .5, .95, FL + .64, 1.55, .07, 0, .12), B(.2, .3, .16, -.98, FL + .62, 1.55, .02), B(.02, .5, .02, -.94, FL + 1, 1.5, .004)]), dark);
  const lampM = new T.MeshBasicMaterial({ color: 0xffffff }); add(B(.09, .035, .26, 0, 2.965, .35), lampM); add(J([B(.13, .03, .3, 0, 2.99, .35)]), dark);
  const swing = new T.Group(); swing.position.set(-.45, 2.86, 1.75); K.add(swing); swing.add(new T.Mesh(J([B(.022, .3, .006, 0, -.15, 0, .002), new T.TorusGeometry(.062, .010, 7, 3).rotateZ(Math.PI / 2).translate(0, -.35, 0)]), web));
  // ---- ışık
  const hemi = new T.HemisphereLight(0xcfd8dc, 0x5a5444, 1.1), back = new T.DirectionalLight(0xf2f1ea, 2.6), pl = new T.PointLight(0xffd9a4, 3, 7, 1.7); back.position.set(.5, 3.4, 8); pl.position.set(0, 2.85, .35); s.add(hemi, back, pl);
  // ---- dışarısı
  const W = new T.Group(); s.add(W); const rm = road(), gd = new T.Mesh(new T.PlaneGeometry(240, 200, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 94), rm); gd.frustumCulled = false; W.add(gd); const sm = sky(), sk = new T.Mesh(new T.SphereGeometry(60, 40, 20), sm); sk.position.y = 1.6; sk.frustumCulled = false; sk.renderOrder = -2; W.add(sk);
  const tint = (g, c) => { g = clean(g); C.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = .75 + .5 * Math.random(); a.set([C.r * k, C.g * k, C.b * k], i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const PK = pineKit(matchMedia('(pointer:coarse)').matches), pine = PK.leaf, trunk = tint(new T.CylinderGeometry(.03, .14, 6.6, 7, 1, true).translate(0, 3.1, 0), 0x43342a), pole = mergeGeometries([tint(new T.CylinderGeometry(.09, .13, 7.4, 7).translate(0, 3.7, 0), 0x4a4036), tint(new T.BoxGeometry(1.7, .1, .1).translate(0, 6.9, 0), 0x4a4036), tint(new T.BoxGeometry(.08, .2, .08).translate(.7, 7.05, 0), 0x777c78), tint(new T.BoxGeometry(.08, .2, .08).translate(-.7, 7.05, 0), 0x777c78)]), post = mergeGeometries([tint(new T.BoxGeometry(.12, .95, .09).translate(0, .47, 0), 0xb9b9b2), tint(new T.BoxGeometry(.125, .16, .095).translate(0, .76, 0), 0x7a1712)]), rock = tint(new T.DodecahedronGeometry(.7, 1), 0x5b584f);
  const lm = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), pm = new T.MeshLambertMaterial({ map: PK.tx, vertexColors: true, alphaTest: .35, side: T.DoubleSide }), sets = [[pine, 110, () => ({ x: (Math.random() < .5 ? -1 : 1) * (9 + Math.random() ** 1.6 * 48), s: rnd(.8, 1.9) })], [pole, 5, () => ({ x: 6.6, s: 1 })], [post, 22, (i) => ({ x: i % 2 ? 4.2 : -4.2, s: 1 })], [rock, 26, () => ({ x: (Math.random() < .5 ? -1 : 1) * rnd(5.4, 20), s: rnd(.25, 1.1) })]].map(([g, n, f]) => { const m = new T.InstancedMesh(g, g === pine ? pm : lm, n); m.frustumCulled = false; W.add(m); let m2 = null; if (g === pine) { m2 = new T.InstancedMesh(trunk, lm, n); m2.frustumCulled = false; W.add(m2); m2.instanceMatrix = m.instanceMatrix; } return { m, L: Array.from({ length: n }, (_, i) => ({ ...f(i), z: (g === pine || g === rock ? Math.random() : (n === 5 ? i : (i / 2 | 0)) / (n === 5 ? n : n / 2)) * 160, r: g === pine || g === rock ? Math.random() * 6.28 : 0 })) }; });
  // ---- arkadaş
  const P = { pos: new V3(.6, FL, -1.2), dead: false, eyeY: 1.2 }, W2 = Object.create(G.W, { gy: { value: () => 0 } }), u = new Usta({ ...G, scene: s, W: W2, P }, Math.PI * .5 + .35);
  const guns = {}; ['smg', 'keles', 'piyade', 'shotgun', 'sniper'].forEach((k, i) => { const g = guns[k] = makeGun(k, true); g.position.set(-.22 - (k === 'sniper' ? .12 : k === 'keles' || k === 'piyade' ? .06 : 0), FL + .435, .93 + i * .094); g.rotation.set(0, Math.PI / 2 + .025 * (i - 2), Math.PI / 2); K.add(g); });
  return { s, K, W, u, guns, hemi, back, pl, lampM, rm, sm, sets, swing, t: 0, off: 0, v: 15, vt: 15, k: null, night: null, by: 0, bv: 0, gv: null };
}
const mt = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(), p0 = new V3(), s0 = new V3();
export function night(v, n) { if (v.night === n) return; v.night = n; v.rm.uniforms.n.value = v.sm.uniforms.n.value = n ? 1 : 0; if (n) v.s.fog.color.setRGB(.035, .045, .06); else v.s.fog.color.setRGB(1.62, 1.64, 1.58); v.s.background.set(n ? 0x020304 : 0x90948f); v.hemi.intensity = n ? .14 : 2.6; v.back.intensity = n ? .05 : 5; v.back.color.set(n ? 0xff5a40 : 0xf2f1ea); v.pl.intensity = n ? 6 : 4.5; v.lampM.color.setRGB(n ? 5 : 2.4, n ? 4.1 : 2.1, n ? 2.9 : 1.7); }
export function arm(v, k) { if (v.k === k) return false; v.k = k; v.u.setKind(k); for (const n in v.guns) v.guns[n].visible = n !== k; return true; }
export function reset(v) { v.vt = v.v = 15; v.u.bos = false; v.u.setKind(v.k || 'smg'); if (v.gv) { v.s.remove(v.gv.m); v.gv = null; } v.lt = 0; }
// kamyon durur, seçilen silah uzatılır
export function hand(v) { v.vt = 0; const m = makeGun(v.k, true), a = v.u.gun.getWorldPosition(new V3()), q = v.u.gun.getWorldQuaternion(new T.Quaternion()); v.u.bos = true; v.u.gun.visible = false; m.position.copy(a); m.quaternion.copy(q); v.s.add(m); v.gv = { m, a, q, t: 0 }; }
export function ride(v, dt, cam, asp) {
  v.t += dt; const t = v.t; v.v += Math.max(-7 * dt, Math.min(3 * dt, v.vt - v.v)); v.off += v.v * dt; v.rm.uniforms.o.value = v.off % 9000; v.sm.uniforms.t.value = t; const g = v.v / 15;
  // çukurlar: yay ve sönüm
  if (g > .2 && Math.random() < dt * .9) v.bv += rnd(.08, .24) * g; v.bv += (-120 * v.by - 9 * v.bv) * dt; v.by += v.bv * dt; const sh = g * (Math.sin(t * 9.3) * .004 + Math.sin(t * 14.1 + 1) * .003 + Math.sin(t * 31) * .0012), sway = g * (Math.sin(t * .8) * .012 + Math.sin(t * 1.9 + 2) * .006);
  v.W.position.set(-1.7, -(v.by + sh) * 1.6, 0); v.W.rotation.set(-v.by * .16, Math.sin(t * .21) * .05 * g, -sway); v.swing.rotation.set(Math.sin(t * 2.7) * .1 * g + v.by * 2, 0, Math.sin(t * 2.1) * .16 * g + sway * 3);
  for (const { m, L } of v.sets) { for (let i = 0; i < L.length; i++) { const o = L[i], z = (o.z + v.off) % 160 - 4; mt.compose(p0.set(o.x, 0, z), q0.setFromEuler(e0.set(0, o.r, 0)), s0.setScalar(o.s)); m.setMatrixAt(i, mt); } m.instanceMatrix.needsUpdate = true; }
  const nar = asp < 1.5 ? .12 : 0; cam.fov = 62; cam.far = 220; cam.updateProjectionMatrix(); cam.position.set(.62, FL + 1.12 + v.by * .35 + sh * .6, -1.42); e0.set(-.115 + v.by * .25 + Math.sin(t * .7) * .004, Math.PI - .02 + nar + Math.sin(t * .43) * .012, sway * .5 + Math.sin(t * 1.3) * .004, 'YXZ'); cam.quaternion.setFromEuler(e0); cam.updateMatrixWorld(true);
  v.u.tick(dt, -.66, .42, .55 * (.5 + .5 * Math.sin(t * .35)) + .25); v.u.o.position.y += v.by * .3;
  const h = v.gv; if (h) { h.t = Math.min(1, h.t + dt / .9); const e = h.t * h.t * (3 - 2 * h.t); p0.set(.1, -.26, -.62).applyQuaternion(cam.quaternion).add(cam.position); h.m.position.lerpVectors(h.a, p0, e); q0.setFromEuler(e0.set(.12, Math.PI / 2 + .25, .1)).premultiply(cam.quaternion); h.m.quaternion.slerpQuaternions(h.q, q0, e); }
}
// ---- görev özeti: amaç, giriş, çıkış
const PL = { fab: ['Yükleme kapısı', 'Yükleme kapısı'], liman: ['Konteyner sahası', 'Rıhtımdaki bot'], gecit: ['Vadinin ağzı', 'Güneydoğudaki toplanma noktası'] };
export function brief(map, m) { if (m === 'talim') return [['Amaç', '60 saniyede 20 hedef']]; const [g, c] = PL[map] || PL.fab; return [['Amaç', 'Beş dalgaya dayan'], ['Giriş', g], ['Çıkış', c]]; }
// giriş noktası: başlangıçtan içeri giden yolun 10. metresi
export function entry(G) { const L = G.map.L, p = G.W.path(new V3(L.start[0], 0, L.start[1]), new V3(L.wave[0], 0, L.wave[1])); let d = 0; for (let i = 1; i < p.length; i++) { const l = p[i].distanceTo(p[i - 1]); if (d + l >= 10) { const q = p[i - 1].clone().lerp(p[i], (10 - d) / l); q.y = G.W.gy(q.x, q.z) + 1.2; return q; } d += l; } return null; }
