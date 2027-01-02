# Lemur Home Dashboard rehberi

Panonun yapabildiği her şey, sırayla. Aynı rehber yönetim panelinde **Ayarlar → Yardım**'da da var. 0.39 ve sonrasını anlatır; daha eski sürüm için [0.38 rehberi](https://github.com/mendebur-lemur/lemur-home-dashboard/blob/v0.38.0/docs/REHBER.md). [English](GUIDE.md)

## Kullanmak

### 1. Pano bir bakışta

![Pano bir bakışta](guide/tr/dashboard.webp)

Üstte oda düğmeleri ve saat, altında sütunlar. Her sütunda bir ya da birkaç kutu var: ışıklar, senaryolar, iklim, süpürge, medya, kameralar, değerler ve kartlar.

Pano evindeki alanlardan kendiliğinden kurulur: bir **Ev** sayfası (bütün evin ışıkları, senaryolar ve kontroller) ve her oda için ayrı bir sayfa. Hiçbir şeye dokunmadan kullanabilirsin.

Oda düğmesine dokununca o odanın sayfası açılır. Orada o odanın ışıkları, perdeleri, iklim cihazları ve odaya özel senaryolar durur.

### 2. Işıklar

![Işıklar](guide/tr/lights.webp)

Karoya dokun: ışık anında açılır ya da kapanır. Açık ışık kendi renginde çerçeveyle görünür, ulaşılamayan cihaz soluk durur.

**Kaydırmalı** görünümde her ışık yatay bir çubuktur: dokun aç/kapat, sağa sola kaydır parlaklık. Aynı kutuda priz, perde ve fan da olabilir; perdede kaydırınca konum, fanda hız değişir.

Karo mu çubuk mu olacağını **Görünüm → Işıklar nasıl dursun?** satırından ya da kutunun ayarından seçersin.

**Seçenekler**

- **Karo**: Kare karolar; dokun aç/kapat, basılı tut pencere.
- **Kaydırmalı**: Yatay çubuklar; sağa sola kaydırınca parlaklık (perdede konum, fanda hız).
- **Telefonda otomatik**: Tablette karo, telefonda kaydırmalı çubuk.
- **Satırdaki karo** (2 · 3 · 4 · 5 · 6): Karo görünümünde bir satıra kaç karo sığacağı.
- **Satırdaki çubuk** (1 · 2 · 3): Kaydırmalı görünümde yan yana kaç çubuk.

### 3. Işık penceresi

![Işık penceresi](guide/tr/light-window.webp)

Işık karosuna basılı tut. Üstte büyük parlaklık çubuğu ve güç düğmesi, altında iki bölme:

**Renk:** 2200 K ile 6500 K arası beyaz tonlar, renk çemberi ve hazır renkler. **Efekt:** ışığın kendi efektleri. **Segment:** segmentli şerit ve lambalarda tek tek segmente renk.

Pencere dışarı dokununca, geri tuşuyla, Esc ya da ✕ ile kapanır. Telefonda alttan açılır, aşağı çekince kapanır.

**Seçenekler**

- **Işığa basılı tutunca** (Işık penceresi · HA penceresi · Efekt ekranı): Işık karosuna basılı tutunca ne açılsın (Görünüm → Işık penceresi).
- **Işık penceresi alttan**: Telefonda pencere ekranın altından gelir, aşağı çekince kapanır (Görünüm → Telefonda).

### 4. Perde penceresi

![Perde penceresi](guide/tr/cover-window.webp)

Perde karosuna dokununca perde açılır ya da kapanır, hareket ederken yeniden dokununca durur. Basılı tutunca penceresi açılır: ortadaki çizim perdenin gerçek konumunu gösterir, altında **Aç**, **Durdur**, **Kapat**. Perde hareket ederken aynı düğmeye yeniden basınca durur; çizimi sürükleyerek konumu ince ayarlarsın.

Altı tasarım var: ortadan açılan perde, tek yönden açılan perde, panjur, stor, jaluzi ve dikey stor. Perdeye panelde dokun, **Perdenin çizimi** satırından seç.

Jaluzi ve dikey storda kanat açısı için ikinci bir sıra çıkar. Kanatları ayrı bir motor döndürüyorsa aynı yerde **Kanat açısı motoru** olarak seçilir.

**Seçenekler**

- **Perde penceresi** (Oto · Ortadan açılan · Tek yönden · Panjur · Stor · Jaluzi · Dikey stor): Pencerenin çizimi ve düğmeleri. Oto, cihazın türünden seçer.
- **Toplanma yönü** (Sola · Sağa · İki yana): Tek yönden açılan perde ve dikey storda perdenin toplandığı taraf.
- **Kanat açısı motoru (isteğe bağlı)**: Jaluzi ve dikey storda kanatları döndüren ayrı motorun perde varlığı. Konum bildiriyorsa %0-100 hazır açılar çıkar.

### 5. Senaryolar, iklim, süpürge ve medya

![Senaryolar, iklim, süpürge ve medya](guide/tr/scenes.webp)

Senaryo düğmeleri bir betiği, sahneyi ya da otomasyonu tek dokunuşla çalıştırır; her birinin kendi rengi ve simgesi var.

İklim kartlarında klima ve petekler: aç/kapat, hedef sıcaklık, mod ve fan. **Mevsim** ayarına göre yazın klimalar, kışın petekler görünür.

Medya kutusunda TV ve hoparlörler; dokununca cihaz penceresi açılır.

Süpürge kartı başlatır, duraklatır, istasyona gönderir. **Görünüm → İklim kartları**'nda **Halo** (büyük halkalı kartlar) ya da **Sade** (her cihaz tek satır, dokununca genişler) ya da **Canlı** (solda cihazın kendisi canlanır) seçilir. Açık Sade satırda düğmeler büyük: süpürgede Başlat/Duraklat ve İstasyona dön, altında Durdur, Bul, Emiş; iklimde Güç, Mod, Fan, Salınım.

**Seçenekler**

- **Mevsim** (Otomatik · Yaz · Kış): İklim kutusunda yazın klimalar, kışın petekler. Otomatik: Mayıs-Eylül yaz (Görünüm → Üst şerit).
- **İklim, süpürge ve değer kartları** (Halo · Sade · Canlı): Halo büyük halkalı kartlar; Sade her cihazı tek satırda gösterir, dokununca genişler; Canlı Halo boyundadır, cihazın kendisi canlanır (Görünüm → İklim kartları).
- **Tür** (Otomatik · Klima · Petek): İklim öğesinin türü (öğe ayarı).
- **Sıcaklık sensörü**: Kartta gösterilecek oda sıcaklığı; boşsa cihazın kendi değeri.
- **Nem sensörü**: Kartta gösterilecek nem.
- **Dış sıcaklık sensörü**: Petek kartı dışarısı soğukken ısıtma ihtiyacını gösterir.
- **Birlikte kontrol edilen cihaz**: Aynı komutu alan ikinci cihaz (ör. aynı odadaki ikinci petek).

### 6. Kameralar

![Kameralar](guide/tr/cameras.webp)

Kamera karosu anlık görüntüyü gösterir ve birkaç saniyede bir yeniler (öğe ayarından 5 sn ile 1 dk arası). Oda ekranda değilken görüntü yenilenmez.

Karoya dokununca canlı görüntü ekrana sığan en büyük pencerede açılır.

**Ekle → Oda ekle → Kameralar sayfası** evdeki bütün kameraları tek sayfada toplar; satırda kaç kamera olacağı seçilir.

**Seçenekler**

- **Görüntü yenileme** (5 sn · 10 sn · 30 sn · 1 dk): Tek kameranın görüntü yenileme aralığı (öğe ayarı).
- **Görüntü yenileme**: Kutudaki bütün kameralar için aynı ayar (kutu ayarı).
- **Satırda kaç kamera** (Oto · 1 · 2 · 3 · 4): Satırda kaç kamera; Oto kutuya sığdığı kadar (telefonda en fazla 2).
- **Kameralar sayfası**: Ekle → Oda ekle: bütün kameralar tek sayfada.

