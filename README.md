<div align="center">

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/hero.webp" alt="Lemur Home Dashboard" width="100%">

<br>

<a href="https://github.com/mendebur-lemur/lemur-home-dashboard/releases/latest"><img src="https://img.shields.io/github/v/release/mendebur-lemur/lemur-home-dashboard?style=flat-square&label=s%C3%BCr%C3%BCm&color=F2A93B&labelColor=1b2029" height="22"></a> <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration"><img src="https://img.shields.io/badge/HACS-Marketplace-41BDF5?style=flat-square&labelColor=1b2029" height="22"></a> <img src="https://img.shields.io/badge/Home%20Assistant-2024.8%2B-18BCF2?style=flat-square&labelColor=1b2029" height="22"> <a href="https://github.com/mendebur-lemur/lemur-home-dashboard/stargazers"><img src="https://img.shields.io/github/stars/mendebur-lemur/lemur-home-dashboard?style=flat-square&label=y%C4%B1ld%C4%B1z&color=8A5CF6&labelColor=1b2029" height="22"></a>

Türkçe · <b><a href="README.en.md">English</a></b>

<b><a href="#kurulum">Kurulum</a> · <a href="#canlı-karolar">Canlı karolar</a> · <a href="#kontrol-kartları">Kontrol kartları</a> · <a href="#enerji">Enerji</a> · <a href="#yönetim-paneli">Yönetim paneli</a> · <a href="#telefon">Telefon</a> · <a href="docs/REHBER.md">Görselli rehber</a></b>

</div>

<br>

Entegrasyonu ekle, pano evindeki cihazlardan kendiliğinden kurulsun: odalar, ışıklar, senaryolar, iklim, perdeler, medya, kameralar ve enerji. Duvar tabletleri için tasarlandı, telefonda kendi düzenine geçer.

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/demo.webp" alt="Pano kullanımda" width="100%">

<table>
<tr>
<td width="25%" valign="top"><b>Kendiliğinden kurulur</b><br>Kod yazmazsın. Odalar Home Assistant alanlarından gelir.</td>
<td width="25%" valign="top"><b>Eklenti istemez</b><br>Kartlar, simgeler ve çizimler pakette. Başka kart ya da tema gerekmez.</td>
<td width="25%" valign="top"><b>Sürükleyerek düzenlenir</b><br>Panonun üstünde. Değişiklik bütün ekranlara aynı anda gelir.</td>
<td width="25%" valign="top"><b>Eski tablette de çalışır</b><br>iOS 12 ve sonrası. Zayıf ekranda çizimler kendiliğinden hafifler.</td>
</tr>
</table>

<div align="center">

**Üç adımda kur**

<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Marketplace ya da HACS’ta aç"></a> &nbsp; <a href="https://my.home-assistant.io/redirect/config_flow_start/?domain=lemur_home_dashboard"><img src="https://my.home-assistant.io/badges/config_flow_start.svg" alt="Entegrasyonu ekle"></a>

<b>1.</b> İlk düğmeyle indir, Home Assistant’ı yeniden başlat<br><b>2.</b> İkinci düğmeyle entegrasyonu ekle<br><b>3.</b> Sayfayı yenile, pano sol menüde

Adım adım anlatım <a href="#kurulum">Kurulum</a> bölümünde.

</div>

## Canlı karolar

Cihaz kapalıyken karoda sade çizimiyle durur. Yanınca ya da çalışınca canlanır, ışığı kendi renginde düşer. Işık, beyaz eşya, mutfak, iklim, medya, bahçe ve güvenlik için 230’dan fazla çizim var.

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/live-tiles.webp" alt="Canlı karolar: beyaz eşya, mutfak, iklim, medya, bahçe ve güvenlik" width="100%">

Görünümü sen seçersin (**Görünüm → Çizim**). Varsayılan **Sade**’dir:

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/styles.webp" alt="Sade, Canlanan karo ve Tam karo" width="100%">

- **Sade:** hareketsiz simge.
- **Canlı simge:** cihaz çalışırken simgesi hareket eder.
- **Büyük karoda sahne / Her karoda sahne:** karo, cihazın ışığıyla aydınlanan küçük bir sahne olur. **Canlanan karo** kapalıyken yalnız cihazı, **Tam karo** bütün odayı gösterir.

Doğru çizim simgeden, addan ya da modelden (ör. Philips Hue, Govee) bulunur; karoya dokunup değiştirirsin. Tek kutu ya da tek karo için ayrıca seçilebilir.

## Kontrol kartları

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/cards.webp" alt="Canlı kontrol kartları: iklim, süpürge, makine takibi, değerler ve medya" width="100%">

Klima, petek, kombi, süpürge, medya, makine takibi ve değerler aynı boyda, solda cihazın çizimiyle durur. Değer kartının rengi anlamını söyler: **Konforlu** yeşil, **Havalandır** sarı, **Zayıf** kırmızı. Çamaşır ya da bulaşık bitince kart yeşil yanar, boşaltınca ✓’ya basarsın.

Kartların **Canlı**, **Halo** ve **Sade** görünümü var (**Görünüm → İklim kartları**).

## Senaryo ve oda düğmeleri

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/buttons.webp" alt="Canlanan senaryo düğmeleri" width="100%">

- **Senaryo düğmeleri:** basınca canlanıp söner ya da son senaryo, başkası çalışana kadar canlı kalır.
- **Oda düğmeleri:** seçilen oda ya da ışığı yanan odalar canlanır. Hiç kapatmadığın bir ışık (ör. TV eşitleme kutusu) sayılmaz yapılabilir.

## Perdeler

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/covers.webp" alt="Perde çizimleri: stor, zebra, jaluzi, plise, katlamalı, dikey stor, panel, panjur" width="100%">

