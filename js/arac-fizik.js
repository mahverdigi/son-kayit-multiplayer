// Araç sınıfları: hızlanma, vites, fren, yol tutuşu, zemin ve boşta yuvarlanma. Hız ve çekiş gücü kutu.js'te (hiz, guc).
// fren: kuru yolda fren (m/sn²); tut: virajda en çok yana ivme (m/sn²); top, tk, tt: toprakta azami hız, çekiş ve tutuş oranı
// c0, c2: boşta yuvarlanma direnci (tekerlek + hava); ağır araç daha uzun gider. yat: virajda gövde yatması; vs: vites geçiş süresi; geri: geri vites hızı
export const SN = {
  sedan:    { fren: 10.5, tut: 17.5, top: .50, tk: .70, tt: .62, c0: .90, c2: .0022, yat: .0034, vs: .16, geri: 8.4 },
  kamyonet: { fren: 9.4,  tut: 15.5, top: .62, tk: .80, tt: .70, c0: .88, c2: .0020, yat: .0042, vs: .20, geri: 7.9 },
  jip:      { fren: 9.6,  tut: 15.5, top: .82, tk: .95, tt: .84, c0: .95, c2: .0025, yat: .0050, vs: .18, geri: 8.2 },
  taktik:   { fren: 9.6,  tut: 16.5, top: .84, tk: .95, tt: .84, c0: .85, c2: .0019, yat: .0043, vs: .20, geri: 8.2 },
  kargo:    { fren: 7.6,  tut: 12.5, top: .66, tk: .82, tt: .72, c0: .70, c2: .0014, yat: .0062, vs: .34, geri: 7.8 },
  zirhli:   { fren: 8.0,  tut: 13.5, top: .76, tk: .90, tt: .78, c0: .76, c2: .0013, yat: .0046, vs: .28, geri: 7.8 },
};
const UST = [.20, .42, .68, 9], ALT = [-1, .14, .34, .58], TORK = [1.10, 1.04, .98, .94], cl = (v, a, b) => Math.max(a, Math.min(b, v)), bit = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1) + (n >> 3 & 1);
// vites motor sesindekiyle (adim.js devir) aynı hızlarda değişir; geçerken çekiş kısa süre düşer
function vites(v, u, S, dt) { v.vt ??= 0; v.vtT = Math.max(0, (v.vtT || 0) - dt); if (u > UST[v.vt]) { v.vt++; v.vtT = S.vs; } else if (u < ALT[v.vt]) v.vt--; return v.vtT > 0 ? .3 : TORK[v.vt]; }
// motor gücü: sağlamken tam, can yarının altına inince azalır
const motor = v => v.hp <= 0 ? 0 : .55 + .45 * cl(v.hp / (v.P.can * .5), 0, 1);
// o: { gaz -1..1, surucu, e zeminin yumuşaklığı 0-1, hizK, yavas hasarın azami hıza etkisi, yas ıslak yol }. Yeni hızı verir
export function hizla(v, dt, o) {
  const P = v.P, S = SN[v.t] || SN.sedan, e = o.e, L = bit(v.lt || 0), tam = P.hiz * o.hizK, mx = tam * (1 - (1 - S.top) * e) * o.yavas, w = v.v, h = Math.abs(w), yon = Math.sign(w), my = v.hp > 0 ? o.gaz : 0;
  if (h < .15 && Math.abs(my) < .05) return 0; // duran araç yokuşta da yerinde kalır
  let a = 0; const fren = S.fren * (1 - .32 * e) * (1 - .07 * L) * (o.yas ? .85 : 1);
  if (my > .05) a = w < -.2 ? fren * my : P.guc * my * motor(v) * (1 - (1 - S.tk) * e) * Math.max(0, 1 - (h / (mx * 1.03)) ** 1.2) * vites(v, h / tam, S, dt);
  else if (my < -.05) a = w > .3 ? fren * my : P.guc * .7 * my * motor(v) * Math.max(0, 1 - h / S.geri);
  // gaz yok: tekerlek ve hava direnci; direksiyonda biri varsa hafif motor freni de. Kendiliğinden fren yapılmaz
  else a = -yon * Math.min(h / Math.max(dt, .001), (S.c0 + S.c2 * h * h) * (1 + 1.3 * e) + .45 * L + (o.surucu ? .35 + .05 * h : 0));
  if (o.surucu && h > mx) a -= yon * Math.min(3.2, (h - mx) * 1.2); // yumuşak zemine girince
  if (h > tam * 1.12) a -= yon * (h - tam * 1.12) * 1.5; // yokuş aşağı da sonsuza kadar hızlanmaz
  return w + (a + Math.sin(v.pit) * 7.2) * dt;
}
// ön tekerlek açısı: hızlandıkça lastiğin tutabildiğinden fazla dönülemez. [açı, zorlanma 0-1]
export function don(v, mx, cek, e, yas) { const S = SN[v.t] || SN.sedan, h = Math.abs(v.v), is = -mx * .58 / (1 + h * .085) + cek, tut = S.tut * (1 - (1 - S.tt) * e) * (1 - .1 * bit(v.lt || 0)) * (yas ? .82 : 1), en = h < 3 ? 1 : Math.atan(tut * v.P.wb / (h * h)); return Math.abs(is) > en ? [Math.sign(is) * en, Math.min(1, (Math.abs(is) - en) / en)] : [is, 0]; }
// çarpmada araca giden hasar: 80 km/sa'ya kadar hızın karesiyle, üstünde daha yavaş artar; en yüksek hızda duvara vuran araç hemen patlamaz, yanmaya başlar ve kaçmaya zaman kalır
export const carpma = dv => dv < 22 ? dv * dv * .8 : 387 + (dv - 22) * 26;
export const yatma = v => cl(v.v * Math.tan(v.st) / v.P.wb * v.v * (SN[v.t] || SN.sedan).yat, -.088, .088);
