// Ana menüde arkadaşlarla grup: hesabı olan oyuncu arkadaşını çağırır, en çok dört kişi yazılı ve sesli konuşur.
// Sunucuyla ayrı bir bağlantı kullanır; ses oyuncular arasında doğrudan gider. Biri odaya girince ötekiler “Yanına git” ile aynı ekibe düşer.
// Hesaplar bu sunucuda kapalıysa hiçbir düğmesi görünmez.
import { N, readCode } from './net.js';
import * as Hesap from './hesap.js';
import * as Snd from './sound.js';
const H = Hesap.H, $ = id => document.getElementById(id), el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y !== undefined) e.textContent = y; return e; }, kisa = (t, n) => typeof t === 'string' ? t.slice(0, n) : '';
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
let X, G, ws = null, hazir = 0, dur = '', tok = '', dn = 0, bT = 0, acik = 0, okun = 0, msj = '', msT = 0, nb = 0;
export const V = { ben: '', uye: [], dav: [], yz: [], mik: 0, B: new Map(), gir: null };
const uygun = () => !!(H.acik && H.tok), yolla = d => { if (ws?.readyState === 1) ws.send(JSON.stringify(d)); }, menude = () => G.state === 'menu' || G.state === 'truck', odada = () => !!N.room;

// ================= BAĞLANTI =================
export function baglan() {
  if (tok !== H.tok) { tok = H.tok; dur = ''; birak(); } if (!uygun()) return birak(); if (ws || dur) return; let u = window.SONKAYIT_SERVER || ''; if (!u) return; u = u.replace(/^http/, 'ws').replace(/\/$/, '') + '/room';
  const s = ws = new WebSocket(u); hazir = nb = 0; s.addEventListener('open', () => s.send(JSON.stringify({ type: 'grup', hes: H.tok }))); s.addEventListener('message', e => { if (ws !== s) return; nb = 0; let m; try { m = JSON.parse(e.data); } catch { return; } gel(m); });
  s.addEventListener('close', () => { if (ws !== s) return; ws = null; hazir = 0; bosalt(); ciz(); if (!dur && uygun()) { clearTimeout(bT); bT = setTimeout(baglan, Math.min(30e3, 1500 * 2 ** Math.min(dn++, 5))); } });
}
function birak() { clearTimeout(bT); const s = ws; ws = null; hazir = 0; bosalt(); try { s?.close(); } catch { } ciz(); }
function bosalt() { V.uye = []; V.dav = []; V.gir = null; mikKapat(); for (const i of [...V.B.keys()]) kes(i); }
const yaz = (ad, t, c) => { V.yz.push({ ad, t, c }); if (V.yz.length > 60) V.yz.shift(); }, soyle = t => { msj = t; msT = performance.now() + 6000; };
function gel(m) {
  if (m.type === 'hazir') { hazir = 1; dn = 0; V.ben = kisa(m.id, 40); }
  else if (m.type === 'error') { dur = m.code === 'baska' ? 'baska' : m.code === 'oturum' ? 'oturum' : dur; }
  else if (m.type === 'grup') uyeler(m);
  else if (m.type === 'davet') { V.dav = V.dav.filter(d => d.g !== m.g); V.dav.push({ g: kisa(m.g, 40), ad: kisa(m.ad, 12) }); if (menude()) Snd.beep(); }
  else if (m.type === 'davson') V.dav = V.dav.filter(d => d.g !== m.g);
  else if (m.type === 'gmsg') soyle(kisa(m.text, 120));
  else if (m.type === 'gyazi') { yaz(kisa(m.ad, 12), kisa(m.t, 140), m.id === V.ben ? 'bn' : ''); if (m.id !== V.ben) { if (!gorunur()) okun++; if (menude()) Snd.ui(0); } }
  else if (m.type === 'gfrom') return void gelen(kisa(m.id, 40), m.data?.v); ciz();
}
function uyeler(m) {
  const e = V.uye, y = (Array.isArray(m.uye) ? m.uye : []).slice(0, 4).map(u => ({ id: kisa(u[0], 40), ad: kisa(u[1], 12), mik: !!u[2], oda: !!u[3], kod: kisa(u[4], 5), sif: !!u[5] })); V.ben = kisa(m.ben, 40) || V.ben; V.uye = y;
  if (!y.length) { if (e.length > 1) yaz('', 'Grup dağıldı.', 'sy'); mikKapat(); V.gir = null; for (const i of [...V.B.keys()]) kes(i); return; }
  for (const u of y) { const o = e.find(q => q.id === u.id); if (!o && e.length && u.id !== V.ben) yaz('', `${u.ad} gruba katıldı.`, 'sy'); if (u.id !== V.ben && u.oda && u.kod && (!o?.oda || o.kod !== u.kod)) { yaz('', `${u.ad} ${u.kod} odasına girdi.`, 'sy'); V.gir = { ad: u.ad, kod: u.kod, sif: u.sif, id: u.id }; } }
  for (const o of e) if (!y.some(u => u.id === o.id)) yaz('', `${o.ad} gruptan ayrıldı.`, 'sy'); if (V.gir && !y.some(u => u.id === V.gir.id && u.kod === V.gir.kod)) V.gir = null; dinle();
}
function yanina(ad, kod, sif) { V.gir = null; if (readCode(kod)) Hesap.git({ ad, oda: kod, sif }); }

