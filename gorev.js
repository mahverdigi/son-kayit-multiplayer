// Deşdiğin görev zinciri. Yalnız metin ve yer bilgisi; işleyişi acik.js yürütür.
// Konuşma: 'M: söz'. {de} yerine "kuzeybatıdaki", {y} yerine "kuzeybatı", {m} yerine metre gelir; söylendiği anda oyuncunun yerine göre hesaplanır.
// Adımlar: git, al, temizle (yer sırası), gozle (dürbünle bak), dayan, mayin, coz, hedef, patlat, arac, konus
export const KIM = { M: 'Merkez', T: 'Turna', H: 'Hatice Öğretmen', U: 'Dursun Amca', I: 'Muhtar İlhan', V: 'Vedat', R: 'Kumru', B: 'Sen', K: 'Kerem', A: 'Aslı' };
export const GOREV = [
  { ad: 'Haritadan silinen yer', ozet: 'Karakolda ne olduğunu öğren', adim: [
    { t: 'git', p: [-4, 74], r: 9, o: 'Terk edilmiş karakola yaklaş', s: ['T: Pilotunuz Turna. İndiğiniz yer Deşdiğin. Yolu üç yıldır kapalı, haritada adı bile silik.', 'M: Vadiyi silahlı bir örgüt tutuyor. Köylü susuyor, karakoldan altı aydır ses yok.', 'M: Pusulanı çıkar. {de} karakola git, yaklaşık {m} metre.'] },
    { t: 'temizle', y: 3, o: 'Karakolu ele geçir', s: ['M: İçeride silahlılar var. Önce dürbünle say, sonra gir.'], f: ['B: Karakol bizde.'] },
    { t: 'al', p: [-17.4, 79.5], b: 'Nöbet defterini al', sn: 1.5, o: 'Nöbet defterini bul', s: ['M: Nöbet defterini bul. İlk odadaki masada olmalı, {y} tarafında.'], f: ['B: Son sayfada tek cümle var. “Bizi içeriden biri sattı.”', 'M: Karakolu üs yapıyoruz. Yaralanırsan buraya dön.'] } ] },
  { ad: 'Susan kasaba', ozet: 'Kasabada kimin konuşacağını bul', adim: [
    { t: 'git', p: [12, 11], r: 8, o: 'Sağlık ocağının önüne git', s: ['M: Sıradaki yer kasaba. Sağlık ocağı {y} yönünde, {m} metre.', 'M: Ana cadde açık hedef. Duvar diplerinden yürü.'] },
    { t: 'al', p: [10.2, -8.7], b: 'Hasta kayıtlarını al', sn: 1.5, o: 'Sağlık ocağında kayıtları ara', s: ['M: Kayıtlar arka odada. Kimleri tedavi etmişler, bilelim.'], f: ['B: Hepsi kurşun yarası. Hiçbirinin adı yazmıyor, yanlarında bir mühür var.', 'M: Belediyenin mührü olabilir. Karşılaştıralım.'] },
    { t: 'al', p: [28.4, 37.3], b: 'Belediye mührünü al', sn: 1.5, o: 'Belediyede mührü bul', s: ['M: Belediye {y} yönünde, {m} metre. Arka odalara bak.'], f: ['B: Mühür aynı. Muhtar İlhan imzalamış.', 'M: Demek yaralılarını kasabada saklıyorlar. Dikkat, sokakta hareket var!'] },
    { t: 'dayan', p: [30, 32], sn: 55, her: 17, n: 3, o: 'Belediyeyi tut', s: ['M: Üstüne geliyorlar. Binadan çıkma, kapıları gözle!'], f: ['M: Çekildiler. İyi iş.'] } ] },
  { ad: 'Kıraathanedeki adam', ozet: 'Dursun Amca’yı kurtar', adim: [
    { t: 'coz', p: [-41, 3], ad: 'Dursun Amca', b: 'İpleri çöz', o: 'Kıraathanedeki rehineyi bul', s: ['M: Telsizde birini sorguya çektiklerini duyduk. Yaşlı bir adam.', 'M: {de} kıraathanede tutuyorlar, {m} metre. Sessiz yaklaş.'], f: ['U: Evladım, siz geç kaldınız ama yine de hoş geldiniz.', 'U: Ben kırk yıl bu kasabanın bekçisiydim. Her taşını bilirim.'] },
    { t: 'konus', o: 'Dursun Amca’yı dinle', s: ['U: Taş köye giden yolu mayınladılar. Öğretmenle çocuklar orada kaldı.', 'U: Batıya giden yolda üç tane var. Toprağın kabardığı yere basma.', 'M: Dursun Amca, sen buradan çıkma. Yolu biz açarız.'] } ] },
  { ad: 'Batı yolu', ozet: 'Taş köy yolundaki mayınları sök', adim: [
    { t: 'mayin', l: [0, 1, 2], o: 'Batı yolundaki üç mayını sök', s: ['M: Yol {y} yönünde, ilk mayın {m} metre ileride.', 'M: Yaklaşınca çömel, elini ağır tut. Araçla geçmeye kalkma.'], f: ['B: Yol temiz.', 'M: Artık bu yolu araçla da geçebilirsin.'] },
    { t: 'git', p: [-86, 30], r: 9, o: 'Taş köye gir', s: ['M: Taş köy {y} yönünde, {m} metre. Dürbünle evlerin damlarına bak.'] } ] },
  { ad: 'Taş köy', ozet: 'Öğretmeni kurtar', adim: [
    { t: 'temizle', y: 2, o: 'Köyü silahlılardan temizle', s: ['M: Evlerin arası dar. Köşeleri tek tek al.'], f: ['B: Köyde silahlı kalmadı.'] },
    { t: 'coz', p: [-98, 35], ad: 'Hatice Öğretmen', b: 'İpleri çöz', o: 'Öğretmeni bul', s: ['M: Öğretmeni {de} evde tutuyorlar.'], f: ['H: Çocuklar iyi. Bodrumda, ses çıkarmıyorlar.', 'H: Kamyonlar her gece sanayiye gidiyor. Çocuklar farlarını saydı, on bir araç.'] },
    { t: 'al', p: [-99.6, 52.9], b: 'Çocukların defterini al', sn: 1.5, o: 'Sayım defterini al', s: ['H: Saydıklarını bir deftere yazdılar. {de} evde, masanın üstünde.'], f: ['B: Plakalar, saatler, hepsi burada. Bu çocuklar bizden iyi çalışmış.', 'M: Hepsi Depo 1’e gidiyor.'] } ] },
  { ad: 'Depo 1', ozet: 'Silah deposunu havaya uçur', adim: [
    { t: 'arac', o: 'Bir araca bin', s: ['M: Sanayi vadinin doğusunda. Yürüme, yolda bırakılmış bir araç bul.'], f: ['B: Çalıştı.', 'M: Yolda kal. Tarlalarda da mayın olabilir.'] },
    { t: 'git', p: [66, 18], r: 12, o: 'Sanayiye git', s: ['M: Sanayi {y} yönünde, {m} metre.'] },
    { t: 'temizle', y: 1, o: 'Sanayiyi ele geçir', s: ['M: Depoların arasında nöbetçiler var. Yüksekten de bakıyor olabilirler.'] },
    { t: 'al', p: [95, 11.5], b: 'Sevkiyat listesini al', sn: 1.5, o: 'Depo 1’de listeyi bul', s: ['M: Depo 1’in doğu ucundaki bölmeye bak, {m} metre.'], f: ['B: Silahlar iki mağaraya dağıtılmış. Yerleri yazmıyor.'] },
    { t: 'patlat', p: [84, 8], b: 'Patlayıcıyı yerleştir', o: 'Depoya patlayıcı koy', s: ['M: Kalanı bırakma. Patlayıcıyı sandıkların arasına koy ve uzaklaş.'], f: ['T: Turna’dan Kartal’a. Dumanı buradan gördüm, elinize sağlık.'] } ] },
  { ad: 'Radyo tepesi', ozet: 'Mağaraların yerini öğren', adim: [
    { t: 'git', p: [62, -64], r: 9, o: 'Radyo tepesine çık', s: ['M: Telsizlerini tepedeki direkten yürütüyorlar. {y} yönünde, {m} metre.', 'M: Yokuş yukarı çıplak arazi. Kayaların arkasından ilerle.'] },
    { t: 'temizle', y: 4, o: 'Tepeyi ele geçir' },
    { t: 'al', p: [64.6, -83.7], b: 'Telsiz kayıtlarını al', sn: 2, o: 'Telsiz kayıtlarını al', s: ['M: Kayıt cihazı binanın içinde.'], f: ['B: Sürekli iki yerden söz ediyorlar. Biri kuzeybatıda, biri güneydoğuda.', 'M: Mağaralar. Tepeden dürbünle doğrulayabilir misin?'] },
    { t: 'gozle', p: [-70, -60], o: 'Dürbünle batıdaki yamaca bak', s: ['M: Birinci yer vadinin karşı yamacında, {y} yönünde. Dürbünü çıkar, taş örülü bir giriş ara.'], f: ['B: Görüyorum. Ağzı taşla örülü, önünde kum torbaları var.'] },
    { t: 'gozle', p: [66, 72], o: 'Dürbünle güneye bak', s: ['M: İkincisi tam güneyinde, vadinin öbür ucunda.'], f: ['B: O da orada. İki giriş, iki mağara.', 'M: Haritana işledim. Baskını birlikte planlayacağız.'] } ] },
  { ad: 'Taş ocağı', ozet: 'Patlayıcının kaynağını kes', adim: [
    { t: 'git', p: [2, -72], r: 9, o: 'Taş ocağına in', s: ['M: Mağaraya girmeden önce arkanı temizle. Taş ocağı {y} yönünde, {m} metre.'] },
    { t: 'temizle', y: 5, o: 'Ocağı ele geçir', s: ['M: Ocağın içi çukur. Kenardan bak, sonra in.'] },
    { t: 'al', p: [-17.6, -95.7], b: 'Patlayıcı kayıtlarını al', sn: 1.5, o: 'Barakadaki kayıtları al', s: ['M: Baraka {y} yönünde.'], f: ['B: Yirmi sandık dinamit. On ikisi mağarada, sekizi teslim edilecekmiş.', 'B: Teslim yeri yazıyor. Şehir. Bu cuma.', 'M: O zaman cumaya kadar vaktimiz var.'] },
    { t: 'malzeme', p: [-11, -92], n: 3, o: 'Barakadaki depodan malzeme al', s: ['M: Barakanın ön odası cephanelik olmuş. İşine yarayanı al, kalanı onlara kalmasın.'], f: ['B: Çantalar dolu.'] },
    { t: 'dayan', p: [2, -80], sn: 60, her: 18, n: 3, o: 'Ocağı tut', s: ['M: Seni duydular. Kayaların arkasına geç, geliyorlar!'], f: ['M: Durdular. Mermini say, yola çık.'] } ] },
  { ad: 'Turna', ozet: 'Düşen helikoptere ulaş', dus: [-42, -30], adim: [
    { t: 'konus', o: 'Telsizi dinle', s: ['T: Merkez, vadinin üstündeyim. Size mermi ve sıhhiye getiriyorum.', 'T: Yerden ateş alıyorum. Kuyruk gitti, tutamıyorum.', 'T: Kartal, şu tarafa… Kızıma söyleyin, bu sefer geç kalacağım.', 'M: Turna! Turna, cevap ver!'] },
    { t: 'git', p: [-42, -26], r: 7, o: 'Düştüğü yere ulaş', s: ['M: Duman {y} yönünde, {m} metre. Yaşıyorsa ona ilk sen ulaşmalısın.'] },
    { t: 'al', p: [-40.6, -27.6], b: 'Künyesini al', sn: 2.5, o: 'Turna’nın yanına git', f: ['B: Merkez. Turna şehit.', 'M: …', 'M: Künyesini yanında getir. Onu burada bırakmayacağız.'] },
    { t: 'dayan', p: [-40, -26], sn: 65, her: 17, n: 4, o: 'Enkazı koru', s: ['M: Enkaza doğru geliyorlar. Yaklaştırma!'], f: ['R: Kartal, ben Kumru. Turna’nın yerine ben uçuyorum. Bir daha inerken sizi yalnız bırakmam.', 'M: Hesabını mağarada soracağız.'] } ] },
  { ad: 'Kuzey mağarası', ozet: 'Birinci mağaraya baskın yap', adim: [
    { t: 'git', p: [-69, -52], r: 8, o: 'Mağaranın ağzına yaklaş', s: ['M: İstihbarat tamam. Mağara {y} yönünde, {m} metre.', 'M: İki girişi var. Birinden sis at, ötekinden gir.'] },
    { t: 'temizle', y: 6, o: 'Mağarayı ele geçir', s: ['M: İçeride telsiz çekmeyebilir. Lambaların altından geçme.'], f: ['B: Mağara temiz.'] },
    { t: 'al', p: [-74.2, -82.9], b: 'Belgeleri al', sn: 2, o: 'Büyük odadaki belgeleri al', s: ['M: Büyük odadaki masaya bak.'], f: ['B: Emirleri Vedat diye biri veriyor. Yanında bir not var, muhtarın el yazısı.', 'B: Karakolu o satmış. Turna’nın uçuş saatini de o vermiş.'] },
    { t: 'patlat', p: [-68, -79], b: 'Patlayıcıyı yerleştir', o: 'Cephaneliğe patlayıcı koy', s: ['M: Dinamitin yanına kur ve dışarı çık. Bekleme.'], f: ['M: Yamaç sarsıldı, buradan duyduk. Bir mağara kaldı.'] } ] },
  { ad: 'Muhtar', ozet: 'Kasabayı satan adamı yakala', adim: [
    { t: 'hedef', p: [35, 33], ad: 'Muhtar İlhan', k: 'pistol', o: 'Muhtarı belediyede bul', s: ['M: Muhtar kaçmaya hazırlanıyor. Belediyede, {y} yönünde, {m} metre.', 'M: Sağ yakalarsan Vedat’ın yerini söyler. Gerisi sana kalmış.'], teslim: ['I: Ateş etme! Vedat doğu mağarasında. Teslimat bu gece.', 'M: Kelepçele, bırak orada kalsın. Hesabını mahkemede verecek.'], vur: ['M: Muhtar öldü. Cebindeki telefonda tek arama var, doğu mağarasından.'] },
    { t: 'konus', o: 'Hazırlan', s: ['U: Evladım, oranın kuzey duvarı incedir. Çocukken oradan üşürdük.', 'H: Çocuklar size bir resim çizdi. Dönünce veririm, dönün yeter.'] } ] },
  { ad: 'Doğu mağarası', ozet: 'Vedat’ı bul', adim: [
    { t: 'git', p: [59, 68], r: 8, o: 'Doğu mağarasının ağzına git', s: ['M: Son mağara {y} yönünde, {m} metre. Yol mayınlı, gözün yerde olsun.'] },
    { t: 'temizle', y: 7, o: 'Mağarayı ele geçir', s: ['M: Dönüşü olmayan yere geldik. Yavaş ve sessiz.'] },
    { t: 'hedef', p: [87.5, 81.5], ad: 'Vedat', k: 'smg', o: 'Vedat’ı arka odada bul', s: ['V: Üç yıl kimse gelmedi. Şimdi mi aklınıza düştük?', 'B: Turna’nın selamı var.'], teslim: ['V: Tamam. Bitti. Zaten bitmişti.', 'M: Sağ olarak yargılanacak. Turna da böyle isterdi.'], vur: ['M: Vedat etkisiz. Vadi artık onun değil.'] },
    { t: 'al', p: [87.9, 63.3], b: 'Teslimat planını al', sn: 2, o: 'Teslimat planını al', s: ['M: Cuma günkü teslimatın planı büyük odadaki masada olmalı.'], f: ['B: Adresler, isimler, hepsi burada.', 'M: Bu kâğıt bir şehri kurtarır. Hemen çıkın oradan.'] } ] },
  { ad: 'Son uçuş', ozet: 'Vadiden çık', son: 1, adim: [
    { t: 'git', p: [-2, 66], r: 8, o: 'Karakoldaki iniş yerine dön', s: ['R: Kumru yolda. Karakolun önüne ineceğim, {y} yönünde, {m} metre.', 'M: Kalan herkes üstünüze gelecek. Araç bulursan durma.'] },
    { t: 'dayan', p: [-2, 68], sn: 100, her: 18, n: 4, o: 'Kumru gelene kadar dayan', s: ['M: Bir dakika kırk saniye. İniş yerini tut!'], f: ['R: Aşağıda sizi görüyorum. İniyorum!'] },
    { t: 'konus', o: 'Telsizi dinle', s: ['M: Deşdiğin dosyası kapandı. Yolu yarın açılıyor.', 'U: Kasabaya sahip çıkarım, merak etmeyin. Kırk yıl daha varım.', 'R: Yan koltuğu boş bıraktım. Turna’nın yeri orası.', 'M: Kartal, vadide hâlâ dağılmış gruplar var. İstersen kal, sana iş bulurum.'] } ] },
];
// zincir bitince ya da boşta: Merkez’in yolladığı kısa işler
export const YAN = [
  { ad: 'Yol kontrolü', t: 'grup', o: 'Yol kesen grubu dağıt', s: ['M: Yolu kesmişler. {y} yönünde, yaklaşık {m} metre.'], f: ['M: Yol açıldı.'] },
  { ad: 'Kayıp çanta', t: 'al', b: 'Çantayı al', o: 'Kuryenin çantasını bul', s: ['M: Bir kurye çantasını düşürdü. {de} binaya bak, {m} metre.'], f: ['B: Çanta bende.', 'M: İçindekileri çözüyoruz, eline sağlık.'] },
  { ad: 'Gözcü', t: 'gozle', o: 'Dürbünle bölgeyi gözle', s: ['M: {y} yönünde hareket bildirildi. Dürbünle bak ve ne gördüğünü söyle.'], f: ['B: Küçük bir grup, silahlı.', 'M: Not aldım.'] },
  { ad: 'Yer değiştirenler', t: 'temizle', o: 'Bölgeyi yeniden temizle', s: ['M: Bölgeye yine yerleşmişler. {y} yönünde, {m} metre.'], f: ['M: Bölge temiz.'] },
  { ad: 'Malzeme deposu', t: 'malzeme', n: 3, o: 'Depodan malzeme al', s: ['M: Taş ocağındaki barakayı yine doldurmuşlar, kapısında nöbetçi var. {y} yönünde, {m} metre.', 'M: İçeri gir, işimize yarayanı al.'], f: ['B: Malzeme bende.', 'M: Güzel. Hem sana yarar hem onlara eksilir.'] },
];
