// Dosya indirme: bağlantı duraklarsa bekleyip kalmaz, yeniden dener. Ne kadar indiğini sayar.
export const DL = { bytes: 0, on: null };
const wait = ms => new Promise(r => setTimeout(r, ms));
// ms içinde bitmezse vazgeç
export const within = (p, ms) => { let t; return Promise.race([p, new Promise((_, j) => { t = setTimeout(() => j(new Error('süre doldu')), ms); })]).finally(() => clearTimeout(t)); };
export async function again(f, n = 4) { for (let i = 1; ; i++) try { return await f(); } catch (e) { if (i >= n) throw e; console.warn('yeniden deneniyor', e?.message || e); await wait(700 * i); } }
// 15 saniye hiç bilgi gelmezse indirme kesilir ve baştan denenir
export const bytes = u => again(async () => {
  const c = new AbortController(); let t = 0; const kick = () => { clearTimeout(t); t = setTimeout(() => c.abort(), 15000); }; kick(); let got = 0;
  try {
    const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(u + ' ' + r.status); if (!r.body?.getReader) { const b = new Uint8Array(await r.arrayBuffer()); DL.bytes += b.length; DL.on?.(); return b; }
    const rd = r.body.getReader(), L = []; for (; ;) { const { done, value } = await rd.read(); if (done) break; kick(); L.push(value); got += value.length; DL.bytes += value.length; DL.on?.(); } const b = new Uint8Array(got); let o = 0; for (const x of L) { b.set(x, o); o += x.length; } return b;
  } catch (e) { DL.bytes -= got; throw e; } finally { clearTimeout(t); }
});
