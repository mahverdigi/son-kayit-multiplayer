// Hikâye modu: senaryo.js'deki bölümleri yürütür. Oyunun kendi parçalarını init() ile alır.
import * as T from 'three';
import { BOLUM, AD, silah, bitis } from './senaryo.js';
import { yigin, yiginAlinan } from './acik.js';
const V3 = T.Vector3, rnd = (a, b) => a + Math.random() * (b - a), $ = i => document.getElementById(i);
let X, G; // X: oyunun verdiği işlevler
// b bölüm, a adım, q konuşma sırası
export const H = { b: 0, a: 0, q: [], st: null, kon: 0, bas: 0, son: false };
export const init = x => { X = x; G = x.G; };
export { BOLUM };
export const sv = () => X.SET.hik ??= { b: 0, a: 0, max: 0, p: null, sure: 0, kar: {}, bit: 0 };
export const bolum = () => BOLUM[H.b];
const adim = () => bolum().adim[H.a];
export const merkez = () => { const c = bolum(); return c.mrk === 'E' || c.adim.slice(0, H.a).some(s => s.mrk) ? 'Elif' : 'Merkez'; };
// kayıtlı yere dön
export function sec(b, a = 0, p = null) { H.b = b; H.a = a; H.p = p; H.bas = a === 0; const s = sv(); s.b = b; s.a = a; s.p = p; s.max = Math.max(s.max, b); X.save(); }
export const devam = () => { const s = sv(), b = Math.min(BOLUM.length - 1, Math.max(0, s.b | 0)); H.b = b; H.a = Math.min(BOLUM[b].adim.length - 1, Math.max(0, s.a | 0)); H.p = H.a ? s.p : null; H.bas = H.a === 0; };
// ---- konuşma: sırayla, öncekinin bitmesini bekler; bu sürerken ekipten laf karışmaz
const ekle = L => { for (const l of L || []) { const i = l.indexOf(': '), k = l.slice(0, i); H.q.push([k === 'M' ? merkez() : AD[k] || k, l.slice(i + 2)]); } };
export const mesgul = () => H.q.length > 0 || H.kon > 0;
function konus(dt) { H.kon -= dt; if (H.bek > 0) { H.bek -= dt; return; } if (H.kon > 0 || !H.q.length) return; const [w, t] = H.q.shift(); X.radio(t, w); H.kon = 1.1 + t.length * .055; }
// ---- yer ve düşman
const yer = p => { const W = G.W, c = W.pos(W.cell(p[0], p[1])); c.y = W.gy(c.x, c.z); return c; };
const uzak = (p, l) => { const P = G.P; return Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > l && !G.W.los(X.cam.position, new V3(p.x, p.y + 1.4, p.z)); };
function grup(e) { // kalabalık telefonu yormasın: sahada en çok 9 kişi
  const d = G.diff, n = Math.max(1, e.n - (X.SET.eq === '0' && e.n > 2 && bolum().ekip.length > 1 ? 1 : 0) + (e.n > 1 && d < .8 ? -1 : 0)); const sn = n > 2 && !e.k && (G.map.L.see || 1) > 1; for (let i = 0; i < n; i++) H.dog.push({ k: sn && i === n - 1 ? 'sniper' : e.k, t: .25 + H.dog.length * .3 + (e.y === 'arka' ? i * 1.6 : 0), e }); }
