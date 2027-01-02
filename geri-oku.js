// Son Kayıt gelen mesajlar: geri bildirim kutusuna düşenleri yalnız oyunun sahibi okur (gelen.html sayfası). Burada yazma ve silme yoktur.
// Parola Render'daki GERI_PAROLA ayarındadır; depoda, sitede ya da kayıtlarda durmaz. Ayar yoksa ya da 12 karakterden kısaysa okuma kapalıdır.
// Girişte imzalı, süreli bir izin verilir; izin sunucuda saklanmaz. GERI_PAROLA değişince eski izinlerin hepsi geçersiz olur.
import { createHash, createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

const EN_AZ = 12, GUN = 864e5, UZUN = 30 * GUN, KISA = GUN / 2, CEYREK = 9e5, AYNI_ANDA = 10;
const sha = s => createHash('sha256').update(s).digest();

export function okuKur({ depo, parola } = {}) {
  const p = typeof parola === 'string' ? parola.normalize('NFKC').trim() : '', acik = !!depo && p.length >= EN_AZ;
  const dogru = acik && sha(p), muhur = acik && scryptSync(p, 'son-kayit-gelen-mesajlar', 32);
  const hata = (kod, yaz, st = 400) => ({ st, d: { hata: yaz, kod } }), tamam = d => ({ st: 200, d });
  const imza = son => createHmac('sha256', muhur).update('oku|' + son).digest('base64url');
  const izinli = tok => { const [, son, i] = /^(\d{13})\.([\w-]{43})$/.exec(typeof tok === 'string' ? tok : '') || []; return !!son && +son > Date.now() && timingSafeEqual(Buffer.from(i), Buffer.from(imza(son))); };
  // yanlış parola sınırı: bir bağlantıdan 15 dakikada 8, hepsinden 200. Açık izinler bundan etkilenmez
  const yanlis = new Map(), kac = k => { const l = (yanlis.get(k) || []).filter(t => Date.now() - t < CEYREK); l.length ? yanlis.set(k, l) : yanlis.delete(k); return l.length; }, say = k => yanlis.set(k, [...(yanlis.get(k) || []), Date.now()]);
  const bel = new Map(); // gelen mesaj değişmez: bir kez okunan yazı bellekte durur, görseller durmaz
  const liste = async () => (await depo.oku('g:liste') || []);
  const ISLER = {
    async liste() {
      const l = await liste(), var_ = new Set(l.map(x => x.id)); for (const k of bel.keys()) if (!var_.has(k)) bel.delete(k);
      const ek = l.filter(x => !bel.has(x.id)); for (let i = 0; i < ek.length; i += AYNI_ANDA) await Promise.all(ek.slice(i, i + AYNI_ANDA).map(async x => { const k = await depo.oku('g:' + x.id); if (k) bel.set(x.id, { id: x.id, t: k.t, tur: k.tur, y: k.y, v: k.v, yer: k.yer, ci: k.ci, r: x.r }); }));
      return tamam({ l: l.map(x => bel.get(x.id)).filter(Boolean).reverse() });
    },
    async resim(m) { const x = (await liste()).find(x => x.id === m.id); if (!x) return hata('yok', 'Bu mesaj artık yok.', 404); return tamam({ r: (await Promise.all(Array.from({ length: x.r }, (_, i) => depo.oku(`g:${x.id}:${i}`)))).filter(Boolean) }); }
  };
  async function istek(is, m, ip) {
    if (is === 'durum') return tamam({ acik: acik ? 1 : 0 }); if (!acik) return hata('kapali', 'Okuma kapalı: Render\'da GERI_PAROLA yok ya da 12 karakterden kısa.', 503); if (!m || typeof m !== 'object') return hata('bicim', 'Geçersiz istek.');
    if (is === 'giris') {
      for (const k of yanlis.keys()) kac(k); if (kac('i' + ip) >= 8 || kac('*') >= 200) return hata('sinir', 'Çok fazla yanlış deneme. 15 dakika sonra yeniden dene.', 429);
      if (typeof m.p !== 'string' || m.p.length > 200 || !timingSafeEqual(sha(m.p.normalize('NFKC').trim()), dogru)) { say('i' + ip); say('*'); return hata('yanlis', 'Parola yanlış.', 401); }
      const son = String(Date.now() + (m.kal ? UZUN : KISA)); return tamam({ tok: `${son}.${imza(son)}` });
    }
    if (!Object.hasOwn(ISLER, is)) return hata('yok', 'Yok', 404); if (!izinli(m.tok)) return hata('yetki', 'Yeniden giriş yap.', 403);
    try { return await ISLER[is](m); } catch (e) { console.error('oku', e?.message || e); return hata('depo', 'Mesajlar şu an okunamadı. Biraz sonra yeniden dene.', 503); }
  }
  return { istek };
}
