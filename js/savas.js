// Online savaş: açık oda listesi, rastgele başlatma, bekleme alanı, ekipler, maç akışı, izleme ve sonuç ekranı.
// Kuralları sunucu yürütür (sunucu/server.js); burası gösterir ve isteği iletir.
import * as T from 'three';
import * as Canta from './canta.js';
import * as Net from './net.js';
import * as Acik from './acik.js';
import * as Snd from './sound.js';
import * as Ses from './ses.js';
import * as Bayil from './bayil.js';
import * as Hesap from './hesap.js';
import * as Us from './us.js';
import * as Mac from './mac.js';
import { bant, bantAdi } from './ekip.js';
const N = Net.N, $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const YER = { fab: 'Dokuma fabrikası', liman: 'Karaburun Limanı', gecit: 'Karageçit', tasova: 'Deşdiğin', konya: 'Konya' };
const SIL = { smg: 'SAR 109T', keles: 'KELEŞ', piyade: 'MPT-76', shotgun: 'ESCORT', sniper: 'BORA-12', pistol: 'Canik TP9', knife: 'bıçak', arac: 'araç', tank: 'tank topu', tankmg: 'tank makineli tüfeği', patlama: 'patlama', bomba: 'el bombası', gaz: 'gaz', mayin: 'mayın' };
/* 1 Oca: telsiz satırı: ölenin ekip rengi, ölen, öldüren, silah ya da ölüm şekli. Veri sunucunun ölüm olayından gelir */
const PAT = new Set(['bomba', 'mayin', 'gaz']), ekTag = id => { const t = N.tm.get(id); return t ? { tg: bantAdi(t).toLocaleUpperCase('tr'), tc: bant(t).startsWith('linear') ? undefined : bant(t) } : {}; };
function tlz(m, bay) { const o = ad(m.peer), by = m.by && m.by !== m.peer ? (m.by === N.me ? 'senin' : ad(m.by)) : '', sl = SIL[m.w], fiil = bay ? 'bayıltıldı' : 'öldürüldü', ol = bay ? 'bayıldı' : 'öldü'; let y;
  if (m.w === 'arac') y = by ? `${o}, ${by} tarafından araçla ezildi.` : `${o}, araç çarpması sonucu ${ol}.`; else if (PAT.has(m.w)) y = by ? `${o}, ${by} tarafından ${m.w === 'mayin' ? 'mayınla' : m.w === 'gaz' ? 'gazla' : 'el bombasıyla'} ${fiil}.` : `${o}, patlama sonucu ${ol}.`; else if (by) y = `${o}, ${by} tarafından${sl ? ` ${sl} ile` : ''} ${fiil}.`; else if (m.by && m.by === m.peer) y = `${o}, kendi ${sl || 'silahıyla'} ${ol}.`; else y = `${o} ${ol}.`;
  return { y: y.replace(/^Sen, (.*) öldürüldü\.$/, 'Sen, $1 öldürüldün.').replace(/^Sen, (.*) bayıltıldı\.$/, 'Sen, $1 bayıltıldın.').replace(/^Sen öldü\.$/, 'Öldün.').replace(/^Sen bayıldı\.$/, 'Bayıldın.'), ...ekTag(m.peer) }; }
/* vuran: beni düşüren, oda: son savaş; yalnız hile şikayetinin yanında gider */
let X, G; export const S = { vuran: null, oda: '', ek: false, seed: 0, akis: [], bas: 0, iz: null, izN: 0, son: null, mesgul: false };
export const pvp = () => N.pvp && G?.mode === 'online';
export const uste = () => G.state === 'lobi'; // bekleme alanı açık mı
const el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y !== undefined) e.textContent = y; return e; };
const mesaj = t => { $('odM').textContent = t || ''; };

