// Konya bölgesi: düşman yerleri ve görev zinciri. Yalnız metin ve yer bilgisi; işleyişi acik.js yürütür.
// Yerler harita çiziminin pikselidir (1536x1024, bir piksel 5,7 metre). Adımlar Deşdiğin ile aynı, ek olarak: konvoy (yoldaki aracı durdur)
// 'al', 'coz' ve 'hedef' adımları verilen yere en yakın, içine girilen yapıya kurulur.

// ---- düşman yerleri: ad, x, y, yarıçap (m), kişi, keskin nişancı
export const KAMP = [
  ['Yenişehir Karakolu', 550, 691, 55, 5, 0], ['Karatay Karakolu', 1068, 483, 55, 5, 0],
  ['Nizamiye 1', 470, 262, 70, 7, 1], ['Nizamiye 2', 1057, 262, 70, 7, 1],
  ['Batı koğuşları', 430, 208, 130, 8, 1], ['Karargâh', 664, 130, 120, 11, 1], ['Hangarlar', 612, 196, 110, 8, 1], ['Doğu birliği', 965, 180, 130, 8, 1], ['Radar', 1048, 114, 80, 6, 1],
  ['F Tipi Hapishane', 990, 752, 150, 13, 2], ['Sanayi Bölgesi', 250, 570, 170, 11, 1], ['Liman', 222, 928, 170, 11, 1], ['Petrol Tesisi', 1225, 455, 150, 9, 1], ['Termik Santral', 1265, 582, 160, 10, 1], ['Askeri Depo', 1205, 335, 140, 9, 1],
  ['Orman Kampı', 280, 365, 90, 7, 1], ['Üniversite Kampüsü', 590, 365, 130, 6, 0],
  ['Taşlık Köyü', 195, 862, 110, 6, 0], ['Gölbaşı Yerleşimi', 505, 838, 110, 5, 0], ['Karadağ Köyü', 1035, 910, 120, 7, 1], ['Göl Yolu Evleri', 750, 790, 100, 5, 0],
  ['Selçuk Mahallesi', 460, 455, 120, 7, 0], ['Meram Mahallesi', 600, 545, 110, 6, 0], ['Karatay Mahallesi', 985, 520, 130, 8, 1], ['Yenişehir Mahallesi', 640, 700, 120, 6, 0], ['Selçuklu Mahallesi', 913, 350, 120, 6, 0],
  ['Alaaddin Tepesi', 768, 490, 120, 6, 1], ['Mavigöl Barajı', 555, 915, 100, 5, 1], ['Büyük Köprü 1', 435, 592, 60, 4, 0], ['Büyük Köprü 2', 842, 598, 60, 4, 0], ['Selçuklu Sağlık Ocağı', 1018, 442, 60, 4, 0],
  ['Hava Üssü', 640, 240, 150, 10, 1], ['Kışla', 732, 208, 130, 9, 1], ['Tank Parkı', 935, 238, 130, 8, 1], ['Cephanelik', 812, 147, 80, 6, 1], ['Şantiye', 1105, 445, 50, 5, 1], ['Tren İstasyonu', 822, 675, 75, 6, 1], ['Hurdalık', 205, 503, 48, 5, 0], ['Kontrol Noktası', 1062, 320, 45, 5, 1], ['Siperler', 862, 485, 55, 6, 1], ['Yıkık Mahalle', 364, 641, 60, 6, 1],
];
const Y = ad => KAMP.findIndex(k => k[0] === ad);
// devriye araçlarının ana yolları: yol sırası ve araç türü
export const DEVRIYE = [[0, 'taktik'], [1, 'jip'], [2, 'kamyonet'], [3, 'jip'], [7, 'taktik'], [9, 'kamyonet'], [16, 'jip'], [17, 'kamyonet']];

export const KKIM = { N: 'Doktor Nurcan', S: 'Sait Usta', D: 'Komiser Adem', Z: 'Sarraf' };

