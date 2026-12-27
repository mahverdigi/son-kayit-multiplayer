// Son Kayıt oda sunucusu, sürüm 4
// 4 rakamlı oda: birlikte oynanan görevler (en çok 8 kişi). 5 rakamlı oda: karşılıklı savaş.
// Karşılıklı savaşta kod 7, 8, 9 ya da 0 ile başlıyorsa Deşdiğin'dir (20 kişi, 4'er kişilik ekipler), değilse 4'e 4.
// 4'e 4: üç raund oynanır, raund içinde yeniden doğulmaz; bir ekibin tamamı düşünce raundu öteki alır. 20 kişilikte vurulan önce bayılır, ekip arkadaşı kaldırabilir.
// Açık odalar /odalar adresinde listelenir. Oda şifreli, botlu ya da botsuz kurulabilir; "rastgele başlat" başlamaya en yakın şifresiz odaya sokar.
import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';

const VERSION = 4;
const PORT = process.env.PORT || 3000;
const COOP_MAX = 8, SMALL_MAX = 8, BIG_MAX = 20, TEAM_MAX = 4, BIG_TEAMS = 20, LANDINGS = 20;
const ROUNDS = 3, ROUND_TIME = 180e3, ROUND_BREAK = 6e3, LANDING_WAIT = 32e3, TICK = 100;
const QUICK_WAIT = 40e3, OPEN_WAIT = 180e3, FULL_WAIT = 6e3; // kendiliğinden başlama: rastgele oda, elle kurulan şifresiz oda, dolu oda
const RETURN_WAIT = 20e3; // savaş sürerken bağlantısı kopan oyuncunun geri dönme süresi
const rooms = new Map();

const http = createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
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
  const c = /^sonkayit-(\d{5})$/.exec(key), big = !!c && /^[7890]/.test(c[1]);
  return { key, players: new Map(), kv: new Map(), pvp: !!c, big, max: !c ? COOP_MAX : big ? BIG_MAX : SMALL_MAX, owner: null, st: 'bekleme', seed: 0, t0: 0, sc: [0, 0], rs: [0, 0], rd: 0, rt: 0, ara: 0, lz: {}, n: 0, code: c ? c[1] : '', pass: '', bot: false, bots: 0, quick: false, at: 0 };
}
// şifre listede ve bekleme alanında hiç gösterilmez, yalnız var olduğu bilinir
const listRooms = () => [...rooms.values()].filter(r => r.pvp && r.players.size).map(r => ({ c: r.code, ad: r.players.get(r.owner)?.name || 'Oyuncu', n: r.players.size, max: r.max, st: r.st, big: r.big ? 1 : 0, bot: r.bot ? 1 : 0, sif: r.pass ? 1 : 0, sn: r.at ? Math.max(0, Math.ceil((r.at - Date.now()) / 1000)) : null }))
  .sort((a, b) => (a.st === 'oyun') - (b.st === 'oyun') || a.sif - b.sif || b.n - a.n).slice(0, 60);
const teamCount = room => new Set([...room.players.values()].map(p => p.team)).size;
const ready = room => room.players.size > 0 && (room.bot || teamCount(room) >= 2);
// şifresiz odada geri sayım: başlayabilecek duruma gelince işler, biri çıkıp yetersiz kalınca durur
function clock(room) {
  if (!room.pvp) return; if (room.st !== 'bekleme' || room.pass || !ready(room)) { room.at = 0; return; }
  const now = Date.now(); if (!room.at) room.at = now + (room.quick ? QUICK_WAIT : OPEN_WAIT);
  if (room.players.size >= room.max) room.at = Math.min(room.at, now + FULL_WAIT);
}
// başlamaya en yakın şifresiz oda; geri sayımı olmayanlarda en kalabalık olan
function quickRoom(bot) {
  let b = null; for (const r of rooms.values()) {
    if (!r.big || r.pass || r.st !== 'bekleme' || r.bot !== bot || r.players.size >= r.max || !r.players.size) continue;
    if (!b || (r.at || Infinity) < (b.at || Infinity) || (r.at === b.at && r.players.size > b.players.size)) b = r;
  } return b;
}
function newCode() { let c; do c = '7889'[Math.floor(Math.random() * 4)] + String(Math.floor(Math.random() * 1e4)).padStart(4, '0'); while (rooms.has('sonkayit-' + c)); return c; }

