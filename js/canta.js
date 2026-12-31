// Can ve nefes göstergesi, içecek ve ilaç, sırt çantası paneli, üstümüzde taşınan silahlar
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeGun, bone, gearMat } from './people.js';
import * as Snd from './sound.js'; import { boyaliMalzeme } from './tasit.js'; import { fisekAg } from './sandik-hava.js';
let G, X; const V3 = T.Vector3, $ = id => document.getElementById(id), PI = Math.PI;
// [ad, sınır, yerdeki tür, kullanma yazısı]
/* 8.3-bulut: askeri sırt çantası boyutu: taşınan eşya sayıları büyüdü */ export const MAL = { band: ['Bandaj', 8, 'bn', 'Sar'], agr: ['Ağrı kesici', 5, 'ag', 'İç'], enj: ['Enerji içeceği', 6, 'en', 'İç'], fg: ['El bombası', 6, 'fg'], sg: ['Sis bombası', 6, 'sg'], maske: ['Gaz maskesi', 1, 'ms'], fisek: ['İşaret fişeği', 4, 'fs', 'At'] };
Object.assign(MAL, { kn: ['Kırmızı nokta', 2, 'kn'], d2: ['2x dürbün', 2, 'd2'], d4: ['4x dürbün', 2, 'd4'], d8: ['8x dürbün', 2, 'd8'], skt: ['Susturucu', 2, 'su'], /* 8.3-bulut: her silahın uzun şarjörü kendine özel, başka silaha takılmaz */ uj_smg: ['SAR 109T uzun şarjörü', 2, 'j1'], uj_keles: ['Keleş uzun şarjörü', 2, 'j2'], uj_piyade: ['MPT-76 uzun şarjörü', 2, 'j3'], uj_pistol: ['TP9 uzun şarjörü', 2, 'j4'], uj_sniper: ['Bora-12 uzun şarjörü', 2, 'j5'] }); // js/envanter.js
const TK = Object.fromEntries(Object.entries(MAL).map(([k, v]) => [v[2], k])), KS = Object.keys(MAL);
export const A = { acik: 0 };
export function init(x) { X = x; G = x.G; panelKur(); }
export const ad = l => l.t === 'ct' ? 'Sırt çantası' : MAL[TK[l.t]]?.[0];

