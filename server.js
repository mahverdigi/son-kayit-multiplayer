// Son Kayıt oda sunucusu, sürüm 6 (1 Ocak 2027): Konya savaşı 200 kişilik (50 ekip), Deşdiğin 40 kişilik; kalabalık odada herkese yalnız yakınındakiler sık gönderilir
// 4 rakamlı oda: birlikte oynanan görevler (en çok 8 kişi). 5 rakamlı oda: karşılıklı savaş.
// Karşılıklı savaşta kod 7, 8, 9 ya da 0 ile başlıyorsa Deşdiğin'dir (40 kişi, 4'er kişilik ekipler; 79 ve 99 ile başlayan Konya'dır, 200 kişi), değilse 4'e 4.
// 4'e 4: üç raund oynanır, raund içinde yeniden doğulmaz; bir ekibin tamamı düşünce raundu öteki alır. 20 kişilikte vurulan önce bayılır, ekip arkadaşı kaldırabilir.
// Ana menüde hesabı olanlar grup kurup yazılı ve sesli konuşur (en çok 4 kişi); ses oyuncular arasında gider, sunucu yalnız tanıştırır.
// Açık odalar /odalar adresinde listelenir. Oda şifreli, botlu ya da botsuz kurulabilir; "rastgele başlat" başlamaya en yakın şifresiz odaya sokar.
import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
import { hesapKur, adAnahtar, kvAc } from './hesap.js';
import { geriKur, EN_GOVDE } from './geri.js';
import { okuKur } from './geri-oku.js';

const VERSION = 6;
const VICTORY = 5e3; // son rakip düşünce oyun bu kadar daha sürer, kazananlar kutlar
const PORT = process.env.PORT || 3000;
const COOP_MAX = 8, SMALL_MAX = 8, BIG_MAX = 40, TEAM_MAX = 4, BIG_TEAMS = 20, LANDINGS = 20, HUGE_MAX = 160, HUGE_TEAMS = 50, HUGE_FULL_WAIT = 45e3; // 1 Oca: Konya savaşı 160 kişi (en çok 50 ekip), Deşdiğin 40 kişi (en çok 10 ekip dolar); dolu oda: herkes haritayı yükleyebilsin
const TANK_MERMI = 3; // 1 Oca: Deşdiğin savaşında bir tank bir oyunda en çok 3 top atar, fazlası öteki oyunculara gönderilmez
const ROUNDS = 3, ROUND_TIME = 180e3, ROUND_BREAK = 6e3, LANDING_WAIT = 42e3, TICK = 100;
const QUICK_WAIT = 40e3, HUGE_WAIT = 120e3, OPEN_WAIT = 180e3, FULL_WAIT = 6e3; // kendiliğinden başlama: rastgele Deşdiğin 40 sn, rastgele Konya 120 sn, elle kurulan şifresiz oda 3 dk, dolu oda hemen // kendiliğinden başlama: rastgele oda, elle kurulan şifresiz oda, dolu oda
const RETURN_WAIT = 20e3; // savaş sürerken bağlantısı kopan oyuncunun geri dönme süresi
const rooms = new Map();

// arkadaş listesinde görünen durum: hangi odada
const nerede = k => { for (const r of rooms.values()) for (const p of r.players.values()) if (p.hk === k) return r.pvp ? { d: r.st === 'oyun' ? 'oyunda' : 'odada', oda: r.code, sif: r.pass ? 1 : 0, gir: r.players.size < r.max && (r.st !== 'oyun' || !r.big) ? 1 : 0 } : { d: 'oyunda' }; return null; };
const menuler = new Map(); // ana menüsü açık hesaplar: anahtar -> bağlantı
const hesap = hesapKur({ durum: k => nerede(k) || (menuler.has(k) ? { d: 'acik', cag: 1 } : null), bitti: (k, haric) => { const m = menuler.get(k); if (m && m.s !== haric) m.ws.close(); } });
const BAS = { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,authorization', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-max-age': '86400', 'cache-control': 'no-store' };
// önümüzdeki vekil sunucunun yazdığı adres; oyuncunun kendi yazabildiği baştaki değerlere güvenilmez
const ipOf = req => String(req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',').pop() || req.socket?.remoteAddress || '?').trim().slice(0, 64);
const geri = geriKur({ depo: kvAc(process.env) }), oku = okuKur({ depo: kvAc(process.env), parola: process.env.GERI_PAROLA }); // oku: gelen mesajları yalnız oyunun sahibine gösterir
const govde = async (req, en = 4096) => { let s = ''; req.setEncoding?.('utf8'); for await (const c of req) { s += c; if (s.length > en) throw new Error('uzun'); } return s ? JSON.parse(s) : {}; };
const http = createServer(async (req, res) => {
  if (String(req.url).startsWith('/hesap/')) {
    if (req.method === 'OPTIONS') { res.writeHead(204, BAS); return res.end(); } let r; try { r = await hesap.istek(String(req.url).slice(7).split('?')[0], req.method === 'POST' ? await govde(req) : {}, ipOf(req), String(req.headers.authorization || '').replace(/^Bearer /, '')); } catch { r = { st: 400, d: { hata: 'Geçersiz istek.', kod: 'bicim' } }; }
    res.writeHead(r.st, BAS); return res.end(JSON.stringify(r.d));
  }
  if (String(req.url).startsWith('/geri/')) {
    if (req.method === 'OPTIONS') { res.writeHead(204, BAS); return res.end(); } const is = String(req.url).slice(6).split('?')[0]; let r; try { r = await geri.istek(is, req.method === 'POST' ? await govde(req, is === 'gonder' ? EN_GOVDE : 4096) : {}, ipOf(req)); } catch { r = { st: 400, d: { hata: 'Geçersiz istek.', kod: 'bicim' } }; }
    res.writeHead(r.st, BAS); return res.end(JSON.stringify(r.d));
  }
  if (String(req.url).startsWith('/oku/')) {
    if (req.method === 'OPTIONS') { res.writeHead(204, BAS); return res.end(); } let r; try { r = await oku.istek(String(req.url).slice(5).split('?')[0], req.method === 'POST' ? await govde(req) : {}, ipOf(req)); } catch { r = { st: 400, d: { hata: 'Geçersiz istek.', kod: 'bicim' } }; }
    res.writeHead(r.st, BAS); return res.end(JSON.stringify(r.d));
  }
  res.writeHead(200, BAS);
  if (String(req.url).startsWith('/odalar')) return res.end(JSON.stringify({ v: VERSION, l: listRooms() }));
  res.end(JSON.stringify({ service: 'Son Kayit oda sunucusu', status: 'online', version: VERSION, rooms: rooms.size }));
});
const wss = new WebSocketServer({ server: http, maxPayload: 64 * 1024 });