### 7. Besleme kartı

![Besleme kartı](guide/tr/pets.webp)

Evcil hayvanların için besleme takibi: her N saatte bir ya da günün belli saatlerinde.

Kart zamanında yeşil, yaklaşınca sarı, zamanı gelince turuncu, gecikince kırmızı. Dokununca "Besledim" kaydedilir (10 sn içinde yeniden dokununca geri alınır), basılı tutunca son beslemeler açılır.

Gecikince bildirim gönderebilir ve isteğe bağlı otomatik yemliği çalıştırabilir. Kutuya **Evcil hayvan** olarak eklenir.

Home Assistant'ta her hayvan için "<ad> besleme" durumu ve "<ad> besledim" düğmesi oluşur; otomasyonlarda kullanılabilir.

**Seçenekler**

- **Tür** (Kedi · Köpek · Balık · Kuş · Tavşan · Kaplumbağa · Diğer): Kartın simgesi buna göre.
- **Ne zaman beslenir** (Her N saatte bir · Günün belli saatlerinde): Besleme düzeni.
- **Kaç saatte bir**: Her N saatte bir düzeninde aralık.
- **Saatler (virgülle)**: Günün belli saatlerinde düzeninde saatler (ör. 08:00, 20:00).
- **Yaklaşıyor uyarısı (dk önce)**: Kart kaç dakika önceden sarıya döner.
- **Gecikme payı (dk)**: Zamanı geçtikten sonra kırmızıya dönmeden önceki süre.
- **Gecikince bildirim**: Gecikince Home Assistant bildirimi gönderir.
- **Otomatik yemlik (isteğe bağlı)**: "Besledim"e basınca bir servis de çalışır (ör. yemlik düğmesi).

### 8. Enerji

![Enerji](guide/tr/energy.webp)