// ---- bekleme alanı ve ekipler
const members = (room, t, inGame = false) => [...room.players.values()].filter(p => p.team === t && (!inGame || p.in));
function freeTeam(room) {
  if (!room.big) return members(room, 1).length <= members(room, 2).length ? 1 : 2;
  for (let t = 1; t <= BIG_TEAMS; t++) if (!members(room, t).length) return t;
  for (let t = 1; t <= BIG_TEAMS; t++) if (members(room, t).length < TEAM_MAX) return t;
  return 1;
}
const lobby = room => ({
  type: 'lobby', st: room.st, owner: room.owner, big: room.big, max: room.max, seed: room.seed, el: room.st === 'oyun' ? Date.now() - (room.big ? room.t0 : room.rt) : 0,
  sc: room.sc, rs: room.rs, rd: room.rd, son: ROUNDS, ara: room.ara ? Math.max(0, room.ara - Date.now()) : 0, sure: ROUND_TIME, lz: room.lz, bot: room.bot ? 1 : 0, bots: room.bots, sif: room.pass ? 1 : 0, quick: room.quick ? 1 : 0, sn: room.at ? Math.max(0, room.at - Date.now()) : null,
  pl: [...room.players.values()].map(p => [p.id, p.name, p.team, p.in ? 1 : 0, p.alive ? 1 : 0, p.kills, p.deaths, p.dw ? 1 : 0])
});
const tell = room => { if (room.pvp) { clock(room); all(room, lobby(room)); } };

// p yoksa geri sayım bitmiştir
function startMatch(room, p) {
  if ((p && p.id !== room.owner) || room.st !== 'bekleme') return;
  const teams = new Set([...room.players.values()].map(q => q.team));
  if (!ready(room)) { if (p) send(p.ws, { type: 'msg', text: 'Başlamak için en az iki ekip gerekli.' }); return; }
  room.at = 0; room.bots = room.bot ? Math.max(0, room.max - room.players.size) : 0; // eksik oyuncu sayısını botlar tamamlar
  room.st = 'oyun'; room.seed = 1 + Math.floor(Math.random() * 2e9); room.t0 = Date.now(); room.sc = [0, 0]; room.lz = {}; room.kv.clear(); room.n = teams.size;
  room.rd = room.big ? 0 : 1; room.rs = [0, 0]; room.rt = room.t0; room.ara = 0;
  for (const q of room.players.values()) { q.in = q.alive = true; q.dw = null; q.kills = q.deaths = 0; q.data = null; }
  tell(room);
}
function endMatch(room, win) {
  if (room.st !== 'oyun') return;
  const l = lobby(room); room.st = 'bekleme'; room.ara = 0; all(room, { type: 'end', win, sc: l.sc, rs: l.rs, pl: l.pl, n: room.n, bots: room.bots });
  for (const q of room.players.values()) { q.in = q.alive = false; q.dw = null; }
  tell(room);
}
// ---- raundlar (4'e 4)
function endRound(room, win) {
  if (room.st !== 'oyun' || room.big || room.ara) return;
  if (win) room.rs[win - 1]++; all(room, { type: 'raund', st: 'bitti', no: room.rd, win, rs: room.rs });
  if (room.rd >= ROUNDS) return endMatch(room, room.rs[0] === room.rs[1] ? 0 : room.rs[0] > room.rs[1] ? 1 : 2);
  room.ara = Date.now() + ROUND_BREAK; tell(room);
}
function nextRound(room) {
  room.ara = 0; room.rd++; room.rt = Date.now(); for (const q of room.players.values()) if (q.in) { q.alive = true; q.dw = null; }
  tell(room); all(room, { type: 'raund', st: 'basla', no: room.rd, rs: room.rs });
}
const standing = (room, t) => members(room, t, true).filter(p => p.alive).length;
function check(room, last) {
  if (room.st !== 'oyun') return;
  if (room.big) {
    const t = new Set([...room.players.values()].filter(p => p.in && p.alive).map(p => p.team));
    if (!t.size || (t.size === 1 && room.bots <= 0)) endMatch(room, t.size ? [...t][0] : room.bots > 0 ? 0 : last || 0);
    return;
  }
  const a = members(room, 1, true).length, b = members(room, 2, true).length;
  if (!a || !b) return endMatch(room, a ? 1 : b ? 2 : 0);
  if (room.ara) return; const x = standing(room, 1), y = standing(room, 2); if (!x || !y) endRound(room, x ? 1 : y ? 2 : 0);
}
function died(room, p, by, w) {
  if (room.st !== 'oyun' || !p.in || !p.alive || room.ara) return;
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
  if (room.st !== 'oyun' || !room.big || !p.in || !p.alive || p.dw) return;
  const k = room.players.get(by), ok = k && k !== p && k.in && k.team !== p.team; p.dw = { by: ok ? k.id : '', w: clean(w) };
  all(room, { type: 'bay', peer: p.id, by: ok ? k.id : null, w: p.dw.w }); tell(room); wipe(room, p.team);
}
function giveLanding(room, team, i) {
  const used = new Set(Object.values(room.lz)); if (room.lz[team] !== undefined || used.has(i)) return false;
  room.lz[team] = i; return true;
}