// ================= ODA LİSTESİ =================
const adres = () => String(window.SONKAYIT_SERVER || '').replace(/^ws/, 'http').replace(/\/$/, '');
let yT = 0, secili = null, yanK = null; // yanK: şifreli odadaki arkadaş; doğru şifreyle girince onun ekibine düşülür
export function ac() { X.show('oda'); $('odN').value = X.SET.nick; mesaj(''); $('odL').textContent = ''; $('odL').append(el('p', 'sub', 'Odalar aranıyor. Sunucu uykudaysa uyanması bir dakikayı bulabilir.')); yenile(); Hesap.yokla(); clearInterval(yT); yT = setInterval(() => { if ($('oda').hidden) return clearInterval(yT); yenile(); }, 3000); }
let istek = 0; async function yenile() {
  if (istek) return; istek = 1; try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 70000), r = await fetch(adres() + '/odalar', { signal: c.signal, cache: 'no-store' }); const d = await r.json(); clearTimeout(t); if ($('oda').hidden) return;
    if (!Array.isArray(d.l)) { $('odL').textContent = ''; return $('odL').append(el('p', 'sub', 'Oda sunucusu eski sürümde. Render’daki sunucu güncellenmeli.')); } listele(d.l);
  } catch { if (!$('oda').hidden) { $('odL').textContent = ''; $('odL').append(el('p', 'sub', 'Oda sunucusuna ulaşılamıyor, yeniden deneniyor.')); } } finally { istek = 0; }
}
function listele(l) {
  const k = $('odL'), kod = secili, yz = $('odL').querySelector('input')?.value || '', odak = document.activeElement?.closest?.('#odL'); if (odak) return; k.textContent = '';
  if (!l.length) k.append(el('p', 'sub', 'Şu an açık oda yok. “Rastgele başlat” yeni bir oda açar, ötekiler oraya gelir.'));
  for (const o of l) {
    const c = Net.readCode(o.c); if (!c) continue; const b = el('button', 'od' + (o.sif ? ' sf' : '') + (o.st === 'oyun' ? ' dl' : '')), u = el('span', 'u'), a = el('span', 'a');
    b.dataset.m = c.map + (c.night ? 1 : 0); u.append(el('b', '', `${Net.cleanName(o.ad) || 'Oyuncu'}`), el('small', '', `${YER[c.map]}${c.night ? ', gece' : ''} · ${o.big ? (o.bot ? 'botlu' : 'botsuz') : c.alt === 'raund' ? '4’e 4, 3 raund' : '4’e 4, 10 dakika'}`));
    a.append(el('b', '', `${o.n | 0} / ${o.max | 0}`), el('small', '', o.st === 'oyun' ? 'oyunda' : o.sif ? 'şifreli' : o.sn != null ? `${o.sn | 0} sn sonra başlıyor` : 'bekliyor')); b.append(u, a);
    b.onclick = () => { if (o.st === 'oyun' && o.big) return mesaj('Bu odada savaş sürüyor. Bitince katılabilirsin.'); if (!o.sif) return gir(o.c); secili = o.c; sor(b, o.c); }; k.append(b); if (kod === o.c && o.sif) sor(b, o.c, yz);
  }
}
function sor(b, kod, yz = '') { $('odL').querySelector('.sr')?.remove(); const d = el('div', 'sr row'), i = el('input', 'tx'), g = el('button', 'go', 'Gir'); i.placeholder = 'Oda şifresi'; i.maxLength = 20; i.autocomplete = 'off'; i.value = yz; g.onclick = () => gir(kod, { sifre: i.value }); d.append(i, g); b.after(d); }

// ================= BAĞLANMA =================
const hata = e => ({ config: 'Oda sunucusunun adresi ayarlanmamış.', dolu: 'Oda dolu, başka bir oda seç.', yok: 'Bu kodla açık bir oda yok.', sifre: e.message, eski: e.message }[e?.code] || 'Odaya girilemedi. Sunucu uyanıyor olabilir, biraz sonra yeniden dene.');
export async function gir(kod, opt = {}) {
  if (S.mesgul) return mesaj('Önceki oda hâlâ yükleniyor, birkaç saniye sonra yeniden dene.'); const c = opt.hizli ? { code: '', pvp: true, map: 'tasova', night: false, alt: 'hayatta' } : Net.readCode(kod); if (!c || !c.pvp) return mesaj('Kod beş rakam olmalı. Dört rakamlı kodlar “Görev Timi” içindir.');
  X.SET.nick = Hesap.H.tok ? Hesap.H.ad : Net.cleanName($('odN').value); if (Hesap.H.tok) { opt.hes = Hesap.H.tok; if (yanK && String(kod) === yanK.kod) opt.yan = yanK.ad; } X.save(); Hesap.sohbetSil(); document.activeElement?.blur?.(); S.mesgul = true; mesaj('Bağlanıyor…');
  try { for (let i = 0; ; i++) { try { if (!await Net.join(c, X.SET.nick, 1, opt)) return; break; } catch (e) { if (e?.code === 'var' && opt.kur && i < 4) { Object.assign(c, Net.readCode(opt.kur())); continue; } throw e; } }
    if (N.ver < 4 || !N.lobi) { Net.leave(); return mesaj('Oda sunucusu eski sürümde. Render’daki sunucu güncellenmeli.'); }
    mesaj(''); secili = null; await bekleme();
  } catch (e) { console.warn('oda', e?.code || e); mesaj(hata(e)); } finally { S.mesgul = false; }
}
export const rastgele = () => gir('', { hizli: 1, bot: X.SET.bot === '1', hrt: X.SET.omap === 'konya' ? 'konya' : undefined });
export const kur = () => { const map = X.SET.omap, k = () => Net.makeCode(map, X.SET.night === '1', /tasova|konya/.test(map) ? 'hayatta' : X.SET.mtur, true); return gir(k(), { yeni: { bot: (map === 'tasova' || map === 'konya') && X.SET.bot === '1' }, sifre: $('odS').value.trim(), kur: k }); };