Evin anlık gücü, kategoriler, şu an en çok çeken cihazlar, günlük tüketim ve son 24 saat tek sayfada; güneş enerjisi ya da batarya olan evde enerji akışı ve batarya. Cihazlar ve kategoriler panelin Enerji sayfasından gelir (yoksa Home Assistant'ın Enerji ayarlarındaki "Cihaz tüketimi" listesinden); grafikler Home Assistant'ın kendi kayıtlarından.

Halo halkası tüketime göre yeşilden kırmızıya döner. Kategori karosuna dokununca o kategorinin cihazları, cihaz satırına dokununca cihaz penceresi açılır. Bekleme kartı hiçbir şey kullanılmıyorken evin çektiği gücü ve yıllık karşılığını gösterir.

**Ekle → Oda ekle → Enerji sayfası** hazır bir sayfa kurar. Kartlar bir kutuya **Ekle → Enerji kartı ekle** ile tek tek de eklenir. Her kartın beş görünümü var; seçerken her biri senin verinle küçük önizleme olarak çizilir. Kutu küçülünce kart sadeleşir.

Enerji değerleri her kutuya eklenebilir: evin şu anki gücü, bugünkü tüketim, bugünün ve bu ayın tutarı, dönem sonu tahmini, yılın toplamı, ölçülmeyen pay, her odanın gücü ve bugünkü tüketimi. Ekle → Enerji kartı ekle ya da Cihaz ekle → Enerji'de. Kutuya uyan görünümle gelir: ışıkların yanında karo, senaryoların yanında düğme, iklim kartlarının yanında Halo.

Evin ve odaların toplamı Home Assistant'ta gerçek sensördür (sensor.lhd_ev_power, sensor.lhd_oda_<oda>_power ve _energy); otomasyonlarda kullanılır. Işık ve priz karolarının köşesinde anlık watt da gösterilebilir (Enerji → Görünüm ve veri → Işık karosunda watt); ışık grubunda bu, gruptaki ışıkların toplamıdır.

**İpuçları** bildirim göndermez: Halo'nun altında tek satırda sırayla döner (ör. "Klima 3 saattir açık"), ilgili cihazın satırının kenarı turuncu olur. Dokununca cihaz açılır, basılı tutunca o ipucu o ekranda bir daha görünmez.

**Seçenekler**

- **Kart** (Evin anlık gücü · Kategori karoları · Şu an en çok çekenler · Günlük tüketim · Son 24 saat · Bekleme tüketimi · Güneş ve şebeke akışı · Batarya · Bu ay ve tarife · Ev sayacı · İpuçları): Kutuya Enerji kartı olarak eklenir; öğe ayarında **Ne göstersin** satırından türü değişir. Akış ve batarya kartları Enerji sayfasında güneş ya da batarya açılınca dolar.
- **Görünüm**: Her kartta beş görünüm (ör. Evin anlık gücü: halka, gösterge, dağılım halkası, sayı ve eğri, seviye çubuğu). İlki kartın varsayılan çizimi.
- **Altındaki bilgiler**: Halo'nun altında bugünkü kWh, para ve bu ayın tutarı (fiyat yoksa bu hızla aylık tüketim).
- **Kademe ve yıllık sınır çubukları**: Halo'nun altında bu ayın kademe çubuğu ve bu yılın yıllık sınıra göre durumu.
- **Sütun** (Oto · 2 · 3 · 4): Kategori karolarında satırdaki karo. Oto, kategori sayısına uyar (2 yan yana, 4 ikiye iki, 6 üçe iki).
- **Sıra** (Kategoriler'deki sıra · Çok çekene göre): Kategori karolarının sırası: Enerji → Kategoriler'deki sıra ya da en çok çekene göre.
- **Kategorisiz karosu**: Kategoriye konmamış cihazların toplamı; hep sonda durur, kapatılabilir.
- **Küçük grafik** (24 saat · 7 gün · Yok): Kategori karosundaki küçük grafik; bütün kategoriler aynı ölçekte.
- **Kaç cihaz** (3 · 5 · 6 · 8 · 10): En çok çekenler listesinde kaç cihaz.
- **Kategori**: Listeyi tek bir kategoriyle sınırlar.
- **Beklemedekileri gizle**: 2 W altındaki cihazlar listede görünmez.
- **Gün** (7 · 30): Günlük tüketim grafiğinde kaç gün.
- **Birim** (kWh · Para): Günlük tüketim kWh ya da para olarak.
- **Çizgiler** (Kategoriler · Toplam): Son 24 saatte kategori çizgileri ya da tek toplam.
- **Küçük enerji değerleri**: Enerji kartı ekle satırında: seçilen değer kutuya uyan görünümle, öteki öğelerle aynı boyda eklenir.
- **Enerji sayfası**: Ekle → Oda ekle: hazır Enerji sayfası.

### 9. Işık efektleri (isteğe bağlı)

![Işık efektleri (isteğe bağlı)](guide/tr/effects.webp)

Lemur Light Effect Card ayrıca kuruluysa pano onu kendiliğinden tanır: üst şeritte **Efektler** düğmesi çıkar, dokununca efekt ekranı o oda için açılır.

Senaryolara efekt düğmeleri eklenebilir; odada efekt oynarken ışık karoları efektin renkleriyle parlar.

Kurulu değilse bu düğmeler görünmez, başka hiçbir şey değişmez.

**Seçenekler**

- **Üst şeritte Efektler**: Üst şeritte efekt ekranını açan düğme (Görünüm → Efekt düğmesi).
- **Efektler de hizalı alanda**: Oda düğmeleri sütuna hizalıyken Efektler de hizalı alanda dursun (Görünüm → Üst şerit).
- **Efekt ekranı**: Senaryo kutusuna eklenen, efekt ekranını açan düğme.
- **Efekti durdur**: Odadaki efekti durduran düğme.
- **Efekt ekranı**: Işığa basılı tutunca doğrudan efekt ekranı (Görünüm → Işık penceresi).

### 10. Telefonda

![Telefonda](guide/tr/phone.webp)

Aynı pano telefonda kendiliğinden telefon düzenine geçer; ayrı bir pano gerekmez. Dikey tablette de aynı düzen kullanılır.

Gezinme altta kategorilerle (Işıklar, İklim, Senaryolar, Kameralar, Enerji), altta odalarla ya da üstte odalarla olabilir. Işıklar karo ya da tek sıra; tek tek kutular için ikili sıra da seçilir. Işık penceresi alttan açılır.

Telefonda kutuların çerçevesi ince, ışıklara ve düğmelere daha çok yer kalır. İstersen kutular çerçevesiz olur: kutular çizilmez, başlıklar küçük etiket olur.

Işıklar kategorisinde üstteki oda şeridinde sağa sola kaydırarak odalar arasında geçilir; **Tümü** bütün evin ışıklarıdır. Saatte parlaklık açıksa üstteki sayfa adı ile saatin olduğu satır sağa sola kaydırılır; bu satırda kaydırınca oda değişmez.

Hepsi yönetim panelinde **Görünüm → Telefonda** satırında. Tablet hiçbirinden etkilenmez.

**Seçenekler**

- **Gezinme** (Altta kategoriler · Altta odalar · Üstte odalar): Telefonda gezinme.
- **Işıklar** (Kutudaki gibi · Karo · Tek sıra): Telefonda ışıklar.
- **Işık penceresi alttan**: Işık ve perde penceresi alttan açılır, aşağı çekince kapanır.
- **Kutuların çerçevesi** (Çerçeveli · Çerçevesiz): Çerçevesiz: telefonda kutuların çerçevesi çizilmez, başlıklar küçük etiket olur; ışıklara daha çok yer kalır (Görünüm → Telefonda).
- **Telefonda ve dikey tablette de**: Saatte parlaklık telefonda ve dikey tablette de çalışsın (Görünüm → Üst şerit).

## Düzenlemek

### 11. Yönetim paneli

![Yönetim paneli](guide/tr/admin.webp)

Sol menüdeki **Lemur Home Dashboard** (yalnız yöneticiler görür). Solda panon durur, sağda dört kategori: **Ekle**, **Görünüm**, **Enerji**, **Ayarlar**. Satıra dokununca içeriği yerinde açılır.

Panodaki bir şeyi değiştirmek için **ona dokun**: karo, kutu ya da üstteki oda düğmesi. Ayarları sağda açılır. Yerini değiştirmek için **tutup sürükle**.

Üstteki **Dene** panoyu gerçek pano gibi çalıştırır: odalar arasında gez, ışığa dokun, basılı tutup penceresini aç. Dokunduğun cihaz evde de çalışır; yalnız ekranda denemek için üstteki **Cihazlar gerçekten çalışsın** anahtarını kapat. **Düzenlemeye dön** ile kaldığın yere dönersin.

Kaydet düğmesi yok: her değişiklik hemen kaydedilir, açık tabletler kendiliğinden yenilenir. **Geri al** ve **ileri al** sağ üstte; Ctrl+Z de çalışır.

Aradığını bulamazsan üstteki kutuya yaz: "saat", "renk", "yedek"... Her ayarın köşesindeki **i** ne yaptığını panonun küçük bir örneğiyle gösterir.

**Seçenekler**

- **Önizleme** (Tablet 16:10 · Tablet 4:3 · Geniş 16:9 · Dikey · Telefon · Duvar · Özel · Bu ekran): Önizleme ekranı. Duvar, duvardaki küçük ekranların (Shelly Wall Display gibi) kendi düzenidir: cihazları seçersin, sayfada 1, 2, 4 ya da 6 büyük düğme olur, kendi panosu kenar çubuğuna gelir. Dikey, gerçek dikey tablet gibi telefon düzeninde çizilir. **Özel**: cihazının çözünürlüğünü yaz, önizleme o oranla çizilir; tablette çözünürlük olduğu gibi (ör. 2560 × 1600), telefonda tarayıcının gördüğü genişlik (ör. 412 × 915). Değer bu tarayıcıda hatırlanır.
- **Düzenlenen** (Tablet · Telefon): Önizlemede Telefon seçiliyken değişiklikler yalnız telefona gider.
- **Geri al**: Her değişiklik geri alınabilir: sağ üstteki ok, değişiklikten sonra çıkan bildirim ya da Ctrl+Z.
- **Yıldız ver**: Panoyu beğendiysen projenin GitHub sayfasını açar; hatırlatma ya da sayım yok.
- **Önerilen ürünler**: Önerilen ürünler penceresini açar.

### 12. Birden çok tablet

![Birden çok tablet](guide/tr/profiles.webp)

Mutfaktaki tablet salondakinden farklı görünebilir. **Ayarlar → Birden çok tablet → Yeni tablet düzeni…** ile başla; sonra panonun üstündeki seçiciden hangi düzeni değiştireceğini seç.

**Ana düzeni kopyala** bağımsız odalar ve telefon düzeni oluşturur. **Ana düzeni kullan** seçilirse odalar ve kutular ana panoyla birlikte değişir; ayırmak istersen **Düzeni ayır**'a dokun.

**Bu tablet için pano oluştur** düzeni Home Assistant'ın kenar çubuğuna ayrı bir pano olarak ekler; tablette onu aç. Aynı satırdan bir farkı silip ana değere dönebilirsin.

Düzen, panonun strateji yapılandırmasındaki `profile:` alanından seçilir. Silinen bir düzenle aynı adla yeni bir düzen açarsan onun kimliğini yeniden kullanır; eski kimliğe bağlı panolar yeni düzeni gösterir.

**Seçenekler**

- **Yeni tablet düzeni…** (Ana düzeni kopyala · Ana düzeni kullan): Yeni profilin düzenini seç.
- **Bu tablet için pano oluştur**: Profili Home Assistant kenar çubuğundan aç.

### 13. Odalar

![Odalar](guide/tr/tabs.webp)

Üst şeritteki her düğme bir odadır. **Ekle → Oda ekle** evindeki odaları listeler; dokununca cihazlarıyla birlikte gelir. Sırasını değiştirmek için panoda oda düğmesini tutup sürükle; aynı iş **Ekle → Odaların sırası** satırında da yapılır.

Bir oda düğmesine panelde dokununca o odanın ayarları açılır: adı, simgesi, düğmesinde ne yazacağı, arka planı, sütunları.

Home Assistant alanına bağlı oda, efekt ekranında ve saatte parlaklıkta o alanı kullanır.

**Seçenekler**

- **Odanın adı**: Oda düğmesindeki ad.
- **Simge**: Oda düğmesinin simgesi.
- **Alan**: Odanın bağlı olduğu Home Assistant alanı: efekt ekranı ve saatte parlaklık onu kullanır.
- **Düğmenin çizimi**: Oda düğmeleri canlıyken üst şeritteki çizim; adından bulunur, buradan değiştirilir.
- **Sıcaklık sensörü**: Oda düğmesinin sağ üst köşesinde küçük rozet olarak gösterilecek sıcaklık sensörü (ör. 24,8°). Gösterme seçeneği değeri gizler.
- **Nem sensörü**: Oda düğmesinde sıcaklığın yanında gösterilecek nem sensörü (ör. %48). Telefonda yer açmak için yalnızca sıcaklık gösterilir.
- **Varlık sensörü**: Varlık algılandığında oda düğmesinin simgesinin arkasında yavaşça nefes alan hafif bir hâle gösteren varlık veya hareket sensörü. Seçimlerde bu alandaki sensörler önce listelenir; başka bir alandan da seçebilirsin.
- **Odanın arka planı** (Panodaki gibi): Bu odaya özel arka plan: renk ya da efekt. **Panodaki gibi** Görünüm → Arka plan'daki zemini kullanır. Telefona özel zemin seçildiyse telefonda o geçerli.
- **Alandan yeniden doldur**: Seçili alanın cihazlarıyla odayı baştan kurar.
- **Düzen** (Sütunlar · Serbest ızgara): Serbest ızgarada kutu ⠿ ile taşınır, sağ alt köşesinden büyütülür; ötekiler yer açar. Sütunlar'a dönünce eski düzen yerinde.
- **Ekrana sığdır** (Ekrana sığdır · Kaydırılabilir): (Serbest ızgara) Ekrana sığdır: düzen ekranı tam kaplar, kaydırma yok; satır sayısı 8-20 arası seçilir. Kaydırılabilir: satır yüksekliği sabit, sayfa aşağı uzar.
- **Boşlukları doldur**: (Serbest ızgara) Kutular sağa ve aşağı uzayıp boş hücreleri kapatır.
- **Dikey düzeni otomatiğe döndür**: (Serbest ızgara) Dikey ekranda düzen kendiliğinden 6 sütuna iner; orada değiştirirsen o ekranın kendi düzeni olur. Bu düğme onu siler, geniş düzenden yeniden türetir.
- **Sütunlar**: 1 ile 6 arası sütun; − ve + son sütunu kaldırır ya da ekler, genişlikler önizlemedeki çizgilerden sürüklenir. Boş sütun panoda çizilmez; düzenlemede içindeki **Bu sütunu kaldır** ortadaki boş sütunu da kaldırır, öbür sütunlar yerinde kalır.
- **Tablet düzeni** (Tablet düzeni · Eşit): Hazır sütun oranları; Tablet düzeni yalnız 3 sütunda.
- **Sütunu böl**: Bir sütunu kendi içinde 2-3 sütuna böler.
- **Oda** (Boş oda · Evindeki odalar · Kameralar sayfası · Enerji sayfası): Yeni oda ya da hazır sayfa.
- **Odayı kaldır**: Odayı panodan kaldırır (önce sorar, geri alınabilir).

### 14. Panoyu kur

![Panoyu kur](guide/tr/autosetup.webp)

**Ekle** kategorisinin üstündeki **Başla** ya da **Ayarlar → Yedek → Panoyu baştan kur** üç adımda sorar: hangi odalar ve cihazlar gelsin, nasıl görünsün, telefonda nasıl olsun.

Soldaki önizleme hayali bir evden; bitince pano senin odalarınla ve cihazlarınla kurulur. Beğenmezsen geri alabilirsin, ayarların kalır.

**Seçenekler**

- **Odalar**: Seçilen her oda üst şeritte bir düğme olur.
- **Ev**: Bütün evin özeti: odalardan sırayla ışıklar, senaryolar, iklim.
- **Diğer**: Seçilmeyen odaların ve alanı olmayan cihazların sayfası.
- **Neler dahil olsun** (Işıklar · Senaryolar · İklim · Süpürge · Medya · Kameralar · Enerji): Odalara hangi kutular girsin; Enerji seçilirse sonda bir Enerji sayfası açılır.
- **Görünüm** (Karo · Kaydırmalı çubuk · Telefonda çubuk): Işıkların görünümü.
- **İklim, süpürge ve değer kartları** (Halo · Sade): İklim ve süpürge kartları.
- **Işığa basılı tutunca** (Işık penceresi · HA penceresi · Efekt ekranı): Işık karosuna basılı tutunca açılan pencere.
- **Telefon** (Altta kategoriler · Altta odalar · Üstte odalar): Telefonda gezinme (önizlemede Telefon'a geçince görünür).
- **Işık penceresi** (Alttan açılsın · Ortada açılsın): Telefonda ışık penceresi.
- **Arka plan**: Arka plan; seçmezsen şimdiki kalır.
- **Işık efektleri** (Efektler açık · Efektler gizli): Efektler düğmesi (Light Effect Card kuruluysa).
- **Uygula**: Mevcut odaların yerine geçer; ayarlar kalır, geri al ile dönülür.

### 15. Cihaz eklemek

![Cihaz eklemek](guide/tr/add.webp)

**Ekle → Cihaz ekle**: önce türü seç (ışık, priz, iklim, sıcaklık...), sonra odayı aç. Cihazı tutup panoda istediğin yere sürükle; gideceği yer çizgili bir karo olarak görünür. Sürüklemek istemezsen cihaza dokun, sonra panoda yerine dokun. Başka bir odaya koymak için sürüklerken o odanın düğmesinde biraz bekle.

Eklenen ya da taşınan öğe girdiği kutunun şeklini alır: ışık kutusunda karo, senaryo kutusunda düğme, iklim kutusunda kart olur. Panodaki öğeleri de kutular arasında sürükleyebilirsin. Karoya dokununca köşesinde çıkan yuvarlaktan boyunu değiştir; boy ızgaranın gözlerine oturur.

Bir kutuya art arda eklemek için panoda o kutuya dokun, sonra **Cihaz ekle**: dokunduğun cihazlar o kutunun sonuna dizilir. Panoda zaten duran cihazın yanında **Panoda** yazar; başka bir kutuya yine ekleyebilirsin.

Adını hatırlamıyorsan cihazı evde aç ya da kapat: listenin üstünde **Az önce değişenler**'de belirir. Aramaya ad, oda, tür ya da marka yazılır (ör. "salon ışık"). Çok parçalı cihazlar tek satırdır, parçaları altında açılır.

**Kart ekle**'de panonun kartları (mama saati de burada), ara başlık ve Home Assistant kartları var; enerji kartları **Enerji kartı ekle** satırında. **Kutu ekle** yeni bir çerçeve açar.

**Seçenekler**

- **Cihaz türleri** (Işıklar · Priz, anahtar · Perde, panjur · İklim · Sıcaklık, nem · Kapı, hareket · Senaryolar · TV, müzik · Süpürge · Kamera · Enerji · Diğer): Üstteki karolar; köşelerinde o türde kaç cihaz olduğu yazar. Enerji: evin ve odaların gücü, bugünkü tüketim, tutarlar.
- **Ekle**: Evdeki cihazlardan seç; sürükle ya da dokunup yerini göster.
- **Hazır kart**: Kart ekle listesindeki kartlar: panonun kartları, Home Assistant kartları ve kurulu özel kartlar.
- **Evcil hayvan**: Besleme kartı.
- **Enerji kartı**: Enerji kartı ya da kutuya uyan bir enerji değeri; menü önizlemeli.
- **Alt başlık**: Kutunun içinde küçük bir ara başlık.
- **Boş karo** (Boş karo · Boş düğme): Yer tutan boş karo ya da düğme; sonra dokunup eylem verilir.

### 16. Karonun ayarları

![Karonun ayarları](guide/tr/item.webp)

Panoda bir karoya, düğmeye ya da karta dokun: ayarları sağda açılır. **Ad ve simge**, **Boyut**, **Dokununca**, **Biçim**, **Çizim**, **Renk**... Her değişiklik hemen kaydedilir ve solda görünür.

Dokununca ya da basılı tutunca: cihaz penceresi, aç / kapat, servis çalıştır, pencerede kart aç ya da hiçbir şey.

Perdenin çizimi, kameranın yenileme sıklığı gibi türe özel ayarlar da burada. En altta **Panodan kaldır** var; geri alınabilir.

**Seçenekler**

- **Ad**: Panoda görünen ad; şablon yazılabilir.
- **Simge**: Panonun simge setinden ya da mdi:... adıyla.
- **Açıkken simge** (Açıkken simge · Kapalıyken simge): Değer öğesinde açıkken ve kapalıyken ayrı simge.
- **Görünüm** (Karo · Düğme · Satır · Halo): Öğenin çizimi; türüne göre seçenekler değişir.
- **Karo çizimi** (Panodaki gibi · Sade · Canlı simge · Sahne): Bu karonun çizimi panodakinden farklı olabilir. **Sahne** ve **Oda** kendiliğinden bulunur, listeden de seçilir. Klima, petek, süpürge ve oynatıcı da **Görünüm: Karo** ile karo olur.
- **Oda düğmesinde sayılmasın**: Hiç kapatmadığın bir ışık (ör. TV eşitleme kutusu) oda düğmesini yanık göstermez; oda düğmeleri "Işığı yanan oda canlanır" iken görünür.
- **Dokununca** (Cihaz penceresi · Aç / kapat · Servis çalıştır · Pencerede kart aç · Hiçbir şey · Gelişmiş (YAML)): Dokununca ne olsun.
- **Basılı tutunca**: Basılı tutunca ne olsun; seçenekler aynı.
- **Dokununca onay iste**: Önce "çalıştırılsın mı?" diye sorar; soru yazılabilir.

### 17. Enerji sayfası

![Enerji sayfası](guide/tr/energy-settings.webp)

Yönetim panelinde **Enerji** kategorisi: Özet, Cihazlar, Kategoriler, Ev sayacı, Güneş ve batarya, Fiyat ve tarife, Faturalar, İpuçları, Aktar, Görünüm ve veri. **Özet** her satırın bugünkü durumunu gösterir; dokununca o satır açılır.

**Cihazlar:** odaya ya da kategoriye göre gruplu, her grubun toplamı yanında; üstte arama ve süzgeçler. Her satırda bir durum etiketi var: Ölçülüyor, Öğreniliyor, Öğrenildi, Hazır tablo, Tahmini ya da Kontrol et. Oda, Home Assistant'ta cihaza seçilen alandan gelir.

**Işık ekle** takip edilmeyen ışıkları odalarına göre listeler, toplu eklenir; **Ölçen cihaz ekle** güç ölçen cihazları getirir; **Başka cihaz** elle eklenir. Cihaza dokununca düzenleme sağdan açılır: **Bu ne?**, **Gücünü nereden biliyoruz?** ve **Değerler**. Ölçmeyen her cihaz için Home Assistant'ta bir güç ve bir enerji sensörü oluşur; kartlarda "~" ile görünür. Gerçek değeri **Öğren** ile prizle ölçülür (sonraki adım).

**Paylaşımlı priz:** bir prizde birden çok cihaz varsa prizin ayarında **Bu prize bağlı cihazlar**'ı işaretle. Onların gücü prizden çıkar, kalan pay ayrı satır olur; hiçbiri iki kez sayılmaz.

**Kategoriler:** ad, renk, sıra ve içindeki cihazlar; her biri için toplam güç ve kWh sensörü oluşur, Home Assistant'ın Enerji ayarlarına kendiliğinden eklenir. **Ev sayacı:** evin tamamını ölçen cihaz (Shelly Pro EM gibi) kendiliğinden bulunur; ev ölçülen değerle gösterilir, ölçülmeyen pay fatura girmeden bulunur. **Güneş ve batarya:** yalnız açtığının ayarları görünür; şebeke kesilip ev bataryadan beslenince akış kartı kesintiyi gösterir.

**Fiyat ve tarife** üç adım: faturandaki tarife, 1 kWh'in fiyatı ve yılın gidişi (bu yılın toplamı, bu hızla yıl sonu, yıllık sınırı geçeceğin gün, son kaynak fiyatının başlayacağı gün). Fatura girmeden çalışır: yılın toplamı Home Assistant'ın kayıtlarından gelir; 2 haftadan az kayıt varsa yıl sonu tahmini yapılmaz. **Faturalar** hesabı kesinleştirir. **Aktar** başka bir eklentiyle kurulmuş sanal cihazları ve grupları önce gösterir, onaylayınca panele getirir.

**Seçenekler**

- **Faturanda hangi tarife var?** (Kademeli · Üç zamanlı · Son kaynak · Bilmiyorum · Sabit fiyat): Kademeli: günde ortalama 8 kWh'e kadar ucuz, üstü pahalı. Üç zamanlı: gündüz 06-17, puant 17-22, gece 22-06. Son kaynak: yıllık sınırı geçtiysen. Bilmiyorum: birim fiyat son faturadan. Sabit fiyat: her kWh aynı.
- **Resmi fiyatları yaz**: Kademede ve üç zamanlıda EPDK 4 Nisan 2026 tarifesini vergiler dahil yazar. Tarife değişince güncellemen gerekir.
- **Daha kesin olsun (isteğe bağlı)**: 1 Ocak'tan son faturaya kadarki kWh ve geçen yılın toplamı; boşsa Home Assistant'ın kayıtları kullanılır.
- **Sınır (kWh/yıl)** (Yıla göre · Elle): Daha kesin olsun'da. Yıla göre 3.000 kWh (EPDK 30 Ekim 2026 kararı). Geçilirse geçildiği ayı izleyen 3. ayın 1'inden yıl sonuna kadar son kaynak fiyatı. Elle: ticarethane ya da farklı bir sınır.
- **Fatura ekle**: Dönem başı ve sonu, kWh ve toplam tutar.
- **Süzgeçler** (Hepsi · Işıklar · Ölçen · Tahminiler · Kontrol et · Odası yok): Cihazlar listesini daraltır. Odası yok: oda toplamlarına girmeyen cihazlar.
- **Işık ekle**: Takip edilmeyen ışıklar odalarına göre; hazır tablosu olanlar ölçülmüş değerle gelir.
- **Ölçen cihaz ekle**: Güç ölçen ama eklenmemiş cihazlar; enerji sensörü bulunursa o da gelir.
- **Gücünü nereden biliyoruz?** (Kendi ölçüyor · Işık: parlaklığa göre · Duruma göre · Açık / kapalı · Hep aynı · Yıllık etiket · Çevrimle): Cihazın gücünün hesap yolu; cihaza uyanlar listelenir, önerilen işaretli. Örnek: 2-60 W ışık %30 parlaklıkta 19,4 W; 250 kWh/yıl buzdolabı ortalama 28,5 W.
- **Kategori**: Cihazın kategorisi; buradan yeni kategori de açılır.
- **Bu prize bağlı cihazlar**: Paylaşımlı prizdeki öteki takip edilen cihazlar. Kalan payın adı isteğe bağlı; boşsa prizin adıyla görünür.
- **LED şerit**: Işığın düzenlemesinde: uzunluk ve adaptör gücü. Uzunluk değişince tablo orantılı ölçeklenir, adaptör gücünü geçmez.
- **Evin sayacı yap**: Güç, alınan ve verilen kWh ve gerilim aynı cihazdan. Sayaç Enerji ayarlarına şebeke kaynağı olarak eklenir; orada zaten bir şebeke sayacı varsa dokunulmaz.
- **Güneş enerjisi var**: Üretim ve şebeke sensörleri; üretim Enerji ayarlarına güneş kaynağı olarak eklenir.
- **Batarya var**: Batarya sensörleri; güneş olmadan da çalışır.
- **Tek sensör** (Tek sensör · Alınan ve verilen ayrı · Yok): Şebeke ölçümü: artı/eksi tek sensör ya da alınan ve verilen ayrı.
- **İşaret ters**: Batarya sensörü şarjı eksi gösteriyorsa.
- **Uzun süre açık kalan**: İpucu: bu güçten fazlasını bu süreden uzun çeken cihaz (varsayılan 300 W, 3 saat).
- **Düğmesinde nokta**: İpucu varken Enerji sayfasının düğmesinde küçük nokta (varsayılan kapalı).
- **Gizlenenleri geri getir**: Basılı tutarak gizlediğin ipuçlarını geri getirir.
- **Enerji ayarlarıyla eşle**: Görünüm ve veri: cihazlar, kategoriler ve güneş Home Assistant'ın Enerji panosunda da görünsün.
- **Evin toplam gücü** (Kategorilerin toplamı): Görünüm ve veri: Halo'nun gösterdiği toplam güç.
- **Bekleme gücü** (Son 24 saatin en düşüğü): Görünüm ve veri: bekleme kartının gücü.
- **Halo renk sınırları (W)**: Görünüm ve veri: Halo'nun yeşil, sarı ve turuncu sınırları (varsayılan 300 / 800 / 1800 W).
- **Işık karosunda watt** (Kapalı · Açıkken · Hep): Görünüm ve veri: güç ölçen ya da tahmini değeri olan ışık ve prizlerin karosunda anlık watt.
- **Tahmini değerleri ayır**: Görünüm ve veri: tahmini watt "~" ile ve morla.
- **Ölçülmeyen karo**: Görünüm ve veri: ölçülmeyen pay kategori karolarında.

### 18. Öğren

![Öğren](guide/tr/learn.webp)

Güç ölçmeyen akıllı bir cihazın gerçek değeri bir kez güç ölçen bir prizle (ya da 1PM tipi bir röleyle) öğretilir; sonra priz başka cihaza taşınır. Enerji → Cihazlar → cihaz → **Öğren**.

Başlamadan üç kontrol: prizi seç, **Prizde yalnız bu cihaz var**'ı işaretle ve **Dene**'ye bas. Cihaz bir kez açılıp kapanır, prizin değeri değişmeli. Eksik adım düğmenin yanında yazar.

Işıkta önce ortak havuza bakılır. Yoksa bekleme, kısa bir renk yoklaması, ardından bütün beyaz tonlar ve renkler her birinde 8 parlaklıkla ölçülür; sonra ışığın efektleri (atlanabilir). Ölçüm Home Assistant'ın içinde, arka planda sürer. Duraklatılabilir; ışık başka yerden değiştirilirse durur; sonunda ışık eski durumuna döner.

Tutarlılık için yalnız komuttan sonra gelen okumalar sayılır; lamba rengi ve parlaklığı almadıysa komut yeniden gönderilir. Priz koparsa ondan hemen önceki adımlar, tuhaf görünen hücreler (art arda aynı değer, parlaklık artarken düşen güç) yeniden ölçülür. Prizin okuyamadığı düşük güçler 0 W yazılmaz, satırdan hesaplanır; okunamayan bekleme, ağdaki ışıkta 0,4 W sayılır.

Bitince sonucu görüp **Kaydet**; aynı modeldeki öteki ışıklara tek dokunuşla uygulanır. Home Assistant yeniden başlarsa yarım kalan öğrenim kaldığı adımdan sürer; biten ama kaydedilmemiş sonuç da kaybolmaz.

TV, klima gibi durumu olan cihazlarda her durumun ortalaması sen cihazı kullanırken toplanır. Buzdolabı gibi hep açık cihazlarda prizin günlerce ortalaması alınır; **Bitir ve kaydet** ile cihaz o watt ile Sabit olur. Aynı anda en çok 3 ışık öğrenilir, bir priz tek cihazı ölçer. Ölçümünü ortak havuza gönderebilirsin: otomatik kontrol edilir (0 W hücre, takılan ya da yavaş priz, okunamayan düşük güçler); model havuzdaysa ve ölçümün tutarlıysa kendiliğinden eklenir, bir modelin ilk ölçümü onay bekler.

**Seçenekler**

- **Ölçen priz**: Güç ölçen priz ya da röle; yeni değer gönderme sıklığı yanında yazar (süreyi o belirler).
- **Prizde yalnız bu cihaz var**: Prizde başka bir şey varsa ölçüm yanlış çıkar.
- **Dene**: Cihazı bir kez açıp kapatır; prizin değiştiği görülmeli.
- **Ölçmeye başla**: Tam ölçümü başlatır; adım sayısı ve yaklaşık süre önce yazar.
- **Efektleri atla**: Ölçülen efektler kalır, kalanlar ortalamayla hesaplanır.
- **Kaldığı yerden devam et** (Kaldığı yerden devam et · Baştan başlat): Durmuş ya da hata vermiş ölçümde: ölçülen adımlar korunarak sürer ya da baştan başlar.
- **Yeniden ölçülen**: Sonuçta yeniden ölçülen hücre sayısı.
- **Prizin okuyamadığı**: Sonuçta prizin okuyamadığı hücre sayısı; bunlar satırdaki değerlerden hesaplanır.
- **Şerit LED**: Şeritte uzunluk ve adaptör gücü; tablo uzunluğa göre uyarlanır, adaptör gücünü geçmez.
- **Kaydet ve öğren**: Yeni cihaz eklerken öğrenmeyi hemen başlatır.

### 19. Kartlar ve değerler

![Kartlar ve değerler](guide/tr/cards.webp)

Bir kutuya sensör, zamanlayıcı, sayaç gibi değerler ve herhangi bir kart eklenebilir (**Ekle → Kart ekle**).

Değer karoları simge, değer ve ad gösterir; çalışan zamanlayıcı geri sayar. Kartlar panonun kendi kartlarından, Home Assistant kartlarından ya da kurulu özel kartlardan seçilir; üstteki arama hepsine bakar.

**Seçenekler**

- **Hazır kart** (Halo kartları · Home Assistant kartları · Kurulu özel kartlar · YAML ile yaz): Kart seçici.
- **Görsel** (Görsel · YAML): Seçilen kart görsel düzenleyicisi ve canlı önizlemesiyle açılır; istersen YAML.
- **Yükseklik** (Otomatik · 1 · 1,5 · 2): Kart ve Halo öğesinin yüksekliği (satır).
- **Pencerede kart aç**: Bir düğmeye verilince kart, ışık penceresi gibi panonun penceresinde açılır.
- **İkinci satır** (Durum · Son değişim · Öznitelik · Yazı ya da şablon): Değer öğesinin ikinci satırı.
- **Ad üstte, değer altta**: Değer öğesinde ad üstte, değer altta.
- **Halo**: Sayısal değeri Halo sensör kartı olarak gösterir.
- **Değere göre renk**: 4 sınır, 5 renk: değere göre çerçeve, değer ve simge rengi.
- **Duruma göre renk**: Bir varlığın durumunu renge eşler; metin değerlerde de çalışır.

### 20. Kutular ve sütunlar

![Kutular ve sütunlar](guide/tr/sections.webp)

Kutu, cihazların durduğu çerçevedir. Her kutuya her şey eklenebilir, her öğe kendi türüne göre görünür.

Panoda kutuyu tutamağından sürükleyip başka sütuna taşı; karoyu kendisinden sürükleyip sırala ya da başka kutuya götür. Sütunların genişliği aralarındaki çizgiden sürüklenir.

Kutuya dokununca ayarları açılır: başlık, içindekilerin sırası, karo ya da çubuk, yan yana kaç tane, panodaki yeri, boşluk ve dizilim.

**Seçenekler**

- **Başlık**: Kutunun başlığı; boş bırakılabilir.
- **Sütun**: Kutunun durduğu sütun.
- **Doldurma** (İçeriğe göre · Kutuyu doldur): Düğmeler ve karolar kutunun yüksekliğine eşit dağılsın mı.
- **Hizalama** (Üst · Orta · Eşit dağıt): İçerik kutudan kısaysa nereye dursun.
- **Aralık** (Otomatik · 0 · 6 · 12 · 18 · 24): Öğeler arası boşluk (piksel).
- **Bölümü sil**: Kutuyu siler (önce sorar, geri alınabilir).

### 21. Simge seçici

![Simge seçici](guide/tr/icons.webp)

Simge alanlarının yanındaki düğme. Panonun renkli simge setinden seçilir; önce o şeye uygun olanlar önerilir, arama Türkçe kelimeleri de tanır.

★ işaretliler panoya özel çizimler. Light Effect Card kuruluysa efekt simgeleri de seçilebilir.

İstersen `mdi:...` adını doğrudan yazarsın.

**Seçenekler**

- **Önerilen**: O şeye uygun simgeler önce.
- **Tüm simgeler**: Bütün set; arama Türkçe kelimeleri de tanır.
- **Efekt simgeleri**: Light Effect Card kuruluysa onun efekt simgeleri.

### 22. Görünüm

![Görünüm](guide/tr/style.webp)

**Görünüm** kategorisi panonun nasıl duracağını toplar. Seçeneklerin üstünde panonun küçük hali durur; dokununca panon hemen değişir, beğenmezsen geri al.

**Çizim:** karolar sade simge, canlı simge ya da cihazın ışığıyla aydınlanan küçük bir sahne olur. Senaryo düğmeleri, oda düğmeleri ve enerji kartları da ayrı ayrı canlı yapılabilir. Çizim cihazın simgesinden, adından ve modelinden kendiliğinden bulunur; yanlışsa karoya dokunup değiştir.

**Panonun geneli:** arka plan (30 efekt renk, koyu, siyah, istediğin renk ya da kendi resmin), üst şerit, iklim kartları, tema. **Pencere ve telefon:** ışığa basılı tutunca açılan pencere ve telefonun görünümü.

Değiştirmeden önce hayali bir evde denemek istersen en alttaki **Örnek evde dene**.

**Seçenekler**

- **Benim evim** (Benim evim · Örnek ev): Önizlemede kendi panon ya da örnek ev.
- **Karo çizimi** (Sade · Canlı simge · Büyük karoda sahne · Her karoda sahne): Karoların içi nasıl çizilsin; kutuda ve tek karoda ayrıca seçilebilir.
- **Sahnenin biçimi** (Canlanan karo · Tam karo): Canlanan karo kapalıyken yalnız cihazı gösterir; Tam karo sahneyi hep gösterir.
- **Senaryo düğmeleri** (Sade · Basınca canlanır · Son senaryo canlı kalır): Senaryo düğmesi basınca kısa süre canlanır ya da son senaryo, başka biri çalışana kadar canlı kalır.
- **Oda düğmeleri** (Sade · Seçilen oda canlanır · Işığı yanan oda canlanır): Üst şeritte odanın çizimi: seçilen oda ya da içinde ışık açık olan her oda canlanır.
- **Enerji kartları** (Standart · Canlı): Enerji kartlarında simge yerine cihazın çizimi; o an elektrik çeken aydınlanır.
- **Karo** (Karo · Kaydırmalı): Tablette ışıklar.
- **İklim, süpürge ve değer kartları** (Halo · Sade · Canlı): Tablette iklim ve süpürge kartları. Canlı: solda cihazın kendisi canlanır; medya oynatıcı, makine takibi ve Halo görünümlü değerler de aynı görünümde kart olur.
- **Işığa basılı tutunca** (Işık penceresi · HA penceresi · Efekt ekranı): Işığa basılı tutunca açılan pencere; seçince önizlemede denenir.
- **Gezinme** (Altta kategoriler · Altta odalar · Üstte odalar): Telefonda gezinme, ışıklar ve ışık penceresi.
- **Arka plan** (Efekt · Koyu · Siyah · Renk · Resim): Pano zemini.
- **Efekt**: 30 efekt renk: Meditasyon (varsayılan), Kutup ışığı, Ateş, Gün batımı, Okyanus ve daha fazlası.
- **Resim**: HA'nın www klasöründeki bir resim (/local/zemin.jpg) ya da bir internet adresi.
- **Işık efektleri**: Efektler düğmesini açar ya da gizler; kurulu değilse kartı anlatır.

### 23. Telefona özel düzen

![Telefona özel düzen](guide/tr/phone-layout.webp)

Panonun üstündeki **Telefon**'a geç: pano telefon olur ve değişiklikler yalnız telefona yazılır, tablet aynı kalır.

Gezinme, ışıklar, kutuların çerçevesi, ışık penceresi, simge stili, iklim kartları ve zemin **Görünüm → Telefonda** satırında.

Telefonda bir kutuya dokununca o kutunun telefondaki hali açılır: görünsün mü, nasıl dursun, içindekilerden hangileri gelsin, katlanır gruplar. Kutunun adı, yeri ve cihazları tabletle ortaktır. **Telefonu tabletle aynı yap** telefona özel her şeyi siler.

**Seçenekler**

- **Telefonda görünür** (Telefonda görünür · Telefonda gizli): Kutuyu telefonda göster ya da gizle.
- **Telefonda görünüm** (Tabletteki gibi · Karo · Tek sıra · İkili sıra): Karolu kutunun telefondaki görünümü. **Tek sıra:** her ışık bir satır. **İkili sıra:** iki kaydırma çubuğu yan yana (dokun aç/kapat, kaydır parlaklık).
- **Telefonda satırdaki karo** (Oto · 2 · 3 · 4 · 5): Telefonda satırdaki karo.
- **Kutuların çerçevesi** (Çerçeveli · Çerçevesiz): Çerçevesiz seçilince telefonda kutular çizilmez, başlıklar küçük etiket olur.
- **Telefonda görünen öğeler**: Öğeleri tek tek telefonda gizle; önizlemede sürükleyerek sırala.
- **Katlanır gruplar** (Katlanır grup ekle): Kutuya dokun → **Katlanır gruplar** → **Katlanır grup ekle**, adını ve simgesini ver, içine alınacak öğeleri işaretle. Gruptakiler kutunun sonunda tek satırda toplanır; satırda kaç öğe ve kaçının açık olduğu yazar (ör. 12 öğe · 3 açık), dokununca açılır.
- **Telefonda adı** (Telefonda adı · Telefonda simgesi · Oda düğmesi telefonda): Telefonda oda düğmesine dokun: gizle, telefona özel ad ve simge ver. Telefondaki sıra **Ekle → Odaların sırası** satırından değişir.
- **Simge stili** (Simge stili · İklim ve süpürge kartları · Zemin): Telefona ayrı stil (Görünüm → Telefonda).
- **Tablettekine dön**: Bir ayarı tablettekine döndürür.
- **Telefonu tabletle aynı yap**: Telefona özel her şeyi siler; önce sorar.

## Daha fazlası

### 24. Ayarlar ve üst şerit

![Ayarlar ve üst şerit](guide/tr/settings.webp)

**Ayarlar** kategorisi: ekran ve dil, yaz ve kış, birden çok tablet, duvar anahtarları, güncelleme, yedek, önerilen ürünler, yardım. Evdeki bütün tabletlere uygulanır.

**Saat alanı (Görünüm → Üst şerit):** saat, tarih ve hava durumu ayrı ayrı açılıp kapatılır. Hava durumu için bir Home Assistant kaynağı seç. Saat kapalı olsa da saatte parlaklık çalışır.

**Işık penceresi (Görünüm → Işık penceresi):** penceredeki hazır beyaz tonları ve hazır renkler buradan değiştirilir. Beyaz tonunda Kelvin değerini yaz (1500 - 9000, en çok 6 düğme). Hazır renkte bir renge dokunup değiştir, artı ile yenisini ekle (en çok 12).

**Saatte parlaklık:** saatin olduğu alanı sağa sola kaydırınca o odada açık bütün ışıkların parlaklığı birlikte değişir; en sola çekince kapanırlar, hepsi kapalıyken kaydırınca en son açık olanlar yanar. Telefonda ve dikey tablette sayfa adı ile saatin olduğu satır kaydırılır.

**Güncelleme** satırından yeni sürüm kurulur. **Yedek** her şeyi tek dosyada indirir; **Yardım → Sorun bildir** GitHub'da kayıt açar.

**Seçenekler**

- **Sürüm ve güncelleme**: Yüklü sürüm, Yenilikler ve güncelleme; yeni sürüm buradan indirilir ve HA yeniden başlatılır.
- **Dil** (Otomatik · Türkçe · English): Panonun dili.
- **Mevsim** (Otomatik · Yaz · Kış): İklim kutusunda yazın klimalar, kışın petekler. Otomatik: Mayıs-Eylül yaz.
- **Önerilen ürünler** (Göster · Gizle): Panonun üstündeki Önerilen ürünler düğmesini gösterir ya da gizler.
- **Simge stili** (Otomatik · Renkli · Düz · Tek renk): Simgelerin renklendirilmesi.
- **Bu ekranda** (Ortak ayar · En çok canlı simge · Sade): Yalnız bu cihazda geçerli: zayıf tablette daha hafif çizim. Yavaş ekranda pano kendiliğinden hafif çizime geçer.
- **Işıkta ışığın rengi**: Tek renkte açık ışığın simgesi lambanın kendi renginde.
- **Oda düğmelerini sütuna hizala**: Oda düğmeleri seçilen sütunun sağ kenarında biter, aradaki alanı eşit paylaşır.
- **Oda düğmelerinin boyutu**: Oda düğmelerinin genişliği ve yüksekliği (varsayılan 235 × 155).
- **Saat**: Saat alanındaki saat gösterimini açar veya kapatır. Varsayılan açık.
- **Tarih**: Saat alanında gün ve tarihi gösterir. Saatten bağımsız açılıp kapatılabilir.
- **Hava durumu**: Seçili hava durumu kaynağının güncel koşulunu ve sıcaklığını gösterir. Saat ve tarihten bağımsızdır.
- **Hava durumu kaynağı**: Home Assistant hava durumu varlığı. Tahmin isteği veya ek servis çağrısı yapılmaz.
- **Saatte parlaklık**: Saatin olduğu alanı kaydırınca odadaki açık ışıkların parlaklığı birlikte değişir.
- **Görünüm** (Gizli · Kutu): Gizli: yalnız saat görünür, kaydırınca belirir. Kutu: oda düğmeleri gibi bir kutu.
- **Telefonda ve dikey tablette de**: Telefonda ve dikey tablette saatin olduğu satır kaydırılır; kapatınca bu satır kaydırılamaz.
- **Simge**: Solda ampul simgesi.
- **Parlaklık göstergesi** (Kaydırırken · Hep): Parlaklık göstergesi yalnız kaydırırken ya da açık ışık varken hep görünür.
- **Home Assistant teması**: Açılır pencerelerin kullanacağı HA teması.
- **Üst barı gizle** (Gizleme · Telefon ve tablette · Her yerde): HA'nın başlık çubuğu bu panoda gizlenir (Tablette tam ekran).
- **Yan menüyü gizle** (Gizleme · Telefon ve tablette · Her yerde): HA'nın sol menüsü bu panoda gizlenir; kenardan kaydırınca açılır.
- **Panonun ölçeği**: Tasarım genişliği ve referans yüksekliği; pano ekrana bu oranla ölçeklenir.
- **Sorun bildir**: Sürüm ve cihaz bilgisiyle GitHub'da kayıt açar; oda, cihaz ya da kişi adı eklenmez.
- **Yedeği indir** (Yedeği indir · Yedekten geri yükle): Odalar, kutular, ayarlar ve hayvanlar tek dosyada; geri yüklemeden önce sorar.

### 25. Tablette tam ekran

![Tablette tam ekran](guide/tr/kiosk.webp)

**Ayarlar → Ekran ve dil** satırındaki **Üst barı gizle** ve **Yan menüyü gizle** Home Assistant'ın başlığını ve sol menüsünü yalnız bu panoda kapatır. Duvardaki tablet tam ekran pano olur.

İkisi de üç seçenekli: **Gizleme**, **Telefon ve tablette** (bilgisayarda görünür kalır) ya da **Her yerde**.

Gizli yan menü bilgisayarda fare ekranın sol kenarına gidince açılır. Telefonda ve tablette sol kenardan sağa kaydır: iPhone ve iPad'de bunu Home Assistant uygulaması, Android'de (HA uygulaması, Fully Kiosk, tarayıcı) pano yapar. Android'in geri hareketi en kenarı kullandığı için kaydırmaya biraz içeriden başla. Menünün dışına dokununca yine gizlenir.

Üst bar gizliyken iPhone'da pano saat ve pil şeridinin altından başlar; iPad'de üstteki şerit panonun zemin rengini alır.

**Seçenekler**

- **Üst barı gizle** (Gizleme · Telefon ve tablette · Her yerde): HA'nın başlık çubuğu.
- **Yan menüyü gizle** (Gizleme · Telefon ve tablette · Her yerde): HA'nın sol menüsü; gizliyken kenardan kaydırınca açılır.

### 26. İnce ayarlar

![İnce ayarlar](guide/tr/advanced.webp)

**Sadece şu durumda göster:** öğe, seçilen varlık belli bir durumdayken görünür. **Değere göre renk** ve **Duruma göre renk:** sayı ya da duruma göre renk.

**İkinci satır** ve **şablon:** ad ve alt satıra Home Assistant şablonu yazılabilir. **Dokununca onay iste:** düğme önce sorar.

**Yedek kontrol:** iki kez görünen lambanın ikinci kopyası; lamba cevap vermezse komut yedekten gider. **Duvar anahtarları:** yalnız sinyal veren röleyi bir lambaya bağlar.

**Seçenekler**

- **Boyut** (1×1 · 2×1 · 1×2 · 2×2 · Satır boyu): Karonun ızgarada kapladığı yer.
- **Simge boyutu** (Otomatik · Küçük · Orta · Büyük): Simge ve yazı boyutu.
- **Renkler** (Simge · Açıkken · Arka plan): Simge rengi, açıkken renk ve arka plan tonu.
- **Sadece şu durumda göster** (şuna eşitse · şunlardan biriyse · şunlar değilse): Öğe yalnız seçilen varlık şu durumdayken görünür; yoksa yerinde boşluk kalmaz.
- **İkinci satır**: Ad ve ikinci satıra Home Assistant şablonu ({{ }}) yazılabilir.
- **Yedek kontrol**: İki kez görünen lambanın ikinci kopyası; cevap gelmezse komut oradan gider, karoda turuncu nokta çıkar.
- **Duvar anahtarları** (Parlaklık % · Kelvin): Yalnız sinyal veren röle bir lambaya bağlanır; açarken parlaklık ve kelvin verilebilir (Görünüm → Üst şerit).

### 27. Önerilen ürünler

![Önerilen ürünler](guide/tr/picks.webp)

Panonun üstündeki **Önerilen ürünler** düğmesi ya da **Ayarlar → Önerilen ürünler**: geliştiricinin kendi evinde kullandığı ve panelle denediği ürünler. Başlığın altında **Tanıtım** etiketi var.

Kategoriler, arama, bağlantı türü (Wi-Fi, Zigbee, Matter…) ve **Ölçümü hazır** süzgeci. Her kartta ne işe yaradığı, bağlantı türleri ve panelde gücünün hazır olup olmadığı yazar.

Mağaza düğmeleri ortaklık bağlantısıdır; fiyat değişmez. Telefon ve tablette ürün mağaza uygulamasında açılır. Bilgisayarda Amazon doğrudan açılır; Hepsiburada linki Home Assistant uygulaması üzerinden telefonuna bildirim olarak gider. Uygulama yoksa telefonla okutulacak kod ve **Bu bilgisayarda aç** çıkar.

Liste GitHub'dan güncellenir; yeni ürün için panel güncellemesi gerekmez. İstemezsen Ayarlar → Önerilen ürünler: Gizle.

**Seçenekler**

- **Kategori** (Hepsi · Işıklar · Priz ve röle · Anahtar ve panel · Kumanda · Sensör · İklim · Ağ ve hub · Diğer): Ürün kategorileri.
- **Ölçümü hazır**: Yalnız panelde gücü hazır olanlar: ölçüm tablosu olan ya da gücünü kendisi ölçen ürünler.
- **Panelde güç** (Ölçüm tablosu hazır · Kendisi ölçüyor · Ölçülüyor · Ölçüm gerekmez): Kartta ürünün gücünün panelde nasıl bilindiği.
- **Telefonuma gönder**: Bilgisayarda Hepsiburada linkini telefona bildirim olarak gönderir; birden çok telefonun varsa ilk seferde sorar.
- **Önerilen ürünler** (Göster · Gizle): Ayarlar → Önerilen ürünler: panonun üstündeki düğmeyi gösterir ya da gizler.

### 28. İpuçları

![İpuçları](guide/tr/tips.webp)

Bir şey ters giderse **Geri al** (Ctrl+Z). **Ayarlar → Yedek → Otomatik düzene dön** her şeyi baştan kurar.

HA'nın kendi düzenleyicisinde bu pano için "kontrolü al" dersen pano bu panelden kopar; düzenlemeyi hep buradan yap.

Bu rehber her zaman **Ayarlar → Yardım**'da.

**Seçenekler**

- **Geri al**: Son değişiklikleri geri alır.
- **Otomatik düzene dön**: Bütün odaları ve kutuları siler, panoyu evin alanlarından yeniden kurar; ayarlar kalır.
- **Yenilikler**: Güncellemeden sonra bir kez çıkar; Ayarlar → Sürüm'den yeniden açılır.
- **Rehber**: Bu rehber.