// ================= İÇECEK VE İLAÇ =================
export const SURE = { enj: 40, agr: 30 };
// bandajla aynı yoldan yürür: o sırada ateş edilmez, yavaş yürünür
export function ic(k) { if (k === 'fisek') return X.fisek();
  const P = G.P; if (P.dead || P.heal > 0 || P.rl || P.rev || X.elsizI()) return; if (!(P[k] > 0)) return X.amm(`${MAL[k][0]} kalmadı`);
  if (k === 'agr' && P.hp >= 98) return X.amm('Canın zaten dolu'); if (P[k === 'agr' ? 'agT' : 'enT'] > 10) return X.amm('Öncekinin etkisi sürüyor');
  P[k]--; P.hk = k; P.heal = P.hS = k === 'agr' ? 3 : 2; X.kapat(); Snd.cloth(.2); if (k === 'enj') X.later(.35, () => Snd.play('clink', { g: .3, r: 1.9 })); else X.later(.5, () => Snd.play('clink', { g: .12, r: 2.6 })); for (const t of [.9, 1.35]) X.later(t, () => { if (G.P.hk === k) Snd.burst(520, 5, .07, .10); }); X.amm(`${MAL[k][0]} içiliyor, kalan ${P[k]}`);
}
export function bitti() { const P = G.P, k = P.hk; P.hk = null; if (k === 'enj') { P.stam = 1; P.enT = SURE.enj; X.amm('Enerjin doldu'); } else if (k === 'agr') { P.agT = SURE.agr; /* 8.3-bulut: ağrı kesici hem enerji hem yüzde 15 can verir */ P.hp = Math.min(100, P.hp + 15); if (P.hp > 40) P.warn = 0; P.stam = Math.min(1, P.stam + .35); X.amm('Ağrın hafifliyor'); } return !!k; }
let sut = null; const elM = {};
export function adim(dt) {
  araAdim(); const P = G.P; if (P.dead) { P.heal = 0; P.hk = null; P.enT = P.agT = 0; if (A.acik) kapat(1); }
  if (P.enT > 0) { P.enT -= dt; if (P.sO !== undefined && P.stam < P.sO) P.stam += (P.sO - P.stam) * .5; } P.sO = P.stam; // yarı yarıya yavaş yorulur
  if (P.agT > 0) { P.agT -= dt; } /* 8.3-bulut: can artık bir kerede +15 */
  // elde kutu: aşağıdan kalkar, ağza yaklaşır, iner
  const k = P.hk && P.heal > 0 && !P.dead ? P.hk : null; for (const q in elM) elM[q].visible = q === k; if (!k) return; const m = elM[k] ??= (() => { const [g, mt] = malz()[k === 'enj' ? 'en' : 'ag'], o = new T.Mesh(g, mt); o.frustumCulled = false; return o; })(); if (m.parent !== X.cam) X.cam.add(m); m.visible = true;
  const d = yol(P); m.position.copy(kP); m.rotation.set(.12 + .62 * d + Math.sin(G.t * 9) * .02 * d, .3, -.10 + .06 * d);
}
const kP = new V3(), hX = new V3(), hF = new V3(), hZ = new V3(), hM = new T.Matrix4(), yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function yol(P) { const u = 1 - P.heal / P.hS, e = yum(0, .24, u) * (1 - yum(.84, 1, u)), d = yum(.24, .42, u) * (1 - yum(.76, .9, u)); kP.set(-.075 + .045 * d, -.42 + .275 * e + .03 * d, -.36 + .085 * d); return d; }
// sol el kutuyu kavrar: avuç sağa, parmaklar öne dolanır
export function el_(H, C) {
  const P = G.P; if (!P.hk || P.heal <= 0 || P.dead) return H; const d = yol(P), q = X.cam.quaternion; hF.set(.10, .28 + .45 * d, -.92 + .2 * d).normalize(); hX.set(.97, -.05, .12); hX.addScaledVector(hF, -hX.dot(hF)).normalize(); hZ.copy(hX).cross(hF); const p = C(kP.x, kP.y - .034, kP.z - .02 * d); hX.applyQuaternion(q); hF.applyQuaternion(q); hZ.applyQuaternion(q); p.addScaledVector(hF, -.088).addScaledVector(hX, -.042);
  return { p, q: new T.Quaternion().setFromRotationMatrix(hM.makeBasis(hX, hF, hZ)), curl: .72 };
}

// ================= GÖSTERGE =================
let gT = 0, gK = '';
export function goster(dt) {
  if ((gT -= dt) > 0) return; gT = .08; const P = G.P, h = Math.max(0, Math.round(P.hp)), s = Math.round(P.stam * 100), z = Math.max(0, Math.round(P.zirh)), k = [h, s, z, P.enT > 0 ? 1 : 0, P.agT > 0 ? 1 : 0].join(); if (k === gK) return; gK = k;
  const g = $('gos'), [a, b, c] = g.children; a.hidden = !z; a.style.setProperty('--k', z / 100); b.style.setProperty('--k', h / 100); c.style.setProperty('--k', s / 100); g.classList.toggle('az', h < 30); b.classList.toggle('etk', P.agT > 0); c.classList.toggle('etk', P.enT > 0); g.setAttribute('aria-label', `Can ${h}, nefes ${s}${z ? `, yelek ${z}` : ''}`);
}