// ================= BEKLEME ALANI =================
export async function bekleme() {
  Ses.basla(); G.mnu = 0; S.son = null; G.state = 'lobi'; G.mode = 'menu'; X.show('lob'); ciz(); Snd.menuMusic(true);
  if (basla()) return; await X.harita(N.night, N.map); if (G.state === 'lobi' && N.pvp && !S.bas) { X.show('lob'); ciz(); if (basla()) return; /* harita beklerken iner; büyük odada sonra üste gezilir */ if (N.lobi?.big) { await Us.ac(); if (G.state !== 'lobi' || !N.pvp || S.bas) return Us.A.on && !S.bas && G.state !== 'lobi' ? Us.kapat() : 0; if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) panel(0); basla(); } }
}
// üsteyken ekip listesi açılır kapanır; üs yoksa hep liste durur
export function panel(ac, yaz) {
  if (G.state !== 'lobi') return; const u = !!Us.A.on; ac = ac || !u; document.activeElement?.blur?.(); X.show(ac ? 'lob' : 'usp'); X.dokunBirak(); $('tc').hidden = ac || !X.touch; $('tc').classList.toggle('us', !ac); if (ac) X.fare(); $('lbW').hidden = !u; ciz(); if (ac && yaz && !$('shB').hidden) { $('shB').classList.add('ac'); Hesap.sohbet(); $('shI').focus({ preventScroll: true }); }
}
const ben = () => (N.lobi?.pl || []).find(p => p[0] === N.me), kalan = () => N.lobi?.sn == null ? null : Math.max(0, Math.ceil((N.lobi.sn - (performance.now() - N.lobiT)) / 1000));
function ciz() {
  const L = N.lobi; if (!L || G.state !== 'lobi') return; const bl = Net.lobiBotlar(L); if (L.pl?.[0]?.length > 8 !== S.hs || $('lob').hidden !== S.lg) { S.hs = L.pl?.[0]?.length > 8; S.lg = $('lob').hidden; Hesap.sohbet(); } const b = L.owner === N.me, m = ben(), pl = L.pl || [];
  $('lbK').replaceChildren(el('small', '', 'Oda'), N.code); $('lbY').replaceChildren(...[YER[N.map], N.night ? 'Gece' : 'Gündüz', L.big ? '4 kişilik takımlar, son kalan kazanır' : Mac.kip() ? '4’e 4, 10 dakika' : '4’e 4, 3 raund', L.sif ? 'Şifreli' : '', `${pl.length + bl.length} / ${L.max} oyuncu`].filter(Boolean).map(s => el('span', '', s)));
  const t = new Map(); for (const p of pl) (t.get(p[2]) || t.set(p[2], []).get(p[2])).push(p); bl.forEach((b, i) => (t.get(b[1]) || t.set(b[1], []).get(b[1])).push(['b' + i, b[0], b[1]])); if (!L.big) for (const i of [1, 2]) if (!t.has(i)) t.set(i, []); const k = $('lbE'), kay = k.scrollTop; k.textContent = ''; k.classList.toggle('iki', !L.big);
  for (const [i, l] of [...t].sort((x, y) => x[0] - y[0])) { const c = el('button', 'ek' + (i === m?.[2] ? ' on' : '')); const u = el('span', 'us'); const no = el('i', '', i), bn = el('s'); bn.style.background = bant(i); bn.title = `${bantAdi(i)} kol bandajı`; u.append(no, bn, el('b', '', i === m?.[2] ? 'Senin ekibin' : L.big ? `Ekip ${i}` : i === 1 ? 'Birinci ekip' : 'İkinci ekip'), el('small', '', `${l.length} / 4`)); c.append(u); for (const p of l) { const s = el('span', 'yu' + (p[0] === N.me ? ' bn' : '')); s.append(el('b', '', p[1])); if (p[0] === L.owner) s.append(el('em', '', 'kurucu')); if (p[8] && p[0] !== N.me && Hesap.eklenir(p[1])) { const e = el('em', 'ar', 'Arkadaş ekle'); e.onclick = q => { q.stopPropagation(); e.textContent = '…'; Hesap.ekle(p[1]).then(t => { ciz(); $('lbD').textContent = t; }); }; s.append(e); } c.append(s); } for (let j = l.length; j < 4; j++) c.append(el('span', 'yu bs', 'Boş yer')); c.onclick = () => { if (i !== m?.[2]) N.sunucu({ type: 'team', team: i }); }; k.append(c); }
  if (L.big && (t.get(m?.[2])?.length || 0) > 1 && t.size < (L.tk || 20)) { const c = el('button', 'ek yn'); c.append(el('b', '', 'Yeni ekip'), el('span', 'bs', 'Kendi ekibini kur')); c.onclick = () => N.sunucu({ type: 'team', team: 0 }); k.append(c); } k.scrollTop = kay;
  const oy = L.st === 'oyun', hz = L.bot || t.size > 1 && [...t.values()].filter(l => l.length).length > 1; const sr = Mac.suruyor(); $('lbB').hidden = !b || oy || sr || !!L.quick; $('lbB').disabled = !hz; $('lbG').hidden = !(oy && !L.big && !m?.[3]) && !sr; $('lbM').hidden = !Mac.kip(); $('usK').replaceChildren(el('small', '', 'Oda'), N.code, el('small', '', `${pl.length + bl.length} / ${L.max}`)); $('usB').hidden = $('lbB').hidden; $('usB').disabled = $('lbB').disabled; { const e = $('usM'), b = el('s'); b.style.background = bant(m?.[2] || 1); e.replaceChildren(b, `Ekip ${m?.[2] || ''}: ` + (t.get(m?.[2]) || []).map(p => p[0] === N.me ? 'sen' : p[1]).join(', ')); } $('usY').hidden = !Hesap.H.acik; durum();
}
let snT = 0; function durum() { const L = N.lobi; if (!L || G.state !== 'lobi') return; const s = kalan(), ek = new Set((L.pl || []).map(p => p[2])).size; $('lbD').textContent = !N.ok ? 'Bağlantı koptu, yeniden bağlanılıyor' : L.st === 'oyun' ? (L.big ? 'Savaş sürüyor. Bitince sıradaki savaşa hazır olacaksın.' : Mac.kip() ? 'Maç sürüyor. Girince hemen oynarsın.' : 'Maç sürüyor. Girersen sıradaki raundda sahaya inersin.') : Mac.suruyor() ? 'Maç sürüyor. Girince hemen oynarsın.' : s !== null ? (L.big ? 'Helikopterler hazırlanıyor' : 'Maç başlamak üzere') : !L.bot && ek < 2 ? 'Başlamak için en az iki ekip gerekli' : L.owner === N.me ? 'Herkes gelince sen başlatırsın' : 'Odayı kuran oyunu başlatacak'; const g = N.ok && L.st !== 'oyun' && s !== null; if (g) snT = Math.max(snT, s, 1); else snT = 0; for (const n of [$('lbN'), $('usN')]) { n.hidden = !g; if (g) { n.textContent = s; n.style.setProperty('--k', s / snT); n.setAttribute('aria-label', `${s} saniye`); } } $('usD').textContent = msT > performance.now() ? msY : $('lbD').textContent; }
let msT = 0, msY = '';
setInterval(() => { if (G?.state === 'lobi') durum(); }, 500);
// sunucu maçı başlattıysa ve ben içindeysem haritaya gir
function basla(gir) { const L = N.lobi, m = ben(); if (!L || G.state !== 'lobi' || S.bas || (!gir && (L.st !== 'oyun' || !m?.[3] || S.seed === L.seed))) return false; S.seed = L.seed; S.bas = 1; S.akis = []; S.iz = null; S.bitti = 0; X.start('online').catch(X.fail).finally(() => { S.bas = 0; if (S.bekSon) { const s = S.bekSon; S.bekSon = null; N.onEnd(s); } }); return true; }
export function cik() { Ses.kapat(); Net.leave(); S.seed = 0; clearInterval(yT); }
export const menuye = () => { N.sunucu({ type: 'exit' }); cik(); X.menu(); };
export async function lobiye() { if (!N.pvp) return X.menu(); if (ben()?.[3]) N.sunucu({ type: 'exit' }); X.temiz(); await bekleme(); }