function dogur(dt) {
  if (!H.dog.length) return; const d = H.dog[0]; if ((d.t -= dt) > 0) return; const canli = G.E.filter(e => !e.dead && e.st !== 'surrender').length; if (canli >= 9) return; H.dog.shift(); if (H.dog[0]) H.dog[0].t = Math.min(H.dog[0].t, .3 + (d.e.y === 'arka' ? 1.2 : 0));
  G.E = G.E.filter(e => { if ((e.dead || e.st === 'surrender') && !e.kisi && e.o.position.distanceTo(G.P.pos) > 8 && !e.vis) { e.dispose(); return false; } return true; }); while (G.E.length > 14) { const i = G.E.findIndex(e => e.dead && !e.kisi); if (i < 0) break; G.E.splice(i, 1)[0].dispose(); }
  const L = G.map.L; let q = null; if (d.e.y === 'arka') { const c = [...L.back, ...L.spawn].map(yer).filter(p => uzak(p, 11)); c.sort((a, b) => a.distanceTo(G.P.pos) - b.distanceTo(G.P.pos)); q = c.length ? c[Math.random() * Math.min(6, c.length) | 0] : yer(L.back[0]); }
  else { const m = yer(d.e.y); for (let i = 0; i < 8 && !q; i++) { const r = G.W.randomNear(m, .4, 3.4); if (uzak(r, 7) && G.W.path(m, r).length) q = r; } if (!q) { const c = L.spawn.map(yer).filter(p => uzak(p, 11)).sort((a, b) => a.distanceTo(m) - b.distanceTo(m)); q = c[0] || m; } }
  const E = new X.Enemy(G, q.x, q.z, { hunt: d.e.av ? 1 : undefined, kind: d.k }); if (d.e.av) E.t = rnd(.5, 2.5); G.E.push(E);
}
const canlilar = () => G.E.filter(e => !e.dead && e.st !== 'surrender');
// ---- bölüm kurulumu (reset içinden)
export function kur() {
  const c = bolum(), P = G.P, W = G.W, L = G.map.L; H.q = []; H.dog = []; H.kon = 0; H.st = null; H.son = false; H.bek = H.bas ? 4.6 : 1.2; G.mrk = merkez(); if (H.p && H.a) { const p = yer(H.p); P.pos.copy(p); }
  const gec = c.adim.slice(0, H.a), git = new Set(gec.filter(s => s.t === 'sehit').map(s => s.kim)); let i = 0; for (const s of c.adim.slice(H.a)) if (s.t === 'depo') yigin(...s.p); for (const n of c.ekip) { if (git.has(n) || X.SET.eq === '0') continue; const q = H.a ? W.randomNear(P.pos, 1, 2.6) : new V3(L.start[0] + [-1.4, 1.4, 0][i], 0, L.start[1] + [1.4, 1.5, 2.2][i]), r = yer([q.x, q.z]); G.M.push(new X.Mate(G, r.x, r.z, { name: n, kind: silah(n), slot: i++, yaw: P.yaw + Math.PI })); }
  if (c.kapi) { const acik = gec.some(s => s.t === 'kapi'); if (!acik) X.kapiKur(L); if (c.rehine && !gec.some(s => s.t === 'cikar')) { const cozuk = gec.some(s => s.t === 'coz'), q = cozuk ? W.randomNear(P.pos, 1, 2.4) : new V3(L.host[0], 0, L.host[1]), v = G.civ = new X.Civ(G, q.x, q.z); v.name = c.rehine; if (cozuk) { v.st = 'mate'; v.su = 0; } G.M.push(v); } }
  if (H.a) { P.res[P.prim] = Math.max(P.res[P.prim], X.rz(150, 35, 25)); } G.P.torch = !!c.gece && !adim().gizli; kart(H.bas);
}
function kart(on) { const k = $('kart'), c = bolum(); clearTimeout(H.kt); if (!on) { k.className = ''; k.hidden = true; return; } k.innerHTML = ''; const e = (t, s) => { const o = document.createElement(t); o.textContent = s; k.append(o); }; e('span', `${H.b + 1}. bölüm`); e('h2', c.ad); e('p', c.yer); k.hidden = false; k.className = 'on'; }
const kartKapa = () => { const k = $('kart'); if (k.className !== 'on') return; k.className = ''; H.kt = setTimeout(() => { k.hidden = true; }, 1300); };
// ---- adım başı
function gir() {
  const s = adim(), P = G.P, st = H.st = { t: 0, f: 0, n: 0 }; G.mrk = merkez(); ekle(s.s); if (s.o) X.obj(s.o); G.mkP = null; G.hunt = false; G.civ && (G.step = 3);
  if (H.a) { const v = sv(); v.b = H.b; v.a = H.a; v.p = H.p = [+P.pos.x.toFixed(2), +P.pos.z.toFixed(2)]; X.save(); }
  if (s.gizli && !canlilar().some(e => e.st === 'combat')) G.loud = false; for (const e of s.e || []) grup(e); if (s.p) { st.p = yer(s.p); G.mkP = st.p.clone().setY(st.p.y + 1.1); }
  if (s.t === 'ara') { G.ev.forEach((e, i) => { e.on = e.g.visible = s.ev.includes(i); e.ipn = e.yk = 0; }); G.ipT = 12; }
  if (s.t === 'kapi') { G.step = 1; G.mkP = G.door ? G.door.p.clone().setY(G.door.p.y + 1.2) : null; } if (s.t === 'coz' && G.civ) { G.step = 2; const q = G.civ.o.position; G.mkP = new V3(q.x, q.y + 1.2, q.z); }
  if (s.t === 'hedef') { const e = st.k = new X.Enemy(G, st.p.x, st.p.z, { kind: s.k }); e.kisi = s.ad; e.nerve = .95; e.hp = s.karar ? 170 : 110; if (s.karar) e.scare = () => { }; G.E.push(e); }
  if (s.t === 'sehit') { let m = G.M.find(m => m.name === s.kim); if (!m) { /* yalnız oynarken de veda sahnesi yaşanır: arkadaşın yakında bulunur */ const q = s.p ? st.p : G.W.randomNear(P.pos, 2.5, 6); m = new X.Mate(G, q.x, q.z, { name: s.kim, kind: silah(s.kim), slot: 2 }); G.M.push(m); } st.m = m; st.w = s.yatan ? 0 : 1.2; if (!m) st.f = 3; }
  if (s.t === 'dayan') st.sn = s.sn;
}
function bitti() { const s = adim(); ekle(s.f); G.mkP = null; $('bE').hidden = true; H.el = null; H.dog = []; const P = G.P; P.res[P.prim] = Math.min(P.res[P.prim] + X.rz(30, 8, 6), 240); P.res.pistol = Math.min(102, P.res.pistol + 17); P.hp = Math.min(100, P.hp + 20); if (P.hp > 45) P.warn = 0; if (H.a % 3 === 2) { P.band = Math.min(3, P.band + 1); P.sg = Math.min(3, P.sg + 1); P.fg = Math.min(3, P.fg + 1); }
  if (s.patla) s.patla.forEach((p, i) => X.later((s.pg || .4) + i * .9, () => X.boom(yer(p))));
  if (H.a + 1 >= bolum().adim.length) { H.son = true; H.st = null; H.sonT = 0; return; } H.a++; H.p = [P.pos.x, P.pos.z]; H.st = null; }
