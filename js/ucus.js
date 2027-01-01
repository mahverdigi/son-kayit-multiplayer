// 8.3-bulut: uçan taşıtlar ve paraşüt. Konya'da: hava üssündeki T129 ATAK taarruz helikopterleri, gemideki ve dağlarda saklı T625 Gökbey'ler, pistte dört kişilik Kartal pervaneli uçak.
// Sürücü kendi taşıtını hesaplar ve odaya yollar (pay: uc), ötekiler onu yumuşakça izler. Sürücüsü olmayan taşıtı herkes kendisi hesaplar: havadaysa düşer.
// Tuşlar: binince ileri/geri ve sağ/sol, Boşluk (telefonda zıpla düğmesi) yüksel, Z (telefonda yat düğmesi) alçal. Uçakta ileri/geri gaz, Boşluk burun yukarı, Z burun aşağı.
// Havadayken inince (8 metreden yüksekte) paraşüt açılır; paraşüt herkeste görünür (pay: pr).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { helYeni } from './heli.js';
import { taarruz } from './taarruz.js';
const V3 = T.Vector3, PI = Math.PI, hyp = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ez = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), angd = a => Math.atan2(Math.sin(a), Math.cos(a)), R = v => Math.round(v * 100);
const sayi = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? cl(v, a, b) : d;
const t1 = new V3(), t2 = new V3();
let B = null; export const bagla = b => { B = b; };
const G = () => B.G, X = () => B.X;
// koltuk: [x, göz yüksekliği, z]; ilk koltuk sürücünün
export const TUR = {
  atak: { ad: 'T129 ATAK', can: 900, hel: 1, hiz: 68, tir: 9, koltuk: [[0, 1.95, .55], [0, 1.62, 2.0]], boy: 13, en: 2.4 },
  gokbey: { ad: 'T625 Gökbey', can: 1100, hel: 1, hiz: 74, tir: 8, koltuk: [[.53, 1.72, 1.92], [-.53, 1.72, 1.92], [.80, 1.74, -1.42], [.27, 1.74, -1.42], [-.27, 1.74, -1.42]], boy: 14, en: 2.6 },
  kartal: { ad: 'Kartal KT-4 uçağı', can: 520, hel: 0, hiz: 70, kalk: 27, koltuk: [[.33, 1.66, .75], [-.33, 1.66, .75], [.33, 1.66, -.25], [-.33, 1.66, -.25]], boy: 8.4, en: 11 }
};
const U = { l: [], ben: null, tus: { y: 0, a: 0 }, pr: null, prO: new Map(), sonS: null, kanop: null };
export const liste = () => U.l;

