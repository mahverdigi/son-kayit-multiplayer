// Geri bildirim ekranı: yazı ve en çok üç görsel. Hile şikayetinde oyuncunun oyundaki adı da sorulur ve yazının başına eklenir. Görseller cihazda küçültülüp yeniden kaydedilir; içindeki konum ve cihaz bilgisi gitmez.
const EN_RESIM = 3, EN_BOY = 295e3, YAZI = 1500;
const el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y !== undefined) e.textContent = y; return e; };
const adres = () => String(window.SONKAYIT_SERVER || '').replace(/^ws/, 'http').replace(/\/$/, '');
let X, E, tur = 'hata', don = 'menu', is = 0, acik = false, oneri = []; const rs = [];
const hile = () => tur === 'hile', adTemiz = s => s.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 20);

async function kucult(f) {
  if (!/^image\//.test(f.type)) throw new Error('Yalnız görsel ekleyebilirsin.'); if (f.size > 40e6) throw new Error('Bu görsel çok büyük.');
  let b; try { b = await createImageBitmap(f); } catch { throw new Error('Bu görsel açılamadı. JPG ya da PNG dene.'); }
  const c = document.createElement('canvas'), x = c.getContext('2d'); try {
    for (const [en, q] of [[1600, .82], [1400, .74], [1200, .66], [960, .6], [720, .5], [480, .45]]) { const k = Math.min(1, en / Math.max(b.width, b.height)); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); const s = c.toDataURL('image/jpeg', q).split(',')[1]; if (s.length <= EN_BOY) return s; }
  } finally { b.close(); } throw new Error('Bu görsel çok büyük.');
}
const mesaj = (t, iyi) => { E.m.textContent = t || ''; E.m.classList.toggle('iyi', !!iyi); if (t) requestAnimationFrame(() => E.m.scrollIntoView?.({ block: 'nearest' })); };
function ciz() {
  E.t.forEach(([k, b]) => { b.classList.toggle('on', k === tur); b.setAttribute('aria-pressed', k === tur); }); E.h.hidden = !hile(); E.y.placeholder = hile() ? 'Ne yaptı? Örnek: duvarın arkasından vurdu, çok hızlı koştu.' : 'Ne oldu, nerede oldu, ne olsun isterdin?'; E.n.textContent = hile() ? 'Şikayetin yalnız oyunu yapanlara gider, oyuncu görmez. Yanında oyun sürümü, harita, oda numarası, seni vuranın oyundaki adı ve cihaz türü gönderilir. Kendi gerçek adını, telefonunu ya da parolanı yazma.' : 'Yazın ve görsellerin yalnız oyunu yapanlara gider. Yanında oyun sürümü, harita ve cihaz türü gönderilir. Kendi gerçek adını, telefonunu ya da parolanı yazma.'; E.b.textContent = don === 'oyun' ? 'Oyuna dön' : 'Geri'; E.c.replaceChildren(...oneri.map(a => { const b = el('button', 'op' + (E.k.value === a ? ' on' : ''), a); b.type = 'button'; b.onclick = () => { E.k.value = a; mesaj(''); ciz(); }; return b; })); E.s.textContent = `${E.y.value.length} / ${YAZI}`; E.g.replaceChildren(...rs.map((r, i) => { const d = el('div', 'gbr'), m = el('img'), b = el('button', '', 'Kaldır'); m.src = 'data:image/jpeg;base64,' + r; m.alt = `Eklenen görsel ${i + 1}`; b.type = 'button'; b.disabled = !!is; b.onclick = () => { rs.splice(i, 1); mesaj(''); ciz(); }; d.append(m, b); return d; }));
  E.e.hidden = rs.length >= EN_RESIM; E.e.textContent = rs.length ? 'Bir görsel daha ekle' : 'Görsel ekle'; E.e.disabled = E.o.disabled = !!is; E.o.textContent = is ? 'Gönderiliyor' : 'Gönder';
}
async function ekle(l) { if (is) return; mesaj(''); for (const f of l) { if (rs.length >= EN_RESIM) { mesaj('En çok 3 görsel ekleyebilirsin.'); break; } try { const r = await kucult(f); if (rs.length < EN_RESIM) rs.push(r); } catch (e) { mesaj(e.message); } } ciz(); }
async function gonder() {
  if (is) return; const y = E.y.value.trim(), kim = adTemiz(E.k.value), h = hile(); if (h && kim.length < 2) { mesaj('Şikayet ettiğin oyuncunun oyundaki adını yaz.'); E.k.focus(); return; } if (y.length < 5) { mesaj('Birkaç kelime yaz, sonra gönder.'); E.y.focus(); return; }
  is = 1; mesaj('Gönderiliyor. İlk mesajda bir dakika kadar sürebilir.', 1); ciz(); const c = new AbortController(), t = setTimeout(() => c.abort(), 100000); try {
    const r = await fetch(adres() + '/geri/gonder', { method: 'POST', cache: 'no-store', signal: c.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ y: h ? `[Hile şikayeti] Oyuncu: ${kim}\n${y}` : y, tur, r: rs, ...X.bilgi(tur) }) }); let d = null; try { d = await r.json(); } catch { }
    if (!r.ok || d?.ok !== 1) throw Object.assign(new Error(typeof d?.hata === 'string' ? d.hata.slice(0, 160) : 'Mesajın gönderilemedi. Biraz sonra yeniden dene.'), { bizden: 1 });
    E.y.value = E.k.value = ''; rs.length = 0; mesaj(h ? 'Şikayetin bize ulaştı, teşekkürler!' : 'Mesajın bize ulaştı, teşekkürler! Oyunu bunlarla geliştiriyoruz.', 1);
  } catch (e) { mesaj(e.bizden ? e.message : 'Bağlantı kurulamadı. Yazın burada duruyor, biraz sonra yeniden dene.'); } finally { clearTimeout(t); is = 0; ciz(); }
}
// Düğmeler yalnız sunucu "kutu açık" derse görünür. Uyuyan sunucunun uyanması bir dakikayı bulur; yanıt gelmezse üç kez daha sorulur.
export const DUGME = ['m11', 'p5'];
async function yokla(n = 0) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 70000); let v = null; try { const r = await fetch(adres() + '/geri/durum', { cache: 'no-store', signal: c.signal }); if (r.ok) v = (await r.json())?.acik === 1; } catch { } finally { clearTimeout(t); }
  acik = v === true; for (const i of DUGME) document.getElementById(i).hidden = !acik; if (v === null && n < 3) setTimeout(() => yokla(n + 1), 30000);
}
// nereye: kapanınca dönülecek ekran ('oyun': ölüm ekranı). adlar: hile şikayetinde dokunup seçilecek oyuncular
export function ac(nereye, adlar = []) { don = nereye; oneri = adlar; if (!is) mesaj(''); ciz(); X.show('gbd'); }
export const acikMi = n => !!E && !document.getElementById('gbd').hidden && (!n || don === n), kutuVar = () => acik;
export const donus = n => { don = n; ciz(); }; // form açıkken maç bittiyse geri dönülecek yer değişir
export function kapat() { document.activeElement?.blur?.(); don === 'oyun' ? X.oyuna() : X.show(don); }
export function init(x) {
  X = x; const k = document.getElementById('gbd'), n = el('div', 'in'), ta = el('textarea', 'tx'), f = el('input'), s = el('span', 'sub'), g = el('div', 'row'), t = el('div', 'row'), o = el('button', 'go', 'Gönder'), e = el('button', 'op', 'Görsel ekle'), b = el('button', 'bk', 'Geri'), m = el('p'), a = el('div', 'row'), h = el('div', 'row'), hl = el('label', '', 'Oyundaki adı'), hk = el('input', 'tx'), hc = el('div', 'cd'), nt = el('p', 'sub');
  h.id = 'gbH'; hl.htmlFor = hk.id = 'gbK'; hk.maxLength = 20; hk.autocomplete = 'off'; hk.spellcheck = false; hk.oninput = () => ciz(); h.append(hl, hk, hc);
  ta.id = 'gbY'; ta.maxLength = YAZI; ta.rows = 6; ta.placeholder = 'Ne oldu, nerede oldu, ne olsun isterdin?'; ta.setAttribute('aria-label', 'Mesajın'); f.type = 'file'; f.accept = 'image/*'; f.multiple = true; f.hidden = true; m.id = 'gbM'; m.setAttribute('role', 'status'); for (const q of [o, e, b]) q.type = 'button';
  const T = [['hata', 'Hata buldum'], ['oneri', 'Önerim var'], ['hile', 'Hileci bildir'], ['diger', 'Diğer']].map(([v, y]) => { const q = el('button', 'op', y); q.type = 'button'; q.onclick = () => { tur = v; ciz(); }; t.append(q); return [v, q]; }); a.append(o, e, b);
  n.append(el('h2', '', 'Geri bildirim'), el('p', 'sub', 'Son Kayıt test aşamasında. Gördüğün hatayı ya da aklındaki fikri yaz, oyunu bunlarla geliştiriyoruz.'), t, h, ta, s, g, a, m, nt, f); k.append(n); E = { y: ta, s, g, o, e, m, t: T, h, k: hk, c: hc, n: nt, b };
  ta.oninput = ciz; e.onclick = () => f.click(); f.onchange = () => { ekle([...f.files]); f.value = ''; }; o.onclick = gonder; b.onclick = kapat; for (const q of ['keydown', 'keyup']) k.addEventListener(q, v => v.stopPropagation());
  k.addEventListener('paste', v => { const l = [...v.clipboardData?.files || []]; if (l.length) { v.preventDefault(); ekle(l); } }); k.addEventListener('dragover', v => v.preventDefault()); k.addEventListener('drop', v => { v.preventDefault(); ekle([...v.dataTransfer?.files || []]); }); ciz(); yokla();
}
