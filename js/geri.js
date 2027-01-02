// Geri bildirim ekranı: yazı ve en çok üç görsel. Görseller cihazda küçültülüp yeniden kaydedilir; içindeki konum ve cihaz bilgisi gitmez.
const EN_RESIM = 3, EN_BOY = 295e3, YAZI = 1500;
const el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y !== undefined) e.textContent = y; return e; };
const adres = () => String(window.SONKAYIT_SERVER || '').replace(/^ws/, 'http').replace(/\/$/, '');
let X, E, tur = 'hata', don = 'menu', is = 0; const rs = [];

async function kucult(f) {
  if (!/^image\//.test(f.type)) throw new Error('Yalnız görsel ekleyebilirsin.'); if (f.size > 40e6) throw new Error('Bu görsel çok büyük.');
  let b; try { b = await createImageBitmap(f); } catch { throw new Error('Bu görsel açılamadı. JPG ya da PNG dene.'); }
  const c = document.createElement('canvas'), x = c.getContext('2d'); try {
    for (const [en, q] of [[1600, .82], [1400, .74], [1200, .66], [960, .6], [720, .5], [480, .45]]) { const k = Math.min(1, en / Math.max(b.width, b.height)); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); const s = c.toDataURL('image/jpeg', q).split(',')[1]; if (s.length <= EN_BOY) return s; }
  } finally { b.close(); } throw new Error('Bu görsel çok büyük.');
}
const mesaj = (t, iyi) => { E.m.textContent = t || ''; E.m.classList.toggle('iyi', !!iyi); if (t) requestAnimationFrame(() => E.m.scrollIntoView?.({ block: 'nearest' })); };
function ciz() {
  E.t.forEach(([k, b]) => { b.classList.toggle('on', k === tur); b.setAttribute('aria-pressed', k === tur); }); E.s.textContent = `${E.y.value.length} / ${YAZI}`; E.g.replaceChildren(...rs.map((r, i) => { const d = el('div', 'gbr'), m = el('img'), b = el('button', '', 'Kaldır'); m.src = 'data:image/jpeg;base64,' + r; m.alt = `Eklenen görsel ${i + 1}`; b.type = 'button'; b.disabled = !!is; b.onclick = () => { rs.splice(i, 1); mesaj(''); ciz(); }; d.append(m, b); return d; }));
  E.e.hidden = rs.length >= EN_RESIM; E.e.textContent = rs.length ? 'Bir görsel daha ekle' : 'Görsel ekle'; E.e.disabled = E.o.disabled = !!is; E.o.textContent = is ? 'Gönderiliyor' : 'Gönder';
}
async function ekle(l) { if (is) return; mesaj(''); for (const f of l) { if (rs.length >= EN_RESIM) { mesaj('En çok 3 görsel ekleyebilirsin.'); break; } try { const r = await kucult(f); if (rs.length < EN_RESIM) rs.push(r); } catch (e) { mesaj(e.message); } } ciz(); }
async function gonder() {
  if (is) return; const y = E.y.value.trim(); if (y.length < 5) { mesaj('Birkaç kelime yaz, sonra gönder.'); E.y.focus(); return; }
  is = 1; mesaj('Gönderiliyor. İlk mesajda bir dakika kadar sürebilir.', 1); ciz(); const c = new AbortController(), t = setTimeout(() => c.abort(), 100000); try {
    const r = await fetch(adres() + '/geri/gonder', { method: 'POST', cache: 'no-store', signal: c.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ y, tur, r: rs, ...X.bilgi() }) }); let d = null; try { d = await r.json(); } catch { }
    if (!r.ok || d?.ok !== 1) throw Object.assign(new Error(typeof d?.hata === 'string' ? d.hata.slice(0, 160) : 'Mesajın gönderilemedi. Biraz sonra yeniden dene.'), { bizden: 1 });
    E.y.value = ''; rs.length = 0; mesaj('Mesajın bize ulaştı, teşekkürler! Oyunu bunlarla geliştiriyoruz.', 1);
  } catch (e) { mesaj(e.bizden ? e.message : 'Bağlantı kurulamadı. Yazın burada duruyor, biraz sonra yeniden dene.'); } finally { clearTimeout(t); is = 0; ciz(); }
}
// Düğmeler yalnız sunucu "kutu açık" derse görünür. Uyuyan sunucunun uyanması bir dakikayı bulur; yanıt gelmezse üç kez daha sorulur.
export const DUGME = ['m11', 'p5'];
async function yokla(n = 0) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 70000); let v = null; try { const r = await fetch(adres() + '/geri/durum', { cache: 'no-store', signal: c.signal }); if (r.ok) v = (await r.json())?.acik === 1; } catch { } finally { clearTimeout(t); }
  for (const i of DUGME) document.getElementById(i).hidden = v !== true; if (v === null && n < 3) setTimeout(() => yokla(n + 1), 30000);
}
export function ac(nereye) { don = nereye; mesaj(''); ciz(); X.show('gbd'); }
export function init(x) {
  X = x; const k = document.getElementById('gbd'), n = el('div', 'in'), ta = el('textarea', 'tx'), f = el('input'), s = el('span', 'sub'), g = el('div', 'row'), t = el('div', 'row'), o = el('button', 'go', 'Gönder'), e = el('button', 'op', 'Görsel ekle'), b = el('button', 'bk', 'Geri'), m = el('p'), a = el('div', 'row');
  ta.id = 'gbY'; ta.maxLength = YAZI; ta.rows = 6; ta.placeholder = 'Ne oldu, nerede oldu, ne olsun isterdin?'; ta.setAttribute('aria-label', 'Mesajın'); f.type = 'file'; f.accept = 'image/*'; f.multiple = true; f.hidden = true; m.id = 'gbM'; m.setAttribute('role', 'status'); for (const q of [o, e, b]) q.type = 'button';
  const T = [['hata', 'Hata buldum'], ['oneri', 'Önerim var'], ['diger', 'Diğer']].map(([v, y]) => { const q = el('button', 'op', y); q.type = 'button'; q.onclick = () => { tur = v; ciz(); }; t.append(q); return [v, q]; }); a.append(o, e, b);
  n.append(el('h2', '', 'Geri bildirim'), el('p', 'sub', 'Son Kayıt test aşamasında. Gördüğün hatayı ya da aklındaki fikri yaz, oyunu bunlarla geliştiriyoruz.'), t, ta, s, g, a, m, el('p', 'sub', 'Yazın ve görsellerin yalnız oyunu yapanlara gider. Yanında oyun sürümü, harita ve cihaz türü gönderilir. Ad, telefon ya da parola yazma.'), f); k.append(n); E = { y: ta, s, g, o, e, m, t: T };
  ta.oninput = ciz; e.onclick = () => f.click(); f.onchange = () => { ekle([...f.files]); f.value = ''; }; o.onclick = gonder; b.onclick = () => X.show(don); for (const q of ['keydown', 'keyup']) k.addEventListener(q, v => v.stopPropagation());
  k.addEventListener('paste', v => { const l = [...v.clipboardData?.files || []]; if (l.length) { v.preventDefault(); ekle(l); } }); k.addEventListener('dragover', v => v.preventDefault()); k.addEventListener('drop', v => { v.preventDefault(); ekle([...v.dataTransfer?.files || []]); }); ciz(); yokla();
}
