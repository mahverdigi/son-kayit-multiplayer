// 4'e 4, on dakikalık maç: ölen beş saniye sonra kendi bölgesinde doğar, süre bitince çok vuran ekip kazanır.
// Sunucu bu kipi bilmez, kendi raundlarını sayar; o iletiler burada gösterilmez, ölümler de ona bildirilmez.
// Sayı: her oyuncu kendi ölüm kaydını (kaç kez öldü, onu kim kaç kez vurdu) 'mo' olayıyla odada saklatır.
//   Sayı bu kayıtların toplamıdır: hangi sırayla gelirse gelsin herkeste aynı çıkar, biri düşünce bozulmaz.
// Süre: hakem tutar ('mac' olayı, kl: kalan süre; r alanı net.js'in tur sayısıdır, kullanılmaz). Hakem, maçta olanların oda listesindeki ilkidir; çıkarsa sıradaki kendi saatiyle sürdürür.
import * as T from 'three';
import * as Net from './net.js';
import * as Dur from './durbun.js';
import * as Env from './envanter.js';
import * as Snd from './sound.js';
import { bant } from './ekip.js';
const N = Net.N, $ = id => document.getElementById(id), hyp = Math.hypot, an = () => performance.now(), int = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a;
const el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y !== undefined) e.textContent = y; return e; };
export const AY = { sure: 600e3, hazir: 12e3, dogus: 5, koru: 3, bolge: 8 }; // maç, hazırlık, geri doğma, doğuş koruması, silah değiştirilen alan (m)
const TUF = { smg: 'SAR 109T', keles: 'KELEŞ', piyade: 'MPT-76', shotgun: 'ESCORT', sniper: 'BORA-12' }, TK = Object.keys(TUF), MAG = { smg: 30, keles: 30, piyade: 20, shotgun: 7, sniper: 5, pistol: 17, knife: 0 }, YED = { smg: 180, keles: 150, piyade: 80, shotgun: 35, sniper: 25, pistol: 51, knife: 0 };
let X, G, F; // F: savas.js'ten gelenler
export const M = { id: 0, bit: 0, sure: AY.sure, son: null, rec: new Map() };

// oda bu kipte mi (kod söyler); aktif: maçın içindeyim
export const kip = () => N.pvp && !!N.lobi && !N.lobi.big && N.alt === 'mac';
export const aktif = () => !!M.id && kip() && G?.mode === 'online';
const kalan = () => M.bit ? M.bit - an() : null, hazirlik = () => { const r = kalan(); return r === null || r > M.sure; };
const sn = ms => Math.max(0, Math.ceil(ms / 1000)), saat = ms => { const s = sn(ms); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };

// ================= HAKEM =================
const icinde = id => { if (id === N.me) return aktif() && G.state === 'play' && !document.hidden; const p = N.peers.get(id); return !!p?.raw && !p.raw.l && !p.idle && an() - p.seen < 5000; };
export const hakem = () => (N.lobi?.pl || []).find(p => icinde(p[0]))?.[0] || '';
const gelis = new WeakMap(), geldi = d => { if (!gelis.has(d)) gelis.set(d, an()); return gelis.get(d); }; // saklanan süre bilgisinin bize ulaştığı an
const kvSure = () => { const d = N.kv.get('mac'); return d && !d.s && int(d.m, 0, 2 ** 31) ? int(d.kl, -9e3, 7e5) - (an() - geldi(d)) : 0; };
// bekleme alanındayken: odada maç sürüyor mu
export const suruyor = () => kip() && kvSure() > 8000 && [...N.peers.values()].some(p => p.raw && !p.raw.l && !p.idle && an() - p.seen < 6000);
const yay = () => { const s = M.son, a = s ? s.a : skor(); M.yT = an(); N.olay({ t: 'mac', m: M.id, kl: Math.round(M.bit - an()), u: M.sure, s: s ? 1 : 0, w: s?.w | 0, a, y: s?.y | 0 }, 'mac'); };
function nabiz() {
  if (!G || !aktif() || M.son || G.state !== 'play' || !N.ok) return; const t = an(), h = hakem() === N.me, L = N.lobi;
  // sunucu kendi maçını yeniden sayınca ya da bağlantı tazelenince sakladıkları silinir: yeniden bildirilir
  if (L.seed !== M.sd || N.room !== M.oda) { M.sd = L.seed; M.oda = N.room; yayKayit(); if (h && M.bit) yay(); }
  const var_ = k => (L.pl || []).some(p => p[2] === k && icinde(p[0]));
  if (!M.bit) {
    if (h) { if ((var_(1) && var_(2) && t - M.gir > 1500) || t - M.gir > 30e3) { M.sure = AY.sure; M.bit = t + AY.hazir + AY.sure; yay(); } } else if (t - (M.sor || 0) > 2000) { M.sor = t; N.olay({ t: 'mi', m: M.id }); } return;
  }
  const r = M.bit - t, a = skor(), kz = a[0] === a[1] ? 0 : a[0] > a[1] ? 1 : 2; if (!h) { if (r < -6000) bitir(kz, a, 0); return; }
  if (r <= 0) return bitir(kz, a, 0, 1); if (t - M.yT > 4000) yay();
  // karşı ekipte kimse kalmadıysa (yüklenenler ve kopup dönecekler sayılır) maç biter
  const bos = k => !(L.pl || []).some(p => p[2] === k && (p[3] || icinde(p[0]))), b = bos(1) ? 2 : bos(2) ? 1 : 0; if (!b) M.bosT = 0; else if (!M.bosT) M.bosT = t; else if (t - M.bosT > 9000) bitir(b, a, 1, 1);
}