// ================= SES =================
const B = V.B; let mik = null; const ses = () => V.uye.length > 1 && !odada() && typeof RTCPeerConnection === 'function' && X.SET.ses !== '0';
function kes(id) { const b = B.get(id); if (!b) return; B.delete(id); try { b.pc.close(); } catch { } if (b.a) { b.a.srcObject = null; b.a.remove(); } }
const sinyal = (id, v) => yolla({ type: 'gto', to: id, data: { v } });
function bag(id) {
  const pc = new RTCPeerConnection({ iceServers: ICE }), b = { pc, t: performance.now(), q: [], a: null, s: null, kur: 0 }; B.set(id, b); pc.onicecandidate = e => { if (e.candidate) sinyal(id, { c: e.candidate.toJSON() }); };
  pc.ontrack = e => { const a = b.a ??= document.createElement('audio'); a.autoplay = true; a.playsInline = true; a.srcObject = e.streams[0] || new MediaStream([e.track]); a.volume = Math.min(1, +X.SET.sesV || 1); document.body.append(a); a.play?.().catch(() => { }); };
  pc.onconnectionstatechange = () => { if (/failed|closed/.test(pc.connectionState) && B.get(id) === b) { kes(id); sinyal(id, { k: 1 }); } }; return b;
}
const esle = b => { const t = V.mik ? mik?.getAudioTracks()[0] || null : null; if (b.s && b.s.track !== t) b.s.replaceTrack(t).catch(() => { }); };
async function ara(id) { const b = bag(id); try { b.s = b.pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; esle(b); await b.pc.setLocalDescription(await b.pc.createOffer()); sinyal(id, { o: b.pc.localDescription.sdp }); } catch (e) { console.warn('grup sesi', e); kes(id); } }
async function gelen(id, v) {
  if (!v || typeof v !== 'object' || !ses() || !V.uye.some(u => u.id === id && !u.oda)) return; if (v.k) return kes(id); try {
    if (typeof v.o === 'string') { kes(id); const b = bag(id); await b.pc.setRemoteDescription({ type: 'offer', sdp: v.o }); const t = b.pc.getTransceivers()[0]; if (t) { t.direction = 'sendrecv'; b.s = t.sender; } esle(b); await b.pc.setLocalDescription(await b.pc.createAnswer()); b.kur = 1; sinyal(id, { a: b.pc.localDescription.sdp }); for (const c of b.q.splice(0)) await b.pc.addIceCandidate(c); }
    else if (typeof v.a === 'string') { const b = B.get(id); if (!b || b.pc.signalingState !== 'have-local-offer') return; await b.pc.setRemoteDescription({ type: 'answer', sdp: v.a }); b.kur = 1; for (const c of b.q.splice(0)) await b.pc.addIceCandidate(c); }
    else if (v.c) { const b = B.get(id); if (!b) return; if (b.kur) await b.pc.addIceCandidate(v.c); else if (b.q.length < 40) b.q.push(v.c); }
  } catch (e) { console.warn('grup sesi', e?.message || e); }
}
// kimle bağlantı kurulacağına saniyede iki kez bakılır; numarası küçük olan arar
function dinle() {
  if (!ses()) { if (B.size) for (const i of [...B.keys()]) kes(i); if (V.mik && odada()) mikKapat(); return; } const id = new Set(V.uye.filter(u => u.id !== V.ben && !u.oda).map(u => u.id));
  for (const i of id) { let b = B.get(i); if (b) { esle(b); if (b.pc.connectionState === 'connected') b.t = performance.now(); else if (performance.now() - b.t > 12e3) { kes(i); sinyal(i, { k: 1 }); b = null; } } if (!b && V.ben < i && hazir) ara(i); if (b?.a) { b.a.volume = Math.min(1, +X.SET.sesV || 1); if (b.a.paused) b.a.play?.().catch(() => { }); } } for (const i of [...B.keys()]) if (!id.has(i)) kes(i);
}
function mikKapat() { if (V.mik) yolla({ type: 'gmik', a: 0 }); V.mik = 0; for (const b of B.values()) esle(b); mik?.getTracks().forEach(t => t.stop()); mik = null; }
async function mikAc() {
  if (V.mik) { mikKapat(); return ciz(); } if (X.SET.ses === '0') { soyle('Sesli konuşma ayarlardan kapalı.'); return ciz(); } if (!navigator.mediaDevices?.getUserMedia) { soyle('Bu tarayıcı mikrofona izin vermiyor.'); return ciz(); }
  try { mik = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (V.uye.length < 2 || odada()) return mikKapat(); V.mik = 1; yolla({ type: 'gmik', a: 1 }); dinle(); } catch (e) { soyle(e?.name === 'NotAllowedError' ? 'Mikrofon izni verilmedi.' : 'Mikrofon bulunamadı.'); } ciz();
}

