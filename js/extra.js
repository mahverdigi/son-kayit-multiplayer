// Gökyüzü, deniz, yağmur, tabelalar, konteyner parçaları ve yerdeki döküntü.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { probeLit, NZ, U } from './gfx.js';
import { SUN, MATS } from './level.js';
import { gearMat } from './people.js';
const V3 = T.Vector3, MOON = new V3(-.45, .8, .4).normalize(), SV = new V3(...SUN);
const NS = lo => 'uniform highp sampler2D uNz;float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+' + (lo ? '.115' : 'ns(p*4.3+3.)*.15+ns(p*9.1)*.08') + ';}'; // lo: dalgalı yansımada ince bulut ayrıntısı seçilmez
const SKY = lo => `uniform vec3 uS;uniform float uN,uR,uT;${NS(lo)}
vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 c;vec2 q=d.xz/(y+.16);float w=uT*.004,cl=fb(q*1.1+w),c2=fb(q*2.7-w+cl*1.3),m=smoothstep(mix(.5,.3,uR),.72,cl*.7+c2*.3);float s=max(0.,dot(d,uS));
 if(uN<.5){c=mix(vec3(3.5,3.55,3.5),vec3(1.15,1.75,2.9),pow(y,.55));vec3 k=mix(vec3(1.15,1.25,1.38),vec3(3.5,3.45,3.35),smoothstep(.34,.70,c2)*.8+.35*pow(s,6.));c=mix(c*.86,k,smoothstep(.0,.8,m+.25)*.95*smoothstep(0.,.10,y));c*=mix(1.,.86,pow(y,1.5)*(1.-s));c+=vec3(1.,.78,.52)*pow(s,4.)*.45*(1.-y)*(1.-m*.6);c+=vec3(1.,.9,.72)*(pow(s,900.)*60.*(1.-m*.8)+pow(s,24.)*1.6);}
 else{c=mix(vec3(.030,.034,.042),vec3(.006,.010,.020),pow(y,.5))+vec3(.050,.028,.011)*exp(-y*7.);c=mix(c,vec3(.026,.026,.030)*(.5+c2),m*.8);c+=vec3(.5,.6,.75)*(pow(s,3000.)*2.*(1.-m)+pow(s,40.)*.05);vec2 g=floor(d.xz/(y+.3)*150.);float r=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);c+=step(.9972,r)*(1.-m)*(1.-uR)*.10*smoothstep(.05,.3,y);}
 return c;}`;
// ---- gökkubbe
export function sky(s, night, rain, ada = 0) { // ada: ufukta tepe yok, deniz var
  SV.set(...SUN); const u = { uNz: NZ, uS: { value: night ? MOON : SV }, uN: { value: night ? 1 : 0 }, uR: { value: rain && night ? 1 : 0 }, uT: U.time, uF: { value: 0 }, uAd: { value: ada }, uFc: { value: s.fog.color } };
  const m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=projectionMatrix[2][2]>-.5?vec4(q.xy,0.,q.w):q.xyww;}', fragmentShader: `varying vec3 d;uniform float uF,uAd;uniform vec3 uFc;${SKY(0)}