// ================= MAÇ =================
// küçük haritada iki üs: başlangıç noktası ve ona en uzak yer
function us(t) { const L = G.map.L, a = L.start; if (t === 1) return [a[0], a[1]]; let b = a, bd = 0; for (const p of L.spawn) { const d = Math.hypot(p[0] - a[0], p[1] - a[1]); if (d > bd) { bd = d; b = p; } } return [b[0], b[1]]; }
export function yerles(yer) { const P = G.P, q = us(N.takim), o = us(3 - N.takim), v = new T.Vector3(q[0], G.W.gy(q[0], q[1]), q[1]); P.pos.copy(yer || G.W.randomNear(v, .2, 2.8) || v); const yw = Math.atan2(-(o[0] - q[0]), -(o[1] - q[1])), g = P.pos.clone(), d = new T.Vector3(); g.y += 1.4; let en = -1, ey = yw; for (let i = 0; i < 16; i++) { const a = yw + i / 16 * 6.2832, w = G.W.ray(g, d.set(-Math.sin(a), 0, -Math.cos(a)), 14), s = (w ? w.t : 14) + 4 * Math.cos(a - yw); if (s > en) { en = s; ey = a; } } /* duvara değil, açık yöne bakarak başlar */ P.yaw = P.cy = ey; P.gr = G.t + 3; }
// maç başlarken bir kez: harita ve oyuncu hazır
export function hazirla() {
  S.vuran = null; S.oda = `${N.map} oda ${N.code}`; izlSil(); X.giy(N.takim); X.later(2.5, () => X.amm(`Kol bandajın ${bantAdi(N.takim)}`)); const P = G.P, L = N.lobi; for (const [k, n] of [['smg', 180], ['keles', 150], ['piyade', 80], ['shotgun', 35], ['sniper', 25], ['pistol', 51]]) P.res[k] = n; P.band = 2; S.akis = []; S.iz = null; S.bitti = 0; G.mnu = 0;
  if (Mac.kip()) return Mac.hazirla(); if (!G.ac) { S.ilk = { sg: P.sg, fg: P.fg, band: P.band, res: { ...P.res } }; yerles(); if (ben()?.[4]) { X.obj(`${L.rd || 1}. raund. Karşı ekibi tamamen düşür`); X.later(1, () => X.radio('Karşı ekip sahada. Birlikte hareket edin.')); } else { P.dead = true; P.dt = 9; X.obj('Sıradaki raundda sahaya ineceksin'); } }
}
// yeni raund: herkes kendi üssünde, dolu canla ve ilk mühimmatla başlar
function raund(m) {
  if (!pvp() || Mac.kip() || G.over || S.bas || G.state !== 'play') return; const P = G.P, a = N.takim - 1, rs = m.rs || [0, 0];
  if (m.st === 'bitti') { P.gr = 1e9; const w = m.win === N.takim; X.amm(m.win ? (w ? `${m.no}. raundu kazandınız` : `${m.no}. raundu karşı ekip aldı`) : `${m.no}. raund berabere`); Snd.sting?.(w); X.radio(`Raundlar: biz ${rs[a] | 0}, onlar ${rs[1 - a] | 0}.`); return; }
  S.vuran = null; X.formBit(); S.iz = null; P.izP = null; yerles(); X.dirilt(); const f = S.ilk; if (f) { Object.assign(P, { sg: f.sg, fg: f.fg, band: f.band, enj: 2, agr: 0, maske: 0, enT: 0, agT: 0, hk: null }); Canta.temizle(); for (const k in f.res) P.res[k] = Math.max(P.res[k] || 0, f.res[k]); } X.obj(`${m.no}. raund başladı`);
}
// ================= KUTLAMA =================
// son rakip düşünce beş saniye daha sürer: kazananlar silahlarını kaldırır, kendi bedenini karşıdan görür; elenenler onları izler
export function kutla(win, ms = 5000, bitince) {
  if (S.kut || G.over || G.state === 'end') return; const P = G.P, pv = pvp(), ben_ = !P.dead && (!pv || win === N.takim); S.kut = { t: ms / 1000, d: 0, f: bitince }; N.kut = pv ? win : -1; P.gr = 1e9; X.radio(ben_ || win === N.takim ? 'Bölge temiz. Hepinizi tebrik ederim.' : 'Savaş bitti.'); Snd.sting?.(ben_ || win === N.takim);
  const k = $('gkart'); k.replaceChildren(el('span', '', YER[G.ac ? G.map.L.id : N.map]), el('b', '', !pv || win === N.takim ? 'Kazandınız' : `Ekip ${win} kazandı`), el('p', '', !pv || win === N.takim ? (pv || N.peers.size ? 'Ayakta kalan son ekip sizsiniz' : 'Ayakta kalan son kişi sensin') : `${bantAdi(win)[0].toLocaleUpperCase('tr') + bantAdi(win).slice(1)} kol bandajlı ekip kutluyor`)); if (pv && !N.lobi?.big && win === N.takim) k.lastChild.textContent = 'Raundların çoğunu siz aldınız'; k.className = 'on'; document.documentElement.classList.add('kz');
  if (ben_ && !P.arac && !P.heli) { X.birakTetik(); S.kut.b = Net.bedenim(G); S.kut.y = P.yaw; G.kut3 = 1; }
}
export function kutBit() { if (!S.kut && !G.kut3) return; const b = S.kut?.b; if (b) { b.dispose(); G.M = G.M.filter(m => m !== b); } S.kut = null; G.kut3 = 0; $('gkart').className = ''; document.documentElement.classList.remove('kz'); }
// her karede; kendi bedenim varsa kamera önünde yavaşça döner
export function kutAdim(cam, dt) {
  const k = S.kut; if (!k) return; k.d += dt; k.t -= dt; if (k.t <= 0 && k.f) { const f = k.f; k.f = null; f(); return; } if (!k.b || G.over) return;
  Net.bedenYaz(G, k.b.net); const p = k.b.o.position, a = G.P.yaw + Math.PI + .55 - k.d * .16; v0.set(p.x, p.y + 1.45, p.z); v1.set(Math.sin(a), .10, Math.cos(a)).normalize(); const w = G.W.ray(v0, v1, 3.1), l = w ? Math.max(.7, w.t - .25) : 3.1; cam.position.copy(v0).addScaledVector(v1, l); cam.lookAt(v0.x, v0.y - .05, v0.z); if (Math.abs(cam.fov - 62) > .1) { cam.fov = 62; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true);
}
const dostlar = () => [...N.peers.values()].filter(p => N.dost(p)), ad = id => id === N.me ? 'Sen' : (N.lobi?.pl || []).find(p => p[0] === id)?.[1] || N.peers.get(id)?.name || 'Oyuncu';
// vuran kim: son 12 saniyede en son yaralayan
export function oldum(bildirildi) { const P = G.P, k = P.son && G.t - P.son.t < 12 ? P.son : null, sb = !k && !Mac.aktif() && G.ac && N.sonBot?.(); S.vuran = k ? { ad: ad(k.id) } : sb ? { ad: sb, bot: 1 } : null; if (Mac.aktif()) return Mac.oldum(); if (!bildirildi) { N.sunucu({ type: 'dead', by: k?.id || '', w: k?.w || P.neden || '' }); const bt = !k && G.ac && N.sonBot?.(); if (bt) { const d = { t: 'bk', o: N.name, v: N.me, p: null, n: bt, w: '', h: 0, tk: 0 }; N.olay(d); Acik.bkGel(d); } } /* 2 Oca: beni bot öldürdüyse adı herkesin satırına yazılır */ Canta.dusur(); if (G.ac) { if (P.sec) X.birak(P.sec), P.sec = null; X.birak(P.prim); } }
// ölünce arkadaşları izleme: ayakta kimse yoksa yanlış döner
export function izleAdim() {
  const P = G.P; if (P.dt < (S.kut ? 1.1 : S.elen ? 1.6 : 3.2)) return true; const kz = S.kut && N.kut > 0 ? N.kut : 0, d = (S.elen || kz ? [...N.peers.values()].filter(p => kz ? N.tm.get(p.id) === kz : !N.dost(p)) : dostlar()).filter(p => p.fr && !p.down && !p.fr.dead && performance.now() - p.seen < 4000);
  if (!S.iz || !d.includes(S.iz)) S.iz = d[S.izN % Math.max(1, d.length)] || null; if (S.iz) { P.izP = S.iz.fr.o.position; X.obj(`${S.iz.name}${S.elen ? ` (ekip ${N.tm.get(S.iz.id)})` : ''} izleniyor${d.length > 1 ? (X.touch ? ', değiştirmek için dokun' : ', değiştirmek için tıkla') : ''}`); } else P.izP = null; return !!S.iz;
}
/* 1 Oca: bir ekibin oyunda olan herkesi düşünce bir kez telsiz: KIRMIZI EKİP TAMAMEN ELENDİ! Durum sunucunun oda listesinden okunur */
function elenKontrol(L) { if (!pvp() || !L?.pl || L.st !== 'oyun') return; if (S.elS !== L.seed) { S.elS = L.seed; S.elT = new Set(); S.elG = new Set(); } const v = new Map(); for (const p of L.pl) { if (!p[3]) continue; const t = p[2]; if (!v.has(t)) v.set(t, 0); if (p[4]) v.set(t, v.get(t) + 1); S.elG.add(t); } if (v.size < 2) return; for (const [t, n] of v) if (!n && !S.elT.has(t)) { S.elT.add(t); const c = bant(t); S.akis.push({ y: `${bantAdi(t).toLocaleUpperCase('tr')} EKİP TAMAMEN ELENDİ!`, tg: 'TELSİZ', tc: c.startsWith('linear') ? undefined : c, el: 1, t: 3 }); } }
// her karede: bayılma, izleme ve raund arası
export function adim(dt) {
  const P = G.P, L = N.lobi; for (let i = S.akis.length - 1; i >= 0; i--) if ((S.akis[i].t -= dt) <= 0) S.akis.splice(i, 1); elenKontrol(L); if (Mac.aktif()) { P.izP = null; return Mac.adim(); } if (!P.dead || G.over || !L) { P.izP = null; if (S.iz) { S.iz = null; } return; }
  if (Bayil.adim(dt)) return; if (!G.ac) { if (L.st === 'oyun' && !izleAdim()) X.obj(L.ara ? 'Yeni raund başlıyor' : 'Raundun bitmesi bekleniyor'); return; }
  if (P.dt < 3.2) return; const sag = (L.pl || []).some(p => p[2] === N.takim && p[3] && p[4] && p[0] !== N.me);
  if (!sag) { // ekip tamamen düştü: savaş sürüyorsa rakipler izlenir
    if (!S.elen) { const l = (L.pl || []).filter(p => p[3] && p[4]); S.elen = 1; S.sira = new Set(l.map(p => p[2])).size + (L.bot ? Acik.botTakim() : 0) + 1; S.iz = null; if (!l.length && !S.bitti) { S.bitti = 1; X.later(.6, () => { if (!G.over) X.finish(false); }); return; } X.obj('Ekibin düştü'); X.radio(`Ekibin düştü, ${S.sira}. oldunuz. Rakipleri izleyebilir, elenenlerle konuşabilirsin.`); if (!X.touch) X.fare(); }
    $('izl').hidden = false; document.documentElement.classList.add('izl'); $('izY').textContent = `${S.sira}. sırada bitirdiniz`; izleAdim(); $('izS').hidden = [...N.peers.values()].filter(p => !p.down && !N.dost(p)).length < 2; if (S.elen < 2) { S.elen = 2; Hesap.izYaz(0); } return;
  }
  izleAdim();
}
export function izlSil() { Mac.sil(); S.elen = 0; S.sira = 0; $('izl').hidden = true; $('izC').hidden = true; document.documentElement.classList.remove('izl'); }
export const izle = () => { if (Mac.aktif()) return Mac.iste(); if (G.mode === 'online' && G.P?.dead && S.iz) { S.izN++; S.iz = null; } };
// izlerken kamera arkadaşın omuz arkasında durur, duvara girmez
const v0 = new T.Vector3(), v1 = new T.Vector3(); export function kamera(cam) {
  const f = S.iz?.fr; if (!f || !G.P.dead || G.P.bay) return false; const on = S.kut ? 3 : 2.1, y = f.yaw + (S.kut ? .45 : Math.PI), p = S.kut ? 0 : clamp(f.aimP || 0, -.6, .5); v0.copy(f.o.position); v0.y += f.crouch ? 1.35 : 1.75; v1.set(Math.sin(y) * .97 + Math.cos(y) * .28, .22, Math.cos(y) * .97 - Math.sin(y) * .28).normalize(); const w = G.W.ray(v0, v1, on), l = w ? Math.max(.25, w.t - .2) : on; cam.position.copy(v0).addScaledVector(v1, l); cam.rotation.set(p * .7 - .06, y, 0); if (Math.abs(cam.fov - 70) > .1) { cam.fov = 70; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true); X.LU.desat.value = 0; return true;
}
// sol üstteki liste: ekip, kalan ekipler, son olaylar
export function hud(q) {
  const L = N.lobi; if (!L) return; const add = (t, c) => { const o = el('div', c || '', t); q.append(o); }; if (!N.ok) { Acik.kfYaz([]); return add('Bağlantı bekleniyor', 'dw'); } if (Mac.aktif()) { Acik.kfYaz([]); return Mac.hud(add, S.akis); }
  if (L.big) { const s = new Set((L.pl || []).filter(p => p[3] && p[4]).map(p => p[2])).size + (L.bot ? Acik.botTakim() : 0); add(`${s} takım${L.max > 20 ? `, ${(L.pl || []).filter(p => p[3] && p[4]).length + (L.bot ? Acik.A.kal | 0 : 0)} kişi` : ''} ayakta`); } else { const a = N.takim - 1, rs = L.rs || [0, 0], g = performance.now() - N.lobiT, sn = Math.max(0, Math.ceil((L.sure - L.el - g) / 1000)), sg = t => (L.pl || []).filter(p => p[3] && p[4] && p[2] === t).length; add(`Raund ${L.rd || 1} / ${L.son || 3}   Biz ${rs[a] | 0}   Onlar ${rs[1 - a] | 0}`); add(L.ara ? `Yeni raund ${Math.max(0, Math.ceil((L.ara - g) / 1000))} sn` : `Ayakta ${sg(N.takim)} - ${sg(3 - N.takim)}   ${sn / 60 | 0}:${String(sn % 60).padStart(2, '0')}`); }
  for (const p of (L.pl || []).filter(p => p[2] === N.takim && p[0] !== N.me && p[3])) { const f = N.peers.get(p[0]); add(`${p[1]}  ${!p[4] ? 'düştü' : p[7] || f?.down ? 'baygın' : f ? Math.round(clamp(f.raw?.hp ?? 100, 0, 100)) + ' can' : ''}${f?.raw?.sp ? '  konuşuyor' : ''}`, f && (f.raw?.hp ?? 100) < 40 ? 'dw' : ''); }
  for (const p of N.peers.values()) if (!N.dost(p) && p.raw?.sp && (p.raw.sp === 2 || N.elendim()) && N.duyar(p.id) && Ses.yakin(p)) add(`${p.name} konuşuyor`); Acik.kfYaz(S.akis.slice(-(document.documentElement.classList.contains('low') ? 2 : 4)));
}