const raw = (ws, s) => { if (ws.readyState === WebSocket.OPEN) ws.send(s); };
const send = (ws, d) => raw(ws, JSON.stringify(d));
const all = (room, d, except) => { const s = JSON.stringify(d); for (const p of room.players.values()) if (p !== except) raw(p.ws, s); };
const clean = s => typeof s === 'string' ? s.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 12) : '';
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

function makeRoom(key) {
  const c = /^sonkayit-(\d{5})$/.exec(key), big = !!c && /^[7890]/.test(c[1]), huge = !!c && /^[79]9/.test(c[1]);
  return { key, players: new Map(), kv: new Map(), pvp: !!c, big, huge, teams: huge ? HUGE_TEAMS : BIG_TEAMS, lands: huge ? HUGE_TEAMS : LANDINGS, max: !c ? COOP_MAX : huge ? HUGE_MAX : big ? BIG_MAX : SMALL_MAX, owner: null, st: 'bekleme', seed: 0, t0: 0, sc: [0, 0], rs: [0, 0], rd: 0, rt: 0, ara: 0, lz: {}, n: 0, code: c ? c[1] : '', pass: '', bot: false, bots: 0, quick: false, at: 0 };
}
// şifre listede ve bekleme alanında hiç gösterilmez, yalnız var olduğu bilinir
const listRooms = () => [...rooms.values()].filter(r => r.pvp && r.players.size).map(r => ({ c: r.code, ad: r.players.get(r.owner)?.name || 'Oyuncu', n: r.players.size, max: r.max, st: r.st, big: r.big ? 1 : 0, bot: r.bot ? 1 : 0, sif: r.pass ? 1 : 0, sn: r.at ? Math.max(0, Math.ceil((r.at - Date.now()) / 1000)) : null }))
  .sort((a, b) => (a.st === 'oyun') - (b.st === 'oyun') || a.sif - b.sif || b.n - a.n).slice(0, 60);
const teamCount = room => new Set([...room.players.values()].map(p => p.team)).size;
const ready = room => room.players.size > 0 && (room.bot || teamCount(room) >= 2);
// şifresiz odada geri sayım: başlayabilecek duruma gelince işler, biri çıkıp yetersiz kalınca durur
function clock(room) {
  if (!room.pvp) return; if (room.st !== 'bekleme' || room.pass || !ready(room)) { room.at = 0; room.bg = 0; return; }
  const now = Date.now(); if (!room.at) room.a0 = now, room.at = now + (!room.quick ? OPEN_WAIT : room.huge ? HUGE_WAIT : QUICK_WAIT); // 1 Oca (Faruk): rastgele odada Konya 120 sn, Deşdiğin 40 sn; elle kurulan oda 3 dk (kuran istediği an başlatır); dolmayan yer botla dolar
  if (room.players.size >= room.max) room.at = Math.min(room.at, now + (room.huge ? HUGE_FULL_WAIT : FULL_WAIT));
}
// başlamaya en yakın şifresiz oda; geri sayımı olmayanlarda en kalabalık olan
function quickRoom(bot, huge) {
  let b = null; for (const r of rooms.values()) {
    if (!r.big || r.huge !== huge || r.pass || r.st !== 'bekleme' || r.bot !== bot || r.players.size >= r.max || !r.players.size) continue;
    if (!b || (r.at || Infinity) < (b.at || Infinity) || (r.at === b.at && r.players.size > b.players.size)) b = r;
  } return b;
}
function newCode(huge) { let c; do c = huge ? '79' + String(Math.floor(Math.random() * 1e3)).padStart(3, '0') : '7889'[Math.floor(Math.random() * 4)] + String(Math.floor(Math.random() * 1e4)).padStart(4, '0'); while (rooms.has('sonkayit-' + c) || (!huge && /^[79]9/.test(c))); return c; }

