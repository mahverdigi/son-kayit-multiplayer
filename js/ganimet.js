// Konya'nın yerine göre ganimeti: hangi yapıda ne bulunur. Bütün yeni yerler buradan çeker.
// [tür, ağırlık]. Yeni türler (işaret fişeği, dürbünler) tabloda durur; YENI_TUR kapatılırsa çekilmez.
export const YENI_TUR = true;
const YENI = new Set(['fisek', 'kn', 'd2', 'd4', 'd8']);
export const GANIMET = {
  saglik:   [['bandaj', 46], ['agri', 34], ['enerji', 20]],
  revir:    [['bandaj', 50], ['agri', 32], ['enerji', 12], ['maske', 6]],
  karakol:  [['pistol', 18], ['shotgun', 15], ['mermi', 36], ['yelek', 21], ['bandaj', 5], ['kn', 9], ['fisek', 4]],
  asker:    [['mermi', 30], ['keles', 9], ['piyade', 12], ['yelek', 14], ['bomba', 11], ['uz', 7], ['sus', 5], ['maske', 5], ['sniper', 4], ['bandaj', 5], ['kn', 7], ['d2', 6], ['d4', 4], ['fisek', 4]],
  silahlik: [['piyade', 18], ['keles', 14], ['sniper', 12], ['smg', 7], ['mermi', 22], ['uz', 13], ['sus', 10], ['yelek', 8], ['kn', 10], ['d4', 9], ['d8', 5]],
  cephane:  [['mermi', 46], ['bomba', 40], ['uz', 10], ['maske', 6], ['fisek', 7]],
  hangar:   [['mermi', 34], ['yelek', 16], ['maske', 14], ['bomba', 10], ['enerji', 12], ['uz', 9], ['fisek', 10]],
  mutfak:   [['enerji', 62], ['bandaj', 22], ['agri', 16]],
  gemi:     [['mermi', 32], ['bandaj', 18], ['enerji', 16], ['shotgun', 10], ['smg', 8], ['yelek', 8], ['pistol', 8], ['fisek', 12]],
  donanma:  [['mermi', 32], ['piyade', 12], ['yelek', 16], ['bomba', 12], ['maske', 8], ['sniper', 6], ['sus', 8], ['bandaj', 6], ['d4', 6], ['fisek', 8]],
  santiye:  [['mermi', 34], ['enerji', 22], ['bandaj', 18], ['yelek', 10], ['pistol', 8], ['shotgun', 4], ['bomba', 4]],
  depo:     [['mermi', 36], ['bandaj', 18], ['enerji', 16], ['bomba', 8], ['shotgun', 8], ['pistol', 8], ['uz', 6]],
  siper:    [['mermi', 42], ['bomba', 18], ['bandaj', 16], ['keles', 8], ['piyade', 6], ['sniper', 4], ['maske', 6], ['fisek', 6]],
};
// r: 0..1 veren zar. Kapalı türler sayılmaz, yerlerini ötekiler doldurur.
export function cek(tablo, r) {
  const l = GANIMET[tablo].filter(q => YENI_TUR || !YENI.has(q[0])); let s = 0; for (const q of l) s += q[1]; s *= r(); for (const q of l) if ((s -= q[1]) <= 0) return q[0]; return l[0][0];
}
