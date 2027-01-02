// Gelen mesajlar sayfası (gelen.html). Yazılar hep düz yazı olarak konur (textContent), içlerindeki kod ya da bağlantı çalışmaz.
const $ = i => document.getElementById(i), el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y !== undefined) e.textContent = y; return e; };
const ADRES = String(window.SONKAYIT_SERVER || '').replace(/^ws/, 'http').replace(/\/$/, ''), IZIN = 'sk-gelen-izin', SON = 'sk-gelen-son', BIR = 30, EN_PIKSEL = 5000;
const TUR = { hata: 'Hata', oneri: 'Öneri', hile: 'Hile şikayeti' };
const tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
const depo = { al: k => { try { return localStorage.getItem(k) || sessionStorage.getItem(k); } catch { return null; } }, koy: (k, v, kal) => { try { (kal ? localStorage : sessionStorage).setItem(k, v); } catch { } }, sil: k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch { } } };
let tok = depo.al(IZIN), L = [], hile = false, adet = BIR, is = false; const gorulen = Number(depo.al(SON)) || 0;

async function iste(yol, d) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 100000); let r, j = null;
  try { r = await fetch(`${ADRES}/oku/${yol}`, { method: 'POST', cache: 'no-store', signal: c.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }); try { j = await r.json(); } catch { } } catch { throw new Error('Sunucuya ulaşılamadı. Biraz sonra yeniden dene.'); } finally { clearTimeout(t); }
  if (r.ok && j && !j.hata && !j.service) return j; // eski sunucu bilmediği adrese kendini tanıtarak yanıt verir
  throw Object.assign(new Error(typeof j?.hata === 'string' ? j.hata : 'Sunucu bu sayfayı henüz tanımıyor.'), { kod: j?.kod });
}
const yaz = (e, y, kotu) => { e.textContent = y || ''; e.classList.toggle('kotu', !!kotu); };
function ekran(a) { $('giris').hidden = a; $('gelen').hidden = !a; if (!a) $('p').focus(); }
function cikis(y) { depo.sil(IZIN); tok = null; L = []; $('l').replaceChildren(); ekran(false); yaz($('gm'), y, !!y); }

// JPEG'in yazdığı boy: küçük dosyaya sığdırılmış dev görsel telefonu kilitlemesin
function boy(b) { for (let i = 2; i + 9 < b.length;) { if (b[i] !== 255) return null; const k = b[i + 1]; if (k === 255) { i++; continue; } if (k >= 0xc0 && k <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(k)) return [b[i + 7] << 8 | b[i + 8], b[i + 5] << 8 | b[i + 6]]; if (k === 0xda) return null; i += 2 + (b[i + 2] << 8 | b[i + 3]); } return null; }
function resim(s) { try { const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)), o = b[0] === 255 && b[1] === 216 && boy(b); return o && o[0] > 0 && o[1] > 0 && Math.max(...o) <= EN_PIKSEL ? URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })) : null; } catch { return null; } }
const resimler = new Map(); // mesaj -> açılmış görsel adresleri
async function resimKoy(x, k) {
  if (k.dataset.is) return; k.dataset.is = 1; k.replaceChildren(el('p', '', 'Görsel yükleniyor'));
  try {
    if (!resimler.has(x.id)) resimler.set(x.id, (await iste('resim', { tok, id: x.id })).r.map(resim));
    const u = resimler.get(x.id); k.replaceChildren(...u.map((a, i) => { if (!a) return el('p', '', 'Bir görsel açılamadı.'); const d = el('button'), m = el('img'), ad = `Mesajdaki görsel ${i + 1}`; d.type = 'button'; d.setAttribute('aria-label', ad + ', büyüt'); m.alt = ad; m.onerror = () => d.replaceWith(el('p', '', 'Bir görsel açılamadı.')); m.src = a; d.append(m); d.onclick = () => { $('bi').src = a; $('bi').alt = ad; $('b').showModal(); }; return d; }));
  } catch (e) { if (e.kod === 'yetki') return cikis('Süren doldu, yeniden giriş yap.'); const t = el('button', '', 'Görsel gelmedi, yeniden dene'); t.type = 'button'; t.style.cssText = 'padding:0 16px;min-height:44px;line-height:1.5'; t.onclick = () => { delete k.dataset.is; resimKoy(x, k); }; k.replaceChildren(t); }
}
const goz = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { goz.unobserve(e.target); resimKoy(e.target.mesaj, e.target); } }, { rootMargin: '300px' });
function kart(x) {
  const k = el('li', x.tur === 'hile' ? 'hile' : ''), b = el('div', 'bas'), t = el('time', '', tarih.format(x.t)); t.dateTime = new Date(x.t).toISOString(); b.append(el('b', '', TUR[x.tur] || 'Diğer'), t); if (x.t > gorulen) b.append(el('span', 'yeni', 'Yeni'));
  k.append(b, el('p', 'yazi', x.y)); if (x.r) { const r = el('div', 'res'); r.mesaj = x; r.append(el('p', '', x.r + ' görsel')); k.append(r); goz.observe(r); }
  const a = [x.yer, x.ci, x.v && 'sürüm ' + x.v].filter(Boolean).join(' · '); if (a) k.append(el('p', 'alt', a)); return k;
}
function ciz() {
  const h = L.filter(x => x.tur === 'hile'), d = L.filter(x => x.tur !== 'hile'), g = hile ? h : d; goz.disconnect();
  $('s0').textContent = `Mesajlar (${d.length})`; $('s1').textContent = `Hile şikayetleri (${h.length})`; $('s0').setAttribute('aria-pressed', !hile); $('s1').setAttribute('aria-pressed', hile);
  $('l').replaceChildren(...g.slice(0, adet).map(kart)); $('daha').hidden = g.length <= adet; yaz($('m'), g.length ? '' : hile ? 'Hile şikayeti yok.' : 'Henüz mesaj yok.');
}
async function yukle() {
  if (is) return; is = true; $('yen').disabled = true; ekran(true); yaz($('m'), 'Mesajlar alınıyor. Sunucu uyuyorsa bir dakika kadar sürebilir.');
  try { L = (await iste('liste', { tok })).l; ciz(); if (L.length) depo.koy(SON, String(Math.max(gorulen, ...L.map(x => x.t))), true); } catch (e) { if (e.kod === 'yetki') cikis('Süren doldu, yeniden giriş yap.'); else yaz($('m'), e.message, true); } finally { is = false; $('yen').disabled = false; }
}
$('gf').onsubmit = async e => {
  e.preventDefault(); if ($('gir').disabled) return; $('gir').disabled = true; yaz($('gm'), 'Açılıyor. Sunucu uyuyorsa bir dakika kadar sürebilir.');
  try { const kal = $('kal').checked; tok = (await iste('giris', { p: $('p').value, kal })).tok; depo.sil(IZIN); depo.koy(IZIN, tok, kal); $('p').value = ''; yaz($('gm'), ''); yukle(); } catch (x) { yaz($('gm'), x.message, true); } finally { $('gir').disabled = false; }
};
const sec = h => { hile = h; adet = BIR; ciz(); };
$('s0').onclick = () => sec(false); $('s1').onclick = () => sec(true); $('daha').onclick = () => { adet += BIR; ciz(); }; $('yen').onclick = yukle; $('cik').onclick = () => cikis(''); $('bk').onclick = () => $('b').close(); $('b').onclose = () => $('bi').removeAttribute('src');
if (tok) yukle(); else ekran(false);