// ---- bekleme alanı ve ekipler
const members = (room, t, inGame = false) => [...room.players.values()].filter(p => p.team === t && (!inGame || p.in));
const pick = l => l[Math.floor(Math.random() * l.length)];
const emptyTeam = room => { for (let t = 1; t <= room.teams; t++) if (!members(room, t).length) return t; return 0; };
// yeni gelen rastgele bir ekibe düşer. Ekipler dörder kişilik dolar; botsuz odada en az iki ekip açılır, yeni ekip ancak yer kalmayınca kurulur
function freeTeam(room) {
  if (!room.big) { const a = members(room, 1).length, b = members(room, 2).length; return a === b ? pick([1, 2]) : a < b ? 1 : 2; }
  const l = []; for (let t = 1; t <= room.teams; t++) { const n = members(room, t).length; if (n) l.push([t, n]); }
  const acik = l.filter(x => x[1] < TEAM_MAX), gerek = Math.max(room.bot ? 1 : 2, Math.ceil((room.players.size + 1) / TEAM_MAX));
  if (!acik.length || l.length < gerek) return emptyTeam(room) || (acik.length ? pick(acik)[0] : 1);
  const az = Math.min(...acik.map(x => x[1])); return pick(acik.filter(x => x[1] === az))[0];
}
// arkadaşının yanına gelen, yer varsa onun ekibine girer
function friendTeam(room, h, ad) { if (!h?.k || typeof ad !== 'string') return 0; const k = adAnahtar(ad.slice(0, 20)); if (!h.h?.ark?.includes(k)) return 0; const q = [...room.players.values()].find(x => x.hk === k); return q && members(room, q.team).length < TEAM_MAX ? q.team : 0; }
// savaş başlarken: arkadaşıyla gelen ya da ekibini kendi seçen kimsenin olmadığı ekiplerde yerler karıştırılır, ekiplerin sayısı değişmez
function karistir(room) {
  if (!room.big) return; const sabit = new Set([...room.players.values()].filter(p => p.sec).map(p => p.team)), l = [...room.players.values()].filter(p => !sabit.has(p.team)), y = l.map(p => p.team);
  for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } l.forEach((p, i) => p.team = y[i]);
}
// ---- ana menüde arkadaş grubu
const GRUP_MAX = 4, metin = t => typeof t === 'string' ? t.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 140) : '';
const sik = (m, ad, en, sure) => { const n = Date.now(), l = m.sy[ad] = (m.sy[ad] || []).filter(x => n - x < sure); if (l.length >= en) return true; l.push(n); return false; };
const grupTell = g => { const uye = [...g.uye.values()].map(m => { const d = nerede(m.k); return [m.id, m.ad, m.mik && !d ? 1 : 0, d ? 1 : 0, d?.gir ? d.oda : '', d?.sif ? 1 : 0]; }); for (const m of g.uye.values()) send(m.ws, { type: 'grup', ben: m.id, uye }); };
const grupDurum = k => { const g = k && menuler.get(k)?.g; if (g) grupTell(g); };
function grupCik(m) { const g = m.g; if (!g) return; m.g = null; m.mik = 0; g.uye.delete(m.k); send(m.ws, { type: 'grup', ben: m.id, uye: [] }); if (g.uye.size === 1 && !g.dav.size) { for (const q of g.uye.values()) { q.g = null; q.mik = 0; send(q.ws, { type: 'grup', ben: q.id, uye: [] }); } g.uye.clear(); } else grupTell(g); }
function menuGir(ws, u) {
  const e = menuler.get(u.k); const m = ws.mn = { ws, k: u.k, ad: u.ad, s: u.s, id: randomUUID().slice(0, 8), g: null, mik: 0, sy: {}, bek: new Map() };
  if (e) { menuler.delete(u.k); grupCik(e); send(e.ws, { type: 'error', code: 'baska', message: 'Hesabın başka bir pencerede açıldı.' }); e.ws.close(); } menuler.set(u.k, m); send(ws, { type: 'hazir', id: m.id });
}
const menuCik = m => { if (menuler.get(m.k) === m) menuler.delete(m.k); grupCik(m); };
async function menuIsle(m, d) {
  if (menuler.get(m.k) !== m) return; const soyle = text => send(m.ws, { type: 'gmsg', text });
  if (d.type === 'dav') { // arkadaşını gruba çağır
    const k = adAnahtar(String(d.ad || '').slice(0, 20)), u = await hesap.bak(m.k), q = menuler.get(k); if (!u?.ark?.includes(k)) return soyle('Yalnız arkadaşını çağırabilirsin.'); if (!q) return soyle(nerede(k) ? 'Arkadaşın şu an bir odada.' : 'Arkadaşın şu an oyunda değil.');
    if (nerede(k)) return soyle('Arkadaşın şu an bir odada.'); if (q.g && q.g === m.g) return; if ((m.g?.uye.size || 1) >= GRUP_MAX) return soyle('Grup dolu, en çok dört kişi olur.'); if (sik(m, 'dav', 8, 60e3)) return soyle('Biraz bekleyip yeniden çağır.');
    const g = m.g ??= { id: randomUUID().slice(0, 8), uye: new Map([[m.k, m]]), dav: new Map() }; g.dav.set(k, Date.now()); q.bek.set(g.id, g); send(q.ws, { type: 'davet', g: g.id, ad: m.ad }); soyle(`${q.ad} çağrıldı.`); grupTell(g);
    setTimeout(() => { if (Date.now() - (g.dav.get(k) || 0) < 29e3) return; if (g.dav.delete(k)) { q.bek.delete(g.id); send(q.ws, { type: 'davson', g: g.id }); if (g.uye.size === 1 && !g.dav.size) for (const x of [...g.uye.values()]) grupCik(x); } }, 30e3); return;
  }
  if (d.type === 'kat' || d.type === 'gred') {
    const g = m.bek.get(String(d.g || '')); if (!g) return; m.bek.delete(g.id); if (!g.dav.delete(m.k)) return;
    if (d.type === 'gred' || !g.uye.size || g.uye.size >= GRUP_MAX) { for (const q of g.uye.values()) send(q.ws, { type: 'gmsg', text: `${m.ad} şu an katılamıyor.` }); if (d.type === 'kat') soyle('Grup kapanmış ya da dolmuş.'); if (g.uye.size === 1 && !g.dav.size) for (const x of [...g.uye.values()]) grupCik(x); return; }
    grupCik(m); m.g = g; g.uye.set(m.k, m); return grupTell(g);
  }
  if (d.type === 'gcik') return grupCik(m); const g = m.g; if (!g || nerede(m.k)) return; // odadayken grup susar: savaştaki konuşma kuralı buradan delinmesin
  if (d.type === 'gmik') { m.mik = d.a ? 1 : 0; return grupTell(g); }
  if (d.type === 'gyaz') { const t = metin(d.t); if (!t) return; if (sik(m, 'yaz', 5, 10e3)) return soyle('Biraz yavaş yaz.'); for (const q of g.uye.values()) if (!nerede(q.k)) send(q.ws, { type: 'gyazi', id: m.id, ad: m.ad, t }); return; }
  if (d.type === 'gto') { const q = [...g.uye.values()].find(x => x.id === d.to); if (q && q !== m && !nerede(q.k)) send(q.ws, { type: 'gfrom', id: m.id, data: d.data }); }
}