// ================= ÇANTA PANELİ =================
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
function panelKur() { const c = $('can'); c.addEventListener('pointerdown', e => e.stopPropagation()); c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) return kapat(); const [f, k] = (b.dataset.f || '').split(' '); if (f === 'ic') k === 'band' ? (kapat(), X.heal()) : (kapat(), ic(k)); else if (f === 'at') { k === 'sec' ? X.sirtBirak() : at(k); yaz(1); } }); }
let pK = '';
function yaz(z) {
  const P = G.P, k = [P.prim, P.sec, P.nw || P.w, ...[P.prim, P.sec, 'pistol'].filter(Boolean).flatMap(n => [P.ammo[n], P.res[n], P.sus[n], P.uz[n]]), ...KS.map(q => P[q] || 0), Math.ceil(P.zirh)].join(); if (!z && k === pK) return; pK = k;
  const s = $('caS'), m = $('caM'), el0 = P.nw || P.w; s.replaceChildren(); m.replaceChildren();
  const satir = (kutu, adi, sag, alt, d) => { const r = el('div', 'cs'), u = el('div', 'cu'); u.append(el('b', '', adi)); if (alt) u.append(el('small', '', alt)); r.append(u, el('span', '', sag)); const w = el('div', 'cd'); for (const [t, f] of d || []) { const b = el('button', 'op', t); b.type = 'button'; b.dataset.f = f; b.setAttribute('aria-label', `${adi}: ${t}`); w.append(b); } r.append(w); kutu.append(r); };
  const ek = n => [n === el0 ? 'elinde' : n === 'pistol' ? 'kılıfta' : 'sırtta', P.sus[n] ? 'susturucu' : '', P.uz[n] ? 'uzun şarjör' : ''].filter(Boolean).join(', ');
  for (const n of [P.prim, P.sec, 'pistol']) if (n) satir(s, X.GUN[n].n, `${P.ammo[n]} / ${P.res[n]}`, ek(n), n === P.sec ? [['Bırak', 'at sec']] : null); satir(s, 'Bıçak', '', el0 === 'knife' ? 'elinde' : 'kemerde'); if (P.zirh > 0) satir(s, 'Çelik yelek', `%${Math.ceil(P.zirh)}`, 'üstünde');
  let n = 0; for (const q of KS) { const v = +P[q] || 0; if (!v) continue; n++; const M = MAL[q]; satir(m, M[0], `${v} / ${M[1]}`, '', [...(M[3] ? [[M[3], 'ic ' + q]] : []), ['Bırak', 'at ' + q]]); } if (!n) m.append(el('p', '', 'Çantan boş'));
}
export function ac() { const P = G.P; if (A.acik || !P || P.dead || G.state !== 'play' || G.mnu || G.over || X.elsiz()) return; X.haritaKapa(); A.acik = 1; X.birakTetik(); X.env.ac(); $('bCn').classList.add('on'); Snd.cloth(.3); X.fare(); }
export function kapat(z) { if (!A.acik) return; A.acik = 0; X.env.kapat(); $('bCn').classList.remove('on'); if (!z) { Snd.cloth(.15); X.kilit(); } }
export const degis = () => A.acik ? kapat() : ac();
export const tazele = () => { X.env.tik(); if (A.acik) { if (G.state !== 'play' || X.elsiz()) kapat(1); else X.env.taze(); } };