export const KGOREV = [
  { ad: 'Cuma', ozet: 'Yenişehir Karakolu’nu geri al', adim: [
    { t: 'git', p: [550, 700], r: 70, o: 'Yenişehir Karakolu’na git', s: ['M: Deşdiğin’deki kâğıtta bir şehir adı vardı. Konya. Silahlar bu cuma buraya iniyor.', 'R: Haritayı aç, ineceğin yere dokun. Nereyi seçersen seni oraya bırakırım.', 'M: İlk iş Yenişehir Karakolu. {y} yönünde, {m} metre.'] },
    { t: 'temizle', y: Y('Yenişehir Karakolu'), o: 'Karakolu ele geçir', s: ['M: Karakolu onlar tutuyor. Kapıya koşma, önce çevresini dolaş.'], f: ['B: Karakol bizde.'] },
    { t: 'al', p: [550, 691], b: 'Telsiz kodlarını al', sn: 1.5, o: 'Karakolda telsiz kodlarını bul', s: ['M: Haberleşmeyi kendi kodlarıyla yapıyorlar. Masaların üstüne bak.'], f: ['B: Kodlar bende. Aynı isim sürekli geçiyor. Sarraf.', 'M: Bu adı ilk kez duyuyoruz. Şehirde onu tanıyan biri var.'] } ] },
  { ad: 'Doktor', ozet: 'Doktor Nurcan’ı kurtar', adim: [
    { t: 'git', p: [634, 560], r: 60, o: 'Meram’daki sağlık ocağına git', s: ['M: Meram’daki sağlık ocağında bir doktoru tutuyorlar. {y} yönünde, {m} metre.', 'M: Yol uzunsa haritadan Kumru’yu çağır ya da bir araç bul.'] },
    { t: 'coz', p: [634, 553], ad: 'Doktor Nurcan', b: 'İpleri çöz', o: 'Doktoru bul', s: ['M: Doktor içeride. Sessiz gir, camların önünden geçme.'], f: ['N: Üç gündür yaralılarını bana diktiriyorlar. Adım Nurcan.', 'N: Hepsi aynı yerden geliyor. Ayakkabıları kömür tozu içinde.'] },
    { t: 'konus', o: 'Doktoru dinle', s: ['N: Sanayi bölgesinde bir ustabaşı vardı, Sait Usta. Onlara çalışmayı reddetti, götürdüler.', 'M: Sanayiden başlıyoruz. Doktor Hanım, siz kapıyı kilitleyin.'] } ] },
  { ad: 'Kömür tozu', ozet: 'Sanayideki silah atölyesini yok et', adim: [
    { t: 'arac', o: 'Bir araca bin', s: ['M: Sanayi nehrin batısında. Yolda bırakılmış bir araç bul.'], f: ['M: Yolda devriye araçları dolaşıyor. Farlarını görürsen yoldan çık.'] },
    { t: 'git', p: [262, 575], r: 120, o: 'Sanayi Bölgesi’ne git', s: ['M: Sanayi {y} yönünde, {m} metre.'] },
    { t: 'temizle', y: Y('Sanayi Bölgesi'), o: 'Sanayiyi ele geçir', s: ['M: Konteynerlerin arası dar. Yüksekte bir nişancı olabilir.'], f: ['B: Atölye temiz.'] },
    { t: 'al', p: [250, 572], b: 'İş defterini al', sn: 1.5, o: 'Atölyede iş defterini bul', f: ['B: Kamyon kasalarına gizli bölme yapmışlar. On iki kamyon.', 'B: Son sayfada Sait Usta’nın yazısı var. “Karadağ’a götürüyorlar.”'] },
    { t: 'patlat', p: [246, 566], b: 'Patlayıcıyı yerleştir', o: 'Atölyeye patlayıcı koy', s: ['M: Tezgâhları bırakma. Patlayıcıyı kur ve uzaklaş.'], f: ['R: Dumanı havadan gördüm. Güzel iş.'] } ] },
  { ad: 'Köprübaşı', ozet: 'Batı yolunu kapat', adim: [
    { t: 'temizle', y: Y('Büyük Köprü 1'), o: 'Büyük Köprü’deki nöbeti dağıt', s: ['M: Kamyonların hepsi Büyük Köprü’den geçiyor. {y} yönünde, {m} metre.'] },
    { t: 'konvoy', p: [430, 590], tip: 'kamyonet', o: 'Silah taşıyan kamyoneti durdur', s: ['M: Köprüye bir kamyonet yaklaşıyor. Lastiğine, motoruna, neresine denk gelirse. Geçirme.'], f: ['B: Kamyonet durdu, içindekiler etkisiz.', 'M: Kasasındaki irsaliyede liman damgası var.'] },
    { t: 'dayan', p: [437, 590], sn: 55, her: 17, n: 3, r: 26, o: 'Köprübaşını tut', s: ['M: Yolun kapandığını anladılar, geliyorlar. Köprü korkuluklarını siper al!'], f: ['M: Çekildiler. Batı yolu kapalı.'] } ] },
  { ad: 'Liman', ozet: 'Silah sevkiyatını denizden kes', adim: [
    { t: 'git', p: [225, 915], r: 120, o: 'Limana git', s: ['M: Liman {y} yönünde, {m} metre. Taşlık Köyü’nün içinden geçme, orada da adamları var.'] },
    { t: 'temizle', y: Y('Liman'), o: 'Limanı ele geçir', s: ['M: Konteyner yığınlarının üstüne bak. Köşeleri tek tek al.'], f: ['B: Liman bizde.'] },
    { t: 'al', p: [222, 918], b: 'Yük belgesini al', sn: 1.5, o: 'Limanda yük belgesini bul', f: ['B: Üç gemi boşaltmış. Hepsi askeri depoya gitmiş.', 'M: Boşaltılan üssü kendilerine merkez yapmışlar. Demek Sarraf orada.'] },
    { t: 'patlat', p: [212, 945], b: 'Patlayıcıyı yerleştir', o: 'Mühimmat konteynerine patlayıcı koy', s: ['M: Kalan mühimmat rıhtıma yakın. Hepsini havaya uçur.'], f: ['M: Denizden gelen yol kapandı.'] } ] },
  { ad: 'Sait Usta', ozet: 'Karadağ Köyü’ndeki rehineyi kurtar', adim: [
    { t: 'git', p: [1035, 895], r: 110, o: 'Karadağ Köyü’ne git', s: ['M: Köy {y} yönünde, {m} metre. Yamacın altında, girişi açık arazi.', 'R: Köyün üstüne kadar götürürüm ama inerken bizi görürler. Uzağa in.'] },
    { t: 'temizle', y: Y('Karadağ Köyü'), o: 'Köyü silahlılardan temizle', s: ['M: Evlerin bazıları dolu. Kapıdan girmeden önce dinle.'], f: ['B: Köyde silahlı kalmadı.'] },
    { t: 'coz', p: [1035, 910], ad: 'Sait Usta', b: 'İpleri çöz', o: 'Sait Usta’yı bul', f: ['S: Kasaları ben kaynatmadım. Yanlış kaynattım. İlk çukurda dağılır.', 'S: Hapishanede bir komiser var, Adem. Sarraf’ın yüzünü gören tek kişi.'] } ] },
  { ad: 'Yakıt', ozet: 'Petrol tesisini kapat', adim: [
    { t: 'git', p: [1212, 462], r: 120, o: 'Petrol Tesisi’ne git', s: ['M: Hapishaneye girmeden önce yakıtlarını keseceğiz. Tesis {y} yönünde, {m} metre.'] },
    { t: 'temizle', y: Y('Petrol Tesisi'), o: 'Tesisi ele geçir', s: ['M: Tankların arasında açık ateş etme derdim ama dinlemezsin.'] },
    { t: 'patlat', p: [1226, 452], b: 'Patlayıcıyı yerleştir', o: 'Pompa istasyonuna patlayıcı koy', f: ['M: Yakıt kesildi. Araçları iki güne kalmaz durur.'] },
    { t: 'dayan', p: [1200, 462], sn: 60, her: 17, n: 3, r: 30, o: 'Takviyeyi karşıla', s: ['M: Santralden takviye çıktı. Yolu gören bir yere geç!'], f: ['M: Hepsi bu kadar. Mermini say.'] } ] },
  { ad: 'Karartma', ozet: 'Santralin kumandasını ele geçir', adim: [
    { t: 'git', p: [1250, 590], r: 120, o: 'Termik Santral’e git', s: ['M: Santral {y} yönünde, {m} metre. Bacaları her yerden görürsün.'] },
    { t: 'temizle', y: Y('Termik Santral'), o: 'Santrali ele geçir' },
    { t: 'al', p: [1265, 585], b: 'Kumanda anahtarını al', sn: 2, o: 'Kumanda anahtarını bul', s: ['M: Hapishanenin elektriği buradan gidiyor. Kumanda anahtarını al.'], f: ['B: Anahtar bende.', 'M: Sen kapıya vardığında ışıklarını söndüreceğiz.'] } ] },
  { ad: 'F Tipi', ozet: 'Hapishaneden Komiser Adem’i çıkar', adim: [
    { t: 'git', p: [1022, 690], r: 90, o: 'Hapishanenin kuzey kapısına yaklaş', s: ['M: Hapishane {y} yönünde, {m} metre. Kulelerde nişancı var, düz yaklaşma.'] },
    { t: 'temizle', y: Y('F Tipi Hapishane'), o: 'Hapishaneyi ele geçir', s: ['M: Işıklar gitti. Şimdi!'], f: ['B: Avlu temiz.'] },
    { t: 'coz', p: [975, 746], ad: 'Komiser Adem', b: 'Kelepçeyi aç', o: 'Komiseri koğuşlarda bul', f: ['D: Geç geldiniz ama iyi geldiniz.', 'D: Sarraf dediğiniz adam bir kuyumcu değil. Üssün eski levazım şefi. Her kapının anahtarı onda.'] },
    { t: 'konus', o: 'Komiseri dinle', s: ['D: Şehirdeki devriyeleri Alaaddin Tepesi’nden yönetiyorlar. Oradan her yeri görürler.', 'M: O zaman önce tepeyi alıyoruz.'] } ] },
  { ad: 'Alaaddin', ozet: 'Şehrin tepesini al', adim: [
    { t: 'temizle', y: Y('Alaaddin Tepesi'), o: 'Alaaddin Tepesi’ni ele geçir', s: ['M: Tepe {y} yönünde, {m} metre. Ağaçlar seni gizler, onları da.'], f: ['B: Tepe bizde. Bütün şehir ayağımın altında.'] },
    { t: 'gozle', p: [1048, 114], o: 'Dürbünle kuzeydeki radara bak', s: ['M: Dürbünü çıkar. {y} yönünde, üssün içinde beyaz bir küre ara.'], f: ['B: Görüyorum. Yanında iki uzun direk var.', 'M: Radar ayakta kaldıkça Kumru üsse yaklaşamaz.'] },
    { t: 'dayan', p: [768, 478], sn: 60, her: 16, n: 4, r: 40, o: 'Tepeyi tut', s: ['M: Mahallelerden sana doğru geliyorlar. Yukarıda kal!'], f: ['M: Şehir nefes aldı. Şimdi sıra üste.'] } ] },
  { ad: 'Askeri depo', ozet: 'Cephaneliği ele geçir', adim: [
    { t: 'git', p: [1190, 345], r: 120, o: 'Askeri Depo’ya git', s: ['M: Depo {y} yönünde, {m} metre. Üssün bütün mermisi orada.'] },
    { t: 'temizle', y: Y('Askeri Depo'), o: 'Depoyu ele geçir', f: ['B: Raflar tepeleme dolu.'] },
    { t: 'al', p: [1203, 338], b: 'Üs planını al', sn: 2, o: 'Depoda üs planını bul', f: ['B: Karargâh üssün kuzeyinde. Doğudaki nizamiye daha zayıf.'] },
    { t: 'patlat', p: [1205, 334], b: 'Patlayıcıyı yerleştir', o: 'Cephaneliğe patlayıcı koy', s: ['M: Alacağını al, kalanını yak.'], f: ['M: Camlar burada bile titredi.'] } ] },
  { ad: 'Radar', ozet: 'Üssün gözünü kör et', adim: [
    { t: 'temizle', y: Y('Nizamiye 2'), o: 'Doğu nizamiyesini aç', s: ['M: Nizamiye 2, {y} yönünde, {m} metre. Kuledekini en başta indir.'], f: ['B: Kapı açık.'] },
    { t: 'temizle', y: Y('Radar'), o: 'Radarı ele geçir', s: ['M: Radar {y} yönünde, {m} metre.'] },
    { t: 'patlat', p: [1046, 118], b: 'Patlayıcıyı yerleştir', o: 'Radarın ayağına patlayıcı koy', f: ['R: Ekranım temiz. Artık istediğin yere inerim.'] } ] },
  { ad: 'Karargâh', ozet: 'Sarraf’ı yakala', adim: [
    { t: 'git', p: [664, 150], r: 110, o: 'Karargâha yaklaş', s: ['M: Karargâh {y} yönünde, {m} metre. İçeride en iyi adamları var.'] },
    { t: 'temizle', y: Y('Karargâh'), o: 'Karargâhı ele geçir', s: ['Z: Deşdiğin’de durmalıydınız. Burası vadi değil.'] },
    { t: 'hedef', p: [665, 122], ad: 'Sarraf', k: 'keles', o: 'Sarraf’ı bul', s: ['B: Kapıları saydım. Hepsi bizde.'], teslim: ['Z: Anahtarlar cebimde. Hepsini al.', 'M: Sağ yakalandı. Mahkemede çok kapı açacak.'], vur: ['M: Sarraf etkisiz. Anahtarlarını al.'] },
    { t: 'al', p: [672, 133], b: 'Sevkiyat listesini al', sn: 2, o: 'Sevkiyat listesini al', f: ['B: Cuma günü yola çıkacak on iki kamyonun yeri burada.', 'M: Hepsini durduruyoruz. Şimdi çık oradan.'] } ] },
  { ad: 'Kumru', ozet: 'Pistten ayrıl', son: 1, adim: [
    { t: 'git', p: [702, 240], r: 22, o: 'Üssün pistine git', s: ['R: Yoldayım. Pist {y} yönünde, {m} metre.', 'M: Geri kalan herkes üstüne gelecek.'] },
    { t: 'dayan', p: [702, 238], sn: 90, her: 17, n: 4, r: 34, o: 'Kumru gelene kadar pisti tut', s: ['M: Bir buçuk dakika. Pisti bırakma!'], f: ['R: Işığını görüyorum. İniyorum!'] },
    { t: 'konus', o: 'Telsizi dinle', s: ['M: Cuma geçti. Hiçbir kamyon yola çıkmadı.', 'N: Bugün ilk kez kurşun yarası dikmedim. Sağ olun.', 'S: Kaynakları söktüm, demirleri kapı yaptım.', 'M: Kartal, bölgede dağılmış gruplar var. Kalırsan sana iş bulurum.'] } ] },
];

// zincir bitince: Merkez’in yolladığı kısa işler
export const KYAN = [
  { ad: 'Yer değiştirenler', t: 'temizle', o: 'Bölgeyi yeniden temizle', s: ['M: Eski yerlerine dönmüşler. {y} yönünde, {m} metre.'], f: ['M: Bölge temiz.'] },
  { ad: 'Yol kesme', t: 'konvoy', tip: 'taktik', o: 'Devriye aracını durdur', s: ['M: Yolda silahlı bir araç dolaşıyor. {y} yönünde, {m} metre.'], f: ['M: Yol açıldı.'] },
  { ad: 'Kayıp çanta', t: 'al', b: 'Çantayı al', sn: 1.5, o: 'Kuryenin çantasını bul', s: ['M: Bir kurye çantasını bir eve saklamış. {y} yönünde, {m} metre.'], f: ['B: Çanta bende.', 'M: İçindekileri çözüyoruz, eline sağlık.'] },
  { ad: 'Pusu', t: 'grup', o: 'Yol kesen grubu dağıt', s: ['M: Yolu kesmişler. {y} yönünde, {m} metre.'], f: ['M: Yol açıldı.'] },
];