// ================= KARTAL: dört kişilik, üstten kanatlı, tek pervaneli küçük uçak (kendi çizimimiz) =================
let KG = null;
function kartalAg() {
  if (KG) return KG; const L = [], C = (g, c) => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); L.push(g); return g; };
  const AK = [.86, .86, .84], KR = [.62, .05, .045], GR = [.16, .17, .18], SI = [.03, .03, .03], ME = [.42, .43, .44];
  const bx = (w, h, d, x, y, z, c, rx = 0, rz = 0) => C(new T.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z), c);
  // gövde: önde motor kaputu, ortada kabin, arkaya incelen kuyruk
  C(new T.CylinderGeometry(.52, .6, 1.5, 12).rotateX(PI / 2).translate(0, 1.15, 2.95), AK); C(new T.CylinderGeometry(.2, .52, .45, 12).rotateX(PI / 2).translate(0, 1.15, 3.92), AK);
  bx(1.22, 1.25, 2.6, 0, 1.3, 1.0, AK); bx(1.24, .16, 2.62, 0, .8, 1.0, KR);
  C(new T.CylinderGeometry(.18, .6, 4.4, 10).rotateX(PI / 2).translate(0, 1.35, -1.9), AK); C(new T.CylinderGeometry(.1, .18, .6, 8).rotateX(PI / 2).translate(0, 1.55, -4.35), AK);
  bx(1.0, .12, 3.4, 0, .95, -1.6, KR, .1);
  // kanat ve dikmeler, yatay ve dikey kuyruk
  bx(11, .14, 1.55, 0, 2.02, 1.0, AK); for (const s of [-1, 1]) { bx(1.2, .145, 1.56, s * 4.9, 2.02, 1.0, KR); bx(.07, 1.35, .09, s * 1.55, 1.42, 1.25, ME, 0, s * .72); }
  bx(3.4, .09, 1.0, 0, 1.55, -4.15, AK); bx(.09, 1.45, 1.15, 0, 2.25, -4.25, AK, -.18); bx(.1, .5, 1.0, 0, 2.75, -4.4, KR, -.18);
  // iniş takımı: iki ana teker, burun tekeri
  for (const s of [-1, 1]) { bx(.08, .8, .14, s * .95, .55, .85, GR, 0, s * -.55); C(new T.CylinderGeometry(.3, .3, .18, 14).rotateZ(PI / 2).translate(s * 1.3, .3, .85), SI); }
  bx(.07, .7, .07, 0, .6, 3.2, GR); C(new T.CylinderGeometry(.24, .24, .14, 12).rotateZ(PI / 2).translate(0, .24, 3.2), SI);
  // kabinin içi: koltuklar, panel
  for (const [x, z] of [[.33, .75], [-.33, .75], [.33, -.25], [-.33, -.25]]) { bx(.46, .1, .46, x, 1.05, z, GR); bx(.46, .62, .1, x, 1.38, z - .22, GR); } bx(1.1, .32, .25, 0, 1.45, 1.95, SI);
  const g = mergeGeometries(L); g.computeVertexNormals();
  // camlar: ön ve yan pencereler, tek ağ
  const cm = mergeGeometries([new T.BoxGeometry(1.15, .55, .05).rotateX(-.55).translate(0, 1.72, 2.2), new T.BoxGeometry(1.26, .48, 1.9).translate(0, 1.66, .95)].map(q => { q = q.toNonIndexed(); q.deleteAttribute('uv'); return q; }));
  const pv = new T.BoxGeometry(.09, 1.9, .12), pg = new T.CylinderGeometry(.13, .16, .3, 10).rotateX(PI / 2);
  // kuyrukta bayrak, gövdede tescil
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#e30a17'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#fff'; x.beginPath(); x.arc(100, 64, 34, 0, 7); x.fill(); x.fillStyle = '#e30a17'; x.beginPath(); x.arc(110, 64, 27, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 15, a = i * PI / 5; x.lineTo(150 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill();
  const bt = new T.CanvasTexture(cv); bt.colorSpace = T.SRGBColorSpace;
  const cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 64; const y = cv2.getContext('2d'); y.fillStyle = '#d9d9d6'; y.fillRect(0, 0, 256, 64); y.fillStyle = '#1a1c1e'; y.font = '700 44px "Barlow Condensed", sans-serif'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText('TC-KTL', 128, 34); const tt = new T.CanvasTexture(cv2); tt.colorSpace = T.SRGBColorSpace;
  return KG = { g, cm, pv, pg, bt, tt, m: new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .15 }), mc: new T.MeshStandardMaterial({ color: 0x1a2630, roughness: .08, metalness: .6, transparent: true, opacity: .55 }), mp: new T.MeshStandardMaterial({ color: 0x151515, roughness: .6 }), mb: new T.MeshStandardMaterial({ map: bt, roughness: .6 }), mt: new T.MeshStandardMaterial({ map: tt, roughness: .6 }) };
}
function kartal() {
  const k = kartalAg(), o = new T.Group(), b = new T.Mesh(k.g, k.m); b.castShadow = b.receiveShadow = true; const c = new T.Mesh(k.cm, k.mc); c.renderOrder = 3; const p = new T.Group(); p.position.set(0, 1.15, 4.18); const kol = new T.Mesh(k.pv, k.mp), gob = new T.Mesh(k.pg, k.mp); p.add(kol, gob);
  const pd = new T.Mesh(new T.CircleGeometry(.95, 24), new T.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0, depthWrite: false })); pd.position.set(0, 1.15, 4.2); pd.renderOrder = 4;
  o.add(b, c, p, pd); for (const s of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(.75, .38), k.mb); f.position.set(s * .065, 2.32, -4.3); f.rotation.y = s * PI / 2; const r = new T.Mesh(new T.PlaneGeometry(1.4, .34), k.mt); r.position.set(s * .62, 1.25, -.95); r.rotation.y = s * PI / 2; o.add(f, r); }
  return { o, w: 0, a: 0, tick(dt, hiz) { this.w += (hiz - this.w) * Math.min(1, dt * 1.2); this.a += this.w * 52 * dt; p.rotation.z = this.a % (PI * 2); kol.visible = this.w < .55; pd.material.opacity = cl((this.w - .3) * 1.2, 0, .32); }, goster() {} };
}
// patlamış taşıt: kararmış gövde parçası
let EG = null; const enkazAg = () => EG ??= (() => { const L = [[2.2, 1.2, 6, 0, .7, .5], [1.2, .9, 5, 0, .9, -4.5], [.4, 1.4, 1.2, 0, 1.6, -7], [6.5, .12, .5, .3, 2.2, .4]].map(([w, h, d, x, y, z], i) => new T.BoxGeometry(w, h, d).rotateY(i * .21).rotateZ(i === 3 ? .35 : 0).translate(x, y, z)); return [mergeGeometries(L), new T.MeshStandardMaterial({ color: 0x141312, roughness: .95 })]; })();

