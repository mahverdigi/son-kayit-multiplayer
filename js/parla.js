// Alınabilen eşyanın kendisi parlar: üstüne ince bir ışık katmanı ve çevresine yumuşak hale eklenir. Yazı ya da düğme yoktur.
import * as T from 'three';
const M = new Map(); let mat = null, kM = null, halo = null, kap = null;
const doku = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(255,255,255,.42)'); g.addColorStop(.6, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
const kat = (kenar) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: kenar ? 2 : 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { c: { value: new T.Color(1, .86, .5) }, k: { value: 1 } },
  vertexShader: 'varying vec3 n,e;varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader: kenar ? 'varying vec2 u;uniform vec3 c;uniform float k;void main(){vec2 d=min(u,1.-u)*vec2(1.,2.1);float a=1.-smoothstep(.0,.13,min(d.x,d.y));gl_FragColor=vec4(c*k*(.07+a*.75),1.);}' : 'varying vec3 n,e;uniform vec3 c;uniform float k;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c*k*(.16+1.15*f*f),1.);}' });
function kur(s) { if (!mat) { mat = [kat(0), kat(0)]; kM = [kat(1), kat(1)]; const t = doku(); halo = [0, 1].map(() => new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: 0xffffff })); kap = new T.PlaneGeometry(1, 1); } }
function sil(e) { for (const o of e.ov) o.parent?.remove(o); e.sp.parent?.remove(e.sp); }
export function temizle() { for (const e of M.values()) sil(e); M.clear(); }
// L: [{ k: anahtar, m: ağ ya da grup, p: yeri, r: yarıçapı, kapak: [en, boy, açı] }]; h: seçili anahtar
export function adim(s, L, h, t, gece) {
  if (!L.length && !M.size) return; kur(); const g = new Set(), nb = .72 + .28 * Math.sin(t * 4.2), K = gece ? .12 : 3.1; for (const i of [0, 1]) { const k = K * nb * (i ? 2.1 : 1); mat[i].uniforms.k.value = kM[i].uniforms.k.value = k; halo[i].color.setRGB(1 * k * .8, .84 * k * .8, .48 * k * .8); }
  for (const q of L) { g.add(q.k); let e = M.get(q.k); const b = q.k === h ? 1 : 0; if (!e) { e = { ov: [], sp: new T.Sprite(halo[0]) }; if (q.kapak) { const o = new T.Mesh(kap, kM[0]); o.position.copy(q.p); o.rotation.y = q.kapak[2]; o.scale.set(q.kapak[0], q.kapak[1], 1); s.add(o); e.ov.push(o); } else if (q.m) { const l = []; q.m.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.parla && o.visible) l.push(o); }); for (const o of l.slice(0, 14)) { const y = new T.Mesh(o.geometry, mat[0]); y.userData.parla = 1; y.frustumCulled = o.frustumCulled; o.add(y); e.ov.push(y); } } e.sp.userData.parla = 1; s.add(e.sp); M.set(q.k, e); }
    for (const o of e.ov) o.material = (q.kapak ? kM : mat)[b]; e.sp.material = halo[b]; e.sp.position.copy(q.p); e.sp.scale.setScalar(q.r * (b ? 3.1 : 2.6)); e.sp.visible = !q.kapak; }
  for (const [k, e] of M) if (!g.has(k)) { sil(e); M.delete(k); }
}