// ================= SAYI =================
export const skor = () => { const a = [0, 0]; for (const r of M.rec.values()) for (const i in r.k) a[2 - r.e] += r.k[i]; return a; };
const ben = () => { let r = M.rec.get(N.me); if (!r) M.rec.set(N.me, r = { i: N.me, e: N.takim, ad: N.name, n: 0, k: {} }); return r; };
const vurus = i => { let n = 0; for (const r of M.rec.values()) n += r.k[i] || 0; return n; };
const yayKayit = x => { const r = ben(); N.olay({ t: 'mo', m: M.id, i: r.i, e: r.e, ad: r.ad, n: r.n, k: { ...r.k }, ...x }, 'mo' + N.me); };
function kayitAl(id, d, canli) {
  if (d.m !== M.id) return; const i = id || (typeof d.i === 'string' ? d.i.slice(0, 8) : ''); if (!i || i === N.me) return; const o = M.rec.get(i), n = int(d.n, 0, 999); if (o ? n < o.n : M.rec.size > 40) return;
  const k = {}; let q = 0; if (d.k && typeof d.k === 'object') for (const a in d.k) if (/^[\w-]{1,8}$/.test(a) && q++ < 20) k[a] = int(d.k[a], 0, 999);
  M.rec.set(i, { i, e: N.tm.get(i) || int(d.e, 1, 2), ad: Net.cleanName(d.ad) || 'Oyuncu', n, k });
  if (canli && n > (o?.n || 0) && typeof d.b === 'string') N.onKill?.({ peer: i, by: d.b.slice(0, 8), w: typeof d.w === 'string' ? d.w.slice(0, 8) : '', mac: 1 });
}
function gelen(id, d) {
  if (d?.t !== 'mo' && d?.t !== 'mac' && d?.t !== 'mi') return false; if (d.t === 'mac') geldi(d); if (!aktif() || M.son) return true;
  if (d.t === 'mo') kayitAl(id, d, !!id); else if (d.t === 'mi') { if (M.bit && hakem() === N.me && an() - M.yT > 300) yay(); }
  else {
    if (d.m !== M.id) { if (M.bit) return true; M.id = int(d.m, 1, 2 ** 31); kvOku(); yayKayit(); }
    if (d.s === 1) { const a = Array.isArray(d.a) ? [int(d.a[0], 0, 9999), int(d.a[1], 0, 9999)] : skor(), r = kalan(); if (d.y !== 1 && r !== null && r > 20e3) return true; /* süresi dolmamış maç bitirilemez */ bitir(int(d.w, 0, 2), a, d.y === 1 ? 1 : 0); return true; }
    if (id && (!M.bit || (hakem() !== N.me && hakem() === id))) { const b = an() + int(d.kl, -9e3, 7e5); M.sure = int(d.u, 1e4, 6e5); if (!M.bit || Math.abs(b - M.bit) > 350) M.bit = b; }
  } return true;
}
const kvOku = () => { for (const d of N.kv.values()) if (d?.t === 'mo') kayitAl('', d); };