// ---- gönderme sıklığı: yakındaki oyuncu saniyede 10, uzaktaki 5 ya da 2 kez
function flush(room) {
  room.tick = (room.tick || 0) + 1;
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
    if (room.st !== 'oyun') continue; const el = Date.now() - room.t0;
    if (!room.big) { // süre dolarsa ayakta daha çok kişisi olan ekip raundu alır
      if (room.ara) { if (Date.now() >= room.ara) nextRound(room); } else if (Date.now() - room.rt >= ROUND_TIME) { const a = standing(room, 1), b = standing(room, 2); endRound(room, a === b ? 0 : a > b ? 1 : 2); }
    }
    else if (room.big && el > LANDING_WAIT) { // yer seçmeyen ekip boş bir yere iner
      let ch = false; for (const t of new Set([...room.players.values()].filter(p => p.in).map(p => p.team))) while (room.lz[t] === undefined) ch = giveLanding(room, t, Math.floor(Math.random() * LANDINGS)) || ch;
      if (ch) tell(room);
    }
  }
}, 1000);
// kopan bağlantılar odada asılı kalmasın
setInterval(() => { for (const ws of wss.clients) { if (ws.live === false) { ws.terminate(); continue; } ws.live = false; ws.ping(); } }, 25e3);

// oyuncu odadan gerçekten çıkar
function leaveRoom(room, p) {
  if (room.players.get(p.id) !== p) return; clearTimeout(p.timer); if (p.in && p.alive) died(room, p, p.gone ? p.lastBy : null, p.gone ? p.lastW : '');
  room.players.delete(p.id); for (const q of room.players.values()) q.sent.delete(p.id);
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

  ws.on('message', buf => {
    ws.live = true; const now = Date.now(); if (now - t0 > 1000) { t0 = now; n = 0; } if (++n > 150) return;
    let m; try { m = JSON.parse(buf.toString()); } catch { return; } if (!m || typeof m !== 'object') return;

    if (m.type === 'join') {
      if (p) return; const no = (message, code) => { room = null; send(ws, { type: 'error', message, code }); ws.close(); };
      let key = String(m.room || ''), yeni = m.yeni && typeof m.yeni === 'object' ? m.yeni : null;
      if (m.hizli) { const q = quickRoom(!!m.bot); if (q) { key = q.key; yeni = null; } else { key = 'sonkayit-' + newCode(); yeni = { bot: !!m.bot, quick: true }; } }
      if (!key || key.length > 80) return no('Oda adı geçersiz.', 'ad');
      const pvp = /^sonkayit-\d{5}$/.test(key), pass = typeof m.sifre === 'string' ? m.sifre.trim().slice(0, 20) : '';
      // savaşın ortasında kopan oyuncu aynı yerden sürdürür
      if (pvp && typeof m.tok === 'string' && m.tok) { const r = rooms.get(key), q = r && [...r.players.values()].find(x => x.tok === m.tok); if (q) {
        const old = q.ws; clearTimeout(q.timer); room = r; p = q; q.ws = ws; q.gone = 0; q.left = undefined; q.sent.clear(); if (old !== ws) try { old.terminate(); } catch { }
        send(ws, { type: 'welcome', v: VERSION, code: r.code, id: q.id, tok: q.tok, don: 1, peers: [...r.players.values()].filter(x => x !== q).map(x => ({ id: x.id, data: x.data || {} })), kv: [...r.kv.values()], lobby: lobby(r) });
        for (const d of q.queue.splice(0)) send(ws, d); return;
      } }
      if (pvp && !rooms.has(key) && !yeni) return no('Bu kodla açık bir oda yok.', 'yok');
      if (pvp && rooms.has(key) && yeni) return no('Bu kod kullanılıyor.', 'var');
      if (rooms.has(key) && rooms.get(key).pass && rooms.get(key).pass !== pass) return no(pass ? 'Şifre yanlış.' : 'Bu oda şifreli.', 'sifre');
      if (!rooms.has(key)) { const r = makeRoom(key); if (pvp) { r.pass = yeni.quick ? '' : pass; r.bot = r.big && !!yeni.bot; r.quick = !!yeni.quick && !!m.hizli; } rooms.set(key, r); }
      room = rooms.get(key);
      if (room.players.size >= room.max) { send(ws, { type: 'error', message: 'Oda dolu.', code: 'dolu' }); room = null; return ws.close(); }
      room.no = (room.no || 0) + 1;
      p = { id: randomUUID().slice(0, 8), ws, data: null, ver: 0, sent: new Map(), no: room.no, name: clean(m.name) || 'Oyuncu', team: 0, in: false, alive: false, dw: null, kills: 0, deaths: 0, tok: randomUUID(), don: !!m.don, gone: 0, timer: null, queue: [] };
      if (room.pvp) p.team = freeTeam(room); room.owner ??= p.id;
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
      if (typeof m.k === 'string' && m.k.length < 24 && (room.kv.has(m.k) || room.kv.size < 1500)) room.kv.set(m.k, m.data);
      return all(room, { type: 'ev', peer: p.id, data: m.data }, p);
    }
    // yalnız bir kişiye: isabet bildirimi ve sesli konuşma bağlantısı
    if (m.type === 'to') { const q = room.players.get(m.to); if (q?.gone) hold(room, q, p.id, m.data); else if (q) send(q.ws, { type: 'from', peer: p.id, data: m.data }); return; }

    if (!room.pvp) return;
    if (m.type === 'team') {
      if (room.st === 'oyun' && p.in) return; const last = room.big ? BIG_TEAMS : 2;
      const t = m.team === 0 && room.big ? freeTeam(room) : m.team;
      if (!int(t, 1, last) || t === p.team || members(room, t).length >= TEAM_MAX) return; p.team = t; return tell(room);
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
      if (room.st !== 'oyun' || !room.big || !p.in || !int(m.i, 0, LANDINGS - 1)) return;
      if (members(room, p.team, true)[0] !== p) return; // yeri ekibin ilk üyesi seçer
      if (giveLanding(room, p.team, m.i)) tell(room); else send(ws, { type: 'msg', text: 'O yere başka ekip iniyor, başka yer seç.' });
    }
  });

  ws.on('close', () => {
    if (!p || !room || p.ws !== ws) return;
    if (p.don && !p.bye && room.pvp && room.st === 'oyun' && p.in && p.alive) { p.gone = Date.now(); p.timer = setTimeout(() => { if (p.gone) leaveRoom(room, p); }, RETURN_WAIT); return; }
    leaveRoom(room, p);
  });
});

// tek bir bozuk ileti sunucuyu durdurmasın
process.on('uncaughtException', e => console.error('hata', e?.message || e));
http.listen(PORT, '0.0.0.0', () => console.log(`Son Kayit server v${VERSION} listening on ${PORT}`));
