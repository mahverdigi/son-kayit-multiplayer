// Hesap ekranı, arkadaş listesi ve bekleme alanındaki yazışma. Hepsi isteğe bağlıdır: hesapsız oyuncu eskisi gibi girer.
// Parola yalnız sunucuya gönderilir, burada saklanmaz; cihazda sadece oturum anahtarı durur.
// Sunucuda hesaplar kapalıysa ya da sunucu eskiyse bu bölümün hiçbir düğmesi görünmez.
import { N, readCode } from './net.js';
const $ = id => document.getElementById(id), YERI = 'sonkayit-hesap';
const el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y !== undefined) e.textContent = y; return e; };
export const H = { acik: 0, ad: '', tok: '', d: null };
let X, S, zT = 0, yT = 0; const yz = [], sus = new Set(); let gorulmemis = 0;
try { const k = JSON.parse(localStorage.getItem(YERI) || 'null'); if (typeof k?.tok === 'string' && typeof k.ad === 'string') { H.tok = k.tok; H.ad = k.ad.slice(0, 12); } } catch { }
const sakla = () => { try { H.tok ? localStorage.setItem(YERI, JSON.stringify({ tok: H.tok, ad: H.ad })) : localStorage.removeItem(YERI); } catch { } };
const adres = () => String(window.SONKAYIT_SERVER || '').replace(/^ws/, 'http').replace(/\/$/, '');
async function sor(is, m = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 70000); try {
    const r = await fetch(`${adres()}/hesap/${is}`, { method: 'POST', cache: 'no-store', signal: c.signal, headers: { 'content-type': 'application/json', ...(H.tok ? { authorization: 'Bearer ' + H.tok } : {}) }, body: JSON.stringify(m) }), d = await r.json();
    if (r.ok) return d; if (d.kod === 'oturum') unut(); throw Object.assign(new Error(typeof d.hata === 'string' ? d.hata.slice(0, 160) : 'Olmadı, yeniden dene.'), { kod: d.kod, bizden: 1 });
  } catch (e) { throw e.bizden ? e : new Error('Sunucuya ulaşılamıyor, biraz sonra yeniden dene.'); } finally { clearTimeout(t); }
}
const unut = () => { H.tok = H.ad = ''; H.d = null; sakla(); ciz(); }; let nrd = 'oda', izAc = 0;
const mesaj = (t, iyi) => { $('hsM').textContent = t || ''; $('hsM').classList.toggle('iyi', !!iyi); };

// hesaplar bu sunucuda açık mı; açıksa listeyi de tazele
export async function yokla() { try { const d = await sor('durum'); H.acik = d.acik === 1 ? 1 : 0; } catch { H.acik = 0; } ciz(); if (H.acik && H.tok) await tazele(); }
let taz = 0; export async function tazele() { if (taz || !H.tok) return; taz = 1; try { liste(await sor('ben')); } catch { } finally { taz = 0; } }
const liste = d => { if (!Array.isArray(d?.ark)) return; H.d = d; ciz(); };
setInterval(() => { if (!H.acik || !H.tok || document.hidden || !(gorunur('oda') || gorunur('hsp') || gorunur('lob') || gorunur('menu'))) return; if (performance.now() - zT > 9000) { zT = performance.now(); tazele(); } }, 1000);
const gorunur = id => !$(id).hidden;

async function yap(f) { if (S) return; S = 1; mesaj('Bekle…'); for (const b of $('hsp').querySelectorAll('button')) b.disabled = true; try { await f(); } catch (e) { mesaj(e.message); } finally { S = 0; for (const b of $('hsp').querySelectorAll('button')) b.disabled = false; } }
const gir = is => yap(async () => { const ad = $('hsA').value.trim(), parola = $('hsP').value; if (!ad || !parola) return mesaj('Adını ve parolanı yaz.'); const d = await sor(is, { ad, parola }); $('hsP').value = ''; H.tok = d.tok; H.ad = d.ad; sakla(); mesaj(is === 'kaydol' ? `Hoş geldin ${d.ad}. Hesabın açıldı.` : `Hoş geldin ${d.ad}.`, 1); ciz(); await tazele(); });
const ark = (is, ad) => yap(async () => { liste(await sor('arkadas', { is, ad })); mesaj({ ekle: 'İstek gönderildi.', kabul: 'Artık arkadaşsınız.', ret: '', sil: 'Arkadaş listenden çıkarıldı.' }[is], 1); });
// bekleme alanındaki ad düğmesinden
export async function ekle(ad) { try { liste(await sor('arkadas', { is: 'ekle', ad })); return H.d.ark.some(a => a.ad === ad) ? `${ad} artık arkadaşın` : `${ad} oyuncusuna arkadaşlık isteği gitti`; } catch (e) { return e.message; } }
export const eklenir = ad => !!(H.acik && H.tok && H.d && ad !== H.ad && !H.d.ark.some(a => a.ad === ad) && !H.d.gid.includes(ad));