/* açık bozkır göğü: mavi, yer yer pamuk bulut */
vec3 gokK(vec3 d){float y=max(d.y,0.);vec2 q=d.xz/(y+.20);float w=uT*.003,a=fb(q*.75+w+3.),b=fb(q*2.3-w+a*1.6),e=ns(q*9.+w*3.)*.6+ns(q*21.)*.4,o=a*.60+b*.32+e*.08,m=smoothstep(.485,.60,o),s=max(0.,dot(d,uS));
vec3 c=mix(vec3(3.0,3.35,3.7),vec3(.34,.86,2.10),pow(y,.42));vec3 k=mix(vec3(3.6,3.6,3.55),vec3(1.75,1.92,2.2),smoothstep(.53,.74,o)*.85)+pow(s,8.)*.7;c=mix(c,k,m*.93*smoothstep(.015,.14,y));
/* 1 Oca: hava saçılması: güneş tarafında ufuk ısınır (Mie), güneşin karşısında tepe daha koyu mavi (Rayleigh) */c*=mix(1.,.86,pow(y,1.5)*(1.-s));c+=vec3(1.,.78,.52)*pow(s,4.)*.55*(1.-y)*(1.-m*.6);
return c+vec3(1.,.9,.72)*(pow(s,900.)*60.*(1.-m*.8)+pow(s,20.)*1.1);}
void main(){vec3 n=normalize(d),c;if(uAd>.5){vec3 yn=normalize(vec3(n.x,max(n.y,.004),n.z));c=mix(uFc,uN<.5?gokK(yn):skyc(yn),smoothstep(-.01,.11,n.y));gl_FragColor=vec4(mix(c,uFc,uF),1.);return;}/* ufkun altı boşluk değil: puslu tepeler ve toprak */vec2 h=normalize(n.xz+vec2(1e-5));float t1=.045+.075*fb(h*5.+31.),t2=.012+.045*fb(h*13.+7.)+.010*ns(h*70.);if(n.y<t2)c=uN<.5?mix(vec3(.30,.32,.29),vec3(.62,.66,.66),smoothstep(-.10,.02,n.y)):vec3(.0035,.0045,.0055);else{c=skyc(n);c=mix(c,uN<.5?vec3(1.25,1.38,1.48):vec3(.009,.012,.017),(1.-smoothstep(t1-.002,t1+.002,n.y))*.92);}gl_FragColor=vec4(mix(c,uFc,uF),1.);}` });
  const o = new T.Mesh(new T.SphereGeometry(30, 32, 20), m); o.frustumCulled = false; o.renderOrder = 1000; /* katı nesnelerin sonuncusu: yalnız açık kalan yer boyanır */ o.userData.us = 1; s.add(o); s.userData.skyF = u.uF; return u;
}
const Bx = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
const J = gs => mergeGeometries(gs.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k in n.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n; }));
const tint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
// ---- deniz, gemi, karşı kıyı
export function sea(s, night, su) {
  const w = new T.ShaderMaterial({ uniforms: { ...su, uC: { value: s.fog.color } }, vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: `varying vec3 p;${SKY(1)}
