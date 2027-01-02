// Arkadaşlarla: aynı odadaki oyuncuların yerini gönderir, gelenleri haritada canlandırır.
// Gelen her şey başka birinin sayfasından gelir: yalnız sayı ve kısa ad olarak okunur, ekrana düz yazı olarak konur.
import * as T from 'three';
import { Enemy } from './enemy.js';
import { makeGun, setupHold, poseSave, poseRestore, rotW, ekipLook, maskeTak } from './people.js';
import { tasi, tasiGizle } from './canta.js';
import * as Snd from './sound.js';
import { EKIP } from './ekip.js'; import { BOT_ADLARI } from './bot-adlari.js'; import * as Dur from './durbun.js'; import { ag as durusAg, yaraPoz, yaraIz } from './durus.js'; import { son, seyrek } from './hareket.js';
const V3 = T.Vector3, KIND = ['smg', 'shotgun', 'pistol', 'sniper', 'keles', 'piyade'], RPM = { smg: .078, shotgun: .8, pistol: .13, sniper: 1.3, keles: .1, piyade: .17, knife: .5 }, SND = { smg: 'smg', shotgun: 'shotgun', pistol: 'pistol', sniper: 'sniper', keles: 'keles', piyade: 'piyade', knife: 'pistol' }, MAX = 119, CIZ = matchMedia('(pointer:coarse)').matches ? 14 : 24; // odada en çok kişi; aynı anda en çok kaç kişi çizilir
const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), angd = a => Math.atan2(Math.sin(a), Math.cos(a)), num = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d;
const v1 = new V3();
export const N = { room: null, code: '', map: 'fab', night: false, name: '', me: '', ok: false, peers: new Map(), sent: 0, got: 0, t0: 0, cl: null, pay: null, foe: null, pvp: false, ver: 1, lobi: null, lobiT: 0, tm: new Map(), takim: 0, tur: 0, kv: new Map(), sp: 0 };
// karşılıklı savaşta aynı ekipten mi; birlikte oynanan odada herkes aynı ekip
N.dost = p => !N.pvp || (N.tm.get(typeof p === 'string' ? p : p?.id) || -1) === N.takim;
// kim kimi duyar (sunucudaki kuralın aynısı): ekibi yaşayan ölü yalnız kendi ekibiyle, ekibi tamamen düşenler yalnız birbirleriyle konuşur
const elen = (l, p) => !p[3] || !l.some(q => q[3] && q[4] && q[2] === p[2]);
N.elendim = () => { const l = N.pvp && N.lobi?.st === 'oyun' && N.lobi.pl, a = l && l.find(p => p[0] === N.me); return !!a && elen(l, a); };
N.duyar = id => { if (!N.pvp || N.lobi?.st !== 'oyun') return true; const l = N.lobi.pl || [], a = l.find(p => p[0] === N.me), b = l.find(p => p[0] === id); if (!a || !b) return false; if (a[3] && b[3] && a[2] === b[2]) return true; const x = elen(l, a), y = elen(l, b); return x || y ? x && y : !!(a[4] && b[4]); };
// yerdeki eşyalar herkeste aynı yerde çıksın diye ortak tohum: savaşta sunucudan, görevde oda kodundan
N.tohum = () => { if (N.pvp) return N.lobi?.seed || 1; let h = 2166136261; for (const c of 'sk' + N.code + '|' + N.tur) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// herkese giden olay; k verilirse sunucu saklar, sonradan gelen de öğrenir
N.olay = (d, k) => { if (N.tur) d.r = N.tur; if (k) { d.kk = k; N.kv.set(k, d); } if (N.ver >= 3) N.room?.yolla(k ? { type: 'ev', data: d, k } : { type: 'ev', data: d }); };
N.kisiye = (id, d) => { if (N.ver >= 3) N.room?.yolla({ type: 'to', to: id, data: d }); };
N.sunucu = d => N.room?.yolla(d);
// ekip yenilip baştan başlayınca eşyalar da yenilenir
N.yeniTur = () => { const r = N.tur + 1; N.tur = r; N.kv.clear(); N.room?.yolla({ type: 'ev', data: { t: 'yeni', r, kk: 'yeni' }, k: 'yeni' }); };
const olayGel = (id, d, eski) => { if (!d || typeof d !== 'object') return; const r = num(d.r, 0, 1e6) | 0; if (d.t === 'yeni') { if (r > N.tur) { N.tur = r; N.kv.clear(); } return; } if (r !== N.tur) return; if (typeof d.kk === 'string') { if (N.kv.size < 8000) N.kv.set(d.kk, d); } if (!eski) N.onEv?.(id, d); };
function lobiGel(m) { if (m.dp) { /* kalabalık odada yalnız değişen satırlar gelir */ const q = new Map((N.lobi?.pl || []).map(p => [p[0], p])); for (const id of m.dc || []) q.delete(id); for (const p of m.dp) q.set(p[0], p); m.pl = [...q.values()]; } botListe(m); const yeni = N.lobi && N.lobi.seed !== m.seed; N.lobi = m; N.lobiT = performance.now(); N.tm = new Map((m.pl || []).map(p => [p[0], p[2]])); N.takim = N.tm.get(N.me) || 0; if (yeni) { N.kv.clear(); for (const p of N.peers.values()) { p.fr?.dispose(); if (p.fr) p.fr.G.M = p.fr.G.M.filter(x => x !== p.fr); p.fr = null; p.buf = []; p.raw = null; p.down = false; p.shots = null; p.sV = null; p.cn = undefined; } } N.onLobi?.(m); }
// pay: düşman bilgisi (foes.js doldurur), cl: son atılan sis bombası, foe: odanın düşman ayarı (odayı kuran seçer, katılan ondan öğrenir)
// kodun ilk rakamı yeri ve zamanı da taşır; katılan ayrıca seçim yapmaz
// 7 ve 9 büyük haritada görevler, 8 ve 0 hayatta kalma
// Konya: 7 ve 9'un içinde ayrılmış bölüm. Görevde ikinci rakam 5-9, savaşta 9; sunucu için ikisi de bilinen oda türü
const rk = n => String(Math.random() * 10 ** n | 0).padStart(n, '0');
export const makeCode = (map, night, alt, pvp) => map === 'konya' ? (night ? '9' : '7') + (pvp ? '9' : 5 + (Math.random() * 5 | 0)) + rk(pvp ? 3 : 2) : map === 'tasova' && alt !== 'hayatta' ? (night ? '9' : '7') + (Math.random() * 5 | 0) + rk(pvp ? 3 : 2) : String(map === 'tasova' ? (alt === 'hayatta' ? (night ? 0 : 8) : night ? 9 : 7) : map === 'gecit' ? (night ? 6 : 5) : 1 + (map === 'liman' ? 1 : 0) + (night ? 2 : 0)) + (pvp && map !== 'tasova' ? (alt === 'raund' ? '0' : String(1 + (Math.random() * 9 | 0))) + rk(3) : String(Math.random() * (pvp ? 1e4 : 1e3) | 0).padStart(pvp ? 4 : 3, '0')); // küçük harita, savaş: ikinci rakam 0 ise üç raund, değilse on dakikalık maç
// dört rakam: birlikte görev; beş rakam: karşılıklı savaş
export const readCode = c => { c = String(c).replace(/\D/g, ''); if (!/^\d{4,5}$/.test(c)) return null; const pvp = c.length === 5; if (/^[79]/.test(c) && (pvp ? c[1] === '9' : +c[1] > 4)) return { code: c, pvp, map: 'konya', night: c[0] === '9', alt: pvp ? 'hayatta' : 'dunya' }; if (/^[7890]/.test(c)) return { code: c, pvp, map: 'tasova', night: /^[90]/.test(c), alt: pvp || /^[80]/.test(c) ? 'hayatta' : 'dunya' }; const k = +c[0] - 1, alt = pvp ? (c[1] === '0' ? 'raund' : 'mac') : undefined; if (k > 3) return { code: c, pvp, map: 'gecit', night: k === 5, alt }; return { code: c, pvp, map: k & 1 ? 'liman' : 'fab', night: k > 1, alt }; };
export const cleanName = s => typeof s === 'string' ? s.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 12) : '';
let ns = null, seq = 0;
// bot takımları, savaş başlarken boş kalan ekip numaralarını sırayla alır: herkes aynı listeden hesaplar, biri çıkınca değişmez
let bS = -1, bL = []; const botListe = L => { if (!L || L.seed === bS || L.st !== 'oyun') return; bS = L.seed; N.kisi0 = [(L.pl || []).filter(p => p[3]).length, L.bots | 0]; const u = new Set((L.pl || []).filter(p => p[3]).map(p => p[2])); bL = []; for (let i = 1; i <= EKIP.length; i++) if (!u.has(i)) bL.push(i); };
// 1 Oca: bekleme alanında odaya giren botlar (L.bg): gerçek oyuncuların kullanmadığı ekiplere dörder dörder dizilir, adları oda koduna göre herkeste aynıdır
const botAdListe = R => { const l = BOT_ADLARI.filter(a => !/^(bükrek|bukrek|sero)$/i.test(a)); for (let i = l.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
let lbK = '', lbA = []; export const lobiBotlar = L => { const n = L?.bg | 0; if (!n) return []; const k = String(N.code || ''); if (lbK !== k) { lbK = k; let sd = 7; for (const c of k) sd = (sd * 31 + c.charCodeAt(0)) % 2147483647; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; lbA = botAdListe(R); } const u = new Set((L.pl || []).map(p => p[2])), al = new Set((L.pl || []).map(p => String(p[1]).toLocaleLowerCase('tr'))), tk = [], r = []; for (let i = 1; i <= Math.min(EKIP.length, L.tk || EKIP.length) && tk.length * 4 < n; i++) if (!u.has(i)) tk.push(i); const ad = lbA.filter(a => !al.has(a.toLocaleLowerCase('tr'))); for (let i = 0; i < n && tk.length; i++) r.push([ad[i % ad.length] + (i >= ad.length ? String(i / ad.length | 0) : ''), tk[Math.min(tk.length - 1, i / 4 | 0)]]); return r; };
export const botEkip = g => { botListe(N.lobi); return bL[g % Math.max(1, bL.length)] || g + 1; };

// Bağımsız WebSocket odası: Claude/host hesabına bağlı değildir.
// Sunucu adresini js/net-config.js içindeki SONKAYIT_SERVER değişkeninden alır.
class SocketRoom {
  constructor(ws, welcome) { this.ws = ws; this.wel = welcome; this.ek = []; this.peer = null; this.handlers = []; this.conn = []; this.peers = new Map(); this.closed = false; this.ready = new Promise((resolve,reject)=>{this._ready=resolve;this._rejectReady=reject;});
    // telefon ağ değiştirince soket kapanmadan ölür: ses gelmeyince yoklanır, yine gelmezse kopmuş sayılır
    this.son = performance.now(); this.bk = 0; let ot = this.son; if ((welcome?.v || 1) >= 3 && welcome.tok) { const iv = setInterval(() => { const n = performance.now(); if (this.closed) return clearInterval(iv); if (n - ot > 6000) this.bk = 0; ot = n; if (this.bk && n - this.bk > 6000) { clearInterval(iv); this.closed = true; try { ws.close(); } catch { } return this.fail(Object.assign(new Error('Sunucu bağlantısı kesildi'), { code: 'closed' })); } if (n - this.son > 3500) { this.bk ||= n; this.yolla({ type: 'nab' }); } }, 1500); }
    ws.addEventListener('message', e => { this.son = performance.now(); this.bk = 0; let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === 'welcome') { this.peer = m.id; for(const p of (m.peers||[])) this.peers.set(p.id,p.data); this.emitPeers([...this.peers].map(([peer,presence])=>({peer,presence,kind:'player'})), [], []); this._ready(); }
      if (m.type === 'joined') { this.peers.set(m.peer, m.data); this.emitPeers([], [{peer:m.peer,presence:m.data,kind:'player'}], []); }
      if (m.type === 'state') { this.peers.set(m.peer,m.data); this.emitPeers([], [{peer:m.peer,presence:m.data,kind:'player'}], []); }
      if (m.type === 'states') { const l = []; for (const q of (m.l || [])) { this.peers.set(q[0], q[1]); l.push({ peer: q[0], presence: q[1], kind: 'player' }); } this.emitPeers([], l, []); }
      if (/^(ev|from|lobby|kill|bay|raund|zafer|yazi|end|msg)$/.test(m.type)) { if (this.diger) this.diger(m); else this.ek.push(m); }
      if (m.type === 'left') { this.peers.delete(m.peer); this.emitPeers([],[],[{peer:m.peer}]); }
      if (m.type === 'error') { const e=Object.assign(new Error(m.message||'Sunucu hatası'),{code:m.code||'server'}); this._rejectReady(e); this.fail(e); }
    });
    // 'welcome' bu nesne kurulmadan once geldi: kimligimizi ve odadakileri buradan al
    if (welcome) { this.peer = welcome.id; for (const p of (welcome.peers||[])) this.peers.set(p.id,p.data); this._ready(); }
    ws.addEventListener('open',()=>this.conn.forEach(f=>f(true)));
    ws.addEventListener('close',()=>{this.closed=true;this.conn.forEach(f=>f(false));this.fail(Object.assign(new Error('Sunucu bağlantısı kesildi'),{code:'closed'}));});
    ws.addEventListener('error',()=>this.conn.forEach(f=>f(false)));
  }
  emitPeers(joined,updated,left){ for(const f of this.handlers) f({joined,updated,left,peers:[...this.peers.keys()].map(peer=>({peer,sameTab:peer===this.peer,kind:'player'}))}); }
  fail(e){ if(this._lost) this._lost(e); }
  onPeers(f,lost){this.handlers.push(f);this._lost=lost; if(this.peer) f({joined:[...this.peers].map(([peer,presence])=>({peer,presence,kind:'player'})),updated:[],left:[],peers:[...this.peers.keys()].map(peer=>({peer,sameTab:peer===this.peer,kind:'player'}))});}
  onConnection(f){this.conn.push(f); if(this.ws.readyState===1)f(true);}
  yolla(d){if(this.ws.readyState===1)this.ws.send(JSON.stringify(d));}
  presence(data){this.yolla({type:'presence',data});}
  leave(){this._lost=null;if(!this.closed){this.yolla({type:'bye'});this.ws.close();}return Promise.resolve();}
}
export async function open() {
  if (ns) return ns;
  const url = window.SONKAYIT_SERVER || window.SONKAYIT_CONFIG?.server;
  if (!url || /YOUR_SERVER_URL/.test(url)) throw Object.assign(new Error('Çok oyunculu sunucu adresi ayarlanmamış'),{code:'config'});
  const wsUrl = url.replace(/^http/,'ws').replace(/\/$/,'') + '/room';
  ns = { async join(roomName, name, opt) {
    const ws = new WebSocket(wsUrl);
    await Promise.race([new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',()=>reject(new Error('Sunucuya bağlanılamadı')),{once:true});}),wait(12000).then(()=>{throw new Error('Sunucu bağlantısı zaman aşımına uğradı');})]);
    ws.send(JSON.stringify({type:'join',room:roomName,name,don:1,cv:6,...(opt||{}),kur:undefined}));
    return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Oda yanıt vermedi')),10000); const ready=e=>{let m;try{m=JSON.parse(e.data)}catch{return} if(m.type==='welcome'){clearTimeout(timer);ws.removeEventListener('message',ready);resolve(new SocketRoom(ws, m));} else if(m.type==='error'){clearTimeout(timer);reject(Object.assign(new Error(m.message||'Odaya katılınamadı'),{code:m.code||'oda'}));}};ws.addEventListener('message',ready);});
  }};
  return ns;
}
export async function join(c, name, foe = null, opt = null) {
  leave(); const my = ++seq, r = await open(); if (!r) throw Object.assign(new Error('bağlantı yok'), { code: 'none' }); const rm = await r.join('sonkayit-' + c.code, cleanName(name) || 'Oyuncu', opt); if (my !== seq) { rm.leave(); return false; } if (opt?.hizli) c = readCode(rm.wel?.code) || c; N.opt = opt?.sifre || opt?.hes ? { sifre: opt.sifre, hes: opt.hes } : null;
  Object.assign(N, { pvp: false, ...c, name: cleanName(name) || 'Oyuncu', room: rm, ok: true, sent: 0, got: 0, t0: performance.now(), cl: null, foe: c.pvp ? 1 : foe, lobi: null, tur: 0, tm: new Map(), takim: 0 }); N.kv.clear(); wire(rm, my, 0); return true;
}
function diger(m) {
  if (m.type === 'ev') olayGel(m.peer, m.data); else if (m.type === 'from') N.onFrom?.(m.peer, m.data); else if (m.type === 'lobby') lobiGel(m); else if (m.type === 'kill') N.onKill?.(m); else if (m.type === 'bay') N.onBay?.(m); else if (m.type === 'raund') N.onRaund?.(m); else if (m.type === 'end') N.onEnd?.(m); else if (m.type === 'zafer') N.onZafer?.(m); else if (m.type === 'yazi') N.onYazi?.(m); else if (m.type === 'msg') N.onMsg?.(cleanMsg(m.text));
}
const cleanMsg = s => typeof s === 'string' ? s.slice(0, 120) : '';
function wire(rm, my, tries) {
  N.me = rm.peer || ''; // sunucu listede bizi gondermez: kimligi dogrudan baglantidan al
  const w = rm.wel || {}; N.ver = num(w.v, 1, 99, 1); for (const d of w.kv || []) if (d?.t === 'yeni') olayGel('', d, 1); for (const d of w.kv || []) olayGel('', d, 1); if (w.tok) N.opt = { ...(N.opt || {}), tok: w.tok };
  // bağlantı koparsa kendiliğinden yeniden girer
  const lost = e => { if (my !== seq || N.room !== rm) return; N.ok = false; N.room = null; for (const id of [...N.peers.keys()]) drop(id); N.onKop?.(); if (tries < 8 && /upstream|limit|closed|server/.test(e?.code || 'closed')) setTimeout(async () => { if (my !== seq) return; try { const x = await ns.join('sonkayit-' + N.code, N.name, N.opt); if (my !== seq) return x.leave(); N.room = x; N.ok = true; N.t0 = performance.now(); wire(x, my, 0); N.onGeri?.(!!x.wel?.don); } catch (x) { N.room = rm; tries++; lost(x); } }, 350 + tries * 1500); else if (N.pvp) N.onPes?.(e?.message); };
  rm.onPeers(c => { if (my !== seq) return; for (const p of c.left) drop(p.peer); for (const p of c.peers) { if (p.sameTab) N.me = p.peer; } for (const p of [...c.joined, ...c.updated]) if (!p.sameTab && p.kind !== 'agent') take(p); }, lost); rm.onConnection(v => { if (my === seq && N.room === rm) N.ok = v; });
  rm.diger = m => { if (my === seq && N.room === rm) diger(m); }; if (w.lobby) lobiGel(w.lobby); for (const m of rm.ek.splice(0)) rm.diger(m);
}
addEventListener('pagehide', () => N.room?.yolla?.({ type: 'bye' }));
export function leave() { seq++; const r = N.room; N.room = null; N.ok = false; N.code = ''; N.pvp = false; N.lobi = null; N.takim = 0; N.kv.clear(); for (const id of [...N.peers.keys()]) drop(id); try { r?.leave()?.catch?.(() => { }); } catch { } }
function drop(id) { const p = N.peers.get(id); if (!p) return; N.peers.delete(id); if (p.fr) { const G = p.fr.G; p.fr.dispose(); G.M = G.M.filter(m => m !== p.fr); } p.tag?.remove(); p.usT?.remove(); N.onLeft?.(p.name, p); }
// harita yeniden kurulunca karakterler sıfırlanır, bağlantı durur
export function clear() { N.kut = 0; for (const p of N.peers.values()) { p.fr?.dispose(); p.fr = null; } }
const SNR = { tasova: [[-112, 112], [-112, 112]], gecit: [[-46.5, 46.5], [-44, 43.5]], konya: [[-4400, 4400], [-2950, 2950]] }, yuk = (W, x, z, h) => W.katli && h > -60 ? h : W.yer(x, z, h), SN = i => (SNR[N.map] || [[-23.7, 23.7], [-17.7, 27.5]])[i];
function take(p) {
  const d = p.presence, now = performance.now(); if (!d || !Array.isArray(d.p) || typeof d.s !== 'number' || !Number.isFinite(d.s)) return; let f = N.peers.get(p.peer);
  if (!f) { if (N.peers.size >= MAX) return; f = { id: p.peer, buf: [], off: 1e18, fr: null, ping: 0, name: cleanName(d.n) || 'Oyuncu', shots: null, seen: now }; N.peers.set(p.peer, f); N.onJoin?.(f.name); }
  if (!!d.l !== !!f.raw?.l) f.buf = []; /* üs ile savaş alanı arasında geçti */ const sb = f.buf[f.buf.length - 1]; if (sb && d.s <= sb.s) return; if (sb && (Math.abs(sb.x - d.p[0]) > .02 || Math.abs(sb.z - d.p[1]) > .02)) f.gap = (f.gap || 110) + (Math.min(600, d.s - sb.s) - (f.gap || 110)) * .3; N.got++; f.seen = now; f.raw = d; f.ord = num(d.o, 0, 1e6) | 0; f.down = !!(num(d.g, 0, 2047) & 64); f.name = cleanName(d.n) || f.name; f.idle = !!d.z; const a = d.p;
  // karşı tarafın saatiyle bizimki arasındaki en kısa fark; hafifçe geri salınır ki değişen ağa uysun
  const o = now - d.s; f.off = o < f.off ? o : f.off + (o - f.off) * .01; f.jit = (f.jit || 0) + ((o - f.off) - (f.jit || 0)) * .08;
  f.buf.push({ s: d.s, x: num(a[0], ...SN(0)), z: num(a[1], ...SN(1)), y: num(a[2], -1e4, 1e4), t: num(a[3], -1.4, 1.4), l: num(a[4], -1.2, 1.2), h: a.length > 5 ? num(a[5], -50, 400) : -99 }); if (f.buf.length > 40) f.buf.shift();
  const g = num(d.g, 0, 2047) | 0; f.hr = num(d.hr, 0, 7) | 0; f.w = g & 128 ? 'knife' : KIND[g & 3 | (g & 1024 ? 4 : 0)] || 'smg'; f.cr = !!(g & 4); f.ads = !!(g & 8); f.rl = !!(g & 16); f.to = !!(g & 32); f.sus = !!(g & 256); f.msk = g & 512 ? 1 : 0; { const q = num(d.u, 0, 63) | 0; f.pr = KIND[(q & 7) - 1] || null; f.se = KIND[(q >> 3) - 1] || null; f.du = Dur.agOku(num(d.dr, 0, 215) | 0, f.pr, f.se); } const sh = num(d.f, 0, 1e6) | 0; if (f.shots === null || sh < f.shots) f.shots = sh; f.want = sh;
  if (Array.isArray(d.k) && d.k[0] === N.me && N.me) { const r = now - num(d.k[1], 0, 1e12) - num(d.k[2], 0, 1e5); if (r >= 0 && r < 5000) f.ping = f.ping ? f.ping + (r - f.ping) * .25 : r; }
}
// ---- gönderme: hareket varken saniyede 15, dururken 2
let sT = 0, kI = 0, lastK = '';
export function send(G, dt, idle) {
  if (!N.room || !G.P) return; sT -= dt; const P = G.P, us = G.state === 'lobi', r = (v, k) => Math.round(v * k) / k, wi = Math.max(0, KIND.indexOf(P.w)), g = (P.w === 'knife' ? 130 : wi & 3 | (wi & 4 ? 1024 : 0)) | (P.crouch ? 4 : 0) | (P.ads > .5 ? 8 : 0) | (P.rl ? 16 : 0) | (P.torch ? 32 : 0) | (P.dead ? 64 : 0) | (P.sus?.[P.w] ? 256 : 0) | (P.maske ? 512 : 0), x = us ? null : N.pay?.(), a = [r(P.pos.x, 100), r(P.pos.z, 100), r(P.yaw, 200), r(P.pitch, 200), r(P.lk || 0, 20), ...(!us && (P.yuz || (G.W.katli ? Math.abs(P.pos.y - G.W.gy(P.pos.x, P.pos.z)) > .4 : G.W.kt && G.W.katta(P.pos.x, P.pos.z))) ? [r(P.yuz && G.map.L.suS ? G.map.L.suS(P.pos.x, P.pos.z) - .3 : P.hav != null && P.havZ ? G.W.yer(P.pos.x, P.pos.z, P.pos.y) : P.pos.y, 50)] : [])], hr = us ? 0 : durusAg(P) | (P.yuz ? 1 : 0) /* 1 Oca: yüzen, başkalarına suyun yüzünde yatay görünür */, key = a.join() + g + hr + '|' + G.s.shots + !!idle, mv = key !== lastK || !!x?.now; if (!idle && sT > (mv ? 0 : -.43)) return;
  sT = N.pvp ? .1 : 1 / 15; lastK = key; const m = { n: N.name, p: a, g, f: G.s.shots, s: Math.round(performance.now()), z: idle ? 1 : null, c: N.cl, hp: Math.max(0, Math.ceil(P.hp)), dr: P.du && Dur.agYaz(P) || null, u: (KIND.indexOf(P.prim) + 1) | (KIND.indexOf(P.sec) + 1) << 3, sp: N.sp || null, hr: hr || null, l: us ? 1 : null, y: P.bay ? Math.max(1, Math.ceil(P.bay.t)) : null, i: P.izP ? [r(P.izP.x, 1), r(P.izP.z, 1)] : null, ...x?.d }, L = [...N.peers.values()].filter(p => p.buf.length); if (L.length) { const q = L[kI++ % L.length]; m.k = [q.id, q.buf[q.buf.length - 1].s, Math.round(performance.now() - q.seen)]; } for (const k in m) if (m[k] === null || m[k] === undefined) delete m[k]; N.sent++; try { N.room.presence(m)?.catch?.(() => { }); } catch { }
}
let glow; const glowM = () => glow ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(.1, 'rgba(255,245,220,.35)'); g.addColorStop(.35, 'rgba(255,242,215,.06)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: new T.Color(1.5, 1.45, 1.3) }); })();
class Friend extends Enemy {
  constructor(G, p) { const b = p.buf[p.buf.length - 1]; super(G, b.x, b.z, { kind: p.w, look: N.pvp ? ekipLook(N.tm.get(p.id)) : 5 }); this.net = p; this.msk = 0; if (b.h > -90) this.o.position.y = yuk(G.W, b.x, b.z, b.h); this.st = 'mate'; this.friend = true; this.yaw = b.y + Math.PI; this.nerve = 1; this.guns = { [p.w]: this.gun }; this.shT = 0; this.aimT = 0; this.vel = new V3(); this.gl = new T.Sprite(glowM()); this.gl.scale.setScalar(.34); this.gl.visible = false; this.o.add(this.gl); }
  // benim mermim de yaralar: isabet karşı tarafa bildirilir, canını o düşürür
  get dusman() { return !N.dost(this.net); }
  bhit(o, d, mx) { return super.hit(o, d, mx); } hear() { } noise() { } scare() { } yield() { }
  damage(z, dmg, dir, by) { if (this.dead || this.yara) { if (this.net.down && this.dusman && !by) vur(this, dmg, z, dir); if (this.yara && dir) this.jolt(dir, z, .3); return 'hit'; } if (dir) this.jolt(dir, z, .4); if (by) this.onHurt?.(dmg * ({ bas: 1.6, govde: 1, bacak: .8, kol: .7 })[z], by); else vur(this, dmg * ({ bas: 2.4, govde: 1, bacak: .7, kol: .65 })[z], z, dir); return 'hit'; }
  // düşmanın gözünde: yerde yatan, duraklatan ya da bağlantısı kopan hedef sayılmaz
  get tp() { const e = this, f = this.net; return this._tp ??= { ref: e, get pos() { return e.o.position; }, get dead() { return e.dead || f.down || f.idle || performance.now() - f.seen > 3000; }, get eyeY() { return e.eye.y - e.o.position.y - .04; }, get speed() { return e.spd; }, get crouch() { return e.crouch; }, get yat() { return e.yat; }, get torch() { return f.to; }, get flashT() { return e.aimT > 1 ? 1 : 0; }, lean: 0 }; }
  setKind(k) { const du = Dur.gecer(k, this.net.du?.[k]); if (k === this.kind && this.gun.userData.du === du) return; this.gun.visible = false; this.kind = k; if (this.guns[k]?.userData.du !== du) { this.guns[k]?.removeFromParent(); const g = this.guns[k] = makeGun(k, true, false, du); setupHold(this.o, g, k); this.o.add(g); } this.gun = this.guns[k]; this.gun.visible = true; Snd.cloth(.05); }
  update(dt) {
    if (this.dead) return super.update(dt); const G = this.G, o = this.o, pos = o.position, f = this.net, B = f.buf; if (this.msk !== f.msk) maskeTak(o, this.msk = f.msk); o.userData.du = f.du; tasi(o, f.pr, f.se, f.w, !N.pvp, !f.ben && o.position.distanceToSquared(this.G.P.pos) > 484);
    this.sv = f.ben || N.kut === -1 || (N.kut > 0 && N.tm.get(f.id) === N.kut); // kazandıysa silahını havaya kaldırır
    const yr = this.yara = !!f.down && f.raw?.y > 0; if (yr) { this.yaraK = clamp(f.raw.y / 60, 0, 1); const s = this.yr ??= { t: 0, d: 0 }; s.t += dt; this.yaraD = s.d += ((f.hr & 4 ? 1 : 0) - s.d) * Math.min(1, dt * (f.hr & 4 ? 6.5 : 2.4)); } else this.yr = null; this.yat = !yr && !!(f.hr & 1);
    if (f.down && !yr) { if (!f.raw?.y && G.ac) tasiGizle(o); this.dead = true; this.dt = 0; this.armed = false; this.dz = 'govde'; this.dk = .5; this.gl.visible = false; this.mvV = this.vel.clone().multiplyScalar(.6); this.fall(true); return; }
    if (!(this.atl = seyrek(this))) poseRestore(o); this.setKind(f.w); this.gun.visible = !yr;
    // biraz geçmişi göster: iki bilgi arasını doldurunca hareket akar
    const lag = clamp((N.pvp ? 40 + 1.25 * (f.gap || 110) : 95) + (f.jit || 0) * 2.2, 100, 720), t = performance.now() - f.off - lag; let i = B.length - 1; while (i > 0 && B[i].s > t) i--; const a = B[i], b = B[i + 1] || a, k = b === a ? 0 : clamp((t - a.s) / (b.s - a.s), 0, 1), mix = n => a[n] + (b[n] - a[n]) * k, x = mix('x'), z = mix('z'), e = 1 - Math.exp(-dt * 20); if (i > 2) B.splice(0, i - 2);
    const far = Math.hypot(x - pos.x, z - pos.z) > 4, ox = pos.x, oz = pos.z; pos.x += (x - pos.x) * (far ? 1 : e); pos.z += (z - pos.z) * (far ? 1 : e); if (!far && dt > 0) { v1.set((pos.x - ox) / dt, 0, (pos.z - oz) / dt); this.vel.lerp(v1, 1 - Math.exp(-dt * 9)); }
    this.yaw += angd(a.y + angd(b.y - a.y) * k + Math.PI - this.yaw) * e; o.rotation.y = this.yaw; this.crouch = f.cr; this.spd = this.vel.length(); this.aimP += (mix('t') - this.aimP) * e; this.lean = (this.lean || 0) + (mix('l') - (this.lean || 0)) * e; if (this.havO) pos.y -= this.havO; if (G.W.ter) pos.y += (yuk(G.W, pos.x, pos.z, b.h ?? -99) - pos.y) * (far ? 1 : Math.min(1, dt * 18)); if (f.hr & 2 && !this.havS && !yr) { this.havS = 1; this.hav = 0; this.havV = 3.12; this.havO = 0; } if (!(f.hr & 2)) this.havS = 0; if (this.hav != null) { this.hav += dt; this.havV -= 9.81 * dt; this.havO = Math.max(0, (this.havO || 0) + this.havV * dt); if (this.havO <= 0 && this.havV < 0) { this.hav = null; if (pos.distanceToSquared(G.P.pos) < 900) Snd.step({ pos, h: 1, dost: N.dost(this.net) }); } pos.y += this.havO; } this.eye.set(pos.x, pos.y + (this.yat ? .36 : f.cr || yr ? 1.15 : 1.62), pos.z); const s = this.spd, back = this.vel.x * Math.sin(this.yaw) + this.vel.z * Math.cos(this.yaw) < -.3 * s ? -1 : 1;
    if (f.rl && !(this.reload > 0)) this.reload = 2.2; if (this.reload > 0) { this.reload -= dt; if (!f.rl && this.reload > .4) this.reload = .3; }
    this.aimT -= dt; const aim = f.ads || this.aimT > 0; if (!this.atl) this.legBack(); this.low('Pistol_Idle_Loop'); this.upp(aim ? 'Pistol_Aim_Neutral' : 'Idle_Loop'); if (s > .3) this.mvN = Math.atan2(this.vel.x, this.vel.z);
    const dp = Math.hypot(G.P.pos.x - pos.x, G.P.pos.z - pos.z); if (s > .5 && (this.stepT -= dt * s) <= 0) { this.stepT = (this.gS || 1.4) / 2; this.onStep?.(this.yat ? .5 : f.cr ? .9 : s > 2.7 ? 13 : 5.5); if (dp < 34) Snd.step({ pos, h: f.cr ? 0 : s > 2.7 ? 2 : 1, dost: N.dost(this.net), occ: dp > 2 && !G.W.los(this.eye, G.P.pos.clone().setY(G.P.pos.y + 1.5)) }); }
    if (!this.atl) this.mx.update(dt + (this.atD || 0)); const near = this.vis || dp < 6, sdt = dt; if (this.atl) this.atD = (this.atD || 0) + dt; else if (near) { dt += this.atD || 0; this.atD = 0;
      poseSave(o); { let h = s > .3 ? angd(this.mvN - this.yaw) : 0; if (Math.abs(h) > 1.7) h = angd(h - Math.PI); this.hY = (this.hY || 0) + (Math.max(-1.05, Math.min(1.05, h)) - (this.hY || 0)) * Math.min(1, dt * 9); this.legs(dt, s, aim); } if (Math.abs(this.aimP) > .01) rotW(this.B.spine003, v1.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), -this.aimP * .8);
      if (Math.abs(this.lean) > .02) rotW(this.B.spine001, v1.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), this.lean * .36); this.joltUpd(dt); if (yr) { yaraPoz(this, dt); yaraIz(this, dt, dp); } else son(this, dt, s, aim); dt = sdt;
    }
    // atışlar: sayaç arttıkça namlu parlar, ses gelir
    this.shT -= dt; if (f.want > f.shots) { if (f.want - f.shots > 8) f.shots = f.want - 8; if (this.shT <= 0) { f.shots++; this.shT = RPM[f.w]; this.aimT = 1.4; this.onShot?.(f.w, f.sus); this.rV += f.w === 'shotgun' ? 9 : 4.6; this.trig = 1; const c = Math.cos(this.aimP), d = new V3(Math.sin(this.yaw) * c, Math.sin(this.aimP), Math.cos(this.yaw) * c), m = near ? this.gun.localToWorld(this.gun.userData.muzzle.clone()) : this.eye.clone(); G.fx.muzzle(m, d.clone(), f.sus ? .2 : .85); Snd.shot(SND[f.w], pos, !G.W.los(this.eye, v1.set(G.P.pos.x, G.P.pos.y + 1.5, G.P.pos.z)), f.sus); d.x += (Math.random() - .5) * .03; d.y += (Math.random() - .5) * .03; const uzM = G.ac ? 260 : 60, w = G.W.ray(this.eye.clone(), d.normalize(), uzM); if (!f.sus) G.fx.mermi(this.eye, d, w ? w.t : uzM); if (w) { G.fx.impact(w); if (dp < 25) Snd.play('i_conc', { g: .6, pos: w.p }); } } }
    this.gl.visible = f.to && G.night && near; if (this.gl.visible) { this.gun.localToWorld(v1.copy(this.gun.userData.muzzle)); const P = G.P, c = dp > .1 ? ((P.pos.x - pos.x) * Math.sin(this.yaw) + (P.pos.z - pos.z) * Math.cos(this.yaw)) / dp : 1; this.gl.position.copy(o.worldToLocal(v1)); this.gl.scale.setScalar(.07 + .2 * Math.max(0, c) ** 6); }
  }
}
// oyuncunun kendi bedeni: kutlamada dışarıdan görünür
export function bedenim(G, kutla = 1) { const P = G.P, f = { id: N.me, ben: kutla, name: N.name, buf: [], off: 0, pr: P.prim, se: P.sec, w: P.w, cr: false, ads: false, rl: false, to: false, sus: false, msk: P.maske ? 1 : 0, shots: 0, want: 0, seen: 1e15 }; bedenYaz(G, f); const o = new Friend(G, f); o.o.position.y = P.pos.y; G.M.push(o); return o; }
export function bedenYaz(G, f) { const P = G.P; f.off = 0; f.jit = -1e4; f.w = P.w; f.pr = P.prim; f.se = P.sec; f.du = P.du; f.cr = P.crouch; f.msk = P.maske ? 1 : 0; f.buf = [{ s: performance.now(), x: P.pos.x, z: P.pos.z, y: P.yaw, t: 0, l: 0, h: P.pos.y }]; }
// aynı karedeki isabetler tek bildirimde toplanır (saçma, patlama)
const VZ = ['govde', 'bas', 'bacak', 'kol'], vq = new Map();
function vur(f, d, z, dir) { const id = f.net.id, q = vq.get(id) || { f, d: 0, z: 0, x: 0, y: 0 }; q.d += d; if (z === 'bas') q.z = 1; else if (!q.z) q.z = Math.max(0, VZ.indexOf(z)); if (dir) { q.x = dir.x; q.y = dir.z; } q.w = N.vurW || N.kynF?.() || q.w; vq.set(id, q); }
function vurYolla(G) { for (const [id, q] of vq) { const P = G.P, w = q.w || (P.arac ? 'arac' : P.w); N.kisiye(id, { h: [Math.round(q.d * 10) / 10, q.z, w, Math.round(P.pos.x * 10) / 10, Math.round(P.pos.z * 10) / 10] }); N.onVurdum?.(q.f, q.d, q.z); } vq.clear(); }
// kalabalık odada yalnız yakındakiler çizilir; ekip arkadaşı her zaman
let yakT = 0, yeT = 0; function yakinlar(G) {
  if (N.peers.size <= CIZ) { for (const p of N.peers.values()) p.ck = 0; return; } const t = performance.now(); if (t < yakT) return; yakT = t + 400; const c = G.P?.dead && G.P.izP || G.P?.pos; if (!c) return; const l = [];
  for (const p of N.peers.values()) { const q = p.buf[p.buf.length - 1]; if (!q) continue; if (N.dost(p)) { p.ck = 0; continue; } const d = Math.hypot(q.x - c.x, q.z - c.z); l.push([p, d * (p.fr ? .88 : 1)]); }
  l.sort((a, b) => a[1] - b[1]); l.forEach((q, i) => { q[0].ck = i >= CIZ || q[1] > 950 ? 1 : 0; });
}
export function update(G) { yakinlar(G);
  if (vq.size) vurYolla(G); const us = G.state === 'lobi'; // l: oyuncu bekleme üssünde; yalnız aynı yerdekiler birbirini görür
  for (const p of N.peers.values()) { if (!!p.raw?.l !== us) { if (p.fr) { const o = p.fr; o.dispose(); G.M = G.M.filter(m => m !== o); p.fr = null; } continue; } if (p.fr?.dead && !p.down) { const o = p.fr; p.buf.splice(0, p.buf.length - 1); o.dispose(); G.M = G.M.filter(m => m !== o); p.fr = null; } // ayağa kalkan arkadaş yeniden çizilir
    if (p.ck) { if (p.fr) { const o = p.fr; o.dispose(); G.M = G.M.filter(m => m !== o); p.fr = null; } p.shots = p.want; continue; }
    if (!p.fr && p.buf.length && (!p.down || p.raw?.y > 0) && (!N.pvp || N.tm.has(p.id))) { /* kalabalıkta bedenler sırayla kurulur: aynı karede yığılıp ekranı dondurmaz */ const t = performance.now(); if (N.peers.size > 8 && t < yeT) continue; p.shots = p.want; p.fr = new Friend(G, p); G.M.push(p.fr); N.onFriend?.(p.fr, p); const q = performance.now(); N.kurMs = (N.kurMs || 0) + q - t; N.kurN = (N.kurN || 0) + 1; yeT = q + (N.dost(p) ? 15 : 60 + Math.min(400, (q - t) * 3)); } }
}
