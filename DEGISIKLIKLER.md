# Son Kayıt 8.3-bulut: değişiklik listesi

Bu sürüm, internetteki 8.3'ün bir kopyası üzerinde 30 Aralık 2026'da yapıldı. Hiçbir yere yüklenmedi, sunucuya dokunulmadı. Bilgisayardaki 8.4 (geri bildirim kutusu) bunda yok; 2 Ocak'ta ikisi birleştirilecek (8.3-bulut-degisiklikler.patch dosyası bunun için).

**Önemli:** Bu ortamda tarayıcı açılamadığı için oyun hiç oynanmadı. Kodun yazım hatası olmadığı kontrol edildi (bütün dosyalar okunuyor, tanımsız ad yok), ama aşağıdaki her şey **denenmedi**. Telefonda hız ölçülmedi.

Menüde Online düğmesinin altında "sürüm 8.3-bulut, deneme" yazar.

## 1 Ocak 2027: uzun yönerge (hepsi denenmedi)

Her fazdan önce GitHub'da yedek dal alındı. Sunucuya ve Render'a dokunulmadı.

### Faz 1: Konya duvar çarpışması (yedek dal: yedek-1ocak-faz1)

- **Asıl hata bulundu ve düzeltildi:** 30 Aralık'taki "boş evler" değişikliği, boş evlerde (Konya evlerinin dörtte üçü) eşyayla birlikte duvarların, döşemelerin ve merdivenlerin çarpışma kutularını da siliyordu. Bu evlerde duvarların içinden geçiliyor, üst katlardan aşağı düşülüyor, mermi duvardan geçiyor, botlar duvarı görmüyordu. Artık boş evde yalnız eşyanın kutuları silinir.
- **Evin içinde yamaç itmesi kaldırıldı:** yamaçtaki evlerde dışarıdaki toprağın eğimi oyuncuyu bir karede yarım metreye kadar itiyor, duvarın öbür yüzüne atabiliyordu. Artık evin içindeyken bu itme yapılmaz.
- **Uzun karede adım bölünür:** telefon bir an takılınca oyuncunun adımı parçalara bölünür, araçta da hızlıyken hareket en çok dört parçaya bölünür. İnce duvarın ya da evin dış duvarının içinden geçilmez.
- **İçinde biri olan ev kapanmaz:** çok oyunculu yerde açık ev sınırı dolunca içinde oyuncu ya da bot olan ev artık kapatılmaz.
- **Nasıl denendi:** Konya haritası bu ortamda kuruldu, rastgele 300 evin her katında sanal bir oyuncu koşturuldu (120.000 adım). Önce: 48.000 adımda 54 düşme, 439 duvardan dışarı çıkma. Sonra: 0 düşme, 0 dışarı çıkma; duvar geçme 100.000 adımda 1'e indi. Oyunun içinde oynanarak denenmedi.

### Faz 2: Deşdiğin tankı 3 mermi (yedek dal: yedek-1ocak-faz2)

- Deşdiğin'de (hem tek kişilik hem online) tank tam 3 top mermisiyle başlar, her atışta 1 eksilir, 0'da ateş etmez ve "Top mermisi bitti" der. Kalan mermi tank ekranında yazar.
- Mermi yenilenmez: tanktan inip yeniden binince, yeniden doğunca mermi aynı kalır (mermi tankın kendisinde tutulur).
- Online'da herkes tankın mermisini sahibinden alır ve sayı yalnız azalabilir, hiçbir oyuncu artıramaz. **Sunucuda denetlenmiyor:** sunucu kodu bu depoda yok, Render'a dokunulmadı.
- Konya'daki tanklar eskisi gibi (tek kişilik 40, online 14).

### Faz 3: telsiz tarzı öldürme bildirimleri (aynı yedek dal)