// ================= EKRAN =================
const gorunur = () => !$('grp').hidden; let imza = '';
export function ac(v = !acik) { acik = v ? 1 : 0; if (acik) { okun = 0; if (H.tok) Hesap.tazele(); } ciz(); if (acik) $('grL').scrollTop = 1e6; }
export function ciz() {
  if (!X) return; const u = V.uye, ana = !$('menu').hidden && menude(), dt = msT > performance.now() ? msj : ''; $('m9').hidden = !H.acik; const ark = H.d?.ark || [], bur = ark.filter(a => a.d !== 'kapali').length, g = H.d?.gel?.length || 0;
  $('m9').lastElementChild.textContent = !H.tok ? 'Ana menüde yazışıp konuşmak için hesabınla gir' : okun ? `${okun} yeni mesaj` : g ? `${g} arkadaşlık isteği` : u.length > 1 ? `${u.length} kişi grupta` : bur ? `${bur} arkadaşın burada` : 'Yazışın, konuşun, birlikte girin';
  // çağrı ve odaya giren arkadaş bildirimi: oyunda değilken her ekranda
  { const b = $('grD'), d = V.dav[V.dav.length - 1], o = V.gir, v = menude() && !odada() && (d || (o && !(ana && acik))), k = v ? (d ? 'd' + d.g : 'o' + o.id + o.kod) : ''; b.hidden = !v; if (b.dataset.k !== k) { b.dataset.k = k; b.textContent = ''; if (v) { const e = el('button', 'go', d ? 'Katıl' : 'Yanına git'), h = el('button', 'op', d ? 'Şimdi değil' : 'Kapat'); e.onclick = () => { if (d) { V.dav = []; yolla({ type: 'kat', g: d.g }); acik = 1; okun = 0; ciz(); } else yanina(o.ad, o.kod, o.sif); }; h.onclick = () => { if (d) { V.dav = V.dav.filter(q => q !== d); yolla({ type: 'gred', g: d.g }); } else V.gir = null; ciz(); }; b.append(el('span', '', d ? `${d.ad} seni konuşmaya çağırıyor` : `${o.ad} bir odaya girdi`), e, h); } } }
  const gz = !(ana && acik && H.acik); $('grp').hidden = gz; $('menu').classList.toggle('gr', !gz); if (gz) { imza = ''; return; }
  const im = JSON.stringify([H.tok ? 1 : 0, hazir, dur, u, ark, g, V.mik, dt, V.yz.length, V.yz[V.yz.length - 1]?.t]); if (im === imza) return; imza = im;
  const grupta = u.length > 1; $('grG').hidden = !!H.tok; $('grI').hidden = !H.tok; $('grF').hidden = $('grM').hidden = $('grA').hidden = !grupta; $('grM').textContent = V.mik ? 'Mikrofon açık' : 'Konuş'; $('grM').classList.toggle('on', !!V.mik);
  $('grS').textContent = !H.tok ? 'Arkadaşlarınla ana menüde yazışıp konuşmak için hesabınla gir.' : dur === 'baska' ? 'Hesabın başka bir pencerede açık.' : !hazir ? 'Bağlanıyor' : dt; $('grB').hidden = dur !== 'baska';
  const k = $('grK'), kt = k.scrollTop; k.textContent = '';
  for (const q of u) if (q.id !== V.ben) { const r = el('div', 'ar gu'); r.append(el('b', '', q.ad), el('small', '', q.oda ? 'odada' : q.mik ? 'mikrofonu açık' : 'grupta')); if (q.oda && q.kod) { const e = el('button', 'op', 'Yanına git'); e.onclick = () => yanina(q.ad, q.kod, q.sif); r.append(e); } k.append(r); }
  const sr = a => a.cag ? 0 : a.gir ? 1 : a.d !== 'kapali' ? 2 : 3; if (H.tok) for (const a of ark.slice().sort((x, y) => sr(x) - sr(y) || x.ad.localeCompare(y.ad, 'tr'))) { if (u.some(q => q.ad === a.ad)) continue; const r = el('div', 'ar' + (a.d === 'kapali' ? ' yk' : '')); r.append(el('b', '', a.ad), el('small', '', a.cag ? 'menüde' : Hesap.DUR[a.d] || Hesap.DUR.kapali)); if (a.cag && hazir && u.length < 4) { const e = el('button', 'op', 'Çağır'); e.onclick = () => { e.disabled = true; yolla({ type: 'dav', ad: a.ad }); }; r.append(e); } if (a.gir && a.oda && readCode(a.oda)) { const e = el('button', 'op', 'Yanına git'); e.onclick = () => yanina(a.ad, a.oda, a.sif); r.append(e); } k.append(r); }
  if (H.tok && !k.firstChild) k.append(el('p', 'sub', 'Henüz arkadaşın yok. “Arkadaş ekle” ile hesap adını yazıp istek gönder.')); k.scrollTop = kt; $('grE').textContent = g ? `İstekler (${g})` : 'Arkadaş ekle';
  const l = $('grL'), alt = l.scrollHeight - l.scrollTop - l.clientHeight < 40; l.textContent = ''; for (const m of V.yz) { const p = el('p', m.c); if (m.ad) p.append(el('b', '', m.ad), ' ' + m.t); else p.textContent = m.t; l.append(p); } if (H.tok && !V.yz.length) l.append(el('p', 'sub', grupta ? 'Yaz ya da “Konuş” düğmesine bas.' : 'Menüdeki bir arkadaşını çağır; burada yazışıp konuşursunuz.')); if (alt) l.scrollTop = 1e6;
}
export function init(x) {
  X = x; G = x.G; X.SET.sesV ??= 1; $('m9').onclick = () => ac(); $('grX').onclick = () => ac(false); $('grG').onclick = $('grE').onclick = () => Hesap.ac('menu'); $('grB').onclick = () => { dur = ''; baglan(); ciz(); }; $('grM').onclick = mikAc; $('grA').onclick = () => yolla({ type: 'gcik' });
  $('grF').onsubmit = e => { e.preventDefault(); const t = $('grT').value.trim(); if (t) yolla({ type: 'gyaz', t: t.slice(0, 140) }); $('grT').value = ''; }; Hesap.H.on = () => { baglan(); ciz(); }; Hesap.yokla();
  setInterval(() => { dinle(); ciz(); }, 500); setInterval(() => { if (nb > 1) { birak(); baglan(); } else if (hazir) { nb++; yolla({ type: 'nab' }); } }, 25e3); /* telefon ağ değiştirince bağlantı sessizce ölür: iki yoklama yanıtsız kalırsa yeniden bağlanılır */ addEventListener('pagehide', () => { try { ws?.close(); } catch { } });
}