// ================= KURULUM =================
export function temizle() { for (const v of U.l) v.m.o.parent?.remove(v.m.o); U.l = []; U.ben = null; U.pr = null; for (const o of U.prO.values()) o.parent?.remove(o); U.prO.clear(); U.kanop?.parent?.remove(U.kanop); U.tus.y = U.tus.a = 0; }
// L.ucus: [tür, x, z, y, yön] hava üssünden ve gemiden; dağdaki iki Gökbey burada aranır (herkeste aynı)
export function kur(L) {
  temizle(); if (!L || L.id !== 'konya') return; const l = (L.ucus || []).slice(); for (const p of saklaYer(L)) l.push(['gokbey', p.x, p.z, null, p.a]);
  l.forEach(([t, x, z, y, a], k) => { if (!TUR[t]) return; const P = TUR[t], m = t === 'atak' ? taarruz(0) : t === 'gokbey' ? helYeni(0) : kartal(); m.o.rotation.order = 'YXZ'; B.ekle(m.o); const g = yerY(x, z); const v = { i: 900 + k, t, m, P, x, z, y: y ?? g, h: a || 0, pit: 0, rol: 0, v: 0, vy: 0, th: 0, rp: 0, hp: P.can, ol: 0, hav: 0, buf: null, bosT: 0 }; v.y = Math.max(v.y, g); yerlestir(v); U.l.push(v); });
  for (const v of U.l) { const p = B.N.kv?.get?.('ucp' + v.i); if (p) patla(v, 1); else { const q = B.N.kv?.get?.('uca' + v.i); if (q) gel(q); } }
}
// askeri bölgenin çevresindeki en yüksek iki düz tepe
function saklaYer(L) {
  const yer = L.ter?.yer0, X0 = L.ter?.x0, Z0 = L.ter?.z0, X1 = L.ter?.x1, Z1 = L.ter?.z1; if (!yer || !L.inis) return []; const cx = (X0 + X1) / 2 + (X1 - X0) * .17, cz = (Z0 + Z1) / 2 - (Z1 - Z0) * .3, r = 1700, c = [];
  for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) { const x = cl(cx + (i / 25 - .5) * 2 * r, X0 + 150, X1 - 150), z = cl(cz + (j / 25 - .5) * 2 * r, Z0 + 150, Z1 - 150); c.push([yer(x, z), x, z]); }
  c.sort((a, b) => b[0] - a[0]); const o = []; for (const [, x, z] of c) { if (o.length >= 2) break; if (o.some(p => hyp(p.x - x, p.z - z) < 700)) continue; let q = null; try { q = L.inis(x, z); } catch { q = null; } if (q && hyp(q.x - x, q.z - z) < 350 && !(L.derin?.(q.x, q.z) > .05) && !o.some(p => hyp(p.x - q.x, p.z - q.z) < 500)) o.push({ x: q.x, z: q.z, a: (x * 7.31 + z * 3.17) % (2 * PI) }); }
  return o;
}
const yerY = (x, z) => { const L = G().map.L, g = L.ter?.gy ? L.ter.gy(x, z) : G().W.gy(x, z), d = L.derin?.(x, z) || 0; return d > .3 ? g + d : g; };
const suda = (x, z) => (G().map.L.derin?.(x, z) || 0) > .6;
function yerlestir(v) { const o = v.m.o; o.position.set(v.x, v.y, v.z); o.rotation.set(v.pit, v.h, v.rol); o.updateMatrixWorld(true); }

// ================= KOLTUK =================
const kim = v => { const s = new Map(); for (const p of B.N.peers?.values?.() || []) { const a = p.raw?.uc; if (Array.isArray(a) && !p.idle && !p.down && a[0] === v.i) s.set(Math.round(sayi(a[8], 0, 4)), p); } return s; };
export const surucuVar = v => (U.ben?.v === v && U.ben.k === 0) || kim(v).has(0);
function bin(v) { const Pl = G().P, s = kim(v), n = v.P.koltuk.length; if (B.N.pvp) for (const p of s.values()) if (!B.N.dost?.(p)) return X().amm('İçeride düşman var'); let k = -1; for (let i = 0; i < n; i++) if (!s.has(i)) { k = i; break; } if (k < 0) return X().amm(`${v.P.ad} dolu`); U.ben = { v, k }; Pl.ucs = U.ben; Pl.near = null; Pl.crouch = false; Pl.rl = null; Pl.yaw = Pl.cy = v.h + PI; Pl.pitch = Pl.cp = -.05; B.Snd.play('door', { g: .6, r: 1.15 }); X().legs?.(false); X().amm(k === 0 ? `${v.P.ad}: ${v.P.hel ? 'Boşluk yüksel, Z alçal, ileri git, sağa sola dön' : 'ileri gaz, geri gaz kes, 27 m/sn üstünde Boşluk ile kalk, Z burun aşağı'}${X().touch ? '. Telefonda zıpla düğmesi yükselir, yat düğmesi alçalır' : ''}` : `${v.P.ad}: yolcu koltuğu${X().touch ? '' : '   (C koltuk değiştir)'}`); }
export function koltukGec() { const b = U.ben; if (!b) return false; const s = kim(b.v), n = b.v.P.koltuk.length; for (let j = 1; j < n; j++) { const i = (b.k + j) % n; if (s.has(i)) continue; b.k = i; B.Snd.cloth(.3); X().amm(i === 0 ? 'Pilot koltuğu' : 'Yolcu koltuğu'); return true; } X().amm('Boş koltuk yok'); return true; }
// 1 Oca: ekip helikopterinden atlayan da aynı paraşütle iner
export function paraBasla(x, y, z, vx, vz) { const Pl = G().P; Pl.pos.set(x, y, z); Pl.vx = Pl.vz = 0; U.pr = { t: 0, vy: 0, vx, vz, ac: 0 }; Pl.para = U.pr; B.Snd.cloth(.5); B.Snd.burst?.(900, 3, .3, .3); X().amm('Atladın. Paraşüt birazdan açılır, ileri geri ve sağ sol ile yön ver'); }
function in_(zor) {
  const Pl = G().P, b = U.ben; if (!b) return; const v = b.v, alt = v.y - yerY(v.x, v.z); U.ben = null; Pl.ucs = null; if (b.k === 0) { U.sonS = { v, t: G().t }; if (!v.hav) duyur(v); }
  if (alt > 8 && !zor) { // paraşüt
    v.m.o.localToWorld(t1.set(v.P.hel ? -1.6 : -1.3, .6, 0)); Pl.pos.set(t1.x, t1.y, t1.z); U.pr = { t: 0, vy: Math.min(0, v.vy), vx: Math.sin(v.h) * v.v * .6, vz: Math.cos(v.h) * v.v * .6, ac: 0 }; Pl.para = U.pr; B.Snd.cloth(.5); B.Snd.burst?.(900, 3, .3, .3); X().amm('Atladın. Paraşüt birazdan açılır, ileri geri ve sağ sol ile yön ver'); return;
  }
  v.m.o.localToWorld(t1.set(v.P.hel ? 2.2 : 1.9, 0, .4)); let q = new V3(t1.x, 0, t1.z); const W = G().W; try { const c = W.pos(W.cell(t1.x, t1.z)); if (c && hyp(c.x - t1.x, c.z - t1.z) < 3) q = c; } catch { /* */ } q.y = Math.max(yerY(q.x, q.z), q.y || 0); Pl.pos.copy(q); Pl.eyeY = 1.3; Pl.vx = Pl.vz = 0; G().trail = []; B.Snd.play('door', { g: .6, r: 1 }); X().legs?.(true);
  if (alt > 2) X().hurt?.(Math.round(alt * alt * .9), Pl.yaw + PI); else if (Math.abs(v.v) > 4) X().hurt?.(Math.round((Math.abs(v.v) - 3) ** 2 * .6), Pl.yaw + PI);
}
// park edilen ya da düşen taşıtın son yeri herkese gider
const duyur = v => { if (B.online()) B.olay({ t: 'uca', i: v.i, p: [R(v.x), R(v.y), R(v.z)], h: R(angd(v.h)) }, 'uca' + v.i); };
export function gel(d) { const v = U.l.find(q => q.i === (d.i | 0)); if (!v) return; if (d.t === 'ucp') return patla(v, 1); if (v.ol || surucuVar(v) || !Array.isArray(d.p)) return; v.x = sayi(d.p[0], -6e5, 6e5) / 100; v.y = sayi(d.p[1], -1e4, 1e5) / 100; v.z = sayi(d.p[2], -6e5, 6e5) / 100; v.h = sayi(d.h, -1e3, 1e3) / 100; v.v = v.vy = 0; v.hav = 0; v.y = Math.max(v.y, yerY(v.x, v.z)); yerlestir(v); }