const lobby = room => ({
  type: 'lobby', st: room.st, owner: room.owner, big: room.big, max: room.max, tk: room.teams, lzn: room.lands, seed: room.seed, el: room.st === 'oyun' ? Date.now() - (room.big ? room.t0 : room.rt) : 0,
  sc: room.sc, rs: room.rs, rd: room.rd, son: ROUNDS, ara: room.ara ? Math.max(0, room.ara - Date.now()) : 0, sure: ROUND_TIME, lz: room.lz, bot: room.bot ? 1 : 0, bots: room.bots, sif: room.pass ? 1 : 0, quick: room.quick ? 1 : 0, sn: room.at ? Math.max(0, room.at - Date.now()) : null, bg: room.bot && room.st === 'bekleme' ? Math.min(room.bg | 0, room.max - room.players.size) : 0,
  pl: [...room.players.values()].map(p => [p.id, p.name, p.team, p.in ? 1 : 0, p.alive ? 1 : 0, p.kills, p.deaths, p.dw ? 1 : 0, p.hk ? 1 : 0])
});
// kalabalık odada liste uzundur: değişiklikler biriktirilir, herkese yalnız değişen satırlar gider
const yay = room => {
  clearTimeout(room.tT); room.tT = null; const m = lobby(room), y = new Map(m.pl.map(p => [p[0], JSON.stringify(p)])), e = room.sp || new Map();
  m.dp = m.pl.filter(p => e.get(p[0]) !== y.get(p[0])); m.dc = [...e.keys()].filter(id => !y.has(id)); m.pl = undefined; room.sp = y; all(room, m);
};
const tell = (room, hemen) => {
  if (!room.pvp) return; clock(room); if (!room.huge) return all(room, lobby(room)); if (hemen) return yay(room);
  room.tT ??= setTimeout(() => { room.tT = null; if (rooms.get(room.key) === room) yay(room); }, 300);
};

// ---- kim kimi duyar. Oyun sürerken: ayaktakiler birbirini; ekibi yaşayan ölü yalnız kendi ekibini; ekibi tamamen düşenler yalnız birbirini
const elenen = (room, p) => !p.in || !members(room, p.team, true).some(q => q.alive);
function duyar(room, a, b) {
  if (!room.pvp || room.st !== 'oyun') return true; if (a.in && b.in && a.team === b.team) return true;
  const ea = elenen(room, a), eb = elenen(room, b); if (ea || eb) return ea && eb; return a.alive && b.alive;
}