float H(vec2 a,float b,float c){float h=ns(a*.7+vec2(uT*.35,uT*.2))*.6;if(b>0.)h+=ns(a*1.9-vec2(uT*.5,uT*.1))*.28*b;if(c>0.)h+=ns(a*5.1+uT*.8)*.10*c;return h;}
void main(){vec3 v=normalize(p-cameraPosition);float l=length(p-cameraPosition);vec2 q=p.xz;vec2 e=vec2(.12,0.);float fw=length(fwidth(q)),w2=1.-smoothstep(.6,1.6,fw*1.9),w3=1.-smoothstep(.6,1.6,fw*5.1); // noktadan küçük dalga hesaplanmaz
float h=H(q,w2,w3);vec3 n=normalize(vec3((h-H(q+e.xy,w2,w3))*1.5,1.*(1.+l*.03),(h-H(q+e.yx,w2,w3))*1.5));vec3 r=reflect(v,n);r.y=abs(r.y);float f=.03+.97*pow(1.-max(0.,dot(-v,n)),5.);
vec3 c=mix(uN<.5?vec3(.10,.17,.18):vec3(.0016,.003,.004),skyc(normalize(r))*(uN<.5?.8:1.),f);c+=vec3(1.,.9,.7)*pow(max(0.,dot(r,uS)),220.)*(uN<.5?9.:.25);if(uN>.5)c+=vec3(.10,.055,.018)*pow(max(0.,1.-abs(n.x+n.z)*9.),2.)*f;gl_FragColor=vec4(c,1.);}` });
  const m = new T.Mesh(new T.PlaneGeometry(90, 150).rotateX(-Math.PI / 2), w); m.position.set(69.3, -1.35, 10); m.renderOrder = 1; s.add(m);
  // gemi gövdesi ve üst yapı
  const hull = new T.Shape(); hull.moveTo(-26, 0); hull.lineTo(22, 0); hull.quadraticCurveTo(29, 1.5, 32, 6.2); hull.lineTo(-27, 5.2); const hg = new T.ExtrudeGeometry(hull, { depth: 9, bevelEnabled: false }); hg.rotateY(Math.PI / 2).translate(31, -1.4, -22);
  const st = [], add = (c, ...a) => st.push(tint(Bx(...a), c)); st.push(tint(hg, [.16, .05, .045])); add([.55, .55, .52], 7, 7, 8, 35.6, 7.3, 0); add([.55, .55, .52], 8.6, 1.2, 5, 35.6, 11.2, 0); add([.05, .06, .07], 8.7, .5, 5.1, 35.6, 11.3, 0); add([.5, .12, .05], 1.6, 3.4, 2, 36, 12.6, 2.6); add([.4, .4, .38], .16, 6, .16, 35.6, 14, -1.4);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) add([[.30, .07, .05], [.06, .12, .22], [.36, .21, .06], [.08, .16, .12]][(i * 3 + k) % 4], 6, 2.5, 5.6, 35.4, 5.2 + k * 2.55, -44 + i * 6.1);
  // rıhtım vinci: ayaklar, köprü, kablolar
  const Y = [.42, .26, .05]; for (const z of [-14, -5]) for (const x of [25.4, 33.5]) add(Y, .6, 17, .6, x + (x > 30 ? 26 : 0), 8, z - 26); for (const z of [-40, -31]) add(Y, 44, .8, .6, 44, 16.8, z);
  const mat = gearMat(0xffffff, .75, .2); mat.vertexColors = true; const o = new T.Mesh(J(st), mat); s.add(o);
  // bot
  const bt = new T.Shape(); bt.moveTo(-2.6, 0); bt.lineTo(1.7, 0); bt.quadraticCurveTo(2.7, .25, 3.1, .95); bt.lineTo(-2.7, .85); const bg = new T.ExtrudeGeometry(bt, { depth: 1.9, bevelEnabled: false }).translate(0, 0, -.95).rotateY(Math.PI / 2); const boat = new T.Group(), bm = new T.Mesh(J([tint(bg, [.05, .06, .07]), tint(Bx(1.4, .1, 3.6, 0, .82, .4), [.12, .12, .11]), tint(Bx(.8, .75, .5, 0, 1.2, .1), [.2, .21, .2]), tint(Bx(.8, .4, .04, 0, 1.75, -.12), [.03, .04, .05]), tint(Bx(.4, .7, .4, 0, .9, 2.7), [.04, .04, .045])]), mat); boat.add(bm); boat.position.set(25.9, -1.5, 25); s.add(boat);
  // uzak tepeler ve kıyı ışıkları
  const hs = new T.Shape(); hs.moveTo(-90, -3); for (let i = 0; i <= 60; i++) { const x = -90 + i * 3; hs.lineTo(x, 2.2 + 2.6 * Math.sin(i * .21 + 1) + 1.4 * Math.sin(i * .53) + .5 * Math.sin(i * 1.7)); } hs.lineTo(90, -3); const hc = new T.MeshBasicMaterial({ color: night ? new T.Color(.007, .009, .013) : new T.Color(1.55, 1.75, 1.9), fog: false, side: 2 });
  const h1 = new T.Mesh(new T.ShapeGeometry(hs), hc); h1.position.set(83, 0, 10); h1.rotation.y = -Math.PI / 2; s.add(h1); if (night) { const p = []; for (let i = 0; i < 90; i++) p.push(81, .2 + Math.random() * 3, -60 + Math.random() * 140); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); s.add(new T.Points(g, new T.PointsMaterial({ size: .28, color: new T.Color(.9, .5, .2), fog: false }))); }
  return boat;
}
// ---- yağmur: çatının altına düşmez
export function rain(s, L, n) {
  const w = 98, h = 94, d = new Uint8Array(w * h * 4); for (const b of L.boxes) { if (b.m === 'lamp' || b.b[1] < .4) continue; const x0 = Math.floor((b.a[0] + 24) * 2), x1 = Math.ceil((b.b[0] + 24) * 2), z0 = Math.floor((b.a[2] + 18) * 2), z1 = Math.ceil((b.b[2] + 18) * 2); if (b.noc) continue; for (let z = Math.max(0, z0); z < Math.min(h, z1); z++) for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) { const i = (z * w + x) * 4; d[i] = Math.max(d[i], Math.min(255, b.b[1] * 32)); d[i + 3] = 255; } } const tx = new T.DataTexture(d, w, h); tx.needsUpdate = true;
  const p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set([...a, ...a], i * 6); e[i * 2 + 1] = 1; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: U.time, uH: { value: tx } }, vertexShader: 'attribute float e;uniform float uT;uniform sampler2D uH;varying float a;void main(){vec3 B=vec3(16.,9.,16.),v=vec3(.9,-9.5-position.x*2.,.5);vec3 q=position*B+v*uT;q=mod(q-cameraPosition,B)-B*.5+cameraPosition;q.y+=1.5;float h=texture2D(uH,(q.xz-vec2(-24.,-18.))/vec2(49.,47.)).r*8.;q-=v*.026*e;float l=length(q-cameraPosition);a=(q.y<h+.05||q.y<0.)?0.:smoothstep(.5,1.6,l)*(1.-smoothstep(5.5,8.,l));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.085,.088,.095)*a,0.);}' });
  const o = new T.LineSegments(g, m); o.frustumCulled = false; o.renderOrder = 4; s.add(o); return o;
}
// ---- boyalı yazılar
// Türkçe harfler ayrı yazı tipi dosyasındadır: tabelalar çizilmeden önce inmiş olsun; ağ yavaşsa 2,5 saniyeden çok beklenmez
export const yaziTipi = () => Promise.race([Promise.all(['400 78px "Saira Stencil One"', '700 66px "Barlow Condensed"'].map(f => document.fonts.load(f, 'AŞĞİÇÖÜ'))).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
export function signs(s, L) {
  const list = [...L.signs], cd = ['KRBU', 'MRTU', 'DNZU', 'YLKU'], ds = Math.PI / 180;
  L.conts.forEach((c, i) => { const n = String((i * 73129 + 204817) % 1000000).padStart(6, '0'), t = `${cd[i % 4]} ${n} ${i % 10}`, col = c.m === 'cgrey' || c.m === 'cyel' ? 4 : 0, y = c.y + 2.2, e = 1.235; if (c.ax === 'x') { list.push({ t, x: c.x + 1.9, y, z: c.z + e, r: 0, w: 1.7, c: col }, { t, x: c.x - 1.9, y, z: c.z - e, r: 180, w: 1.7, c: col }); } else { list.push({ t, x: c.x + e, y, z: c.z - 1.9, r: 90, w: 1.7, c: col }, { t, x: c.x - e, y, z: c.z + 1.9, r: -90, w: 1.7, c: col }); } });
  const cols = 4, rows = Math.ceil(list.length / cols), cw = 512, ch = 96, c = document.createElement('canvas'); c.width = cw * cols / 2; c.height = ch * rows / 2; const x = c.getContext('2d'); x.scale(.5, .5); const pal = ['#d9d6cb', '#c9c4b4', '#e7e3d6', '#f0ece0', '#1d1f20'], pos = [], uv = [], nor = [], v = new V3(), q = new T.Quaternion(), Y = new V3(0, 1, 0);
  list.forEach((g, i) => { const cx = (i % cols) * cw, cy = (i / cols | 0) * ch; x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip(); if (g.c === 3) { x.fillStyle = '#8f1d14'; x.fillRect(cx + 3, cy + 6, cw - 6, ch - 12); } else if (g.c === 2) { x.fillStyle = '#1f3446'; x.fillRect(cx + 3, cy + 6, cw - 6, ch - 12); } x.fillStyle = pal[g.c]; x.font = (g.c === 1 ? '400 78px "Saira Stencil One",' : '700 66px "Barlow Condensed",') + 'sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(g.t, cx + cw / 2, cy + ch / 2 + 4, cw - 30);
    x.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 90; k++) { x.globalAlpha = Math.random() * .8; x.fillRect(cx + Math.random() * cw, cy + Math.random() * ch, 1 + Math.random() * 13, 1 + Math.random() * 5); } x.restore();
    q.setFromAxisAngle(Y, g.r * ds); const hw = g.w / 2, hh = g.w * ch / cw / 2, P = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [a, b] of P) { v.set(a * hw, b * hh, .006).applyQuaternion(q); pos.push(v.x + g.x, v.y + g.y, v.z + g.z); uv.push((cx + (a + 1) / 2 * cw) / (cw * cols), 1 - (cy + (1 - b) / 2 * ch) / (ch * rows)); v.set(0, 0, 1).applyQuaternion(q); nor.push(v.x, v.y, v.z); } });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const m = new T.Mesh(g, probeLit(new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, roughness: .8, envMapIntensity: .3, opacity: .92 }))); m.renderOrder = 1; s.add(m);
}
// ---- konteyner köşe direkleri, kirişler, kapı kolları
export function containers(s, L) {
  if (!L.conts.length) return; const g = []; /* üst üste binen yüzler en az 7 mm ayrık: titreme olmasın */ for (const c of L.conts) { const X = c.ax === 'x', k = MATS[c.m].tint.map(v => v * .8), l = 3.03, w = 1.22, h = 2.6, b = (u, y, v, su, sy, sv, cc = k) => g.push(tint(X ? Bx(su, sy, sv, c.x + u, c.y + y, c.z + v) : Bx(sv, sy, su, c.x + v, c.y + y, c.z + u), cc));
    for (const a of [-1, 1]) for (const e of [-1, 1]) { b(a * (l - .05), h / 2, e * (w - .03), .12, h - .02, .08); b(a * (l - .06), .0825, e * (w - .05), .19, .125, .16, [.05, .05, .05]); b(a * (l - .06), h - .0525, e * (w - .05), .19, .145, .16, [.05, .05, .05]); } for (const e of [-1, 1]) { b(0, h - .044, e * (w - .01), l * 2, .112, .06); b(0, .0775, e * (w - .01), l * 2, .115, .06); } for (const a of [-1, 1]) { b(a * (l - .01), h - .054, 0, .06, .132, w * 2); if (!c.op) b(a * (l - .01), .0775, 0, .06, .115, w * 2); }
    if (!c.op) for (const v of [-.78, -.32, .32, .78]) { b(l + .035, h / 2, v, .035, h - .28, .035, [.3, .3, .29]); b(l + .05, 1.05, v + .13, .03, .03, .3, [.22, .22, .21]); for (const y of [.35, 2.2]) b(l + .03, y, v, .03, .09, .1, [.12, .12, .12]); } if (!c.op) b(l + .012, h / 2, 0, .02, h - .3, .025, [.02, .02, .02]); }
  const m = gearMat(0xffffff, .62, .35); m.vertexColors = true; const o = new T.Mesh(J(g), m); o.castShadow = true; s.add(o);
}
// ---- yerdeki döküntü: moloz, kâğıt, kablo parçası
export function debris(s, L, W, n) {
  let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, N = W.N, M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new V3(), c = new T.Color(), sc = new V3(), G = [];
  const rock = new T.IcosahedronGeometry(.5, 0); { const a = rock.attributes.position; for (let i = 0; i < a.count; i++) { const k = .75 + .4 * Math.abs(Math.sin(a.getX(i) * 9 + a.getY(i) * 7 + a.getZ(i) * 5)); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * .7, a.getZ(i) * k); } rock.computeVertexNormals(); }
  const pap = new T.PlaneGeometry(1, 1.4, 3, 3).rotateX(-Math.PI / 2); { const a = pap.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, .05 * Math.sin(a.getX(i) * 5 + 1) * Math.cos(a.getZ(i) * 4)); pap.computeVertexNormals(); }
  const mt = probeLit(new T.MeshStandardMaterial({ roughness: .95, side: T.DoubleSide, envMapIntensity: .3 }), sh => { // iki noktadan küçük kalan parça yavaşça küçülüp kaybolur
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{float gs=length(instanceMatrix[0].xyz)*projectionMatrix[1][1]/max(.1,distance(cameraPosition,(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz));transformed*=smoothstep(.0016,.004,gs);}\n#endif'); }); mt.customProgramCacheKey = () => 'moloz';
  for (const [geo, k, f] of [[rock, .62, r => { const z = .012 + .06 * r * r * r; sc.set(z, z * (.6 + .5 * R()), z); e.set(R() * 6, R() * 6, R() * 6); p.y = z * .2; c.setScalar(.10 + .16 * R()); }], [pap, .2, r => { const z = .11 + .1 * r; sc.set(z, z, z); e.set(0, R() * 6.3, 0); p.y = .018; const v = .24 + .2 * R(); c.setRGB(v, v * .95, v * .82); }], [new T.BoxGeometry(1, .5, .12), .18, r => { const z = .05 + .17 * r * r; sc.set(z, .03, .12); e.set(0, R() * 6.3, 0); p.y = .008; c.setRGB(.14, .11, .07); }]]) {
    const cnt = n * k | 0, B = Array.from({ length: 6 }, () => []); let i = 0, tr = 0; while (i < cnt && tr++ < cnt * 60) { const x = N.x0 + R() * N.w * N.c, z = N.z0 + R() * N.h * N.c, C = Math.floor((z - N.z0) / N.c) * N.w + Math.floor((x - N.x0) / N.c); if (!W.free[C]) continue; let wall = 0; for (const d of [-1, 1, -N.w, N.w, -2, 2]) if (W.free[C + d] === 0) wall++; if (R() > .1 + wall * .3) continue; p.set(x, 0, z); f(R()); p.y += W.gy(x, z); B[Math.min(1, (z - N.z0) / (N.h * N.c) * 2 | 0) * 3 + Math.min(2, (x - N.x0) / (N.w * N.c) * 3 | 0)].push([M.compose(p, q.setFromEuler(e), sc).clone(), c.clone()]); i++; }
    for (const l of B) { if (!l.length) continue; const im = new T.InstancedMesh(geo, mt, l.length); l.forEach((o, j) => { im.setMatrixAt(j, o[0]); im.setColorAt(j, o[1]); }); im.computeBoundingSphere(); s.add(im); } }
}