// ================= UÇUŞ =================
function uc(v, dt, mx, my, yu, al) {
  const P = v.P, L = G().map.L, g0 = yerY(v.x, v.z); let alt = v.y - g0; const canli = v.hp > 0; v.hav = alt > .35 ? 1 : 0;
  if (P.hel) {
    v.rp = cl(v.rp + (canli && yu !== null ? dt / 4.5 : -dt / 7), 0, 1); const hazir = v.rp > .85;
    let ty; if (hazir) ty = yu ? P.tir : al ? (alt < 6 ? -2.2 : -P.tir * .85) : 0; else ty = v.hav ? -14 : 0;
    v.vy = hazir ? ez(v.vy, ty, 2.0, dt) : v.vy - 9.8 * (1 - v.rp) * dt; if (!v.hav && v.vy < 0 && hazir) v.vy = 0;
    const tv = v.hav && hazir ? (my > 0 ? my * P.hiz : my * P.hiz * .3) : 0; v.v = ez(v.v, tv, v.hav ? .7 : 3, dt);
    v.h -= mx * (v.hav ? 1.05 : hazir ? .35 : 0) * dt; v.pit = ez(v.pit, v.hav ? my * .2 - (tv - v.v) * .004 : 0, 3, dt); v.rol = ez(v.rol, v.hav ? mx * .3 * Math.min(1, Math.abs(v.v) / 15 + .3) : 0, 3, dt);
  } else {
    if (canli && yu !== null) { if (my > .2) v.th = Math.min(1, v.th + dt * .45); else if (my < -.2) v.th = Math.max(0, v.th - dt * .6); } else v.th = Math.max(0, v.th - dt * .5); v.rp = ez(v.rp, v.th > .02 ? .35 + v.th * .65 : 0, 1.5, dt);
    const dr = .0019 * v.v * v.v + (v.hav ? 0 : .35 + (al ? 4 : 0)); v.v = Math.max(0, v.v + (v.th * 7.5 - dr + (v.hav ? Math.sin(v.pit) * 9.8 * .55 : 0)) * dt);
    if (!v.hav) { v.h -= mx * .55 * Math.min(1, v.v / 6) * dt; v.rol = ez(v.rol, 0, 4, dt); v.pit = ez(v.pit, yu && v.v > P.kalk ? -.16 : 0, 2.5, dt); v.vy = yu && v.v > P.kalk ? 2.5 : 0; }
    else { v.pit = ez(v.pit, yu ? -.24 : al ? .22 : 0, 1.6, dt); v.rol = ez(v.rol, mx * .55, 1.8, dt); v.h -= Math.tan(v.rol) * 9.8 / Math.max(15, v.v) * dt; v.vy = -Math.sin(v.pit) * v.v * .95 - (v.v < 22 ? (22 - v.v) * .7 : 0); }
  }
  const x0 = v.x, z0 = v.z; v.x += Math.sin(v.h) * v.v * dt; v.z += Math.cos(v.h) * v.v * dt; v.y += v.vy * dt;
  /* binaya ya da ağaca çarpma: gövdenin önünden ışın */ if (Math.abs(v.v) > 1.5 && yu !== null) { const l = Math.abs(v.v) * dt + (P.hel ? 2.6 : 1.6), dx = Math.sin(v.h) * Math.sign(v.v), dz = Math.cos(v.h) * Math.sign(v.v); let w = null; try { w = G().W.ray(t2.set(x0, v.y + 1.3, z0), t1.set(dx, 0, dz), l); } catch { w = null; } if (w && w.b && w.b.m !== 'arazi') { const s = Math.abs(v.v); v.x = x0; v.z = z0; v.v *= -.15; const zr = s > 4 ? (s - 4) ** 2 * 6 : 0; if (zr > 0) { v.hp -= zr; B.Snd.play('i_metal', { g: Math.min(2, .5 + zr * .004), r: .55, pos: { x: v.x, y: v.y, z: v.z } }); if (U.ben?.v === v) { G().P.shy -= Math.min(.12, zr * .0006); if (zr > 60) X().hurt?.(Math.round(zr * .1), G().P.yaw + PI); } } } } { const b = L.sinir; if (b) { v.x = cl(v.x, b[0], b[1]); v.z = cl(v.z, b[2], b[3]); } }
  const g1 = yerY(v.x, v.z); v.y = Math.min(v.y, g1 + 520); alt = v.y - g1;
  if (alt < 0) { // yere değdi
    const dus = -v.vy, sert = P.hel ? (dus > 6.5 ? (dus - 6.5) ** 2 * 28 : 0) + (v.hav && Math.abs(v.v) > 14 ? (Math.abs(v.v) - 14) ** 2 * 4 : 0) : (dus > 4.5 ? (dus - 4.5) ** 2 * 50 : 0) + (Math.abs(v.rol) > .35 ? 300 : 0) + (g1 - g0 > 1.2 && v.v > 10 ? v.v * v.v * 2 : 0);
    v.y = g1; if (v.vy < 0) v.vy = 0; if (P.hel) v.v *= .4; if (suda(v.x, v.z)) { v.hp = 0; X().amm?.(`${P.ad} suya düştü`); } else if (sert > 0) { v.hp -= sert; B.Snd.play('i_metal', { g: Math.min(2, .4 + sert * .004), r: .5, pos: { x: v.x, y: v.y, z: v.z } }); if (U.ben?.v === v) { G().P.shy -= Math.min(.1, sert * .0005); if (sert > 40) X().hurt?.(Math.round(sert * .12), G().P.yaw + PI); } }
    v.hav = 0;
  }
  if (!v.hav) { v.pit = ez(v.pit, 0, 4, dt); if (P.hel) v.rol = ez(v.rol, 0, 4, dt); }
  yerlestir(v); v.m.tick(dt, v.rp);
}
function patla(v, sessiz) {
  if (v.ol) return; v.ol = 1; v.hp = 0; v.rp = 0; v.v = v.vy = 0; v.m.tick(1, 0); for (const c of v.m.o.children) c.visible = false; const [g, m] = enkazAg(), w = new T.Mesh(g, m); w.castShadow = true; w.scale.setScalar(v.t === 'kartal' ? .7 : 1); v.m.o.add(w); v.y = yerY(v.x, v.z); v.pit = .06; v.rol = .28; yerlestir(v);
  if (!sessiz) { X().boom?.(new V3(v.x, v.y + 1, v.z), undefined, undefined, undefined, 2.2); if (B.online()) B.olay({ t: 'ucp', i: v.i }, 'ucp' + v.i); }
  if (U.ben?.v === v) { const Pl = G().P; U.ben = null; Pl.ucs = null; X().hurt?.(260, Pl.yaw + PI); }
}

