// Son Kayıt geri bildirim kutusu: oyuncunun yazısı ve en çok üç görseli kalıcı depoya konur, kimseye gösterilmez.
// Gönderenin adı, adresi ya da hesabı saklanmaz. Hile şikayetinde (tur: hile) şikayet edilenin oyundaki adı yazının başında durur. Okumak ve silmek yalnız özel anahtarın imzasıyla olur; burada anahtarın açık yarısı durur.
// Depo hesaplarla aynıdır (KV_URL ve KV_TOKEN). Depo yoksa kutu kapalıdır, gönderilen hiçbir şey alınmış gibi gösterilmez.
import { webcrypto } from 'node:crypto';

const ANAHTAR = 'rJRyxMyvXDBYmqENqESqFsCLHpvnFWeUQIDCraLUmx6P0nBRl6KxIxLI7j888gA_byrdTa9eQ5HgF2QyCwe0dpkJQRsfFCKY7C0g2vpoLbgnNqi_F2jCV7u_nZUXYZNqPOuWxten8KUFJLeEXfoKG_i6srIA8gomJUvOVZTfr5qBxcQx-0z-xt_5H9ZKTY8E95B_1eFDzs5wZR6ZblINJ12PxYCnwE3tVdgI_7U-J7Try0-wx34Kl1X_TfUP76B2aHIo87mvc_cBU1lB15RNYdhWQRaITbCMJSXrPo7tdjfkBIG4yXzt6pQuOHOQ2eOXgBep9OMjvxpLUKsgwJqIzQ'; // RSA açık anahtarının n değeri (base64url)
const EN_YAZI = 1600, EN_RESIM = 3, EN_BOY = 300e3, EN_DEPO = 180e6, EN_ADET = 1000, SAAT = 36e5;
export const EN_GOVDE = EN_RESIM * EN_BOY + 16e3;
const TUR = new Set(['hata', 'oneri', 'hile', 'diger']);
const yazi = (v, n) => typeof v === 'string' ? v.replace(/[^\P{C}\n]/gu, ' ').trim().slice(0, n) : '';
const resimMi = s => typeof s === 'string' && s.length <= EN_BOY && s.length > 200 && /^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s); // yalnız JPEG

export function geriKur({ depo, anahtar = ANAHTAR } = {}) {
  const hata = (kod, yaz, st = 400) => ({ st, d: { hata: yaz, kod } }), tamam = d => ({ st: 200, d });
  // tek sunucu çalışır: listeyi değiştiren işler sıraya girer
  let sira = Promise.resolve(); const sirada = f => { const p = sira.catch(() => { }).then(f); sira = p; return p; };
  const sayac = new Map(), dolu = (k, en, sure) => { const n = Date.now(); if (sayac.size > 5000) for (const [q, l] of sayac) if (l[l.length - 1] < n - 24 * SAAT) sayac.delete(q); const l = (sayac.get(k) || []).filter(t => n - t < sure); sayac.set(k, l); return l.length >= en; }, say = k => sayac.get(k).push(Date.now());
  const liste = async () => await depo.oku('g:liste') || [];
  const temizle = async (id, r) => { for (let i = 0; i < r; i++) await depo.sil(`g:${id}:${i}`); await depo.sil('g:' + id); };
  // istek beş dakikadan eski olamaz; imza işi, kaydın adını ve zamanı kapsar
  async function yetki(is, m) {
    if (!anahtar || !Number.isFinite(m.z) || Math.abs(Date.now() - m.z) > 3e5 || typeof m.imza !== 'string' || m.imza.length > 800) return false;
    const k = await webcrypto.subtle.importKey('jwk', { kty: 'RSA', n: anahtar, e: 'AQAB' }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return webcrypto.subtle.verify('RSASSA-PKCS1-v1_5', k, Uint8Array.from(atob(m.imza), c => c.charCodeAt(0)), new TextEncoder().encode(`${is}|${m.id || ''}|${m.z}`));
  }
  const ISLER = {
    async gonder(m, ip) {
      const y = yazi(m.y, EN_YAZI), r = Array.isArray(m.r) ? m.r : []; if (y.length < 5) return hata('yazi', 'Birkaç kelime yaz, sonra gönder.'); if (r.length > EN_RESIM || !r.every(resimMi)) return hata('resim', 'Görsel eklenemedi. Başka bir görsel dene.');
      if (dolu('k' + ip, 4, 10 * 6e4) || dolu('g' + ip, 15, 24 * SAAT)) return hata('sinir', 'Art arda çok mesaj gönderdin. Biraz sonra yeniden dene.', 429); if (dolu('*', 400, 24 * SAAT)) return hata('sinir', 'Bugün çok mesaj geldi. Yarın yeniden dene.', 429); for (const k of ['k' + ip, 'g' + ip, '*']) say(k);
      return sirada(async () => {
        const l = await liste(), boy = y.length + r.reduce((s, x) => s + x.length, 0); if (l.length >= EN_ADET || l.reduce((s, x) => s + x.b, 0) + boy > EN_DEPO) return hata('dolu', 'Geri bildirim kutusu şu an dolu. Yarın yeniden dene.', 503);
        const t = Date.now(), id = t.toString(36) + '-' + Array.from(webcrypto.getRandomValues(new Uint8Array(5)), x => x.toString(16).padStart(2, '0')).join('');
        try { for (let i = 0; i < r.length; i++) await depo.yaz(`g:${id}:${i}`, r[i]); await depo.yaz('g:' + id, { t, tur: TUR.has(m.tur) ? m.tur : 'diger', y, v: yazi(m.v, 12), yer: yazi(m.yer, 90), ci: yazi(m.ci, 60), r: r.length }); await depo.yaz('g:liste', [...l, { id, t, r: r.length, b: boy }]); }
        catch (e) { await temizle(id, r.length).catch(() => { }); throw e; } return tamam({ ok: 1 });
      });
    },
    async liste() { return tamam({ l: await liste() }); },
    async al(m) { const x = (await liste()).find(x => x.id === m.id); if (!x) return hata('yok', 'Yok', 404); const k = await depo.oku('g:' + x.id), r = []; for (let i = 0; i < x.r; i++) r.push(await depo.oku(`g:${x.id}:${i}`)); return tamam({ id: x.id, ...k, r }); },
    async sil(m) { return sirada(async () => { const l = await liste(), x = l.find(x => x.id === m.id); if (!x) return hata('yok', 'Yok', 404); await depo.yaz('g:liste', l.filter(y => y !== x)); await temizle(x.id, x.r); return tamam({ ok: 1 }); }); }
  };
  async function istek(is, m, ip) {
    if (is === 'durum') return tamam({ acik: depo ? 1 : 0 }); if (!depo) return hata('kapali', 'Geri bildirim kutusu şu an kapalı.', 503); if (!Object.hasOwn(ISLER, is)) return hata('yok', 'Yok', 404); if (!m || typeof m !== 'object') return hata('bicim', 'Geçersiz istek.');
    try { if (is !== 'gonder' && !await yetki(is, m)) return hata('yetki', 'Yetki yok.', 403); return await ISLER[is](m, ip); } catch (e) { console.error('geri', e?.message || e); return hata('kayit', 'Mesajın kaydedilemedi. Biraz sonra yeniden dene.', 503); }
  }
  return { istek };
}