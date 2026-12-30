// Ayağın altında ne var: önce haritadaki döşeme kutuları, yoksa yol, patika ve arazi.
import { yol, MAG, sdf } from './level4.js'; import { way } from './level3.js';
const TUR = [[/^(wood)$/, 'ahsap'], [/^(iron|green|rust|c(red|blue|green|yel|grey))$/, 'metal'], [/^tile/, 'fayans'], [/^moloz$/, 'cakil'], [/^cement2$/, 'toprak']], tur = m => { for (const [r, z] of TUR) if (r.test(m)) return z; return 'beton'; };
const alan = b => (b.b[0] - b.a[0]) * (b.b[2] - b.a[2]); // üst üste binen döşemede küçük olan üsttedir
export function zeminYap(L) { if (L.zemin) return L.zemin;
  // 4 metrelik gözler: her adımda bütün harita taranmasın
  const goz = new Map(), C = 4; for (const b of L.boxes) { if (b.m === 'lamp' || b.b[0] - b.a[0] < .5 || b.b[2] - b.a[2] < .22) continue; for (let i = Math.floor(b.a[0] / C); i <= Math.floor(b.b[0] / C); i++) for (let j = Math.floor(b.a[2] / C); j <= Math.floor(b.b[2] / C); j++) { const k = i * 4096 + j; let q = goz.get(k); if (!q) goz.set(k, q = []); q.push(b); } }
  return (x, z, y = 0) => {
    let e = null; for (const b of goz.get(Math.floor(x / C) * 4096 + Math.floor(z / C)) || []) if (x >= b.a[0] && x <= b.b[0] && z >= b.a[2] && z <= b.b[2] && Math.abs(b.b[1] - y) < .28 && (!e || (Math.abs(b.b[1] - e.b[1]) < .05 ? alan(b) < alan(e) : b.b[1] > e.b[1]))) e = b;
    if (e) return tur(e.m || ''); if (!L.ter) return 'beton';
    if (L.roads) for (const m of MAG) { const [u, v] = m.uv(x, z); if (u > 0 && u < 27 && v > -9 && v < 21 && sdf(u, v) > 0) return 'cakil'; } if (L.oda?.(x, z)) return 'beton'; if (L.roads) { const r = yol(x, z); return r.e < .2 ? (r.t ? 'cakil' : 'beton') : r.e < 1.6 ? 'toprak' : 'ot'; }
    return way(x, z).e < -.8 ? 'cakil' : 'toprak';
  };
}
