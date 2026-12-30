// Oyun içi sesli konuşma: oyuncular arasında doğrudan bağlantı (WebRTC). Sunucu yalnız bağlantı kurulumunu taşır, ses ondan geçmez.
// İki kanal: ekip (uzaklık fark etmez) ve herkese açık (yakındakiler duyar, uzaklaştıkça kısılır).
import { N } from './net.js';
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }], DUY = 45, UZAK = 60; // açık kanal kaç metreden duyulur, bağlantı nerede bırakılır
const B = new Map(); let G, X, mik = null, isteniyor = null, acik = false, sT = 0;
export const V = { kanal: 0, get baglar() { return B; }, get mik() { return mik; } }; // 0 susuyor, 1 ekip, 2 herkes
const $ = id => document.getElementById(id), var_ = () => typeof RTCPeerConnection === 'function';
export function init(x) { X = x; G = x.G; X.SET.ses ??= '1'; X.SET.sesV ??= 1; X.SET.sesT ??= 'bas'; addEventListener('blur', () => { if (X.SET.sesT === 'bas') sus(); }); }
export const basla = () => { acik = var_() && X.SET.ses !== '0'; };
export function kapat() { sus(); for (const id of [...B.keys()]) kes(id); acik = false; if (mik) { mik.getTracks().forEach(t => t.stop()); mik = null; } }
function kes(id) { const b = B.get(id); if (!b) return; B.delete(id); try { b.pc.close(); } catch { } if (b.a) { b.a.srcObject = null; b.a.remove(); } }
// kendiliğinden kopan bağlantı karşı tarafa da bildirilir, yoksa öteki boşuna bekler
const birak = id => { kes(id); N.kisiye(id, { v: { k: 1 } }); };
const uzak = p => { if (!G.P || G.state !== 'play' || !p.buf.length) return 0; const q = p.buf[p.buf.length - 1], c = G.P.dead && G.P.izP || G.P.pos; return Math.hypot(q.x - c.x, q.z - c.z); };
export const yakin = p => N.elendim() || uzak(p) < DUY;
function bag(id) {
  let b = B.get(id); if (b) return b; const pc = new RTCPeerConnection({ iceServers: ICE }); b = { pc, t: performance.now(), q: [], a: null, s: null, kur: 0 }; B.set(id, b);
  pc.onicecandidate = e => { if (e.candidate) N.kisiye(id, { v: { c: e.candidate.toJSON() } }); };
  pc.ontrack = e => { const a = b.a ??= document.createElement('audio'); a.autoplay = true; a.playsInline = true; a.srcObject = e.streams[0] || new MediaStream([e.track]); a.volume = 0; document.body.append(a); a.play?.().catch(() => { }); };
  pc.onconnectionstatechange = () => { if (/failed|closed/.test(pc.connectionState) && B.get(id) === b) birak(id); };
  return b;
}
async function ara(id) { const b = bag(id); try { b.s = b.pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; esle(id, b); await b.pc.setLocalDescription(await b.pc.createOffer()); N.kisiye(id, { v: { o: b.pc.localDescription.sdp } }); } catch (e) { console.warn('ses', e); kes(id); } }
// öteki oyuncudan gelen bağlantı bilgisi
export async function gelen(id, v) {
  if (!acik || !v || typeof v !== 'object' || B.size > 24 || !N.duyar(id)) return; if (v.k) return kes(id); try {
    if (typeof v.o === 'string') { kes(id); const b = bag(id); await b.pc.setRemoteDescription({ type: 'offer', sdp: v.o }); const t = b.pc.getTransceivers()[0]; if (t) { t.direction = 'sendrecv'; b.s = t.sender; } esle(id, b); await b.pc.setLocalDescription(await b.pc.createAnswer()); b.kur = 1; N.kisiye(id, { v: { a: b.pc.localDescription.sdp } }); for (const c of b.q.splice(0)) await b.pc.addIceCandidate(c); }
    else if (typeof v.a === 'string') { const b = B.get(id); if (!b || b.pc.signalingState !== 'have-local-offer') return; await b.pc.setRemoteDescription({ type: 'answer', sdp: v.a }); b.kur = 1; for (const c of b.q.splice(0)) await b.pc.addIceCandidate(c); }
    else if (v.c) { const b = B.get(id); if (!b) return; if (b.kur) await b.pc.addIceCandidate(v.c); else if (b.q.length < 40) b.q.push(v.c); }
  } catch (e) { console.warn('ses', e?.message || e); }
}
// mikrofon yalnız konuştuğum kanaldakilere gider: ekip kanalında düşmana ses paketi hiç yollanmaz
function esle(id, b) { const t = mik?.getAudioTracks()[0] || null, v = N.duyar(id) && (V.kanal === 2 || (V.kanal === 1 && N.dost(id))) ? t : null; if (b.s && b.s.track !== v) b.s.replaceTrack(v).catch(() => { }); }
async function mikrofon() { if (mik) return true; if (!navigator.mediaDevices?.getUserMedia) { X.amm('Bu tarayıcı mikrofona izin vermiyor'); return false; } try { isteniyor ??= navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); mik = await isteniyor; return true; } catch (e) { X.amm(e?.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi' : 'Mikrofon bulunamadı'); return false; } finally { isteniyor = null; } }
const goster = () => { $('bV1').classList.toggle('on', V.kanal === 1); $('bV2').classList.toggle('on', V.kanal === 2); $('mkr').hidden = !V.kanal; $('mkr').lastElementChild.textContent = V.kanal === 1 || (N.pvp && N.lobi?.st === 'oyun' && G.state === 'play' && G.P?.dead && !N.elendim()) ? 'Ekip dinliyor' : N.elendim() ? 'Elenenler dinliyor' : 'Yakındaki herkes dinliyor'; for (const b of document.querySelectorAll('[data-ses]')) b.classList.toggle('on', +b.dataset.ses === V.kanal); };
let istenen = 0; export async function konus(k) { istenen = k; if (!N.room || !acik) { if (N.room) X.amm(X.SET.ses === '0' ? 'Sesli konuşma ayarlardan kapalı' : 'Bu tarayıcıda sesli konuşma yok'); return; } if (N.ver < 3) return X.amm('Sesli konuşma için oda sunucusu güncellenmeli'); if (!await mikrofon() || istenen !== k) return; V.kanal = N.sp = k; for (const [id, b] of B) esle(id, b); goster(); }
export function sus() { istenen = 0; if (!V.kanal) return; V.kanal = N.sp = 0; for (const [id, b] of B) esle(id, b); goster(); }
// düğme: basılı tut ya da dokun aç kapa
export const tus = (k, bas) => { if (X.SET.sesT === 'dok') { if (bas) V.kanal === k ? sus() : konus(k); } else bas ? konus(k) : sus(); };
// saniyede dört kez: kimle bağlantı kurulacak, kimin sesi ne kadar açık
setInterval(() => {
  if (!acik || !N.room || N.ver < 3) return; const lob = G.state !== 'play', id = new Set(lob && N.lobi ? N.lobi.pl.map(p => p[0]) : N.peers.keys()); id.delete(N.me); const kucuk = id.size < 9, el = N.elendim(); if (V.kanal) goster();
  for (const i of id) { if (!N.duyar(i)) { kes(i); continue; } /* yaşayan ile düşen arasında ses bağlantısı durmaz, sunucu da kurdurmaz */ if (V.kanal && B.has(i)) esle(i, B.get(i)); const p = N.peers.get(i), d = p && !lob ? uzak(p) : 0, dost = N.dost(i), ist = dost || B.size < 16 && (kucuk || (id.size < 24 ? el || d < UZAK : !lob && (el ? uzak(p) < 200 : d < UZAK))); let b = B.get(i); if (b && !dost && !kucuk && !el && d > UZAK * 1.5) { kes(i); continue; } if (b) { if (b.pc.connectionState === 'connected') b.t = performance.now(); else if (performance.now() - b.t > 12000) { birak(i); b = null; } } // kurulamayan ya da takılan bağlantı baştan kurulur
      if (!b && ist && N.me < i && N.ok) ara(i); if (b?.a) { const sp = p?.raw?.sp, v = lob || dost || el ? 1 : Math.max(0, 1 - d / DUY) ** .8; b.a.volume = Math.min(1, v * (+X.SET.sesV)); if (b.a.paused) b.a.play?.().catch(() => { }); } }
  for (const i of [...B.keys()]) if (!id.has(i)) kes(i);
}, 250);