// ================= SİLAH DÜZENİ =================
export function duzen() { const d = X.SET.duzen && typeof X.SET.duzen === 'object' ? X.SET.duzen : {}, a = TUF[d.a] ? d.a : TUF[X.SET.prim] ? X.SET.prim : 'smg', b = TUF[d.b] && d.b !== a ? d.b : a === 'sniper' ? 'keles' : 'sniper', o = d.o && typeof d.o === 'object' ? d.o : {}; return { a, b, o: { ...o }, du: k => Dur.gecer(k, o[k]) }; }
function donat() {
  const P = G.P, d = duzen(); Object.assign(P, { prim: d.a, sec: d.b, sus: {}, uz: {}, semi: false, rl: null, atk: null, sg: 2, fg: 1, band: 2, enj: 1, agr: 0, maske: 0, fisek: 0, enT: 0, agT: 0, hk: null, zirh: 0, kn: 0, d2: 0, d4: 0, d8: 0, skt: 0, uj_smg: 0, uj_keles: 0, uj_piyade: 0, uj_pistol: 0, uj_sniper: 0, ammo: { ...MAG }, res: { ...YED } });
  P.du = Dur.ilk(); for (const k of [d.a, d.b, 'pistol']) P.du[k] = d.du(k); Env.yuvaKur([d.a, d.b]); $('bM').classList.remove('on'); X.ekGor(); X.setGun(d.a, true);
}
// 1 ve 2 tüfek yuvaları, 3 tabanca, 4 bıçak
const sec = i => { const P = G.P, y = Env.yuva(), k = [y[0], y[1], 'pistol', 'knife'][i - 1]; if (!k) return X.amm('Bu yuva boş'); k === P.sec ? X.sirt() : X.setGun(k); };
function tus(e) {
  if (e.repeat || !G || G.state !== 'play' || !aktif() || /^(INPUT|TEXTAREA)$/.test(e.target?.tagName)) return false; const c = e.code; if (pn && (c === 'Escape' || c === 'KeyO' || c === 'Enter')) { e.preventDefault(); panel(0); return true; } if (G.mnu || G.over || M.son) return false;
  if (c === 'KeyO') { iste(); return true; } const i = /^Digit([1-4])$/.exec(c); if (!i || G.P.dead) return false; sec(+i[1]); return true;
}
addEventListener('keydown', e => { if (tus(e)) e.stopImmediatePropagation(); }, true); // oyunun tuş dinleyicisinden önce