// p yoksa geri sayım bitmiştir
// 1 Oca (Faruk): botlu odada bekleme süresince botlar da gerçek oyuncu gibi birer ikişer odaya girer; süre bitmeden oda tam görünür
function botGir(room) {
  if (!room.bot || !room.at || !room.a0) { if (room.bg) { room.bg = 0; tell(room); } return; }
  const bos = room.max - room.players.size, now = Date.now(), f = Math.min(1, (now - room.a0) / Math.max(1, (room.at - room.a0) * .9)), hedef = Math.floor(bos * f), b0 = room.bg | 0; let b = Math.min(b0, bos);
  if (b < hedef && Math.random() < .75) b = Math.min(hedef, b + 1 + Math.floor(Math.random() * Math.max(1, Math.min(4, (hedef - b) / 2))));
  if (f >= 1 || room.at - now < 3500) b = bos; if (b !== b0) { room.bg = b; tell(room); }
}
function startMatch(room, p) {
  if ((p && p.id !== room.owner) || room.st !== 'bekleme') return;
  const teams = new Set([...room.players.values()].map(q => q.team));
  if (!ready(room)) { if (p) send(p.ws, { type: 'msg', text: 'Başlamak için en az iki ekip gerekli.' }); return; }
  karistir(room); room.at = 0; room.bg = 0; room.bots = room.bot ? Math.max(0, room.max - room.players.size) : 0; // 1 Oca (Faruk): botlu odada botlar odayı her zaman tam doldurur (Konya 160, Deşdiğin 40); gerçek oyuncu geldikçe bot azalır, gerçek oyuncu hiç reddedilmez
  room.st = 'oyun'; room.tkM = new Map(); room.seed = 1 + Math.floor(Math.random() * 2e9); room.t0 = Date.now(); room.sc = [0, 0]; room.lz = {}; room.kv.clear(); room.n = teams.size;
  room.rd = room.big ? 0 : 1; room.rs = [0, 0]; room.rt = room.t0; room.ara = 0; room.zf = 0;
  for (const q of room.players.values()) { q.in = q.alive = true; q.dw = null; q.kills = q.deaths = 0; q.data = null; }
  tell(room, 1);
}
// son rakip düştü: beş saniye daha sürer, bu sürede kimse ölmez
function victory(room, win) {
  if (room.st !== 'oyun' || room.zf) return; if (!win) return endMatch(room, 0); const s = room.seed; room.zf = Date.now() + VICTORY; all(room, { type: 'zafer', win, ms: VICTORY });
  setTimeout(() => { if (rooms.get(room.key) === room && room.zf && room.seed === s) endMatch(room, win); }, VICTORY);
}
function endMatch(room, win) {
  if (room.st !== 'oyun') return; room.zf = 0;
  const l = lobby(room); room.st = 'bekleme'; room.ara = 0; all(room, { type: 'end', win, sc: l.sc, rs: l.rs, pl: l.pl, n: room.n, bots: room.bots });
  for (const q of room.players.values()) { q.in = q.alive = false; q.dw = null; }
  tell(room, 1);
}
// ---- raundlar (4'e 4)
function endRound(room, win) {
  if (room.st !== 'oyun' || room.big || room.ara) return;
  if (win) room.rs[win - 1]++; all(room, { type: 'raund', st: 'bitti', no: room.rd, win, rs: room.rs });
  if (room.rd >= ROUNDS) { tell(room); return victory(room, room.rs[0] === room.rs[1] ? 0 : room.rs[0] > room.rs[1] ? 1 : 2); }
  room.ara = Date.now() + ROUND_BREAK; tell(room);
}
function nextRound(room) {
  room.ara = 0; room.rd++; room.rt = Date.now(); for (const q of room.players.values()) if (q.in) { q.alive = true; q.dw = null; }
  tell(room); all(room, { type: 'raund', st: 'basla', no: room.rd, rs: room.rs });
}
const standing = (room, t) => members(room, t, true).filter(p => p.alive).length;
function check(room, last) {
  if (room.st !== 'oyun' || room.zf) return;
  if (room.big) {
    const t = new Set([...room.players.values()].filter(p => p.in && p.alive).map(p => p.team));
    if (!t.size || (t.size === 1 && room.bots <= 0)) victory(room, t.size ? [...t][0] : room.bots > 0 ? 0 : last || 0);
    return;
  }
  const a = members(room, 1, true).length, b = members(room, 2, true).length;
  if (!a || !b) return endMatch(room, a ? 1 : b ? 2 : 0);
  if (room.ara) return; const x = standing(room, 1), y = standing(room, 2); if (!x || !y) endRound(room, x ? 1 : y ? 2 : 0);
}
function died(room, p, by, w) {
  if (room.st !== 'oyun' || !p.in || !p.alive || room.ara || room.zf) return;
  if (p.dw) { if (!room.players.has(by)) { by = p.dw.by; w ||= p.dw.w; } p.dw = null; }
  const k = room.players.get(by); p.deaths++; p.alive = false;
  if (k && k !== p && k.in && k.team !== p.team) { k.kills++; if (!room.big) room.sc[k.team - 1]++; }
  all(room, { type: 'kill', peer: p.id, by: k ? k.id : null, w: clean(w) }); tell(room); wipe(room, p.team); check(room, p.team);
}
// ayakta kimse kalmayan ekipte baygınlar da düşer
function wipe(room, t) {
  const l = members(room, t, true).filter(p => p.alive); if (!l.length || l.some(p => !p.dw)) return;
  died(room, l[0], l[0].dw.by, l[0].dw.w);
}
function downed(room, p, by, w) {
  if (room.st !== 'oyun' || !room.big || !p.in || !p.alive || p.dw || room.zf) return;
  const k = room.players.get(by), ok = k && k !== p && k.in && k.team !== p.team; p.dw = { by: ok ? k.id : '', w: clean(w) };
  all(room, { type: 'bay', peer: p.id, by: ok ? k.id : null, w: p.dw.w }); tell(room); wipe(room, p.team);
}
function giveLanding(room, team, i) {
  const used = new Set(Object.values(room.lz)); if (room.lz[team] !== undefined || used.has(i)) return false;
  room.lz[team] = i; return true;
}

