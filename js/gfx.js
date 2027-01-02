// Görüntü katmanı: harita ağları, malzemeler, ışık sondaları ve yaka kamerası merceği.
import * as T from 'three';
import { within, again } from './load.js';
import { level, proxies, faces, faceCorner, ATLAS, MATS, PG } from './level.js';
// Gölge geçişi: kütüphane bütün nesnelere tek gölge malzemesi verip üstündeki dokuyu ve yüzü değiştirir; çizim sırası değişince yeni gölgelendirici derlenir (takılma).
// Türüne göre ayrı malzeme verilince hepsi yüklemede hazırlanır.
const dMat = {}; if (!('customDepthMaterial' in new T.Mesh())) Object.defineProperty(T.Mesh.prototype, 'customDepthMaterial', { configurable: true, get() { const m = this.material; if (!m || Array.isArray(m) || m.alphaTest > 0 || m.alphaMap || m.displacementMap) return undefined; const k = (m.map ? 4 : 0) + (m.shadowSide ?? m.side); return dMat[k] ??= new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); } });

const HT0 = new T.DataTexture(new Uint16Array(1), 1, 1, T.RedFormat, T.HalfFloatType); HT0.needsUpdate = true;
export const U = { ht: { value: HT0 }, hb: { value: new T.Vector4(0, 0, 1, 1) }, pg: { value: new T.Vector3(-24, -18, 1) }, pn: { value: new T.Vector2(49, 47) }, pr: { value: null }, pd: { value: null }, prM: { value: 1 }, wet: { value: 1 }, time: { value: 0 }, gs: { value: null }, gm: { value: new T.Matrix4() }, gc: { value: new T.Vector3() }, gd: { value: new T.Vector3(0, 1, 0) }, gt: { value: 1 / 4096 }, gm2: { value: new T.Matrix4() }, gk: { value: 0 }, ds: { value: null }, dm: { value: new T.Matrix4() }, dk: { value: new T.Vector4() }, dt: { value: 1 } }; // dt: ince zemin ayrıntısının uzaklık katsayısı, görüntü ayarından gelir
// güneşsiz haritada da gölge okuyucusu boş kalmamalı: boşsa ekran kartı duvarları hiç çizmez
for (const k of ['gs', 'ds']) { const t = new T.DepthTexture(1, 1, T.UnsignedShortType); t.format = T.DepthFormat; t.compareFunction = T.LessEqualCompare; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U[k].value = t; }
// doğrudan güneş: gölgesi gunes.js'in haritasından okunur, parlaması gerçek yüzey hesabından gelir
export const GUNP = `uniform highp sampler2DShadow uGs,uDs;uniform highp mat4 uGm,uDm;uniform vec4 uDk;uniform vec3 uGc,uGd;uniform float uGt,uGk,uQd;uniform highp mat4 uGm2;
/* çok geniş haritada iki gölge aynı dokuda: altta yakın ve keskin, üstte uzak ve kaba */
float gunU2(vec3 p,vec3 n){vec3 q=(uGm2*vec4(p+n*.7,1.)).xyz;vec2 m=abs(q.xy-.5);float k=max(m.x,m.y);q.xy=clamp(q.xy,vec2(.003),vec2(.997));q.z-=.0009;q.y=q.y*.5+.5;vec2 e=vec2(.9,.4)*uGt,f=vec2(1.,.5);float s=(textureLod(uGs,vec3(q.xy+e*f,q.z),0.)+textureLod(uGs,vec3(q.xy+vec2(-e.y,e.x)*f,q.z),0.)+textureLod(uGs,vec3(q.xy-e*f,q.z),0.)+textureLod(uGs,vec3(q.xy+vec2(e.y,-e.x)*f,q.z),0.))*.25;return mix(s,1.,smoothstep(.42,.495,k));}
float gunS0(vec3 p,vec3 n){float dz=smoothstep(.93,.992,n.y);/* düz zeminde pay küçük: duvar dibinden ışık sızmaz */vec3 q=(uGm*vec4(p+n*mix(.06,.015,dz),1.)).xyz;q.z-=mix(.0006,.00025,dz);if(q.x<.002||q.y<.002||q.x>.998||q.y>.998)return 1.;vec2 e=vec2(.85,.35)*uGt;if(uGk>0.){q.y*=.5;e.y*=.75;}float s=(textureLod(uGs,vec3(q.xy+e,q.z),0.)+textureLod(uGs,vec3(q.xy+vec2(-e.y,e.x),q.z),0.)+textureLod(uGs,vec3(q.xy-e,q.z),0.)+textureLod(uGs,vec3(q.xy+vec2(e.y,-e.x),q.z),0.))*.25;if(uQd>1.2){vec2 g=vec2(e.x-e.y,e.x+e.y)*1.25;s=s*.5+(textureLod(uGs,vec3(q.xy+g,q.z),0.)+textureLod(uGs,vec3(q.xy-g,q.z),0.)+textureLod(uGs,vec3(q.xy+vec2(-g.y,g.x),q.z),0.)+textureLod(uGs,vec3(q.xy+vec2(g.y,-g.x),q.z),0.))*.125;}/* 1 Oca: en yüksek ayarda gölge kenarı sekiz örnekle daha yumuşak */
if(s>0.&&uDk.y>0.&&distance(p,cameraPosition)>uDk.x){q=(uDm*vec4(p+n*.03,1.)).xyz;if(q.x>.003&&q.y>.003&&q.x<.997&&q.y<.997&&q.z>0.){q.z=min(q.z-.0012,.9995);s*=(textureLod(uDs,vec3(q.xy+vec2(.0007,.0004),q.z),0.)+textureLod(uDs,vec3(q.xy-vec2(.0007,.0004),q.z),0.))*.5;}}return s;}
float gunS(vec3 p,vec3 n){float s=1.,u=0.;if(uGk>0.){vec3 r=(uGm*vec4(p,1.)).xyz;vec2 m=abs(r.xy-.5);u=step(.49,max(m.x,m.y));}if(u>.5)s=gunU2(p,n);else s=gunS0(p,n);return s;}
`;
export const GUNL = p => `
if(uGc.y>0.){vec3 gv=(viewMatrix*vec4(uGd,0.)).xyz;if(dot(geometryNormal,gv)>0.){float gk=gunS(${p},inverseTransformDirection(geometryNormal,viewMatrix));if(gk>0.){IncidentLight gI;gI.color=uGc*gk;gI.direction=gv;gI.visible=true;RE_Direct(gI,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}}
`;
export const gunU = sh => Object.assign(sh.uniforms, { uQd: U.dt, uGs: U.gs, uGm: U.gm, uGc: U.gc, uGd: U.gd, uGt: U.gt, uGk: U.gk, uGm2: U.gm2, uDs: U.ds, uDm: U.dm, uDk: U.dk });
// hazır gürültü dokusu: gölgelendiricide hesap yerine tek okuma
export const NZ = (() => { const n = 256, r = new Float32Array(n * n), d = new Uint16Array(n * n * 4), H = T.DataUtils.toHalfFloat; let s = 7; for (let i = 0; i < r.length; i++) { s = (s * 1103515245 + 12345) % 2147483648; r[i] = (s >> 8) % 65536 / 65536; } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; d.set([H(r[i]), H(r[((y + 17) & 255) * n + ((x + 37) & 255)]), 0, H(1)], i * 4); } const t = new T.DataTexture(d, n, n, T.RGBAFormat, T.HalfFloatType); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return { value: t }; })();
// üç katlı gürültünün hazır toplamı: dokuz okuma yerine üç
const FBT = (() => { const n = 512, u = 64, d = new Uint8Array(n * n), r = k => { const m = u * k, a = new Float32Array(m * m); let s = 11 + k * 97; for (let i = 0; i < a.length; i++) { s = (s * 1103515245 + 12345) % 2147483648; a[i] = (s >> 8) % 65536 / 65536; } return (x, y) => { x *= k; y *= k; let i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); i %= m; j %= m; const i1 = (i + 1) % m, j1 = (j + 1) % m; return (a[j * m + i] * (1 - f) + a[j * m + i1] * f) * (1 - g) + (a[j1 * m + i] * (1 - f) + a[j1 * m + i1] * f) * g; }; }, A = r(1), B = r(2), C = r(4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = x / n * u, q = y / n * u; d[y * n + x] = 255 * (A(p, q) * .55 + B(p, q) * .3 + C(p, q) * .15); } const t = new T.DataTexture(d, n, n, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return { value: t }; })();
// o noktaya ulaşmayan ışığın hesabı atlanır
if (!/visible \) RE_Direct/.test(T.ShaderChunk.lights_fragment_begin)) T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replaceAll('RE_Direct( directLight', 'if ( directLight.visible ) RE_Direct( directLight');
// gölge okumaları: türevsiz okuma sayesinde ışığın dışındaki pikseller gerçekten atlanır (aksi halde D3D dalı düzleştirir)
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace('texture2D( depths, uv )', 'textureLod( depths, uv, 0. )');
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (get\w*Shadow\([\s\S]*?\)) : 1\.0;/g, 'if ( directLight.visible && receiveShadow ) directLight.color *= $1;');
const TL = new T.TextureLoader();
const loadTex = (u, srgb, rep = true, an = matchMedia('(pointer:coarse)').matches ? 4 : 8) => again(() => within(TL.loadAsync(u), 25000)).catch(() => {
  console.warn('Eksik doku, yedek kullanılıyor:', u);
  const normal = /(?:_n|nor_gl)\.(?:jpg|jpeg|png|webp)$/.test(u);
  const arm = /_arm\.(?:jpg|jpeg|png|webp)$/.test(u);
  const p = normal ? new Uint8Array([128, 128, 255, 255]) : arm ? new Uint8Array([255, 255, 0, 255]) : new Uint8Array([255, 255, 255, 255]);
  const t = new T.DataTexture(p, 1, 1, T.RGBAFormat, T.UnsignedByteType);
  t.needsUpdate = true;
  if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = an;
  return t;
}).then(t => { if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = an; return t; });