// ================= DOĞUŞ =================
const V = (x, y, z) => new T.Vector3(x, y, z), bolgede = () => { const a = F.us(N.takim); return hyp(G.P.pos.x - a[0], G.P.pos.z - a[1]) < AY.bolge; };
// kendi bölgesinde, rakibin uzağında ve görmediği bir yer; bölge basıldıysa kendi yarısında başka yer
function dogusYeri() {
  const W = G.W, L = G.map.L, a = F.us(N.takim), b = F.us(3 - N.takim), l = [...N.peers.values()].filter(p => p.fr && !p.down && icinde(p.id)), rk = l.filter(p => !N.dost(p)).map(p => p.fr.o.position), ds = l.filter(p => N.dost(p)).map(p => p.fr.o.position), g = V(0, 0, 0), h = V(0, 0, 0); let en = null, ep = -1e9;
  const dene = (x, z, ceza, n, R) => { const o = V(x, W.gy(x, z), z), o1 = o.clone().setY(o.y + 1.3); for (let i = 0; i < n; i++) { const q = W.randomNear(o, .2, R); if (!q || !W.los(o1, g.set(q.x, q.y + 1.3, q.z))) continue; let u = 99, s = Math.random() * 2 - ceza; for (const p of rk) { const m = hyp(p.x - q.x, p.z - q.z); u = Math.min(u, m); if (m < 45 && W.los(h.set(p.x, p.y + 1.5, p.z), g)) s -= 12; } s += Math.min(u, 24); if (u < 9) s -= 45; if (ds.some(p => hyp(p.x - q.x, p.z - q.z) < 1)) s -= 6; if (s > ep) { ep = s; en = q; } } };
  dene(a[0], a[1], 0, 16, 4.5); if (ep < 10) for (const p of L.spawn) { const m = hyp(p[0] - a[0], p[1] - a[1]); if (m < hyp(p[0] - b[0], p[1] - b[1])) dene(p[0], p[1], 5 + m * .12, 2, 1.8); } return en;
}
const koru = s => { const P = G.P; P.gr = G.t + s; M.kr = an() + s * 1000; /* gerçek saatle biter: yavaş telefonda uzamaz */ M.at = G.s.shots; M.th = P.thr || 0; };
function dog() { F.yerles(dogusYeri()); X.dirilt(); donat(); koru(AY.koru); M.dogT = 0; panel(0); kart(); X.obj('Yeniden sahadasın'); }
// maça girerken bir kez; oyuncu ve harita hazır
export function hazirla() {
  const r = kvSure(), L = N.lobi; Object.assign(M, { id: r > 0 ? int(N.kv.get('mac').m, 1, 2 ** 31) : L.seed, bit: r > 0 ? an() + r : 0, sure: r > 0 ? int(N.kv.get('mac').u, 1e4, 6e5) : AY.sure, son: null, rec: new Map(), gir: an(), yT: 0, sor: 0, bosT: 0, sd: L.seed, oda: N.room, dogT: 0, actim: 0, bas: 0, bir: 0, vur: '', uy: '', ek: '', ut: 0 });
  kur(); document.documentElement.classList.add('mac'); $('mcU').hidden = false; { const [a, b] = $('mcU').querySelectorAll('s'); a.style.background = bant(N.takim); b.style.background = bant(3 - N.takim); }
  kvOku(); const o = N.kv.get('mo' + N.me); if (o?.m === M.id && o.i === N.me) M.rec.set(N.me, { i: N.me, e: N.takim, ad: N.name, n: int(o.n, 0, 999), k: { ...o.k } }); yayKayit();
  F.yerles(dogusYeri()); donat(); koru(AY.koru); X.obj(M.bit && !hazirlik() ? 'Maça katıldın' : 'Maç hazırlanıyor');
}
// öldüm: kaydım odaya gider, geri sayım başlar
export function oldum() {
  const P = G.P, k = P.son && G.t - P.son.t < 12 ? P.son : null, t = k && N.tm.get(k.id), b = t && t !== N.takim ? k.id : '', w = k?.w || P.neden || '', r = ben(); r.n++; if (b) r.k[b] = (r.k[b] || 0) + 1;
  yayKayit({ b, w }); M.dogT = an() + AY.dogus * 1000; M.vur = b ? `${M.rec.get(b)?.ad || N.peers.get(b)?.name || 'Bir oyuncu'} seni vurdu` : 'Saf dışı kaldın'; N.onKill?.({ peer: N.me, by: b, w, mac: 1 });
}
function bitir(w, a, y, yolla) {
  if (M.son) return; M.son = { w, a, y }; if (yolla) yay(); const P = G.P, k = a[N.takim - 1], o = a[2 - N.takim]; P.gr = 1e9; panel(0); kart(); X.birakTetik(); setTimeout(() => { if (kip()) N.sunucu({ type: 'exit' }); }, 1200); // sunucunun maçı da kapansın
  ust(1); if (!w) { X.obj(`Süre doldu, berabere. ${k} - ${o}`); Snd.sting?.(false); setTimeout(() => { if (M.son && !G.over && G.state === 'play') X.finish(false); }, 3000); return; }
  F.kutla(w, 4500, () => X.finish(w === N.takim)); const g = $('gkart'); if (g.children[2]) g.children[2].textContent = y ? 'Karşı ekip maçtan ayrıldı' : `Sayı ${k} - ${o}`;
}
// ================= HER KARE =================
export function adim() {
  const P = G.P; if (G.over) return kart(); etiket(); ust(); if (M.son) return; const hz = hazirlik(), t = an();
  if (hz) { // hazırlık: kimse vurulmaz, ateş edilmez, bölgeden çıkılmaz
    P.gr = G.t + 1; P.thr = G.t + .3; X.birakTetik(); const y = M.yer ??= P.pos.clone(); if (!M.actim) { M.actim = 1; M.yer = P.pos.clone(); panel(1); } else if (hyp(P.pos.x - y.x, P.pos.z - y.z) > 5) { P.pos.x = M.ox; P.pos.z = M.oz; P.vx = P.vz = 0; } M.ox = P.pos.x; M.oz = P.pos.z;
  } else {
    if (!M.bas) { M.bas = 1; if (M.actim) { panel(0); koru(AY.koru); X.obj('Maç başladı'); X.radio('On dakikanız var. Birlikte hareket edin.'); } } if (!M.bir && kalan() < 60e3 && M.sure > 120e3) { M.bir = 1; X.radio('Son bir dakika.'); }
    if (P.gr > G.t && P.gr < 1e8 && (t >= M.kr || G.s.shots !== M.at || P.atk || (P.thr || 0) > M.th)) P.gr = 0; // ateş edenin koruması biter
    if (P.dead) { if (!M.dogT) M.dogT = t + AY.dogus * 1000; if (t >= M.dogT && !X.yaziyor()) dog(); /* geri bildirim yazarken doğulmaz */ else kart(sn(M.dogT - t)); }
  }
  if (pn) durum();
}
setInterval(nabiz, 500);