// basılı iş: eller meşgul, uzaklaşırsan bozulur
function is(p, r, yazi, sn, son) { const P = G.P, d = Math.hypot(p.x - P.pos.x, p.z - P.pos.z), e = H.el; if (e) { P.draw = Math.max(P.draw, .35); if (d > r + .8) { H.el = null; X.amm('Yarıda kaldı'); return; } if ((e.t -= X.dt) <= 0) { H.el = null; son(); } return; } if (d < r && Math.abs(p.y - P.pos.y) < 1.6) { P.near = { hik: () => { if (sn) { H.el = { t: sn }; X.amm('Bekle'); X.Snd.cloth(.25); } else son(); } }; $('bE').textContent = yazi + (X.touch ? '' : ' (G)'); } }
export const kullan = n => { G.P.near = null; n.hik(); };
export function delil(n) { n.on = false; n.g.visible = false; G.s.ev++; G.ipT = 6; X.Snd.cloth(.3); X.Snd.play('clink', { g: .3 }); const s = adim(), st = H.st; ekle([s.ara[Math.min(st.n++, s.ara.length - 1)]]); X.obj(`${s.o}  ${st.n} / ${s.ev.length}`); }
export function kapiAcildi() { ekle([(G.M.some(m => !m.civ && m.st === 'mate') ? G.M.find(m => !m.civ && m.st === 'mate').name[0] : 'B') + ': Kapı açıldı, girin!']); if (H.st && adim().t === 'kapi') bitti(); }
export function cozuldu() { if (H.st && adim().t === 'coz') bitti(); }
// ---- her kare
export function tick(dt) {
  X.dt = dt; const P = G.P; sv().sure += dt; if (H.bas && G.t > 4.2) { H.bas = false; kartKapa(); } konus(dt); dogur(dt);
  // arkadaşlar senaryo dışında ölmez: bir süre sonra kendi yarasını sarar
  for (const m of G.M) if (m.st === 'down' && !m.dead && !m.kal && !m.civ && m.bleed < 38) m.revive();
  if (H.son) { if (!mesgul() && (H.sonT += dt) > 1.4) X.finish(true); return; }
  if (H.a === 0 && !H.st && G.t < 3) return; if (!H.st) gir(); const s = adim(), st = H.st; st.t += dt; const dp = st.p ? Math.hypot(st.p.x - P.pos.x, st.p.z - P.pos.z) : 0;
  if (s.gizli && G.loud && !st.al) { st.al = 1; ekle(s.gizli); if (H.b > 0) grup({ n: 2, y: 'arka', av: 1 }); }
  if (s.kac) { const k = s.kac - st.t; if (k <= 0) return X.finish(false, 'Geç kaldın.'); X.yaz(`${s.o}  ${Math.ceil(k)} sn`); }
  switch (s.t) {
    case 'git': if (dp < (s.r || 2.4) && Math.abs(st.p.y - P.pos.y) < 2) bitti(); break;
    case 'cikar': if (dp < s.r) { const v = G.civ; if (v && !v.dead && Math.hypot(v.o.position.x - st.p.x, v.o.position.z - st.p.z) > s.r + 2.6) { if (st.t > st.f) { st.f = st.t + 7; ekle([`M: ${v.name} geride kaldı, bekle.`]); } } else bitti(); } break;
    case 'temizle': case 'hedef': { const L = canlilar(); if (s.t === 'temizle' && !L.length && !H.dog.length && st.t > 1.5) { bitti(); break; }
      // sona kalanlar aranmasın: yerleri işaretlenir, bir süre sonra kendileri gelir
      if (s.t === 'temizle') { if (st.t > 25 && L.length <= 3 && L.length) { const e = L.sort((a, b) => a.o.position.distanceTo(P.pos) - b.o.position.distanceTo(P.pos))[0].o.position; G.mkP = (G.mkP || new V3()).set(e.x, e.y + 1.3, e.z); } else G.mkP = null; if (st.t > 45 + st.n * 18) { st.n++; for (const e of L) if (!e.sees && e.st !== 'combat') { e.know = P.pos.clone(); e.st = 'hunt'; e.hn = 0; e.t = rnd(.2, 2); e.path = []; } } break; }
      const e = st.k, q = e.o.position; G.mkP.set(q.x, q.y + 1.3, q.z); const sonuc = k => { if (s.karar) sv().kar[s.ad] = k; ekle(s[k]); st.k.kisi = 0; bitti(); };
      if (e.dead) { sonuc('vur'); break; }
      if (e.st !== 'surrender') { if (s.karar && st.t > 6 && !H.dog.length && L.length === 1 && e.o.position.distanceTo(P.pos) < 16 && (e.sees || G.W.los(X.cam.position, e.eye)) && (e.hp < 120 || (st.w = (st.w || 0) + dt) > 4)) e.yield(false); break; }
      if (!s.karar) { sonuc('teslim'); break; } if (!st.f) { st.f = 1; ekle(s.diz); X.obj('Karar senin: yanına git ve kelepçele ya da ateş et'); } is(q, 2, 'Kelepçele', 1.2, () => { e.kelepce?.(); X.Snd.play('clink', { g: .4, r: 1.5 }); sonuc('teslim'); }); break; }
    case 'dayan': { const in_ = dp < 9; if (in_) st.sn -= dt; else if (st.t > st.f) { st.f = st.t + 9; ekle(['M: Yerini terk etme, geri dön.']); } G.mkP.y = st.p.y + 1.1; if (in_ && dp < 5) G.mkP.y = -99; if (st.sn > 0) X.yaz(`${s.o}  ${Math.ceil(st.sn)} sn`); G.hunt = true;
      if (s.yari && !st.y && st.sn < s.sn / 2) { st.y = 1; ekle(s.yari); } if (in_ && st.sn > 12 && st.t > st.n * s.her + 3) { st.n++; grup({ n: Math.min(6, s.n + (st.n > 3 ? 1 : 0)), y: 'arka', av: 1 }); } if (st.sn <= 0 && !canlilar().some(e => e.st === 'combat' && e.sees)) bitti(); break; }
    case 'al': case 'koy': is(st.p, 1.9, s.b, s.sn, () => { X.Snd.play('clink', { g: .4 }); X.Snd.cloth(.25); bitti(); }); break;
    case 'ara': if (st.n < s.ev.length) X.ipucu(dt); else if (!mesgul()) bitti(); X.delilYak(); break;
    case 'depo': { const k = yiginAlinan(); if (k !== st.kn) { st.kn = k; X.obj(`${s.o}  ${Math.min(k, s.n)} / ${s.n}`); } if (k >= s.n && !P.lm) bitti(); break; }
    case 'konus': if (!mesgul() && st.t > 1.5) bitti(); break;
    case 'kapi': if (!G.door || G.door.open) { bitti(); break; } if (!G.door.set) { const d = Math.hypot(G.door.p.x - P.pos.x, G.door.p.z - P.pos.z); if (d < 1.7) { P.near = { door: 1 }; $('bE').textContent = 'Patlayıcı yerleştir' + (X.touch ? '' : ' (G)'); } } break;
    case 'coz': { const v = G.civ; if (!v || v.st === 'mate') { bitti(); break; } if (v.o.position.distanceTo(P.pos) < 1.8) { P.near = { civ: v }; $('bE').textContent = s.b + (X.touch ? '' : ' (G)'); } break; }
    case 'sehit': { const m = st.m; if (st.f === 3) { if (!mesgul()) bitti(); break; }
      if (st.f === 0) { if ((st.w -= dt) > 0) break; st.f = 1; m.kal = 1; if (!s.yatan) { const q = m.o.position; if (s.bomba) { P.gr = G.t + 2.5; if (m.st !== 'down') m.down(); X.boom(q.clone()); } else { if (!s.yarali) X.Snd.shot('sniper', q.clone().add(new V3(9, 0, 9)), false); if (m.st !== 'down') { G.fx.blood?.(q.clone().setY(q.y + 1.2), new V3(.7, 0, .7), 'govde', 1); m.down(); } } } else { m.down(); m.dt = 8; } m.bleed = 1e9; }
      const q = m.o.position; (G.mkP ??= new V3()).set(q.x, q.y + 1, q.z);
      if (st.f === 1) is(q, 2.1, `${s.kim}’ın yanına çök`.replace('Demir’ın', 'Demir’in'), 0, () => { st.f = 2; H.q = []; P.crouch = true; $('bC').classList.add('on'); X.Snd.cloth(.3); ekle(s.veda); }); else if (st.f === 2) { P.draw = Math.max(P.draw, .4); if (!mesgul()) { if (!s.yarali) { m.dead = true; G.s.lost++; X.amm('Künyesini aldın'); X.Snd.play('clink', { g: .3, r: 1.6 }); } bitti(); } } break; }
  }
}
export const durum = m => m.kal ? 'ağır yaralı' : null;
// ---- bitiş ekranı
export function ekran(win, why) {
  const c = bolum(), v = sv(), son = H.b === BOLUM.length - 1; kart(false); const s = G.s, acc = s.shots ? Math.round(100 * Math.min(1, s.hits / s.shots)) : 0; let yazi = why || 'Kayıt burada kesildi. Son noktadan devam edebilirsin.';
  if (win) { yazi = son ? bitis(v.kar.Karaca || 'teslim', v.kar.Tuncer || 'teslim') : c.son; if (son) { v.bit = 1; v.b = 0; v.a = 0; v.p = null; } else { v.b = H.b + 1; v.a = 0; v.p = null; v.max = Math.max(v.max, v.b); } } X.save();
  const dk = v.sure / 60 | 0; return { baslik: win ? (son ? 'Kayıt bitti' : `${c.ad}: tamamlandı`) : 'Sinyal kesildi', yazi, rank: `${H.b + 1} / ${BOLUM.length}`, d1: win ? (son ? 'Bölümler' : 'Sonraki bölüm') : 'Son noktadan dene', it: [[`${G.t / 60 | 0}:${String(G.t % 60 | 0).padStart(2, '0')}`, 'süre'], ['%' + acc, 'isabet'], [s.kills, 'etkisiz'], [s.arrests, 'teslim alınan'], [dk < 60 ? `${dk} dk` : `${dk / 60 | 0} sa ${dk % 60} dk`, 'toplam süre']], son };
}
// ---- bölüm listesi
export function liste(git) {
  const v = sv(), L = $('hL'); L.innerHTML = ''; BOLUM.forEach((c, i) => { const b = document.createElement('button'); b.className = 'op'; const a = document.createElement('b'), k = document.createElement('small'); a.textContent = `${i + 1}. ${c.ad}`; k.textContent = c.yer; /* bütün bölümler açık */ b.append(a, k); b.classList.toggle('on', i === v.b && (v.b || v.a) && !0); b.onclick = () => { sec(i); git(); }; L.append(b); });
  const yeni = !v.b && !v.a; $('hD').textContent = yeni ? (v.bit ? 'Yeniden oyna' : 'Göreve başla') : `Devam et: ${BOLUM[v.b].ad}`; const dk = v.sure / 60 | 0; $('hS').textContent = `${BOLUM.length} görevlik bir operasyon. ${dk ? `Oynadığın süre ${dk < 60 ? dk + ' dakika' : `${dk / 60 | 0} saat ${dk % 60} dakika`}.` : 'Kaldığın yer kendiliğinden kaydedilir.'}`;
}