// ---- gönderme sıklığı: yakındaki oyuncu saniyede 10, uzaktaki 5 ya da 2 kez
// 120 kişilik oda: her alıcı için yakınlık sırası yarım saniyede bir çıkarılır. En yakın 12 kişi tam hızda, sonrakiler seyrekleşerek gider
function sirala(room, r) {
  const a = r.data && (r.data.i || r.data.p), l = []; if (!Array.isArray(a)) { r.on = [...room.players.values()].filter(p => p !== r).map(p => [p, 5]); return; }
  for (const p of room.players.values()) { if (p === r) continue; const b = p.data?.p; l.push([p, 5, Array.isArray(b) ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 1e6]); }
  l.sort((x, y) => x[2] - y[2]); const nis = r.data.g & 8;
  for (let i = 0; i < l.length; i++) { const q = l[i], d = q[2], u = d < 70 ? 1 : d < 140 ? 2 : d < 300 ? (nis ? 2 : 4) : d < 650 ? (nis ? 4 : 10) : 20; q[1] = q[0].team === r.team ? 2 : q[0].data?.e || q[0].data?.q ? Math.min(2, u) : Math.max(u, i < 12 ? 1 : i < 36 ? 4 : 15); }
  r.on = l;
}
function flushHuge(room) {
  for (const r of room.players.values()) {
    if (r.ws.readyState !== WebSocket.OPEN || r.ws.bufferedAmount > 256 * 1024) continue;
    if (!r.on || (room.tick + r.no) % 5 === 0) sirala(room, r); let s = '';
    for (const [p, every] of r.on) {
      if (!p.data || (room.tick + p.no) % every || r.sent.get(p.id) === p.ver || room.players.get(p.id) !== p) continue;
      if (p.jv !== p.ver) { p.js = JSON.stringify([p.id, p.data]); p.jv = p.ver; } r.sent.set(p.id, p.ver); s += (s ? ',' : '') + p.js; // paket bir kez yazılır, herkese aynısı gider
    }
    if (s) raw(r.ws, '{"type":"states","l":[' + s + ']}');
  }
}
function flush(room) {
  room.tick = (room.tick || 0) + 1; if (room.huge) return flushHuge(room);
  for (const r of room.players.values()) {
    if (r.ws.readyState !== WebSocket.OPEN || r.ws.bufferedAmount > 256 * 1024) continue;
    const l = [], a = r.data && (r.data.i || r.data.p);
    for (const p of room.players.values()) {
      if (p === r || !p.data || r.sent.get(p.id) === p.ver) continue;
      let every = 1; const b = p.data.p;
      if (room.big && Array.isArray(a) && Array.isArray(b) && p.team !== r.team) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); every = p.data.e || p.data.q || d < 65 ? 1 : d < 120 || (r.data.g & 8) ? 2 : 5; } // botları yöneten her zaman tam hızda
      if ((room.tick + p.no) % every) continue;
      r.sent.set(p.id, p.ver); l.push([p.id, p.data]);
    }
    if (l.length) send(r.ws, { type: 'states', l });
  }
}
setInterval(() => { for (const room of rooms.values()) if (room.pvp) flush(room); }, TICK);
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.st === 'bekleme' && room.at && Date.now() >= room.at) startMatch(room);
    else if (room.st === 'bekleme') botGir(room);
    if (room.st !== 'oyun' || room.zf) continue; const el = Date.now() - room.t0;
    if (!room.big) { // süre dolarsa ayakta daha çok kişisi olan ekip raundu alır
      if (room.ara) { if (Date.now() >= room.ara) nextRound(room); } else if (Date.now() - room.rt >= ROUND_TIME) { const a = standing(room, 1), b = standing(room, 2); endRound(room, a === b ? 0 : a > b ? 1 : 2); }
    }
    else if (room.big && el > LANDING_WAIT) { // yer seçmeyen ekip boş bir yere iner
      let ch = false; for (const t of new Set([...room.players.values()].filter(p => p.in).map(p => p.team))) while (room.lz[t] === undefined) ch = giveLanding(room, t, Math.floor(Math.random() * room.lands)) || ch;
      if (ch) tell(room);
    }
  }
}, 1000);
// kopan bağlantılar odada asılı kalmasın
setInterval(() => { for (const ws of wss.clients) { if (ws.live === false) { ws.terminate(); continue; } ws.live = false; ws.ping(); } }, 25e3);

// oyuncu odadan gerçekten çıkar
function leaveRoom(room, p) {
  if (room.players.get(p.id) !== p) return; clearTimeout(p.timer); if (p.in && p.alive) died(room, p, p.gone ? p.lastBy : null, p.gone ? p.lastW : '');
  room.players.delete(p.id); for (const q of room.players.values()) q.sent.delete(p.id); setTimeout(grupDurum, 0, p.hk);
  all(room, { type: 'left', peer: p.id });
  if (!room.players.size) { rooms.delete(room.key); return; }
  if (room.owner === p.id) room.owner = [...room.players.values()][0].id;
  tell(room); if (p.in) check(room, p.team);
}
// kopmuş oyuncuya gelen iletiler bekletilir; canı biterse beklenmeden düşer
function hold(room, q, from, data) {
  if (Array.isArray(data?.h)) { const h = Number(data.h[0]); if (h > 0) { q.left = (q.left ?? (Number(q.data?.hp) || 100)) - h; q.lastBy = from; q.lastW = data.h[2]; if (q.left <= 0) return leaveRoom(room, q); } if (q.queue.length < 40) q.queue.push({ type: 'from', peer: from, data }); }
}