// ================= EKRAN =================
const CSS = `#mcU{left:50%;top:calc(8px + var(--t));transform:translateX(-50%);display:flex;align-items:center;gap:14px;font-weight:700;z-index:6}#mcU[hidden]{display:none}#mcU span{display:flex;align-items:center;gap:8px;font-size:18px;min-width:86px}#mcU span:first-child{justify-content:flex-end}#mcU s{width:7px;height:20px;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.6)}#mcU b{font:400 30px/1 'Saira Stencil One','Barlow Condensed',sans-serif;min-width:20px;text-align:center}#mcU>i{font-style:normal;font-size:24px;min-width:62px;text-align:center;padding:2px 10px;border-radius:8px;background:rgba(8,10,9,.62)}#mcU>i.az{color:#ff9c86}#mcU em{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:3px;font-style:normal;font-size:15px;white-space:nowrap;color:#a9d08a}.mac #obj{top:calc(66px + var(--t))}.low #mcU{top:calc(4px + var(--t));gap:8px}.low #mcU span{font-size:14px;gap:5px;min-width:62px}.low #mcU b{font-size:22px;min-width:15px}.low #mcU s{height:15px;width:6px}.low #mcU>i{font-size:18px;min-width:46px;padding:1px 7px}.low #mcU em{font-size:13px;margin-top:1px}.low.mac #obj{top:calc(44px + var(--t))}.low.mac #radio{top:calc(70px + var(--t))}
#mcO{position:fixed;z-index:9;left:50%;bottom:calc(var(--vh)*13);transform:translateX(-50%);display:flex;align-items:center;gap:16px;padding:10px 12px 10px 20px;border-radius:14px;background:rgba(8,10,9,.8);white-space:nowrap}#mcO[hidden]{display:none}#mcO>b{font:400 44px/1 'Saira Stencil One','Barlow Condensed',sans-serif;min-width:28px;text-align:center;color:#f0bd2c}#mcO span{font-weight:600;font-size:18px;line-height:1.2}#mcO small{display:block;color:var(--dim);font-size:15px;font-weight:500}.low #mcO{bottom:calc(16px + var(--b));padding:6px 8px 6px 14px;gap:12px}.low #mcO>b{font-size:34px}.low #mcO span{font-size:16px}.low #mcO .op{min-height:42px;padding:4px 12px;font-size:16px}.mcd .b:not(#bP):not(#bV1):not(#bV2),.mcd #js,.mcd #ws,.mcd #bE{display:none!important}
#mcS{position:fixed;z-index:14;left:50%;top:50%;transform:translate(-50%,-50%);width:min(860px,calc(var(--vw)*94));max-height:calc(var(--vh)*94);overflow-y:auto;scrollbar-width:none;touch-action:pan-y;padding:16px 20px 18px;border-radius:14px;background:rgba(10,12,11,.94);border:1px solid var(--line)}#mcS[hidden]{display:none}.mcb{display:flex;align-items:center;gap:16px;margin:0 0 12px}.mcb h3{margin:0;font:400 28px/1 'Saira Stencil One','Barlow Condensed',sans-serif}.mcb p{flex:1;margin:0;color:var(--dim);font-size:18px;line-height:1.15}.mcg{display:grid;grid-template-columns:1fr 1fr .74fr;gap:18px}.mcg h4{margin:0 0 7px;font-size:18px;font-weight:700}.mcg h4 b{display:inline-block;min-width:22px;margin-right:7px;text-align:center;border-radius:5px;background:var(--ink);color:#111;line-height:22px}.mcl{display:flex;flex-direction:column;gap:6px}.mcl .op{display:flex;align-items:center;gap:12px;min-height:50px;padding:4px 12px;font-size:19px;text-align:left;background:rgba(16,19,18,.8)}.mcl .op i{flex:0 0 96px;height:30px;background:var(--dim);-webkit-mask:var(--s) left center/contain no-repeat;mask:var(--s) left center/contain no-repeat}.mcl .op.on,.mcd2 .op.on{color:var(--ink);background:rgba(240,189,44,.10);border-color:#f0bd2c;box-shadow:inset 0 0 0 1px #f0bd2c}.mcl .on i{background:var(--ink)}.mcd2{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px}.mcd2 .op{min-height:38px;padding:2px 10px;font-size:16px}.mcg p{margin:10px 0 0;color:var(--dim);font-size:16px;line-height:1.3}
.low #mcS{padding:8px 12px 10px}.low .mcb{margin:0 0 6px;gap:12px}.low .mcb h3{font-size:21px}.low .mcb p{font-size:15px}.low .mcb .go{min-height:42px;font-size:17px;padding:4px 20px}.low .mcg{gap:12px}.low .mcg h4{font-size:15px;margin:0 0 4px}.low .mcg h4 b{min-width:18px;line-height:18px}.low .mcl{gap:4px}.low .mcl .op{min-height:40px;padding:2px 9px;font-size:16px;gap:9px}.low .mcl .op i{flex-basis:70px;height:21px}.low .mcd2{margin-top:6px;gap:4px}.low .mcd2 .op{min-height:36px;padding:0 6px;font-size:14px}.low .mcg p{font-size:14px;margin-top:7px}
#mcT{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:0 0 16px}#mcT[hidden]{display:none}#mcT div{min-width:0}#mcT p{display:grid;grid-template-columns:minmax(0,1fr) 74px 54px;gap:8px;margin:0;padding:5px 10px;font-size:18px;line-height:1.2;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}#mcT p b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}#mcT p span{text-align:right}#mcT p:first-child{color:var(--dim);font-size:15px}#mcT p:first-child s{display:inline-block;width:6px;height:13px;border-radius:3px;margin-right:7px;vertical-align:-1px}#mcT p.bn{background:rgba(240,189,44,.12)}.low.mac #end{padding-top:calc(6px + var(--t))}.low.mac #rank{font-size:34px;margin:0}.low.mac #end h2{font-size:24px;margin:0}.low.mac #eS{margin:0;font-size:15px}.low.mac #eG{display:none}.low #mcT{gap:12px;margin:4px 0 8px}.low #mcT p{padding:2px 8px;font-size:15px}.low #mcT p:first-child{font-size:13px}
#mtS{display:none}#oda:has(.om [data-v=fab].on) #mtS,#oda:has(.om [data-v=liman].on) #mtS,#oda:has(.om [data-v=gecit].on) #mtS{display:flex}#mtS .op{white-space:nowrap}.low #oda #mtS .op{padding:2px 8px}`;
let pn = 0, hz_ = 0; export const acikMi = () => !!pn;
function kur() {
  if (hz_) return; hz_ = 1; const kp = $('can').parentNode; document.head.append(el('style', '', CSS));
  const u = el('div'); u.id = 'mcU'; u.hidden = true; { const a = el('span'), b = el('span'); a.append(el('s'), 'Biz', el('b', '', '0')); b.append(el('b', '', '0'), 'Onlar', el('s')); u.append(a, el('i', '', '10:00'), b, el('em')); } $('hud').append(u);
  const o = el('div'); o.id = 'mcO'; o.hidden = true; { const s = el('span', '', 'Yeniden doğuyorsun'); s.append(el('small')); const b = el('button', 'op', 'Silah düzeni' + (X.touch ? '' : ' (O)')); b.onclick = () => iste(); o.append(el('b', '', '5'), s, b); } kp.append(o);
  const s = el('div'); s.id = 'mcS'; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Silah düzeni'); kp.append(s);
  const t = el('div'); t.id = 'mcT'; t.hidden = true; $('eG').after(t);
  // panel açıkken fare serbest kalır
  document.addEventListener('pointerlockchange', () => { if (pn && document.pointerLockElement) X.fare(); });
}
// ölüyken alttaki kart; değer yoksa gizlenir
let kk = -1; function kart(k = 0) { if (!hz_ || k === kk) return; kk = k; $('mcO').hidden = !k; document.documentElement.classList.toggle('mcd', !!k); if (k) { $('mcO').firstChild.textContent = k; $('mcO').querySelector('small').textContent = M.vur; } }
function ust(hemen) {
  const t = an(); if (!hemen && t - M.ut < 150) return; M.ut = t; const a = M.son?.a || skor(), P = G.P, r = kalan(), hz = hazirlik(), kr = !hz && !P.dead && !M.son && P.gr > G.t && P.gr < 1e8 ? sn(M.kr - t) : 0, y = M.son ? '0:00' : r === null ? saat(M.sure) : saat(Math.min(r, M.sure)), e = r === null ? 'Öteki ekip bekleniyor' : hz ? `Maç ${sn(r - M.sure)} saniye sonra başlıyor` : kr ? `Doğuş koruması ${kr}` : '', q = [a, y, e].join('|'); if (q === M.uy) return; M.uy = q;
  const u = $('mcU'), [x, z] = u.querySelectorAll('b'); x.textContent = a[N.takim - 1]; z.textContent = a[2 - N.takim]; const s = u.querySelector('i'); s.textContent = y; s.classList.toggle('az', !hz && r < 30e3); u.querySelector('em').textContent = e;
}
// silah listesindeki tuş numaraları yuvalara göre yazılır; tüfekler yerini değiştirmez
function etiket(sil) {
  const c = $('ws')?.children; if (!c) return; if (sil) { ['1', '2', '3', , '1'].forEach((y, i) => { c[i].firstElementChild.textContent = y; c[i].style.order = ''; }); return; }
  const P = G.P, y = Env.yuva(), a = y.indexOf(P.prim), b = y.indexOf(P.sec), k = [a, b].join(); if (k === M.ek) return; M.ek = k; c[0].firstElementChild.textContent = a < 0 ? 3 : a + 1; c[4].firstElementChild.textContent = b + 1; c[1].firstElementChild.textContent = 3; c[2].firstElementChild.textContent = 4; c[0].style.order = a - 2; c[4].style.order = b - 2;
}
// sol üstteki liste
export function hud(add, akis) {
  for (const p of (N.lobi.pl || [])) { if (p[2] !== N.takim || p[0] === N.me) continue; const f = N.peers.get(p[0]), i = icinde(p[0]), c = Math.round(Math.max(0, Math.min(100, +f?.raw?.hp || 0))); add(`${p[1]}  ${!i ? 'yolda' : f.down ? 'düştü' : c + ' can'}${f?.raw?.sp ? '  konuşuyor' : ''}`, i && !f.down && c < 40 ? 'dw' : ''); }
  add(`Sen  ${vurus(N.me)} öldürme, ${ben().n} ölüm`); for (const a of akis.slice(-(document.documentElement.classList.contains('low') ? 2 : 4))) add(a.y, a.b ? 'dw' : '');
}