// ================= SUNUCUDAN GELENLER =================
export function init(x) {
  X = x; G = x.G; Mac.init(x, { us, yerles, kutla }); $('lbM').onclick = () => Mac.panel(1); Hesap.init({ show: X.show, touch: X.touch, oda: ac, yan: y => { yanK = y; }, gir: (k, yan) => gir(k, yan ? { yan } : {}), yaziGeldi: m => { if (G.state === 'play') { if ($('izl').hidden) S.akis.push({ y: `${m.ad}: ${m.t}`, t: 8 }); } else if (G.state === 'lobi' && !$('usp').hidden) { const p = el('p'); p.append(el('b', '', m.ad), m.t); $('usA').append(p); while ($('usA').children.length > 3) $('usA').firstChild.remove(); setTimeout(() => p.remove(), 9000); } } }); G.kutla = (win, y) => kutla(win, 5000, () => { G.over = null; X.finish(true, y); }); $('izS').onclick = () => izle(); $('izD').onclick = () => { G.over = 'fail'; lobiye().catch(X.fail); }; X.SET.bot ??= '1'; X.SET.omap ??= 'tasova'; $('m8').onclick = ac; $('odR').onclick = rastgele; $('odC').onclick = kur; $('odJ').onclick = () => gir($('odI').value, { sifre: $('odS').value.trim() });
  $('lbB').onclick = $('usB').onclick = () => N.sunucu({ type: 'start' }); $('usE').onclick = () => panel(1); $('usY').onclick = () => panel(1, 1); $('lbW').onclick = () => panel(0); $('lbG').onclick = () => { if (N.lobi?.st === 'oyun') N.sunucu({ type: 'enter' }); else if (Mac.suruyor()) basla(1); }; $('lbC').onclick = () => { cik(); X.menu(); ac(); };
  N.onLobi = m => { if (G.state === 'lobi') { ciz(); basla(); } };
  N.onMsg = t => { if (G.state === 'play') X.amm(t); else { $('lbD').textContent = t; msY = t; msT = performance.now() + 5000; if (G.state === 'lobi') $('usD').textContent = t; } };
  N.onRaund = raund;
  N.onBay = m => { S.akis.push({ ...tlz(m, 1), t: 3, b: m.peer === N.me || m.by === N.me }); if (m.by === N.me && G.state === 'play') X.amm(`${ad(m.peer)} bayıldı`); else if (m.peer !== N.me && G.state === 'play' && N.dost(m.peer)) X.radio(`${ad(m.peer)} yerde. Yanına gidip kaldırabilirsin.`); };
  N.onBk = d => { if (d.v) { const o = S.akis.find(a => a.y === (d.v === N.me ? 'Öldün.' : `${ad(d.v)} öldü.`)); const y = d.v === N.me ? d.y.replace(/^[^,]*, (.*) öldürüldü\./, 'Sen, $1 öldürüldün.') : d.y; if (o) { o.y = y; o.t = 3; return; } S.akis.push({ y, t: 3, b: d.v === N.me, ...ekTag(d.v) }); return; } const t = Net.botEkip(d.tk); S.akis.push({ y: d.y, t: 3, b: d.b, tg: bantAdi(t).toLocaleUpperCase('tr'), tc: bant(t).startsWith('linear') ? undefined : bant(t) }); if (S.akis.length > 30) S.akis.splice(0, S.akis.length - 30); }; // 1 Oca: botların öldüğü olaylar da listeye
  N.onKill = m => { if (Mac.kip() && !m.mac) return; if (m.peer === N.me && G.P?.bay) Bayil.dus(m.by, m.w, 1); S.akis.push({ ...tlz(m, 0), t: 3, b: m.peer === N.me || m.by === N.me }); /* 1 Oca: sunucunun gönderdiği ölüm olayından telsiz satırı, 3 sn */ if (m.by === N.me && m.peer !== N.me && G.state === 'play') { G.s.kills++; X.amm(`${ad(m.peer)} etkisiz`); } };
  N.onEnd = m => { if (Mac.kip()) { if (G.state === 'lobi') ciz(); return; } if (S.bas) { S.bekSon = m; return; } S.son = m; if (G.state === 'lobi') return ciz(); if (!pvp() || G.over) return; const w = m.win === N.takim && m.win > 0; G.P.gr = 1e9; X.later(S.kut ? .05 : 1.4, () => { if (!G.over) X.finish(w); }); };
  N.onZafer = m => { if (Mac.kip() || S.bas || !pvp() || G.state !== 'play') return; S.iz = null; kutla(m.win, clamp(+m.ms || 5000, 500, 9000)); };
  N.onKop = () => { if (pvp() && G.state === 'play') X.radio('Bağlantı koptu, yeniden deneniyor.'); };
  N.onPes = t => { if (G.state === 'play') { G.over = 'fail'; } if (G.state === 'play' || G.state === 'lobi') { cik(); X.menu(); ac(); $('odM').textContent = t || 'Oda kapandı.'; } };
  N.onGeri = don => { if (N.pvp) { if (don && G.state === 'play' && !G.over) { for (const [, d] of N.kv) N.onEv?.('', d); X.radio('Bağlantı geri geldi, devam.'); return; } if (G.state === 'play') { G.over = 'fail'; lobiye(); } else if (G.state === 'lobi') { S.seed = 0; ciz(); } } else for (const [, d] of N.kv) N.onEv?.('', d); };
  return x;
}
// bitiş ekranı
export function ekran(win) { if (Mac.aktif()) return Mac.ekran(win);
  const L = S.son || N.lobi, s = G.s, acc = s.shots ? Math.round(100 * Math.min(1, s.hits / s.shots)) : 0, mm = `${G.t / 60 | 0}:${String(G.t % 60 | 0).padStart(2, '0')}`, m = (L?.pl || []).find(p => p[0] === N.me), it = [[mm, 'süre'], ['%' + acc, 'isabet'], [s.kills, 'etkisiz'], [m?.[6] ?? (G.P.dead ? 1 : 0), 'düşme']];
  if (!N.lobi?.big) { const a = N.takim - 1, b = L?.rs || [0, 0], es = b[0] === b[1]; return { baslik: win ? 'Maçı kazandınız' : es ? 'Berabere' : 'Maçı kaybettiniz', yazi: 'Kazanılan raundlar. Bekleme alanına dönüp yeniden oynayabilirsiniz.', rank: `${b[a]} - ${b[1 - a]}`, d1: 'Bekleme alanına dön', it }; }
  const ek = new Set((L?.pl || []).filter(p => p[3] && p[4] && p[2] !== N.takim).map(p => p[2])).size + (N.lobi.bot ? Acik.botTakim() : 0), sr = win ? 1 : S.sira || ek + 1; return { baslik: win ? 'Son ayakta kalan ekip sizsiniz' : 'Ekibin düştü', yazi: win ? G.map.L.id === 'konya' ? 'Alan kapandı, şehirde başka kimse kalmadı.' : 'Alan kapandı, vadide başka kimse kalmadı.' : `${sr}. sırada bitirdiniz.`, rank: '#' + sr, d1: 'Bekleme alanına dön', it };
}
