// Arkadaşlarla: aynı odadaki oyuncuların yerini gönderir, gelenleri haritada canlandırır.
// Gelen her şey başka birinin sayfasından gelir: yalnız sayı ve kısa ad olarak okunur, ekrana düz yazı olarak konur.
import * as T from 'three';
import { Enemy } from './enemy.js';
import { makeGun, setupHold, poseSave, poseRestore, rotW } from './people.js';
import * as Snd from './sound.js';
const V3 = T.Vector3, KIND = ['smg', 'shotgun', 'pistol', 'sniper'], RPM = { smg: .078, shotgun: .8, pistol: .13, sniper: 1.3, knife: .5 }, SND = { smg: 'smg', shotgun: 'shotgun', pistol: 'pistol', sniper: 'sniper', knife: 'pistol' }, MAX = 7;
const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), angd = a => Math.atan2(Math.sin(a), Math.cos(a)), num = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d;
const v1 = new V3();
export const N = { room: null, code: '', map: 'fab', night: false, name: '', me: '', ok: false, peers: new Map(), sent: 0, got: 0, t0: 0, cl: null, pay: null, foe: null };
// pay: düşman bilgisi (foes.js doldurur), cl: son atılan sis bombası, foe: odanın düşman ayarı (odayı kuran seçer, katılan ondan öğrenir)
// kodun ilk rakamı yeri ve zamanı da taşır; katılan ayrıca seçim yapmaz
// 7 ve 9 büyük haritada görevler, 8 ve 0 hayatta kalma
export const makeCode = (map, night, alt) => String(map === 'tasova' ? (alt === 'hayatta' ? (night ? 0 : 8) : night ? 9 : 7) : map === 'gecit' ? (night ? 6 : 5) : 1 + (map === 'liman' ? 1 : 0) + (night ? 2 : 0)) + String(Math.random() * 1000 | 0).padStart(3, '0');
export const readCode = c => { c = String(c).replace(/\D/g, ''); if (!/^\d{4}$/.test(c)) return null; if (/^[7890]/.test(c)) return { code: c, map: 'tasova', night: /^[90]/.test(c), alt: /^[80]/.test(c) ? 'hayatta' : 'dunya' }; const k = +c[0] - 1; if (k > 3) return { code: c, map: 'gecit', night: k === 5 }; return { code: c, map: k & 1 ? 'liman' : 'fab', night: k > 1 }; };
export const cleanName = s => typeof s === 'string' ? s.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 12) : '';
let seq = 0, socket = null, clientId = '';
const WS_URL = window.SONKAYIT_WS_URL || 'wss://SONKAYIT-SERVER-ADRESINI-BURAYA-YAZ';
function wsSend(data) { if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data)); }
export async function open() { return WS_URL.startsWith('wss://') && !WS_URL.includes('BURAYA') ? true : null; }
export async function join(c, name, foe = null) {
  leave(); const my = ++seq;
  if (!await open()) throw Object.assign(new Error('Çok oyunculu sunucu adresi ayarlanmamış'), { code: 'config' });
  const ws = new WebSocket(WS_URL); socket = ws;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Object.assign(new Error('Sunucu zaman aşımına uğradı'), {code:'timeout'})), 10000);
    ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, {once:true});
    ws.addEventListener('error', () => { clearTimeout(timer); reject(Object.assign(new Error('Sunucuya bağlanılamadı'), {code:'network'})); }, {once:true});
  }).catch(e => { try { ws.close(); } catch {} throw e; });
  if (my !== seq) { ws.close(); return false; }
  Object.assign(N, { ...c, name: cleanName(name) || 'Oyuncu', room: { leave: () => ws.close(), presence: m => { wsSend({type:'presence', data:m}); return Promise.resolve(); } }, ok:true, sent:0, got:0, t0:performance.now(), cl:null, foe });
  clientId = '';
  ws.addEventListener('message', ev => {
    if (my !== seq || N.room == null) return;
    let msg; try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg.type === 'welcome') { clientId = msg.id; N.me = clientId; N.onRoom?.(msg.code); }
    if (msg.type === 'snapshot' || msg.type === 'peers') {
      const peers = msg.peers || [];
      const current = new Set(peers.map(p=>p.peer));
      for (const id of [...N.peers.keys()]) if (!current.has(id)) drop(id);
      for (const p of peers) if (p.peer !== clientId) take(p);
    }
    if (msg.type === 'peer-joined') { if (msg.peer?.peer !== clientId) take(msg.peer); }
    if (msg.type === 'peer-left') drop(msg.peer);
    if (msg.type === 'presence' && msg.peer !== clientId) take({peer:msg.peer,presence:msg.data});
    if (msg.type === 'error') N.onError?.(msg.message || 'Oda bağlantı hatası');
  });
  ws.addEventListener('close', () => {
    if (my !== seq) return;
    N.ok = false; N.room = null;
    for (const id of [...N.peers.keys()]) drop(id);
    N.onError?.('Sunucu bağlantısı kesildi.');
  });
  wsSend({type:'join', code:c.code, name:N.name});
  return true;
}
export function leave() {
  seq++; const r=N.room; N.room=null; N.ok=false; N.code='';
  for (const id of [...N.peers.keys()]) drop(id);
  try { socket?.close(); } catch {} socket=null; clientId='';
}
function drop(id) { const p = N.peers.get(id); if (!p) return; N.peers.delete(id); if (p.fr) { const G = p.fr.G; p.fr.dispose(); G.M = G.M.filter(m => m !== p.fr); } p.tag?.remove(); N.onLeft?.(p.name); }
// harita yeniden kurulunca karakterler sıfırlanır, bağlantı durur
export function clear() { for (const p of N.peers.values()) { p.fr?.dispose(); p.fr = null; } }
const SNR = { tasova: [[-112, 112], [-112, 112]], gecit: [[-46.5, 46.5], [-44, 43.5]] }, SN = i => (SNR[N.map] || [[-23.7, 23.7], [-17.7, 27.5]])[i];
function take(p) {
  const d = p.presence, now = performance.now(); if (!d || !Array.isArray(d.p) || typeof d.s !== 'number' || !Number.isFinite(d.s)) return; let f = N.peers.get(p.peer);
  if (!f) { if (N.peers.size >= MAX) return; f = { id: p.peer, buf: [], off: 1e18, fr: null, ping: 0, name: cleanName(d.n) || 'Oyuncu', shots: null, seen: now }; N.peers.set(p.peer, f); N.onJoin?.(f.name); }
  if (f.buf.length && d.s <= f.buf[f.buf.length - 1].s) return; N.got++; f.seen = now; f.raw = d; f.ord = num(d.o, 0, 1e6) | 0; f.down = !!(num(d.g, 0, 1023) & 64); f.name = cleanName(d.n) || f.name; f.idle = !!d.z; const a = d.p;
  // karşı tarafın saatiyle bizimki arasındaki en kısa fark; hafifçe geri salınır ki değişen ağa uysun
  const o = now - d.s; f.off = o < f.off ? o : f.off + (o - f.off) * .01; f.jit = (f.jit || 0) + ((o - f.off) - (f.jit || 0)) * .08;
  f.buf.push({ s: d.s, x: num(a[0], ...SN(0)), z: num(a[1], ...SN(1)), y: num(a[2], -1e4, 1e4), t: num(a[3], -1.4, 1.4), l: num(a[4], -1.2, 1.2), h: a.length > 5 ? num(a[5], -5, 40) : -99 }); if (f.buf.length > 40) f.buf.shift();
  const g = num(d.g, 0, 1023) | 0; f.w = g & 128 ? 'knife' : KIND[g & 3] || 'smg'; f.cr = !!(g & 4); f.ads = !!(g & 8); f.rl = !!(g & 16); f.to = !!(g & 32); f.sus = !!(g & 256); const sh = num(d.f, 0, 1e6) | 0; if (f.shots === null || sh < f.shots) f.shots = sh; f.want = sh;
  if (Array.isArray(d.k) && d.k[0] === N.me && N.me) { const r = now - num(d.k[1], 0, 1e12) - num(d.k[2], 0, 1e5); if (r >= 0 && r < 5000) f.ping = f.ping ? f.ping + (r - f.ping) * .25 : r; }
}
// ---- gönderme: hareket varken saniyede 15, dururken 2
let sT = 0, kI = 0, lastK = '';
export function send(G, dt, idle) {
  if (!N.room || !G.P) return; sT -= dt; const P = G.P, r = (v, k) => Math.round(v * k) / k, g = (P.w === 'knife' ? 130 : KIND.indexOf(P.w)) | (P.crouch ? 4 : 0) | (P.ads > .5 ? 8 : 0) | (P.rl ? 16 : 0) | (P.torch ? 32 : 0) | (P.dead ? 64 : 0) | (P.sus?.[P.w] ? 256 : 0), x = N.pay?.(), a = [r(P.pos.x, 100), r(P.pos.z, 100), r(P.yaw, 200), r(P.pitch, 200), r(P.lk || 0, 20), ...(G.W.kt && G.W.katta(P.pos.x, P.pos.z) ? [r(P.pos.y, 50)] : [])], key = a.join() + g + '|' + G.s.shots + !!idle, mv = key !== lastK || !!x?.now; if (!idle && sT > (mv ? 0 : -.43)) return;
  sT = 1 / 15; lastK = key; const m = { n: N.name, p: a, g, f: G.s.shots, s: Math.round(performance.now()), z: idle ? 1 : null, c: N.cl, ...x?.d }, L = [...N.peers.values()].filter(p => p.buf.length); if (L.length) { const q = L[kI++ % L.length]; m.k = [q.id, q.buf[q.buf.length - 1].s, Math.round(performance.now() - q.seen)]; } N.sent++; try { N.room.presence(m)?.catch?.(() => { }); } catch { }
}
let glow; const glowM = () => glow ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(.1, 'rgba(255,245,220,.35)'); g.addColorStop(.35, 'rgba(255,242,215,.06)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: new T.Color(1.5, 1.45, 1.3) }); })();
class Friend extends Enemy {
  constructor(G, p) { const b = p.buf[p.buf.length - 1]; super(G, b.x, b.z, { kind: p.w, look: 5 }); this.net = p; this.st = 'mate'; this.friend = true; this.yaw = b.y + Math.PI; this.nerve = 1; this.guns = { [p.w]: this.gun }; this.shT = 0; this.aimT = 0; this.vel = new V3(); this.gl = new T.Sprite(glowM()); this.gl.scale.setScalar(.34); this.gl.visible = false; this.o.add(this.gl); }
  // arkadaşının mermisi geçer gider; yalnız düşmanınki yaralar (bhit)
  hit() { return null; } bhit(o, d, mx) { return super.hit(o, d, mx); } hear() { } noise() { } scare() { } yield() { }
  damage(z, dmg, dir, by) { if (this.dead) return; this.jolt(dir, z, .4); this.onHurt?.(dmg * ({ bas: 1.6, govde: 1, bacak: .8, kol: .7 })[z], by); }
  // düşmanın gözünde: yerde yatan, duraklatan ya da bağlantısı kopan hedef sayılmaz
  get tp() { const e = this, f = this.net; return this._tp ??= { ref: e, get pos() { return e.o.position; }, get dead() { return e.dead || f.down || f.idle || performance.now() - f.seen > 3000; }, get eyeY() { return e.eye.y - e.o.position.y - .04; }, get speed() { return e.spd; }, get crouch() { return e.crouch; }, get torch() { return f.to; }, get flashT() { return e.aimT > 1 ? 1 : 0; }, lean: 0 }; }
  setKind(k) { if (k === this.kind) return; this.gun.visible = false; this.kind = k; if (!this.guns[k]) { const g = this.guns[k] = makeGun(k, true); setupHold(this.o, g, k); this.o.add(g); } this.gun = this.guns[k]; this.gun.visible = true; Snd.cloth(.05); }
  update(dt) {
    if (this.dead) return super.update(dt); const G = this.G, o = this.o, pos = o.position, f = this.net, B = f.buf;
    if (f.down) { this.dead = true; this.dt = 0; this.armed = false; this.dz = 'govde'; this.dk = .5; this.gl.visible = false; this.mvV = this.vel.clone().multiplyScalar(.6); this.fall(true); return; }
    poseRestore(o); this.setKind(f.w);
    // biraz geçmişi göster: iki bilgi arasını doldurunca hareket akar
    const lag = clamp(95 + (f.jit || 0) * 2.2, 100, 420), t = performance.now() - f.off - lag; let i = B.length - 1; while (i > 0 && B[i].s > t) i--; const a = B[i], b = B[i + 1] || a, k = b === a ? 0 : clamp((t - a.s) / (b.s - a.s), 0, 1), mix = n => a[n] + (b[n] - a[n]) * k, x = mix('x'), z = mix('z'), e = 1 - Math.exp(-dt * 20); if (i > 2) B.splice(0, i - 2);
    const far = Math.hypot(x - pos.x, z - pos.z) > 4, ox = pos.x, oz = pos.z; pos.x += (x - pos.x) * (far ? 1 : e); pos.z += (z - pos.z) * (far ? 1 : e); if (!far && dt > 0) { v1.set((pos.x - ox) / dt, 0, (pos.z - oz) / dt); this.vel.lerp(v1, 1 - Math.exp(-dt * 9)); }
    this.yaw += angd(a.y + angd(b.y - a.y) * k + Math.PI - this.yaw) * e; o.rotation.y = this.yaw; this.crouch = f.cr; this.spd = this.vel.length(); this.aimP += (mix('t') - this.aimP) * e; this.lean = (this.lean || 0) + (mix('l') - (this.lean || 0)) * e; if (G.W.ter) pos.y += (G.W.yer(pos.x, pos.z, b.h ?? -99) - pos.y) * (far ? 1 : Math.min(1, dt * 18)); this.eye.set(pos.x, pos.y + (f.cr ? 1.15 : 1.62), pos.z); const s = this.spd, back = this.vel.x * Math.sin(this.yaw) + this.vel.z * Math.cos(this.yaw) < -.3 * s ? -1 : 1;
    if (f.rl && !(this.reload > 0)) this.reload = 2.2; if (this.reload > 0) { this.reload -= dt; if (!f.rl && this.reload > .4) this.reload = .3; }
    this.aimT -= dt; const aim = f.ads || this.aimT > 0; this.legBack(); this.low('Pistol_Idle_Loop'); this.upp(aim ? 'Pistol_Aim_Neutral' : 'Idle_Loop'); if (s > .3) this.mvN = Math.atan2(this.vel.x, this.vel.z);
    const dp = Math.hypot(G.P.pos.x - pos.x, G.P.pos.z - pos.z); if (s > .5 && (this.stepT -= dt * s) <= 0) { this.stepT = (this.gS || 1.4) / 2; this.onStep?.(f.cr ? .9 : s > 2.7 ? 13 : 5.5); if (dp < 18) Snd.step({ pos, g: (f.cr ? .12 : s > 2.7 ? .7 : .36) }); }
    this.mx.update(dt); const near = this.vis || dp < 6; if (near) {
      poseSave(o); { let h = s > .3 ? angd(this.mvN - this.yaw) : 0; if (Math.abs(h) > 1.7) h = angd(h - Math.PI); this.hY = (this.hY || 0) + (Math.max(-1.05, Math.min(1.05, h)) - (this.hY || 0)) * Math.min(1, dt * 9); this.legs(dt, s, aim); } if (Math.abs(this.aimP) > .01) rotW(this.B.spine003, v1.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), -this.aimP * .8);
      if (Math.abs(this.lean) > .02) rotW(this.B.spine001, v1.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), this.lean * .36); this.joltUpd(dt); this.hold(dt, s, aim);
    }
    // atışlar: sayaç arttıkça namlu parlar, ses gelir
    this.shT -= dt; if (f.want > f.shots) { if (f.want - f.shots > 8) f.shots = f.want - 8; if (this.shT <= 0) { f.shots++; this.shT = RPM[f.w]; this.aimT = 1.4; this.onShot?.(f.w, f.sus); this.rV += f.w === 'shotgun' ? 9 : 4.6; this.trig = 1; const c = Math.cos(this.aimP), d = new V3(Math.sin(this.yaw) * c, Math.sin(this.aimP), Math.cos(this.yaw) * c), m = near ? this.gun.localToWorld(this.gun.userData.muzzle.clone()) : this.eye.clone(); G.fx.muzzle(m, d.clone(), f.sus ? .2 : .85); Snd.shot(SND[f.w], pos, !G.W.los(this.eye, v1.set(G.P.pos.x, G.P.pos.y + 1.5, G.P.pos.z)), f.sus); d.x += (Math.random() - .5) * .03; d.y += (Math.random() - .5) * .03; const w = G.W.ray(this.eye.clone(), d.normalize(), 60); if (w) { G.fx.impact(w); if (dp < 25) Snd.play('i_conc', { g: .6, pos: w.p }); } } }
    this.gl.visible = f.to && G.night && near; if (this.gl.visible) { this.gun.localToWorld(v1.copy(this.gun.userData.muzzle)); const P = G.P, c = dp > .1 ? ((P.pos.x - pos.x) * Math.sin(this.yaw) + (P.pos.z - pos.z) * Math.cos(this.yaw)) / dp : 1; this.gl.position.copy(o.worldToLocal(v1)); this.gl.scale.setScalar(.07 + .2 * Math.max(0, c) ** 6); }
  }
}
export function update(G) {
  for (const p of N.peers.values()) { if (p.fr?.dead && !p.down) { const o = p.fr; o.dispose(); G.M = G.M.filter(m => m !== o); p.fr = null; } // ayağa kalkan arkadaş yeniden çizilir
    if (!p.fr && p.buf.length && !p.down) { p.shots = p.want; p.fr = new Friend(G, p); G.M.push(p.fr); N.onFriend?.(p.fr, p); } }
}
