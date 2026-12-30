// Kule Site'de oynanan şeyler: asansör, yürüyen merdiven, terastaki teleskoplar.
// Asansör: kapı açılır, oyuncu kabine girer, kabin gerçekten yükselir, varınca kapı açılır ve oyuncu dışarı çıkar.
import * as Snd from './sound.js';
import { SITE as S, katY, katAd } from './yapilar.js';
const $ = i => document.getElementById(i), hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), yum = t => t * t * (3 - 2 * t), angd = a => Math.atan2(Math.sin(a), Math.cos(a));
let G = null, X = null, durbun = null, acik = false, yer = null, etT = 0;
export const kur = (g, x, d) => { G = g; X = x; durbun = d; };
export const acikMi = () => acik;
const site = () => G?.map?.L.site;
const kat = (s, y) => { for (const k of [0, 1, 41, 42]) if (Math.abs(y - katY(s.y0, k)) < .7) return k; const k = Math.round((y - s.y0 - S.H2) / S.KY) + 2; return k >= 2 && k <= 41 && Math.abs(y - katY(s.y0, k)) < .7 ? k : -1; };
// ---- kat seçme ekranı
export function panel(on, k0 = -1) {
  const e = $('asn'); if (!on) { if (!acik) return; acik = false; e.hidden = true; if (G.state === 'play' && !X.touch) X.lock(); return; }
  const P = G.P; acik = true; yer = P.pos.clone(); if (!X.touch && document.pointerLockElement) { G.locked = false; document.exitPointerLock(); }
  const b = (k, t, c = '') => `<button data-k="${k}" class="${c}"${k === k0 ? ' disabled' : ''}>${t}</button>`; let h = '<div class="bk">' + [[42, 'Seyir terası'], [41, 'Kule Restoran'], [1, 'Alışveriş merkezi 1. kat'], [0, 'Alışveriş merkezi zemin']].map(([k, t]) => b(k, `<b>${k || 'Z'}</b>${t}`)).join('') + '</div><div class="kk">'; for (let k = 2; k <= 40; k++) h += b(k, k); e.firstElementChild.innerHTML = '<p>Kat seç</p>' + h + '</div>'; e.hidden = false; Snd.ui(0);
  e.onclick = q => { const t = q.target.closest('button'); if (!t) { if (q.target === e) panel(false); return; } const k = +t.dataset.k; panel(false); bin(k0, k); };
}
function bin(k0, k1) {
  const s = site(), P = G.P; if (!s || k0 < 0 || k0 === k1 || P.dead) return; const y0 = katY(s.y0, k0), y1 = katY(s.y0, k1); P.near = null; P.rl = null; P.crouch = false; $('bC').classList.remove('on');
  P.asn = { f: 0, t: 0, k0, k1, y0, y1, T: clamp(1.8 + Math.abs(y1 - y0) / 25, 2.2, 7.6), a: s.lok(P.pos) }; Object.assign(s.kabin, { ac: 1, y: y0, o: 0, k: k0 }); kapiSes();
}
const kapiSes = () => { Snd.burst(340, 1.2, .8, .16, { f2: 210 }); Snd.tone(74, .8, .05, { f2: 60 }); }, zil = () => { Snd.tone(1175, .7, .13, { type: 'triangle' }); Snd.tone(880, .9, .12, { type: 'triangle', at: .22 }); };
const KU = 2.2, KV = -15.65, CV = -13.15, SR = [.9, 1.05, .9, 0, .9, .95, .8]; // aşama süreleri: aç, gir, kapan, yüksel, aç, çık, kapan
// taşınırken yürüme hesabı yapılmaz: true döner
export function tasi(dt, mx, my) {
  const P = G.P, s = site(); if (!s) return false;
  if (acik && P.dead) panel(false); if (P.tel) { const t = P.tel, d = t.d; if (P.dead || !P.dbn) { P.tel = null; return false; } P.vx = P.vz = 0; if (Math.abs(my) > .3) zum(-my * dt * 340, 1); const f = angd(P.yaw - d.yaw); if (Math.abs(f) > 1.75) P.yaw = d.yaw + Math.sign(f) * 1.75; P.pitch = clamp(P.pitch, -1.1, .9); if ((etT -= dt) <= 0) { etT = .2; etiket(); } return true; }
  const A = P.asn, K = s.kabin; if (!A) return yuruyen(dt, P); if (P.dead) { P.asn = null; K.ac = 0; return false; }
  const koy = (u, v, y) => { const [x, z] = s.yr(u, v); P.pos.set(x, y, z); P.vx = P.vz = 0; }; A.t += dt; const T = A.f === 3 ? A.T : SR[A.f], q = clamp(A.t / T, 0, 1), e = yum(q);
  if (A.f === 0) K.o = e; else if (A.f === 1) { const w = Math.min(1, q * 2), z = Math.max(0, q * 2 - 1); koy(A.a[0] + (KU - A.a[0]) * yum(w), A.a[1] + (-13.6 - A.a[1]) * yum(w) + (KV + 13.6) * yum(z), A.y0); P.yaw += angd(s.a + Math.PI - P.yaw) * (1 - Math.exp(-dt * 5)) * (q > .5 ? 1 : 0); } else if (A.f === 2) { K.o = 1 - e; P.yaw += angd(s.a + Math.PI - P.yaw) * (1 - Math.exp(-dt * 6)); }
  else if (A.f === 3) { const y = A.y0 + (A.y1 - A.y0) * e; K.y = y; K.k = -1; koy(KU, KV, y); P.shx += Math.sin(G.t * 47) * .00006; const k = kat(s, y); if (k !== A.g && k > 0) { A.g = k; X.amm(k + '. kat'); } if ((A.u = (A.u || 0) - dt) <= 0) { A.u = .45; Snd.burst(130, 1.4, .7, .055 + .05 * Math.sin(q * Math.PI)); } } else if (A.f === 4) K.o = e; else if (A.f === 5) koy(KU, KV + (CV - KV) * e, A.y1); else K.o = 1 - e;
  if (q >= 1) { A.f++; A.t = 0; if (A.f === 2 || A.f === 6) kapiSes(); if (A.f === 4) { K.y = A.y1; K.k = A.k1; koy(KU, KV, A.y1); zil(); kapiSes(); X.amm(katAd(A.k1)); } if (A.f === 6) { P.asn = null; s.kapan = { t: 0 }; } }
  return true;
}
// yürüyen merdiven: üstünde duranı taşır, yürüme sürer. Biri çıkar, biri iner.
function yuruyen(dt, P) {
  const s = site(); if (s.kapan) { const k = s.kapan; k.t += dt; s.kabin.o = 1 - yum(clamp(k.t / .8, 0, 1)); if (k.t > .8) { s.kapan = null; s.kabin.ac = 0; } }
  if (hyp(P.pos.x - s.x, P.pos.z - s.z) < 30) for (const m of G.map.L.yuruyen || []) { const dx = P.pos.x - m.x, dz = P.pos.z - m.z, l = dx * m.dx + dz * m.dz, w = dx * -m.dz + dz * m.dx; if (Math.abs(l) > m.l || Math.abs(w) > m.w) continue; const y = m.y0 + (m.y1 - m.y0) * (l + m.l) / (2 * m.l); if (Math.abs(P.pos.y - y) > .6) continue; P.pos.x += m.dx * m.yon * .55 * dt; P.pos.z += m.dz * m.yon * .55 * dt; }
  return false;
}
// ---- teleskop
export function zum(d, yavas) { const t = G?.P?.tel; if (!t) return false; t.f = clamp(t.f * Math.exp(d * (yavas ? .0035 : .0016)), 1.6, 16); return true; }
function etiket() {
  const P = G.P, L = G.map.L, c = Math.cos(P.pitch), dx = -Math.sin(P.yaw) * c, dy = Math.sin(P.pitch), dz = -Math.cos(P.yaw) * c, d = P.tel.d, y0 = site().y42 + 1.6; let ad = 'Gökyüzü'; for (let r = 40; r < 9000; r += Math.max(8, r * .018)) { const x = d.x + dx * r, z = d.z + dz * r; if (y0 + dy * r < L.ter.gy(x, z) + 6) { ad = `${L.yerAdi(x, z)}  ${r < 1000 ? Math.round(r / 10) * 10 + ' m' : (r / 1000).toFixed(1).replace('.', ',') + ' km'}`; break; } }
  const y = ((Math.round(-P.yaw * 180 / Math.PI) % 360) + 360) % 360, yn = ['Kuzey', 'Kuzeydoğu', 'Doğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Batı', 'Kuzeybatı'][Math.round(y / 45) % 8]; $('telY').textContent = `${ad}\n${yn}  ${Math.round(74 / P.tel.f)}x`;
}
// mercekten bakarken pus incelir, bırakınca eski hâline döner
const sis = k => { const f = G?.scene?.fog, x = G?.fx, s = G?.scene?.userData.sis; if (f && s && x) { f.density = x.fog0 = s[0] * k; } };
export const sifirla = () => { panel(false); const s = site(); if (s) { s.kapan = null; Object.assign(s.kabin, { ac: 0, o: 0, k: -1 }); } telBit(); };
export const telBit = () => { if (G?.P?.tel) { G.P.tel = null; sis(1); } $('dur').classList.remove('tel'); $('telB').hidden = true; };
const bak = d => { const P = G.P; P.near = null; durbun(true); P.tel = { d, f: 11 }; sis(.42); P.yaw = P.cy = d.yaw; P.pitch = P.cp = -.12; $('dur').classList.add('tel'); $('telB').hidden = false; etT = 0; X.amm(X.touch ? 'Yaklaştırmak için + düğmesine bas' : 'Yaklaştırmak için tekerleği çevir'); };
// kamera merceğin ucunda durur
export const kamera = cam => { const t = G?.P?.tel; if (!t) return; const d = t.d; cam.position.set(d.x - Math.sin(d.yaw) * .7, site().y42 + 1.62, d.z - Math.cos(d.yaw) * .7); cam.rotation.set(G.P.cp, G.P.cy, 0); };
for (const [i, d] of [['telA', -260], ['telU', 260]]) $(i)?.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); zum(d); });
// ---- yakında ne var: E tuşunun yaptığı iş
export function yakin() {
  const s = site(), P = G.P; if (!s) return false; const ad = (t, f) => { P.near = { hik: f }; $('bE').textContent = t + X.tus; return true; };
  if (P.tel) return ad('Teleskobu bırak', () => { P.near = null; durbun(false); }); if (acik && (P.dead || P.pos.distanceTo(yer) > 1.6)) panel(false); if (P.asn) return true; if (hyp(P.pos.x - s.x, P.pos.z - s.z) > 34) return false;
  const [u, v] = s.lok(P.pos); if (Math.abs(u) < 3.6 && v > -14.45 && v < -12.2) { const k = kat(s, P.pos.y); if (k >= 0) return ad(acik ? 'Vazgeç' : 'Asansöre bin', () => { P.near = null; panel(!acik, k); }); }
  if (Math.abs(P.pos.y - s.y42) < .7) for (const d of s.dur) if (hyp(P.pos.x - d.x, P.pos.z - d.z) < 1.35) return ad('Teleskopla bak', () => bak(d));
  return false;
}
