// Yönetim panelindeki ? yardım pencereleri: [başlık, paragraflar...]. **kalın** yazılabilir. tr ve en.
// Her biri: ne işe yarar, nasıl ayarlanır, bir örnek.
const LHD_HELP = {
  twin: {
    tr: ['Yedek kontrol', 'Bazı lambalar Home Assistant\'ta iki kez görünür: örneğin bir Govee lamba hem govee2mqtt (LAN, hızlı) hem Matter (yavaş ama güvenilir) ile. Buraya lambanın ikinci kopyası seçilir.',
      'Dokununca komut her zaman bu öğenin kendisinden (hızlı yoldan) gider. Lambanın açık mı kapalı mı olduğu iki kopyadan hangisi en son değiştiyse ondan okunur; biri takılı kalırsa öbürü düzeltir.',
      'Lamba birkaç saniye içinde cevap vermezse aynı komut yedekten gönderilir ve karonun köşesinde turuncu bir nokta çıkar (30 dakika kalır). Normalde gecikme değişmez.',
      'Örnek: Alt Kat WC Tavan (govee2mqtt) öğesine yedek olarak "Alt Kat WC Tavan (Matter)" seç. Wi-Fi gidip geldiğinde govee2mqtt takılsa bile lamba açılıp kapanır.'],
    en: ['Backup control', 'Some lamps show up twice in Home Assistant: for example a Govee lamp through govee2mqtt (LAN, fast) and Matter (slower but reliable). Pick the lamp\'s second copy here.',
      'A tap always sends the command through this item first (the fast path). Whether the lamp is on is read from whichever copy changed last, so a stuck one is corrected by the other.',
      'If the lamp does not answer within a few seconds, the same command is sent through the backup and an orange dot appears in the tile\'s corner (for 30 minutes). Normally nothing gets slower.',
      'Example: give the Downstairs WC Ceiling (govee2mqtt) item the backup "Downstairs WC Ceiling (Matter)". Even if govee2mqtt gets stuck after a Wi-Fi drop, the lamp still turns on and off.'] },
  walls: {
    tr: ['Duvar anahtarları', 'Duvardaki anahtarın arkasındaki röle (Sonoff, ESPHome...) lambanın elektriğini kesmiyor, yalnız sinyal veriyorsa buradan bir lambaya bağlanır.',
      'Anahtara elle basınca lamba açılır ya da kapanır; yedek kontrolü olan lambada yedek yol da kullanılır. Home Assistant\'tan ya da bir otomasyondan rölenin değişmesi yok sayılır.',
      'Açarken parlaklık ve renk sıcaklığı verilebilir (boş bırakılırsa lamba son ayarıyla açılır).',
      'Aynı anahtar için Home Assistant\'ta ayrıca bir otomasyon varsa onu kapat; yoksa her basışta iki kez çalışır.'],
    en: ['Wall switches', 'If the relay behind a wall switch (Sonoff, ESPHome...) does not cut the lamp\'s power but only gives a signal, bind it to a lamp here.',
      'Pressing the switch by hand turns the lamp on or off; a lamp with backup control also uses the backup path. Relay changes made by Home Assistant or an automation are ignored.',
      'Brightness and colour temperature can be set for turning on (left empty, the lamp turns on with its last setting).',
      'If Home Assistant also has an automation for the same switch, turn it off; otherwise each press runs twice.'] },
  mode: {
    tr: ['Basit ve Gelişmiş mod', 'Basit modda yalnız temel ayarlar görünür: sekme, bölüm, cihaz ekleme, ad, simge, görünüm ve dokununca ne olacağı.',
      'Gelişmiş modda simge ve yazı boyutu, renkler, koşullu görünürlük, özel eylemler, kartlar ve bölüm yerleşimi de açılır.',
      'Mod değişince hiçbir ayar silinmez: basit modda gizlenen ayarlar panoda çalışmaya devam eder. Seçim bu tarayıcıda hatırlanır.'],
    en: ['Simple and Advanced mode', 'Simple mode shows only the basics: tabs, sections, adding devices, name, icon, look and what a tap does.',
      'Advanced mode also opens icon and text sizes, colours, conditional visibility, custom actions, cards and section layout.',
      'Switching never deletes anything: settings hidden in simple mode keep working on the dashboard. The choice is remembered in this browser.'] },
  look: {
    tr: ['Görünüm', 'Öğenin panoda hangi şekilde çizileceği.', '**Karo**: kare kutu, ışıkların yanında. **Düğme**: yatay düğme (senaryolar gibi), adın altında durum. **Satır**: ince, tek satır; simge, ad ve değer, kutuya yan yana üç tane sığar. **Halo**: sayısal değer Halo sensör kartı olarak (gelişmiş).',
      'Örnek: Bluetooth bağlantı sensörlerini "Satır" yap, ışık kutusunun altında ince satırlar olarak dursunlar.'],
    en: ['Look', 'How the item is drawn on the dashboard.', '**Tile**: a square next to the lights. **Button**: a wide button (like scenes) with the state under the name. **Row**: a thin single line with icon, name and value; three fit side by side. **Halo**: a numeric value as a Halo sensor card (advanced).',
      'Example: make the Bluetooth connection sensors "Row" so they sit as thin lines under the lights.'] },
  live: {
    tr: ['Karo çizimi', 'Karonun simgesi nasıl çizilsin.',
      'Panodaki gibi: Ayarlar → Görünüm → Karo çizimi (ya da bölümde seçilen).',
      'Sade: hareketsiz simge. Canlı simge: cihaz çalışırken simgesi hareket eder, ışık kendi renginde parlar. Sahne: karo, cihazın ışığıyla aydınlanan küçük bir gece sahnesi olur.',
      'Sahnenin biçimi: Canlanan karo kapalıyken yalnız cihazı sade gösterir, açılınca etrafı belirir. Tam karo sahneyi kapalıyken de gösterir.',
      'Sahne simgeden, oda karonun adından kendiliğinden bulunur; yanlışsa Sahne ve Oda listelerinden seç.',
      'Yaygın Hue ve Govee ışıklarında, simge seçilmediyse biçim modelden bulunur. Tavan lambasının ana ışığı ve ambiyansı ayrıysa her biri için kendi çizimini seçebilirsin.',
      'Oyun konsolu ve hoparlörde biçim cihazın modelinden bulunur (dik, kutu, elde taşınan; silindir, küçük yuvarlak, soundbar...). Medya oynatıcı, klima, petek ve süpürge için önce Görünüm: Karo seç. Çalan oynatıcıya dokunmak duraklatır; klima, petek ve süpürgede kendi kartı pencerede açılır.'],
    en: ['Tile drawing', 'How the icon of the tile is drawn.',
      'Same as dashboard: Settings → Appearance → Tile drawing (or the one chosen for the section).',
      'Plain: an icon without motion. Live icon: the icon moves while the device runs and a light glows in its own colour. Scene: the tile becomes a small night scene lit by the device.',
      'Scene shape: Coming alive shows only a plain device while off and brings in the surroundings when it turns on. Full tile shows the scene while off too.',
      'The scene is found from the icon and the room from the name of the tile; if they are wrong, pick them from the Scene and Room lists.',
      'For common Hue and Govee lights the shape comes from the model when no icon is chosen. If the main light and the ambience of a ceiling light are separate, each can have its own drawing.',
      'For game consoles and speakers the shape comes from the model of the device (upright, box, handheld; cylinder, small round, soundbar...). For a media player, air conditioner, radiator or vacuum first choose Look: Tile. A tap pauses a playing player; for climate and vacuum it opens their own card in a window.'] },
  size: {
    tr: ['Boyut', 'Karonun ızgarada kaç hücre kapladığı: 1×1 (normal), 2×1 (iki geniş), 1×2 (iki uzun), 2×2 ya da Satır boyu.', 'Geniş tek satırlık karoda simge ve yazı yan yana dizilir. Diğer karolar boşlukları kendiliğinden doldurur.',
      'Simge boyutu ve Yazı boyutu: Otomatik bugünkü ölçüdür; Küçük, Orta, Büyük.'],
    en: ['Size', 'How many cells the tile takes in the grid: 1×1 (normal), 2×1 (wide), 1×2 (tall), 2×2 or Full row.', 'A wide one-row tile puts icon and text side by side. Other tiles fill the gaps by themselves.',
      'Icon size and Text size: Auto is today\'s size; Small, Medium, Large.'] },
  colors: {
    tr: ['Renkler', '**Simge**: simgenin rengi; verilince simge tek renk çizilir. **Açıkken**: cihaz açıkken çerçeve ve simge rengi. **Arka plan**: karoya hafif renk tonu.', 'Yuvarlaklar Halo kartlarının renkleridir (yeşil, mavi, açık mavi, sarı, turuncu, kırmızı, mor, gri); en sağdaki kutudan istediğin rengi seçebilirsin. "Yok" rengi kaldırır.',
      'Halo görünümünde tek bir "Sabit renk" vardır: kartın halesi hep o renkte olur.'],
    en: ['Colours', '**Icon**: the icon colour; the icon is then drawn in one colour. **When on**: frame and icon colour while the device is on. **Background**: a light tint on the tile.', 'The dots are the Halo card colours (green, blue, light blue, yellow, orange, red, purple, grey); the box on the right picks any colour. "None" removes it.',
      'The Halo look has a single "Fixed colour": the card\'s halo always takes it.'] },
  zones: {
    tr: ['Değere göre renk', 'Sayısal bir değeri 4 sınırla 5 bölgeye ayırır; her bölgenin rengi var. Değer bir sınıra eşit ya da büyükse bir sonraki renge geçer.', 'Çerçeve, değer yazısı ve simge o bölgenin renginde olur.',
      'Örnek, akvaryum suyu: 22 / 24 / 28 / 30 sınırları ve açık mavi, mavi, yeşil, sarı, kırmızı renkleri. 26,8 °C yeşil, 31 °C kırmızı görünür.'],
    en: ['Colour by value', 'Splits a numeric value into 5 zones with 4 limits; each zone has a colour. When the value reaches a limit it moves to the next colour.', 'The frame, the value text and the icon take the zone\'s colour.',
      'Example, aquarium water: limits 22 / 24 / 28 / 30 with light blue, blue, green, yellow, red. 26.8 °C shows green, 31 °C red.'] },
  statecol: {
    tr: ['Duruma göre renk', 'Bir varlığın durumunu (yazısını) renge eşler. Metin değerlerde de çalışır, sayı gerekmez.', 'Varlık boşsa öğenin kendi varlığı kullanılır. Başka bir varlık da seçilebilir: kart bir şeyi gösterirken rengi başka bir sensörden alabilir.',
      'Örnek, yem kartı: Varlık sensor.balik_yem_durumu; aktif → yeşil, yem → sarı, uyari → turuncu, acil → kırmızı. Durum değişince kartın rengi de değişir.'],
    en: ['Colour by state', 'Maps an entity\'s state (its text) to a colour. Works for text values too, no number needed.', 'With the entity empty, the item\'s own entity is used. Another entity can be chosen: a card can show one thing and take its colour from another sensor.',
      'Example, feeding card: entity sensor.feeding_status; active → green, due → yellow, warning → orange, urgent → red. When the state changes, the card\'s colour follows.'] },
  visible: {
    tr: ['Sadece şu durumda göster', 'Öğe yalnız seçilen varlık belirli bir durumdayken görünür. Koşul sağlanmazsa panoda hiç çizilmez, yerinde boşluk kalmaz; yönetim panelinin önizlemesinde soluk görünür.',
      '**şuna eşitse**: tek durum. **şunlardan biriyse**: virgülle birkaç durum. **şunlar değilse**: bu durumlarda gizli.',
      'Örnek: aynı yem göstergesini dört kez ekle, her birini sensor.balik_yem_durumu = aktif / yem / uyari / acil durumunda göster; her an yalnız biri görünür.'],
    en: ['Only show when', 'The item shows only while the chosen entity is in a given state. Otherwise it is not drawn at all and leaves no gap; it shows faded in the admin preview.',
      '**equals**: one state. **is one of**: several states, comma separated. **is none of**: hidden in these states.',
      'Example: add the same feeding gauge four times and show each when sensor.feeding_status = active / due / warning / urgent; only one is visible at a time.'] },
  actions: {
    tr: ['Dokununca / Basılı tutunca', '**Varsayılan**: öğenin türüne göre (ışıkta aç/kapat, değerde cihaz penceresi). **Cihaz penceresi**, **Aç / kapat**, **Hiçbir şey** temel seçeneklerdir.',
      '**Servis çalıştır** (gelişmiş): ör. Servis timer.start, Hedef timer.balik_besleme. İstenirse Veri kutusuna YAML (duration: "00:10:00").',
      '**Pencerede kart aç** (gelişmiş): bir Home Assistant kartını panonun kendi penceresinde açar. **Gelişmiş (YAML)**: Home Assistant\'ın eylem biçimi aynen yazılır.'],
    en: ['On tap / On hold', '**Default**: by the item\'s kind (toggle for a light, more info for a value). **More info**, **Toggle**, **Nothing** are the basic choices.',
      '**Call a service** (advanced): e.g. Service timer.start, Target timer.fish_feeding. Optional YAML in Data (duration: "00:10:00").',
      '**Open a card in a window** (advanced): opens a Home Assistant card in the dashboard\'s own window. **Advanced (YAML)**: Home Assistant\'s action format as is.'] },
  popup: {
    tr: ['Pencerede kart aç', 'Düğmeye ya da karoya dokununca bir Home Assistant kartı, ışık penceresi gibi panonun kendi penceresinde açılır. Dışarı dokunmak, X ya da geri tuşu kapatır.',
      'Pencere başlığı ve kartın YAML\'ı yazılır. Kurulu özel kartlar da olur.', 'Örnek: Başlık "Akvaryum ışık programı", Kart: type: custom:akvaryum-program-card'],
    en: ['Open a card in a window', 'Tapping the button or tile opens a Home Assistant card in the dashboard\'s own window, like the light window. Tap outside, X or the back button closes it.',
      'Write the window title and the card\'s YAML. Installed custom cards work too.', 'Example: title "Aquarium light schedule", card: type: custom:aquarium-schedule-card'] },
  card: {
    tr: ['Kart (YAML)', 'Bölüme herhangi bir Home Assistant kartı eklenir: markdown, grafik, kurulu özel kartlar. Kartın YAML\'ı, Home Assistant\'ın kart düzenleyicisindeki "Kod düzenleyici" ile aynıdır.',
      'Kart yüklenemezse yerinde kısa bir uyarı çıkar, pano bozulmaz. Gelişmiş modda kartın yüksekliği ve dokununca ne olacağı da verilebilir.',
      'Örnek:\ntype: markdown\ncontent: "**Akvaryum** · Program: Gündüz"'],
    en: ['Card (YAML)', 'Adds any Home Assistant card to the section: markdown, graphs, installed custom cards. The YAML is the same as Home Assistant\'s card editor "Code editor".',
      'If the card can\'t load, a short warning shows in its place and the dashboard keeps working. In advanced mode you can also set its height and what a tap does.',
      'Example:\ntype: markdown\ncontent: "**Aquarium** · Schedule: Day"'] },
  halo: {
    tr: ['Halo görünümü', 'Sayısal bir değer (sensör, sayı) Halo sensör kartı olarak çizilir: solda simge, arkasında değere göre renk alan hale.',
      'Yükseklik: 1, 1,5 ya da 2 satır. Bölüm "Kutuyu doldur" ise kartlar kolona eşit yayılır. Simge ve yazı boyutu da büyütülebilir.',
      'Renk: Halo kendi bölgelerini kullanır (sıcaklık, nem, CO₂...). Sabit renk ya da Duruma göre renk verilirse hale o renkte olur.'],
    en: ['Halo look', 'A numeric value (sensor, number) is drawn as a Halo sensor card: the icon on the left with a halo coloured by the value.',
      'Height: 1, 1.5 or 2 rows. With the section set to "Fill the box", the cards share the column evenly. Icon and text can be made larger too.',
      'Colour: Halo uses its own zones (temperature, humidity, CO₂...). With a fixed colour or colour by state, the halo takes that colour.'] },
  pet: {
    tr: ['Besleme kartı', 'Evcil hayvan için besleme hatırlatıcısı. Zamanında yeşil, yaklaşınca sarı, zamanı gelince turuncu, gecikince kırmızı ve yanıp söner.',
      '**Her N saatte bir**: son beslemeden N saat sonra. **Günün belli saatlerinde**: ör. 08:00, 20:00; sıradaki saatten en çok "yaklaşıyor" süresi kadar önce verilen yem o saati karşılar.',
      'Karta dokununca "Besledim" kaydedilir (10 sn içinde yeniden dokununca geri alınır), basılı tutunca son besleme, sıradaki saat ve geçmiş açılır. Kart kısa ya da uzun olabilir; altında hayvanın adı, "Mama Saati / Yem Saati" ya da kendi yazın durur. Yay sıradaki öğüne kalan süreyi gösterir. Home Assistant\'ta her hayvan için bir besleme durumu ve "besledim" düğmesi oluşur; otomasyonda, sesli asistanda ya da NFC etiketinde kullanılabilir.'],
    en: ['Feeding card', 'A feeding reminder for a pet. Green on time, yellow when due soon, orange when due, red and blinking when late.',
      '**Every N hours**: N hours after the last feeding. **At set times of day**: e.g. 08:00, 20:00; food given up to the "soon" time before the next slot covers that slot.',
      'Tap the card to record "Fed" (tap again within 10 s to undo), hold for the last feeding, the next one and the history. The card can be short or tall; below it stands the name of the pet, "Feeding time" or your own text. The arc shows the time left until the next feeding. Home Assistant gets a feeding status and a "fed" button for every pet, usable in automations, voice assistants or NFC tags.'] },
  fill: {
    tr: ['Doldurma, hizalama, aralık', '**İçeriğe göre**: öğeler kendi boylarında, kutunun üstünden başlar. **Kutuyu doldur**: düğmeler, karolar ve kartlar kutunun yüksekliğine eşit dağılır.',
      '**Hizalama** (içeriğe göre olan kutuda): Üst, Orta ya da Eşit dağıt. Başlık hep üstte kalır.', '**Aralık**: öğeler arasındaki boşluk (0-24 px). Otomatik: bugünkü (doldururken 12 px).'],
    en: ['Fill, alignment, spacing', '**Fit content**: items keep their size from the top of the box. **Fill the box**: buttons, tiles and cards share the box height evenly.',
      '**Alignment** (for fit content): Top, Middle or Spread evenly. The title always stays on top.', '**Spacing**: the gap between items (0-24 px). Auto: as before (12 px when filling).'] },
  tpl: {
    tr: ['Şablon metin ve ikinci satır', 'Ad ya da ikinci satır Home Assistant şablonu olabilir: {{ ... }} ve {% ... %}. Home Assistant hesaplar, değer değişince yazı kendiliğinden güncellenir.',
      '**İkinci satır**: Durum (cihazın durumu, birimiyle), Son değişim ("5 dk önce"), Öznitelik (ör. brightness, battery) ya da Şablon.',
      "Örnekler: {{ states('sensor.esp_wifi') }} dBm  ·  {% if is_state('binary_sensor.sol_baglanti', 'on') %}Bağlı{% else %}Bağlantı yok{% endif %}  ·  Çevrimiçi · {{ states('sensor.esp_wifi') }} dBm"],
    en: ['Template text and second line', "The name or the second line can be a Home Assistant template: {{ ... }} and {% ... %}. Home Assistant renders it and the text updates by itself.",
      '**Second line**: State (with unit), Last changed ("5 min ago"), Attribute (e.g. brightness, battery) or Template.',
      "Examples: {{ states('sensor.esp_wifi') }} dBm  ·  {% if is_state('binary_sensor.left_link', 'on') %}Connected{% else %}No connection{% endif %}  ·  Online · {{ states('sensor.esp_wifi') }} dBm"] },
  energy: {
    tr: ['Enerji kartları', 'Kartlar Home Assistant\'ın Enerji ayarlarındaki "Cihaz tüketimi" listesinden dolar. Listede başka bir girişin içinde olmayanlar kategori (ör. Işıklar, Klimalar), içindekiler cihaz olur.',
      'Anlık güç her girişin güç sensöründen okunur (enerji sensörüyle aynı cihazdaki ya da adı ..._power olan sensör). Grafikler HA\'nın kendi kayıtlarından gelir; pano ayrıca kayıt tutmaz.',
      '**Tahmini cihazlar**: güç ölçmeyen cihazlar (buzdolabı, TV, modem…) için Enerji sayfasında tahmini değer girilir; entegrasyon her biri için güç ve enerji sensörü kurar, kartlarda "~" ile görünür.',
      '**Kartlar**: Evin anlık gücü (Halo halkası, tüketime göre yeşilden kırmızıya), Kategori karoları (dokununca o kategorinin cihazları), Şu an en çok çekenler, Günlük tüketim (7 ya da 30 gün), Son 24 saat, Bekleme tüketimi.',
      'Örnek: güç hesaplayan bir entegrasyonla Işıklar, Klimalar gibi gruplar kur, grupları ve içindeki cihazları "Cihaz tüketimi"ne ekle; cihazın "Şunun içinde" alanında grubunu seç. Fiyat, faturalar ve tahmini cihazlar üst çubuktaki Enerji sayfasında.'],
    en: ['Energy cards', 'The cards fill from "Individual devices" in Home Assistant\'s Energy settings. Entries that are not inside another one become categories (e.g. Lights, Air conditioners), the ones inside become devices.',
      'Live power is read from each entry\'s power sensor (on the same device as the energy sensor, or named ..._power). Charts come from Home Assistant\'s own history; the dashboard keeps no records of its own.',
      '**Estimated devices**: enter estimates for devices that do not measure power (fridge, TV, router…) on the Energy page; the integration makes a power and an energy sensor for each and the cards show them with "~".',
      '**Cards**: Home power now (Halo ring, green to red by usage), Category tiles (tap for that category\'s devices), Top consumers now, Daily usage (7 or 30 days), Last 24 hours, Standby usage.',
      'Example: make groups like Lights and Air conditioners with a power-estimating integration, add the groups and their devices to "Individual devices" and pick each device\'s group under "Included in". Price, bills and estimated devices are on the Energy page in the top bar.'] },
  splits: {
    tr: ['Kolon içi sütun', 'Bir kolonu eşit genişlikte 2 ya da 3 sütuna böler; her bölüm hangi sütunda duracağını kendi ayarından seçer.', 'Örnek: orta kolonda yan yana iki senaryo bölümü. Kolon çok darsa bölünmez, önce kolon sayısını azalt.'],
    en: ['Sub-columns', 'Splits a column into 2 or 3 equal sub-columns; each section picks its sub-column in its own settings.', 'Example: two scene sections side by side in the middle column. A column that is too narrow can\'t be split; reduce the number of columns first.'] }
};
// Öğede basit modda görünmeyen bir ayar var mı (rozet ve uyarı için)
function lhdItemAdv(it) {
  if (!it || typeof it !== 'object') return false;
  const keys = ['icon_size', 'text_size', 'color_on', 'bg', 'zones', 'state_colors', 'visible', 'height', 'hold', 'icon_on', 'icon_off', 'card', 'subtitle'];
  for (let i = 0; i < keys.length; i++) if (Object.prototype.hasOwnProperty.call(it, keys[i])) return true;
  if (it.entity && it.color) return true;
  if (it.look === 'halo') return true;
  const basic = (a) => a === undefined || a === null || a === 'more-info' || a === 'toggle' || a === 'none';
  if (!basic(it.tap)) return true;
  if (!it.entity && it.action && (it.action.popup || it.action.action || it.action.perform_action)) return true;
  return false;
}