export const DUR = { acik: 'çevrim içi', kapali: 'çevrim dışı', odada: 'bekleme alanında', oyunda: 'savaşta' };
function ciz() {
  const v = !!H.tok, d = H.d, g = d?.gel.length || 0; $('odH').hidden = !H.acik; $('odH').textContent = !v ? 'Hesap ya da arkadaşlar' : `Arkadaşlar${g ? `, ${g} yeni istek` : d ? `, ${d.ark.filter(a => a.d !== 'kapali').length} kişi burada` : ''}`; $('odN').readOnly = v; if (v) $('odN').value = H.ad;
  $('hsF').hidden = v; $('hsV').hidden = !v; $('hsB').textContent = v ? H.ad : 'Hesap'; $('hsZ').hidden = v; sohbet(); H.on?.();
  if (!v || !d) { $('hsL').textContent = ''; return; } const k = $('hsL'); k.textContent = '';
  for (const a of d.gel) { const r = el('div', 'ar'); r.append(el('b', '', a), el('small', '', 'arkadaş olmak istiyor')); const e = el('button', 'op', 'Kabul et'), x = el('button', 'op', 'Reddet'); e.onclick = () => ark('kabul', a); x.onclick = () => ark('ret', a); r.append(e, x); k.append(r); }
  const sr = { odada: 0, oyunda: 1, acik: 2, kapali: 3 }; for (const a of d.ark.slice().sort((x, y) => (sr[x.d] ?? 3) - (sr[y.d] ?? 3) || x.ad.localeCompare(y.ad, 'tr'))) { const r = el('div', 'ar' + (a.d === 'kapali' ? ' yk' : '')); r.append(el('b', '', a.ad), el('small', '', DUR[a.d] || DUR.kapali)); if (a.gir && a.oda && readCode(a.oda)) { const e = el('button', 'op', 'Yanına git'); e.onclick = () => git(a); r.append(e); } const x = el('button', 'bk', 'Çıkar'); x.onclick = () => { if (x.dataset.s) return ark('sil', a.ad); x.dataset.s = 1; x.textContent = 'Emin misin?'; setTimeout(() => { delete x.dataset.s; x.textContent = 'Çıkar'; }, 3000); }; r.append(x); k.append(r); }
  for (const a of d.gid) { const r = el('div', 'ar yk'); r.append(el('b', '', a), el('small', '', 'yanıt bekleniyor')); const x = el('button', 'bk', 'Geri al'); x.onclick = () => ark('ret', a); r.append(x); k.append(r); }
  if (!k.firstChild) k.append(el('p', 'sub', 'Henüz arkadaşın yok. Arkadaşının hesap adını yazıp istek gönder.'));
}
export function git(a) { X.oda(); X.yan(a.sif ? { kod: a.oda, ad: a.ad } : null); if (a.sif) { $('odI').value = a.oda; $('odM').textContent = `${a.ad} şifreli bir odada. Şifreyi “Şifre” kutusuna yazıp Katıl’a bas.`; $('odS').focus(); } else X.gir(a.oda, a.ad); }