wss.on('connection', ws => {
  let p = null, room = null, n = 0, t0 = Date.now();
  ws.live = true; ws.on('pong', () => { ws.live = true; }); ws.on('error', () => { });

  ws.bek = null; // hesap denetimi sürerken gelen iletiler sırasıyla bekler
  ws.on('message', buf => {
    ws.live = true; const now = Date.now(); if (now - t0 > 1000) { t0 = now; n = 0; } if (++n > 150) return;
    let m; try { m = JSON.parse(buf.toString()); } catch { return; } if (!m || typeof m !== 'object') return;

    if (m.type === 'join' && typeof m.hes === 'string' && hesap.acik && !m.__h) { ws.bek = []; hesap.kim(m.hes).catch(() => null).then(u => { const l = ws.bek; ws.bek = null; isle({ ...m, __h: u || {} }); for (const x of l) isle(x); }); return; }
    if (ws.bek) { if (ws.bek.length < 50) ws.bek.push(m); return; } isle(m.type === 'join' ? { ...m, __h: undefined } : m);
  });
  function isle(m) { if (ws.readyState !== WebSocket.OPEN) return;
    if (ws.mn) { if (m.type === 'nab') return send(ws, { type: 'nab' }); menuIsle(ws.mn, m).catch(e => console.error('grup', e?.message || e)); return; }
    if (m.type === 'grup') { if (p) return; ws.bek = []; hesap.kim(m.hes).catch(() => null).then(u => { const l = ws.bek; ws.bek = null; if (ws.readyState !== WebSocket.OPEN) return; if (!u) { send(ws, { type: 'error', code: 'oturum', message: 'Oturum kapalı.' }); return ws.close(); } menuGir(ws, u); for (const x of l) isle(x); }); return; }
    if (m.type === 'join') {
      if (p) return; const no = (message, code) => { room = null; send(ws, { type: 'error', message, code }); ws.close(); };
      let key = String(m.room || ''), yeni = m.yeni && typeof m.yeni === 'object' ? m.yeni : null;
      if (m.hizli) { const hg = m.hrt === 'konya', q = quickRoom(!!m.bot, hg); if (q) { key = q.key; yeni = null; } else { key = 'sonkayit-' + newCode(hg); yeni = { bot: !!m.bot, quick: true }; } }
      if (!key || key.length > 80) return no('Oda adı geçersiz.', 'ad');
      const pvp = /^sonkayit-\d{5}$/.test(key), pass = typeof m.sifre === 'string' ? m.sifre.trim().slice(0, 20) : '';
      // savaşın ortasında kopan oyuncu aynı yerden sürdürür
      if (pvp && typeof m.tok === 'string' && m.tok) { const r = rooms.get(key), q = r && [...r.players.values()].find(x => x.tok === m.tok); if (q) {
        const old = q.ws; clearTimeout(q.timer); room = r; p = q; q.ws = ws; q.gone = 0; q.left = undefined; q.sent.clear(); if (old !== ws) try { old.terminate(); } catch { }
        send(ws, { type: 'welcome', v: VERSION, code: r.code, id: q.id, tok: q.tok, don: 1, peers: [...r.players.values()].filter(x => x !== q).map(x => ({ id: x.id, data: x.data || {} })), kv: [...r.kv.values()], lobby: lobby(r) });
        for (const d of q.queue.splice(0)) send(ws, d); return;
      } }
      if (/^sonkayit-[79]9\d{3}$/.test(key) && !(m.cv >= 6)) return no('Oyunun eski sürümü açık. Sayfayı yenile.', 'eski');
      if (pvp && !rooms.has(key) && !yeni) return no('Bu kodla açık bir oda yok.', 'yok');
      if (pvp && rooms.has(key) && yeni) return no('Bu kod kullanılıyor.', 'var');
      if (rooms.has(key) && rooms.get(key).pass && rooms.get(key).pass !== pass) return no(pass ? 'Şifre yanlış.' : 'Bu oda şifreli.', 'sifre');
      if (!rooms.has(key)) { const r = makeRoom(key); if (pvp) { r.pass = yeni.quick ? '' : pass; r.bot = r.big && !!yeni.bot; r.quick = !!yeni.quick && !!m.hizli; } rooms.set(key, r); }
      room = rooms.get(key);
      if (room.players.size >= room.max) { send(ws, { type: 'error', message: 'Oda dolu.', code: 'dolu' }); room = null; return ws.close(); }
      room.no = (room.no || 0) + 1;
      p = { id: randomUUID().slice(0, 8), ws, data: null, ver: 0, sent: new Map(), no: room.no, name: clean(m.__h?.ad || m.name) || 'Oyuncu', hk: m.__h?.k || null, yz: [], team: 0, in: false, alive: false, dw: null, kills: 0, deaths: 0, tok: randomUUID(), don: !!m.don, gone: 0, timer: null, queue: [] };
      if (room.pvp) { const a = friendTeam(room, m.__h, m.yan); p.sec = !!a; p.team = a || freeTeam(room); } room.owner ??= p.id; setTimeout(grupDurum, 0, p.hk);
      const peers = [...room.players.values()].map(q => ({ id: q.id, data: q.data || {} })); room.players.set(p.id, p);
      if (room.pvp) clock(room);
      send(ws, { type: 'welcome', v: VERSION, code: room.code, id: p.id, tok: p.tok, peers, kv: [...room.kv.values()], lobby: room.pvp ? lobby(room) : null });
      all(room, { type: 'joined', peer: p.id, data: {} }, p); return tell(room);
    }
    if (m.type === 'nab') return send(ws, { type: 'nab' });
    if (!p || !room || p.ws !== ws) return;
    if (m.type === 'bye') { p.bye = true; return; }

    if (m.type === 'presence') {
      p.data = m.data && typeof m.data === 'object' ? m.data : {}; p.ver++;
      if (!room.pvp) all(room, { type: 'state', peer: p.id, data: p.data }, p); return;
    }
    // olay: herkese hemen gider. k varsa saklanır, sonradan gelen de öğrenir (açılan dolap, alınan eşya)
    if (m.type === 'ev') {
      if (JSON.stringify(m.data ?? null).length > 1500) return;
      if (room.pvp && room.big && !room.huge && m.data?.t === 'tk') { const i = m.data.i; if (!int(i, 0, 1e6)) return; room.tkM ??= new Map(); const n = (room.tkM.get(i) || 0) + 1; if (n > TANK_MERMI) return; room.tkM.set(i, n); } // 1 Oca: tank mermisi sunucuda sayılır
      if (typeof m.k === 'string' && m.k.length < 24 && (room.kv.has(m.k) || room.kv.size < (room.huge ? 8000 : 1500))) room.kv.set(m.k, m.data);
      return all(room, { type: 'ev', peer: p.id, data: m.data }, p);
    }
    // yalnız bir kişiye: isabet bildirimi ve sesli konuşma bağlantısı
    if (m.type === 'to') { const q = room.players.get(m.to); if (q && m.data?.v && !duyar(room, p, q)) return; if (q?.gone) hold(room, q, p.id, m.data); else if (q) send(q.ws, { type: 'from', peer: p.id, data: m.data }); return; }

    if (!room.pvp) return;
    // yazışma: yalnız hesabı olan yazar, yalnız duyması uygun olan alır
    if (m.type === 'yaz') {
      const t = metin(m.t); if (!t) return; if (!p.hk) return send(ws, { type: 'msg', text: 'Yazmak için hesabınla girmelisin.' });
      const n = Date.now(); p.yz = p.yz.filter(x => n - x < 10e3); if (p.yz.length >= 5) return send(ws, { type: 'msg', text: 'Biraz yavaş yaz.' }); p.yz.push(n);
      const d = JSON.stringify({ type: 'yazi', peer: p.id, ad: p.name, ekip: p.team, t }); for (const q of room.players.values()) if (q === p || duyar(room, p, q)) raw(q.ws, d); return;
    }
    if (m.type === 'team') {
      if (room.st === 'oyun' && p.in) return; const last = room.big ? room.teams : 2;
      const t = m.team === 0 && room.big ? emptyTeam(room) : m.team;
      if (!int(t, 1, last) || t === p.team || members(room, t).length >= TEAM_MAX) return; p.team = t; p.sec = true; return tell(room);
    }
    if (m.type === 'start') return startMatch(room, p);
    // botları yöneten oyuncu kaç bot kaldığını bildirir; sayı yalnız azalabilir
    if (m.type === 'bots') { if (room.st === 'oyun' && room.bot && p.in && int(m.n, 0, room.max) && m.n < room.bots) { room.bots = m.n; tell(room); check(room, p.team); } return; }
    if (m.type === 'enter') { // küçük haritada süren maça katılınabilir, sıradaki raundda sahaya iner
      if (room.st !== 'oyun' || room.big || p.in) return; p.in = true; p.alive = false; p.dw = null; p.kills = p.deaths = 0; return tell(room);
    }
    if (m.type === 'exit') { if (!p.in) return; died(room, p, null, ''); p.in = p.alive = false; tell(room); return check(room, p.team); }
    if (m.type === 'down') return downed(room, p, String(m.by || ''), m.w);
    if (m.type === 'up') { if (p.dw && p.alive) { p.dw = null; tell(room); } return; }
    if (m.type === 'dead') return died(room, p, String(m.by || ''), m.w);
    if (m.type === 'lz') {
      if (room.st !== 'oyun' || !room.big || !p.in || !int(m.i, 0, room.lands - 1)) return;
      if (members(room, p.team, true)[0] !== p) return; // yeri ekibin ilk üyesi seçer
      if (giveLanding(room, p.team, m.i)) tell(room); else send(ws, { type: 'msg', text: 'O yere başka ekip iniyor, başka yer seç.' });
    }
  }

  ws.on('close', () => {
    if (ws.mn) return menuCik(ws.mn);
    if (!p || !room || p.ws !== ws) return;
    if (p.don && !p.bye && room.pvp && room.st === 'oyun' && p.in && p.alive) { p.gone = Date.now(); p.timer = setTimeout(() => { if (p.gone) leaveRoom(room, p); }, RETURN_WAIT); return; }
    leaveRoom(room, p);
  });
});

// tek bir bozuk ileti sunucuyu durdurmasın
process.on('uncaughtException', e => console.error('hata', e?.message || e));
http.listen(PORT, '0.0.0.0', () => console.log(`Son Kayit server v${VERSION} listening on ${PORT}`));
