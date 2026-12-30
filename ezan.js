// Alaaddin Tepesi'ndeki büyük camiden okunan ezan. Oyun başına iki kez.
// Ses minarelerden yayılır: uzaklaştıkça azalır, tizleri havada kaybolur, geç ulaşır; öteki minarelerden yankısı gelir.
import * as Snd from './sound.js';
const hyp = Math.hypot, VAKIT = [180, 780], DOSYA = 'snd/ezan.mp3'; // oyun saniyesi: 3. ve 13. dakika
let G = null, el = null, src = null, kol = null, okunan = 0, var_ = null, calan = false, haber = null, sur = 0;
export const kur = (g, h) => { G = g; haber = h; };
export const sifirla = () => { okunan = 0; dur(); if (var_ === null) { var_ = false; const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => { var_ = true; a.onerror = null; }; a.src = DOSYA; } };
export const dur = () => { calan = false; if (el) { el.pause(); } };
// iki kol: en yakın minareden doğrudan ses ve karşı minareden gecikmeli yankı
function zincir(A) {
  el = new Audio(); el.preload = 'auto'; el.src = DOSYA; src = A.createMediaElementSource(el); const hp = A.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260; const orta = A.createBiquadFilter(); orta.type = 'peaking'; orta.frequency.value = 1500; orta.gain.value = 3; orta.Q.value = .7; src.connect(hp).connect(orta); // minare hoparlörü bas vermez
  kol = [0, 1, 2].map(i => { const d = A.createDelay(6), f = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner ? A.createStereoPanner() : null; f.type = 'lowpass'; g.gain.value = 0; orta.connect(d).connect(f).connect(g); (p ? g.connect(p) : g).connect(Snd.cikis()); return { d, f, g, p }; }); el.addEventListener('ended', () => { calan = false; });
}
export const siddet = d => 1 / (1 + (d / 120) ** 1.15);
function ayarla(ilk) {
  const A = Snd.ctx(), P = G.P, L = G.map.L, T = A.currentTime, l = L.minare.map(([x, y, z]) => ({ x, z, d: hyp(x - P.pos.x, y - P.pos.y - 1.6, z - P.pos.z) })).sort((a, b) => a.d - b.d); const kapali = L.site && P.pos.y > 0 && (() => { const [u, v] = L.site.lok(P.pos); return Math.abs(u) < 24 && Math.abs(v) < 18 && P.pos.y < L.site.y42 - .5; })();
  [[l[0], 1, 0], [l[1], .42, .09], [l[3], .30, .31]].forEach(([m, k, gec], i) => { const q = kol[i], s = siddet(m.d) * k * 2.6 * /* kayıt kısık: yükseltilir */ (kapali ? .30 : 1), fr = Math.max(600, 9000 * Math.exp(-m.d / 850)) * (kapali ? .22 : 1), a = Math.atan2(-(m.x - P.pos.x), -(m.z - P.pos.z)) - (P.cy ?? P.yaw), pan = -Math.sin(a) * .8 * Math.min(1, m.d / 40), gk = Math.min(5.8, m.d / 343 + gec); if (ilk) { q.g.gain.setValueAtTime(0, T); q.d.delayTime.setValueAtTime(gk, T); q.f.frequency.setValueAtTime(fr, T); } q.g.gain.setTargetAtTime(s, T, ilk ? .8 : .25); q.f.frequency.setTargetAtTime(fr, T, .3); q.d.delayTime.setTargetAtTime(gk, T, 2.5); q.p?.pan.setTargetAtTime(pan, T, .12); });
}
export function oku(n) { // n: kaçıncı ezan
  okunan = Math.max(okunan, n); const A = Snd.ctx(); if (!A || !var_ || !G?.map?.L.minare || calan) return false; if (!el) zincir(A); el.currentTime = 0; calan = true; ayarla(1); el.play().catch(() => { calan = false; }); return true;
}
export function adim(dt, yonetici) {
  if (!G?.map?.L.minare || !G.P) return; if (yonetici && okunan < VAKIT.length && G.t > VAKIT[okunan] && !calan) { const n = okunan + 1; oku(n); haber?.(n); }
  if (calan && (sur -= dt) <= 0) { sur = .1; if (el.paused && !el.ended && el.currentTime > 0) el.play().catch(() => { }); ayarla(0); }
}
// oyun duraklayınca ya da menüye dönünce ses de durur
setInterval(() => { if (el && !el.paused && G?.state !== 'play') el.pause(); }, 300);
export const durum = () => ({ okunan, var: var_, calan, sn: el?.currentTime, g: kol?.map(q => +q.g.gain.value.toFixed(4)), gec: kol?.map(q => +q.d.delayTime.value.toFixed(2)) });