- Öldürme bildirimleri sağ üstten **sola, ekranın ortasına yakın** bir panele taşındı. Yarı saydam koyu şerit, telsiz yazısı gibi eşit aralıklı harfler, telefonda küçülür.
- Her satır **3 saniye** görünür, alt alta dizilir, üst üste binmez (online'da en çok 4, düşük ayarda 2; tek kişilikte 3 satır).
- Online satırları sunucunun gönderdiği ölüm olayından yazılır: `[KIRMIZI] Ahmet, Mehmet tarafından KELEŞ ile öldürüldü.`, `[MAVİ] Can, patlama sonucu öldü.`, `[MAVİ] Burak, araç çarpması sonucu öldü.`, mayın, gaz ve el bombası ayrı yazılır. Köşeli parantezdeki ad, ölenin kol bandajı rengidir ve o renkte yazılır. Bayılmalar da aynı biçimde.
- **Ekip elendi:** online'da bir ekibin oyundaki herkes düşünce bir kez `[TELSİZ] KIRMIZI EKİP TAMAMEN ELENDİ!` çıkar. Bilgi sunucunun oda listesinden okunur, aynı ekip için tekrar çıkmaz. Botlu ekipler için çıkmaz (botlar sunucuda değil).
- Tek kişilik modlarda botların ölümü `[DÜŞMAN] kaplan34, senin tarafından SAR 109T ile öldürüldü.` biçiminde yazar.

### Faz 4: helikopter ve uçakta iç/dış kamera (yedek dal: yedek-1ocak-faz4)

- Uçulabilen helikopterlerde (T129 ATAK, T625 Gökbey) ve Kartal uçağında koltuktayken **V** tuşu (telefonda şarjör düğmesi) kamerayı değiştirir: **kokpit** (pilotun göz hizası; iki helikopterin kokpitinde gösterge paneli, konsol ve kumanda kolları zaten vardı) ya da **dış kamera** (taşıtın arkasından, baktığın yöne göre döner).
- Geçiş yumuşak (yaklaşık yarım saniye), kumanda iki görünümde aynı. Dış kamera yerin altına girmez. Yalnız senin ekranını değiştirir, online'da başkasının gördüğünü bozmaz.
- İlk binişlerde ekranda kısa bir "Kamera: V" ipucu çıkar.

### Faz 5: botlar yaralı arkadaşını kaldırır, yaralı siper arar

- Ekip botlarından biri yere düşünce ona **en yakın sağlam bot** gider, öteki botlar işine devam eder ("…, geliyorum!"). Çatışma sürüyorsa önce çatışır, ateş kesilince yanına gidip çömelir ve 5 saniyede kaldırır ("Kalk …, seni tuttum!"). Sen kaldırıyorsan bot karışmaz.
- Yaralı bot, yakında çatışan düşman varken ve sen uzaktaysan düşmanın göremediği 7 metre içindeki bir yere sürünür; kaldırılırken kıpırdamaz. Yol bulma oyunun kendi yol sistemiyle, duvarın içinden geçmez.
- **Sınır:** bu, tek kişilik modlardaki (Görev Timi, Deşdiğin, Konya) senin ekip botların için. Düşman botlarının birbirini kaldırması ve online botlar yapılmadı; online botları sunucu yönetiyor.

### Faz 6: paraşüt ve yüzme

- **Paraşüt:** kanopi açılırken şişerek büyür, sağa sola dönerken o yana yatar, rüzgârda hafifçe salınır; hafif bir rüzgâr seni yana sürükler. Yere 4 metre kala ileri basılıysa süzülme yavaşlar, iniş yumuşar. İnince kanopi yere çöker. Online'da başkasının kanopisi de şişer ve dönüşte yatar.
- **Yüzme:** yüzerken göz suya yaklaşır, kulaç ritminde hafifçe iner kalkar ve yana yatar, kulaç sesi gelir.
- **Yapılmayan:** ekranda görünen yüzen kollar, paraşüt iplerini tutan kollar, iskelet animasyonu. Bunlar karakter modeline yeni hareket çizmeyi istiyor; bu ortamda oyun açılamadığı için görmeden yapmadım.

### Sunucu (1 Ocak, Faruk'un onayıyla; yedek dal: yedek-1ocak-sunucu)

- **Oda sınırı sunucuda:** Konya savaşı 200 kişi (50 ekip, 50 iniş yeri), Deşdiğin savaşı 40 kişi. Fazlası "Oda dolu" ile reddedilir. 4'e 4 ve ortak görev eskisi gibi 8.
- **Botlar odayı tam doldurur (Faruk'un son kuralı):** botlu odada maç başlarken boş kalan her yer botla dolar: Deşdiğin'de 1 oyuncu gelirse 39 bot, Konya'da 40 oyuncu gelirse 120 bot. Gerçek oyuncu bot yüzünden hiç reddedilmez. Botlar sunucuda değil, odayı yöneten oyuncunun telefonunda çalışır; Konya'da 150'ye yakın bot o telefonu yavaşlatabilir.
- **Bekleme süreleri:** rastgele başlatta Konya 120 sn, Deşdiğin 40 sn bekler; oda süreden önce dolarsa hemen başlar. Elle kurulan şifresiz oda 3 dk bekler, kuran istediği an başlatabilir.
- **Tank mermisi sunucuda sayılır:** Deşdiğin savaşında bir tankın bir oyunda 3'ten fazla atışı öteki oyunculara gönderilmez.
- **Ekipler:** 50 ekip için 20 yeni kol bandajı eklendi (ör. mor siyah, kırmızı mavi), renkler tekrarlanmaz.
- **Bozuk sunucu dosyası onarıldı:** 30 Aralık'taki yüklemede sunucunun hesap dosyası (hesap.js) oyunun aynı adlı dosyasıyla değişmiş, sonra silinmişti; bu hâliyle sunucu açılamazdı. 29 Aralık'taki doğru hâli geri kondu.
- **Nasıl denendi:** sunucu bu ortamda çalıştırıldı, sanal oyuncularla: Konya'ya 200 kişi girdi, sonrakiler reddedildi; Deşdiğin'e 40; tank 5 kez ateş edince öteki oyuncuya 3 atış ulaştı; botlu Konya odasında 10 oyuncuyla 65 bot, 160 oyuncuyla 40 bot. Gerçek Render sunucusunda ve telefonda denenmedi. **Render'ın ücretsiz sunucusu 200 kişiyi kaldırmayabilir.**

### 1 Ocak öğleden sonra (yedek dal: yedek-1ocak-botlar)

- **Yüzme kolları:** yüzerken silah iner, iki kol birinci şahısta kurbağalama kulaç atar (eller önde birleşir, yana açılır, göğse çekilir); hızlandıkça kulaç genişler. Karakterin kendi kol modeli kullanılıyor.
- **Paraşüt kolları:** paraşüt açıkken eller yukarıda tutamaçları tutar, sağa ya da sola dönerken o yandaki el aşağı çekilir; serbest düşüşte kollar yana açık.
- **Başkalarına görünen poz:** paraşütteki oyuncu koşumda oturur gibi görünüyordu, öyle kaldı. Yüzen oyuncunun başkalarına görünen yüzme hareketi yapılmadı (yürüme hareketi suyun içinde).
- **Düşman botları:** siper alma, siperden çıkıp ateş, son görülen yeri arama, yandan dolanma, şarjör değiştirirken arkadaşın koruması ve korkunca geri çekilme oyunda zaten vardı. Yeni: canı azalan bot bir kez siper arkasına çekilir, sonra çatışmaya döner. Düşman botlarında baygınlık yok (vurulan ölür), bu yüzden baygınken sürünme ve birbirini kaldırma düşmanlarda yapılmadı; ekip botlarında sabah eklendi.
- **Kâğıt harita düzeltildi:** M ile açılan kâğıt harita artık Deşdiğin'de de çalışıyor (önce yalnız Konya'daydı). Açıkken ekrandaki harita kâğıt görünümünde (krem kenar, sararmış renk) ve karakterin önünde yere serili kâğıt duruyor; tek kişilik oyunda da görünür.
- **FPS sayacı zaten var:** Ayarlar > Görüntü > "Hız göstergesi". Sağ üstte kare hızı, en yavaş kare ve çizim sayısı.

- **Öldürme yazısında silah hatası düzeltildi:** tankla, el bombasıyla ya da araçla öldürünce eldeki silahın adı yazıyordu. Artık öldüren şey yazıyor: tank topu, tank makineli tüfeği, el bombası, araç, patlama. Online'da da karşı tarafa doğru kaynak gidiyor.
- **Menüdeki kapasite yazıları:** ana ekranda Deşdiğin 40 kişi, Konya 200 kişi yazıyor (önce 20 ve 120 yazıyordu, sunucu zaten 40 ve 200'dü).
- **Sürüm yazısı:** Online düğmesinin altında artık "sürüm 8.3 Duet" yazıyor.

- **Serbest iniş her yerde:** helikopterden inerken haritada hazır numaralı yerler ve yuvarlaklar artık yok. Konya'da, Deşdiğin'de ve görev modunda haritada istediğin yere dokunursun, helikopter oraya en yakın düz ve boş yere iner. Online'da ekibin yerini lider seçer; lider seçmezse sunucunun verdiği yere inilir.

- **Konya 160 kişi:** Konya odası 200 yerine 160 kişi (Faruk'un isteği, telefon yorulmasın). Ana ekran da 160 yazıyor.
- **Bekleme alanında botlar gerçek oyuncu gibi girer:** botlu odada bekleme süresince botlar birer ikişer odaya girer, sayaç yavaş yavaş artar; sürenin sonuna doğru oda tam görünür (ör. 40/40). Botların adları ve ekipleri oyuncu listesinde görünür, herkeste aynıdır. Botların ekipleri bekleme üssünde boş pistlerde helikopterleriyle durur ve kalkışta onlar da havalanır. Bot askerler üste yürümez (telefonu yormasın).

- **Konya yaprakları yanıp sönmüyor:** sık ormanda telefonun çizebileceği yakın ağaç sınırı dolunca ağaçlar rastgele sırayla seçiliyordu; yürüdükçe yakındaki ağaçlar kaybolup beliriyordu. Artık en yakın ağaçlar seçilir. Yaprak ve çalı kenarları da keskinleştirildi, uzaktan titremez.
- **Konya takılmaları:** her 15 metrede bir çalı, döküntü, duran araç, ağaç ve gölge aynı karede yenileniyordu; telefonda anlık donma yapıyordu. Artık üç kareye bölünüyor.
- **Konya boyutu değişmedi:** Konya yaklaşık 8,7 km'ye 5,8 km (50 km²). 160 kişide kişi başı 0,31 km² düşüyor; PUBG'nin 8x8 haritasında 100 kişide kişi başı 0,64 km². Konya zaten PUBG'den iki kat sık; küçültmek 7.000 evli şehri baştan kurmak demek ve telefon zaten yalnız yakını çizdiği için akıcılığa az etkisi olur.
- **Merdivenler:** merdivenin koridor tarafındaki yan yüz artık iki yüzlü; altından ve arkasından bakınca içi boş görünmez.
- **Tavan lekeleri:** tavana yanlışlıkla yerdeki bulanık toz deseni çiziliyordu. Artık tavanda kenarı keskin su lekeleri var.
- **Eğilip dürbünle bakınca:** Q/E ile eğilince dürbünlü (2x, 4x ve diğer büyüten dürbünler) görüntü de eğik kalıyor; eskiden dürbün açılınca düzleşiyordu. Telefondaki eğilme düğmeleri de aynı.

- **İniş yerini onaylama:** helikopterdeyken haritaya dokununca artık hemen inilmiyor; dokunulan yere sarı bir işaret konuyor ve altta "Buraya in" düğmesi çıkıyor. Yanlış yere dokunduysan başka yere dokunup işareti taşırsın; helikopter yalnız düğmeye basınca gider. Konya'da, Deşdiğin'de ve görev modunda aynı. Online'da işareti ekip lideri koyar.
- **Konya'da daha çok araç:** sivil araç 450'den yaklaşık 1.270'e çıktı (yaklaşık 200'ü yanık, kalanına binilir). Araçlar 150 metrelik karelere sırayla dağıtılıyor, her mahalleye düşüyor. Bir evden en yakın binilir araca mesafe ortalama 95 m'den 44 m'ye indi. Beş köprünün iki ucuna da binilebilir araç kondu (toplam 15). Her oyunda herkeste aynı yerlerde. Yalnız yakındakiler çizildiği için telefon yükü az artar.

- **Bütün öldürmeler sol listede:** kim kimi öldürürse (oyuncu, bot, başka takımlar arası) artık herkesin sol listesinde, "X takım Y kişi ayakta" ve alan yazısının hemen altında akar. Online'da botların öldüğü olaylar botları yöneten telefondan herkese yayılır, herkes aynı bot adını görür. Küçük haritalarda ve çevrimdışı modlarda da öldürme satırları çıkar. Bir bot gerçek oyuncuyu öldürünce satırda yalnız "X öldü" yazar (sunucu botun adını bilmiyor).
- **Helikopterden paraşütle atlama:** ekip helikopteri yer seçilirken ya da işarete uçarken, yer 30 metreden yüksekse "Paraşütle atla" düğmesi çıkar (bilgisayarda G). Atlayan paraşütle istediği yere süzülür; atlamayanlar helikopterle işarete iner. Çevrimdışında "Hemen in" düğmesi, atlanamayacak kadar alçaktayken görünmeye devam eder.

### 2 Ocak: deniz, yüzme, grafik listesi
- **Deniz ve göller (Konya):** oyuncunun yakınındaki suda artık gerçek dalga var: yüzey aşağı yukarı oynuyor (denizde daha büyük, gölde küçük), dalga tepeleri açık renk, kıyıda dalga karaya vuruyor. Uzaktaki su eskisi gibi düz ama parlayan, yansıyan yüzey. Görüntü ayarı Düşük'teyse dalga çizilmez. Sudan aşağı bakınca yüzey artık kaybolmuyor, yeşil-mavi görünüyor.
- **Yüzme:** yüzerken göz hep suyun hemen üstünde kalıyor (eskiden suyun içine girip alttan boş görünebiliyordu). Kulaç baştan: eller önde birleşik süzülür, dışa açılır, dirsekler yukarıda göğse çekilir, çene altında birleşip yeniden uzanır. Dururken eller suda küçük daireler çizer. Kollar geriye çekilirken önde su sıçrar, suya girerken büyük sıçrama olur. Online'da yüzen oyuncu başkalarına suyun yüzünde yatay görünür (eskiden suyun içinde dik yürüyordu).
- **Gökyüzü (hava saçılması):** güneş tarafında ufuk ısınıyor, güneşin karşısında gökyüzünün tepesi daha koyu mavi.
- **Gölge:** en yüksek görüntü ayarında gölge kenarları sekiz örnekle daha yumuşak. Diğer ayarlar aynı.

- **Deşdiğin haritasında çizim:** Deşdiğin haritasında da sağ altta kalem ve silgi var. Kalem açıkken sürükleyince sarı çizgi, dokununca numaralı işaret. Arkadaşın yanında kâğıt haritayı açınca senin çizdiklerini mavi görür (Konya'daki gibi).
- **Haritadaki işaretler oyunda da görünür:** haritaya koyduğun numaralı işaretler artık oyunun içinde de sarı bir etiketle, numarası ve uzaklığıyla görünür (PUBG'deki işaret gibi).
- **Bot gerçek oyuncuyu öldürünce:** artık satırda botun adı da yazar ("Faruk, s2mple tarafından öldürüldü."). Vurulan oyuncunun telefonu, onu son vuran botun adını bilir ve herkese iletir.

### 2 Ocak öğleden sonra: geri bildirim düğmeleri ve hileci şikayeti (yedek dal: yedek-2ocak-dugme; oyunda denenmedi)

- **Ana sayfa:** geri bildirim listeden çıktı, sağ altta yuvarlak kırmızı düğme oldu. Arkadaşlar paneli açıkken gizlenir.
- **Online'da ölünce:** sağ ortada "Geri bildirim gönder" çıkar (bilgisayarda N tuşu da açar). Ölümden 1,2 saniye sonra gelir; baygınken, kutlamada ve tek kişilikte çıkmaz. Duraklat, konuşma ve harita düğmelerinin üstüne gelmez. Online sonuç ekranında da bir düğme var.
- **Form açıkken** yeniden doğulmaz, oyun arkada sürer. Yeni raund başlarsa form kapanır, yazı durur. Maç biterse form kapanınca sonuç ekranı gelir.
- **Hileci bildir:** kutuya yeni tür. Oyuncunun oyundaki adı sorulur, vuranın adı dokunarak seçilir. Ad yazının başına eklenir; yanında oda numarası ve vuranın bot olup olmadığı gider. Kimse kendiliğinden atılmaz.
- **Sunucu (geri.js):** "hile" türü eklendi, yazı sınırı 1600 oldu.

### 2 Ocak sabah: Konya'da beliren ağaçlar ve donma (yedek dal: yedek-2ocak-agac; denenmedi)

Faruk'un iki şikâyeti: Konya'da gözünün önünde ağaç ve çimen belirip siliniyor; oyun bazen donuyor ama alan gelmeye devam ediyor. Kodu okuyarak bulunanlar ve yapılanlar:

- **Çalılar telefonda 58 metrede kesiliyordu:** çalı, yakın ağacın malzemesini kullandığı için telefonda 58 metrede yok oluyordu; 58-75 metre arasında ne çalı ne tümsek vardı. Bu hem göze batan bir belirip kaybolma, hem de adalet kuralına aykırıydı (bilgisayarda görünen çalı telefonda yoktu). Artık çalıların kendi malzemesi var: her cihazda 63 metreye kadar tam, 63-75 arası noktalı geçişle tümseğe döner. Haritanın bütün çalılarının tümseği var, geçiş bir anda değil.
- **Yakın ağaç ile uzak ağaç resmi arasında ani değişim:** telefonda 58, bilgisayarda 105 metrede ağaç bir anda düz resme dönüyordu. Artık son 12 metrede ikisi noktalı geçişle birbirine karışır.
- **Çalı listesi 90 metreye kadar tutulur:** liste 15 metrede bir yenilendiği için görünen sınırın (75 m) ötesi de listede durur; sınırda çalı birden belirmez. Haritanın asıl çalıları listeye önce girer, sınır dolarsa süs çalısı düşer. Kayalar eskisi gibi 75 metrede.
- **Çimen kenarı yumuşadı:** çimen 10 metreden itibaren yavaşça küçülür (eskiden 13 metreden).
- **Gölge haritası daha seyrek ve ayrı karede:** bir botun ya da oyuncunun girdiği her ev, nerede olursa olsun gölgeyi baştan çizdiriyordu. Konya'da bot çok olduğu için bu saniyede birkaç kez oluyordu. Artık yalnız 130 metre içindeki ev değişince, en çok saniyede bir çizilir. Telefonda yürürken gölge 12 yerine 20 metrede bir yenilenir. Ağaç yenilemesiyle aynı karede de yapılmaz.
- **Hata görüntüyü dondurmaz:** bir karede hata çıkarsa eskiden o karenin çizimi atlanıyordu; hata her karede tekrarlarsa görüntü donmuş, oyun ve alan devam ediyor görünürdü. Artık hata konsola bir kez yazılır, çizim sürer.
- **Atlama sonsuza kadar sürmez:** engelden atlarken zemin yüksekliği okunamazsa oyuncu yerinde kalabiliyordu. 4 saniyede biter.
- **Denenmedi:** bu ortamda tarayıcı yok, oyun oynanmadı, telefonda ölçülmedi. Gölgelendirici parçaları yazım denetiminden geçti, çalı ve ağaç listelerinin sınırı 20.000 adımlık yürüyüş benzetimiyle denendi (görünmesi gereken hiçbir çalı, tümsek ya da ağaç listeden eksik kalmadı).
- **Yapılmayanlar:** duran araçlar telefonda 95, bilgisayarda 210 metreye kadar; sokak eşyası (varil, bariyer, kasa) da telefonda daha kısa mesafeden görünüyor. Bunlar siper olduğu için adalet kuralına aykırı, ama eşitlemek telefonu yavaşlatabilir; Faruk'a soruldu. Donmanın kesin nedeni telefonda ölçülmeden bilinemez.

### 1 Ocak: yapılmayanlar ve neden

- **Oda kapasitesi:** sonradan Faruk'un onayıyla sunucuya eklendi (yukarıda).
- **Sunucuda doğrulama:** tank mermisi artık sunucuda sayılıyor. Ekip elendi bildirimi sunucunun oda listesinden okunuyor; online öldürme bildirimleri sunucudan gelen ölüm olayıyla yazılıyor.
- **Düşman botlarının ve online botların yeni davranışları, durum makinesinin baştan kurulması:** yapılmadı, yalnız ekip botlarına kaldırma ve siper eklendi. Online botları sunucu yönetiyor.
- **Görünen yüzme ve paraşüt kolları, iskelet animasyonu:** yapılmadı (yukarıda).
- **Grafik teknikleri listesi (normal map, PBR, gölge, AO, renk düzeltme vb.) ve iPhone 11'de 60 FPS ölçümü:** bu ortamda oyun açılamadığı (3D çizim yok) ve telefon olmadığı için ölçülemedi, grafikte değişiklik yapılmadı. Oyunda zaten otomatik 30/60 ve Düşük/Orta/Yüksek ayarları var.
- **Canlı sitede oynayarak doğrulama:** GitHub'daki yayın işlemi her seferinde hatasız bitti ve sitedeki dosyalar buradakilerle birebir aynı; ama oyunun açılıp oynandığı denenemedi.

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
- **Düzeltme (31 Aralık):** sol üstteki durum yazıları ("6 takım ayakta", "Alan 83 sn sonra daralacak", öldürme listesi) artık bodycam yazılarının hemen altından başlar, üst üste binmez. Küçük ekranlı telefonlarda bodycam yazıları biraz küçüldü.
- **Öldürme listesi sağ üstte (31 Aralık):** kim kimi vurdu satırları artık sağ üst köşede, kendi kutusunda (telefonda sağ üstteki düğmelerin altında). Online savaştaki liste de oraya taşındı. Yazı sadece değişince yeniden çizilir, telefonu yormaz.
- **Çanta arama görünür oldu (31 Aralık):** çantayı ararken silah aşağı iner, nişangahın altında "Çanta aranıyor" yazısı ve 3 saniyede dolan çubuk çıkar. Uzaklaşınca çubuk kaybolur.
29. **31 Aralık ek güncellemeleri.**
- **Yağmur ve kar:** gündüz maçlarında artık yağmurlu ya da karlı hava da çıkabilir (fabrika ve limanda kar yok, yağmur olur). Yağmurda ekran kararır, camda damla ve yağmur sesi olur; karda hava beyazlaşır, kar taneleri savrularak düşer. Taneler sadece oyuncunun çevresinde döner, telefonu yormaz; evin içinde ve çatı altında görünmez. Görüş mesafesi değişmez. Online'da herkes aynı havayı görür. Yer kar ile beyaza dönmez.
- **Kırmızı noktalı nişangah:** oyunda zaten "Kırmızı nokta" eklentisi vardı. Artık Keleş de onunla geliyor (SAR 109T zaten onunla geliyordu).
- **Eldivenli eller:** oyuncunun kollarında koyu eldiven zaten vardı, değişiklik gerekmedi.
- **Enerji içeceği ve bandaj:** enerji içeceği gerçek ince kutu ölçüsünde (gümüş dip, lacivert gövde, kırmızı-beyaz şerit, açma halkası). Bandaj krem renkli sargı bezi rulosu, uçlarında kat kat halkalar, ortada haki elastik bant ve sarkan ucu.
- **Envanter resimleri:** resimler zaten oyundaki 3D modelin kendisinden çekiliyordu, yani birebir aynı. Artık daha net (eşyalar 256, silahlar 768 piksel) çekiliyor; yeni enerji içeceği, bandaj ve sırt çantası envantere de aynen yansır.
- **Silah sandıkları:** ateş edince de kırılır (3 isabet), kilidinde hafifçe yanıp sönen sarı ışık var. "Kır" düğmesi de duruyor. Online'da açılan sandık herkeste açılır.
- **Silah sandığı görünüşü:** kilitli silah sandığı artık gerçek askeri silah dolabı gibi: çelik köşebentler, üstte ve altta çelik kuşak, ortada kilit dili ve pirinç asma kilit, üstte "SİLAH · TSK" yazılı levha. Sarı ışık duruyor. Kırılınca bunlar kaybolur, dolap açılır. Hepsi tek çizimde, telefonu yormaz.
- **Askeri sırt çantası:** sırt çantalı askerlerin ve online ekiplerin çantası büyüdü: üniforma desenli ana gövde, iki yan cep, altta rulo, önde cep, askılar ve sıkıştırma kayışları.
- **Merdivenler (Konya evleri):** basamakların korkuluk tarafına yan kiriş eklendi; yandan ve alttan bakınca basamak ile alt yüz arasındaki boşluk kapandı. Yürüme aynı.
- **İstenen yere helikopterle iniş:** Deşdiğin ve Konya'da hayatta kalmada (online ve tek kişilik) haritada istediğin yere dokunursun, helikopter oraya en yakın düz ve boş yere iner. Numaralı hazır yerler de duruyor. Online'da ekibin yerini lider seçer, ekipteki herkes aynı yere iner (oyuncular arası mesajla, sunucuya dokunulmadı). İki ekip birbirine yakın yere inebilir. Görev modunda eskisi gibi.
- **Atlama ve eşya alma ayrıldı:** engelin ve pencerenin üstünden atlama artık yalnız Boşluk tuşuyla (telefonda zıplama düğmesiyle). "Üstünden atla" yazısı ekranda çıkmıyor; G tuşu ve telefondaki eylem düğmesi her zaman eşya alır.
- **Silah değişince mermi çantada kalır:** yerdeki silahla kendi silahını değiştirince bıraktığın silah yalnız şarjöründeki mermiyle düşer. Yedek mermiler çantanda kalır; o silahı ya da aynısını tekrar alınca yedeğine eklenir. Online'da da aynı.
- **Çekmeceler (Konya evleri):** dolu evlerde çekmeceli komodin de kalıyor ve üstünde ganimet (bandaj, mermi, enerji içeceği gibi) çıkıyor. Çekmeceler açılıp içinden eşya çıkmıyor; eşya komodinin üstünde duruyor. Herkeste aynı evler, aynı yerler.

- **Uçan helikopterler ve uçak (yeni, ilk sürüm):** Konya hava üssündeki 4 T129 ATAK taarruz helikopteri (3'ü apronda, 1'i hangarda), BOZKIR firkateyninin güvertesindeki ve askeri bölgenin arkasındaki en yüksek iki tepede saklı 3 T625 Gökbey, pistin batı ucunda 4 kişilik Kartal KT-4 pervaneli uçak uçulabilir. Bin: yanına gidip eylem düğmesi (G). Helikopter: rotor dönünce Boşluk (telefonda zıpla) yüksel, Z (telefonda yat) alçal, ileri git, sağa sola dön. Uçak: ileri gaz artır, geri gaz azalt, 27 m/sn (97 km/sa) üstünde Boşluk ile kalk; havada Boşluk burun yukarı, Z burun aşağı, sağ sol yatarak dön. C koltuk değiştirir. Sert inen, ağaca değil ama yere ya da suya çarpan taşıt patlar. Online'da pilot taşıtı hesaplar, herkes onu görür; yolcular koltukta oturur.
- **Uçan taşıtlara çarpma ve mermi:** helikopter ve uçak binaya ya da ağaca çarpınca hıza göre hasar alır, hızlıysa patlar. Mermiyle vurulunca can kaybeder ve düşürülebilir; online'da isabet pilota gider.
- **Paraşüt (yeni):** havadaki helikopterden ya da uçaktan 8 metreden yüksekte inersen önce serbest düşersin, paraşüt yaklaşık 1,3 saniyede açılır; ileri ve sağ-sol ile yön verirsin. Online'da paraşütün ve sen herkese görünürsün.
- **Kullanılamayanlar yanmış durur:** apronda ve hangardaki jetler, nakliye uçağı (içine girilip ganimet alınmaya devam eder), beton mikseri ve lokomotif artık yanmış görünüyor. Sağlam görünen helikopter ve uçaklar uçuyor.
- **Savaş gemisi:** Konya limanında BOZKIR (F 531) firkateyni zaten vardı: koridor, koğuş, yemek salonu, harekât merkezi, hangar, silahlık ve ganimetle içinde gezilip savaşılıyor. Sürülmüyor.
- **Her silahın kendi uzun şarjörü:** SAR 109T, Keleş, MPT-76, Canik TP9 ve Bora-12 için ayrı uzun şarjör var, adları ve resimleri farklı, biri ötekine takılmaz. Yerdeki eski tip şarjörün hangi silaha ait olduğu kimliğinden çıkar, herkeste aynı.
- **Araçta iyileşme:** sürücü koltuğunda bandaj sarılmaz (yan koltuğa geç uyarısı), enerji içeceği her koltukta içilir. Yolcu koltuğunda bandaj sarılır.
- **Ağaçlar evlerin içinde değil:** Konya'da yapılardan önce dikilen ve yapıların içinde kalan orman ağaçları ayıklanıyor. Her telefonda aynı.
- **Sokak kapıları:** evin sokak kapısı yaklaşınca açılır ve açık kalır. Kapalı kapı dört mermiyle kırılır, kırılan kapı herkeste yok olur.
- **Camlar:** ev pencerelerinin beşte biri kırık (altta ve köşede cam parçaları kalır), onda biri camsız, kalanı sağlam. Sağlam cam mermiyle kırılır ve herkeste kırık görünür.
- **Yüzme:** Konya'da derin suda artık geri itilmiyorsun, başın suyun üstünde yüzüyorsun. Yüzerken yavaşsın, silah aşağıda, nişan alınmaz. Online'da başkaları da seni suyun üstünde görür.
- **Suya girince kamera arızası:** yaklaşık 7 saniye ekranda su damlaları, cızırtı sesi ve görüntü bozulması gidip gelir, sonra yavaşça düzelir.
- **Pencereden düşme düzeltildi:** üst kattaki dairede yürürken pencereden ya da balkondan kendiliğinden dışarı düşülmez; dışarı yalnız Boşluk ile atlanır.
- **Duvarda mermi izi:** ev duvarlarındaki mermi izi sıvanın üstünde kalacak şekilde biraz dışarı alındı.
- **Kâğıt harita:** M'ye basınca karakter çömelir, kâğıt harita açılır, açıkken yürünmez, tekrar M ile kalkılır. İşaretlerin yanındaki arkadaşa gider: 4,5 metre içinde kâğıdını açmış arkadaşın işaretleri senin haritanda mavi görünür. Online'da kâğıdı açanın önünde yerde küçük bir harita durur.
- **Konya'da daha çok araç:** sivil araç sayısı 100'den 450'ye çıktı (beşte birine yakını yanmış, kalanına binilir). Yalnız yakındakiler çizildiği için yük az artar.
- **Evlerde daha çok ganimet:** Konya'da dolu ev onda birden dörtte bire çıktı (20 dairede 5), dolu evde 2 dolap, 2 masa ve 1 komodin kalıyor. Deşdiğin'de ev dolabının boş çıkma payı yarıya indi, ikinci ve üçüncü rafın dolu çıkma olasılığı arttı.

## Online'da geçerli mi? (Faruk'un kuralı: Konya'daki her şey önce online'da çalışmalı)

Online'da da geçerli: 1-9, 11-25. Harita, evler, araçlar ve çalılar herkeste aynı zarla kuruluyor, online'da herkes aynısını görür (herkesin aynı sürümü açması şartıyla).

Online için bugün ayrıca düzeltilenler:
- **Teslim olan (7):** online'da herhangi bir oyuncu 25 metreden yakınsa süre durur (eskiden sadece odayı kuranın yeri bakılıyordu).
- **Silah sandığı (19):** biri kırıp açınca sandık herkeste açılır. Kırılma sesini yakındaki öteki oyuncular da duyar.
- **Yakıt deposu yangını (9):** depodan tutuşan araç her oyuncunun ekranında aynı hızda yanar ve aynı anda patlar.

Online'da eksik kalanlar:
- **Bot adları (10):** online'daki botların adını sunucu veriyor. CS/PUBG tarzı adlar için sunucu değişikliği gerekiyor, 2 Ocak'a kaldı. Öldürme bildirimi online'da zaten vardı.

## Yapılmayanlar

- **Açılan çekmeceler ve Deşdiğin'deki çekmeceler:** çekmece açılma hareketi ve içinden eşya çıkması yapılmadı; Konya evlerinde eşya komodinin üstünde. Deşdiğin'deki çekmeceler (hastane komodinleri gibi) sadece dekor, onlara ganimet eklenmedi.
- **Uçan taşıtlarda eksikler:** ATAK'ın silahları ateş etmiyor, uçak sesi helikopter rotor sesi. Uçuş ayarı oynayarak yapılmalı.
- **Arabaların içi ve dışı daha gerçekçi model:** yapılmadı; sayıları arttı ama modeller aynı. Yeni araç modeli oynayarak denenmeli.
- **Kapılar:** içerideki oda kapıları ve büyük binaların kapıları değişmedi; açık kalma ve kırılma yalnız evlerin sokak kapısında. Kapıyı elle kapatma yok.
- **31 Aralık itibarıyla kalanlar:** yeni silah modelleri, makineli tüfek (MMT-76) ve beylik tabancası (Yavuz 16): her biri için model, ses, tutuş, ganimet ve online eşleme gerekiyor, oynamadan bozmadan eklenemez. Çevrimdışı Konya'nın yarım görünmesi: nedeni kodda bulunamadı, oynayarak bakmak gerek. Harita çiziminin takım arkadaşına gitmesi: Faruk yalnız oyuncunun görmesini seçmişti, istenirse sunucuya dokunmadan eklenebilir. Online bot adları sunucudan geliyor. Deşdiğin haritasındaki merdivenlere bakılmadı.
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

## 2 Ocak 2027: gelen mesajlar sayfası
- Yeni sayfa gelen.html (js/gelen.js): geri bildirimleri düz yazı, görselleri resim olarak gösterir; hile şikayetleri ayrı sekmede. Oyunda ona giden düğme yok.
- Sunucu: yeni geri-oku.js, adresleri /oku/. Yalnız okur, silmez. Render'daki GERI_PAROLA (en az 12 karakter) ile açılır; ayar yoksa kapalıdır.

## 2 Ocak 2027: araç hızı ve boşta yuvarlanma

Oyunun gerçek araç, çarpışma ve ağ kodu tarayıcısız bir benzetimde çalıştırılarak denendi (gerçek Konya duvarları, aynı araca bakan üç oyuncu). Telefonda ve gerçek online maçta **denenmedi**. Sunucuya dokunulmadı.

- **Araç neden hemen duruyordu:** atlayınca boş araca iki ayrı yavaşlatma birden uygulanıyordu (100 km/sa bir saniyede 19'a iniyordu). Koltuk değiştirince araç hiç yürütülmüyordu, öteki oyuncular onu anında durmuş görüyordu. Sürücü vurulunca da aynısı oluyordu.
- **Boşta yuvarlanma:** atlayınca, koltuk değiştirince ya da sürücü vurulunca araç hızını korur, fren yapmadan, yalnız tekerlek ve hava direnciyle yavaşlar. Ağır araç daha uzun gider, toprakta daha çabuk durur, yokuş aşağı hızlanabilir. Duvara, kişiye, araca, direğe, mayına ve destek sandığına çarpar. Yolcu boş direksiyona yuvarlanırken geçebilir. Bütün sürücüleri ölen bot aracı da yuvarlanarak durur. Tankta koltuk değişince aynısı olur; tanktan atlamak için eskisi gibi önce yavaşlamak gerekir.
- **Online:** boş aracı son süren oyuncunun oyunu yürütür ve yerini herkese bildirir; biri direksiyona geçince bırakır. Son süren oyundan çıkarsa araç o an durur. Atlayan oyuncu birkaç metre daha araçta oturuyor görünmez.
- **Hızlar (km/sa, eski → yeni; önce Konya, parantezde Deşdiğin):** sedan 107 → 159 (79 → 118), kamyonet 97 → 139 (72 → 103), arazi aracı 87 → 127 (65 → 94), taktik araç 102 → 149 (76 → 110), askeri kamyon 83 → 119 (61 → 88), zırhlı 78 → 112 (58 → 83), tank 55 → 78 (ikisinde de). Geri vites de %40 hızlandı. Botların şehir içi sürüş hızı (49 km/sa) değişmedi.
- **Sürüş (js/arac-fizik.js):** her sınıfın kendi hızlanması, vites geçişi (motor sesiyle aynı anda), freni, yol tutuşu, toprak davranışı ve gövde yatması var. Hızlıyken direksiyon artık daha az döndürür, viraja girmeden yavaşlamak gerekir. Canı yarının altına inen aracın motoru güçsüzleşir, inik lastik tutuşu ve freni azaltır.
- **Kaza:** 80 km/sa üstündeki çarpmada araca ve sürücüye giden hasar daha yavaş artar; yoksa yeni hızlarda her kaza ölüm olurdu. Atlama canı kuralı değişmedi: 11 km/sa altı zararsız, 40'ta yaklaşık 39, 50'de 71, 58 üstünde ölüm.
- **Hız için korumalar:** araç bir karede en çok 7 parçada ilerler, duvardan geçmez. Oyuncudan uzağa yuvarlanan araç da duvarları bilir. Çok hızlıyken yol kenarındaki evlerin içi açılmaz ve gölge saniyede en çok iki kez yenilenir.
- **Yapılmayanlar:** yük ağırlığı (kamyonda yük yok), patinaj ve drift, araçların havalanması.
