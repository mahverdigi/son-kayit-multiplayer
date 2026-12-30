// Asker pusulası: kapağı açık, kadranı yüzen küçük pusula. Kadrandaki K her zaman kuzeyi (haritada -Z) gösterir.
import * as T from 'three';
import { probeLit } from './gfx.js';
import { gearMat } from './people.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI;
// ---- yön sözleri: 0 kuzey, saat yönünde
export const YON = ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'];
const YONDE = ['kuzeyinde', 'kuzeydoğunda', 'doğunda', 'güneydoğunda', 'güneyinde', 'güneybatında', 'batında', 'kuzeybatında'], YONDEKI = ['kuzeydeki', 'kuzeydoğudaki', 'doğudaki', 'güneydoğudaki', 'güneydeki', 'güneybatıdaki', 'batıdaki', 'kuzeybatıdaki'], KISA = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
export const derece = (dx, dz) => (Math.atan2(dx, -dz) * 180 / PI + 360) % 360, sira = d => Math.round(d / 45) % 8;
export const metre = l => l < 25 ? Math.max(5, Math.round(l / 5) * 5) : Math.round(l / 10) * 10;
// bir yerden ötekini tarif et: "kuzeybatında, yaklaşık 60 metre"
export const tarif = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z; return `${YONDE[sira(derece(dx, dz))]}, yaklaşık ${metre(Math.hypot(dx, dz))} metre`; };
export const doldur = (t, a, b) => { if (!b || !/\{/.test(t)) return t.replace(/\{(de|y|m)\}/g, ''); const dx = b.x - a.x, dz = b.z - a.z, i = sira(derece(dx, dz)); const s = t.replace(/\{de\}/g, YONDEKI[i]).replace(/\{y\}/g, YON[i]).replace(/\{m\}/g, metre(Math.hypot(dx, dz))); return s.replace(/^(\p{L}: )?(\p{Ll})/u, (m, k = '', h) => k + h.toLocaleUpperCase('tr')).replace(/([.!?] )(\p{Ll})/gu, (m, k, h) => k + h.toLocaleUpperCase('tr')); };
export const kisa = d => KISA[sira(d)];
// ---- model: yerel eksende ileri -Z, üst +Y
function kadran(isik) {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), h = n / 2; x.translate(h, h); if (!isik) { x.fillStyle = '#d9d3bd'; x.beginPath(); x.arc(0, 0, h, 0, 7); x.fill(); const g = x.createRadialGradient(0, 0, h * .3, 0, 0, h); g.addColorStop(0, 'rgba(70,55,25,0)'); g.addColorStop(1, 'rgba(70,55,25,.42)'); x.fillStyle = g; x.fill(); } else { x.fillStyle = '#000'; x.fillRect(-h, -h, n, n); }
  const mk = isik ? '#8dffb0' : '#17160f'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (!isik) for (let i = 0; i < 72; i++) { x.save(); x.rotate(i * 5 * PI / 180); x.strokeStyle = mk; x.lineWidth = i % 6 ? (i % 2 ? 2 : 3) : 6; x.beginPath(); x.moveTo(0, -h + 6); x.lineTo(0, -h + (i % 6 ? (i % 2 ? 18 : 26) : 34)); x.stroke(); if (i % 6 === 0 && i % 18) { x.fillStyle = mk; x.font = '600 25px "Barlow Condensed",sans-serif'; x.fillText(String(i * 5), 0, -h + 50); } x.restore(); }
  ['K', 'D', 'G', 'B'].forEach((t, i) => { x.save(); x.rotate(i * PI / 2); x.fillStyle = i ? mk : isik ? mk : '#a81d12'; x.font = `700 ${i ? 84 : 98}px "Barlow Condensed",sans-serif`; x.fillText(t, 0, -h + 86); x.restore(); }); ['KD', 'GD', 'GB', 'KB'].forEach((t, i) => { if (isik) return; x.save(); x.rotate(PI / 4 + i * PI / 2); x.fillStyle = mk; x.font = '600 40px "Barlow Condensed",sans-serif'; x.fillText(t, 0, -h + 92); x.restore(); });
  // ibre: kırmızı uç kuzeyde
  x.fillStyle = isik ? mk : '#b3200f'; x.beginPath(); x.moveTo(0, -h + 138); x.lineTo(17, 0); x.lineTo(-17, 0); x.fill(); if (!isik) { x.fillStyle = '#26251f'; x.beginPath(); x.moveTo(0, h - 138); x.lineTo(17, 0); x.lineTo(-17, 0); x.fill(); x.fillStyle = '#8c7436'; x.beginPath(); x.arc(0, 0, 21, 0, 7); x.fill(); x.fillStyle = '#3a3018'; x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function pusula() {
  const o = new T.Group(), R = .036, cy = (r0, r1, h, y, n = 40, op = false) => new T.CylinderGeometry(r0, r1, h, n, 1, op).translate(0, y, 0), hak = gearMat(0x3d4230, .62, .25), koyu = gearMat(0x15160f, .5, .5), pir = gearMat(0x7d6a3a, .42, .9), ekle = (g, m, p = o) => { const q = new T.Mesh(g, m); p.add(q); return q; };
  const bx = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed(), dg = l => mergeGeometries(l.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; }));
  const g = [cy(R * 1.10, R * 1.02, .012, -.007), new T.LatheGeometry([[R * 1.0, 0], [R * 1.13, 0], [R * 1.13, .007], [R * 1.05, .0095], [R * 1.0, .0095], [R * 1.0, 0]].map(p => new T.Vector2(...p)), 48)]; for (let i = 0; i < 40; i++) g.push(bx(.0022, .006, .0016, 0, .0035, -R * 1.135).rotateY(i / 40 * PI * 2)); g.push(bx(.030, .007, .012, 0, -.004, -R * 1.16), bx(.034, .006, .010, 0, -.005, R * 1.14)); ekle(dg(g), hak);
  // açık kapak: arkada dik durur, ortasında nişan teli
  const k = new T.Group(); k.position.set(0, .001, -R * 1.24); k.rotation.x = -.34; o.add(k); const s = new T.Shape(); s.absarc(0, R * 1.10, R * 1.10, 0, PI * 2); const d = new T.Path(); d.moveTo(-.0035, R * .7); d.lineTo(-.0035, R * 1.75); d.lineTo(.0035, R * 1.75); d.lineTo(.0035, R * .7); s.holes.push(d); ekle(new T.ExtrudeGeometry(s, { depth: .0035, bevelEnabled: true, bevelSize: .0009, bevelThickness: .0009, bevelSegments: 1, curveSegments: 32 }), hak, k); ekle(new T.CylinderGeometry(.0003, .0003, R * 1.06, 5).translate(0, R * 1.22, .0018), koyu, k);
  // başparmak halkası ve menteşe
  ekle(new T.TorusGeometry(.0125, .0021, 8, 24).rotateX(PI / 2).translate(0, -.006, R * 1.48), pir); ekle(new T.CylinderGeometry(.0024, .0024, .03, 10).rotateZ(PI / 2).translate(0, .001, -R * 1.22), pir);
  ekle(new T.CircleGeometry(R * 1.0, 40).rotateX(-PI / 2).translate(0, .0004, 0), koyu);
  const t = kadran(0), e = kadran(1), dm = probeLit(new T.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: new T.Color(.30, .62, .36), emissiveIntensity: 0, roughness: .85, envMapIntensity: .2 })); dm.customProgramCacheKey = () => 'kadran'; const kd = ekle(new T.CircleGeometry(R * .965, 48).rotateX(-PI / 2).translate(0, .0035, 0), dm);
  // sabit nişan çizgisi: önünde ne varsa ona bakıyorsun
  const cz = ekle(dg([bx(.0011, .0008, .0095, 0, .0078, -R * .87), bx(.0050, .0008, .0016, 0, .0078, -R * 1.02)]), new T.MeshBasicMaterial({ color: new T.Color(.9, .75, .25) }));
  const cam = new T.Mesh(new T.CircleGeometry(R * 1.0, 40).rotateX(-PI / 2).translate(0, .0092, 0), new T.MeshStandardMaterial({ color: 0x0a0c0c, roughness: .06, metalness: 0, transparent: true, opacity: .13, envMapIntensity: 1.3, depthWrite: false })); o.add(cam);
  o.traverse(q => { if (q.isMesh) { q.castShadow = false; q.frustumCulled = false; q.renderOrder = -1; } }); cam.renderOrder = 5; let a = 0, v = 0, ilk = true;
  return { o, kd, dm, cz, // yaw: oyuncunun baktığı yön. Kadran sıvı içinde: gecikir, biraz salınır, sonra kuzeye oturur
    tick(dt, yaw, gece, sars = 0) { let h = -yaw - a; h = Math.atan2(Math.sin(h), Math.cos(h)); if (ilk) { a = -yaw + .5; ilk = false; } const n = Math.min(4, Math.ceil(dt / .008)), q = dt / n; for (let i = 0; i < n; i++) { let f = -yaw - a; f = Math.atan2(Math.sin(f), Math.cos(f)); v += (f * 42 - v * 5.2) * q; a += v * q; } v += (Math.random() - .5) * sars * dt * 30; kd.rotation.y = a; kd.rotation.x = v * .006; dm.emissiveIntensity = gece ? .34 : 0; cz.material.color.setRGB(...(gece ? [.10, .30, .16] : [.62, .50, .16])); return a; } };
}
