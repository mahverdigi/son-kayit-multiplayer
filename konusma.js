// Seslendirme: cümleler hazır Türkçe kayıtlardan çalınır. Telsizden gelen dar bantlı ve hışırtılıdır, yanındaki kişi temiz duyulur.
import { bytes } from './load.js'; import { parcala, anahtar, SES, TEMIZ } from './parca.js';
let A, tel, yan, LS = null, sur = '', no = 0, cal = []; const PK = {}, BF = new Map();
export async function kur(ctx, cikis) {
  A = ctx; const f = (t, hz, q, g) => { const b = A.createBiquadFilter(); b.type = t; b.frequency.value = hz; b.Q.value = q; if (g) b.gain.value = g; return b; };
  const sh = A.createWaveShaper(), cv = new Float32Array(513); for (let i = 0; i < 513; i++) { const x = i / 256 - 1; cv[i] = Math.tanh(x * 2.4) / Math.tanh(2.4); } sh.curve = cv;
  tel = A.createGain(); const g = A.createGain(); g.gain.value = .31; tel.connect(f('highpass', 330, .8)).connect(f('peaking', 1700, .8, 5)).connect(sh).connect(f('lowpass', 3300, .8)).connect(f('highpass', 300, .7)).connect(g).connect(cikis);
  yan = A.createGain(); yan.gain.value = .6; yan.connect(cikis);
  try { LS = JSON.parse(new TextDecoder().decode(await bytes('snd/telsiz/liste.json'))); sur = LS.surum || ''; delete LS.surum; paket('m').catch(() => { }); } catch (e) { console.warn('telsiz', e); }
}
const paket = k => PK[k] ??= bytes(`snd/telsiz/${k}.bin?s=${sur}`).catch(e => { delete PK[k]; throw e; });
async function parca(k, n) { const s = k + n; let b = BF.get(s); if (!b) { const p = await paket(k), [o, l] = LS[k][n]; b = await new Promise((r, j) => A.decodeAudioData(p.slice(o, o + l).buffer, r, j)); BF.set(s, b); if (BF.size > 60) BF.delete(BF.keys().next().value); } return b; }
const bul = (k, n) => { if (LS[k][n]) return n; const m = /^(\d+) metre$/.exec(n); if (!m) return ''; let e = '', f = 1e9; for (const q in LS[k]) { const r = /^(\d+) metre$/.exec(q); if (r && Math.abs(r[1] - m[1]) < f) { f = Math.abs(r[1] - m[1]); e = q; } } return f <= Math.max(5, m[1] * .15) ? e : ''; }; // kayıtta olmayan mesafe en yakınına yuvarlanır
// oyuncu adı kayda alınamaz: sesli okunurken genel karşılığı kullanılır, ekrandaki yazı değişmez
const yalin = t => t.replace(/^.{1,30} (yerde\. Yanına)/u, 'Arkadaşın $1').replace(/^.{1,30} (odaya girdi|ayrıldı)\.$/u, 'Bir oyuncu $1.').replace(/^(Odada şimdilik yalnızsın\.) Kod.*$/u, '$1').replace(/^(1[6-9]|[2-9]\d|\d{3,}) etkisiz\.$/, 'Hedef etkisiz.');
export function sus() { no++; for (const s of cal) try { s.stop(); } catch { } cal = []; }
// Kayıtlı değilse false döner, o zaman cihazın kendi sesi konuşur. yedek: paket inmezse çağrılır
export function konus(t, kim, bas, son, yedek) {
  if (!LS || !A || A.state !== 'running') return false; const T0 = parcala(yalin(t)).map(anahtar).filter(Boolean); if (!T0.length) return true; const S = [SES[kim], 'm', ...Object.keys(LS)], sec = P => S.find(k => k && LS[k] && P.every(n => bul(k, n))); let P = T0, k = sec(P); if (!k) { P = T0.filter(n => !/\d+ metre$/.test(n)); k = P.length ? sec(P) : ''; } /* kaydı olmayan uzaklık atlanır */ if (!k) return false;
  sus(); const ben = no, temiz = TEMIZ.has(kim); Promise.all(P.map(n => parca(k, bul(k, n)))).then(L => {
    if (ben !== no) return; let T = A.currentTime + .05; if (!temiz) bas?.();
    L.forEach((b, i) => { const s = A.createBufferSource(); s.buffer = b; s.connect(temiz ? yan : tel); s.start(T); T += b.duration + .05; cal.push(s); if (i === L.length - 1) s.onended = () => { if (!temiz) son?.(ben === no); }; });
  }).catch(e => { console.warn('telsiz', e); if (ben === no) yedek?.(); }); return true;
}