// ================= YERE BIRAKILAN MALZEME =================
let MZ = null; export const malz = () => MZ ??= (() => {
  const nx = g => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k); return g; }, C = new T.Color(), boya = (g, c) => { g = nx(g); const n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(c); for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }, J = l => mergeGeometries(l), cy = (r, h, y, r2 = r) => new T.CylinderGeometry(r, r2, h, 20).translate(0, y, 0), rb = (w, h, d, x, y, z, r = .01) => new RoundedBoxGeometry(w, h, d, 2, r).translate(x, y, z), mt = (r, m, n = 0) => { const q = gearMat(0xffffff, r, m, n); q.vertexColors = true; return q; };
  return {
    fs: [fisekAg().yer, boyaliMalzeme()],
    /* 8.3-bulut: enerji içeceği gerçek ince kutu ölçüsünde (53 mm çap, 134 mm boy): gümüş dip ve omuz, lacivert gövde, kırmızı ve beyaz şerit, açma halkası */
    en: [J([boya(cy(.0265, .010, -.062, .0240), 0xb7babe), boya(cy(.0266, .040, -.037), 0xc4c7cb), boya(cy(.0266, .048, .007), 0x162f57), boya(cy(.0267, .012, -.011), 0xc2261c), boya(cy(.0267, .006, .036), 0xeeeeea), boya(cy(.0266, .012, .045), 0x162f57), boya(cy(.0228, .012, .057, .0266), 0xb9bcc0), boya(cy(.0230, .004, .065), 0xa3a7ab), boya(cy(.0205, .002, .0675), 0x8f9397), boya(rb(.010, .0016, .022, 0, .0688, -.004, .0007), 0x9da1a5)]), mt(.32, .55)],
    /* 8.3-bulut: sargı bezi: krem rengi gazlı bez rulosu, uçlarında kat kat halkalar, ortasında haki elastik bant ve sarkan ucu */
    bn: [J([boya(cy(.030, .082, 0), 0xe6e1d3), ...[.0412, -.0412].flatMap(y => [.008, .016, .024].map((r, i) => boya(new T.RingGeometry(r - .004, r, 24).rotateX(y > 0 ? -PI / 2 : PI / 2).translate(0, y, 0), i % 2 ? 0xcfc9b8 : 0xf0ece0))), boya(cy(.0308, .030, .004), 0x5b5f42), boya(rb(.026, .030, .0025, 0, .004, .0322, .001).rotateX(.18), 0x5b5f42), boya(rb(.012, .010, .003, 0, -.008, .0335, .001), 0x2c2e22)]).rotateZ(PI / 2), mt(.9, 0)],
    ag: [J([boya(cy(.024, .062, -.006), 0xd8d5cb), boya(cy(.0243, .030, -.008), 0x2f6f8a), boya(cy(.0243, .005, .012), 0xb33a2a), boya(cy(.0215, .020, .035), 0xe9e7e0)]), mt(.6, 0)],
    ct: [J([boya(rb(.27, .34, .13, 0, 0, 0, .045), 0x33342a), boya(rb(.20, .17, .06, 0, -.055, .085, .025), 0x2d2e25), boya(rb(.22, .05, .11, 0, .165, .01, .022), 0x292a22), ...[-.09, .09].flatMap(x => [boya(rb(.018, .35, .142, x, 0, .002, .005), 0x23231b), boya(rb(.024, .02, .012, x, .06, .078, .003), 0x141411)]), boya(rb(.05, .30, .02, -.075, 0, -.072, .008), 0x23231b), boya(rb(.05, .30, .02, .075, 0, -.072, .008), 0x23231b)]), mt(.92, 0, 1)],
    ms: [J([boya(new T.SphereGeometry(.10, 18, 12).scale(1, 1.1, .8), 0x232524), ...[-1, 1].map(s => boya(new T.CylinderGeometry(.036, .036, .02, 16).rotateX(PI / 2).translate(s * .042, .025, .072), 0x5a6664)), boya(new T.CylinderGeometry(.04, .044, .06, 16).rotateX(PI / 2).translate(0, -.05, .10), 0x4a5138)]), mt(.6, .1)] };
})();
let nN = 0;
// t: tür, w: yeri, k: kimliği, ic: çantanınsa içindekiler
export function yere(t, w, k, ic) {
  if (k && (X.alinmis(k) || G.loot.some(l => l.id === k))) return; if (t === 'fg' || t === 'sg') return X.yereBomba(t, w, k); const [g, mt] = (t === 'bn' ? X.ustMalz().bn : malz()[t] || X.env.malz(t)) || []; if (!g) return;
  const h = new T.Group(), m = new T.Mesh(g, mt); m.castShadow = true; if (t === 'ct') { m.rotation.x = -PI / 2; m.position.y = .07; } else if (t === 'ms') { m.rotation.x = -.9; m.position.y = .08; } else if (t !== 'fs') { m.rotation.z = PI / 2; m.position.y = .03; } h.add(m); const a = k ? X.ozet(k) * 6.28 : Math.random() * 6.28; h.rotation.y = a;
  G.fx.drop(h, w.clone(), new V3(Math.cos(a) * .55, .6, Math.sin(a) * .55), 6, (n, p) => { if (n < 2) t === 'en' ? Snd.play('i_metal', { g: .25, r: 1.9, pos: p, wet: .3 }) : Snd.cloth(.12); }); const b = G.fx.bits[G.fx.bits.length - 1]; b.w.set(0, 0, 0); b.keep = 1; G.loot.push({ id: k, b, k: t, t, n: 1, ic });
}
const say = v => Math.max(0, Math.min(200, v | 0)), paket = q => [...KS.map(k => say(q[k])), say(q.tb)], coz = a => Array.isArray(a) ? Object.fromEntries([...KS.map((k, i) => [k, Math.min(MAL[k][1], say(a[i]))]), ['tb', say(a[KS.length])]]) : {};
export function koy(t, w, q) { const k = G.mode === 'online' ? 'm' + X.N.me.slice(0, 4) + (++nN) + (Date.now() % 1e5).toString(36) : null; yere(t, w, k, q); if (k) X.N.olay({ t: 'y', id: k, k: t, n: 1, p: [w.x, w.y, w.z].map(v => Math.round(v * 100)), ...(q ? { e: paket(q) } : {}) }, 'y' + k); }
// başkasının bıraktığı; silah değilse burada kurulur
export function gelen(d) { if (d.k !== 'ct' && !TK[d.k]) return false; if (typeof d.id === 'string' && Array.isArray(d.p) && d.p.length >= 3) yere(d.k, new V3(...d.p.slice(0, 3).map(v => Math.max(-5e5, Math.min(5e5, +v || 0)) / 100)), d.id, d.k === 'ct' ? coz(d.e) : undefined); return true; }
const onum = () => { const P = G.P; return P.pos.clone().add(new V3(-Math.sin(P.yaw) * .4, .85, -Math.cos(P.yaw) * .4)); };
export function at(k) { const P = G.P; if (P.dead || !(P[k] > 0) || P.heal > 0) return; if (k === 'maske') P.maske = 0; else P[k]--; koy(MAL[k][2], onum()); Snd.cloth(.2); X.smN(); X.amm(`${MAL[k][0]} bırakıldı`); }
// ölenin çantası: içindekilerle yerde kalır
export function dusur() { const P = G.P, q = { tb: P.res.pistol }; let n = 0; for (const k of KS) { q[k] = +P[k] || 0; n += q[k]; P[k] = 0; } if (!n) return; koy('ct', P.pos.clone().add(new V3(0, .5, 0)), q); }
// botların çantası: herkeste aynı çıksın diye içi kimlikten hesaplanır
export function botCanta(w, id, rn) { if (rn(0, 1, 'ct') > .42) return; yere('ct', w, id && id + 'ct', { band: 1 + (rn(0, 1, 'cb') < .3 ? 1 : 0), enj: rn(0, 1, 'ce') < .55 ? 1 : 0, agr: rn(0, 1, 'ca') < .3 ? 1 : 0, fg: 0, sg: 0, maske: 0, tb: 17 }); }
export function temizle() { X.env.raund(); G.loot = G.loot.filter(l => { if (l.t !== 'ct') return true; l.b.m.removeFromParent(); l.b.keep = 0; G.fx.bits = G.fx.bits.filter(x => x !== l.b); return false; }); }
/* 8.3-bulut: yerdeki çantayı aramak 3 saniye sürer; eğilirsin, uzaklaşırsan arama yarıda kalır. Kalabalıkta risk olsun diye */
const ARA_SN = 3; let ara = null;
function araAdim() { if (!ara) return; const P = G.P, w = ara.l.b?.m?.position; if (P.dead || !w || !ara.l.b.m.parent || Math.hypot(w.x - P.pos.x, w.z - P.pos.z) > 2.6) { ara = null; araCiz(-1); X.amm('Arama yarıda kaldı'); return; } P.crouch = true; P.draw = Math.max(P.draw || 0, .9); araCiz(1 - (ara.t - G.t) / ARA_SN); if (G.t >= ara.t) { const l = ara.l; ara = null; araCiz(-1); l.arandi = 1; al(l); } }
/* 8.3-bulut: çanta arama görünür: silah aşağı iner (eller çantada), nişangahın altında dolan çubuk ve "Çanta aranıyor" yazısı */
let aB = null; function araCiz(f) { if (!aB) { const h = document.getElementById('hud'); if (!h) return; aB = document.createElement('div'); aB.id = 'araB'; aB.innerHTML = '<span>Çanta aranıyor</span><b><i></i></b>'; h.append(aB); } aB.hidden = f < 0; if (f >= 0) aB.lastChild.firstChild.style.width = Math.round(Math.min(1, f) * 100) + '%'; }
export function al(l) {
  const P = G.P; if (l.t === 'ct' && !l.arandi) { if (ara?.l === l) return true; ara = { l, t: G.t + ARA_SN }; Snd.cloth(.35); X.later?.(1, () => Snd.cloth(.25)); X.later?.(2, () => Snd.cloth(.3)); araCiz(0); return true; }
  if (l.t === 'ct') { l.arandi = 0; const q = { ...l.ic }, y = []; let art = 0; for (const k of KS) { const v = Math.min(q[k] || 0, Math.max(0, MAL[k][1] - (+P[k] || 0))); if (v) { P[k] = (+P[k] || 0) + v; y.push(`${v} ${MAL[k][0].toLocaleLowerCase('tr')}`); } q[k] = (q[k] || 0) - v; art += q[k]; } if (!y.length && !q.tb) { X.amm('Çantanda yer yok'); return true; } if (q.tb) { P.res.pistol += q.tb; y.push('9x19 mermi'); q.tb = 0; } const w = l.b.m.position.clone(); X.kaldir(l); if (art) koy('ct', w.setY(w.y + .25), q); X.smN(); X.amm(`Çantadan alındı: ${y.join(', ')}`); return true; }
  const k = TK[l.t]; if (!k || l.t === 'fg' || l.t === 'sg') return false; if ((+P[k] || 0) >= MAL[k][1]) { X.amm(k === 'maske' ? 'Gaz maskesi zaten sende' : `Daha fazla ${MAL[k][0].toLocaleLowerCase('tr')} taşıyamazsın`); return true; } X.kaldir(l); P[k] = (+P[k] || 0) + 1; X.amm(`${MAL[k][0]} alındı`); return true;
}