// ================= HER KARE =================
export function her(dt) {
  const Gm = G(); if (!Gm || !U.l.length) return; const Pl = Gm.P, ben = U.ben, cam = (X().cam || Gm.cam)?.position;
  for (const v of U.l) {
    if (cam) { const d = hyp(v.x - cam.x, v.z - cam.z); v.m.o.visible = d < 1800; if (v.m.o.visible) v.m.goster(d); }
    if (v.ol) continue;
    if (ben?.v === v && ben.k === 0 && !Pl.dead) { const yu = !!U.tus.y, al = !!U.tus.a; uc(v, dt, U.mx || 0, U.my || 0, yu, al); }
    else { const s = kim(v), p = s.get(0); if (p) { const a = p.raw.uc; v.buf = { x: sayi(a[1], -6e7, 6e7) / 100, y: sayi(a[2], -1e6, 1e7) / 100, z: sayi(a[3], -6e7, 6e7) / 100, h: sayi(a[4], -1e3, 1e3) / 100, pit: sayi(a[5], -400, 400) / 100, rol: sayi(a[6], -400, 400) / 100, v: sayi(a[7], -2e3, 2e3) / 10, rp: sayi(a[10], 0, 100) / 100 }; const b = v.buf, f = hyp(b.x - v.x, b.z - v.z) > 40 ? 1 : 1 - Math.exp(-dt * 6); v.x += (b.x + Math.sin(b.h) * b.v * .1 - v.x) * f; v.z += (b.z + Math.cos(b.h) * b.v * .1 - v.z) * f; v.y += (b.y - v.y) * f; v.h += angd(b.h - v.h) * f; v.pit += (b.pit - v.pit) * f; v.rol += (b.rol - v.rol) * f; v.rp = b.rp; v.v = b.v; v.hav = v.y - yerY(v.x, v.z) > .35 ? 1 : 0; const hp = sayi(a[9], 0, 5e3, v.hp); v.hp = Math.min(v.hp, hp); yerlestir(v); v.m.tick(dt, v.rp); }
      else if (v.hav || v.rp > .01 || Math.abs(v.v) > .1) uc(v, dt, 0, 0, null, false); }
    if (v.hp <= 0) { const sur = (ben?.v === v && ben.k === 0) || (!surucuVar(v)); if (sur) patla(v); }
  }
  // ses: en yakın çalışan taşıt
  let en = null, ed = 1e9; for (const v of U.l) if (!v.ol && v.rp > .05) { const d = cam ? hyp(v.x - cam.x, v.y - cam.y, v.z - cam.z) : 0; if (d < ed) { ed = d; en = v; } } if (en && ed < 900) { U.ses = 1; B.Snd.rotor?.(Math.min(1, en.rp * (U.ben?.v === en ? 1 : cl(1 - ed / 900, 0, 1)))); } else if (U.ses) { U.ses = 0; if (!Pl.heli) B.Snd.rotor?.(0); } /* ekibin helikopteri kendi sesini sürer */
  parasutCiz(dt);
}
// mermi: gövde kutusuna gelen ışın. Dönen: { t, p, v }
const KUT = { hel: [[-1.15, .3, -5.6, 1.15, 3.3, 4.6]], kartal: [[-.72, .45, -4.6, .72, 2.1, 4.3], [-5.5, 1.92, .2, 5.5, 2.14, 1.8]] }, MI = new T.Matrix4();
export function isin(o, d, mx) { let b = null; for (const v of U.l) { if (v.ol) continue; const dx = v.x - o.x, dz = v.z - o.z; if (dx * dx + dz * dz > (mx + 9) ** 2) continue; MI.copy(v.m.o.matrixWorld).invert(); const lo = t1.copy(o).applyMatrix4(MI), ld = t2.copy(d).transformDirection(MI); for (const k of KUT[v.P.hel ? 'hel' : 'kartal']) { let a = 0, c = b ? b.t : mx, ok = 1; for (let i = 0; i < 3 && ok; i++) { const O = lo.getComponent(i), D = ld.getComponent(i); if (Math.abs(D) < 1e-7) { if (O < k[i] || O > k[i + 3]) ok = 0; continue; } let p = (k[i] - O) / D, q = (k[i + 3] - O) / D; if (p > q) [p, q] = [q, p]; a = Math.max(a, p); c = Math.min(c, q); if (a > c) ok = 0; } if (ok && a > 0) b = { t: a, p: o.clone().addScaledVector(d, a), v }; } } return b; }
// mermi isabeti: pilot sende ise can düşer, değilse pilota gider; pilotu yoksa herkes düşürür
export function vur(h, dmg) { const v = h.v; if (!v || v.ol) return; B.Snd.play('i_metal', { g: .7, r: 1.3, pos: h.p }); const d = Math.max(1, Math.round(dmg * (v.P.hel ? .5 : .8))); if ((U.ben?.v === v && U.ben.k === 0) || !surucuVar(v)) v.hp -= d; if (B.online()) B.olay({ t: 'ucv', i: v.i, d }); }
export function vurGel(d) { const v = U.l.find(q => q.i === (d.i | 0)); if (!v || v.ol) return; const n = sayi(d.d, 0, 400); if ((U.ben?.v === v && U.ben.k === 0) || !surucuVar(v)) v.hp -= n; }
// oyuncuyu koltukta ya da paraşütte tutar; true dönerse yürüme hesabı yapılmaz
export function tasi(dt, mx, my) {
  const Pl = G().P; U.mx = mx; U.my = my; Pl.paraMx = mx; if (Pl.dead) { if (U.ben) { const b = U.ben; U.ben = null; Pl.ucs = null; if (b.k === 0) U.sonS = { v: b.v, t: G().t }; } if (U.pr) { U.pr = null; Pl.para = null; } return false; }
  const b = U.ben; if (b) { const v = b.v; if (v.ol) { U.ben = null; Pl.ucs = null; return false; } const s = v.P.koltuk[b.k] || v.P.koltuk[0]; v.m.o.localToWorld(t1.set(s[0], s[1], s[2])); Pl.eyT = 1.2; Pl.eyeY = 1.2; Pl.pos.set(t1.x, t1.y - 1.2, t1.z); Pl.vx = Pl.vz = 0; const dh = angd(v.h - (b.h0 ?? v.h)); b.h0 = v.h; Pl.yaw += dh; Pl.cy += dh; if (v.rp > .5) { Pl.shy += Math.sin(G().t * 71) * .0004 * v.rp; Pl.shx += Math.sin(G().t * 57) * .00035 * v.rp; } return true; }
  const p = U.pr; if (p) { const W = G().W; p.t += dt; if (p.t > 1.3 && !p.ac) { p.ac = 1; B.Snd.cloth(.7); B.Snd.burst?.(260, 1, .35, .5); Pl.shy -= .05; }
    if (p.ac) { const yk = Pl.pos.y - yerY(Pl.pos.x, Pl.pos.z), fl = yk < 4 && my > .3 ? .45 : 1; /* 1 Oca: yere yakınken ileri basılıysa süzülme yavaşlar (yumuşak iniş); hafif rüzgâr yana sürükler */ p.vy = ez(p.vy, -5.2 * fl, 2.2, dt); p.vx += .35 * dt; p.vz += .12 * dt; const f = [-Math.sin(Pl.yaw), -Math.cos(Pl.yaw)], r = [Math.cos(Pl.yaw), -Math.sin(Pl.yaw)], h = 6.5; p.vx = ez(p.vx, (f[0] * Math.max(0, my) * 1.3 + f[0] * .35 + r[0] * mx) * h, 1.3, dt); p.vz = ez(p.vz, (f[1] * Math.max(0, my) * 1.3 + f[1] * .35 + r[1] * mx) * h, 1.3, dt); }
    else { p.vy = Math.max(-48, p.vy - 9.8 * dt); p.vx *= 1 - dt * .4; p.vz *= 1 - dt * .4; }
    Pl.pos.x += p.vx * dt; Pl.pos.z += p.vz * dt; Pl.pos.y += p.vy * dt; Pl.eyeY = 1.3; Pl.vx = Pl.vz = 0; let g = yerY(Pl.pos.x, Pl.pos.z); try { g = Math.max(g, W.gy(Pl.pos.x, Pl.pos.z)); } catch { /* */ }
    if (Pl.pos.y <= g) { Pl.pos.y = g; if (p.ac) U.cok = { t: G().t, y: g }; U.pr = null; Pl.para = null; G().trail = []; B.Snd.cloth(.45); B.Snd.step?.({ g: .7 }); X().legs?.(true); if (!p.ac && p.vy < -9) X().hurt?.(Math.round((-p.vy - 9) ** 2 * 1.4), Pl.yaw + PI); else X().amm('Yere indin'); }
    return true; }
  return false;
}
// eylem düğmesi: bin, in, paraşütle atla
export function tick() {
  const Pl = G().P; if (U.pr) { Pl.near = null; return true; }
  const b = U.ben; if (b) { const v = b.v, alt = v.y - yerY(v.x, v.z); Pl.near = { hik: () => in_() }; B.$('bE').textContent = (alt > 8 ? 'Paraşütle atla' : alt > 2 ? 'Aşağı atla' : `${v.P.hel ? 'Helikopterden' : 'Uçaktan'} in`) + X().tus; return true; }
  if (Pl.near || Pl.arac || Pl.heli) return false;
  for (const v of U.l) { if (v.ol || v.hav || Math.abs(v.v) > 3) continue; const dx = Pl.pos.x - v.x, dz = Pl.pos.z - v.z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9 || Math.abs(Pl.pos.y - v.y) > 2.5) continue; const s = Math.sin(v.h), c = Math.cos(v.h), lx = Math.abs(dx * c - dz * s), lz = dx * s + dz * c; if (lx < (v.P.hel ? 2.2 : 1.9) && lz > -2.2 && lz < 3.2) { Pl.near = { hik: () => bin(v) }; B.$('bE').textContent = (surucuVar(v) ? 'Yanına bin' : `${v.P.ad}: bin`) + X().tus; return true; } }
  return false;
}
// yükselme ve alçalma tuşları; pilot değilse false
export function tus(k, d) { const b = U.ben; if (!b || b.k !== 0) return false; U.tus[k] = d ? 1 : 0; return true; }
export const pilot = () => !!U.ben && U.ben.k === 0;
export const icinde = () => !!U.ben || !!U.pr;
/* 1 Oca: iç (kokpit) ve dış (arkadan) kamera. V tuşu ya da telefonda şarjör düğmesi değiştirir; geçiş yumuşaktır, kumanda iki görünümde aynıdır. Yalnız bu oyuncunun ekranını değiştirir, başkasına gitmez */
U.dis = 0; U.disK = 0;
export function kameraGec() { if (!U.ben) return false; U.dis = U.dis ? 0 : 1; X().amm(U.dis ? 'Dış kamera' : 'Kokpit kamerası'); B.Snd.cloth?.(.15); return true; }
export function kamera(cam, dt) { const hedef = U.ben ? U.dis : 0; U.disK += (hedef - U.disK) * Math.min(1, dt * 4.5); if (U.disK < .003 || !U.ben) return; const v = U.ben.v, k = U.disK * U.disK * (3 - 2 * U.disK), m = v.P.boy * 1.05 + 5, d = t2.set(0, 0, -1).applyQuaternion(cam.quaternion);
  cam.position.x -= d.x * m * k; cam.position.z -= d.z * m * k; cam.position.y += (2.6 - d.y * m) * k; let g = yerY(cam.position.x, cam.position.z); try { g = Math.max(g, G().W.gy(cam.position.x, cam.position.z)); } catch { /* */ } if (cam.position.y < g + 1.2) cam.position.y = g + 1.2; cam.updateMatrixWorld(true); }
