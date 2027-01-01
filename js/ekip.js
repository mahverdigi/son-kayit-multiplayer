// Online ekiplerin kıyafetleri. Aynı ekipteki herkes aynı giyinir; ekip uzaktan kol bandajının renginden tanınır.
// Kıyafetler özgündür: hiçbirinde birlik adı, bayrak, arma ya da yazı yoktur.

// b: bandaj rengi, b2: bandajın orta şeridi, j/p: ceket ve pantolon, e1/e2: desenin öteki renkleri, v: yelek, h: başlık
// d: desen (0 düz, 1 orman, 2 kare desen, 3 iri lekeli havacı deseni, 4 çizgili, 5 geçişli), bas: 0 yüksek kesim miğfer, 1 kılıflı miğfer, 2 geniş kenarlı şapka, 3 bere
const K = 0xc41414, M = 0x1450d2, Y = 0x18a028, S = 0xf0c000, B = 0xe6e6e0, T = 0xf06a00, R = 0x7c26c4, Q = 0x00b2b8, P = 0xee4c9c, Z = 0x101113;
export const EKIP = [
  { b: K, bn: 'kırmızı', j: 0x25272b, p: 0x212327, v: 0x17191c, h: 0x1b1d20, d: 0, bas: 0 },
  { b: M, bn: 'mavi', j: 0x343d2b, p: 0x343d2b, e1: 0x1b2617, e2: 0x55603a, v: 0x2a3224, h: 0x343d2b, d: 1, bas: 1 },
  { b: Y, bn: 'yeşil', j: 0x857a5e, p: 0x857a5e, e1: 0x695f47, e2: 0x9c9176, v: 0x6e6349, h: 0x7b7056, d: 2, bas: 0 },
  { b: S, bn: 'sarı', j: 0x745c28, p: 0x745c28, e1: 0x3e2d14, e2: 0x937843, v: 0x4a3c22, h: 0x745c28, d: 3, bas: 1 },
  { b: B, bn: 'beyaz', j: 0x3a424e, p: 0x3a424e, e1: 0x252a33, e2: 0x59616d, v: 0x252a32, h: 0x343b46, d: 2, bas: 0 },
  { b: T, bn: 'turuncu', j: 0x6e7276, p: 0x6e7276, e1: 0x3c4044, e2: 0x9a9ea0, v: 0x3a3e42, h: 0x62666a, d: 1, bas: 1 },
  { b: R, bn: 'mor', j: 0x5a5a36, p: 0x4a4a30, v: 0x3c3d28, h: 0x4a4c30, d: 0, bas: 2 },
  { b: Q, bn: 'turkuaz', j: 0x5a4330, p: 0x5a4330, e1: 0x33251a, e2: 0x8a7050, v: 0x3e3024, h: 0x4c3a2a, d: 4, bas: 3 },
  { b: P, bn: 'pembe', j: 0x9c927c, p: 0x8f846c, e1: 0x74694f, e2: 0xaea38b, v: 0x746a54, h: 0x968b74, d: 5, bas: 2 },
  { b: K, b2: Z, bn: 'kırmızı siyah', j: 0x4a5a3a, p: 0x4a5a3a, e1: 0x2a3622, e2: 0x74805a, v: 0x34402a, h: 0x5a1820, d: 2, bas: 3 },
  { b: M, b2: Z, bn: 'mavi siyah', j: 0x25272b, p: 0x5a5e62, v: 0x1c1e22, h: 0x2a2d32, d: 0, bas: 0 },
  { b: Y, b2: Z, bn: 'yeşil siyah', j: 0x5a5236, p: 0x5a5236, e1: 0x2e2a1a, e2: 0x827850, v: 0x40392a, h: 0x5a5236, d: 4, bas: 1 },
  { b: S, b2: Z, bn: 'sarı siyah', j: 0x2c3a4a, p: 0x26282c, v: 0x1c2026, h: 0x222a34, d: 0, bas: 3 },
  { b: T, b2: Z, bn: 'turuncu siyah', j: 0x3c4a34, p: 0x3c4a34, e1: 0x232c1e, e2: 0x606e4e, v: 0x4c4630, h: 0x3c4a34, d: 5, bas: 2 },
  { b: Q, b2: Z, bn: 'turkuaz siyah', j: 0x8a8474, p: 0x8a8474, e1: 0x5c584c, e2: 0xaea896, v: 0x4a4840, h: 0x78725f, d: 3, bas: 0 },
  { b: R, b2: B, bn: 'mor beyaz', j: 0x3a3e44, p: 0x3a3e44, e1: 0x212428, e2: 0x5c626a, v: 0x26292e, h: 0x3a3e44, d: 4, bas: 1 },
  { b: P, b2: Z, bn: 'pembe siyah', j: 0x46502e, p: 0x6a5c40, v: 0x4a4230, h: 0x46502e, d: 0, bas: 0 },
  { b: B, b2: Z, bn: 'beyaz siyah', j: 0x6a4a2a, p: 0x6a4a2a, e1: 0x3a2816, e2: 0x94704a, v: 0x453422, h: 0x5a3e24, d: 1, bas: 2 },
  { b: T, b2: B, bn: 'turuncu beyaz', j: 0x47566a, p: 0x3a4656, e1: 0x2a3442, e2: 0x6e7e92, v: 0x2c3642, h: 0x3e4c5e, d: 5, bas: 1 },
  { b: Q, b2: B, bn: 'turkuaz beyaz', j: 0x7a6a4a, p: 0x5a5a3a, e1: 0x4e4430, e2: 0x9a8a64, v: 0x524a34, h: 0x3a2c22, d: 2, bas: 3 },
  // Konya'nın 120 kişilik savaşı otuz ekiptir
  { b: K, b2: B, bn: 'kırmızı beyaz', j: 0x5c6048, p: 0x3e4034, v: 0x2e3028, h: 0x4a4c3c, d: 0, bas: 1 },
  { b: M, b2: B, bn: 'mavi beyaz', j: 0x7e735a, p: 0x7e735a, e1: 0x564d3a, e2: 0xa0957a, v: 0x5a523e, h: 0x6e644c, d: 4, bas: 0 },
  { b: Y, b2: B, bn: 'yeşil beyaz', j: 0x33363a, p: 0x4c4636, v: 0x24262a, h: 0x33363a, d: 0, bas: 3 },
  { b: K, b2: S, bn: 'kırmızı sarı', j: 0x465238, p: 0x465238, e1: 0x28301e, e2: 0x6c7a56, v: 0x38402c, h: 0x465238, d: 3, bas: 2 },
  { b: M, b2: S, bn: 'mavi sarı', j: 0x5e5a50, p: 0x5e5a50, e1: 0x3a382f, e2: 0x86806f, v: 0x3c3a32, h: 0x54503f, d: 5, bas: 0 },
  { b: Y, b2: S, bn: 'yeşil sarı', j: 0x4a3a28, p: 0x32343a, v: 0x2a2620, h: 0x4a3a28, d: 0, bas: 1 },
  { b: R, b2: S, bn: 'mor sarı', j: 0x586470, p: 0x586470, e1: 0x36404a, e2: 0x808c98, v: 0x38424c, h: 0x4c5864, d: 1, bas: 3 },
  { b: S, b2: M, bn: 'sarı mavi', j: 0x6a6440, p: 0x6a6440, e1: 0x423e26, e2: 0x928a60, v: 0x4a4630, h: 0x5e5838, d: 2, bas: 2 },
  { b: T, b2: M, bn: 'turuncu mavi', j: 0x2a3230, p: 0x2a3230, e1: 0x181e1c, e2: 0x4a5652, v: 0x1c2220, h: 0x2a3230, d: 4, bas: 0 },
  { b: P, b2: B, bn: 'pembe beyaz', j: 0x76603e, p: 0x5a4c36, v: 0x4c402c, h: 0x665234, d: 0, bas: 1 }];