Stor, zebra, jaluzi, plise, katlamalı, dikey stor, panel, panjur, tente ve kumaş perde, hepsi gerçek konumunda çizilir. Basılı tutunca [perde penceresi](#perde-penceresi) açılır; perdeyi parmağınla sürüklersin.

## Enerji

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/energy.webp" alt="Canlı enerji kartları" width="100%">

Evin anlık gücü, kategoriler, en çok çekenler, günlük tüketim ve son 24 saat hazır bir sayfada gelir. Güneş ve batarya varsa enerji akışı da çizilir. Başka eklenti gerekmez.

- Güç ölçen cihazlar tek dokunuşla eklenir, ölçmeyenler için tahmin ya da öğretme var.
- Kademeli ve üç zamanlı tarife, yıllık sınır ve faturalar hesaba katılır.
- **Standart** ve **Canlı** görünüm (**Görünüm → Çizim**). Canlı’da o an elektrik çeken cihazın çizimi aydınlanır.

## Pano profilleri

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/profiles.webp" alt="Salon duvarı, telefon ve başucu tableti" width="100%">

Farklı ekranlar için ayrı pano. Her birinin kendi odaları ve görünümü olur; enerji, evcil hayvanlar ve mevsim ortaktır. **Ayarlar → Birden çok tablet → Yeni tablet düzeni…** ile oluştur, sonra **Bu tablet için pano oluştur**’a bas; o ekranda yeni panoyu aç.

## Telefon

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/phones.webp" alt="Telefon: altta kategoriler, canlı karolar, alttan açılan ışık penceresi" width="100%">

Ayrı pano gerekmez; aynı pano telefonda kendi düzenine geçer. Altta kategoriler ya da odalar, üstte oda şeridi. Sıralama, gizleme ve görünüm telefon için ayrı ayarlanabilir, tablet aynı kalır.

## Işık ve perde penceresi

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/images/tr/windows.webp" alt="Işık penceresi ve perde penceresi" width="100%">

Karoya basılı tut. Işıkta parlaklık, beyaz tonlar, renk çemberi, efektler ve segmentler; perdede gerçek konum ve kanat açısı. İstersen Home Assistant’ın kendi penceresine geçersin.

## Yönetim paneli

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/tr/add.webp" alt="Yönetim paneli: solda pano, sağda cihaz listesi" width="100%">

Solda kendi panon, sağda dört kategori: **Ekle**, **Görünüm**, **Enerji**, **Ayarlar**. Her değişiklik hemen kaydedilir, beğenmezsen geri alırsın.

- **Sürükle, bırak:** cihazı listeden tutup panoda istediğin yere bırak. Öğe girdiği kutunun şeklini alır; boyunu köşesinden değiştirirsin.
- **Dokun, ayarla:** panodaki bir karoya, kutuya ya da oda düğmesine dokununca ayarları sağda açılır.
- **Dene:** pano gerçek pano gibi çalışır, istersen yalnız ekranda.
- **i:** her ayarın ne yaptığını panonun küçük bir örneğiyle gösterir. Aradığını üstteki kutuya yazarak da bulursun.

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/tr/style.webp" alt="Görünüm: karo çizimi ve düğmeler, küçük örneklerle" width="100%">

## Bir de bunlar var

<table>
<tr>
<td width="50%" valign="top">

- **Üç adımda kur:** odaları ve cihazları seç, pano kurulsun
- **Işık çubukları:** kaydır, parlaklık değişsin
- **Anında tepki:** karo cihazın cevabını beklemez
- **Kameralar:** karoda görüntü, dokununca canlı yayın
- **Mevsime göre iklim:** yazın klima, kışın petek
- **Evcil hayvan:** besleme takibi ve hatırlatma

</td>
<td width="50%" valign="top">

- **1751 renkli simge**, Türkçe aramayla
- **Herhangi bir kart:** Halo, Home Assistant ya da özel kartlar
- **Yedek kontrol ve duvar anahtarları:** lamba cevap vermezse yedekten
- **Koşullar ve şablonlar:** göster, gizle, renklendir, onay iste
- **Işık efektleri:** [Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card) ile
- **Türkçe ve İngilizce**

</td>
</tr>
</table>

## Kurulum

Gerekenler: Home Assistant 2024.8 ya da daha yeni bir sürüm. Home Assistant 2026.11 ve sonrasında topluluk eklentileri **Ayarlar → Marketplace**'ten kurulur, ayrıca bir şey kurman gerekmez; daha eski sürümlerde [HACS](https://hacs.xyz/docs/use/) gerekir. Başka kart, tema ya da eklenti gerekmez.

### 1. Panoyu indir

Lemur Home Dashboard topluluk kataloğunda; özel depo eklemeye gerek yok. En kolay yol bu düğme. Home Assistant adresini bir kez sorar, sonra panoyu doğrudan açar (2026.11 ve sonrasında Marketplace'te, daha eski sürümlerde HACS'ta):

[![Marketplace'te / HACS'ta aç](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration)

1. **İndir**'e bas, sürümü seçme penceresinde tekrar **İndir**.
2. **Ayarlar → Sistem → sağ üstteki ⏻ → Home Assistant'ı yeniden başlat**. Ayarlar sayfasında "Yeniden başlatma gerekli" uyarısı da çıkar, oradan da yapabilirsin.

<details>
<summary>Düğme çalışmazsa: elle ara</summary>

1. **Home Assistant 2026.11 ve sonrası:** **Ayarlar → Marketplace**. Daha eski sürümlerde sol menüden **HACS**.
2. Arama kutusuna **Lemur Home Dashboard** yaz, sonuca tıkla.
3. **İndir** → **İndir**, ardından Home Assistant'ı yeniden başlat.

Daha önce HACS'a özel depo olarak eklediysen bir şey yapman gerekmez; kurulumun ve güncellemelerin aynen sürer (2026.11'e geçerken Marketplace'e kendiliğinden taşınır).

</details>

### 2. Entegrasyonu ekle

[![Entegrasyonu ekle](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=lemur_home_dashboard)

Düğmeyi kullanmıyorsan: **Ayarlar → Cihazlar ve hizmetler → Entegrasyon ekle** → "Lemur" yaz → **Lemur Home Dashboard** → **Gönder**. **Panoyu oluştur** açık gelir; istersen panonun adını değiştir. Sol menüye **Lemur Home Dashboard** yönetim sayfası eklenir (yalnızca yöneticiler görür).

Sayfayı bir kez yenile: pano kendiliğinden oluşturulur ve sol menüde görünür. Bu durumda 3. adımı atla.

### 3. Panoyu oluştur

İkinci adımda **Panoyu oluştur**'u kapattıysan ya da ikinci bir pano istiyorsan elle de oluşturabilirsin:

1. **Ayarlar → Panolar → Pano ekle → Sıfırdan yeni pano oluştur**, bir ad ver (örneğin "Tablet") ve **Oluştur**.
2. Yeni panoyu aç, sağ üstteki **✏️ (Düzenle)** düğmesine bas.
3. Sağ üstteki **⋮** menüsü → **Ham yapılandırma düzenleyicisi**. İçindekileri sil, yerine şunu yapıştır ve **Kaydet**:

```yaml
strategy:
  type: custom:lemur-home-dashboard
```

4. Düzenleyiciyi kapat. Pano evindeki alanlardan kendiliğinden kurulur: bir **Ev** sayfası (bütün evin ışıkları, senaryolar ve kontroller) ve her oda için bir sayfa.

Bu panoda Home Assistant'ın kendi düzenleyicisinde **"Kontrolü al"** dersen pano sabit hâle gelir ve Lemur Home Dashboard'dan kopar. Düzenlemeyi her zaman sol menüdeki Lemur Home Dashboard'dan yap.

Tabletinde kiosk gibi kullanacaksan [Ayarlar](#ayarlar)'daki **Üst barı gizle** ve **Yan menüyü gizle** ile Home Assistant'ın başlık çubuğunu ve sol menüsünü sadece bu panoda kapatabilirsin.

### 4. Yönetim panelinde düzenle

Hiçbir şeye dokunmadan da kullanabilirsin. Değiştirmek istersen sol menüden **Lemur Home Dashboard**'u aç. İlk değişiklikte otomatik düzen kaydedilir, sonra her şey buradan düzenlenir. **Ekle** kategorisinin üstündeki **Başla** panoyu üç adımda senin seçtiklerinle kurar:

<img src="https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/tr/autosetup.webp" alt="Panoyu üç adımda kur" width="100%">

## Ayrıntılar

Başlığa dokun, açılsın. Resimli anlatım için [Rehber](docs/REHBER.md); aynısı yönetim panelinde **Ayarlar → Yardım**’da.

<details>
<summary><b>Bütün özellikler</b></summary>

- **Kendiliğinden kurulan pano.** Entegrasyonu eklerken pano da oluşturulur; hiçbir yapılandırma yazmazsın. Odalar Home Assistant alanlarından, ışıklar, senaryolar, klimalar, petekler, süpürge ve medya cihazları o alanlardan bulunur.
- **Başka eklenti gerekmez.** Marketplace'ten (ya da HACS'tan) tek seferde kurulur; mushroom, card-mod, bubble-card ya da başka bir kart veya tema istemez. Lemur Halo kartları (iklim, süpürge, sensör, hava, enerji, güvenlik, oda, ışık) pakete gömülü gelir.
- **Her şey yönetim panelinden.** Sol menüdeki **Lemur Home Dashboard** sayfasında panonun kendisi durur: cihazları sürükleyip bırakır, dokunduğun şeyin ayarını sağda açarsın. Değişiklik evdeki bütün tabletlere aynı anda gelir, her adım geri alınabilir. **Dene** ile pano, panelden çıkmadan gerçek pano gibi çalışır; her ayarın köşesindeki **i** ne yaptığını küçük bir örnekle gösterir.
- **Canlı karolar.** Kapalı cihaz karoda sade çizimiyle durur; yanınca ya da çalışınca çizim canlanır, ışığı kendi renginde düşer, etrafı belirir. Işıklar, beyaz eşya, mutfak, iklim, medya, bahçe ve güvenlik için 230'dan fazla çizim var. Ayrıntısı [aşağıda](#canlı-karolar).
- **Simge seçici.** Oda, ışık ve düğme simgelerini listeden seçersin: önce o şeye uygun öneriler, aramada Home Assistant'ın bütün simgeleri. Türkçe de arayabilirsin (lamba, kanepe, tavan...).
- **Kendi simge seti.** Panodaki bütün simgeler pakete gömülü 1751 renkli simgeden çizilir; sette olmayan bir `mdi:` adı yazarsan Home Assistant'ın düz simgesi çizilir. Varsayılan **Otomatik** stilde kapalı cihazlar gri, açıklar renkli görünür; istersen hepsi renkli ya da hepsi gri olabilir.
- **Kaydırmalı ışık çubukları.** İstersen ışık kutusu kare karolar yerine yatay çubuklarla görünür: dokununca ışık açılır/kapanır, sağa-sola kaydırınca parlaklık değişir, çubuk parlaklık kadar ışığın renginde dolar. Sadece telefonda çubuk, tablette karo da seçilebilir.
- **Işık penceresi.** Işık karosuna basılı tutunca büyük parlaklık çubuğu, beyaz tonlar, renk çemberi, hazır renkler, efektler ve (varsa) segmentlerle ışık penceresi açılır. İstersen ayarlardan Home Assistant'ın kendi penceresine geçersin.
- **Anında tepki.** Işığa, prize ya da fana dokununca karo cihazın cevabını beklemeden değişir; açarken ışığın son renginde yanar. Cihaz başka bir şey bildirirse gerçek durum gösterilir.
- **Besleme kartı.** Kedi, köpek, balık... için besleme hatırlatıcısı: zamanında yeşil, gecikince kırmızı; dokun "Besledim", gecikince telefona bildirim, istersen otomatik yemlik.
- **Perde penceresi.** Perde karosuna basılı tutunca perdenin gerçek konumunu gösteren pencere çizimi, altında Aç, Durdur, Kapat. Altı tasarım (ortadan açılan, tek taraflı, panjur, stor, jaluzi, dikey stor); çizimi sürükleyerek konum ince ayarlanır, jaluzide kanat açısı da.
- **Enerji takibi, başka eklentisiz.** Hazır Enerji sayfası: evin anlık gücü, kategoriler, şu an en çok çekenler, günlük tüketim, son 24 saat; güneşli evde enerji akışı ve batarya. Güç ölçen cihazlar tek dokunuşla eklenir, ölçmeyenler için sanal ölçüm kurulur (ışık parlaklıkla, TV duruma göre, buzdolabı etiketteki yıllık kWh ile). Kademeli tarife, yıllık sınır ve faturalarla gerçek birim fiyat. Bildirim yok: "Klima 3 saattir açık" gibi ipuçları Halo'nun altında sessizce döner. Başka bir eklentideki tanımlar tek seferde aktarılır; ölçmeyen akıllı cihazlar bir kez prize takılarak öğretilir, ışık ölçümleri ortak havuzda paylaşılır.
- **Kameralar.** Kameralar anlık görüntü karosu olarak görünür ve birkaç saniyede bir yenilenir; dokununca canlı görüntü açılır. Kamera kapalıysa ya da görüntü vermiyorsa karoda yazar.
- **Kart seçici.** Halo kartları, Home Assistant kartları ve kurulu özel kartlar listeden seçilir; kartın kendi görsel düzenleyicisi ve canlı önizlemeyle eklenir.
- **Yedek kontrol ve duvar anahtarları.** İki entegrasyonda görünen lambaya (ör. Govee LAN ve Matter) yedek seçilir: komut hızlı yoldan gider, lamba cevap vermezse yedekten tekrar gönderilir. Yalnız sinyal veren duvar rölesi bir lambaya bağlanır; internet ya da Wi-Fi gidip gelse de anahtar çalışır.
- **İkinci satır ve şablon.** Karonun altına durum, son değişim ya da öznitelik; ad ve ikinci satırda Home Assistant şablonu. İstersen düğme çalışmadan önce onay sorar.
- **Her ekrana uyar.** Pano ekranın boyutuna göre ölçeklenir; 16:10, 4:3 ve geniş ekranlarda aynı oranla görünür, eski tabletlerde (iOS 12) de akıcı çalışır. Telefonda, yatay tutulan telefonda ve dikey tutulan tablette kendi düzenine geçer.
- **Üç adımda kur.** **Başla**’ya basınca hangi odaların ve cihazların geleceğini, panonun ve telefonun nasıl görüneceğini sorar. Soldaki önizleme hayali bir evden: evinde henüz birkaç cihaz olsa da panonun nereye varabileceğini görürsün. Beğenmezsen geri alırsın.
- **Görünüm.** Karo çizimi, düğmeler, enerji kartları, arka plan, üst şerit, iklim kartları, ışık penceresi ve telefon tek kategoride; seçeneklerin üstünde panonun küçük hali durur.
- **Telefonda kendi düzeni.** Oda düğmeleri yana kayar, kutular alt alta dizilir, düğmeler başparmak boyunda olur. İstersen odalar ya da kategoriler (Işıklar, İklim, Senaryolar) ekranın altına iner, ışıklar tek sıra olur, ışık penceresi alttan açılır.
- **Mevsime göre iklim.** Yazın klimalar, kışın petekler gösterilir; otomatik ya da elle.
- **Işık efektleri (isteğe bağlı).** [Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card) kuruluysa üst şeride Efektler düğmesi gelir, oynayan efekt karolarda görünür.
- Türkçe ve İngilizce arayüz.

</details>

<details>
<summary><b>Pano: kutular ve dokunuşlar</b></summary>

Üstte oda düğmeleri ve saat, altında sütunlar. Her sütun bir ya da birkaç kutudan oluşur. Her kutuya her şey girebilir; türler başlangıç içindir:

| Kutu | Ne gösterir | Dokununca |
|---|---|---|
| **Işıklar** | Işık, priz, perde ve fan karoları ya da kaydırmalı çubuklar | Aç/kapat (anında); çubukta sağa-sola kaydır: parlaklık (perdede konum, fanda hız); basılı tut: [ışık penceresi](#işık-penceresi) |
| **Senaryolar** | Script, sahne ve otomasyon düğmeleri, her birinin kendi rengi ve simgesi | Çalıştırır |
| **İklim** | Klima ve petek kartları; yazın klimalar, kışın petekler | Aç/kapat, sıcaklık |
| **Süpürge** | Robot süpürge kartı | Başlat, durdur, istasyona gönder |
| **Medya** | TV ve hoparlörler | Cihaz penceresi |
| **Kameralar** | Kameraların anlık görüntüsü; birkaç saniyede bir yenilenir (öğe ayarından 5 sn - 1 dk). Kamera kapalıysa "Kamera çevrimdışı", açık ama görüntü vermiyorsa "Görüntü alınamıyor" | Canlı görüntü penceresi |
| **Değerler** | Sensör, ikili sensör, zamanlayıcı, sayaç, seçim: simge, değer + birim ve ad; çalışan zamanlayıcı geri sayar | Cihaz penceresi (değiştirilebilir) |
| **Kartlar** | Kart seçiciden ya da YAML ile eklenen herhangi bir kart: Halo kartları, Home Assistant kartları, kurulu özel kartlar | Kartın kendisi |
| **Evcil hayvan** | Besleme kartı: sıradaki öğüne kalan süre (yay ve yazı), renkle durum | "Besledim"; basılı tut: son besleme, sıradaki saat, geçmiş |

Açık ışıklar kendi renginde çerçeveyle görünür, ulaşılamayan cihazlar soluk durur. Dokununca karo cihazın cevabını beklemez; ışığın son rengi bu tarayıcıda hatırlanır, cevap 5 saniyede gelmezse karo eski haline döner. Otomatik düzen ışık gruplarının üyelerini, segmentleri, gizli ve ayar varlıklarını, parametre isteyen scriptleri atlar.

</details>

<details>
<summary><b>Yönetim paneli ve ayarlar</b></summary>

Sol menüdeki **Lemur Home Dashboard** (yalnızca yöneticiler görür). Resimli anlatımı [Rehber](docs/REHBER.md#düzenlemek)’de; burada kısa liste var.

- **Cihaz ekle:** önce türü seç (ışık, priz, perde, iklim, sıcaklık, kapı...), sonra odayı aç. Cihazı panoya sürükle ya da dokunup yerini göster. Çok parçalı cihazlar tek satırdır. Adını hatırlamadığın cihazı evde aç ya da kapat, listenin üstünde **Az önce değişenler**’de belirir.
- **Kutu:** cihazların durduğu çerçeve. Her kutuya her şey girer: ışık, priz, perde, senaryo düğmesi, klima, kamera, değer, kart. Tutamağından sürüklenerek taşınır; başlığı, karo ya da çubuk görünümü, satırdaki öğe sayısı, boşluğu ve hizası kutuya dokununca açılır.
- **Yer rengi:** sürüklerken kırmızı yer sığmaz, turuncu yer doludur (kutu kaydırılır).
- **Karonun ayarları:** ad, simge (açıkken ve kapalıyken ayrı olabilir), boyut, biçim (karo, düğme, satır, Halo), çizim, renk (değere ya da duruma göre de), adın altındaki ikinci satır, dokununca ve basılı tutunca ne olacağı, ne zaman görüneceği. Ad ve ikinci satırda Home Assistant şablonu yazılabilir; düğme çalışmadan önce onay sorabilir.
- **Simge seçici:** panonun 1751 simgesi, uygun olanlar önce; arama Türkçe kelimeleri de tanır. `mdi:...` adı da yazılır. Light Effect Card kuruluysa onun 356 efekt simgesi de seçilir.
- **Odalar:** **Ekle → Oda ekle** evindeki odaları cihazlarıyla getirir; hazır **Kameralar** ve **Enerji** sayfaları da orada. Sıra, oda düğmeleri panoda sürüklenerek değişir. Oda 1 ile 6 arası sütun ya da serbest ızgara olabilir.
- **Kart ekle:** panonun kartları, Home Assistant kartları ve kurulu özel kartlar, kendi görsel düzenleyicileriyle ya da YAML ile. Bir düğme kartı panonun penceresinde de açabilir.
- **Enerji değerleri:** evin ve odaların gücü, bugünkü tüketim, tutarlar ve dönem sonu tahmini her kutuya eklenir.
- **Kamera:** görüntünün yenilenme sıklığı (5 sn ile 1 dk arası) ve satırda kaç kamera olacağı seçilir. Oda ekranda değilken görüntü yenilenmez.
- **Besleme kartı:** tür (kedi, köpek, balık, kuş, tavşan, hamster, gine domuzu, çinçilla, kirpi, kaplumbağa, kertenkele, yılan, tavuk, diğer), her N saatte bir ya da günün belli saatlerinde, gecikince bildirim, isteğe bağlı otomatik yemlik. Her hayvan için `sensor.<ad>_besleme` (ok, soon, due, late, never) ve `button.<ad>_besledim` oluşur; `lemur_home_dashboard.feed` servisi de var.
- **Yedek kontrol:** iki entegrasyonda görünen lambanın ikinci kopyası seçilir. Lamba birkaç saniye içinde cevap vermezse aynı komut yedekten gider, karonun köşesinde turuncu nokta 30 dakika kalır. Aynısı otomasyonlarda `lemur_home_dashboard.control` servisiyle kullanılır.
- **Duvar anahtarları (Ayarlar):** elektriği kesmeyen, yalnız sinyal veren röle (Sonoff, ESPHome...) bir lambaya bağlanır. Elle basınca lamba açılıp kapanır; Home Assistant’tan gelen değişim sayılmaz. Aynı anahtarı kullanan açık bir otomasyon varsa uyarı çıkar.
- **Önizleme ekranları:** Tablet 16:10, Tablet 4:3, Geniş 16:9, Dikey, Telefon, Duvar, Özel ve Bu ekran. **Telefon** seçiliyken yaptığın değişiklikler yalnız telefona yazılır.
- **Geri al:** her değişiklik geri alınır (düğme ya da Ctrl+Z). **Ayarlar → Yedek** her şeyi tek dosyada indirir, panoyu baştan kurar ya da otomatik düzene döndürür.

![Simge seçici](https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/tr/icons.webp)

### Ayarlar

Evdeki bütün tabletlere uygulanır.

**Görünüm** kategorisi:

- *Çizim:* karolar, senaryo düğmeleri, oda düğmeleri ve enerji kartları sade ya da canlı (bkz. [Canlı karolar](#canlı-karolar)).
- *Işıklar nasıl dursun?* **Karo** ya da **Kaydırmalı çubuk**.
- *Simge rengi:* Otomatik (kapalılar gri, açıklar renkli), Renkli, Düz ya da Tek renk.
- *Arka plan:* 30 efekt renk (varsayılan Meditasyon), Koyu, Siyah, istediğin renk ya da kendi resmin (`/local/zemin.jpg` gibi bir adres).
- *Üst şerit:* oda düğmelerinin boyu ve hizası, saat, tarih, hava durumu. **Saatte parlaklık** (isteğe bağlı) saatin olduğu yeri kaydırınca o odadaki açık ışıkların parlaklığını birlikte değiştirir.
- *İklim kartları:* **Canlı**, **Halo** ya da **Sade**.
- *Işık penceresi:* basılı tutunca panonun penceresi, Home Assistant’ınki ya da efekt ekranı; hazır beyaz tonlar ve renkler.
- *Telefonda:* gezinme, ışıklar, kutuların çerçevesi, simge ve zemin telefona ayrı.
- *Efekt düğmesi:* Light Effect Card kuruluysa.

**Ayarlar** kategorisi:

- *Ekran ve dil:* Türkçe, İngilizce ya da otomatik; panonun ölçeği; **Üst barı gizle** ve **Yan menüyü gizle** (yalnız bu panoda; telefon ve tablette ya da her yerde).
- *Yaz ve kış:* yazın klimalar, kışın petekler. Otomatik: Mayıs-Eylül yaz.
- *Birden çok tablet:* [pano profilleri](#pano-profilleri).
- *Güncelleme, Yedek, Yardım:* yeni sürümü kurar, panoyu dosyaya indirir, GitHub’da sorun bildirir (oda, cihaz ya da kişi adı eklenmez).

</details>

<details>
<summary><b>Işık penceresi</b></summary>

### Işık penceresi

Işık karosuna basılı tut. Üstte büyük parlaklık çubuğu (sürükle) ve güç düğmesi, altında bölmeler:

- **Renk:** 2200 K ile 6500 K arası beyaz ton düğmeleri, renk çemberi ve hazır renkler. Işık yalnızca beyaz destekliyorsa sadece beyaz tonlar görünür.
- **Efekt:** Işığın kendi efektleri. Light Effect Card kuruluysa efekt ekranı lambanın odasıyla açılır.
- **Segment:** Segmentleri olan şerit ve lambalarda tek tek segment seçip renk verirsin.

Pencere geri tuşu, Esc ya da ✕ ile kapanır. Ayarlardan Home Assistant'ın kendi cihaz penceresine geçebilirsin.

</details>

<details>
<summary><b>Perde penceresi</b></summary>

### Perde penceresi

Karoya dokununca perde açılır ya da kapanır, hareket ederken yeniden dokununca durur. Pencere için karoya basılı tut. Üstte ad ve durum (açılıyor, kapanıyor, yüzde kaç açık), ortada perdenin gerçek konumunu gösteren bir pencere çizimi, altında **Aç**, **Durdur**, **Kapat**. Perde hareket ederken aynı düğmeye yeniden basınca durur. Cihaz konum destekliyorsa çizimi parmağınla sürükleyerek konumu ince ayarlarsın.

Altı tasarım var: ortadan açılan perde, tek yönden açılan perde, panjur, stor, jaluzi ve dikey stor. Panelde perdeye dokun, **Perdenin çizimi** satırından seç; Oto bırakılırsa cihazın türünden seçilir. Tek yönden açılan perde ve dikey storda toplanma yönü (sola, sağa, dikey storda iki yana) de seçilir. Jaluzi ve dikey storda, cihaz destekliyorsa, kanat açısı için ikinci bir Aç, Durdur, Kapat sırası çıkar. Kanatları ayrı bir motor döndürüyorsa (Home Assistant'ta ikinci bir perde varlığı) aynı yerde **Kanat açısı motoru** olarak seçilir; kanat sırası o motoru sürer, motor konum bildiriyorsa %0-100 hazır açılar da çıkar.

Otomatik düzende perdeler odasının sayfasında ışıkların arkasında görünür.

</details>

<details>
<summary><b>Enerji: cihazlar, tarife, faturalar, öğretme</b></summary>

Evin anlık gücü, kategoriler, şu an en çok çeken cihazlar, günlük tüketim, son 24 saat ve bekleme tüketimi; güneş enerjisi olan evde enerji akışı ve batarya. **Ekle → Oda ekle → Enerji sayfası** hepsini hazır bir sayfada kurar; kartlar **Ekle → Enerji kartı ekle** ile tek tek de eklenir. Panoyu kurarken **Enerji** seçilirse sonda bir Enerji sayfası açılır. Başka bir eklenti gerekmez.

Cihazlar ve kategoriler yönetim panelindeki **Enerji** kategorisinden gelir. Orada hiç cihaz yoksa kartlar Home Assistant'ın **Enerji** ayarlarındaki **Cihaz tüketimi** listesini kullanır (başka bir girişin içinde olmayanlar kategori, içindekiler cihaz). Grafikler Home Assistant'ın kendi kayıtlarından okunur; pano ayrıca kayıt tutmaz.

- **Evin anlık gücü:** Halo halkası tüketime göre yeşilden kırmızıya döner. Altında ipucu satırı, bugünkü kWh, para karşılığı ve bu hızla aylık tüketim.
- **Kategori karoları:** her kategorinin anlık gücü, toplamdaki payı ve küçük grafiği (24 saat ya da 7 gün). Dokununca o kategorinin cihazları açılır. Kategorisi olmayan cihazlar **Kategorisiz** karosunda.
- **Şu an en çok çekenler:** cihazlar anlık güce göre sıralanır (3-10 cihaz, kategoriyle süzülebilir, beklemedekiler gizlenebilir). Uzun süredir açık kalan cihazın satırı turuncu kenarlı.
- **Günlük tüketim** (7 ya da 30 gün, kWh ya da para), **Son 24 saat** (kategori çizgileri ya da toplam) ve **Bekleme tüketimi**.
- **Enerji akışı:** güneş, şebeke, ev ve batarya arasında o an akan güç; altında bugünkü üretim, kendi kullanımı ve şebekeye verilen. **Batarya:** doluluk, kWh, şarj ya da boşalma ve kalan süre.

**Enerji kategorisi** (yönetim paneli):

![Enerji kategorisi: cihazlar ve duruma göre güç](https://raw.githubusercontent.com/mendebur-lemur/lemur-home-dashboard/main/docs/guide/tr/energy-settings.webp)

- **Cihazlar:** Home Assistant'ta güç ölçen ama panelde olmayan cihazlar listelenir, **Ekle** ile gelir (kWh sensörü varsa o da bulunur, yoksa panel güçten hesaplar). Ölçmeyen bir cihazı eklerken **Panelden seç** listesinden seçmen yeter: ad paneldekinden gelir, tür ve kategori kendiliğinden seçilir; ışık kütüphanede ölçülmüşse değerleri ölçüm tablosuyla dolar. Sanal ölçüm türleri: ışık (bekleme, en düşük ve en çok W, parlaklıkla; ör. 2-60 W ışık %30'da 19,4 W), **duruma göre** (her durum için ayrı W: TV oynatırken 95, duraklatınca 70, beklemede 28 W; klimada soğutma, ısıtma, fan), aç/kapa, sabit, yıllık tüketim (etiketteki kWh/yıl; 250 kWh/yıl ≈ 28,5 W) ya da çevrim (kWh/100 çevrim, haftada kaç kez). Entegrasyon her biri için `sensor.lhd_<ad>_power` ve `sensor.lhd_<ad>_energy` kurar. Kartlarda "~" ile görünür.
- **Kategoriler:** ad, renk ve içindeki cihazlar. Her kategori için `sensor.lhd_kat_<ad>_power` ve `_energy` (cihazlarının toplamı).
- **Kart görünümleri:** her enerji kartının ayarında beşer görünüm (halka, gösterge, ağaç haritası, saat kadranı, dalga, fiş gibi). Kutu küçülünce kart sadeleşir. Ayrıca Bu ay ve tarife, Ev sayacı ve İpuçları kartları. Kategorilerin sırası Kategoriler listesinde oklarla; Kategorisiz karosu gizlenebilir.
- **Ev sayacı:** evin tamamını ölçen bir cihaz (Shelly Pro EM gibi) kendiliğinden bulunur; **Evin sayacı yap** ile güç, alınan ve verilen kWh ve gerilim aynı cihazdan dolar. Ev ölçülen değerle gösterilir, ölçülmeyen pay faturasız bulunur (sayaç − paneldeki cihazlar), yılın toplamı sayaçtan gelir. Panel sayacı Home Assistant'ın Enerji ayarlarına şebeke kaynağı olarak kendisi ekler; kaldırınca geri alır.
- **Güneş ve batarya:** iki anahtar, **Güneş enerjisi var** ve **Batarya var**; yalnızca açtığının ayarları görünür. Güneş: üretim gücü (ve varsa kWh sensörü). Batarya: gücü, doluluk ve kapasite; dönemin şarj, deşarj ve kaybı, üç zamanlı tarifede bataryanın kazandırdığı. Şebeke ev sayacından gelir, sayaç yoksa burada seçilir. Güneşsiz bataryalı evde akış kartı güneşsiz çizilir; şebeke kesilip ev bataryadan beslenince **Şebeke yok** yazar. Akış kartı tek dokunuşla Enerji sayfasına eklenir.
- **Cihazlar:** odaya ya da kategoriye göre gruplu liste, arama, süzgeçler ve her cihazda durum (Ölçülüyor, Öğrenildi, Hazır tablo, Tahmini, Kontrol et). Düzenleme sağdan açılır. **Işık ekle** HA'daki takip edilmeyen ışıkları odalarına göre toplu ekler.
- **Ev ve oda toplamları:** `sensor.lhd_ev_power`, `sensor.lhd_ev_energy` ve her oda için `sensor.lhd_oda_<oda>_power` / `_energy`. Gerçek Home Assistant sensörleri; geçmişleri var, otomasyonda kullanılır. Enerji ayarına cihaz olarak eklenmezler.
- **Paylaşımlı priz:** bir ölçüm prizinde birden fazla cihaz varsa (ör. masadaki bilgisayar, monitörler ve şerit LED), prizin ayarında **Bu prize bağlı cihazlar** ile panelde takip edilen öteki cihazları işaretle. Güçleri prizin değerinden çıkar, kalan pay kendi adıyla ayrı satır olur (`sensor.lhd_<ad>_net_power` ve `_net_energy`). Kartlarda ve Home Assistant'ın Enerji sayfasında prizin toplamı yerine kalan pay ve işaretli cihazlar görünür, hiçbiri iki kez sayılmaz.
- **Öğren:** güç ölçmeyen akıllı bir cihazın gerçek değerini bir kez güç ölçen prizle öğretirsin; priz sonra başka cihaza taşınır. Işıkta önce ortak havuza bakılır; yoksa panel bekleme gücünü, kısa bir renk yoklamasını ve ardından bütün beyaz tonları (5 × 8 parlaklık) ve renkleri (12 ton × 2 doygunluk × 8 parlaklık) sırayla ölçer. Her adımda prizin değeri oturana kadar bekler; prizin hızına göre 20 dakika ile 1,5 saat sürer. Ölçüm arka planda sürer: duraklatılır, ışık başka yerden değiştirilirse durur, sonunda ışık eski durumuna döner. Hesapta ışığın o anki moduna (beyaz ton, renk, parlaklık) göre tablodan ara değer bulunur. Işığın kendi efektleri de tek tek ölçülür, birkaçında parlaklık eğrisi çıkarılır (istersen efektler atlanır). Aynı modeldeki diğer ışıklara tek dokunuşla uygulanır. Bir priz aynı anda tek ölçüm yapar; aynı köprüdeki iki ışık birlikte ölçülmez, farklı prizlerle birkaç ölçüm aynı anda sürebilir. Buzdolabı gibi akıllı olmayan, sürekli açık cihazlarda panel prizin uzun süreli ortalamasını tutar (bir gün, bir hafta; oturunca söyler) ve cihazı o watt ile kaydeder; yeni cihazı eklerken "Kaydet ve öğren" ile hemen başlar. TV, konsol, klima gibi durumu olan cihazlarda panel prizi ve cihazın durumunu birlikte dinler, her durumun ortalamasını kendisi doldurur.
- **Ortak havuz:** ölçülmüş ışık modelleri hazır tablo olarak gelir ve ölçmeden kullanılır. **Öğren** ile ölçtüğün ışığı havuza gönderebilirsin; priz modeline değil ölçümün kendisine bakılır (0 W hücre, takılan ya da yavaş priz, okunamayan düşük güçler). Model havuzdaysa ve ölçüm onunla tutarlıysa kendiliğinden eklenir; bir modelin ilk ölçümü proje sahibinin onayını bekler. Sürekli hatalı ölçüm veren priz modelleri kendiliğinden engellenir. Şerit LED'ler metre başına tutulur, kendi uzunluğuna ve adaptörün gücüne göre uyarlanır. Havuzda olmayan ışıklar için açık bir ölçüm kütüphanesine de bakılır.
- **Fiyat ve tarife:** fiyat son faturadan (tutar ÷ kWh, vergiler dahil), tek fiyat, kademeli (düşük ve yüksek fiyat, günlük sınır; dönemin sınırı günlük sınır × gün sayısı) ya da üç zamanlı (gündüz 06-17, puant 17-22, gece 22-06; tüketimin saatlere dağılımı Home Assistant'ın kayıtlarından). Üç adımda: tarife, 1 kWh'in fiyatı, yılın gidişi; fatura girmeden de çalışır (yılın toplamı Home Assistant'ın kayıtlarından, şebeke sayacı varsa ondan). Resmi kademe ve üç zamanlı fiyatlar tek dokunuşla yazılır. **Yıllık sınır** sade dille anlatılır: bu yılın (1 Ocak'tan bu yana) toplamı, şimdiki hızla yıl sonu ve sınır aşılacaksa son kaynak fiyatının hangi tarihte başlayacağı (aşılan ayı izleyen 3. ayın 1'i). Sınır 3.000 kWh; 2026 tüketimi de bununla sayılır (EPDK 30 Ekim 2026). Son kaynak tarifesindeysen hesaplar o fiyatla yapılır.
- **Faturalar:** dönem, kWh ve tutar. Panel o dönemde ölçtüğünü kendisi toplar; aradaki fark kategori karolarında gri **Ölçülmeyen** karosu olur. Bu yılın faturaları (ya da 1 Ocak'tan son faturaya kadarki toplam) yıllık sınır takibini başlatır.
- **İpuçları:** bildirim yok. Uzun süre açık kalan cihaz (varsayılan 300 W üstü, 3 saat), gece bekleme tüketimi, günlük hedef (isteğe bağlı), yıllık sınıra yaklaşma ve güneş fazlası Halo'nun altında tek satırda sırayla döner. Dokununca cihaz açılır, basılı tutunca o ipucu o ekranda gizlenir. Enerji sayfasının düğmesinde küçük nokta isteğe bağlı (varsayılan kapalı).
- **Aktar:** başka bir eklentiyle kurulmuş sanal güç cihazları ve grupları taranır; ne olacağı (kategoriler, cihazlar, türleri, eski ve yeni toplam) önce gösterilir, onaylanınca panele gelir ve Enerji ayarlarındaki eski girişlerin yerine panelin sensörleri geçer. O eklentide hiçbir şey değişmez; değerler uyuşunca kaldırılabilir.
- **Görünüm ve veri:** Enerji ayarlarıyla eşleme (panel kendi cihaz, kategori ve güneş girişlerini yönetir, diğerlerine dokunmaz), evin toplam güç ve bekleme sensörü, Halo renk sınırları, ışık/priz karolarında anlık watt, tahmini değerleri ayırma ve ölçülmeyen karo.

</details>

<details>
<summary><b>Telefon düzeni</b></summary>

Ekran 700 pikselden darsa, telefon yatay tutulmuşsa (yükseklik 500 pikselden az) ya da tablet dikey tutulmuşsa pano telefon düzenine geçer: oda düğmeleri yana kayan bir şerit olur, kutular alt alta dizilir, senaryolar iki sütunda durur, sayfa aşağı kayar. Karo sayısı ekranın genişliğine göre artar (telefonda 3, dikey tablette 6). Ayrı bir pano gerekmez; aynı pano tablette tablet, telefonda telefon düzeniyle açılır.

**Görünüm → Telefonda** seçenekleri birbirinden bağımsızdır, istediğin birleşimi seçebilirsin. Tablet hiçbirinden etkilenmez:

- *Gezinme:* **Altta kategoriler** (varsayılan), **Altta odalar** (oda düğmeleri ekranın altında, uygulama gibi; üstte odanın adı ve saat) ya da **Üstte odalar** (yukarıdaki eski düzen). **Altta kategoriler** (altta Işıklar, İklim, Senaryolar, kamera varsa Kameralar ve Light Effect Card kuruluysa Efektler). Kategori sayfası bütün odaların o türdeki kutularını oda adlarıyla tek sayfada gösterir. Işıklarda üstte oda şeridi vardır; odalar arasında sağa sola kaydırarak geçilir, **Tümü** bütün evin ışıklarıdır (aynı lamba iki odada varsa bir kez).
- *Işıklar:* **Kutudaki gibi**, hep **Karo** ya da **Tek sıra** (her ışık bir satır: dokun aç/kapat, sağa sola kaydır parlaklık).
- *Işık penceresi alttan* (varsayılan açık): Basılı tutunca açılan pencere ekranın altından gelir, aşağı çekince kapanır.
- *Telefona özel düzen:* Önizlemede **Telefon**’u seçince yapılan değişiklikler yalnız telefona yazılır, tablet aynı kalır. Oda düğmelerinin sırası, adı, simgesi ve görünürlüğü; kutuların sırası, görünürlüğü, görünümü ve satırdaki karo sayısı; öğelerin sırası ve görünürlüğü ayrı ayarlanır. **Telefonu tabletle aynı yap** telefona özel her şeyi siler. Odaların kendisi, cihazlar, adları ve simgeleri tabletle ortaktır.

Bu seçenekler yönetim panelindeki **Telefon** önizlemesinde de görünür.

</details>

<details>
<summary><b>Işık efektleri (isteğe bağlı)</b></summary>

### Işık efektleri (isteğe bağlı)

[Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card) ayrıca kuruluysa pano onu kendiliğinden tanır, yönetim paneli de ilk açılışta haber verir:

- **Üst şeritte Efektler:** Oda düğmelerinin yanına kendiliğinden gelir; dokununca efekt ekranı o oda için tam ekran açılır. **Görünüm → Efekt düğmesi**’nden kapatılabilir.
- **Efekt ekranı düğmesi:** İstersen senaryo kutusuna da eklenir (**Kart ekle**).
- **Efekt düğmeleri:** **Cihaz ekle → Senaryolar**’da odanın efektleri de listelenir; seçilen efekt tek dokunuşla başlar. **Efekti durdur** düğmesi de eklenebilir.
- **Oynayan efekt görünür:** Odada efekt oynarken o odanın ışık karoları efektin renkleriyle parlar, efektin düğmesi yanar.
- **Işık penceresinden efekt ekranına:** Işık penceresindeki Efekt bölmesi efekt ekranını lambanın odasıyla açar. **Görünüm → Işık penceresi**’nden ışığa basılı tutmak doğrudan efekt ekranını da açabilir.

Kurulu değilse bu düğmeler panoda görünmez, başka hiçbir şey değişmez.

</details>

## Güncelleme

En kolayı yönetim panelinden: **Ayarlar → Güncelleme → Güncellemeleri denetle**. Yeni sürüm varsa **Güncelle** indirir, **Yeniden başlat** Home Assistant'ı yeniden başlatır.

Ya da Home Assistant'tan:

1. **Ayarlar**'daki güncelleme bildiriminden **Güncelle**. Ya da Marketplace'te (eski sürümlerde HACS'ta) **Lemur Home Dashboard → ⋮ → Bilgileri güncelle**, sonra **İndir**.
2. Home Assistant'ı yeniden başlat.

Güncellemeden sonra pano ya da yönetim paneli açıksa üstte "Yeni sürüm yüklendi, görmek için sayfayı yenile" uyarısı çıkar; **Yenile**'ye basınca yeni sürüm açılır. Sayfa kendiliğinden yenilenmez. Odaların, kutuların ve ayarların güncellemede silinmez.

## Sorun giderme

- **"Timeout waiting for strategy element" ya da pano boş.** Entegrasyonun eklendiğinden ([adım 2](#2-entegrasyonu-ekle)) ve Home Assistant'ın yeniden başlatıldığından emin ol, sonra sayfayı Ctrl+F5 ile yenile. Telefon uygulamasında **Ayarlar → Companion app → Reset frontend cache**.
- **Pano kendiliğinden oluşmadı.** Entegrasyonu eklerken **Panoyu oluştur** açık olmalı; pano, kurulumdan sonra bir yönetici hesabıyla açılan ilk sayfada oluşur. Sayfayı yenile. Yine yoksa [3. adımla](#3-panoyu-oluştur) elle oluştur.
- **Kamera karosunda "Görüntü alınamıyor".** Kamera Home Assistant'ta açık görünüyor ama görüntü vermiyor: kameranın kendisini ya da entegrasyonunun ayarlarını kontrol et (ör. yazıcı kameralarında yerel ağdan canlı izleme açık olmalı). Görüntü gelince karo kendiliğinden düzelir.
- **Sol menüde Lemur Home Dashboard yok.** Sayfa yalnızca yönetici kullanıcılara görünür. Pano herkes için çalışır.
- **Bir cihaz panoda yok.** Otomatik düzen cihazları Home Assistant alanlarından bulur; alanı olmayan cihazlar **Diğer** sayfasında toplanır. Yönetim panelinde **Cihaz ekle** ile istediğin yere koyabilirsin.
- **Pano HA düzenleyicisinde açılıyor ve değişiklikler panele yansımıyor.** Panoda "Kontrolü al" denmiş olabilir. Ham yapılandırma düzenleyicisinde içeriği yine [iki satırlık koda](#3-panoyu-oluştur) çevir.
- **Kutu sığmıyor.** İçerik kutuya sığmazsa kutu kaydırılır. Öğe sayısını azalt, kutuyu başka sütuna taşı ya da sütunu genişlet.
- **Hâlâ çözülmedi mi?** [Sorun bildir](https://github.com/mendebur-lemur/lemur-home-dashboard/issues); Home Assistant sürümünü, tarayıcıyı ve cihazı yazarsan hızlı bakarız.

## Lemur ailesi

Üçü de birbirinden bağımsız kurulur; birlikte kurulunca birbirini tanır.

| | Ne yapar | Kurulum |
|---|---|---|
| **Lemur Home Dashboard** (bu depo) | Tek satırla kurulan, kendi yönetim paneli olan hazır tablet panosu | [![Marketplace'te / HACS'ta aç](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-home-dashboard&category=integration) |
| **[Lemur Light Effect Card](https://github.com/mendebur-lemur/lemur-light-effect-card)** | Efekt destekleyen bütün ışıkları oda oda yöneten efekt ekranı. Kuruluysa panoda Efektler düğmesi ve efekt düğmeleri açılır. | [![Marketplace'te / HACS'ta aç](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-light-effect-card&category=integration) |
| **[Lemur Halo Cards](https://github.com/mendebur-lemur/lemur-halo-cards)** | Durumu renkli haleyle anlatan sekiz kart: iklim, sensör, hava, süpürge, enerji, güvenlik... Sekizi de panoya gömülü gelir, kart seçiciden eklenir; başka panolarda kullanmak için ayrıca kurabilirsin. | [![Marketplace'te / HACS'ta aç](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-halo-cards&category=plugin) |

## Geliştirme

```bash
python3 build.py          # src/ klasörünü custom_components/.../frontend/ içine tek dosya olarak paketler
pip install -r tests/requirements.txt && pytest   # entegrasyon testleri
node --test tests/*.test.js                       # tarayıcı tarafı güvenlik denetimleri (src/safe.js)
```

**Güvenlik:** Hayvanların yemlik servisi yalnız izinli alanlardan olabilir (switch, button, input_button, timer, script, fan, number, select, esphome, notify, input_boolean, light), bildirim hedefi `notify.*` olmalı. "Besledim" bir dakika içinde ikinci kez sayılmaz. Yönetici olmayan kullanıcılar yemlik servisini ve bildirim hedefini görmez. Yedekten geri yüklemede odalar ve hayvanlar denetlenir, çalışacak servisler onay penceresinde gösterilir.

Ayarlar `.storage/lemur_home_dashboard` içinde tutulur. Pano `custom:lemur-home-dashboard` stratejisiyle üretilir; her oda tek bir `custom:lemur-home-dashboard-card` kartı içeren bir görünümdür.

## Lisans

Kod **[GPL-3.0](LICENSE)** lisansıyla ve [NOTICE.md](NOTICE.md) dosyasındaki ek atıf koşuluyla yayınlanır:

- Herkes kullanabilir, değiştirebilir ve paylaşabilir.
- Bu kodu kullanan ya da üzerine geliştiren her proje **kendi kaynak kodunu da aynı lisansla açmak** zorundadır; kapalı kaynak bir ürüne dönüştürülemez.
- Kopyalar ve geliştirilmiş sürümler şu atıf satırını korumak zorundadır: *Based on Lemur Home Dashboard by mendeburlemur — https://github.com/mendebur-lemur/lemur-home-dashboard*

Görseller, videolar ve dokümanlar **[CC BY-NC-SA 4.0](docs/LICENSE.md)** lisansıyla yayınlanır: kaynak göstererek, ticari olmayan amaçla ve aynı lisansla paylaşılabilir.

v0.1.0 ve önceki sürümler MIT lisansıyla yayınlanmıştı; o sürümler için MIT geçerli kalır.