// odaya giden: koltuktaysa taşıtın durumu, paraşütteyse yeri
export function pay() {
  const Pl = G().P, b = U.ben, s = U.sonS, o = { uc: null, pr: null }; const v = b?.v || (s && G().t - s.t < 3 ? s.v : null);
  if (v) o.uc = [v.i, R(v.x), R(v.y), R(v.z), R(angd(v.h)), R(v.pit), R(v.rol), Math.round(v.v * 10), b ? b.k : 0, Math.max(0, Math.round(v.hp)), Math.round(v.rp * 100)];
  if (U.pr && Pl) o.pr = [R(Pl.pos.x), R(Pl.pos.y), R(Pl.pos.z), U.pr.ac ? 1 : 0, R(angd(Pl.yaw))]; return o;
}
export function hud(add) { const b = U.ben; if (b) { const v = b.v, alt = Math.max(0, v.y - yerY(v.x, v.z)); add(`${v.P.ad}  ${Math.round(Math.abs(v.v) * 3.6)} km/sa  yerden ${Math.round(alt)} m${v.P.hel ? '' : `  gaz %${Math.round(v.th * 100)}`}${v.hp < v.P.can * .4 ? '  hasarlı' : ''}`); if (!(U.kamI > 2)) { U.kamI = (U.kamI || 0) + 1 / 600; add(X().touch ? 'Kamera: şarjör düğmesi' : 'Kamera: V'); } } else if (U.pr) add(U.pr.ac ? 'Paraşüt açık' : 'Serbest düşüş'); }
// başka oyuncu koltukta ya da paraşütte: onu oraya oturtur; true dönerse olağan güncelleme yapılmaz
export function yolcu(e, dt) {
  const a = e.net?.raw?.uc, pr = e.net?.raw?.pr; if (Array.isArray(a) && !e.net.down) { const v = U.l.find(q => q.i === a[0]); const k = Math.round(sayi(a[8], 0, 4)); if (v && !v.ol && v.P.koltuk[k] && G().t - (e.net.bosT || 0) > 0) { const s = v.P.koltuk[k]; v.m.o.localToWorld(t1.set(s[0], s[1] - .72, s[2])); e.vis = true; e.o.visible = true; B.oturt(e, dt, t1.x, t1.y, t1.z, v.h, 0); e.ucO = 1; return true; } }
  if (Array.isArray(pr) && !e.net.down) { const x = sayi(pr[0], -6e7, 6e7) / 100, y = sayi(pr[1], -1e6, 1e7) / 100, z = sayi(pr[2], -6e7, 6e7) / 100, yw = sayi(pr[4], -1e3, 1e3) / 100; e.vis = true; e.o.visible = true; B.oturt(e, dt, x, y + .5, z, yw + PI, 0); e.ucO = 1; let c = U.prO.get(e); if (!c) { c = kanopi(); U.prO.set(e, c); B.ekle(c); } const ac = pr[3] === 1, tt = G().t; if (ac && !c.acT) c.acT = tt; if (!ac) c.acT = 0; c.visible = ac; c.position.set(x, y + 1.3, z); const dy = angd(yw - (c.yw0 ?? yw)); c.yw0 = yw; c.yat = (c.yat || 0) + (cl(dy / Math.max(dt, .016) * .35, -.35, .35) - (c.yat || 0)) * .1; c.rotation.y = yw; kanopAyar(c, tt - (c.acT || tt), ac, -c.yat, tt * 1.3 + x * .01); return true; }
  if (e.ucO) { e.ucO = 0; B.kaldir(e); const c = U.prO.get(e); if (c) c.visible = false; } return false;
}
// paraşüt: kubbe ve ipler, tek çizim
let KP = null; function kanopi() {
  KP ??= (() => { const g = new T.SphereGeometry(4.2, 18, 6, 0, PI * 2, 0, PI * .42).scale(1, .45, 1.35).translate(0, 4.2, 0), n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = g.attributes.position.getX(i), z = g.attributes.position.getZ(i), k = (Math.floor((Math.atan2(z, x) + PI) / (PI / 6)) % 2) ? [.30, .33, .20] : [.42, .40, .27]; c.set(k, i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, x = Math.cos(a) * 3.85, z = Math.sin(a) * 3.85 * 1.35; p.push(x, 4.1 + 1.85 * .45 * 0, z, 0, .2, 0); } const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return [g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9 }), lg, new T.LineBasicMaterial({ color: 0x222018 })]; })();
  const o = new T.Group(), m = new T.Mesh(KP[0], KP[1]); m.castShadow = true; o.add(m, new T.LineSegments(KP[2], KP[3])); o.visible = false; return o;
}
/* 1 Oca: kanopi açılırken şişer, dönüşte o yana yatar, rüzgârda hafif salınır; inince yere çöker */
function kanopAyar(c, t, ac, yat, sal) { const k = ac ? Math.min(1, t / .8) : 0, e = 1 - (1 - k) ** 3; c.scale.set(.2 + .8 * e, .12 + .88 * e, .2 + .8 * e); c.rotation.z = yat + Math.sin(sal) * .05; c.rotation.x = Math.sin(sal * .7 + 1) * .04; }
function parasutCiz() { const Pl = G().P, p = U.pr, t = G().t; if (!p) { const c = U.kanop; if (c?.visible && U.cok) { const k = (t - U.cok.t) / 1.4; if (k >= 1) { c.visible = false; U.cok = null; } else { c.position.y = U.cok.y + 1.3 - k * 2.6; c.scale.y = Math.max(.05, 1 - k); c.rotation.z = k * .9; } } else if (c) c.visible = false; return; }
  if (!U.kanop) { U.kanop = kanopi(); B.ekle(U.kanop); } const c = U.kanop; c.visible = !!p.ac; if (p.ac && !p.acT) p.acT = t; c.position.set(Pl.pos.x, Pl.pos.y + 1.3, Pl.pos.z); c.rotation.y = Pl.yaw; p.yat = (p.yat || 0) + ((U.mx || 0) * .32 - (p.yat || 0)) * .08; kanopAyar(c, t - (p.acT || t), p.ac, -p.yat, t * 1.3); U.cok = { t: 0, y: Pl.pos.y }; }