// ---- silah düzeni ekranı: maçtan önce, ölüyken ve kendi bölgesindeyken
export function iste() { if (!aktif() || M.son || G.over) return; if (G.P.dead || hazirlik() || bolgede()) return panel(1); X.amm('Silahlarını doğuş bölgende ya da ölünce değiştirirsin'); }
export function panel(ac) {
  if (!ac && !pn) return; kur(); pn = ac ? 1 : 0; $('mcS').hidden = !ac; if (X.touch && G.state === 'play') $('tc').hidden = !!ac || !!G.mnu; if (ac) { ciz(); X.fare(); X.dokunBirak(); return; } if (G.state === 'play' && !X.touch && !G.P.dead && !G.mnu && !G.over && !M.son) X.lock();
}
const sakla = d => { X.SET.duzen = { a: d.a, b: d.b, o: d.o }; X.save(); if (aktif() && G.state === 'play' && !G.P.dead && !G.over && !M.son && (hazirlik() || bolgede())) donat(); ciz(); };
const DAD = { '': 'Dürbünsüz', kn: 'Kırmızı nokta', d2: '2x', d4: '4x', d8: '8x' };
function durum() { const p = $('mcS').querySelector('.mcb p'), y = G.state !== 'play' ? 'Maça ve her doğuşa bunlarla başlarsın' : G.P.dead && M.dogT ? `${sn(M.dogT - an())} saniye sonra doğuyorsun` : hazirlik() ? (M.bit ? `Maç ${sn(kalan() - M.sure)} saniye sonra başlıyor` : 'Öteki ekip bekleniyor') : 'Kendi bölgendesin, seçtiğin hemen gelir'; if (p && p.textContent !== y) p.textContent = y; }
function ciz() {
  const d = duzen(), s = $('mcS'), b = el('div', 'mcb'), t = el('button', 'go', 'Tamam'); t.onclick = () => panel(0); b.append(el('h3', '', 'Silah düzeni'), el('p'), t); const g = el('div', 'mcg'), bas = (n, y) => { const h = el('h4'); h.append(el('b', '', n), y); return h; };
  const dur = k => { const q = el('div', 'mcd2'); for (const o of ['', ...Dur.UY[k]]) { const e = el('button', 'op' + (d.du(k) === o ? ' on' : ''), DAD[o]); e.setAttribute('aria-pressed', d.du(k) === o); e.onclick = () => { d.o[k] = o; sakla(d); }; q.append(e); } return q; };
  for (const [n, y] of [[1, 'a'], [2, 'b']]) { const c = el('div'), l = el('div', 'mcl'); for (const k of TK) { const e = el('button', 'op' + (d[y] === k ? ' on' : '')), i = el('i'); i.style.setProperty('--s', `url(${new URL(`img/s_${k}.png`, document.baseURI)})`); e.setAttribute('aria-pressed', d[y] === k); e.append(i, TUF[k]); e.onclick = () => { const z = y === 'a' ? 'b' : 'a'; if (d[z] === k) d[z] = d[y]; d[y] = k; sakla(d); }; l.append(e); } c.append(bas(n, 'Ana silah'), l, dur(d[y])); g.append(c); }
  const c = el('div'); c.append(bas(3, 'Tabanca'), dur('pistol'), el('p', '', 'Bıçak, iki bandaj, iki sis ve bir el bombası her doğuşta yanında.')); g.append(c); s.replaceChildren(b, g); durum();
}
// ---- sonuç: kişi başı öldürme ve ölüm
export function ekran(win) {
  $('pause').hidden = true; const s = M.son || { w: 0, a: skor(), y: 0 }, i = N.takim - 1, g = G.s, L = new Map(), bur = i => i === N.me || N.peers.has(i); // kopup yeni kimlikle dönen oyuncu tek satırda toplanır
  for (const r of M.rec.values()) { const k = r.e + r.ad, q = L.get(k), o = { ad: r.ad, e: r.e, v: vurus(r.i), n: r.n, b: r.i === N.me }; if (q && (!bur(r.i) || !bur(q.i))) { q.v += o.v; q.n += o.n; q.b ||= o.b; } else L.set(q ? k + r.i : k, { ...o, i: r.i }); }
  const t = $('mcT'); t.replaceChildren(...[N.takim, 3 - N.takim].map(e => { const d = el('div'), h = el('p'), a = el('b', '', e === N.takim ? 'Bizim ekip' : 'Karşı ekip'), r = el('s'); r.style.background = bant(e); a.prepend(r); h.append(a, el('span', '', 'Öldürme'), el('span', '', 'Ölüm')); d.append(h); for (const q of [...L.values()].filter(q => q.e === e).sort((x, y) => y.v - x.v || x.n - y.n).slice(0, 6)) { const p = el('p', q.b ? 'bn' : ''); p.append(el('b', '', q.ad), el('span', '', q.v), el('span', '', q.n)); d.append(p); } return d; })); t.hidden = false;
  return { baslik: win ? 'Maçı kazandınız' : s.w ? 'Maçı kaybettiniz' : 'Berabere', yazi: s.y ? 'Karşı ekip maçtan ayrıldı.' : 'Süre doldu.', rank: `${s.a[i]} - ${s.a[1 - i]}`, d1: 'Bekleme alanına dön', it: [[`${G.t / 60 | 0}:${String(G.t % 60 | 0).padStart(2, '0')}`, 'süre'], ['%' + (g.shots ? Math.round(100 * Math.min(1, g.hits / g.shots)) : 0), 'isabet'], [vurus(N.me), 'öldürme'], [ben().n, 'ölüm']] };
}
// maçtan çıkılınca ekran eski hâline döner
export function sil() { M.id = 0; M.bit = 0; M.son = null; M.yer = null; if (!hz_) return; pn = 0; $('mcS').hidden = true; $('mcU').hidden = true; $('mcT').hidden = true; kart(); document.documentElement.classList.remove('mac'); etiket(1); }
export function init(x, f) { X = x; G = x.G; F = f; X.SET.mtur ??= 'mac'; kur(); const e0 = N.onEv; N.onEv = function (id, d, ...r) { return gelen(id, d) || e0?.call(N, id, d, ...r); }; }
