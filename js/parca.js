// Konuşmayı hazır ses parçalarına ayırır: yön ve mesafe ayrı kayıttır, cümlenin kalanı tek parça.
const Y = 'kuzeydoğu|kuzeybatı|güneydoğu|güneybatı|kuzey|güney|doğu|batı', YI = 'kuzeyinde|kuzeydoğunda|doğunda|güneydoğunda|güneyinde|güneybatında|batında|kuzeybatında';
const AY = new RegExp(`((?:(?:^|\\s)(?:${Y})(?:deki|daki)(?=\\s)|(?:^|\\s)(?:${Y}) yön(?:ünde|üne)(?=[\\s,.!?]|$)[,.!]?|(?:^|\\s)(?:${Y}) tarafında(?=[\\s,.!?]|$)[,.!]?|(?:^|\\s)(?:${YI})(?=[\\s,.]|$)[,.]?|(?:yaklaşık )?\\d+ metre(?=[\\s,.!?]|$)[,.!]?))`, 'iu');
export const parcala = t => { const c = t.split(AY).map(s => s.trim()).filter(s => /[\p{L}\d]/u.test(s)); return c.length ? c : [t]; };
export const anahtar = s => s.toLocaleLowerCase('tr').replace(/[’'‘]/g, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
// kim hangi sesle konuşur
export const SES = { Merkez: 'm', Turna: 't', Kumru: 'r', 'Hatice Öğretmen': 'h', 'Dursun Amca': 'u', 'Muhtar İlhan': 'i', Vedat: 'v', Sen: 'b', Kerem: 'k', Aslı: 'a', Demir: 'd', Sarp: 'k', Yağız: 'b', Kaan: 't', kamyon: 't', Şüpheli: 'v', 'Karşı takım': 'i' };
export const TEMIZ = new Set(['kamyon', 'Kaan', 'Şüpheli', 'Karşı takım', 'Hatice Öğretmen', 'Dursun Amca', 'Muhtar İlhan', 'Vedat']); // telsizden değil, yanında konuşur