// hazır ışığın yönü sondadan okunur: tuğla derzi, sıva çatlağı ve sac oluğu ışığa göre gölgelenir; dokudaki oyuk gölgesi de eklenir
const REL = `float rel=1.;{vec3 pq=vW+inverseTransformDirection(normalize(vNormal),viewMatrix)*.35;pq.y-=textureLod(uHt,(pq.xz-uHb.xy)/uHb.zw,0.).r;float py=pq.y<1.4?(pq.y-.4):pq.y<2.6?1.+(pq.y-1.4)/1.2:2.+(pq.y-2.6)/2.;vec3 pc=vec3(((pq.x-uPg.x)/uPg.z+.5)/uPn.x,(clamp(py,0.,3.)+.5)/${PG.ys.length}.,((pq.z-uPg.y)/uPg.z+.5)/uPn.y);vec3 ld=(viewMatrix*vec4(texture(uPd,pc).rgb*2.-1.,0.)).xyz;rel=clamp((1.+2.2*dot(ld,normal))/max(.45,1.+2.2*dot(ld,normalize(vNormal))),.38,1.75)*mix(1.,texelRoughness.r,.6);}`;
export const ici = (L, x, z) => L.oda ? !!L.oda(x, z) : L.zone(x, z) === 'room';
// ---- harita
export async function buildMap(scene, night, onStep, id = 'fab') {
  const L = level(id), sfx = id === 'fab' ? '' : '_' + id, rn = L.rain && night, tc = {}, once = (u, s) => tc[u] ??= loadTex(u, s), { F } = faces(L), by = {}, maps = {};
  // zemin kat merdiveni: faces() uzun basamağın yalnız üstte kalan dar ön yüzünü kaçırıyor. Işık haritası yerleşimi değişmesin diye eksik ön yüz burada eklenir, ışığını aynı basamağın üst yüzünden alır
  if (L.kt) { const var1 = new Set(F.map(f => f.bi * 6 + f.ax * 2 + (f.s > 0))), ek = []; for (const f of F) { const b = f.b; if (!b.mer || f.ax !== 1 || f.s < 0) continue; const K = L.kt.find(k => b.a[0] > k.x0 && b.b[0] < k.x1 && b.a[2] > k.z0 && b.b[2] < k.z1); if (!K) continue; const M = K.mer, ax = M.ax === 'x' ? 0 : 2, s = M.s1 > M.s0 ? -1 : 1; if (var1.has(f.bi * 6 + ax * 2 + (s > 0))) continue; const u = ax === 0 ? 2 : 0, h = b.b[1] - b.a[1], bs = (K.lev[1] - K.lev[0]) / M.n; ek.push({ ...f, ax, s, u, v: 1, c: s > 0 ? b.b[ax] : b.a[ax], w: b.b[u] - b.a[u], h, sub: [[0, Math.max(0, 1 - (bs + .02) / h), 1, 1]] }); } F.push(...ek); }
  // aynı düzlemde üst üste binen iki yüz titrer: büyük olandan küçüğün yeri kesilir (ışık haritası yerleşimi değişmez)
  { const g = new Map(); for (const f of F) if (!f.b.noc && f.w * f.h > .3) { const k = f.ax * 2 + (f.s > 0); g.has(k) ? g.get(k).push(f) : g.set(k, [f]); }
    for (const l of g.values()) { l.sort((a, b) => a.c - b.c); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length && l[j].c - l[i].c < .014; j++) { let a = l[i], b = l[j]; if (a.w * a.h < b.w * b.h) [a, b] = [b, a]; const U = f => [f.b.a[f.u], f.b.a[f.v], f.b.a[f.u] + f.w, f.b.a[f.v] + f.h], p = U(a), q = U(b), r = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])]; if (r[2] - r[0] < .02 || r[3] - r[1] < .02) continue; const h = [(r[0] - p[0]) / a.w, (r[1] - p[1]) / a.h, (r[2] - p[0]) / a.w, (r[3] - p[1]) / a.h], out = [];
      for (const [x0, y0, x1, y1] of a.sub || [[0, 0, 1, 1]]) { if (h[0] >= x1 || h[2] <= x0 || h[1] >= y1 || h[3] <= y0) { out.push([x0, y0, x1, y1]); continue; } const u0 = Math.max(x0, h[0]), u1 = Math.min(x1, h[2]), v0 = Math.max(y0, h[1]), v1 = Math.min(y1, h[3]); if (v0 > y0) out.push([x0, y0, x1, v0]); if (v1 < y1) out.push([x0, v1, x1, y1]); if (u0 > x0) out.push([x0, v0, u0, v1]); if (u1 < x1) out.push([u1, v0, x1, v1]); } a.sub = out; } } }
  for (const f of F) (by[f.m] ??= []).push(...(f.sub ? f.sub.map(s => ({ ...f, r: s })) : [f]));
  const lm = await loadTex(`tex/lm_${night ? 'night' : 'day'}${sfx}.webp`, false, false); lm.flipY = false; lm.channel = 1; lm.generateMipmaps = false; lm.minFilter = T.LinearFilter; onStep?.();
  const lamps = [];
  // yüzler ~12 m'lik bölgelere ayrılır: görünmeyen bölge çizilmez, yakındaki önce çizilir
  const zones = fs => { const n = fs.length; if (n <= 20) return [fs]; const by = new Map(), big = [], lim = Math.max(12, Math.ceil(n / 8));
    for (const f of fs) { if (Math.max(f.w, f.h) > 16) { big.push(f); continue; } const c = faceCorner(f, .5, .5), i = Math.floor(c[0] / 12), k = Math.floor(c[2] / 12), key = i + ',' + k; let o = by.get(key); if (!o) by.set(key, o = { x: i, z: k, l: [] }); o.l.push(f); }
    const g = [...by.values()]; while (g.length > 1) { g.sort((a, b) => a.l.length - b.l.length); const a = g[0]; if (a.l.length >= lim) break; let w = g[1], bd = 1e9; for (let i = 1; i < g.length; i++) { const d = Math.hypot(g[i].x - a.x, g[i].z - a.z); if (d < bd) { bd = d; w = g[i]; } } const s = a.l.length + w.l.length; w.x = (w.x * w.l.length + a.x * a.l.length) / s; w.z = (w.z * w.l.length + a.z * a.l.length) / s; w.l.push(...a.l); g.shift(); }
    const r = g.map(o => o.l); if (big.length) r.push(big); return r; };
  const geo = (fs, s, yuz) => { const aF = yuz && new Float32Array(fs.length * 16), n = fs.length, pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), uv = new Float32Array(n * 8), uv1 = new Float32Array(n * 8), idx = [];
    fs.forEach((f, k) => { const z = f.r || [0, 0, 1, 1]; [[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]].forEach(([i, j], q) => { const p = faceCorner(f, i, j), o = k * 4 + q; pos.set(p, o * 3); nor[o * 3 + f.ax] = f.s; if (yuz) aF.set([f.w * i, f.h * j, f.w, f.h], o * 4); const seed = (f.b.b[0] - f.b.a[0] < 3 && f.b.b[2] - f.b.a[2] < 3 && f.b.b[1] - f.b.a[1] < 2.4) ? f.bi * .37 : 0; uv.set([p[f.u] / s + seed, p[f.v] / s + seed], o * 2); uv1.set([(f.px + f.pw * i) / ATLAS, (f.py + f.ph * j) / ATLAS], o * 2); });
      const flip = (f.ax === 2 ? 1 : -1) * f.s > 0; const b = k * 4; idx.push(...(flip ? [b, b + 1, b + 2, b, b + 2, b + 3] : [b, b + 2, b + 1, b, b + 3, b + 2])); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('uv1', new T.BufferAttribute(uv1, 2)); if (yuz) g.setAttribute('aF', new T.BufferAttribute(aF, 4)); g.setIndex(idx); g.computeBoundingSphere(); return g; };
  await Promise.all(Object.keys(by).map(async m => {
    if (m === 'lamp') { // her lamba ayrı malzeme: titreyebilsin
      L.lamps.forEach((l, i) => { const lg = new T.BoxGeometry(l.b[0] - l.a[0], l.b[1] - l.a[1], l.b[2] - l.a[2]); const p = night ? l.n : l.d; const mt = new T.MeshBasicMaterial({ color: new T.Color(...l.col).multiplyScalar(p ? Math.min(14, p * (night ? 1.2 : 1.4)) : .06) }); const me = new T.Mesh(lg, mt); me.position.set(l.x, l.y, l.z); scene.add(me); lamps.push({ ...l, me, base: mt.color.clone(), on: p > 0 }); }); return; }
    const t = MATS[m].tex, [d, nm, arm] = await Promise.all(['diff', 'nor_gl', 'arm'].map((k, i) => once(`tex/${t}_${k}.jpg`, i === 0))); onStep?.();
    const mat = new T.MeshStandardMaterial({ map: d, normalMap: nm, roughnessMap: arm, metalnessMap: arm, metalness: MATS[m].metal ? .55 : 0, roughness: 1, lightMap: lm, lightMapIntensity: Math.PI, envMapIntensity: night ? .5 : .55 });
    if (MATS[m].col) mat.color.setRGB(...MATS[m].col); mat.normalScale.set(1.5, 1.5); const wet = L.ter ? 0 : MATS[m].wet || 0, tint = !!MATS[m].tint;
    // malzemeye göre sabit olan dallar derlemeden önce ayıklanır (hepsi customProgramCacheKey içinde)
    const isW = wet > 0, isR = !!(rn && m === 'asphalt'), isT = !!L.ter, kind = m === 'paint' ? 1 : m === 'asphalt' ? 2 : m === 'conc' ? 3 : m === 'brick' ? 4 : m === 'avlu' ? 5 : m === 'cam' ? 6 : m === 'panjur' ? 7 : m === 'siva2' ? 8 : 0, yuz = !!MATS[m].yuz, doku = kind === 6 || kind === 7;
    mat.onBeforeCompile = sh => { gunU(sh); sh.uniforms.uWet = { value: wet }; sh.uniforms.uTime = U.time; sh.uniforms.uTint = { value: new T.Color(...(MATS[m].tint || [1, 1, 1])) }; sh.uniforms.uNz = NZ; sh.uniforms.uFb = FBT; sh.uniforms.lmM = { value: night ? 2.2 : L.lmM || 6 }; sh.uniforms.uHt = U.ht; sh.uniforms.uHb = U.hb; sh.uniforms.uPd = U.pd; sh.uniforms.uPg = U.pg; sh.uniforms.uPn = U.pn;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${yuz ? 'attribute vec4 aF;varying vec4 vF;' : ''}varying vec3 vW;varying float vMn;uniform sampler2D map;`).replace('#include <uv_vertex>', '#include <uv_vertex>' + (yuz ? '\nvF=aF;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vMn=dot(textureLod(map,vec2(.5),16.).rgb,vec3(.33));');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying float vMn;uniform float uWet,lmM,uTime,uSpecK;uniform vec3 uTint,uPg;uniform vec2 uPn;uniform highp sampler3D uPd;uniform highp sampler2D uHt;uniform vec4 uHb;
${yuz ? 'varying vec4 vF;float gC=0.,gP=0.;' : ''}${GUNP}uniform highp sampler2D uNz;${tint ? `vec3 gN;float gFd;float cor(float x){float f=abs(fract(x/.29)*2.-1.);return smoothstep(.28,.5,f)-.5;}` : ''}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}uniform sampler2D uFb;float fb(vec2 p){return texture2D(uFb,p/64.).r;}float gW=0.;vec3 gLm=vec3(0.);`)
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=1.-gW*.9;')
        // ince ayrıntı okumaları uzakta atlanır; türevler dalın dışında alınır
        .replace('#include <map_fragment>', `#include <map_fragment>
 float sVd=length(vViewPosition);vec2 sUx=dFdx(vMapUv),sUy=dFdy(vMapUv);
 {float dg=dot(textureLod(map,vMapUv,7.).rgb,vec3(.33)),dn=vMn,fk=1.-smoothstep(13.,20.,sVd);if(fk>0.)dn=mix(vMn,dot(textureGrad(map,vMapUv*5.3+.37,sUx*5.3,sUy*5.3).rgb,vec3(.33)),fk);diffuseColor.rgb*=mix(1.,clamp(dn/max(dg,.02),.45,1.7),.42);}
`+(m==='asphalt'?`{float g=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,g*vec3(.97,1.,1.04),.88)*.86;}`:m==='conc'?`{float g=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,g*vec3(1.,1.,.985),.9)*.74;}`:'')+`
 ${isW ? '' : 'bool dik=abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y)<.5;'}vec2 q=${isW ? 'vW.xz' : 'dik?vec2(vW.x+vW.z,vW.y):vW.xz'};float big=fb(q*.35),mid=fb(q*1.7+4.);diffuseColor.rgb*=mix(.62,1.18,big)*mix(.82,1.1,mid);
`+(isW?'':` {float low=smoothstep(.9,.0,vW.y${isT ? '-textureLod(uHt,(vW.xz-uHb.xy)/uHb.zw,0.).r' : ''}+mid*.5-.1);diffuseColor.rgb*=mix(vec3(1),vec3(.42,.38,.33),low*${m === 'wood' && (isT || L.gun) ? '.25' : '.75'});float dr=smoothstep(.62,.8,ns(vec2(q.x*5.,q.y*.35)));if(dik)diffuseColor.rgb*=1.-dr*.20*smoothstep(.35,.62,big+mid*.25);}`)+(m==='paint'?`{float pg=dot(diffuseColor.rgb,vec3(.4,.45,.15));float rd=smoothstep(.0,.12,diffuseColor.r-diffuseColor.b);diffuseColor.rgb=mix(diffuseColor.rgb,pg*vec3(.93,1.04,.92)*1.02,.9*rd);/* dökülen boya: altından gri sıva çıkar, kenarı koyu */float ch=fb(q*3.1+9.)*.62+fb(q*11.+3.)*.38,cm=smoothstep(.575,.59,ch+(big-.5)*.22),ce=smoothstep(.55,.575,ch+(big-.5)*.22)-cm;diffuseColor.rgb=mix(diffuseColor.rgb*(1.-ce*.45),vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.05,1.,.93)*.80,cm*.9);}`:m==='brick'?`{/* badanası aşınmış tuğla */float t=dot(diffuseColor.rgb,vec3(.33)),wn=smoothstep(.50,.62,fb(q*1.3+20.)*.55+fb(q*7.+2.)*.3+(1.-t)*.22);diffuseColor.rgb=mix(vec3(t)*vec3(.74,.73,.705),mix(vec3(.30,.190,.145),vec3(.36,.215,.155),mid)*(t*1.45+.05),wn*.9);}`:``)+`
`+(tint?`{vec3 mc=diffuseColor.rgb;float ru=smoothstep(-.01,.05,mc.r-mc.g)*smoothstep(.3,.62,mid+big*.35);diffuseColor.rgb=mix(uTint*clamp(dot(mc,vec3(.33))*9.,.45,1.5),mc*1.1,ru);/* boya solmuş, çamur ve pas akmış */{float tg=dot(diffuseColor.rgb,vec3(.33)),ks=smoothstep(.42,.75,ns(vec2(q.x*9.,q.y*.6))*.6+mid*.5);diffuseColor.rgb=mix(vec3(tg),diffuseColor.rgb,.74);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.072,.045)*(.6+mid),ks*.34*smoothstep(.35,.6,big));diffuseColor.rgb*=mix(.80,1.06,smoothstep(.3,.62,fb(vec2(q.x*9.,q.y*2.)+3.)));}if(abs(gN.y)<.5){float cx=abs(gN.x)>.5?vW.z:vW.x;diffuseColor.rgb*=mix(1.,.72+.28*smoothstep(-.5,.1,cor(cx)),gFd);}}`:'')+(isW?`
 gW=uWet*smoothstep(${isR ? '.44' : '.56'},${isR ? '.60' : '.66'},fb(vW.xz*.42+11.));diffuseColor.rgb*=1.-gW*.45;`:'')+(isR?'diffuseColor.rgb*=.65;':'')+(kind===5?`{/* gri beton taş; kenarda ve yer yer toprak altında kalır */float g=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,g*vec3(1.02,1.,.95),.72)*1.18;float ed=min(min(vF.x,vF.z-vF.x),min(vF.y,vF.w-vF.y)),n1=fb(q*9.),tz=max(smoothstep(1.5,.1,ed+(mid-.5)*2.4+(n1-.5)*.8),smoothstep(.56,.70,big*.75+mid*.25+(n1-.5)*.16)*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.222,.166,.112)*(.62+.75*n1)*(.80+.4*mid),tz);gP=tz;gW*=1.-tz;}`
	 :kind===6?`if(vF.z>.5&&vF.w>.5){/* doğrama, tül, tozlu ve yer yer kırık cam */vec2 o=vF.xy,w=vF.zw;float u0=floor((vW.x+vW.z-o.x)*3.7+.5),v0=floor((vW.y-o.y)*5.1+.5),h0=textureLod(uNz,(vec2(u0,v0)+.5)/256.,0.).r,h1=textureLod(uNz,(vec2(u0+31.,v0+7.)+.5)/256.,0.).r;
	  float fx=fwidth(o.x)+fwidth(o.y),fr=min(min(o.x,w.x-o.x),min(o.y,w.y-o.y)),mu=min(abs(o.x-w.x*.5)-.012,h1>.5?abs(o.y-w.y*.72):9.),is=1.-smoothstep(.045-fx*.5,.045+fx*.5,min(fr-.022,mu)),gl=1.-smoothstep(.0,.05,min(fr-.067,mu-.045));
	  vec3 cer=mix(vec3(.50,.49,.45),h1<.55?vec3(.50,.49,.45):vec3(.15,.095,.055),1.)*(.62+.55*fb(q*21.))*(1.-.35*smoothstep(.5,.75,mid));
	  float ks=step(.42,h0),dr=.22+.5*h1,tu=ks*(1.-smoothstep(dr-.02,dr+.02,abs(o.x-w.x*(h1>.75?0.:h1<.3?1.:.5))/w.x*1.5)),kv=.62+.38*sin(o.x*61.+sin(o.y*3.+h0*9.)*1.6+h0*40.);
	  vec3 ic=vec3(.012,.013,.014)+vec3(.012)*smoothstep(.9,.0,o.y/w.y);ic=mix(ic,mix(vec3(.30,.28,.24),vec3(.20,.12,.09),step(.8,h0))*kv*.55,tu);
	  float krk=step(.80,h1)*step(length((o-w*vec2(.28+.4*h0,.6))*vec2(1.,.8))+.16*fb(o*31.+h0*50.),.42),toz=smoothstep(.35,.8,fb(q*2.3)*.5+fb(q*vec2(17.,3.))*.3+smoothstep(.28,.0,o.y)*.4)*.07;ic=mix(ic+toz,vec3(.006),krk);
	  diffuseColor.rgb=mix(ic*(1.-.6*gl),cer,is);gC=(1.-is)*(1.-krk);gP=toz*9.;}else diffuseColor.rgb=vec3(.30,.29,.26)*(.6+.5*mid);`
	 :kind===8?`{/* sıva çoğu yerde sağlam; tuğla yalnız öbek öbek açılır */float g=dot(diffuseColor.rgb,vec3(.33)),kz=smoothstep(.03,.13,diffuseColor.r-diffuseColor.b),ac=smoothstep(.50,.60,fb(q*.55+31.)*.7+mid*.3);vec3 sv=mix(vec3(1.06,1.,.90),vec3(.98,1.,.99),smoothstep(.35,.65,big))*(g*.55+.17)*mix(.85,1.08,fb(q*5.));diffuseColor.rgb=mix(sv,diffuseColor.rgb*vec3(.92,.95,1.),kz*ac);diffuseColor.rgb=mix(diffuseColor.rgb,sv,(1.-kz)*.55);}`
	 :m==='wood'&&(isT||L.gun)?`diffuseColor.rgb*=vec3(1.75,1.42,1.08)${isT ? '' : '*1.5'};`
	 :kind===7?`{/* inik panjur: her pencerenin rengi başka */vec2 o=vF.xy,w=vF.zw;bool on=w.x>.5&&w.y>.5;float h0=textureLod(uNz,(vec2(floor((vW.x+vW.z-o.x)*3.7+.5),floor((vW.y-o.y)*5.1+.5))+.5)/256.,0.).r,fr=min(min(o.x,w.x-o.x),w.y-o.y),fd=clamp(1.-fwidth(o.y)/.055*1.3,0.,1.),f=fract(o.y/.055);vec3 c=h0<.45?vec3(.43,.41,.36):h0<.62?vec3(.10,.15,.105):h0<.82?vec3(.20,.125,.075):vec3(.16,.20,.225);
	  c*=(.70+.42*fb(q*13.))*mix(1.,.72,smoothstep(.45,.8,fb(q*vec2(9.,1.3)+5.)));if(on&&fr>.05)c*=mix(.80,.42+.62*smoothstep(.0,.30,f)*(1.-.35*smoothstep(.7,1.,f)),fd);diffuseColor.rgb=c;gP=on&&fr>.05?fd*(smoothstep(.0,.3,f)-smoothstep(.62,1.,f)):0.;}`:''))
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>' + (kind === 6 ? '\nmaterial.specularColor=mix(material.specularColor,vec3(.13),gC);' : ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (kind === 5 ? 'roughnessFactor=mix(roughnessFactor,.97,gP);' : kind === 6 ? 'roughnessFactor=mix(.62,.05+.25*gP,gC);' : kind === 7 ? 'roughnessFactor=.62;' : '') + (isR ? 'roughnessFactor*=.6;' : '') + (isW ? 'roughnessFactor=mix(roughnessFactor,.09,gW);' : ''))
        // pürüz ve metal aynı dokuda: ikinci kez okunmaz
        .replace('#include <metalnessmap_fragment>', doku ? 'float metalnessFactor=0.;' : 'float metalnessFactor=metalness*texelRoughness.b;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float dk=1.-smoothstep(1.5,7.,sVd);if(dk>0.){vec3 nd=textureGrad(normalMap,vNormalMapUv*4.7+.13,sUx*4.7,sUy*4.7).xyz*2.-1.;normal=normalize(normal+(tbn[0]*nd.x+tbn[1]*nd.y)*.42*dk);}}' + (kind === 5 ? 'normal=normalize(mix(normal,normalize(vNormal),gP*.75));' : kind === 6 ? 'normal=normalize(vNormal+(viewMatrix*vec4(sin(vW.y*2.3+vW.x*1.7),sin(vW.x*1.9+vW.z*2.1),sin(vW.y*2.9+vW.z*1.3),0.)).xyz*.014);' : kind === 7 ? 'normal=normalize(vNormal+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*(gP-.5)*.7*step(.01,gP));' : '') + (isW ? 'normal=normalize(mix(normal,normalize(vNormal),gW*.93));' : '') + (isR ? 'if(gW>.05){vec2 rp=vec2(0.);for(int k=0;k<2;k++){vec2 g=vW.xz*(k==0?3.1:4.3)+float(k)*7.7,id=floor(g),f=fract(g)-.5;float r0=textureLod(uNz,(id+.5)/256.,0.).r,t=fract(uTime*(.9+r0*.5)+r0*17.);vec2 o=f-(vec2(r0,textureLod(uNz,(id+9.5)/256.,0.).r)-.5)*.5;float l=length(o),w=smoothstep(.07,.0,abs(l-t*.42))*(1.-t);rp+=o/max(l,.01)*w;}normal=normalize(normal+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.28*gW);}' : '') + (tint ? '\nif(abs(gN.y)<.5){bool sx=abs(gN.x)>.5;float cx=sx?vW.z:vW.x,dh=(cor(cx+.012)-cor(cx-.012))/.024*.034;normal=normalize(normal-(viewMatrix*vec4(sx?0.:1.,0.,sx?1.:0.,0.)).xyz*dh*gFd);}' : ''))
        // ışığa sırtı dönük yüzde gölge okunmaz
        .replace('#include <lights_fragment_begin>', () => T.ShaderChunk.lights_fragment_begin.replaceAll('if ( directLight.visible && receiveShadow )', 'if ( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0. )') + GUNL('vW'))
        .replace('#include <lights_fragment_maps>', () => T.ShaderChunk.lights_fragment_maps.replace('vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;', `gLm = pow(lightMapTexel.rgb,vec3(2.4))*lmM; ${REL} vec3 lightMapIrradiance = gLm*lightMapIntensity*rel;`))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat li=dot(gLm,vec3(.33));reflectedLight.indirectSpecular*=clamp(li*uSpecK,0.02,1.4);');
      if (tint) sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'void main() {\ngN=inverseTransformDirection(normalize(vNormal),viewMatrix);gFd=1.-smoothstep(.05,.14,fwidth(vW.x+vW.z)+fwidth(vW.x-vW.z));');
      sh.uniforms.uSpecK = { value: night ? 9 : .9 }; };
    mat.customProgramCacheKey = () => ['map2', isW, isR, isT, kind, tint, 'g' + (m === 'wood' && (isT || !!L.gun))].join();
    const parts = zones(by[m]).map(l => { const me = new T.Mesh(geo(l, MATS[m].s, yuz), mat); me.receiveShadow = true; me.castShadow = m !== 'floor' && m !== 'asphalt'; me.name = m; me.matrixAutoUpdate = false; scene.add(me); return me; });
    maps[m] = parts[0]; maps[m].userData.parts = parts;
  }));
  // ışık sondaları -> 3B doku
  const ny = PG.ys.length, GX = L.pg.nx, GZ = L.pg.nz, probeUrl = `tex/pr_${night ? 'night' : 'day'}${sfx}.png`;
  let im, D;
  try { im = (await within(TL.loadAsync(probeUrl), 25000)).image; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0); D = cx.getImageData(0, 0, im.width, im.height).data; }
  catch (e) { console.warn('Eksik ışık sondası, yedek kullanılıyor:', probeUrl); im = { width: GX * 2, height: ny * GZ }; D = new Uint8Array(im.width * im.height * 4); for (let i = 0; i < D.length; i += 4) { D[i] = 96; D[i + 1] = 96; D[i + 2] = 96; D[i + 3] = 255; } }
  const mk = o => { const a = new Uint8Array(GX * ny * GZ * 4); for (let z = 0; z < GZ; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < GX; x++) { const s = ((y * GZ + z) * im.width + x + o) * 4, t = ((z * ny + y) * GX + x) * 4; a[t] = D[s]; a[t + 1] = D[s + 1]; a[t + 2] = D[s + 2]; a[t + 3] = 255; } const t = new T.Data3DTexture(a, GX, ny, GZ); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
  U.pr.value?.dispose(); U.pd.value?.dispose(); U.pr.value = mk(0); U.pd.value = mk(GX); U.prM.value = night ? 1.2 : 6;
  const tr = L.ter, pg = L.pg; U.pg.value.set(pg.x0, pg.z0, pg.st); U.pn.value.set(GX, GZ); if (U.ht.value !== HT0) U.ht.value.dispose(); U.ht.value = HT0; U.hb.value.set(0, 0, 1, 1); if (tr) { const h = new Uint16Array(tr.d.length); for (let i = 0; i < h.length; i++) h[i] = T.DataUtils.toHalfFloat(tr.d[i]); const t = new T.DataTexture(h, tr.w, tr.h, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.ht.value = t; U.hb.value.set(tr.x0 - tr.c / 2, tr.z0 - tr.c / 2, tr.w * tr.c, tr.h * tr.c); }
  const probe = (x, y, z) => { if (tr) y -= tr.gy(x, z); const i = Math.max(0, Math.min(GX - 1, Math.round((x - pg.x0) / pg.st))), k = Math.max(0, Math.min(GZ - 1, Math.round((z - pg.z0) / pg.st))), j = y < .9 ? 0 : y < 2 ? 1 : y < 3.6 ? 2 : 3, s = ((j * GZ + k) * im.width + i) * 4; return Math.pow(D[s + 1] / 255, 2.4) * U.prM.value + (U.gc.value.y > 0 && !ici(L, x, z) ? U.gc.value.y * .08 : 0); };
  return { L, lamps, maps, probe, prox: proxies(L) };
}

// ---- dinamik nesneler için sonda aydınlatması
export const EVDE = { value: 0 }; /* oyuncunun gözü bir evin içindeyse 1: eller göğün değil odanın ışığını alır */
export function probeLit(mat, extra) {
  mat.onBeforeCompile = sh => { gunU(sh); Object.assign(sh.uniforms, { uHt: U.ht, uHb: U.hb, uPg: U.pg, uPn: U.pn, uPr: U.pr, uPd: U.pd, uPrM: U.prM, uTime: U.time, uNz: NZ });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWp=(modelMatrix*wpp).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;uniform highp sampler3D uPr,uPd;uniform highp sampler2D uHt;uniform vec4 uHb;uniform vec3 uPg;uniform vec2 uPn;uniform float uPrM,uTime;float gL;
${GUNP}
vec3 prI(vec3 p,vec3 n){p.y-=texture2D(uHt,(p.xz-uHb.xy)/uHb.zw).r;float y=p.y<1.4?(p.y-.4):p.y<2.6?1.+(p.y-1.4)/1.2:2.+(p.y-2.6)/2.;vec3 q=p+n*.25;vec3 c=vec3(((q.x-uPg.x)/uPg.z+.5)/uPn.x,(clamp(y,0.,3.)+.5)/${PG.ys.length}.,((q.z-uPg.y)/uPg.z+.5)/uPn.y);vec3 a=pow(texture(uPr,c).rgb,vec3(2.4))*uPrM;vec3 d=texture(uPd,c).rgb*2.-1.;return a*max(.12,1.+1.9*dot(d,n));}`)
      .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nvec3 wn=inverseTransformDirection(normal,viewMatrix);vec3 pI=prI(vWp,wn);gL=dot(pI,vec3(.33));irradiance+=pI*3.14159;' + GUNL('vWp'))
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>\nreflectedLight.indirectSpecular*=clamp(gL*(uPrM<2.?9.:.9),.02,1.4);`);
    extra?.(sh); };
  return mat;
}