// 1 Oca: Konya savaşı 200 kişi, elli ekip: yirmi yeni bandaj, kıyafetler öncekilerden sırayla alınır
[[R, Z, 'mor siyah'], [S, B, 'sarı beyaz'], [K, M, 'kırmızı mavi'], [Y, M, 'yeşil mavi'], [B, M, 'beyaz mavi'], [K, Y, 'kırmızı yeşil'], [S, Y, 'sarı yeşil'], [T, Y, 'turuncu yeşil'], [B, K, 'beyaz kırmızı'], [M, K, 'mavi kırmızı'], [Y, K, 'yeşil kırmızı'], [S, K, 'sarı kırmızı'], [B, Y, 'beyaz yeşil'], [Q, S, 'turkuaz sarı'], [P, S, 'pembe sarı'], [T, S, 'turuncu sarı'], [R, Y, 'mor yeşil'], [Q, K, 'turkuaz kırmızı'], [P, M, 'pembe mavi'], [R, M, 'mor mavi']].forEach(([b, b2, bn], i) => EKIP.push({ ...EKIP[(i * 7 + 3) % 30], b, b2, bn }));
export const ekipNo = t => Number.isInteger(t) && t > 0 ? (t - 1) % EKIP.length + 1 : 1;
const css = c => '#' + c.toString(16).padStart(6, '0');
// ekip numarasının yanındaki renk işareti
export const bant = t => { const e = EKIP[ekipNo(t) - 1]; return e.b2 === undefined ? css(e.b) : `linear-gradient(${css(e.b)} 33%,${css(e.b2)} 33% 67%,${css(e.b)} 67%)`; };
export const bantAdi = t => EKIP[ekipNo(t) - 1].bn;