// ---- bekleme alanında yazışma
export function sohbet() {
  const ac = H.acik && N.pvp; $('shB').hidden = !ac; $('shD').hidden = !ac; if (!ac) return; $('shF').hidden = !H.tok; $('shU').hidden = !!H.tok; const k = $('shL'); k.textContent = '';
  satirlar(k);
  if (!k.firstChild) k.append(el('p', 'sub', 'Odadakilerle buradan yazışabilirsin.')); k.scrollTop = 1e6; const kapali = getComputedStyle($('shB')).display === 'none' || $('lob').hidden; if (!kapali) gorulmemis = 0; $('shD').textContent = $('usY').textContent = gorulmemis ? `Yazış (${gorulmemis})` : 'Yazış';
}
// yazılanlar: ada iki kez basınca o oyuncu gizlenir
function satirlar(k) {
  for (const m of yz) if (!sus.has(m.ad)) { const r = el('p', m.ben ? 'bn' : ''), a = el('b', '', m.ad); if (!m.ben) { a.title = 'Bu oyuncunun yazdıklarını gizle'; a.onclick = () => { if (a.dataset.s) { sus.add(m.ad); sohbet(); izYaz(); return; } a.dataset.s = 1; a.textContent = `${m.ad} gizlensin mi?`; setTimeout(() => { delete a.dataset.s; a.textContent = m.ad; }, 3000); }; } r.append(a, ' ' + m.t); k.append(r); }
}
// elenince rakipleri izlerken: yalnız elenenler yazar ve okur (kuralı sunucu uygular)
export function izYaz(ac) {
  if (ac !== undefined) izAc = ac ? 1 : 0; const v = H.acik && N.pvp && !$('izl').hidden; $('izW').hidden = !v; $('izC').hidden = !(v && izAc); if (!v) return; if (izAc) izN = 0; $('izW').textContent = izAc ? 'Yazışmayı kapat' : izN ? `Yazış (${izN})` : 'Yazış'; if (!izAc) return;
  $('izF').hidden = !H.tok; $('izU').hidden = !!H.tok; const k = $('izL'); k.textContent = ''; satirlar(k); if (!k.firstChild) k.append(el('p', 'sub', 'Burada yazdıklarını yalnız elenenler görür.')); k.scrollTop = 1e6;
}
let izN = 0; export const izYazacik = () => !$('izC').hidden;
export const sohbetSil = () => { yz.length = 0; gorulmemis = 0; sus.clear(); $('shB').classList.remove('ac'); };
function yolla(i) { const t = $(i).value.trim(); if (!t) return; N.sunucu({ type: 'yaz', t: t.slice(0, 140) }); $(i).value = ''; }

export function ac(n) { nrd = n === 'menu' ? 'menu' : 'oda'; $('hsG').textContent = nrd === 'menu' ? 'Ana menüye dön' : 'Odalara dön'; X.show('hsp'); mesaj(''); ciz(); tazele(); }
export function init(x) {
  X = x; $('odH').onclick = () => ac(); $('hsG').onclick = () => nrd === 'menu' ? X.show('menu') : X.oda(); $('hsF').onsubmit = e => { e.preventDefault(); gir('gir'); }; $('hsY').onclick = () => gir('kaydol');
  $('hsE').onsubmit = e => { e.preventDefault(); const a = $('hsN').value.trim(); if (a) { $('hsN').value = ''; ark('ekle', a); } };
  $('hsC').onclick = () => yap(async () => { try { await sor('cik'); } catch { } unut(); mesaj('Hesaptan çıktın.', 1); });
  $('hsO').onclick = () => { $('hsD').hidden = !$('hsD').hidden; };
  $('hsD').onsubmit = e => { e.preventDefault(); yap(async () => { await sor('parola', { eski: $('hsQ').value, yeni: $('hsR').value }); $('hsQ').value = $('hsR').value = ''; $('hsD').hidden = true; mesaj('Parolan değişti. Öteki cihazlardaki oturumlar kapandı.', 1); }); };
  $('hsS').onclick = () => { const b = $('hsS'); if (!$('hsQ').value) return mesaj('Hesabı silmek için şimdiki parolanı yaz.'); if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Geri alınamaz, sil'; setTimeout(() => { delete b.dataset.s; b.textContent = 'Hesabı sil'; }, 4000); return; } yap(async () => { await sor('sil', { parola: $('hsQ').value }); $('hsQ').value = ''; $('hsD').hidden = true; unut(); mesaj('Hesabın ve arkadaş listen silindi.', 1); }); };
  $('shF').onsubmit = e => { e.preventDefault(); yolla('shI'); }; $('izF').onsubmit = e => { e.preventDefault(); yolla('izI'); }; $('izW').onclick = () => { izYaz(!izAc); if (izAc && H.tok && !X.touch) $('izI').focus({ preventScroll: true }); }; $('shD').onclick = () => { $('shB').classList.toggle('ac'); sohbet(); }; $('shK').onclick = () => { $('shB').classList.remove('ac'); sohbet(); };
  N.onYazi = m => { if (typeof m.t !== 'string' || typeof m.ad !== 'string') return; yz.push({ ad: m.ad.slice(0, 12), t: m.t.slice(0, 140), ben: m.peer === N.me }); if (yz.length > 60) yz.shift(); if (m.peer !== N.me) { gorulmemis++; izN++; } if (gorunur('lob') || gorunur('usp')) sohbet(); if (!$('izl').hidden) izYaz(); if (m.peer !== N.me && !sus.has(yz[yz.length - 1].ad)) X.yaziGeldi?.(yz[yz.length - 1]); };
}