// ================= ÜSTÜMÜZDE TAŞINANLAR =================
const QX = new T.Quaternion(), E = (y, x, z) => new T.Quaternion().setFromAxisAngle(new V3(0, 0, 1), z).multiply(new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), y)).multiply(new T.Quaternion().setFromAxisAngle(new V3(1, 0, 0), x));
// parçayı iskeletin duruş anındaki yerine göre kemiğe takar
function tak(o, bn, m, p, q) { let B; o.traverse(c => { if (c.isSkinnedMesh) B ??= c; }); const b = bone(o, bn), i = B.skeleton.bones.indexOf(b); if (i < 0) return; m.matrixAutoUpdate = true; new T.Matrix4().copy(B.skeleton.boneInverses[i]).multiply(B.bindMatrix).multiply(new T.Matrix4().compose(p, q, new V3(1, 1, 1))).decompose(m.position, m.quaternion, m.scale); b.add(m); }
const YER = { smg: .10, shotgun: -.02, sniper: -.04, keles: .02, piyade: .0 };
// pr, se: iki uzun silah; w: elindeki; canta: kıyafetinde çanta yoksa takılır
export function tasi(o, pr, se, w, canta, uzak) {
  const D = o.userData, S = D.ts ??= { k: '', m: {} }, k = `${pr}|${se}|${w}|${uzak ? 1 : 0}|${D.du?.[pr]}|${D.du?.[se]}|${D.du?.pistol}`; if (canta && !S.ct) { const [g, mt] = malz().ct; S.ct = new T.Mesh(g, mt); S.ct.castShadow = true; tak(o, 'spine003', S.ct, new V3(0, 1.17, -.225), E(PI, 0, 0)); S.ct.scale.multiplyScalar(.86); } if (S.k === k) return; S.k = k;
  const koyS = (n, sira, bn, p, q) => { const id = n + sira + (D.du?.[n] ?? ''); let m = S.m[id]; if (!m) { m = S.m[id] = makeGun(n, true, false, D.du?.[n]); m.traverse(c => { c.castShadow = bn === 'spine003'; }); tak(o, bn, m, p, q); } m.visible = true; }; for (const n in S.m) S.m[n].visible = false;
  const L = [pr, se].filter(n => n && n !== w && YER[n] !== undefined); L.forEach((n, i) => { const s = i ? 1 : -1; koyS(n, i, 'spine003', new V3(s * .155, 1.09 + YER[n], -.215), E(s * PI / 2, -PI / 2, s * -.13)); });
  if (uzak) return; if (w !== 'pistol') koyS('pistol', '', 'thighR', new V3(-.195, .945, .012), E(0, PI / 2, .06)); if (w !== 'knife') koyS('knife', '', 'hips', new V3(.165, 1.0, -.055), E(0, PI / 2, -.08));
}
export const tasiGizle = o => { const S = o.userData.ts; if (S) { S.k = ''; for (const n in S.m) if (!/^(pistol|knife)/.test(n)) S.m[n].visible = false; } };