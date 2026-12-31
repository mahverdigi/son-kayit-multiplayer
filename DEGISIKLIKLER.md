# Son Kayıt 8.3-bulut: değişiklik listesi

Bu sürüm, internetteki 8.3'ün bir kopyası üzerinde 30 Aralık 2026'da yapıldı. Hiçbir yere yüklenmedi, sunucuya dokunulmadı. Bilgisayardaki 8.4 (geri bildirim kutusu) bunda yok; 2 Ocak'ta ikisi birleştirilecek (8.3-bulut-degisiklikler.patch dosyası bunun için).

**Önemli:** Bu ortamda tarayıcı açılamadığı için oyun hiç oynanmadı. Kodun yazım hatası olmadığı kontrol edildi (bütün dosyalar okunuyor, tanımsız ad yok), ama aşağıdaki her şey **denenmedi**. Telefonda hız ölçülmedi.

Menüde Online düğmesinin altında "sürüm 8.3-bulut, deneme" yazar.

## Yapılanlar (hepsi denenmedi)

1. **Takım bandanası yalnız sol kolda.** Sağ koldaki bant kalktı. Kaskta ve sağ kol teçhizatında takım rengi yok.
2. **Hız göstergesi.** Ayarlar > Görüntü > "Hız göstergesi". Sağ üst köşede küçük: kare/sn, en yavaş kare, çizim ve üçgen sayısı.
3. **Kare hızında Otomatik.** Son 20 saniyede 60'ı tutamazsa 30'a kilitlenir; 1 dakika sonra yeniden 60 dener, tutmazsa bekleme her seferinde iki katına çıkar. Eski 30 ve 60 seçenekleri duruyor.
4. **Otomatik görüntüde önce süs kısılır.** Önce ekran yansıması kapanır, sonra netlik düşer. Telefonda netlik 540 satırın altına inmez. Menüdeki seçenekler aynen duruyor.
5. **Saklanma adaleti (Deşdiğin).** Çatılar ve yanık araçlar her grafik ayarında aynı mesafeden görünür.
6. **El bombası 5 saniye.** Senin, düşmanın ve online'da başkasının bombası pim çekildikten 5 saniye sonra patlar.
7. **Teslim olan geri döner.** Kelepçelenmezse, sen 25 metreden uzaktayken ve ona bakmıyorken toplam 2 dakika geçince tabancasını çekip savaşır. Yakınındayken ya da bakarken süre durur. Kontrol saniyede bir yapılır, telefonu yormaz.
8. **Enerji.** Koşunca daha geç biter (yaklaşık 40 sn), kendiliğinden dolmaz. Çömelip ya da yatıp dururken yavaşça dolar, enerji içeceği bir anda doldurur. Ağrı kesici bir kerede %15 can ve biraz enerji verir.
9. **Araç hasarı.** Yakıt deposuna (arka alt) gelen mermi aracı tutuşturur, birkaç saniye yanar, sonra patlar. Motora (ön alt) gelen mermi daha çok hasar verir. Kaportaya gelen mermi az hasar verir ve tek başına patlatmaz.
10. **Bot adları ve öldürme bildirimi.** bot-adlari.js: 260 takma ad. Hiçbiri gerçek bir oyuncunun adıyla birebir aynı değil; Bükrek ve Sero listede yok. Tek kişilik hayatta kalmada sol üstte "kaplan34, ZyvOo oyuncusunu vurdu" gibi kısa satır çıkar, 6 saniyede kaybolur.
11. **Köşe yazıları küçüldü.** Kayıt noktası, saat, tarih ve sol üstteki bildirimler.
12. **Silah adları ve mermi türleri (onaylanan tablo).** SAR 109T (9x19), KELEŞ (7.62x39), MPT-76 (7.62x51), ESCORT pompalı (12 kalibre), BORA-12 keskin nişancı (7.62x51), Canik TP9 tabanca (9x19), PENÇE bıçak. Menüde, silah yuvalarında, bildirimlerde ve mermi yazılarında artık bu adlar ve "7.62x51 mermi" gibi mermi türü yazar. Başka silahın mermisi çantada kalır (8.3'te de böyleydi).
13. **Haritaya işaret ve çizim (yalnız sen görürsün).** Konya haritasında (M) + ve − düğmelerinin yanında ✎ düğmesi: açınca dokunduğun yere numaralı işaret konur, parmağınla çizgi çizersin. ⌫ hepsini siler. Hiçbir yere gönderilmez, sunucuya dokunmaz.
14. **Askeri çanta.** 40 kg'a kadar yavaşlatmaz (eskiden 25). Bandaj 8, ağrı kesici 5, enerji içeceği 6, el ve sis bombası 6'şar, işaret fişeği 4 taşınır.
15. **Çanta aramak 3 saniye sürer.** Yerdeki çantaya dokununca eğilirsin, 3 saniye sonra içindekiler alınır. Uzaklaşırsan arama yarıda kalır.
16. **Boş evler.** Evlerin onda dokuzu bomboş. Dolu evde 1 dolap ya da kitaplık ve 1 masa kalır. Yerde ganimet yok; ganimet sadece o dolabın ve masanın üstünde. Herkeste aynı evler dolu (zar ev numarasından).
17. **Baskın hissi (kısmen).** Ev kapıları yavaş açılır ve gıcırdar.
18. **Uzak askerler (PUBG gibi).** 15 metreye kadar tam detay, 15-50 metre sade, 50 metreden sonra daha sade çizilir. Uzaklaştıkça hafifçe aydınlanırlar, karartıya dönmezler; şekil, renk ve sol kol bandanası korunur. Telefonda tam detay mesafesi eskisinden uzun (3,6 m yerine 15 m), hız göstergesiyle bakmak gerek.
19. **Kırılan silah sandığı ve "Aç/Kır" düğmesi.** Deşdiğin ve Konya'da içinde silah olan dolaplar koyu yeşil, kilitli silah sandığı oldu. 3 saniye vurarak kırılır, sesi uzaktan duyulur. Ekranda tek yazı: dolaba yaklaşınca küçük "Aç", silah sandığına yaklaşınca küçük "Kır" düğmesi.
20. **Uzaktaki çalı yeşil tümseğe döner (Konya).** Çalılar herkes için aynı mesafeye (75 m) kadar çalı olarak çizilir. Daha uzaktakilerin yerinde, 520 metreye kadar, aynı boyda koyu yeşil sade bir tümsek durur. İçinde yatan oyuncu uzaktan da görünmez. Tümsek çok basit bir şekil (24 üçgen), telefonu az yorar. Eskiden telefonda çalılar 60 m'de, bilgisayarda 125 m'de kayboluyordu.
21. **Saklanma adaleti (Deşdiğin).** Kaya, kum torbası, ot ve çalı her telefonda ve her grafik ayarında aynı mesafeden görünür. Çalı sayısı herkeste aynı (600; eskiden telefonda 420, bilgisayarda 800). Telefonda atlanan çamların üçte biri artık çiziliyor. Ot öbeği sayısı da herkeste aynı (12.000; eskiden telefonda 9.000, bilgisayarda 18.000).
22. **Dağlar (Konya).** Dağlar zaten ufka kadar çiziliyordu ve grafik ayarı onları kesmiyordu. Ama telefonda uzak dağlar daha kaba çiziliyordu, sırtın şekli değişebiliyordu. Artık her telefonda aynı ayrıntıyla, aynı şekilde çiziliyorlar.
23. **Ortak görsel stil (Konya).** Konya'nın sis rengi, ışık parlaklığı ve köşe kararması Karageçit ve Deşdiğin'in stiline yarı yarıya yaklaştırıldı, binalara ve Alaaddin Tepesi'ne dokunulmadı. Görüş mesafesi değişmedi, saklanma ve hız aynı. Beğenmezsen game.js'te KONYA_ORTAK = 0 eski hâline döndürür, 1 tam dağ haritası stili yapar.
24. **Konya'da sivil araç sayısı 100 oldu.** Eskiden yaklaşık 2.311 sivil araç vardı (2.284 park etmiş, 27 sürülebilir). Artık toplam 100: 27 sürülebilir araç aynen kaldı, park etmiş sivillerden 73'ü bırakıldı (12'si yanık, eski orana yakın). Silinenler haritanın her bölgesinden eşit gitti. Askeri araçlara dokunulmadı (139 park etmiş, 6 sürülebilir, 8 tank yeri). Seçim sabit zarla yapılıyor, her oyunda ve online'da herkes aynı araçları görür. Değiştirmek istersen konya.js'te SIVIL_TOP = 100.
25. **Online'da helikopterle yer değiştirme (Konya).** Online savaşta haritayı açıp bir yere dokununca "helikopterle git (bu elde 1 kez)" düğmesi çıkar. Her ekibin her elde 1 hakkı var; ekipten biri kullanınca herkeste "Ekibin bu elde helikopteri kullandı" yazar. Düşman 120 metreden yakınken çağrılamaz. Sadece çağıran oyuncu taşınır. Ekip arkadaşları ve öteki ekipler o helikopteri görür. Aynı anda ekip başına en çok 1 helikopter olur, telefonu yormaz. Hak bilgisi oyuncular arası mesajla gider, sunucuya dokunulmadı. Görev modunda helikopter eskisi gibi sınırsız.
26. **Öldürme listesi yeniden (31 Aralık).** Sonradan GitHub'a eklenen yanıp sönen, kasma yapan sol üst öldürme listesi çıkarıldı. Yerine sade liste: sol üstte en çok 3 satır, 6 saniyede kaybolur, yanıp sönmez. Artık görev modunda, tek kişilik hayatta kalmada ve online ortak görevde görünür (eskiden sadece tek kişilik hayatta kalmadaydı). Satırda silah adı ve kafadan vuruş yazar, örneğin "Sen, kaplan34 oyuncusunu vurdun (KELEŞ, kafadan)". Online savaşta oyunun eski öldürme listesi zaten çalışıyor; online botların adları sunucudan geldiği için onlar 2 Ocak'a kaldı.
27. **Hareket hâlindeki araçtan atlama (31 Aralık).** Artık araç giderken de inilebilir, düğme "Araçtan atla" olur (tankta eskisi gibi önce yavaşlamak gerekir). Can aracın hızına göre azalır: 11 km/sa altı zarar yok, 36 km/sa civarı ağır yara, 65 km/sa üstü ölümcül. Sürücü atlayınca araç kendi hızıyla yoluna devam eder, motor freni ve yolla yavaşlayıp durur; yolda çarptığı kişiye ve nesneye zarar verir. Online'da aracın yerini atlayan oyuncu bildirir, durunca son yeri herkese gider; sunucuya dokunulmadı.
28. **Afiş görünümü (31 Aralık, pusula şeridi hariç).**
- **Bodycam yazıları:** sol üstte "REC 00:12:47" kayıt süresi, altında "BODY CAM 01 · TSK // KOMANDO", haritaya göre koordinat (Konya'da gerçek koordinata yakın), bulunduğun yer (Konya'da semt adı), tarih, saniyeli saat ve pil yüzdesi (maç ilerledikçe azalır, sadece görüntü).
- **Mermi sayacı:** bilgisayarda sağ alttaki ana silah satırında mermi, kalibre ve atış biçimi yazar (örn. "27 / 90   7.62x39 · OTO"). Telefonda ateş düğmesindeki sayaç aynen kaldı.
- **Film greni:** ekranın üstünde çok ince kumlanma. Ekran kartını yormayan bir yöntemle yapıldı; düşük grafikte ve oyun kasınca kendiliğinden kapanır.
- **Hava:** gündüz maçlarında üç görünüm: açık (yarı yarıya), gün batımı (turuncu ufuk, biraz daha loş), sabah (soluk, puslu). Sadece renk ve ışık değişir, görüş mesafesi aynı kalır, saklanma herkes için aynı. Online'da herkes aynı havayı görür. Gece eskisi gibi, fener var.
- **Yenidere tabelası:** Deşdiğin taş köyün doğu girişinde direkli beyaz levha: "YENİDERE / NÜFUS 347". Taş evler, minare, bayrak ve elektrik direkleri haritalarda zaten vardı.

## Online'da geçerli mi? (Faruk'un kuralı: Konya'daki her şey önce online'da çalışmalı)

Online'da da geçerli: 1-9, 11-25. Harita, evler, araçlar ve çalılar herkeste aynı zarla kuruluyor, online'da herkes aynısını görür (herkesin aynı sürümü açması şartıyla).

Online için bugün ayrıca düzeltilenler:
- **Teslim olan (7):** online'da herhangi bir oyuncu 25 metreden yakınsa süre durur (eskiden sadece odayı kuranın yeri bakılıyordu).
- **Silah sandığı (19):** biri kırıp açınca sandık herkeste açılır. Kırılma sesini yakındaki öteki oyuncular da duyar.
- **Yakıt deposu yangını (9):** depodan tutuşan araç her oyuncunun ekranında aynı hızda yanar ve aynı anda patlar.

Online'da eksik kalanlar:
- **Bot adları (10):** online'daki botların adını sunucu veriyor. CS/PUBG tarzı adlar için sunucu değişikliği gerekiyor, 2 Ocak'a kaldı. Öldürme bildirimi online'da zaten vardı.

## Yapılmayanlar

- **Afiş görünümünden kalanlar:** yağmur ve kar (oyundaki yağmur sadece küçük haritalar için yapılmış, büyük haritalarda çatı altını ayırt edemiyor), kırmızı noktalı holografik nişangah (silah modeli ve nişan alma hizası deneyerek ayarlanmalı) ve eldivenli eller. 2 Ocak'ta bilgisayarda deneyerek yapmak daha güvenli.
- **Çevrimdışı Konya hatası:** kodda nedenini bulamadım, oynayarak bakmak gerekiyor.
- **Yeni silah modelleri, makineli tüfek (MMT-76) ve beylik tabancası (Yavuz 16):** eklenmedi. Her yeni silah için model, ses, tutuş pozu, menü, ganimet ve online eşleme gerekiyor; oyunu açmadan bunu bozmadan yapamam. 2 Ocak'ta bilgisayarda, deneyerek yapmak daha güvenli. Aynı mermiyi kullanan silahlar (MPT-76 ile BORA-12) mermiyi henüz ortak kullanmıyor.
- **Uzun çimen için alçak yeşil örtü, Konya'da elle yerleştirilmemiş (rastgele çıkan) çalılar için tümsek, markette yarı boş raflar:** yapılmadı. Konya'da ağaçlar zaten uzakta resim olarak duruyor, kaybolmuyor.
- **Telefon yükü:** 20 ve 21. maddeler adalet için telefonda biraz daha fazla şey çizdiriyor. Hız göstergesiyle bakmak gerek.
- **Karanlık odalar ve pencereden tek ışık:** yapılmadı.
- **Haritadaki işaretin oyun dünyasında nokta olarak görünmesi, Deşdiğin haritasında çizim:** yapılmadı, sadece Konya haritasında.
- **Küçük takılmalar (her karede yeni nesne üretimi):** yapılmadı.

## Silah seçimleri ve emin olmadıklarım

- Gerçek Bora-12 (MKE JNG-90) keskin nişancı tüfeği. Eskiden oyunda pompalının adıydı; pompalı artık ESCORT (Hatsan Escort AimGuard).
- SAR 109T ve Hatsan Escort Türk yapımı, ama TSK'nın kullandığını doğrulayamadım.
- MKE'nin makineli tüfeği bazı yerlerde PMT-76, bazı yerlerde MMT-76 diye geçiyor.

Kaynaklar: mke.gov.tr (MPT-76), Wikipedia "MKE JNG-90", militarnyi.com (MMT-76), hatsan.com.tr ve imfdb (Escort AimGuard), modernfirearms.net (Yavuz 16).