// ---- yaka kamerası: ayrı çizim hedefi + mercek
const FS = f => ({ vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;\n' + f, depthTest: false, depthWrite: false });
// Ters derinlik: 8 km'lik haritada yakın 8 cm, uzak 7,5 km. Alışılmış derinlikte 1 km ötede hata yarım metreyi geçer, üst üste yüzeyler titrer.
// Derinlik tersten ve ondalıklı tutulunca hassasiyet her uzaklıkta aynı oranda kalır. Yalnız sahne çizilirken açılır; gölge haritaları alışılmış yolla çizilir.
function tersKur(R) {
  const gl = R.getContext(), e = gl.getExtension('EXT_clip_control'), d = R.state.buffers.depth; if (!e || !d.setReversed || !gl.getExtension('EXT_color_buffer_float')) return null;
  let on = 0, f = 0, u = 0; const po = gl.polygonOffset.bind(gl), yaz = () => on ? po(-f, -u * 700) : po(f, u); gl.polygonOffset = (a, b) => { f = a; u = b; yaz(); };
  const cev = a => { on = a; d.setReversed(!!a); e.clipControlEXT(e.LOWER_LEFT_EXT, a ? e.ZERO_TO_ONE_EXT : e.NEGATIVE_ONE_TO_ONE_EXT); d.setClear(.5); d.setClear(1); yaz(); };
  const sm = R.shadowMap, sr = sm.render; sm.render = (...a) => { if (!on) return sr.apply(sm, a); cev(0); try { sr.apply(sm, a); } finally { cev(1); } };
  return cev;
}
export class Lens {
  constructor(R) {
    this.R = R; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new T.Scene(); this.s.add(this.q);
    const M = (f, u) => new T.ShaderMaterial({ ...FS(f), uniforms: u });
    const t = () => ({ value: null });
    this.mDown = M('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0);c+=texture2D(t,v+px*vec2(-1,-1)).rgb;c+=texture2D(t,v+px*vec2(1,-1)).rgb;c+=texture2D(t,v+px*vec2(-1,1)).rgb;c+=texture2D(t,v+px*vec2(1,1)).rgb;c=min(c*.25,vec3(40.));float l=max(c.r,max(c.g,c.b));c*=th>0.?max(l-th,0.)/max(l,1e-4):1.;gl_FragColor=vec4(c,1);}', { t: t(), px: { value: new T.Vector2() }, th: { value: 0 } });
    this.mUp = M('uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*2.;for(int i=0;i<4;i++){vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);c+=texture2D(t,v+d*px*1.5).rgb;}gl_FragColor=vec4(c/6.+texture2D(b,v).rgb,1);}', { t: t(), b: t(), px: { value: new T.Vector2() } });
    this.mLum = M('uniform sampler2D t,p;uniform float k;void main(){float s=0.,w=0.;for(int y=0;y<8;y++)for(int x=0;x<8;x++){vec2 u=(vec2(x,y)+.5)/8.;float g=exp(-dot(u-.5,u-.5)*5.);vec3 c=texture2D(t,u).rgb;s+=log(max(dot(c,vec3(.25,.6,.15)),1e-4))*g;w+=g;}float l=exp(s/w);float o=texture2D(p,vec2(.5)).r;gl_FragColor=vec4(o<=0.?l:mix(o,l,k),0,0,1);}', { t: t(), p: t(), k: { value: .05 } });
    // ekranın her yerinde aynı olan değerler (ortalama ışık, pozlama, grenin kayması) köşede bir kez hesaplanır
    this.mOut = M(`#define NS ${matchMedia('(pointer:coarse)').matches ? 2 : 4}
#define tx(p) textureLod(t,p,0.).rgb
varying vec2 vA;varying vec4 vK,vG;const vec3 W=vec3(.3,.6,.1);
uniform sampler2D t,b,prev,ss,sf;uniform highp sampler2D nz;uniform float gore,fxa,sso,mer,gaz;uniform vec2 res,ssp,mv;uniform float haze,time,asp,hurt,flash,glitch,dist,smear,desat,black,rain;uniform vec3 ton;uniform vec4 usr;uniform float sine,vin;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(nz,(i+f+.5)/256.,0.).r;}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=v;if(glitch>0.){float bl=floor(v.y*18.),g=step(1.-glitch*.6,h(vec2(bl,floor(time*24.))));u.x+=g*(h(vec2(bl,floor(time*30.)))-.5)*.16;}
 if(rain>0.){for(int i=0;i<2;i++){float z=i==0?6.:11.;vec2 g=v*vec2(asp,1.)*z;float cx=floor(g.x);g.y+=time*.05*h(vec2(cx,3.));vec2 id=floor(g),f=fract(g)-.5;float n0=h(id+float(i)*31.),lf=fract(time*.045+n0*7.);vec2 o=f-(vec2(h(id+5.),h(id+9.))-.5)*.5;o.y*=.8;float rr=.10+.13*n0,q=1.-smoothstep(rr*.3,rr,length(o));u-=o*q*step(.80,n0)*(1.-lf)*rain*.9/z*1.7;}}
 // mercek bükülmesi + renk kayması + hareket bulanıklığı (vG.w: bulanıklığın piksel boyu)
 vec2 d=u-.5,wq=d*vec2(asp,1.)*2.;float wr=dot(wq,wq)*vK.x;vec2 a=d*((1.+dist*wr*(1.+.45*wr))*vK.y)+.5,k=d*((.0088*mer+.048*glitch+.016*hurt)*dot(d,d)),m=mv*.5;vec3 c=vec3(0.);
 if(vG.w<1.3){c=vec3(tx(a+k).r,tx(a).g,tx(a-k).b);}
 else{vec2 kp=k*res;bool nk=dot(kp,kp)<.1;
  if(vG.w<2.6){vec2 o=m*.373;if(nk)c=(tx(a+o)+tx(a-o))*.5;else c=vec3(tx(a+o+k).r+tx(a-o+k).r,tx(a+o).g+tx(a-o).g,tx(a+o-k).b+tx(a-o-k).b)*.5;}
  else{for(int i=0;i<NS;i++){vec2 o=a+m*(float(i)/float(NS-1)-.5);if(nk)c+=tx(o);else c+=vec3(tx(o+k).r,tx(o).g,tx(o-k).b);}c/=float(NS);}}
 vec2 px=(fxa>0.?1.:1.4)/res;vec3 nE=tx(a+vec2(px.x,0.)),nW=tx(a-vec2(px.x,0.)),nN=tx(a+vec2(0.,px.y)),nS=tx(a-vec2(0.,px.y)),n=(nE+nW+nN+nS)*.25;float y0=dot(c,W),yn=dot(n,W),l0=y0/(1.+y0),l1=yn/(1.+yn),ed=0.;
 // kenar yumuşatma: kenarın yönünü bulur, yalnız o yönde karıştırır; ince çizgide yönü eğrilikten alır ki titremesin
 if(fxa>0.){float K=vK.z,yE=dot(nE,W),yW=dot(nW,W),yN=dot(nN,W),yS=dot(nS,W),e1=yE/(K+yE),e2=yW/(K+yW),e3=yN/(K+yN),e4=yS/(K+yS),e0=y0/(K+y0),mx=max(e0,max(max(e1,e2),max(e3,e4))),mn=min(e0,min(min(e1,e2),min(e3,e4)));ed=.66*smoothstep(.12,.36,(mx-mn)/max(mx,.12));
  if(ed>0.){vec2 dr=vec2(e4-e3,e1-e2);float cx=abs(e1+e2-2.*e0),cy=abs(e3+e4-2.*e0);vec2 ax=cx<cy?vec2(1.,0.):vec2(0.,1.);if(dot(ax,dr)<0.)ax=-ax;dr+=ax*abs(cx-cy)*.5;float dl=length(dr);dr=dl>1e-4?dr/dl*px:vec2(0.);
   vec3 s1=tx(a+dr*.9),s2=tx(a-dr*.9),s3=tx(a+dr*2.2),s4=tx(a-dr*2.2);float w0=1.-e0,w1=K/(K+dot(s1,W)),w2=K/(K+dot(s2,W)),w3=.55*K/(K+dot(s3,W)),w4=.55*K/(K+dot(s4,W)),wn=.6*K/(K+yn);c=mix(c,(c*w0+s1*w1+s2*w2+s3*w3+s4*w4+n*wn)/max(w0+w1+w2+w3+w4+wn,.001),ed);}}
 /* keskinlik: sert kenarda azalır, küçük ve uzak ayrıntıda tam çalışır */{float q1=dot(nE,W),q2=dot(nW,W),q3=dot(nN,W),q4=dot(nS,W),hi=max(y0,max(max(q1,q2),max(q3,q4))),lo=min(y0,min(min(q1,q2),min(q3,q4))),ca=sqrt(clamp(1.-(hi-lo)/max(hi+lo,.001),0.,1.));c*=clamp(1.+(l0-l1)/max(l0,.02)*usr.w*(1.05+1.05*ca)*(1.-.75*ed)*(1.-min(1.,length(mv)*25.)),.6,1.55);}
 if(sso>0.){vec4 s=(textureLod(ss,a+ssp*vec2(1.,.5),0.)+textureLod(ss,a+ssp*vec2(-.5,1.),0.)+textureLod(ss,a+ssp*vec2(-1.,-.5),0.)+textureLod(ss,a+ssp*vec2(.5,-1.),0.))*.25;c=c*s.a+s.rgb;}
 // yaka kamerasının ucuz merceği: orta keskin, kenara doğru görüntü dışa doğru uzar, bulanır ve renkleri ayrışır
 {float er=sqrt(dot(vA,vA)*vK.x),e=smoothstep(.78,1.12,er)*smoothstep(.1,.3,dist)*mer;if(e>.004){vec2 o=d*(.004+.012*e);vec3 s1=tx(a+o),s2=tx(a+o*.33),s3=tx(a-o*.33),s4=tx(a-o);vec3 bl=(s1+s2+s3+s4)*.25,fr=vec3((s1.r+s2.r)*.5,(s2.g+s3.g)*.5,(s3.b+s4.b)*.5);c=mix(c,mix(bl,fr,.6),e*.8);}}
 vec3 bm=textureLod(b,a,0.).rgb;vec2 dq=v*vec2(asp,1.)*6.9;float dirt=h(floor(dq))*smoothstep(.5,.1,length(fract(dq)-.5));c+=bm*vec3(1.07,.99,.94)*haze*(.034+.06*dirt*smoothstep(.2,.9,length(v-.5)*1.5));{/* parlak ışığın mercekteki soluk yansıması */vec3 gh=max(textureLod(b,vec2(1.)-a*.9-.05,0.).rgb*vK.w-1.1,0.);c+=min(gh,vec3(2.))*vec3(.0022,.0026,.0030)*haze/vK.w;}c=min(c*vK.w,vec3(9.));/* kamera gölgeyi açar: karanlık kapıda duran da seçilsin */c*=1.+ton.x*exp(-dot(c,W)*11.);
 float g0=dot(c,W);{float sa=1.-min(c.r,min(c.g,c.b))/max(max(c.r,max(c.g,c.b)),1e-3);c=mix(vec3(g0),c,ton.z-.20*sa-desat);}c=mix(c,vec3(g0*1.3),smoothstep(1.2,6.,g0)*.92);c=aces(c);c=pow(c,vec3(1./2.2));
 // sinema tonu: gölgeler soğuk, ışıklar sıcak
 c=mix(c,c*c*(3.-2.*c),ton.y);{float q=dot(c,W);c*=mix(vec3(.955,1.002,1.03),vec3(1.004,1.,.982),smoothstep(.08,.70,q));c+=vec3(.000,.0045,.0085)*(1.-q)*(1.-q);}
 vec2 gp=floor(v*res/1.35),go=floor(vG.xy+.5),n1=textureLod(nz,(gp+go+.5)/256.,0.).rg,n2=textureLod(nz,(floor(gp*.5)+go.yx+.5)/256.,0.).rg;float gn=n1.x+n1.y-1.;vec3 cn=vec3(n2,fract(n2.x+n2.y))-.5;c+=(gn+cn*.8)*(vG.z*(.45+.55*mer)*(1.-.55*g0/(1.+g0)));
   // oyuncunun parlaklık, renk ve karşıtlık seçimi
  c=pow(max(c,0.),vec3(1./usr.x));c=max(mix(vec3(dot(c,W)),c,usr.y),0.);c=clamp((c-.45)*usr.z+.45,0.,1.);
  // koyu sinema görünümü: soluk yeşil ve mavi, soğuk gölge, sıcak ışık, yumuşak parlaklık; en koyu yer simsiyah olmaz ki düşman seçilsin
  if(sine>0.){float q=dot(c,W),so=max(max(c.g,c.b)-c.r,0.);vec3 k=mix(vec3(q),c,.74-.9*min(so,.45));k*=k*(3.-2.*k)*.34+.66;k=k*.93/(1.+.28*k*k);q=dot(k,W);k*=mix(vec3(.86,1.,1.10),vec3(1.045,1.004,.935),smoothstep(.07,.50,q));k+=vec3(.007,.012,.016)*(1.-q)*(1.-q);c=mix(c,k,sine);}
  // zehirli gazın içi: sürüklenen yeşil bulutlar, kenarlara doğru yoğunlaşır
  float r=sqrt(dot(vA,vA)*vK.x);if(gaz>.004){vec2 q=v*vec2(asp,1.);float n=ns2(q*2.1+vec2(time*.10,time*.045))*.55+ns2(q*4.7-vec2(time*.13,-time*.06))*.30+ns2(q*11.+vec2(time*.21,time*.1))*.15,l=dot(c,W),y=gaz*clamp(.18+.85*smoothstep(.30,.78,n)*(.45+.75*r),0.,.86);c=mix(c,vec3(.50,.78,.13)*(.16+.80*l),y);c*=mix(vec3(1.),vec3(.90,1.03,.62),gaz*.75);}
  c*=1.-smoothstep(.42,1.08,r)*vin;
 // kamera kaydı sıkıştırması: karanlıkta belli belirsiz kareler
 {float bk=textureLod(nz,(floor(v*res/8.)+floor(time*6.)*vec2(17.,29.)+.5)/256.,0.).r-.5,q=dot(c,W);c+=bk*.012*smoothstep(.34,.03,q)*smoothstep(.0,.05,q);}
 // yaralanınca: renk çekilir, kenarlar kararır, merceğe birkaç damla sıçrar
 if(hurt>.02){float hu=min(1.,hurt);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.08,.80,.76),hu*.45);c*=1.-hu*.62*smoothstep(.28,1.,r);if(gore>0.){for(int i=0;i<2;i++){float hz=i==0?6.:13.;vec2 hq=v*vec2(asp,1.)*hz,hi=floor(hq),hf=fract(hq)-.5;float hn=h(hi+17.+float(i)*5.),hr=.05+.17*h(hi+3.);vec2 hp=hf-(vec2(h(hi+5.),h(hi+8.))-.5)*.5;hp.y*=hp.y>0.?.72:1.15;float sp=smoothstep(hr,hr*.62,length(hp)+(ns2(v*vec2(asp,1.)*hz*5.)-.5)*.13)*step(.95-.13*smoothstep(.4,1.,r),hn)*smoothstep(.34,.7,r);c=mix(c,c*vec3(.42,.045,.035)+vec3(.035,.002,.001),sp*min(1.,hu*1.5)*.9);}}}c=mix(c,vec3(1,.99,.96),flash);
 if(smear>0.)c=mix(c,textureLod(prev,v,0.).rgb,smear);c*=1.-black;gl_FragColor=vec4(c,1);}`,
      { t: t(), b: t(), lum: t(), prev: t(), ss: t(), sf: t(), sso: { value: 0 }, ssp: { value: new T.Vector2() }, res: { value: new T.Vector2() }, haze: { value: 1 }, time: { value: 0 }, asp: { value: 1 }, hurt: { value: 0 }, flash: { value: 0 }, glitch: { value: 0 }, dist: { value: .34 }, smear: { value: .04 }, expo: { value: 1 }, minL: { value: .02 }, desat: { value: 0 }, black: { value: 0 }, rain: { value: 0 }, ton: { value: new T.Vector3(1.25, .60, .82) }, mv: { value: new T.Vector2() }, nz: NZ, gore: { value: 1 }, fxa: { value: 0 }, mer: { value: 1 }, gaz: { value: 0 }, usr: { value: new T.Vector4(1, 1, 1, .6) }, sine: { value: 0 }, vin: { value: .70 } });
    this.mOut.vertexShader = `varying vec2 v,vA;varying vec4 vK,vG;uniform sampler2D lum;uniform vec2 res,mv;uniform float asp,dist,expo,minL,time;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);float l=textureLod(lum,vec2(.5),0.).r,L=max(l,minL),tm=floor(time*30.);vA=(uv-.5)*vec2(asp,1.)*2.;
vK=vec4(1./(1.+asp*asp),1./(1.+dist*1.45),max(l,.004)*2.5,expo*.36*pow(.4/L,.72));
vG=vec4(floor(fract(vec2(tm*.754877,tm*.569840))*256.),.015+.024*(1.-smoothstep(.004,.12,L)),length(mv*res)*.5);}`;
    this.mSS = M(`#define AN ${matchMedia('(pointer:coarse)').matches ? 6 : 7}
#define RN ${matchMedia('(pointer:coarse)').matches ? 11 : 18}
#define RQ ${matchMedia('(pointer:coarse)').matches ? '1.4' : '1.28'}
#define RM ${matchMedia('(pointer:coarse)').matches ? '5.7' : '13.2'}
uniform vec4 lp[5];uniform vec3 lc[5],sp,sd;uniform float sk,fogK;
// havadaki toz ve nem ışığı yakalar
vec3 vol(vec3 p,float ig){float D=length(p);vec3 V=p/D,o=vec3(0);D=min(D,32.);for(int i=0;i<5;i++){if(lp[i].w<=0.)continue;vec3 l=lp[i].xyz;float b=dot(V,l),h2=max(dot(l,l)-b*b,.03),h=sqrt(h2);o+=lc[i]*(lp[i].w*atan(D*h,h2-(D-b)*b)/h);}
if(sk>0.){float m=min(D,12.),s=0.;for(int i=0;i<7;i++){float x=(float(i)+ig)/7.;vec3 q=V*m*x*x-sp;float l=length(q)+.02;s+=2.*x*smoothstep(.86,.985,dot(q/l,sd))/(l*l*.35+.8);}o+=vec3(1.,.97,.88)*s*m/7.*sk;}return o*fogK;}
uniform sampler2D t,tb;uniform highp sampler2D dp;uniform mat4 P,CW;uniform vec3 up;uniform float time,tr;uniform vec2 res;
// tr: derinlik tersten tutuluyorsa 1 (uzakta da santimetre hassasiyeti)
float dn(float d){return tr>0.?P[2][2]+1.-2.*d:d*2.-1.+P[2][2];}
// derinlikten uzaklık: ters izdüşümün yalnız gereken terimleri
float lz(vec2 u){return P[3][2]/dn(textureLod(dp,u,0.).r);}
vec3 pos(vec2 u){float z=lz(u);return vec3((u*2.-1.)/vec2(P[0][0],P[1][1])*z,-z);}
// ışının ekrandaki yeri ve oradaki yüzeyin ne kadar arkasında kaldığı
float hz(vec3 q,out vec2 u){float z=max(-q.z,.02);u=q.xy*vec2(P[0][0],P[1][1])/z*.5+.5;return z-lz(u);}
void main(){float z0=textureLod(dp,v,0.).r,ign=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 vd=vec3((v*2.-1.)/vec2(P[0][0],P[1][1]),-1.);
 if(tr>0.?z0<=0.:z0>=.99999){gl_FragColor=vec4(vol(normalize(vd)*30.,ign),1);return;}
 float D=P[3][2]/dn(z0),ao=1.;vec3 p=vd*D;
 if(D>.6&&D<22.){vec2 e=1./res;vec3 r1=pos(v+vec2(e.x,0.))-p,r2=p-pos(v-vec2(e.x,0.)),u1=pos(v+vec2(0.,e.y))-p,u2=p-pos(v-vec2(0.,e.y)),n=normalize(cross(abs(r1.z)<abs(r2.z)?r1:r2,abs(u1.z)<abs(u2.z)?u1:u2));
  float R=min(.21*P[1][1]/D,.16),s=0.,bi=.012+.004*D;vec2 o=vec2(cos(ign*6.2832),sin(ign*6.2832)),rs=vec2(res.y/res.x,1.)*R;for(int i=0;i<AN;i++){vec3 w=pos(v+o*rs*((float(i)+.6)/float(AN)))-p;float d=dot(w,w);s+=max(0.,dot(w,n)-bi)/(d+.03)*step(d,.5);o=vec2(o.x*-.737369-o.y*.675490,o.x*.675490+o.y*-.737369);}ao=clamp(1.-s*.75/float(AN),.2,1.);}
 // ıslak zemin yansıması: vuruş ikiye bölerek inceltilir, kalınlık sınırı yumuşak söner; dalga dünyaya sabittir
 vec3 rf=vec3(0.);float w=1.-textureLod(t,v,0.).a;if(w>.06){vec3 V=p/length(p);float F=.05+.75*pow(1.-max(0.,dot(-V,up)),4.);
  if(w*F>.008){vec2 pw=(CW*vec4(p,1.)).xz;vec2 wv=vec2(sin(pw.x*31.+time),cos(pw.y*27.+time))*(.008/(1.+D*.2));vec3 R=reflect(V,normalize(vec3(wv.x,1.,wv.y)*mat3(CW)));float s=.2+ign*.01,s0=0.;
   for(int i=0;i<RN;i++){vec3 q=p+R*s;if(q.z>-.03)break;vec2 u=vec2(0.),hu=u;float dz=hz(q,u);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;
    if(dz>.01&&dz<.5+s*.7){float lo=s0,hi=s;hu=u;for(int j=0;j<4;j++){float md=(lo+hi)*.5,dm=hz(p+R*md,u);if(dm>.01){hi=md;dz=dm;hu=u;}else lo=md;}
     float kf=1.-smoothstep(.5,1.,dz/(.25+hi*.35));if(kf>0.){vec2 b=smoothstep(vec2(0.),vec2(.08),hu)*smoothstep(vec2(0.),vec2(.08),1.-hu);vec3 c=textureLod(tb,hu,0.).rgb;c*=min(1.,2.5/max(max(c.r,max(c.g,c.b)),1e-3));rf=c*(F*b.x*b.y*w*kf*(1.-smoothstep(RM*.75,RM,hi)));break;}}
    s0=s;s*=RQ;}}}
 gl_FragColor=vec4(rf+vol(p,ign),ao);}`, { lp: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 0, 0, 0)) }, lc: { value: Array.from({ length: 5 }, () => new T.Vector3()) }, sp: { value: new T.Vector3() }, sd: { value: new T.Vector3(0, 0, -1) }, sk: { value: 0 }, fogK: { value: 0 }, t: t(), tb: t(), dp: t(), P: { value: null }, CW: { value: null }, up: { value: new T.Vector3() }, time: { value: 0 }, tr: { value: 0 }, res: { value: new T.Vector2() } });
    this.ters = tersKur(R);
    this.sc = .5; // mSS çözünürlük oranı; değiştirince size() çağrılmalı
    this.white = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.white.needsUpdate = true;
    this.mCopy = M('uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1);}', { t: t() });
    const o = { depthBuffer: false, type: T.HalfFloatType }; this.lA = new T.WebGLRenderTarget(1, 1, { ...o, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.lB = this.lA.clone(); this.first = true;
  }
  size(w, h, ms, ss = false, lite = !ms) {
    this.ss = ss; this.mOut.uniforms.fxa.value = lite ? 1 : 0; this.lite = lite; this.sr?.dispose(); this.sr = null; this.rt?.depthTexture?.dispose();
    this.rt?.dispose(); this.mips?.forEach(m => m.dispose()); this.ups?.forEach(m => m.dispose()); this.pA?.dispose(); this.pB?.dispose();
    this.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: ms }); if (ss || this.ters) this.rt.depthTexture = new T.DepthTexture(w, h, this.ters ? T.FloatType : T.UnsignedIntType); if (ss) { this.sr = new T.WebGLRenderTarget(Math.max(2, w * this.sc | 0), Math.max(2, h * this.sc | 0), { type: T.HalfFloatType, depthBuffer: false }); } this.mips = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); }
    this.ups = this.mips.slice(0, 4).map(m => m.clone()); this.pA = new T.WebGLRenderTarget(this.lite ? 2 : w, this.lite ? 2 : h, { depthBuffer: false }); this.pB = this.pA.clone(); this.w = w; this.h = h; this.fresh = true;
  }
  pass(m, to) { this.q.material = m; this.R.setRenderTarget(to); this.R.render(this.s, this.cam); }
  render(scene, cam, dt) {
    const R = this.R, d = this.mDown.uniforms, tr = this.ters && cam.far > 1000; this.once?.(scene, cam); R.setRenderTarget(this.rt); if (tr) { this.ters(1); try { R.clear(); R.render(scene, cam); } finally { this.ters(0); } } else { R.clear(); R.render(scene, cam); } this.mSS.uniforms.tr.value = tr ? 1 : 0;
    let src = this.rt; this.mips.forEach((m, i) => { d.t.value = src.texture; d.px.value.set(.5 / src.width, .5 / src.height); d.th.value = 0; this.pass(this.mDown, m); src = m; });
    const l = this.mLum.uniforms; l.t.value = this.mips[4].texture; l.p.value = this.lA.texture; l.k.value = this.first ? 1 : 1 - Math.exp(-dt * 2.2); this.first = false; this.pass(this.mLum, this.lB);[this.lA, this.lB] = [this.lB, this.lA];
    const lite = this.lite; let up = this.mips[4]; for (let i = 3; i >= (lite ? 1 : 0); i--) { const u = this.mUp.uniforms; u.t.value = up.texture; u.b.value = this.mips[i].texture; u.px.value.set(1 / up.width, 1 / up.height); this.pass(this.mUp, this.ups[i]); up = this.ups[i]; }
    const s = this.mSS.uniforms; if (this.ss) { s.t.value = this.rt.texture; s.dp.value = this.rt.depthTexture; s.P.value = cam.projectionMatrix; s.CW.value = cam.matrixWorld; s.tb.value = this.mips[0].texture; s.up.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); s.time.value = this.mOut.uniforms.time.value; s.res.value.set(this.sr.width, this.sr.height); this.pass(this.mSS, this.sr); } const o = this.mOut.uniforms; o.sso.value = this.ss ? 1 : 0; if (this.ss) o.ssp.value.set(1.1 / this.sr.width, 1.1 / this.sr.height); o.ss.value = this.ss ? this.sr.texture : this.white; o.t.value = this.rt.texture; o.sf.value = this.mips[1].texture; o.b.value = up.texture; o.lum.value = this.lA.texture; o.prev.value = this.pA.texture; o.res.value.set(this.w, this.h); o.asp.value = this.w / this.h; const sm = o.smear.value; if (lite) { o.smear.value = 0; this.pass(this.mOut, null); o.smear.value = sm; return; } if (this.fresh) o.smear.value = 0; this.pass(this.mOut, this.pB); o.smear.value = sm; this.fresh = false;[this.pA, this.pB] = [this.pB, this.pA];
    this.mCopy.uniforms.t.value = this.pA.texture; this.pass(this.mCopy, null);
  }
}
export { loadTex };
