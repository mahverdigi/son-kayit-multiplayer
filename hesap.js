// Son Kayıt hesapları: isteğe bağlı kullanıcı adı ve parola, arkadaş listesi. Hesapsız oyuncu bunların hiçbirine dokunmaz.
// Parola düz yazı olarak hiçbir yerde tutulmaz ve yazdırılmaz: her hesaba ayrı tuzla, yavaş scrypt özeti saklanır.
// Kayıtların kalıcı bir yeri olmalıdır. İki seçenek var:
//   KV_URL ve KV_TOKEN: Redis uyumlu, REST ile çalışan bir veritabanı (örneğin Upstash).
//   HESAP_DOSYASI: diski silinmeyen bir bilgisayarda dosya yolu.
// İkisi de yoksa hesaplar kapalı kalır: sunucu yeniden başlayınca silinecek hesap açılmaz, oyun hesapsız sürer.
import { scrypt, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';

const N = 32768, R = 8, P = 1, UZUN = 32, ES = 2; // scrypt gücü (her deneme 32 MB bellek), aynı anda en çok iki hesaplama
const OTURUM = 60 * 864e5, EN_OTURUM = 8, EN_ARK = 100, EN_ISTEK = 50, CEYREK = 15 * 60e3;

// ---- saklama
function dosyaDepo(yol) {
  let m = null, is = Promise.resolve(); const yukle = async () => { if (m) return m; try { m = new Map(Object.entries(JSON.parse(await readFile(yol, 'utf8')))); } catch (e) { if (e?.code !== 'ENOENT') throw e; m = new Map(); } return m; };
  // önce yan dosyaya yazılır, sonra yerine geçer: yarıda kesilirse eski kayıt durur
  const yaz = () => is = is.catch(() => { }).then(async () => { const i = Math.max(yol.lastIndexOf('/'), yol.lastIndexOf('\\')); if (i > 0) await mkdir(yol.slice(0, i), { recursive: true }); await writeFile(yol + '.yeni', JSON.stringify(Object.fromEntries(m)), { mode: 0o600 }); await rename(yol + '.yeni', yol); });
  return { oku: async k => (await yukle()).get(k) ?? null, yaz: async (k, v, yeni) => { await yukle(); if (yeni && m.has(k)) return false; const e = m.get(k); m.set(k, v); try { await yaz(); } catch (x) { e === undefined ? m.delete(k) : m.set(k, e); throw x; } return true; }, sil: async k => { await yukle(); m.delete(k); await yaz(); } };
}
function kvDepo(url, tok) {
  const c = async a => { const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${tok}`, 'content-type': 'application/json' }, body: JSON.stringify(a), signal: AbortSignal.timeout(8000) }), d = await r.json(); if (!r.ok || d.error) throw new Error('kayıt yeri ' + r.status); return d.result; };
  return { oku: async k => { const v = await c(['GET', 'sk:' + k]); return v === null ? null : JSON.parse(v); }, yaz: async (k, v, yeni) => (await c(['SET', 'sk:' + k, JSON.stringify(v), ...(yeni ? ['NX'] : [])])) === 'OK', sil: k => c(['DEL', 'sk:' + k]) };
}

// ---- parola
let calisan = 0; const bekleyen = [];
const ozet = (parola, tuz, n = N, r = R, p = P) => new Promise((ok, no) => { const is = () => { calisan++; scrypt(parola.normalize('NFKC'), tuz, UZUN, { N: n, r, p, maxmem: 256 * n * r }, (e, k) => { calisan--; bekleyen.shift()?.(); e ? no(e) : ok(k); }); }; if (calisan < ES) is(); else if (bekleyen.length < 40) bekleyen.push(is); else no(Object.assign(new Error('dolu'), { kod: 'mesgul' })); });
export const parolaYap = async s => { const t = randomBytes(16); return `scrypt$${N}$${R}$${P}$${t.toString('base64')}$${(await ozet(s, t)).toString('base64')}`; };
export const parolaBak = async (s, kayit) => { const [, n, r, p, t, h] = kayit.split('$'), a = await ozet(s, Buffer.from(t, 'base64'), +n, +r, +p), b = Buffer.from(h, 'base64'); return a.length === b.length && timingSafeEqual(a, b); };
const sha = s => createHash('sha256').update(s).digest('base64');

// ---- deneme sınırı: [adet, sıfırlanma zamanı]
const sayac = new Map(); const dolu = (k, en) => { const s = sayac.get(k); return !!s && s[1] > Date.now() && s[0] >= en; }, say = (k, sure) => { const n = Date.now(); let s = sayac.get(k); if (!s || s[1] <= n) sayac.set(k, s = [0, n + sure]); s[0]++; };
setInterval(() => { const n = Date.now(); for (const [k, s] of sayac) if (s[1] <= n) sayac.delete(k); }, 60e3).unref?.();

export const adAnahtar = s => String(s).normalize('NFC').toLocaleLowerCase('tr').replace(/ı/g, 'i');
const AD = /^[\p{L}\p{N}._-]{3,12}$/u;

export const kvAc = env => env.KV_URL && env.KV_TOKEN ? kvDepo(env.KV_URL, env.KV_TOKEN) : null;
export function hesapKur({ env = process.env, durum = () => null, bitti = () => { } } = {}) {
  const D = env.KV_URL && env.KV_TOKEN ? kvDepo(env.KV_URL, env.KV_TOKEN) : env.HESAP_DOSYASI ? dosyaDepo(env.HESAP_DOSYASI) : null;
  // tek sunucu çalışır: okunan hesap bellekte durur, her değişiklik hemen kalıcı yere yazılır. Aynı hesabın işleri sıraya girer
  const bel = new Map(), sira = new Map(), sirada = (k, f) => { const p = (sira.get(k) || Promise.resolve()).catch(() => { }).then(f); sira.set(k, p); p.catch(() => { }).finally(() => { if (sira.get(k) === p) sira.delete(k); }); return p; };
  const al = async k => { if (bel.has(k)) return bel.get(k); const h = await D.oku('h:' + k); if (h) { if (bel.size > 5000) bel.delete(bel.keys().next().value); bel.set(k, h); } return h; };
  const degis = (k, f) => sirada(k, async () => { const h = await al(k); if (!h) return null; const y = structuredClone(h); if (f(y) === false) return h; await D.yaz('h:' + k, y); bel.set(k, y); return y; });
  const oturumAc = async k => { const t = randomBytes(32).toString('base64url'); await degis(k, h => { const n = Date.now(); h.ot = (h.ot || []).filter(o => o[1] > n).slice(1 - EN_OTURUM); h.ot.push([sha(t), n + OTURUM]); }); return `${Buffer.from(k).toString('base64url')}.${t}`; };
  const kim = async tok => { if (!D || typeof tok !== 'string' || tok.length > 200) return null; const [a, t] = tok.split('.'); if (!a || !t) return null; const k = Buffer.from(a, 'base64url').toString(), h = await al(k); if (!h) return null; const s = sha(t), n = Date.now(); return (h.ot || []).some(o => o[0] === s && o[1] > n) ? { k, ad: h.ad, h, s } : null; };
  const hata = (kod, yazi, st = 400) => ({ st, d: { hata: yazi, kod } }), tamam = d => ({ st: 200, d }), BOS = parolaYap(randomBytes(12).toString('hex')); // olmayan adda da aynı süre harcanır
  const sonGor = new Map();
  const ozetim = async h => ({ ad: h.ad, ark: await Promise.all((h.ark || []).map(async k => { const a = await al(k); return { ad: a?.ad || k, ...(durum(k) || { d: Date.now() - (sonGor.get(k) || 0) < 25e3 ? 'acik' : 'kapali' }) }; })), gel: await Promise.all((h.gel || []).map(async k => (await al(k))?.ad || k)), gid: await Promise.all((h.gid || []).map(async k => (await al(k))?.ad || k)) });

  const ISLER = {
    async kaydol(m, ip) {
      const ad = String(m.ad || '').trim(), s = m.parola; if (!AD.test(ad)) return hata('ad', 'Ad 3 ile 12 karakter olmalı; harf, rakam, nokta, çizgi kullanabilirsin.'); if (typeof s !== 'string' || s.length < 8 || s.length > 72) return hata('parola', 'Parola en az 8 karakter olmalı.'); const k = adAnahtar(ad); if (adAnahtar(s) === k) return hata('parola', 'Parola adınla aynı olamaz.');
      if (dolu('kay' + ip, 5)) return hata('sinir', 'Bu bağlantıdan çok hesap açıldı. Bir saat sonra yeniden dene.', 429); if (await al(k)) return hata('var', 'Bu ad alınmış.', 409); say('kay' + ip, 36e5);
      const h = { ad, p: await parolaYap(s), t: Date.now(), ot: [], ark: [], gel: [], gid: [] }; if (!await sirada(k, () => D.yaz('h:' + k, h, true))) return hata('var', 'Bu ad alınmış.', 409); bel.set(k, h); return tamam({ tok: await oturumAc(k), ad });
    },
    async gir(m, ip) {
      const k = adAnahtar(String(m.ad || '').trim().slice(0, 20)), s = typeof m.parola === 'string' ? m.parola.slice(0, 72) : ''; if (dolu('ip' + ip, 30) || dolu('ad' + k, 20) || dolu('ia' + ip + k, 6)) return hata('sinir', 'Çok fazla yanlış deneme. 15 dakika sonra yeniden dene.', 429);
      // sınır, özet hesaplanmadan önce sayılır: aynı anda yollanan denemeler de sayılır
      for (const x of ['ip' + ip, 'ad' + k, 'ia' + ip + k]) say(x, CEYREK); const h = k ? await al(k) : null, ok = await parolaBak(s, h?.p || await BOS); if (!h || !ok) return hata('yanlis', 'Ad ya da parola yanlış.', 401);
      for (const x of ['ip' + ip, 'ad' + k, 'ia' + ip + k]) { const c = sayac.get(x); if (c) c[0]--; } sayac.delete('ia' + ip + k); return tamam({ tok: await oturumAc(k), ad: h.ad });
    },
    async cik(m, ip, u) { await degis(u.k, h => { h.ot = h.ot.filter(o => o[0] !== u.s); }); bitti(u.k); return tamam({ ok: 1 }); },
    async ben(m, ip, u) { sonGor.set(u.k, Date.now()); return tamam(await ozetim(u.h)); },
    async parola(m, ip, u) {
      if (dolu('ia' + ip + u.k, 6)) return hata('sinir', 'Çok fazla yanlış deneme. 15 dakika sonra yeniden dene.', 429); if (typeof m.yeni !== 'string' || m.yeni.length < 8 || m.yeni.length > 72) return hata('parola', 'Yeni parola en az 8 karakter olmalı.'); say('ia' + ip + u.k, CEYREK); if (!await parolaBak(String(m.eski || ''), u.h.p)) return hata('yanlis', 'Eski parola yanlış.', 401);
      sayac.delete('ia' + ip + u.k); const p = await parolaYap(m.yeni); await degis(u.k, h => { h.p = p; h.ot = h.ot.filter(o => o[0] === u.s); }); bitti(u.k, u.s); return tamam({ ok: 1 }); // öteki cihazlardaki oturumlar kapanır
    },
    async sil(m, ip, u) {
      if (dolu('ia' + ip + u.k, 6)) return hata('sinir', 'Çok fazla yanlış deneme. 15 dakika sonra yeniden dene.', 429); say('ia' + ip + u.k, CEYREK); if (!await parolaBak(String(m.parola || ''), u.h.p)) return hata('yanlis', 'Parola yanlış.', 401);
      for (const o of new Set([...u.h.ark, ...u.h.gel, ...u.h.gid])) await degis(o, h => { for (const l of ['ark', 'gel', 'gid']) h[l] = h[l].filter(x => x !== u.k); }); await sirada(u.k, () => D.sil('h:' + u.k)); bel.delete(u.k); bitti(u.k); return tamam({ ok: 1 });
    },
    async arkadas(m, ip, u) {
      const o = adAnahtar(String(m.ad || '').trim().slice(0, 20)); if (!o || o === u.k) return hata('ad', 'Bu ada istek gönderilemez.'); if (dolu('ark' + u.k, 60)) return hata('sinir', 'Biraz yavaş. Birazdan yeniden dene.', 429); say('ark' + u.k, CEYREK);
      const cikar = (l, x) => l.filter(y => y !== x); let b = u.h;
      if (m.is === 'ekle') {
        const h = await al(o); if (!h) return hata('yok', 'Bu adda bir hesap yok.', 404); if (b.ark.includes(o)) return hata('var', 'Zaten arkadaşsınız.', 409); if (b.gel.includes(o)) m.is = 'kabul'; else {
          if (b.ark.length >= EN_ARK || b.gid.length >= EN_ISTEK) return hata('sinir', 'Listen dolu.'); if (h.gel.length >= EN_ISTEK && !h.gel.includes(u.k)) return hata('sinir', 'Bu oyuncunun istek kutusu dolu.');
          await degis(o, x => { if (x.gel.includes(u.k) || x.ark.includes(u.k)) return false; x.gel.push(u.k); }); b = await degis(u.k, x => { if (x.gid.includes(o)) return false; x.gid.push(o); });
        }
      }
      if (m.is === 'kabul') { if (!b.gel.includes(o)) return hata('yok', 'Böyle bir istek yok.', 404); if (b.ark.length >= EN_ARK) return hata('sinir', 'Listen dolu.'); const ok = await degis(o, x => { x.gid = cikar(x.gid, u.k); x.gel = cikar(x.gel, u.k); if (!x.ark.includes(u.k)) x.ark.push(u.k); }); b = await degis(u.k, x => { x.gel = cikar(x.gel, o); x.gid = cikar(x.gid, o); if (ok && !x.ark.includes(o)) x.ark.push(o); }); }
      else if (m.is === 'ret' || m.is === 'sil') { await degis(o, x => { x.gid = cikar(x.gid, u.k); x.ark = cikar(x.ark, u.k); x.gel = cikar(x.gel, u.k); }); b = await degis(u.k, x => { x.gel = cikar(x.gel, o); x.ark = cikar(x.ark, o); x.gid = cikar(x.gid, o); }); }
      else if (m.is !== 'ekle') return hata('is', 'Bilinmeyen istek.'); return tamam(await ozetim(b));
    }
  };
  const ACIK = new Set(['kaydol', 'gir']);
  async function istek(is, m, ip, tok) {
    if (is === 'durum') return tamam({ acik: D ? 1 : 0 }); if (!D) return hata('kapali', 'Hesaplar bu sunucuda henüz açık değil. Hesapsız oynayabilirsin.', 503); if (!Object.hasOwn(ISLER, is)) return hata('yok', 'Yok', 404); if (!m || typeof m !== 'object') return hata('bicim', 'Geçersiz istek.');
    try { if (ACIK.has(is)) return await ISLER[is](m, ip); const u = await kim(tok); if (!u) return hata('oturum', 'Oturumun kapanmış. Yeniden gir.', 401); return await ISLER[is](m, ip, u); } catch (e) { if (e?.kod === 'mesgul') return hata('mesgul', 'Sunucu yoğun, birazdan yeniden dene.', 503); console.error('hesap', e?.message || e); return hata('kayit', 'Hesap kaydına şu an ulaşılamıyor.', 503); }
  }
  return { acik: !!D, istek, kim: async t => D ? kim(t) : null, bak: async k => D ? al(k) : null };
}
