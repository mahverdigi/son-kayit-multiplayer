// Bayılma: Deşdiğin'de arkadaşla oynarken vurulan önce yere düşer; ekip arkadaşı yanına gelip kaldırabilir.
// Süre biterse, ekipte ayakta kimse kalmazsa ya da düşman başında bitirirse gerçekten düşer.
// Presence alanı y: baygının kalan süresi. kisiye iletileri: kb "kaldırıyorum", kal "kalktın", bit "bitirdim".
import { N } from './net.js';
import * as Acik from './acik.js';
import * as Snd from './sound.js';
const SURE = 60, KISALT = 15, EN_AZ = 20, KAL = 5, YAKIN = 1.9;
const sayi = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0, hyp = Math.hypot;
let X, G; export const init = x => { X = x; G = x.G; };
const acikMi = () => G.mode === 'online' && G.ac && N.ver >= (N.pvp ? 4 : 3);
const canli = p => p.raw && !p.idle && performance.now() - p.seen < 6000;
export const ayakta = () => [...N.peers.values()].some(p => N.dost(p) && canli(p) && !p.down);
// yerdeki baygın mı, yoksa tamamen düşmüş mü
export const baygin = p => p.down && sayi(p.raw?.y, 0, 99) > 0;
export function sifirla() { G.P.bay = null; G.P.bayN = 0; }

// canım bitti: bayılabiliyorsam doğru döner
export function bayil() {
  const P = G.P; if (!acikMi() || !ayakta()) return false; const k = P.son && G.t - P.son.t < 12 ? P.son : null;
  P.bay = { t: Math.max(EN_AZ, SURE - KISALT * (P.bayN || 0)), can: 100, kt: -9, kim: '', yok: 0 }; P.bayN = (P.bayN || 0) + 1; if (N.pvp) N.sunucu({ type: 'down', by: k?.id || '', w: k?.w || P.neden || '' }); return true;
}
// gerçekten düştü; sunucu zaten düşürdüyse yeniden bildirilmez
export function dus(kim, w, bildirildi) { const P = G.P; if (!P.bay) return; P.bay = null; P.dt = 0; P.rsp = 9; if (kim) P.son = { id: kim, w: w || '', t: G.t }; if (N.pvp) X.dustu(bildirildi); }
// baygınken her karede: sürdüğü sürece doğru döner
export function adim(dt) {
  const P = G.P, b = P.bay; if (!b) return false; const kal = G.t - b.kt < 1.1, al = Acik.A.alan, gaz = al && hyp(P.pos.x - al.x, P.pos.z - al.z) > al.r;
  if (!kal) b.t -= dt * (gaz ? 3 : 1); b.yok = ayakta() ? 0 : b.yok + dt; if (b.t <= 0 || b.yok > 1.5) { dus(); return true; }
  X.obj(kal ? `${b.kim} seni kaldırıyor` : `Yaralısın, arkadaşına doğru yürü  ${Math.ceil(b.t)} sn`); return true;
}
// yerdeyken gelen mermi: canı değil dayanma gücünü bitirir
export function vuruldu(d, id, w) { const b = G.P.bay; if (b && (b.can -= d) <= 0) dus(id, w); }
const yanimda = (p, m) => { const a = p?.buf?.[p.buf.length - 1]; return a && hyp(a.x - G.P.pos.x, a.z - G.P.pos.z) < m; };
export function gelen(id, m) {
  const p = N.peers.get(id), b = G.P?.bay; if (!m.kb && !m.kal && !m.bit) return false; if (!p || !b || G.state !== 'play' || p.down || !yanimda(p, 5)) return true;
  if (m.bit) { if (!N.dost(p)) dus(id, typeof m.bit === 'string' ? m.bit.slice(0, 8) : ''); return true; } if (!N.dost(p)) return true;
  if (m.kb) { if (G.t - b.kt > 1.1) { b.bas = G.t; Snd.cloth(.25); } b.kt = G.t; b.kim = p.name; } else if (G.t - (b.bas ?? 99) > KAL - 1.8) { G.P.bay = null; if (N.pvp) N.sunucu({ type: 'up' }); X.kalk(); }
  return true;
}
// ayaktayken: yanımdaki baygın arkadaşı kaldır, düşmanı bitir
let hedef = null, kT = 0; export const birak = () => { if (hedef) { Acik.A.is = null; hedef = null; } };
export function yakin(dt) {
  if (!acikMi()) return; const P = G.P; if (hedef && (!Acik.A.is || !baygin(hedef) || P.dead || !N.peers.has(hedef.id))) { if (Acik.A.is && hedef) Acik.A.is = null; hedef = null; }
  let s = hedef, bd = YAKIN; const yer = p => p.fr ? p.fr.o.position : null; if (!s) { if (Acik.A.is) return; for (const p of N.peers.values()) { const o = yer(p); if (!o || !baygin(p) || !canli(p)) continue; const d = hyp(o.x - P.pos.x, o.z - P.pos.z); if (d < bd && Math.abs(o.y - P.pos.y) < 1.6) { bd = d; s = p; } } } if (!s || !yer(s)) return;
  if (!N.dost(s)) { P.near = { hik: () => { P.near = null; N.kisiye(s.id, { bit: P.w || 'knife' }); Snd.play('i_body', { g: 1.2, r: .8, pos: yer(s) }); } }; X.dugme('Bitir'); return; }
  if (!hedef) P.near = null; Acik.is(yer(s), YAKIN, `Kaldır: ${s.name}`, KAL, () => { hedef = null; N.kisiye(s.id, { kal: 1 }); X.amm(`${s.name} ayağa kalktı`); Snd.cloth(.3); }); if (!hedef && P.near) { const h = P.near.hik; P.near.hik = () => { h(); hedef = s; kT = 0; }; } else if (hedef && Acik.A.is) { X.obj(`${s.name} kaldırılıyor  ${Math.max(1, Math.ceil(Acik.A.is.t))}`); if ((kT -= dt) <= 0) { kT = .35; N.kisiye(s.id, { kb: 1 }); } }
}