// Yönetim panelinin yeni yüzü (v0.40): solda pano, sağda tek liste. Üstte dört ana kategori hep durur; satıra dokununca içeriği
// olduğu yerde kayarak açılır, ikinci bir sayfa açılmaz. Panoda dokunulan öğe, kutu ya da oda aynı türden bir listeyle düzenlenir ve
// her değişiklik hemen kaydedilir (geri al var). Basit / Gelişmiş ayrımı yok.
//
// HİÇBİR AYAR KAYBOLMASIN: ayarların kendisi (düğme, alan, kaydeden kod) src/admin.js'te kalır. Burada yalnız o ayarların HTML'i
// parçalarına ayrılır ve satırlara dağıtılır (_ySet, _ySec, _yItem, _yTab). Hangi satıra gideceği bilinmeyen bir ayar "Diğer"
// satırına düşer; sonradan admin.js'e eklenen bir ayar da burada kendiliğinden görünür. Denetim: tests/frontend_yonet040.test.js
// ve gerçek tarayıcıda eski / yeni karşılaştırması.
const YT = {
  tr: { ekle: 'Ekle', gorunum: 'Görünüm', enerji: 'Enerji', ayar: 'Ayarlar', find: 'Ayar ara: saat, renk, yedek', none: 'Bulunamadı. Başka bir sözcük dene: saat, renk, yedek.',
    tap: 'Panodaki bir şeyi değiştirmek için **ona dokun**, yerini değiştirmek için **tutup sürükle**.', tapPh: 'Telefon düzenleniyor. Bir kutuya ya da oda düğmesine **dokun**; değişiklikler yalnız telefonda geçerli olur.',
    cihaz: 'Cihaz ekle', oda: 'Oda ekle', kutu: 'Kutu ekle', kart: 'Kart ekle', enkart: 'Enerji kartı ekle', cAra: 'Ad, oda ya da tür yaz: salon ışık', cSon: 'Az önce değişenler', cIpu: 'Adını hatırlamıyor musun? Cihazı evde aç ya da kapat, burada belirir.', cVar: 'Panoda', cVarK: 'Bu kutuda', cYok: 'Ulaşılamıyor', cYokB: 'Şu an ulaşılamayanlar', cParca: '{n} parçası daha', cDeger: '{n} değer', cYard: 'Yardımcılar', cAcik: 'Açık', cKap: 'Kapalı', cFazla: '{n} sonuç daha var. Bir sözcük daha yaz, ör. odasını.', cSen: 'Senaryo ve betikler', cEfekt: 'Işık efektleri', cOto: 'Otomasyonlar', cDug: 'Düğmeler', dene: 'Dene', deneT: 'Panoyu gerçek pano gibi kullan: odalar arasında gez, ışıklara dokun, pencereleri aç', dnDon: 'Düzenlemeye dön', dnEkran: 'Kapalı: dokunduğun yalnız ekranda değişir', dnGercek: 'Açık: dokunduğun cihaz evde gerçekten çalışır', dnT: 'Cihazlar gerçekten çalışsın', dnLec: 'Efekt ekranı yönetim sayfasında açılamadı. Panonun kendisinde açılır.', dnYok: 'Bu yalnız "Cihazlar gerçekten çalışsın" açıkken denenir.', kcAra: 'Kart ara: hava, takvim, grafik', kcYok: 'Bu adla kart yok.', kcLemur: 'Panonun kartları', kcDuzen: 'Başlık ve boş yerler', kcPet: 'Evcil hayvan', kcPetT: 'Mama saati', kcAkis: 'Güneş özeti', kcAkisT: 'Üretim ve tüketim tek kartta', odalarT: 'Oda düğmelerini panonun üstünden tutup sürükleyerek de sıralayabilirsin.', odalar: 'Odaların sırası', nDev: '{n} cihaz', nRoom: '{n} oda', onBoard: 'Bütün cihazların bu sayfada.', added: '{n} eklendi', removed: '{n} kaldırıldı',
    stil: 'Çizim', stilA: 'Karolar', isiklar: 'Işıklar nasıl dursun?', isiklarT: 'Bütün odalardaki ışık kutularına uygulanır.', karisik: 'Karışık', zemin: 'Arka plan', simge: 'Simge rengi', iklim: 'İklim kartları', ust: 'Üst şerit', pencere: 'Işık penceresi', telefon: 'Telefonda', tema: 'Tema', efekt: 'Efekt düğmesi', ornek: 'Örnek evde dene', ornekT: 'Seçenekleri hazır bir evde görürsün; Uygula deyene kadar panon değişmez.', ornekB: 'Aç',
    bgPh: 'Telefonun kendi arka planı var; o Telefonda satırından değişir.', ekran: 'Ekran ve dil', mevsim: 'Yaz ve kış', tablet: 'Birden çok tablet', tabletT: 'Her tablet için ayrı düzen ve görünüm.', duvar: 'Duvar anahtarları', guncel: 'Güncelleme', urun: 'Önerilen ürünler', yedek: 'Yedek', yardim: 'Yardım', diger: 'Diğer', bastan: 'Panoyu baştan kur', bastanT: 'Üç adım: odalar, görünüm, telefon', star: 'GitHub\'da yıldız ver',
    kurT: 'Panonu üç adımda kur', kurS: 'Şu an odalarından kendiliğinden kuruluyor.', kurB: 'Başla', adim: 'Adım {n} / 3', devam: 'Devam', geri: 'Geri', kur: 'Panoyu kur', ad1: 'Hangi odalar ve cihazlar gelsin?', ad2: 'Nasıl görünsün?', ad3: 'Düzen ve telefon',
    ad: 'Ad ve simge', baslik: 'Başlık', yazi: 'Yazı', boyut: 'Boyut', dokun: 'Dokununca', bicim: 'Biçim', cizim: 'Çizim', alt: 'Adın altında', renk: 'Renk', sensor: 'Sensörler', simgeboy: 'Simge boyu', yaziboy: 'Yazı boyu', gorun: 'Ne zaman görünsün', ikinci: 'Yedek kontrol', perde: 'Perdenin çizimi', kamera: 'Yenileme', tur: 'Ne göstersin', icerik: 'İçeriği', saat: 'Beslenme saati', bildirim: 'Bildirim ve besleme', kartd: 'Kartın kendisi', always: 'Her zaman', bycond: 'Koşullu',
    icinde: 'İçindekiler', yer: 'Panodaki yeri', kac: 'Yan yana kaç tane', dizilim: 'Boşluk ve dizilim', goster: 'Telefonda görünsün', gruplar: 'Katlanır gruplar', nItem: '{n} öğe', kutular: 'Kutuların sırası', alan: 'Home Assistant alanı', dugme: 'Düğmesinde ne yazsın', odabg: 'Bu odanın arka planı', duzen: 'Sütunlar ve düzen', alanyok: 'Bağlı değil', doldur: 'Odayı baştan doldur',
    rmI: 'Panodan kaldır', rmS: 'Kutuyu kaldır', rmT: 'Odayı panodan kaldır', kapat: 'Kapat', phItem: 'Telefonda bu kutunun ayarları', inBox: 'Kutusu: {n}', scr: 'Önizlenen ekran', yerSor: 'Nereye gelsin? Panoda yerine dokun.', yerSur: 'Panoda istediğin yere bırak', yerKoy: 'Çizgili yere koy', yerYeni: 'Yeni kutuya koy', yerDar: 'Kutu dar, sığmaz', yerDolu: 'Kutu dolu, kaydırılır', yerRed: 'Bu kart o kutuya sığmıyor. Kutuyu genişlet ya da daha geniş bir kutu seç.', yerMevsim: 'Eklendi ama şu an görünmüyor: klima yazın, petek kışın çıkar. Kutunun başlığındaki simgeye dokununca değişir.', yerKoyK: '{n} kutusuna koy', yerVaz: 'Vazgeç', yerDevam: 'Sıradaki, panodaki çizgili yere eklenir', yerBitti: 'Bitti', yerSira: 'Sıradaki', yerYuk: 'Yükleniyor', yerVar: '{n} zaten bu kutuda', cBos: 'Home Assistant\'ta henüz cihaz yok. Eklenince burada görünür.', yerIpS: 'Dokunduğun bu kutunun sonuna eklenir. Başka yer için panoya sürükle.', yerIp: 'Tutup panoya sürükle ya da dokun, sonra panoda yerini göster.', scrPh: 'Telefon düzeni: buradaki değişiklikler tableti etkilemez', info: 'Bu ayar ne yapar?', dahaB: 'Ayrıntılı anlatım', ornekL: 'Örneklerle anlat', main: 'Ana pano', newItem: 'Hazırsa panoya ekle, ayarlar sonra da değişir', hayvan: 'Hayvan', ekleB: 'Panoya ekle', where: 'panoda', boxk: 'Kutu', roomk: 'Oda', tapfirst: 'Işığa dokununca', indir: 'İndir', sifir: 'Sıfırla', yaz: 'Yaz', sec: 'Dosya seç', secB: 'Simge seç', sz1: 'Küçük', sz2: 'Geniş', sz3: 'Uzun', sz4: 'Büyük', sz5: 'Bütün satır', sz6: 'Çok büyük', uydur: 'Öğeleri kutuya uydur', uydurT: 'Bu kutuda farklı şekilde duran {n} öğe var. Hepsi kutunun şeklini alsın.', uydurB: 'Uydur', uydurOk: 'Öğeler kutuya uyduruldu', c_pano: 'Panoya ekle', c_oda: 'Odalar', c_karo: 'Karolar', c_pano2: 'Panonun geneli', c_tel: 'Pencere ve telefon', c_cih: 'Cihazlar ve ölçüm', c_para: 'Fiyat ve fatura', c_dig: 'Diğer', c_pano3: 'Pano', c_bakim: 'Bakım', c_dest: 'Destek', c_temel: 'Temel', c_gor: 'Görünüş', c_dav: 'Diğer ayarlar', c_ic: 'İçindekiler', c_yer: 'Yer ve düzen' },
  en: { ekle: 'Add', gorunum: 'Look', enerji: 'Energy', ayar: 'Settings', find: 'Find a setting: clock, color, backup', none: 'Nothing found. Try another word: clock, color, backup.',
    tap: 'To change something on the dashboard, **tap it**; to move it, **drag it**.', tapPh: 'Editing the phone. **Tap** a box or a room button; changes apply to the phone only.',
    cihaz: 'Add a device', oda: 'Add a room', kutu: 'Add a box', kart: 'Add a card', enkart: 'Add an energy card', cAra: 'Name, room or kind: lounge light', cSon: 'Changed just now', cIpu: 'Forgot the name? Turn the device on or off at home and it shows up here.', cVar: 'On board', cVarK: 'In this box', cYok: 'Unavailable', cYokB: 'Unavailable right now', cParca: '{n} more parts', cDeger: '{n} values', cYard: 'Helpers', cAcik: 'On', cKap: 'Off', cFazla: '{n} more results. Add a word, such as the room.', cSen: 'Scenes and scripts', cEfekt: 'Light effects', cOto: 'Automations', cDug: 'Buttons', dene: 'Try it', deneT: 'Use the dashboard like the real one: move between rooms, tap lights, open popups', dnDon: 'Back to editing', dnEkran: 'Off: what you tap changes on the screen only', dnGercek: 'On: what you tap really runs at home', dnT: 'Really run the devices', dnLec: 'The effect screen could not open on the admin page. It opens on the dashboard itself.', dnYok: 'This works only while "Really run the devices" is on.', kcAra: 'Find a card: weather, calendar, graph', kcYok: 'No card with that name.', kcLemur: 'Dashboard cards', kcDuzen: 'Heading and empty places', kcPet: 'Pet', kcPetT: 'Feeding time', kcAkis: 'Solar summary', kcAkisT: 'Production and usage in one card', odalarT: 'You can also drag the room buttons on the dashboard itself to order them.', odalar: 'Order of rooms', nDev: '{n} devices', nRoom: '{n} rooms', onBoard: 'All your devices are on this page.', added: '{n} added', removed: '{n} removed',
    stil: 'Drawing', stilA: 'Tiles', isiklar: 'How lights look', isiklarT: 'Applies to the light boxes of every room.', karisik: 'Mixed', zemin: 'Background', simge: 'Icon color', iklim: 'Climate cards', ust: 'Top strip', pencere: 'Light popup', telefon: 'On the phone', tema: 'Theme', efekt: 'Effects button', ornek: 'Try it in a sample home', ornekT: 'See the options in a ready-made home; your dashboard does not change until you apply.', ornekB: 'Open',
    bgPh: 'The phone has its own background; change it under On the phone.', ekran: 'Screen and language', mevsim: 'Summer and winter', tablet: 'More than one tablet', tabletT: 'A separate layout and look for each tablet.', duvar: 'Wall switches', guncel: 'Update', urun: 'Recommended products', yedek: 'Backup', yardim: 'Help', diger: 'Other', bastan: 'Set up from scratch', bastanT: 'Three steps: rooms, look, phone', star: 'Star it on GitHub',
    kurT: 'Set up your dashboard in three steps', kurS: 'Right now it is built from your rooms automatically.', kurB: 'Start', adim: 'Step {n} of 3', devam: 'Next', geri: 'Back', kur: 'Build the dashboard', ad1: 'Which rooms and devices?', ad2: 'How should it look?', ad3: 'Layout and phone',
    ad: 'Name and icon', baslik: 'Title', yazi: 'Text', boyut: 'Size', dokun: 'When tapped', bicim: 'Shape', cizim: 'Drawing', alt: 'Under the name', renk: 'Color', sensor: 'Sensors', simgeboy: 'Icon size', yaziboy: 'Text size', gorun: 'When to show', ikinci: 'Backup control', perde: 'Cover drawing', kamera: 'Refresh', tur: 'What to show', icerik: 'Content', saat: 'Feeding time', bildirim: 'Notification and feeder', kartd: 'The card itself', always: 'Always', bycond: 'Conditional',
    icinde: 'Contents', yer: 'Place on the dashboard', kac: 'How many side by side', dizilim: 'Spacing and alignment', goster: 'Show on the phone', gruplar: 'Folding groups', nItem: '{n} items', kutular: 'Order of boxes', alan: 'Home Assistant area', dugme: 'What the button shows', odabg: 'Background of this room', duzen: 'Columns and layout', alanyok: 'Not linked', doldur: 'Refill the room',
    rmI: 'Remove from the dashboard', rmS: 'Remove the box', rmT: 'Remove the room from the dashboard', kapat: 'Close', phItem: 'This box on the phone', inBox: 'Box: {n}', scr: 'Previewed screen', yerSor: 'Where should it go? Tap its place on the dashboard.', yerSur: 'Drop it where you want on the dashboard', yerKoy: 'Put it in the dashed place', yerYeni: 'Put it in a new box', yerDar: 'Box too narrow', yerDolu: 'Box is full, it will scroll', yerRed: 'This card does not fit in that box. Widen the box or choose a wider one.', yerMevsim: 'Added, but hidden now: air conditioners show in summer, radiators in winter. Tap the icon in the box title to switch.', yerKoyK: 'Put it in {n}', yerVaz: 'Cancel', yerDevam: 'The next one goes to the dashed place', yerBitti: 'Done', yerSira: 'Next', yerYuk: 'Loading', yerVar: '{n} is already in this box', cBos: 'There are no devices in Home Assistant yet. They will show up here.', yerIpS: 'What you tap goes to the end of this box. For another place, drag it onto the dashboard.', yerIp: 'Drag it onto the dashboard, or tap it and then show its place on the dashboard.', scrPh: 'Phone layout: changes here do not touch the tablet', info: 'What does this setting do?', dahaB: 'More details', ornekL: 'Show examples', main: 'Main dashboard', newItem: 'Add it when ready, settings can change later', hayvan: 'Pet', ekleB: 'Add to the dashboard', where: 'on the dashboard', boxk: 'Box', roomk: 'Room', tapfirst: 'When a light is tapped', indir: 'Download', sifir: 'Reset', yaz: 'Write', sec: 'Choose file', secB: 'Pick an icon', sz1: 'Small', sz2: 'Wide', sz3: 'Tall', sz4: 'Large', sz5: 'Whole row', sz6: 'Extra large', uydur: 'Fit the items to the box', uydurT: '{n} items in this box have a different shape. Give them all the shape of the box.', uydurB: 'Fit', uydurOk: 'Items fitted to the box', c_pano: 'Add to the dashboard', c_oda: 'Rooms', c_karo: 'Tiles', c_pano2: 'Whole dashboard', c_tel: 'Popup and phone', c_cih: 'Devices and metering', c_para: 'Price and bills', c_dig: 'Other', c_pano3: 'Dashboard', c_bakim: 'Maintenance', c_dest: 'Support', c_temel: 'Basics', c_gor: 'Appearance', c_dav: 'Other settings', c_ic: 'Contents', c_yer: 'Place and layout' },
};
// admin.js yazılarının yeni paneldeki karşılıkları: oda ve kutu denir, "sekme" ve "bölüm" denmez
const YTT = {
  tr: { noArea2: 'Odası seçilmemiş', akRooms: 'Odalar', akRoomsT: 'Evindeki odalar; seçtiklerin panoya gelir. Soldaki örnek hayali bir evden.', akTabs: 'Ek sayfalar', akHome: 'Ev', akHomeT: 'Bütün evin özeti: ışıklar, senaryolar, iklim', akOther: 'Diğer', akOtherT: 'Seçmediğin odalar ve odası olmayan cihazlar', akWarn: 'Kurunca şimdiki odaların yerine geçer. Beğenmezsen geri alabilirsin; ayarların kalır.',
    fromArea: 'Evindeki odalar', newRoom: 'Başka bir oda', newRoomHa: 'Panoya ve Home Assistant\'a ekle', newRoomTab: 'Yalnız panoya ekle', camTab: 'Kameralar sayfası', enTab: 'Enerji sayfası', t_free: 'Boş kutu', addEnVals: 'Küçük enerji değerleri', addCard: 'Hazır kart', canvas: 'Panonun ölçeği', noSec: 'Bu odada henüz kutu yok.', delTab: 'Odayı kaldır', tabBgSame: 'Panodaki gibi', theme: 'Home Assistant teması', phLAuto: 'Kutudaki gibi', navAl: 'Oda düğmelerini sütuna hizala', tabName: 'Odanın adı', cols: 'Sütunlar', splits: 'Sütunu böl', splitsT: 'Bir sütunu eşit genişlikte 2 ya da 3 parçaya böler (ör. yan yana iki senaryo kutusu). Sütun dar ise yer açmak için kendiliğinden genişler.', phFlat: 'Kutuların çerçevesi', tabBgT: 'Seçtiğin renk ya da efekt yalnız bu odada görünür. Telefonun kendi arka planı varsa telefonda o geçerli olur.',
    camRefST: 'Bu kutudaki bütün kameralar için. Tek bir kameraya panoda dokunup ayrı süre seçebilirsin.', lecOff: 'Kurulu değil. Işık efektleri için isteğe bağlı olarak kurulabilir; kurulunca Efektler düğmesi buradan açılıp kapanır.', profNew: 'Yeni tablet düzeni…', profDash: 'Bu tablet için pano oluştur', profDelete: 'Düzeni sil', profOverrides: 'Bu tablete özel ayarlar', profManage: 'Tablet düzenleri', profName: 'Adı (ör. Mutfak tableti)', profLayout: 'Neyle başlasın?', profCreate: 'Oluştur', profRename: 'Adını değiştir',
    enSumT: 'Ayarların bugün ne sonuç verdiği. Bir satıra dokununca ilgili ayar açılır.', enTDot: 'Düğmesinde nokta', phTabNote: 'Alan, sütunlar ve odayı kaldırmak tabletle ortak; onlar için Tablet\'e geç. Odaların telefondaki sırası Ekle, Odaların sırası satırından değişir.', phShared: 'Kutunun adı, yeri ve içindeki cihazlar tabletle ortak; onları değiştirmek için Tablet\'e geç.', phSameT: 'Telefona özel bütün ayarlar silinir: oda düğmeleri, kutular, sıralar, simge rengi, iklim kartları, arka plan. Geri al ile dönülebilir.', arHelp: 'Alana bağlı odada: odayı baştan doldurma çalışır, saatteki parlaklık odanın bütün ışıklarını değiştirir, cihaz eklerken önce bu odanınkiler çıkar.' },
  en: { noArea2: 'No room set', akRooms: 'Rooms', akRoomsT: 'The rooms in your home; the ones you pick come to the dashboard. The sample on the left is a made-up home.', akTabs: 'Extra pages', akHome: 'Home', akHomeT: 'A summary of the whole home: lights, scenes, climate', akOther: 'Other', akOtherT: 'Rooms you did not pick and devices without a room', akWarn: 'It replaces your current rooms. You can undo it; your settings stay.',
    fromArea: 'Rooms in your home', newRoom: 'Another room', newRoomHa: 'Add to the dashboard and Home Assistant', newRoomTab: 'Add to the dashboard only', camTab: 'Cameras page', enTab: 'Energy page', t_free: 'Empty box', addEnVals: 'Small energy values', addCard: 'Ready-made card', canvas: 'Dashboard scale', noSec: 'No boxes in this room yet.', delTab: 'Remove the room', theme: 'Home Assistant theme', tabName: 'Room name', splits: 'Split a column', phFlat: 'Box frames', tabBgT: 'The color or effect you pick shows in this room only. If the phone has its own background, phones use that.', camRefST: 'For all cameras in this box. Tap a single camera on the dashboard to set its own.', profNew: 'New tablet layout…', profDash: 'Create a dashboard for this tablet', profDelete: 'Delete the layout', profOverrides: 'Settings of this tablet', profManage: 'Tablet layouts', profName: 'Name (e.g. Kitchen tablet)', profLayout: 'Start from', profCreate: 'Create', profRename: 'Rename',
    lecOff: 'Not installed. Optional, for light effects; once installed the Effects button is turned on and off here.', enTDot: 'Dot on the button', phTabNote: 'Area, columns and removing the room are shared with the tablet; switch to Tablet for those. The order of rooms on the phone is under Add, Order of rooms.', phShared: 'The name, place and devices of the box are shared with the tablet; switch to Tablet to change them.', arHelp: 'In a room linked to an area: refilling the room works, brightness on the clock changes all lights of the room, and devices of this room come first when adding.' },
};
// geri kalan yazılarda aynı sözcükler (yalnız ekleri belli olanlar)
const LHD_YW = {
  tr: [[/\b(Enerji|enerji|Kameralar|Ev|Diğer|Senaryolar)( ayrı)? sekme(si|sinin|sinde|sindeki|sine|sini)?(?![a-zçğıöşü])/g, (m, a, x, e) => a + (x || '') + ' sayfa' + (e || '').replace(/i/g, 'ı').replace(/e/g, 'a').replace('dakı', 'daki')],
    [/(Efekt )?([Ss])ekme([a-zçğıöşü]*)/g, (m, o, a, e) => (o ? m : (a === 'S' ? 'O' : 'o') + 'da' + e.replace(/i/g, 'ı').replace(/e/g, 'a').replace('dakı', 'daki'))],
    [/([Bb])ölüm([a-zçğıöşü]*)/g, (m, a, e) => (a === 'B' ? 'K' : 'k') + 'utu' + ({ 'ünde': 'sunda', 'ündeki': 'sundaki', 'ün': 'nun', 'ü': 'yu', 'üne': 'suna', 'ünü': 'sunu', 'ünün': 'sunun', e: 'ya', den: 'dan', de: 'da', deki: 'daki', 'ündeyse': 'sundaysa' }[e] || e.replace(/e/g, 'a').replace(/i/g, 'ı').replace(/ü/g, 'u').replace('dakı', 'daki'))],
    [/([Kk])olon(?!ya)([a-zçğıöşü]*)/g, (m, a, e) => (a === 'K' ? 'S' : 's') + 'ütun' + e]],
  en: [[/\bEnergy tab button\b/g, 'Energy button'], [/\b([Tt])ab(s?)\b/g, (m, a, e) => (a === 'T' ? 'R' : 'r') + 'oom' + e], [/\b([Ss])ection(s?)\b/g, (m, a, e) => (a === 'S' ? 'B' : 'b') + 'ox' + (e ? 'es' : '')]],
};
const LHD_KAT = [['ekle', 'mdi:plus'], ['gorunum', 'mdi:palette'], ['enerji', 'mdi:lightning-bolt'], ['ayar', 'mdi:cog']];
// satırların simgesi: panonun kendi çizgi simgeleri; kapalı satırda gri, açılınca renkli
const LHD_YSI = { cihaz: 'lhd:pendant-light', 'ekle:kutu': 'lhd:touch-panel', kutu: 'lhd:touch-panel', kart: 'lhd:smart-display', enkart: 'mdi:lightning-bolt', oda: 'lhd:room-living', odalar: 'mdi:arrow-left-right', stil: 'mdi:image', isiklar: 'lhd:bulbs-group-4', simge: 'mdi:palette', zemin: 'lhd:galaxy-projector', ust: 'mdi:clock-outline', iklim: 'lhd:thermostat-round', tema: 'mdi:palette-swatch', pencere: 'lhd:bulb-dim', telefon: 'mdi:cellphone', efekt: 'mdi:creation', ornek: 'mdi:home',
  sum: 'lhd:energy-usage', dev: 'lhd:plug-energy', cat: 'lhd:power-strip', meter: 'lhd:energy-clamp', solar: 'lhd:solar-roof', tariff: 'mdi:cash', bill: 'mdi:receipt-text-check', tips: 'lhd:bulb-bright', imp: 'mdi:import', look: 'mdi:eye',
  ekran: 'lhd:wall-tablet', mevsim: 'mdi:snowflake', tablet: 'lhd:tablet-stand', duvar: 'lhd:switch-1-gang', guncel: 'lhd:status-update-available', yedek: 'lhd:nas-2bay', urun: 'lhd:package-box', yardim: 'mdi:text-search', diger: 'mdi:dots-horizontal-circle',
  boyut: 'mdi:arrow-top-right-bottom-left', dokun: 'mdi:gesture-tap', bicim: 'mdi:gesture-tap-button', cizim: 'mdi:image', alt: 'mdi:format-list-bulleted', renk: 'mdi:palette', simgeboy: 'lhd:bulb-globe', yaziboy: 'mdi:form-textbox', gorun: 'mdi:eye', perde: 'lhd:blinds-tilt', ikinci: 'lhd:bridge-lights', sensor: 'lhd:temp-sensor-display', saat: 'mdi:clock-outline', bildirim: 'mdi:bell-ring', kartd: 'mdi:script-text', tur: 'lhd:energy-usage', icerik: 'mdi:format-list-bulleted', kamera: 'lhd:cam-dome',
  ekle: 'lhd:pendant-light', icinde: 'mdi:format-list-bulleted', baslik: 'mdi:form-textbox', kac: 'lhd:switch-3-gang', yer: 'mdi:arrow-left-right', dizilim: 'mdi:arrow-split-vertical', kutular: 'mdi:format-list-bulleted', dugme: 'lhd:temp-humidity-sensor', odabg: 'lhd:galaxy-projector', duzen: 'lhd:touch-panel', alan: 'mdi:map-marker', doldur: 'mdi:home-import-outline', gorunum: 'lhd:bulbs-group-4', gruplar: 'lhd:bulbs-group-2', goster: 'mdi:eye' };
// seçeneklerin üstünde panonun küçük hali duran ayarlar (sayı ve kısa yazı seçeneklerinde resim yok)
const LHD_YMN = ['live_icons', 'live', 'scene_form', 'act_live', 'nav_live', 'en_live', 'isiklar', 'look3', 'look', 'icon_style', 'clim', 'nav.cols', 'bright.look', 'ph.nav', 'ph.lights', 'phlook', 'ph.flat', 'ph.sheet', 'scol', 'sfill', 'salign', 'size', 'icon_size', 'text_size', 'height', 'laycols', 'pBig', 'pLb', 'enChart', 'enDays', 'enMode', 'aclive', 'body'];
// satırın kategorisi (arama ve kısayollar)
const LHD_YENV = ['sum', 'dev', 'cat', 'meter', 'solar', 'tariff', 'bill', 'tips', 'imp', 'look'];
const LHD_YENI = { sum: 'mdi:view-dashboard-outline', dev: 'mdi:power-plug-outline', cat: 'mdi:shape-outline', meter: 'mdi:meter-electric-outline', solar: 'mdi:solar-power-variant-outline', tariff: 'mdi:cash', bill: 'mdi:file-document-outline', tips: 'mdi:lightbulb-on-outline', imp: 'mdi:import', look: 'mdi:eye-outline' };
// ayarı tanıtan öznitelikler: parçanın hangi satıra gideceği ilk bulunanla belirlenir
const LHD_YATTR = ['data-set', 'data-tg', 'data-sf', 'data-tintc', 'data-tintpick', 'data-lvscr', 'data-lpreset', 'data-lpk', 'data-lpkadd', 'data-lpc', 'data-lpcadd', 'data-wl', 'data-wladd', 'data-updcheck', 'data-updgo', 'data-updrs', 'data-updyes', 'data-news', 'data-bkfile', 'data-profreset',
  'data-imf', 'data-imseg', 'data-imtg', 'data-imsw', 'data-imclr', 'data-imsc', 'data-imsr', 'data-imzone', 'data-imvis', 'data-ceopen',
  'data-f', 'data-tabbg', 'data-split', 'data-grows', 'data-arlink', 'data-look', 'data-tc', 'data-bc', 'data-slv', 'data-ssf', 'data-cc', 'data-cr', 'data-scol', 'data-ssub', 'data-sfill', 'data-salign', 'data-sgap',
  'data-phtn', 'data-phti', 'data-phtabh', 'data-phlook', 'data-phcols', 'data-phitem', 'data-phgn', 'data-phgit', 'data-phset', 'data-phst', 'data-phbg', 'data-a'];
const LHD_YSEL = LHD_YATTR.map((x) => '[' + x + ']').join(',');
// ayar kartlarının küçük simgesi ve yumuşak rengi (a: kehribar, t: su yeşili, b: mavi, v: mor, g: yeşil, r: gül, n: gri)
// ayarın "i" düğmesindeki resim (src/bilgi.js): adı LHD_BI'de olmayan anahtarlar buradan bulunur; satırın kendisi için LHD_YBR
const LHD_YBA = { climate_style: 'clim', bgmode: 'zemin', background: 'zemin', 'data-bgfx': 'zemin', 'data-bgcolor': 'zemin', 'data-phbg': 'zemin', 'data-tabbg': 'tabbg', 'data-look': 'look3', 'data-yk': 'isiklar', 'data-slv': 'live', 'data-ssf': 'scene_form', form: 'scene_form', 'data-lvscr': 'lvscr', 'data-tintc': 'icon_style',
  'data-lpk': 'kelvin', 'data-lpc': 'colors', 'nav.w': 'nav.h', 'data-wl': 'wl', 'data-wladd': 'wl', 'data-bkfile': 'bkfile', 'data-news': 'news', 'data-updcheck': 'news', 'canvas.ref_height': 'canvas.width', 'energy.tips.on': 'tips.on', 'data-enlim': 'enlim', 'data-tc': 'tc', 'data-scol': 'scol', 'data-cc': 'cc', 'data-cr': 'cr', 'data-sfill': 'sfill', 'data-salign': 'salign', 'data-sgap': 'sgap', 'data-split': 'split',
  coladd: 'coldel', coltab: 'coldel', laygrid: 'laycols', 'data-phtabh': 'phtabh', 'data-phhide': 'phhide', 'data-phtn': 'phname', 'data-phti': 'phname', 'data-phlook': 'phlook', 'data-phcols': 'phcols', 'data-phitem': 'phitem', 'data-phgn': 'phgit', 'data-phgit': 'phgit', phgadd: 'phgit', refresh: 'cr', icon_off: 'icon_on', pName: 'name', pIcon: 'icon', pGrace: 'pSoon', pFeedTg: 'pFeedSv', occupancy_sensor: 'tab.presence_sensor', enA_night: 'enA', enA_heat: 'enA', enA_cmp: 'enA', 'data-imcard': 'card', 'tab.room': 'room' };
const LHD_YBR = { 'ekle:cihaz': 'cihaz', 'ekle:kutu': 'kutu', 'ekle:kart': 'kart', 'ekle:enkart': 'enkart', 'ekle:oda': 'oda', 'ekle:odalar': 'odalar', 'gorunum:isiklar': 'isiklar', 'gorunum:zemin': 'zemin', 'gorunum:iklim': 'clim', 'gorunum:efekt': 'lec_nav', 'ayar:tablet': 'tablet', 'ayar:duvar': 'wl', 'box:ekle': 'cihaz', 'box:kart': 'kart', 'box:enkart': 'enkart', 'box:icinde': 'icinde', 'tab:ekle': 'cihaz', 'tab:kutu': 'kutu', 'tab:kutular': 'kutular', 'tab:doldur': 'refill', 'phbox:icinde': 'phitem', 'phbox:gruplar': 'phgit', 'phtab:kutular': 'phhide',
  'enerji:sum': 'en.sum', 'enerji:dev': 'en.dev', 'enerji:cat': 'en.cat', 'enerji:meter': 'en.meter', 'enerji:solar': 'en.solar', 'enerji:tariff': 'en.tariff', 'enerji:bill': 'en.bill', 'enerji:tips': 'en.tips', 'enerji:imp': 'en.imp' };
let lhdYBs = null;
function lhdYBk(el) { const L = []; [el].concat(Array.prototype.slice.call(el.querySelectorAll('*'))).forEach((e) => { const A = e.attributes; for (let i = 0; i < A.length; i++) { const k = A[i].name; if (k.indexOf('data-') === 0 && !/^data-(val|v|help|eid|hl|ip|yi|bi)$/.test(k)) L.push(k + ':' + A[i].value); } }); return L; }
function lhdYBid(K, row, sen) {   // sen: senaryo düğmesi (çizim listesi ışıklarınkinden farklı)
  if (!lhdYBs) { lhdYBs = {}; LHD_BI('*', true).forEach((k) => { lhdYBs[k] = 1; }); }
  const ok = (k) => (Object.prototype.hasOwnProperty.call(lhdYBs, k) ? k : Object.prototype.hasOwnProperty.call(LHD_YBA, k) ? LHD_YBA[k] : '');
  for (let i = 0; i < K.length; i++) {
    const a = K[i].slice(0, K[i].indexOf(':')), v = K[i].slice(a.length + 1), n = v.split(/[:|]/)[0], im = /^data-(im|if)/.test(a), sc = /^item:(cizim|dokun)$/.test(row);
    let r = '';
    if (a === 'data-phset') r = ok('ph.' + n);
    else if (a === 'data-f' && /^sec\./.test(n)) r = ok(n);
    else if (/^data-imsc/.test(a)) r = 'sc'; else if (/^data-imzone/.test(a)) r = 'z'; else if (/^data-imvis/.test(a)) r = 'vis';
    else if (im && n === 'scene' && sen) r = 'acscene';
    else if (im && sc && n === 'live' && K.indexOf('data-imseg:live:keep') >= 0) r = 'aclive';
    else if (a === 'data-if' && /\.color$/.test(n)) r = 'ifcolor';
    else if (im && /^(tap|hold|act|cfm|sec|vis|color|bg)/.test(n)) r = ok(/^hold/.test(n) ? 'hold2' : /^bg/.test(n) ? 'color' : /^(tap|act|cfm|sec|vis|color)/.exec(n)[0]);
    else r = ok(n) || ok(n.replace(/^\d+\./, '')) || (a === 'data-a' ? '' : ok(a));
    if (r) return r;
  }
  return '';
}
const LHD_YGR = {   // ana listelerin alt başlıkları: başlık anahtarı, satırlar
  ekle: [['c_pano', ['cihaz', 'kutu', 'kart', 'enkart']], ['c_oda', ['oda', 'odalar']]],
  gorunum: [['c_karo', ['stil', 'isiklar', 'simge']], ['c_pano2', ['zemin', 'ust', 'iklim', 'tema']], ['c_tel', ['pencere', 'telefon', 'efekt', 'ornek']]],
  enerji: [['', ['sum']], ['c_cih', ['dev', 'cat', 'meter', 'solar']], ['c_para', ['tariff', 'bill']], ['c_dig', ['tips', 'look', 'imp']]],
  ayar: [['c_pano3', ['ekran', 'mevsim', 'tablet', 'duvar']], ['c_bakim', ['guncel', 'yedek']], ['c_dest', ['urun', 'yardim', 'diger']]],
  item: [['c_temel', ['ad', 'kartd', 'tur', 'perde', 'saat', 'bildirim', 'sensor', 'boyut', 'dokun']], ['c_gor', ['bicim', 'icerik', 'cizim', 'alt', 'renk', 'simgeboy', 'yaziboy']], ['c_dav', ['kamera', 'gorun', 'ikinci', 'diger']]],
  box: [['c_ic', ['ekle', 'kart', 'enkart', 'icinde']], ['c_gor', ['baslik', 'bicim', 'kac', 'cizim', 'kamera']], ['c_yer', ['yer', 'dizilim', 'diger']]],
  tab: [['c_ic', ['ekle', 'kutu', 'kutular']], ['c_gor', ['ad', 'dugme', 'cizim', 'odabg']], ['c_yer', ['duzen', 'alan', 'diger', 'doldur']]],
};
// arama eş anlamlıları (satır ya da ayar anahtarı → sözcükler)
const LHD_YEK = { cihaz: 'lamba ışık klima priz sensör light lamp plug', oda: 'sekme sayfa alan tab page area', kutu: 'bölüm grup section', kart: 'hayvan mama yem kedi balık pet home assistant takvim calendar harita map hava durumu weather grafik graph markdown yaml', enkart: 'tüketim elektrik fatura güneş batarya analiz rapor kategori power consumption bill solar battery', stil: 'canlı sahne hareketli animasyon live scene', isiklar: 'karo çubuk kaydırmalı tile slider', zemin: 'duvar kağıdı renk resim siyah koyu wallpaper', ust: 'saat tarih hava parlaklık başlık clock date weather', pencere: 'popup kelvin sıcak soğuk beyaz basılı tut', telefon: 'mobil cep mobile', tema: 'theme', ekran: 'başlık gizle tam ekran kiosk header sidebar language türkçe', tablet: 'profil ikinci pano profile', duvar: 'anahtar switch', guncel: 'sürüm version güncelle', yedek: 'kaydet geri yükle sıfırla backup restore reset', yardim: 'hata bug destek rehber', bastan: 'sihirbaz otomatik kur wizard', tariff: 'elektrik fiyat kwh', bill: 'fatura', meter: 'sayaç' };

const lhdYEl = (html) => { const d = document.createElement('template'); d.innerHTML = html || ''; return d.content; };
const lhdYFold = (x) => lhdFold(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
// parçanın anahtarları: ["data-set:language", ...]
function lhdYKeys(el) {
  const L = [], add = (e) => LHD_YATTR.forEach((a) => { if (e.hasAttribute && e.hasAttribute(a)) { const k = a + ':' + e.getAttribute(a); if (L.indexOf(k) < 0) L.push(k); } });
  add(el); el.querySelectorAll(LHD_YSEL).forEach(add); return L;
}
// kutunun çocuklarını satırlara dağıtır. rule(anahtarlar, el) → satır adı | null (atla) | undefined (öncekine ekle)
function lhdYSplit(root, rule, out, last) {
  out = out || {}; let cur = last || '';
  Array.prototype.slice.call(root.children).forEach((el) => {
    if (/(^| )row2( |$)/.test(el.className) && !/tabsensors/.test(el.className)) {   // yan yana alanlar farklı satırlara gidebilir
      const G = {}, S = []; let c2 = cur;
      Array.prototype.slice.call(el.children).forEach((x) => { const r = rule(lhdYKeys(x), x); if (r === null) return; if (r) c2 = r; if (!G[c2]) { G[c2] = []; S.push(c2); } G[c2].push(x.outerHTML); });
      S.forEach((k) => { (out[k] = out[k] || []).push(G[k].length > 1 ? '<div class="row2">' + G[k].join('') + '</div>' : G[k][0]); }); cur = c2; return;
    }
    const r = rule(lhdYKeys(el), el); if (r === null) return; if (r) cur = r;
    (out[cur || 'diger'] = out[cur || 'diger'] || []).push(el.outerHTML);
  });
  return out;
}

const LHD_YTUT = '<span class="ytut"><ha-icon class="s18" icon="mdi:drag-vertical"></ha-icon></span>';   // panoya sürükleme tutamağı
class LemurHomeDashboardYonet extends LemurHomeDashboardAdmin {
  _edit(fn, msg, soft) { return super._edit(this._yerSar(fn), msg, soft); }
  get _pvPad() { return this._narrowNow ? 8 : 12; }
  constructor() {
    super();
    this._kat = 'ekle'; this._ts = false;                 // açık kategori; oda ayarları açık mı
    this._op = { ekle: '', gorunum: 'stil', enerji: 'sum', ayar: '', item: 'boyut', box: 'ekle', tab: 'ekle', phbox: 'gorunum', phtab: 'goster' };
  }
  _y(k, v) { const L = YT[this._lang] || YT.en; let s = L[k] || YT.en[k] || k; if (v) Object.keys(v).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); }); return s; }
  _t(k, v) {
    const L = YTT[this._lang]; if (L && L[k]) return L[k]; const s = super._t(k, v); if (typeof s !== 'string' || /^(repQ|repPh|yaml|bkP_)/.test(k)) return s;
    const C = this._ytc = this._ytc && this._ytc.l === this._lang ? this._ytc : { l: this._lang }; if (C[s] === undefined) C[s] = (LHD_YW[this._lang] || []).reduce((x, w) => x.replace(w[0], w[1]), s); return C[s];
  }
  _lvOpts() { return super._lvOpts().map((x) => [x[0], x[1], '', x[0] ? lhdThLive(x[0] === 'off' ? 'auto' : x[0]) : lhdThSame()]); }
  // yardım pencerelerinde de aynı sözcükler; kalkan Basit / Gelişmiş ayrımı anılmaz
  _helpHtml() { const tr = this._lang === 'tr'; let h = super._helpHtml(); if (!h) return h; h = h.replace(tr ? 'Ayarlar → Görünüm → Karo çizimi' : /Settings → [A-Za-z]+ → Tile drawing/, tr ? 'Görünüm → Çizim' : 'Look → Drawing').replace(/ \((gelişmiş|advanced)\)/g, '').replace(/Gelişmiş modda kartın/g, 'Kartın').replace(/In Advanced mode /g, ''); return (LHD_YW[this._lang] || []).reduce((x, w) => x.replace(w[0], w[1]), h); }
  _adv() { return true; }                                  // her ayar kendi satırında: Basit / Gelişmiş ayrımı yok

  // ---- neresi açık ----
  _dockItem() { return !!this._im && this._modal === 'item'; }
  _winOpen() { return !!this._modal && this._modal !== 'item'; }
  _selK() { if (this._dv()) return this._dvId() && this._dvS !== null && (this._dvW() || { items: [] }).items[this._dvS] !== undefined ? 'duvar' : ''; return this._im ? 'item' : this._sec ? 'box' : this._ts ? 'tab' : ''; }
  _vis(k) {
    if (k === 'item') return this._modal === 'item';
    if (this._winOpen() || this._selK()) return false;
    return k === 'energy' ? this._kat === 'enerji' : k === 'settings' ? this._kat === 'ayar' || this._kat === 'gorunum' : false;
  }
  _keyLock() { return !!this._dn || this._winOpen() || (this._im && this._im.isNew); }
  _escable() { return !!(this._dn || this._yer || this._yerS || this._modal || this._menu || this._help || this._selK() || (this._ys && this.shadowRoot.activeElement && this.shadowRoot.activeElement.hasAttribute('data-ys')) || (this._vis('energy') && (this._lrn || this._enAddM || this._enE))); }
  _esc() {
    if (this._dn) return this._dnKapat();
    if (!this._winOpen() && !this._menu && !this._help && this._yerBirak()) return;
    if (this._help || this._menu || this._winOpen()) return super._esc();
    if (this._vis('energy') && (this._lrn || this._enAddM || this._enE)) return super._esc();
    const a = this.shadowRoot && this.shadowRoot.activeElement;
    if (a && a.hasAttribute('data-ys')) { this._ys = ''; a.value = ''; this._yFind(''); a.blur(); return; }
    this._yClose();
  }
  // seçimi bırak: ana listeye dön
  _yClose() {
    this._yerBirak();
    const a = this.shadowRoot && this.shadowRoot.activeElement; if (a && a.blur) a.blur();   // yazılmakta olan alan kaydedilsin
    if (this._im) this._imAuto();
    this._im = null; this._dvS = null; this._ce = null; if (this._modal === 'item') this._modal = null; this._sec = null; this._ts = false; this._ask = null; this._q = ''; this._render();
  }
  _mountPreview(tab, sec) { if (this._dv()) return this._dvTak(); if (this._dn && tab) return this._dnTak(tab); const n = !this._pv; super._mountPreview(tab, sec); if (n && this._pv) { this._pv.addEventListener('lhd-red', () => this._toast(this._y('yerRed'), false)); this._pv.addEventListener('lhd-navorder', (e) => this._profContext(() => this._yNavSira(e.detail.ids))); } }
  // panonun üstünde sürüklenen oda düğmeleri: görünmeyen odalar (telefonda gizli) yerinde kalır
  _yNavSira(ids) {
    const W = this._work(), ph = this._phEd(), say = {}; ids.forEach((x) => { say[x] = 1; });
    let i = 0; const son = (ph ? lhdOrderBy(W, this._phTabs().order) : W).map((x) => x.id).map((x) => (say[x] ? ids[i++] : x));
    if (ph) { const def = W.map((x) => x.id).join(); return this._phEdit((p) => { p.tabs.order = son.join() === def ? [] : son; }); }
    this._edit((T) => { const O = T.slice(); T.length = 0; son.forEach((id) => { const x = O.filter((z) => z.id === id)[0]; if (x) T.push(x); }); O.forEach((x) => { if (T.indexOf(x) < 0) T.push(x); }); });
  }
  _pvCfgX() { return this._im ? { pick: true, selected: '' } : { pick: true }; }   // öğe seçiliyken yalnız öğe çerçevelenir
  _pvSel(sid) { this._yerBirak(); if (this._im) this._imAuto(); this._im = null; if (this._modal === 'item') this._modal = null; this._ts = false; this._sec = sid; this._ask = null; this._q = ''; this._render(); }
  _pvTab(id) { this._yerBirak(); if (this._im) this._imAuto(); this._im = null; if (this._modal === 'item') this._modal = null; this._tab = id; this._sec = null; this._ts = true; this._ask = null; this._q = ''; this._render(); }
  _pvItem(sid, i) {
    this._yerBirak();
    if (this._im) { if (this._im.sec === sid && this._im.idx === i && !this._im.isNew) return; this._imAuto(); }
    this._im = null; this._ts = false; this._sec = sid; this._ask = null;
    const sc = this._curSec(this._curTab(this._work())), L = (sc && sc.entities) || []; if (L[i] === undefined) return this._render();
    this._imOpen(i, L[i], false);
  }
  _enOpen(view) { this._modal = null; this._menu = null; if (view) this._op.enerji = view === 'src' ? 'look' : view === 'est' ? 'dev' : view; this._katGec('enerji'); }
  _enStart() {
    if (!this._enU) this._enU = lpEnSub(() => { if (this._vis('energy')) this._renderBg(); });
    this._enKey = JSON.stringify([lpEnMeter(), lpEnSolar(), lpEnCfg().price_mode || '']);
    LP_EN.at = 0; lpEnEnsure(this._hass); this._lrnStartPoll();
  }
  _enTop() { const el = this.shadowRoot && this.shadowRoot.querySelector('.enddr .enddb, .ac.on .ened'); if (el) { if (el.classList.contains('enddb')) el.scrollTop = 0; else if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); } }

  // ---- öğe ayarları: her değişiklik hemen kaydedilir ----
  _imAuto() {
    const M = this._im; if (!M || M.isNew || typeof M.f0 !== 'string') return;
    const j = JSON.stringify(M.f); if (j === M.fl) return; M.fl = j;
    let it0, it; const fx = M.f;
    M.f = JSON.parse(M.f0); try { it0 = this._imBuild(M, true); } catch (e) { it0 = undefined; } M.f = fx;
    try { it = this._imBuild(M, true); } catch (e) { M.err = e.message; return; }   // yarım kalan (ör. hizmet seçildi, adı yazılmadı): bitince kaydedilir
    M.err = '';
    if (it0 !== undefined) it = lhdImKeep(M.raw, it0, it);
    const pet = Object.prototype.hasOwnProperty.call(M.raw, 'pet'), tw = it.entity && STORE.data && STORE.data.twins && STORE.data.twins[it.entity], twin = (tw && tw.backup) || '';
    if (pet && j !== M.f0) this._imBuild(M, false);   // hayvanın kaydı ayrı yerde
    if (JSON.stringify(it) === JSON.stringify(M.raw) && (f0Twin(M) === (M.f.twin || '') || twin === (M.f.twin || ''))) { M.f0 = j; return; }
    this._imPut(M, it, true);
    const L = this._imList(M); if (M.idx < 0 || !L || L[M.idx] === undefined) { this._im = null; this._modal = null; return; }
    M.src = JSON.stringify(L[M.idx]); M.ro = lhdIsObj(L[M.idx]); M.raw = typeof L[M.idx] === 'string' ? { entity: L[M.idx] } : lhdClone(L[M.idx]); M.f0 = j;
  }
  _imList(M) { const T = this._work().filter((x) => x.id === M.tab)[0], S = T && (T.sections || []).filter((z) => z.id === M.sec)[0]; return S && (S.entities || []); }
  // geri al, sürükleme ya da başka ekran öğeyi değiştirdiyse taslak yeniden kurulur; öğe silindiyse kapanır
  _imSync() {
    const M = this._im; if (!M || M.isNew || this._modal !== 'item') return;
    const L = this._imList(M), J = (L || []).map((x) => JSON.stringify(x)); if (J[M.idx] === M.src) return;
    const i = J.indexOf(M.src); if (i >= 0) { M.idx = i; return; }
    if (!L || L[M.idx] === undefined || lhdItemKey(L[M.idx]) !== lhdItemKey(M.raw)) { this._im = null; this._modal = null; return; }
    if (this._tab !== M.tab || this._sec !== M.sec) { this._im = null; this._modal = null; return; }
    if (this._imLoad(M.idx, L[M.idx], false)) this._im.f0 = JSON.stringify(this._im.f);
  }
  _render() { if (this._im && !this._im.isNew && this._dockItem()) this._imAuto(); super._render(); }
  _undoIt() { if (this._im) this._im.fl = JSON.stringify(this._im.f); return super._undoIt(); }
  _redoIt() { if (this._im) this._im.fl = JSON.stringify(this._im.f); return super._redoIt(); }

  // ---- satırlar ----
  _val(body) {   // satırın sağındaki değer: içindeki ilk seçimin seçili olanı
    const d = lhdYEl(body), b = d.querySelector('.vseg button.on, .seg button.on:not(.hsw), select');
    if (!b) return '';
    if (b.tagName === 'SELECT') { const o = b.querySelector('option[selected]') || b.querySelector('option'); return o ? o.textContent.trim() : ''; }
    const s = b.querySelector(':scope > span:last-child') || b; return s.textContent.trim();
  }
  _sat(g, k, pic, title, val, body, hl) {
    const o = this._op[g] === k;
    return '<section class="ac' + (o ? ' on' : '') + '" data-k="' + g + ':' + k + '"' + (hl ? ' data-hs="' + esc(hl) + '"' : '') + '><button class="kt" data-ac="' + g + ':' + k + '" aria-expanded="' + o + '"><span class="ki">' + (k === 'ad' && /class="lic/.test(pic) ? /<span class="lic[^]*<\/span>/.exec(pic)[0] : lpIcon(LHD_YSI[k] || 'mdi:form-textbox')) + '</span><b>' + esc(title) + '</b>' + (val ? '<i>' + esc(val) + '</i>' : '') + '<ha-icon class="s18 ok" icon="mdi:chevron-down"></ha-icon></button>' + this._biB('rw') +
      '<div class="sl"><div class="in"><div class="yic">' + this._tidy(body, title, g + ':' + k) + '</div></div></div></section>';
  }
  _go1(attr, pic, title, sub, cls) { return '<button class="kt' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + pic + '<b>' + esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</b><ha-icon class="s18 ok" icon="mdi:chevron-right"></ha-icon></button>'; }
  // ağır içerik (cihaz listesi, canlı kart örnekleri, enerji sayfaları) satır açılınca hazırlanır
  _lz(id, fn) { (this._lzF = this._lzF || {})[id] = fn; const p = id.split(':'); return this._yAll || this._op[p[0]] === p[1] ? fn() : ' '; }
  // satırın adıyla aynı olan etiket ikinci kez yazılmaz; uzun açıklamalar "i" düğmesinin ardında durur
  _biF(id) { return LHD_BI(id, this._lang === 'tr'); }
  // köşedeki "i": basınca ayarın altında resimli anlatım açılır (resimler o an çizilir, bkz. _biAc)
  _biB(c) { return '<button class="yi' + (c ? ' ' + c : '') + '" data-yi title="' + esc(this._y('info')) + '" aria-label="' + esc(this._y('info')) + '" aria-expanded="false"><ha-icon icon="mdi:information-outline"></ha-icon></button>'; }
  // seçeneklerin resmi: panonun o seçenekle küçük hali
  _mnOpt(c, id) {
    let did = false; if (LHD_YMN.indexOf(id) < 0) return did; const F = LHD_BI(id, this._lang === 'tr') || [], pic = {}; F.forEach((f) => { if (f[2] !== undefined) String(f[2]).split(' ').forEach((v) => { pic['=' + v] = f[1]; }); });
    c.querySelectorAll('.vseg, .seg').forEach((g) => {
      if (g.closest('.clrf') || g.querySelector('.hsw')) return; const B = Array.prototype.slice.call(g.children), val = (b) => { if (b.hasAttribute('data-val')) return b.getAttribute('data-val'); if (b.hasAttribute('data-v')) return b.getAttribute('data-v'); for (let i = 0; i < b.attributes.length; i++) { const a = b.attributes[i]; if (/^data-(im|yk)/.test(a.name)) return a.value.slice(a.value.indexOf(':') + 1); if (a.name.indexOf('data-') === 0) return a.value; } return null; };
      if (B.filter((b) => pic['=' + val(b)]).length < 2) return; did = true;
      g.className = (/(^| )vseg/.test(g.className) ? 'vseg' : 'seg') + ' mns'; g.style.cssText = '--n:' + (/--ar:[3-9]/.test(pic['=' + val(B[0])] || '') ? 1 : B.length === 3 || B.length > 4 ? 3 : 2);
      B.forEach((b) => { const p = pic['=' + val(b)], sp = b.lastElementChild, t = (sp && sp.tagName === 'SPAN' ? sp : b).textContent.trim(); b.innerHTML = (p || '<span class="bos"><ha-icon icon="mdi:' + (/^(auto|)$/.test(val(b)) ? 'tablet-dashboard' : 'dots-horizontal') + '"></ha-icon></span>') + '<span>' + esc(t) + '</span>'; });
    });
    return did;
  }
  _biP(id, txt, help, c, hd) {   // id: LHD_BI adı ('+' ile birden çok), txt: açıklamalar (uzun olanlar katlı durur), help: ayrıntılı yardım
    if (!id && !txt.length && !help) return ''; const P = (L) => L.map((x) => '<p>' + esc(x) + '</p>').join(''), A = txt.filter((x) => !id || x.length <= 90), Z = txt.filter((x) => id && x.length > 90), h = help ? '<button class="lnk" data-help="' + esc(help) + '">' + esc(this._y('dahaB')) + '</button>' : '';
    return '<div class="ybi' + (c ? ' ' + c : '') + '" data-bi="' + esc(id) + '"' + (hd ? ' data-bh="' + esc(hd) + '"' : '') + '><div class="bin"><div class="bic"><div class="bfs"></div>' + P(A) + (Z.length ? '<details><summary>' + esc(this._y('dahaB')) + '</summary>' + P(Z) + h.replace(esc(this._y('dahaB')), esc(this._y('ornekL'))) + '</details>' : h) + '</div></div></div>';
  }
  _biAc(k) {                                               // aynı anda bir anlatım açık durur; panel yeniden çizilince açık kalır
    this._bi = this._bi === k ? '' : k; this._biCiz(); if (!this._bi) return;
    setTimeout(() => {                                      // anlatım ekranın altında kaldıysa kaydır
      const e = this.shadowRoot.querySelector('.ly:not([inert]) .ybi.on'); if (!e || this._bi !== k) return; const sc = this._narrowNow ? this.shadowRoot.querySelector('.app') : e.closest('.ly'), r = e.getBoundingClientRect(), b = sc.getBoundingClientRect(), f = r.bottom + 14 - Math.min(window.innerHeight, b.bottom);
      if (f > 0 && sc.scrollBy) sc.scrollBy({ top: Math.min(f, Math.max(0, r.top - Math.max(0, b.top) - 130)), behavior: 'smooth' });
    }, 260);
  }
  _biCiz() {
    const tr = this._lang === 'tr';
    this.shadowRoot.querySelectorAll('.ly:not([inert]) .ac').forEach((ac) => {
      const row = ac.getAttribute('data-k'), seen = {}, P = ac.querySelectorAll('.ybi'); let rw = false;
      P.forEach((e) => {
        const id = e.getAttribute('data-bi'), n = seen[id] = (seen[id] || 0) + 1, k = row + '|' + id + '|' + n, on = this._bi === k, isR = e.classList.contains('rw'), b = isR ? ac.querySelector(':scope > .yi') : e.parentNode.closest('.kr, .kk').querySelector(':scope > .yi'); if (isR) rw = true;
        if (b) { b.setAttribute('data-yi', k); b.classList.toggle('on', on); b.setAttribute('aria-expanded', on); }
        const f = e.querySelector('.bfs'), hd = (e.getAttribute('data-bh') || '').split('|');
        if (on && !f.children.length && id) { f.innerHTML = id.split('+').map((q, i) => { const L = LHD_BI(q, tr) || []; if (e.classList.contains('yz')) { const X = LHD_BIT[q], Y = X ? [X[tr ? 0 : 1]] : L.map((x) => x[0]).filter((x) => /: /.test(x)); return '<ul class="byz">' + Y.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>'; } return (hd[i] ? '<b class="bh">' + esc(hd[i]) + '</b>' : '') + '<div class="bif n' + L.length + (L.length === 1 && /^<lhd/.test(L[0][1]) && !/--ar:[2-9]/.test(L[0][1]) ? ' dar' : /--ar:[2-9]/.test(L[0][1]) ? ' gen' : '') + '">' + L.map((x) => '<figure>' + x[1] + '<figcaption>' + esc(x[0]) + '</figcaption></figure>').join('') + '</div>'; }).join(''); void e.offsetHeight; }
        e.classList.toggle('on', on); e.querySelectorAll('.lnk, summary').forEach((x) => { x.tabIndex = on ? 0 : -1; });
      });
      ac.classList.toggle('hi', rw);
    });
  }
  _tidy(body, title, row) {
    if (!body || typeof body !== 'string' || !body.trim()) return body || '';
    const d = lhdYEl(body), same = lhdYFold(title);
    const many = Array.prototype.filter.call(d.children, (e) => /(^| )(srow|fld|imact|imvis|row2)( |$)/.test(e.className)).length > 1;   // birden çok ayarda her kartın başlığı kalır
    if (!many) d.querySelectorAll('.fld > label').forEach((l) => { if (lhdYFold(l.childNodes[0] && l.childNodes[0].nodeType === 3 ? l.childNodes[0].textContent : l.textContent).trim() === same) { if (l.children.length) l.childNodes[0].remove(); else l.remove(); } });
    // satırda tek ayar varsa etiketi de yazılmaz (satırın adı yeter)
    const C = d.children; if (C.length === 1 && C[0].classList.contains('fld')) { const l = C[0].querySelector(':scope > label'); if (l && l.childNodes[0] && l.childNodes[0].nodeType === 3) { if (l.querySelector('.hlp')) l.childNodes[0].remove(); else l.remove(); } }
    d.querySelectorAll('.btn.ic[data-ip]').forEach((b) => { b.classList.remove('ic'); b.textContent = this._y('secB'); });
    d.querySelectorAll('.srow:not(.upd) > .t').forEach((t) => {
      const b = t.querySelector('b'), s = t.querySelector(':scope > span'); if (!many && b && lhdYFold(b.textContent).trim() === same && !t.parentNode.querySelector('.tg')) { b.remove(); if (!s) t.remove(); }
    });
    d.querySelectorAll('.vseg').forEach((g) => { const n = g.children.length; g.style.setProperty('--n', n < 4 ? n : n === 4 ? 2 : 3); });
    // adı satırla aynı olan düğme kısa bir eylem adı alır
    const EY = { 'data-a:bkdown': 'indir', 'data-a:reset': 'sifir', 'data-a:guide': 'ornekB', 'data-a:report': 'yaz' };
    d.querySelectorAll('.srow > .btn, .srow > label.btn').forEach((b) => { const k = b.querySelector('[data-bkfile]') ? 'sec' : EY['data-a:' + b.getAttribute('data-a')]; if (!k) return; Array.prototype.some.call(b.childNodes, (n) => { if (n.nodeType !== 3 || !n.textContent.trim()) return false; n.textContent = this._y(k); return true; }); });
    // yazılı seçimler: kısa olanlar tek sırada, uzunlar eşit sütunlarda
    d.querySelectorAll('.seg').forEach((g) => { const B = Array.prototype.slice.call(g.children), m = Math.max.apply(null, B.map((b) => b.textContent.length).concat([0])); if (g.querySelector('input, .hsw')) return; const n = B.length; g.style.setProperty('--n', m <= 7 || n < 3 ? n : m <= 12 && n === 3 ? 3 : m > 20 && n === 3 ? 1 : n === 3 ? 3 : 2); g.classList.add('sgr'); if (g.style.getPropertyValue('--n').trim() === '1' && n > 1) g.classList.add('tkl'); });
    // etiketinde yalnız yardım kalan alan: yardım anlatıma geçer, boş etiket çizilmez
    d.querySelectorAll('.fld > label').forEach((l) => { if (l.textContent.trim() !== '?' || l.children.length !== 1) return; l.parentNode.insertAdjacentHTML('beforeend', '<button class="lnk yhp" data-help="' + esc(l.firstElementChild.getAttribute('data-help')) + '"></button>'); l.remove(); });
    this._kart(d.firstElementChild && d.children.length === 1 && d.firstElementChild.classList.contains('yen') ? d.firstElementChild : d, row || '');
    const w = document.createElement('div'); w.appendChild(d); return w.innerHTML;
  }
  // satırın içindeki her ayar kendi kartında: simge, başlık, altında seçenekler. Art arda gelen aç / kapa ayarları tek kartta çizgiyle ayrılır.
  // Bir ayarın açıklaması (.hint) onun kartının dibine iner; tek ayarlı satırda ikinci bir çerçeve çizilmez.
  _kart(root, row) {
    Array.prototype.slice.call(root.children).forEach((e) => { if (/(^| )row2( |$)/.test(e.className) && (e.classList.contains('tabsensors') || e.querySelector(':scope > .fld > .vseg, :scope > .fld > .seg'))) { while (e.firstElementChild) root.insertBefore(e.firstElementChild, e); e.remove(); } });   // yan yana seçimler ayrı kartlara
    const K = Array.prototype.slice.call(root.children), mk = (c) => { const e = document.createElement('div'); e.className = c; return e; };
    const isS = (e) => /(^| )(srow|fld|imact|imvis|row2)( |$)/.test(e.className) && !e.classList.contains('arst'), isT = (e) => e.classList.contains('srow') && !e.classList.contains('upd') && !!e.querySelector(':scope > .tg') && !e.querySelector('.inp, .vseg, .seg');
    const one = K.filter(isS).length === 1 && !isT(K.filter(isS)[0]); let last = null, tl = null;
    const up = (h) => { if (h) root.insertBefore(lhdYEl(h), root.firstChild); }, kid = (c) => Array.prototype.slice.call(root.children).filter((x) => x.classList.contains(c))[0] || null;
    const C = [];   // [kart, ayar, satırın tek ayarı mı]
    K.forEach((e) => {
      if (e.classList.contains('hint') && last) { last.appendChild(e); return; }
      if (!isS(e)) { last = null; tl = null; return; }
      if (isT(e)) { if (!tl) { tl = mk('kk kl'); root.insertBefore(tl, e); } const w = mk('kr'); w.appendChild(e); tl.appendChild(w); last = w; C.push([w, e, false]); return; }
      const labeled = e.querySelector(':scope > label, :scope > .fld > label, :scope > .t b, :scope > .srow > .t b'), c = mk('kk' + (one && !labeled ? ' tek' : '')); root.insertBefore(c, e); c.appendChild(e); last = c; tl = null; C.push([c, e, one && !labeled]);
    });
    // köşedeki i: resim, uzun açıklama ve ayrıntılı yardım tek yerde
    let own = false; const sen = !!root.querySelector('[data-imseg="live:keep"]');
    C.forEach((q) => {
      const c = q[0], e = q[1], id = lhdYBid(lhdYBk(e), row, sen) || (q[2] || C.length === 1 ? LHD_YBR[row] || '' : ''), T = [], sp = e.querySelectorAll('.t').length > 1 ? null : e.querySelector(':scope > .t > span, :scope > .srow > .t > span'), H = c.querySelector('.hlp[data-help], .yhp[data-help]') || (C.length === 1 ? kid('yhp') : null);
      const st = (x) => !x.children.length && x.textContent.trim() && !/^(Şu an|Now|Yüklü|Installed)/.test(x.textContent.trim()) && !x.classList.contains('bad') && (id || x.textContent.length >= 60);
      if (sp && st(sp)) { T.push(sp.textContent.trim()); sp.remove(); }
      c.querySelectorAll('.hint').forEach((x) => { if (st(x) && x.textContent.trim().length >= 40) { T.push(x.textContent.trim()); x.remove(); } });
      const help = H ? H.getAttribute('data-help') : ''; if (H) { const l = H.parentNode; H.remove(); if (l.tagName === 'LABEL' && !l.textContent.trim()) l.remove(); }
      e.querySelectorAll('.t').forEach((x) => { if (!x.textContent.trim() && !x.children.length) x.remove(); });
      const mn = this._mnOpt(c, id);
      if (!id && !T.length && !help) return;
      const F2 = e.classList.contains('row2') ? Array.prototype.slice.call(e.children).filter((x) => x.classList.contains('fld')) : [], I2 = F2.map((x) => lhdYBid(lhdYBk(x), row, sen)), iki = F2.length > 1 && I2[0] && I2[1] && I2[0] !== I2[1];
      const tek = q[2], P = this._biP(iki ? I2.join('+') : id, T, help, (tek ? 'rw' : '') + (mn ? ' yz' : ''), iki ? F2.map((x) => { const l = x.querySelector('label'); return l && l.childNodes[0] ? l.childNodes[0].textContent.trim() : ''; }).join('|') : ''); if (tek) { up(P); own = true; return; }
      c.classList.add('ib'); c.insertAdjacentHTML('beforeend', this._biB());
      const h = e.querySelector(':scope > label, :scope > .fld > label, :scope > .t, :scope > .srow > .t'), pr = h && h.parentNode, rest = pr ? Array.prototype.filter.call(pr.children, (x) => x !== h) : [];
      const yan = !!pr && pr.classList.contains('srow') && rest.length === 1 && /(^| )(tg|btn)( |$)/.test(rest[0].className);   // düğmesi başlığın yanında: anlatım altına iner
      if (yan) c.classList.add('ibt');
      if (h && !yan && F2.length < 2) h.insertAdjacentHTML(pr.classList.contains('srow') ? 'beforeend' : 'afterend', P); else (yan ? pr : e).insertAdjacentHTML('afterend', P);
    });
    if (!own && LHD_YBR[row] && (/^enerji/.test(row) || !(C.length === 1 && root.querySelector('.ybi')))) { const T = [], el = kid('enlead'), x = kid('hint'), l = kid('yhp'); if (x && !x.children.length && x.textContent.trim().length >= 36 && /^(gorunum|ayar|tab|box)/.test(row)) { T.push(x.textContent.trim()); x.remove(); } if (el && !el.children.length) { T.push(el.textContent.trim()); el.remove(); } const hk = l ? l.getAttribute('data-help') : ''; if (l) l.remove(); const mn = this._mnOpt(root, LHD_YBR[row]); up(this._biP(LHD_YBR[row], T, hk, 'rw' + (mn ? ' yz' : ''))); }
  }
  // listeyi alt başlıklara böler: H = {satır: html}
  _grp(g, H) { const seen = {}; const h = LHD_YGR[g].map((x) => { const L = x[1].filter((k) => H[k]); L.forEach((k) => { seen[k] = 1; }); return L.length ? '<div class="yg">' + (x[0] ? '<h3 class="ycap">' + esc(this._y(x[0])) + '</h3>' : '') + L.map((k) => H[k]).join('') + '</div>' : ''; }).join(''); return h + Object.keys(H).filter((k) => H[k] && !seen[k]).map((k) => H[k]).join(''); }

  // ---- ayarlar penceresinin satırları (admin.js) ----
  _ySet() {
    const m = this._modal, tabs = this._work(), tab = this._curTab(tabs); let html = '';
    this._modal = 'settings'; try { html = super._modalHtml(tabs, tab, null); } finally { this._modal = m; }
    const R0 = lhdYEl(html).querySelector('.db'); if (!R0) return {};
    let sh = '';
    const SH = { sWalls: 'duvar', s_info: 'efekt', sHelp: 'yardim', sBackup: 'yedek', sVer: 'guncel', profOverrides: 'tablet' };
    const rule = (K, el) => {
      if (el.classList.contains('sjump') || el.classList.contains('stl')) return null;
      if (el.classList.contains('sh')) { sh = el.getAttribute('data-sh') || ''; return null; }
      if (el.hasAttribute('data-prof-overrides')) return el.textContent.trim() ? 'tablet' : null;
      const k = K[0] || '', p = k.slice(k.indexOf(':') + 1);
      if (/^data-(upd|news)/.test(k)) return 'guncel';
      if (/^data-(wl)/.test(k) || sh === 'sWalls') return 'duvar';
      if (/^data-lp(k|c|reset)/.test(k)) return 'pencere';
      if (/^data-tint/.test(k)) return 'simge';
      if (k === 'data-lvscr:' || /^data-lvscr/.test(k)) return 'stil';
      if (/^data-(set|tg|sf)/.test(k)) {
        if (/^(live_icons|scene_form|act_live|nav_live|en_live)$/.test(p)) return 'stil';
        if (/^icon_/.test(p)) return 'simge';
        if (/^(header|bright|nav)\./.test(p)) return 'ust';
        if (/^kiosk\.|^canvas\.|^language$/.test(p)) return 'ekran';
        if (p === 'season') return 'mevsim'; if (p === 'picks') return 'urun'; if (p === 'theme_name') return 'tema';
      }
      if (/^data-a:/.test(k)) { if (p === 'energy') return null; if (p === 'guide' || p === 'report') return 'yardim'; if (p === 'bkdown') return 'yedek'; }
      if (/^data-bkfile/.test(k)) return 'yedek';
      return SH[sh] || 'diger';
    };
    return lhdYSplit(R0, rule);
  }
  // seçim düğmeleri: src/admin.js'teki kayıt yoluna gider (data-set)
  _seg(path, cur, opts) { return lhdSegX((v) => 'data-set="' + path + '" data-val="' + esc(v) + '"', cur, opts, path); }
  _bgHtml() {
    const t = (k) => esc(this._t(k)), s = this._settings(), b = s.bg || {}, sb = typeof s.background === 'string' ? s.background : '', url = b.url || (sb.match(/url\(['"]?([^'")]+)/) || [])[1] || '';
    const m = this._bgImg ? 'img' : b.mode || (url ? 'img' : sb ? '' : 'fx'), fx = b.fx || 'zen', tr = this._lang === 'tr';
    const sw = (attr, on, css, label, inner) => '<button class="akbg' + (on ? ' on' : '') + '" ' + attr + '><i style="background:' + esc(css) + '">' + (inner || '') + '</i><span>' + esc(label) + '</span></button>';
    const ph = lhdIsObj(this._phStyle().bg);
    return '<div class="akbgs">' + sw('data-set="bgmode" data-val="dark"', m === 'dark', LP_DARK_BG.replace(/ fixed/g, ''), this._t('bgDark')) + sw('data-set="bgmode" data-val="black"', m === 'black', '#000', this._t('bgBlack')) +
      sw('data-set="bgmode" data-val="color"', m === 'color', b.color || LHD_BG_COLORS[1], this._t('bgColor')) + sw('data-set="bgmode" data-val="img"', m === 'img', '#1b1e24', this._t('bgImg'), '<ha-icon icon="mdi:image-outline"></ha-icon>') +
      LP_BG_FX.slice().sort((a, b2) => (b2[0] === 'zen') - (a[0] === 'zen')).map((f) => sw('data-bgfx="' + f[0] + '"', m === 'fx' && fx === f[0], lpFxSwatch(f[3]), tr ? f[1] : f[2])).join('') + '</div>' +
      (m === 'color' ? '<div class="bgsw akbgx">' + LHD_BG_COLORS.map((c) => '<button class="bgc' + (String(b.color || '').toLowerCase() === c ? ' on' : '') + '" data-bgcolor="' + c + '" style="background:' + c + '" title="' + c + '"></button>').join('') + '<label class="bgc pick" title="' + t('bgColor') + '"><input type="color" data-bgpick value="' + esc(b.color || LHD_BG_COLORS[1]) + '"><ha-icon class="s16" icon="mdi:eyedropper-variant"></ha-icon></label></div>' : '') +
      (m === 'img' ? '<div class="akbgx"><input class="inp" data-bgurl value="' + esc(url) + '" placeholder="/local/zemin.jpg" aria-label="' + t('bgUrl') + '"><div class="hint' + (this._bgBad ? ' bad' : '') + '">' + t(this._bgBad ? 'bgBad' : 'akImgT') + '</div></div>' : '') +
      (ph ? '<div class="hint">' + esc(this._y('bgPh')) + '</div>' : '');
  }
  _bgNow() { const s = this._settings(), b = s.bg || {}, m = b.mode || (s.background ? '' : 'fx'); if (m === 'fx') { const f = LP_BG_FX.filter((x) => x[0] === (b.fx || 'zen'))[0]; return [f ? lpFxSwatch(f[3]) : '#000', f ? f[this._lang === 'tr' ? 1 : 2] : '']; } return [String(lpBgOf(s) || LP_DARK_BG).replace(/ fixed/g, ''), this._t({ dark: 'bgDark', black: 'bgBlack', color: 'bgColor', img: 'bgImg' }[m] || 'bgImg')]; }
  // bütün ışık kutularının görünümü: hepsi aynıysa o, değilse boş
  _lookAll() { let nb = 0, nt = 0; this._work().forEach((T) => (T.sections || []).forEach((x) => { if (x.type === 'lights') { if (x.look === 'bar') nb++; else nt++; } })); return nb && nt ? '' : nb ? 'bar' : 'tiles'; }
  _pic(k, S) {
    const s = this._settings(), im = { auto: 'auto', full: 'full', mono: 'mono', tint: 'tint' }[lpIconMode()] || 'auto';
    return { cihaz: LHD_R.ekle, oda: LHD_R.odaekle, kutu: LHD_R.kutu, kart: LHD_R.enkart, enkart: LHD_R.enkart, odalar: LHD_R.odalar, stil: () => lhdThLive(lpLiveMode() || 'auto'), isiklar: () => LHD_R.isik(this._lookAll() || 'tile'), zemin: () => LHD_R.zemin(esc(this._bgNow()[0])), simge: () => LHD_R.simgerenk(im), iklim: () => LHD_R.iklim(lpClimStyle()), ust: LHD_R.ust, pencere: () => LHD_R.pencere(), telefon: LHD_R.telefon,
      tema: () => LHD_R.obj('palette-swatch-variant'), efekt: () => LHD_R.efekt(s.lec_nav !== false), ornek: () => LHD_R.obj('home-search-outline'), ekran: () => LHD_R.habar(true), mevsim: () => LHD_R.mevsim({ auto: '', summer: 'summer', winter: 'winter' }[s.season || 'auto']), tablet: LHD_R.profil, duvar: () => LHD_R.obj('light-switch'), guncel: () => LHD_R.obj('update'), urun: () => LHD_R.obj('shopping-outline'), yedek: () => LHD_R.obj('archive-arrow-down-outline'), yardim: () => LHD_R.obj('lifebuoy'), diger: () => LHD_R.obj('dots-horizontal') }[k]();
  }
  _row(g, k, val, body, hl) { return body ? this._sat(g, k, this._pic(k), this._y(k), val, body, hl) : ''; }

  _katHtml(kat) {
    const t = (k, v) => esc(this._t(k, v)), y = (k, v) => esc(this._y(k, v)), linked = this._profLinked();
    if (kat === 'enerji') return this._grp('enerji', LHD_YENV.reduce((o, v) => { o[v] = this._sat('enerji', v, LHD_R.obj(LHD_YENI[v]), this._t('en_' + v), this._enBadge(v), this._lz('enerji:' + v, () => { this._env = v; return this._enBody(v); })); return o; }, {}));
    if (kat === 'ekle') {
      const phE = this._phEd(), n = this._yNew().length, auto = !linked && this._isAuto();
      if (linked) return this._linkedHtml();
      return (auto ? '<div class="kurk"><b>' + y('kurT') + '</b><span>' + y('kurS') + '</span><button class="btn pri" data-a="autokur">' + y('kurB') + '</button></div>' : '') +
        '<div class="tapk">' + '<ha-icon icon="mdi:gesture-tap"></ha-icon><span>' + y(phE ? 'tapPh' : 'tap').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') + '</span></div>' +
        this._grp('ekle', { cihaz: this._row('ekle', 'cihaz', n ? this._y('nDev', { n: n }) : '', this._lz('ekle:cihaz', () => this._yPick(null))), kutu: this._row('ekle', 'kutu', '', this._yMenu('addsec')), kart: this._row('ekle', 'kart', '', this._lz('ekle:kart', () => this._yCards())), enkart: this._row('ekle', 'enkart', '', this._lz('ekle:enkart', () => this._yEnCards())),
        oda: this._row('ekle', 'oda', (() => { const k = this._yAreas(); return k ? this._y('nRoom', { n: k }) : ''; })(), this._yMenu('addtab'), '[data-nav]'), odalar: this._row('ekle', 'odalar', '', this._yTabs(), '[data-nav]') });
    }
    const S = this._ySet(), j = (k) => (S[k] || []).join('');
    if (kat === 'gorunum') {
      const s = this._settings(), la = this._lookAll(), lec = this._akLecOk(), hold = lpHoldMode(), bg = this._bgNow();
      const url = 'https://my.home-assistant.io/redirect/hacs_repository/?owner=mendebur-lemur&repository=lemur-light-effect-card&category=integration';
      const lights = linked ? '' : lhdSegX((v) => 'data-yk="look:' + v + '"', la, [['tiles', this._t('akTiles'), '', LHD_R.isik('tile')], ['bar', this._t('akBars'), '', LHD_R.isik('bar')]]) + '<div class="hint">' + y('isiklarT') + '</div>';
      const holdH = '<div class="fld"><label>' + t('hold') + '</label>' + this._seg('hold', hold, [['popup', this._t('hPop')], ['ha', this._t('hHa')]].concat(lec || hold === 'lec' ? [['lec', this._t('hLec')]] : [])) + '</div>';
      const fx = j('efekt') + (lec ? '<div class="srow"><div class="t"><b>' + t('akLec') + '</b><span>' + t('akLecOnT') + '</span></div><button class="tg' + (s.lec_nav !== false ? ' on' : '') + '" data-tg="lec_nav"></button></div>' : '<a class="btn" href="' + url + '" target="_blank" rel="noopener"><ha-icon class="s16" icon="mdi:download"></ha-icon>' + t('akLecGet') + '</a>');
      return this._grp('gorunum', { stil: this._row('gorunum', 'stil', this._val((S.stil || [''])[0]), j('stil'), '[data-light]'),
        isiklar: this._row('gorunum', 'isiklar', la ? this._t(la === 'bar' ? 'akBars' : 'akTiles') : this._y('karisik'), lights, '[data-light]'),
        zemin: this._row('gorunum', 'zemin', bg[1], this._bgHtml()),
        simge: this._row('gorunum', 'simge', this._val(j('simge')), j('simge'), '[data-light]'),
        iklim: this._row('gorunum', 'iklim', this._t({ halo: 'clHalo', rows: 'clRows', live: 'clLive' }[lpClimStyle()] || 'clHalo'), this._seg('climate_style', lpClimStyle() === 'halo' ? 'auto' : lpClimStyle(), [['auto', this._t('clHalo'), '', LHD_R.iklim('halo')], ['rows', this._t('clRows'), '', LHD_R.iklim('rows')], ['live', this._t('clLive'), '', LHD_R.iklim('live')]]), '[data-sec$="-c"]'),
        ust: this._row('gorunum', 'ust', '', j('ust'), '.clock,[data-nav]'),
        pencere: this._row('gorunum', 'pencere', '', holdH + j('pencere'), '[data-light]'),
        telefon: this._row('gorunum', 'telefon', '', this._yPhone()),
        efekt: this._row('gorunum', 'efekt', '', fx),
        tema: this._row('gorunum', 'tema', s.theme_name || '', j('tema')),
        ornek: this._go1('data-a="stilsec"', this._pic('ornek'), this._y('ornek'), '') });
    }
    const items = LHDPicks.get().items.length, P = lpProfIds(STORE.data).filter((id) => !lpDvIs(STORE.data, id)), D = (STORE.data && STORE.data.profiles) || {};
    const prof = '<div class="hint">' + y('tabletT') + '</div>' + (P.length || this._prof ? '<div class="ylist">' + [''].concat(P).map((id) => '<button class="yl' + ((this._prof || '') === id ? ' on' : '') + '" data-yprof="' + esc(id) + '"><ha-icon class="s18" icon="mdi:tablet"></ha-icon><b>' + esc(id ? D[id].name : this._y('main')) + '</b>' + ((this._prof || '') === id ? '<ha-icon class="s18 ck" icon="mdi:check"></ha-icon>' : '') + '</button>').join('') + '</div>' : '') +
      '<button class="btn" data-a="profNew"' + (P.length >= LHD_PROF_MAX ? ' disabled title="' + t('profLimit') + '"' : '') + '><ha-icon class="s16" icon="mdi:plus"></ha-icon>' + t('profNew') + '</button>' +
      (this._prof ? '<div class="acts"><button class="btn pri" data-a="profDash"' + (this._profDashBusy ? ' disabled' : '') + '>' + t(this._profDashBusy ? 'profDashBusy' : 'profDash') + '</button><button class="btn" data-a="profRename">' + t('profRename') + '</button><button class="btn dan" data-a="profDelete">' + t('profDelete') + '</button></div>' + (linked ? '<div class="hint">' + t('profLinked') + '</div><button class="btn" data-a="profDetach">' + t('profDetach') + '</button>' : '') : '') + j('tablet');
    const star = '<a class="btn" href="' + LHD_REPO + '" target="_blank" rel="noopener"><ha-icon class="s16 yst" icon="mdi:star"></ha-icon>' + y('star') + '</a>';
    return this._grp('ayar', { ekran: this._row('ayar', 'ekran', '', j('ekran')),
      mevsim: this._row('ayar', 'mevsim', this._val(j('mevsim')), j('mevsim'), '[data-sec$="-c"]'),
      tablet: this._row('ayar', 'tablet', this._prof && D[this._prof] ? D[this._prof].name : '', prof),
      duvar: this._row('ayar', 'duvar', '', j('duvar') + '<button class="lnk yhp" data-help="walls">' + t('helpT') + '</button>'),
      guncel: this._row('ayar', 'guncel', 'v' + PANEL_VERSION, j('guncel')),
      yedek: this._row('ayar', 'yedek', '', (linked ? '' : '<div class="srow"><div class="t"><b>' + y('bastan') + '</b><span>' + y('bastanT') + '</span></div><button class="btn" data-a="autokur">' + y('kurB') + '</button></div>') + j('yedek') + (linked ? '' : '<div class="srow"><div class="t"><b>' + t('resetAll') + '</b><span>' + t('resetQ') + '</span></div><button class="btn dan" data-a="reset">' + t('resetAll') + '</button></div>')),
      urun: this._row('ayar', 'urun', '', (items && this._settings().picks !== 'off' ? '<button class="btn" data-a="picks"><ha-icon class="s16" icon="mdi:shopping-outline"></ha-icon>' + t('picksB') + '</button>' : '') + j('urun')),
      yardim: this._row('ayar', 'yardim', '', j('yardim') + star),
      diger: this._row('ayar', 'diger', '', j('diger')) });
  }
  _linkedHtml() { const t = (k) => esc(this._t(k)); return '<div class="kurk"><b>' + t('profLinked') + '</b><span>' + t('profDetachFirst') + '</span><button class="btn pri" data-a="profDetach">' + t('profDetach') + '</button></div>'; }
  _yPhone() { const d = lhdYEl(this._phLookHtml()), D = d.querySelector('details'); if (D) { const s = D.querySelector('summary'); if (s) s.remove(); } return (D ? D.innerHTML : '') + (d.querySelector('.phsame') ? d.querySelector('.phsame').outerHTML : ''); }

  // ---- enerji: her sayfa bir satır; düzenleme ve ölçüm pencereleri en üstte ----
  _enBadge(v) { const n = v === 'bill' ? lpEnBills().length : v === 'dev' ? Object.keys(this._enEsts()).length : v === 'cat' ? this._enCats().length : 0; return n ? String(n) : ''; }
  _enBody(v) {
    const e0 = this._env; this._env = v; let h = ''; try { h = super._enPage(); } finally { this._env = e0; }
    const d = lhdYEl(h), G = d.querySelector('.gmain'); if (!G) return '';
    const nav = G.querySelector('.ennav'), h3 = G.querySelector('h3.enh'); if (nav) nav.remove(); if (h3) h3.remove();
    G.querySelectorAll('.endscrim, .enddr, .endmod').forEach((x) => x.remove());
    return '<div class="enm yen">' + G.innerHTML + '</div>';
  }
  _enOver() {   // cihaz formu, toplu ekleme ve ölçüm pencereleri
    if (this._winOpen() || this._selK() || this._kat !== 'enerji') return '';
    const e0 = this._env; this._env = this._enE || this._enAddM ? 'dev' : 'tips'; let h = ''; try { h = super._enPage(); } finally { this._env = e0; }
    const d = lhdYEl(h), o = [];
    d.querySelectorAll('.endscrim, .enddr, .endmod, .lrov').forEach((x) => o.push(x.outerHTML));
    return o.length ? '<div class="yover">' + o.join('') + '</div>' : '';
  }

  // ---- cihaz seçici (liste: src/cihaz.js) ----
  // eklenen cihazın gideceği kutu: aynı türün kutusu, yoksa aynı türden öğesi olan kutu, yoksa boş bölüm
  _secFor(tab, want, kind) {
    const L = (tab && tab.sections) || [];
    return L.filter((s) => s.type === want)[0] || L.filter((s) => (s.entities || []).some((x) => lhdKind(x) === kind))[0] || L.filter((s) => s.type === 'free')[0] || null;
  }
  _wantOf(id) {
    const d = id.split('.')[0]; if (/^lec(stop)?:/.test(id)) return ['scenes', 'scene'];
    if (['script', 'scene', 'automation', 'button', 'input_button'].indexOf(d) >= 0) return ['scenes', 'scene'];
    if (lpEnIsVal(id)) return ['energy', 'value'];
    if (d === 'climate') return ['climate', 'climate']; if (d === 'vacuum') return ['vacuum', 'vacuum']; if (d === 'media_player') return ['media', 'media']; if (d === 'camera') return ['camera', 'camera'];
    if (d === 'sensor' || d === 'binary_sensor') return ['free', 'value'];
    return ['lights', 'tile'];
  }
  // eklemeden önce kutu: seçiliyse o, değilse türe göre; hiç yoksa yeni kutu açılır. add(S) kutuya yazar
  _addTo(want, add, name) {
    if (this._profLinked()) return this._toast(this._t('profDetachFirst'), false);
    const sid0 = this._sec, tid = (this._curTab(this._work()) || {}).id; let sid = sid0, n0 = 0;
    this._edit((T) => {
      const x = T.filter((q) => q.id === tid)[0]; if (!x) return; x.sections = x.sections || [];
      let S = sid0 ? x.sections.filter((z) => z.id === sid0)[0] : this._secFor(x, want[0], want[1]);
      if (!S) { S = this._newSec(x, want[0]); x.sections.push(S); }
      sid = S.id; n0 = (S.entities || []).length; add(S);
    }, name ? this._y('added', { n: name }) : null);
    this._yHl('[data-sec="' + sid + '"][data-idx="' + n0 + '"],[data-sec="' + sid + '"] [data-idx="' + n0 + '"]', 1800, 350);
    return [sid, n0];
  }
  _newSec(tab, type) {
    const L = this._lang, ty = LHD_TYPES[type] ? type : 'free', titles = { free: '', lights: t(L, 'lights'), scenes: t(L, 'scenes'), climate: tab.area ? upper(L, this._area(tab.area)) : t(L, 'control'), vacuum: upper(L, this._t('t_vacuum')), media: t(L, 'media'), camera: upper(L, this._t('t_camera')), energy: upper(L, lpEnT(L, 's_energy')) };
    const s = { id: lhdId('s'), type: ty, title: titles[ty], col: Math.min(LHD_TYPES[ty].col, lpWeights(tab).length - 1), entities: [] }; if (ty === 'lights' || ty === 'free') s.tile_columns = 4; return s;
  }
  // kart listesi: panonun kendi kartları (küçük gerçek kart), başlık ve boş yerler, Home Assistant kartları, kurulu özel kartlar. Enerji kartları ayrı satırda
  _yKarM(attr, ic, ad, alt, mini, duz) { return '<button ' + attr + '>' + LHD_YTUT + '<div class="mk">' + mini + '</div><b>' + (duz ? '<ha-icon class="s16" icon="' + ic + '"></ha-icon>' : lpIcon(ic, 's16')) + esc(ad) + '</b><span>' + esc(alt) + '</span></button>'; }
  _yCards() {
    const y = (k) => esc(this._y(k));
    return '<div class="yip">' + y('yerIp') + '</div><input class="inp ykq" data-ykq placeholder="' + y('kcAra') + '" value="' + esc(this._ykq || '') + '"><div class="ykl">' + this._yCardL() + '</div>';
  }
  _yCardL() {
    const q = lhdYFold(this._ykq || '').trim(), t = (k) => this._t(k), var1 = (x) => !q || lhdYFold(x).indexOf(q) >= 0, C = this._cpList(), im = LHD_BI('kartlar', this._lang === 'tr');
    const cap = (k, h, c) => (h ? '<h3 class="ycap">' + esc(k) + '</h3><div class="' + c + '">' + h + '</div>' : ''), sat = (at, ic, ad, alt) => '<button class="yl" ' + at + '>' + LHD_YTUT + lpIcon(ic) + '<b>' + esc(ad) + (alt ? '<small>' + esc(alt) + '</small>' : '') + '</b></button>';
    const kisa = (k) => k.slice(16, -5), pano = C.filter((x) => x.g === 'halo' && kisa(x.key) !== 'energy').map((x) => ({ at: 'data-cpk="' + esc(x.key) + '"', ic: x.icon, ad: x.name, alt: x.desc, m: im[kisa(x.key)] }));
    pano.splice(3, 0, { at: 'data-a="addpet"', ic: 'mdi:paw', ad: this._y('kcPet'), alt: this._y('kcPetT'), m: im.pet, ek: 'kedi köpek balık mama yem besleme cat dog fish feeding' });
    const h1 = pano.filter((x) => var1(x.ad + ' ' + x.alt + ' ' + (x.ek || ''))).map((x) => this._yKarM(x.at, x.ic, x.ad, x.alt, x.m || '')).join('');
    const D = [['addsub', 'mdi:format-header-pound', 'addSub'], ['addph', 'mdi:square-rounded-outline', 'addPh'], ['addscph', 'mdi:gesture-tap', 'addScPh']]; if (LEC.installed(this._hass)) D.push(['addlec', 'mdi:creation', 'lecOpen']);
    const h2 = D.filter((x) => var1(t(x[2]))).map((x) => sat('data-a="' + x[0] + '"', x[1], t(x[2]))).join('');
    const h3 = C.filter((x) => x.g === 'ha' && var1(x.name + ' ' + x.key)).map((x) => sat('data-cpk="' + esc(x.key) + '"', x.icon, x.name)).join('') + (var1('yaml') ? sat('data-cpyaml', 'mdi:code-braces', t('cpYaml')) : '');
    const h4 = C.filter((x) => x.g === 'custom' && var1(x.name + ' ' + x.key + ' ' + x.desc)).map((x) => sat('data-cpk="' + esc(x.key) + '"', x.icon, x.name)).join('');
    return cap(this._y('kcLemur'), h1, 'ymn enmenu ykm') + cap(this._y('kcDuzen'), h2, 'ylist iki') + cap(t('cpHa'), h3, 'ylist iki') + cap(t('cpCustom'), h4, 'ylist iki') || '<p class="yip">' + esc(this._y('kcYok')) + '</p>';
  }
  _yEnCards() {
    const im = LHD_BI('kartlar', this._lang === 'tr'), k = this._yKarM('data-cpk="custom:lemur-hd-energy-card"', 'mdi:solar-power', this._y('kcAkis'), this._y('kcAkisT'), im.energy || '', true);
    return '<div class="yip">' + esc(this._y('yerIp')) + '</div>' + this._yMenu('addenergy').replace(/<\/div><\/div>$/, k + '</div></div>');
  }
  // eski açılır menülerin içi (oda, bölüm, enerji kartı ekle): satırın içinde durur
  _yMenu(kind) { const m = this._menu; this._menu = { kind: kind, x: 0, y: 0 }; let h = ''; try { h = super._menuHtml(); } finally { this._menu = m; } const d = lhdYEl(h).querySelector('.menu'); if (!d) return ''; if (kind === 'addsec' && d.firstElementChild) d.firstElementChild.remove(); d.querySelectorAll('hr').forEach((x) => x.remove()); d.querySelectorAll('[data-newsec], [data-adden]').forEach((x) => x.insertAdjacentHTML('afterbegin', LHD_YTUT)); return (kind === 'addsec' ? '<div class="yip">' + esc(this._y('yerIp')) + '</div>' : '') + '<div class="ymn ' + kind + (kind === 'addenergy' ? ' enmenu' : '') + '">' + d.innerHTML + '</div>'; }
  _yAreas() { const A = this._areas(), u = {}; this._work().forEach((x) => { if (x.area) u[x.area] = 1; }); return Object.keys(A).filter((a) => !u[a]).length; }
  _yTabs() {
    const T = this._work(), ph = this._phEd(), P = this._phTabs(), N = lhdIsObj(P.names) ? P.names : {}, I = lhdIsObj(P.icons) ? P.icons : {}, H = lhdIsObj(P.hide) ? P.hide : {};
    return (ph && lpPhoneCfg().nav === 'cats' ? '' : '<div class="yip">' + esc(this._y('odalarT')) + '</div>') + '<div class="ylist" data-dl="tabs">' + (ph ? lhdOrderBy(T, P.order) : T).map((x) => '<div class="yl' + (ph && H[x.id] ? ' off' : '') + '" data-di><span class="hd" data-handle><ha-icon class="s18" icon="mdi:drag-vertical"></ha-icon></span><button class="yb" data-ytab="' + esc(x.id) + '">' + lpIcon((ph && I[x.id]) || x.icon || 'mdi:door') + '<b>' + esc((ph && N[x.id]) || x.name) + '</b></button></div>').join('') + '</div>';
  }

  // ---- panoda seçilen ----
  _head(icon, title, sub) { return '<div class="yph"><div class="ypi">' + icon + '</div><div class="ypt"><h2>' + esc(title) + '</h2><p>' + sub + '</p></div><button class="btn ic" data-yx title="' + esc(this._y('kapat')) + '" aria-label="' + esc(this._y('kapat')) + '"><ha-icon class="s18" icon="mdi:close"></ha-icon></button></div>'; }
  _secName(s) { return s.title || this._t('t_' + (LHD_TYPES[s.type] ? s.type : 'free')); }
  _itName(raw) {
    const it = typeof raw === 'string' ? { entity: raw } : raw || {};
    if (it.name) return it.name; if (it.subtitle !== undefined) return it.subtitle || this._t('subItem'); if (it.entity) return this._ename(it.entity);
    if (Object.prototype.hasOwnProperty.call(it, 'pet')) { const P = ((STORE.data && STORE.data.pets) || {})[it.pet] || {}; return P.name || it.pet || this._t('petItem'); }
    if (it.energy) return lpEnT(this._lang, 'k_' + it.energy); if (it.card) return String(it.card.title || it.card.type || this._t('cardItem')); return this._t('addPh');
  }
  _itIcon(raw, cls) {
    const it = typeof raw === 'string' ? { entity: raw } : raw || {}, st = it.entity && this._hass.states[it.entity];
    if (Object.prototype.hasOwnProperty.call(it, 'pet')) return lpPetIc(((STORE.data && STORE.data.pets) || {})[it.pet] || {});
    return lpIcon(st ? lpEntIcon(st, it.icon) : it.icon || (it.subtitle !== undefined ? 'mdi:format-header-pound' : it.energy ? LP_EN_IC[it.energy] || 'mdi:lightning-bolt' : it.card ? 'mdi:card-text-outline' : 'mdi:lightbulb-outline'), cls || '');
  }
  _itKind(raw) { const k = lhdKind(raw); return k === 'pet' ? this._t('petItem') : k === 'energy' ? this._t('enItem') : k === 'card' ? this._t('cardItem') : k === 'sub' ? this._t('subItem') : k === 'ph' ? this._t('addPh') : LHD_KIND_KEY[k] ? this._t(LHD_KIND_KEY[k]) : ''; }
  _yItem(tab, sec) {
    const M = this._im, it = M.raw, i = M.idx, L = lhdYEl(super._imHtml()), db = L.querySelector('.db'), dl = L.querySelector('datalist'), f = M.f, k = lhdImKind(it, f);
    const rule = (K, el) => {
      if (el.classList.contains('hint')) return undefined;
      const a = K.filter((x) => !/^data-a:/.test(x))[0] || '', p = a.slice(a.indexOf(':') + 1).split(':')[0];
      if (/^data-(imsc|imsr|imsw|imclr|imzone)/.test(a)) return 'renk';
      if (/^data-imvis/.test(a)) return 'gorun';
      if (/^data-ceopen/.test(a)) return 'kartd';
      if (/^(name|icon|icon_on|icon_off|pName|pKind|pIcon)$/.test(p)) return 'ad';
      if (p === 'subtitle') return 'ad'; if (p === 'size' || p === 'height' || p === 'pBig') return 'boyut';
      if (/^(tap|hold|act)[A-Z]/.test(p) || p === 'cfm' || p === 'cfmText') return 'dokun';
      if (p === 'look' || p === 'enLook') return 'bicim'; if (p === 'enK') return 'tur'; if (/^en/.test(p)) return 'icerik';
      if (/^(live|scene|room|form|body|nolit)$/.test(p)) return 'cizim'; if (/^sec[A-Z]/.test(p) || p === 'swap' || p === 'natural' || /^pLb/.test(p)) return 'alt';
      if (/^(color|color_on|bg)$/.test(p)) return 'renk'; if (p === 'icon_size') return 'simgeboy'; if (p === 'text_size') return 'yaziboy';
      if (/^(cover|cover_dir|tilt_entity)$/.test(p)) return 'perde'; if (p === 'refresh') return 'kamera'; if (p === 'twin') return 'ikinci'; if (p === 'card') return 'kartd';
      if (/^p(Mode|Every|Times|Soon|Grace)$/.test(p)) return 'saat'; if (/^p(Notify|FeedSv|FeedTg)$/.test(p)) return 'bildirim'; if (/^vis/.test(p)) return 'gorun';
      return a ? 'diger' : undefined;
    };
    const G = lhdYSplit(db, rule), S = this._hass.states;
    // pencerede olmayan, eskiden kutunun listesindeki alanlar: iklim sensörleri ve düğme rengi
    if (!M.isNew && it.entity && it.entity.indexOf('climate.') === 0) G.sensor = [this._ySens(it, i)];
    if (!M.isNew && lhdKind(it) === 'scene' && !it.entity) G.renk = ['<div class="fld"><label>' + esc(this._y('renk')) + '</label><input type="color" class="yclr" data-if="' + i + '.color" value="' + esc(it.color || '#5B8DEF') + '"></div>'].concat(G.renk || []);
    if (G.boyut) G.boyut = G.boyut.map((h) => [['1×1', 'sz1'], ['2×1', 'sz2'], ['1×2', 'sz3'], ['2×2', 'sz4'], ['3×2', 'sz6'], [this._t('sz_row'), 'sz5']].reduce((x, z) => x.replace('<span>' + z[0] + '</span>', '<span>' + esc(this._y(z[1])) + '</span>'), h));
    if (G.dokun) G.dokun.sort((a, b) => /data-imf="act/.test(b) - /data-imf="act/.test(a));   // önce ne yaptığı, sonra onay sorusu
    const pics = { ad: () => '<span class="rs ob">' + this._itIcon(Object.assign({}, it, f.icon ? { icon: f.icon } : {})) + '</span>', boyut: () => LHD_R.boyut({ '': '1x1', '2x1': '2x1', '2x2': '2x2', '1x2': '1x2', row: '2x1' }[f.size || '']), dokun: () => LHD_R.dokun(f.cfm ? 'ask' : ''), bicim: () => LHD_R.gorunum(f.look === 'button' ? 'button' : f.look === 'row' ? 'row' : 'tile'), tur: LHD_R.enkart, icerik: LHD_R.liste, cizim: () => lhdThLive(f.live || lpLiveMode() || 'auto'), alt: () => LHD_R.ikinci(f.secK ? 'state' : 'no'), renk: () => LHD_R.renk(f.color || f.color_on || ''),
      simgeboy: () => LHD_R.simgeboy(f.icon_size || 'm'), yaziboy: () => LHD_R.yaziboy(f.text_size || 'm'), gorun: () => LHD_R.gorun(f.visOn ? 'on' : ''), sensor: () => LHD_R.obj('thermometer'), perde: () => LHD_R.obj('blinds-horizontal'), kamera: () => LHD_R.obj('camera-timer'), ikinci: () => LHD_R.obj('content-duplicate'), kartd: () => LHD_R.obj('card-text-outline'), saat: () => LHD_R.obj('clock-outline'), bildirim: () => LHD_R.obj('bell-outline'), diger: () => LHD_R.obj('dots-horizontal') };
    const val = { ad: '', gorun: f.visOn ? this._y('bycond') : this._y('always'), renk: '', dokun: this._val((G.dokun || []).join('')).replace(/^[^:]{3,14}: (.)/, (m, a) => a.toLocaleUpperCase(this._lang === 'tr' ? 'tr' : 'en')), perde: '', saat: '', bildirim: '', kartd: '', sensor: '', icerik: '' };
    const order = ['ad', 'kartd', 'tur', 'perde', 'boyut', 'dokun', 'bicim', 'icerik', 'cizim', 'alt', 'renk', 'sensor', 'saat', 'bildirim', 'kamera', 'simgeboy', 'yaziboy', 'gorun', 'ikinci', 'diger'].filter((x) => G[x]);
    if (M.isNew && !M.acik) { M.acik = 1; this._op.item = 'ad'; }
    // son açık satır bu öğede yoksa ilk satır açılır
    if (this._op.item && order.indexOf(this._op.item) < 0) { this._yOpWas = this._yOpWas || this._op.item; this._op.item = order[0] || ''; } else if (this._yOpWas && order.indexOf(this._yOpWas) >= 0) { this._op.item = this._yOpWas; this._yOpWas = ''; }
    const T = { ad: k === 'sub' ? this._y('yazi') : k === 'pet' ? this._y('hayvan') : this._y('ad') };
    const sub = [this._itKind(it), it.entity ? this._yArea(it.entity) : ''].filter((x) => x).map(esc).join(' · ') + (sec ? (sub0 => (sub0 ? ' · ' : ''))(this._itKind(it)) + '<button class="lnk" data-ybox>' + esc(this._y('inBox', { n: this._secName(sec) })) + '</button>' : '');
    return this._head(k === 'pet' ? lpPetIc({ kind: f.pKind, icon: f.pIcon }) : this._itIcon(it), M.isNew ? this._itKind(it) || this._y('cihaz') : this._itName(it), M.isNew ? esc(this._y('newItem')) : sub) + (M.err ? '<div class="imerr">' + esc(M.err) + '</div>' : '') +
      this._grp('item', order.reduce((o, x) => { o[x] = this._sat('item', x, pics[x](), T[x] || this._y(x), val[x] !== undefined ? val[x] : this._val(G[x].join('')), G[x].join('')); return o; }, {})) +
      (M.isNew ? '<div class="yekb"><button class="btn pri lg" data-a="imsave">' + esc(this._y('ekleB')) + '</button></div>' : '<button class="ydel" data-ydel="' + i + '"><ha-icon class="s18" icon="mdi:trash-can-outline"></ha-icon>' + esc(this._y('rmI')) + '</button>') + (dl ? dl.outerHTML : '');
  }
  _yArea(id) { const e = (this._hass.entities || {})[id], d = e && e.device_id && (this._hass.devices || {})[e.device_id], a = (e && e.area_id) || (d && d.area_id); return a ? this._area(a) : ''; }
  _ySens(it, i) {
    const S = this._hass.states, t = (k) => esc(this._t(k)), of = (dc) => Object.keys(S).filter((id) => id.indexOf('sensor.') === 0 && S[id].attributes.device_class === dc);
    const sel = (key, L, cur, none) => { if (cur && L.indexOf(cur) < 0) L = [cur].concat(L); return '<select class="inp" data-if="' + i + '.' + key + '"><option value="">' + t(none) + '</option>' + L.map((id) => '<option value="' + esc(id) + '"' + (cur === id ? ' selected' : '') + '>' + esc(this._ename(id)) + '</option>').join('') + '</select>'; };
    const fld = (l, h) => '<div class="fld"><label>' + t(l) + '</label>' + h + '</div>', cl = Object.keys(S).filter((id) => id.indexOf('climate.') === 0 && id !== it.entity);
    return fld('tSensor', sel('temperature_sensor', of('temperature'), it.temperature_sensor, 'fromDevice')) + fld('hSensor', sel('humidity_sensor', of('humidity'), it.humidity_sensor, 'fromDevice')) + fld('outdoorT', sel('outdoor_sensor', of('temperature'), it.outdoor_sensor, 'noOutdoor')) + fld('linkT', sel('link', cl, (it.entities || [])[0], 'noLink')) +
      '<div class="fld"><label>' + t('icon') + '</label><select class="inp" data-if="' + i + '.kind">' + ['auto', 'ac', 'radiator'].map((x) => '<option value="' + x + '"' + ((it.kind || 'auto') === x ? ' selected' : '') + '>' + t('k_' + x) + '</option>').join('') + '</select></div>';
  }
  _yItems(s) {
    const L = s.entities || []; if (!L.length) return '<div class="empty">' + esc(this._t('noItems')) + '</div>';
    return '<div class="ylist items" data-dl="items">' + L.map((raw, i) => { const it = lhdIsObj(raw) ? raw : {}, c = it.visible && it.visible.entity; return '<div class="yl" data-di><span class="hd" data-handle><ha-icon class="s18" icon="mdi:drag-vertical"></ha-icon></span><button class="yb" data-im="' + i + '">' + this._itIcon(raw) + '<b>' + esc(this._itName(raw)) + (c ? '<small>' + esc(this._t('cond')) + '</small>' : '') + '</b></button><button class="yb x" data-del="' + i + '" title="' + esc(this._y('rmI')) + '" aria-label="' + esc(this._y('rmI')) + '"><ha-icon class="s18" icon="mdi:close"></ha-icon></button></div>'; }).join('') + '</div>';
  }
  _ySec(tab, s) {
    const n = (s.entities || []).length, ico = '<ha-icon icon="' + esc((LHD_TYPES[s.type] || LHD_TYPES.free).icon) + '"></ha-icon>', t = (k) => esc(this._t(k)), roomL = '<button class="lnk" data-ytab="' + esc(tab.id) + '">' + esc(tab.name || '') + '</button>';
    if (this._phEd()) {
      const o = this._phSec(s.id), d = lhdYEl(this._secEditorPh(tab, s)).querySelector('.phed'), h0 = d.querySelector('.pht'), rs = h0 && h0.querySelector('[data-a="phressec"]'); if (h0) h0.remove();
      const G = lhdYSplit(d, (K) => { const a = K[0] || ''; return /^data-phlook/.test(a) ? 'gorunum' : /^data-phcols/.test(a) ? 'kac' : /^data-phitem/.test(a) ? 'icinde' : /^data-(phgn|phgit|a:phgadd|ip)/.test(a) ? 'gruplar' : a ? 'diger' : 'not'; });
      const show = '<div class="srow"><div class="t"><b>' + esc(this._y('goster')) + '</b></div><button class="tg' + (o.hide ? '' : ' on') + '" data-phhide="' + esc(s.id) + '"></button></div>';
      const T = { gorunum: this._t('phLook'), kac: this._y('kac'), icinde: this._y('icinde'), gruplar: this._y('gruplar'), diger: this._y('diger') }, P = { gorunum: LHD_R.telefon, kac: () => LHD_R.kac(o.cols || 3), icinde: LHD_R.liste, gruplar: () => LHD_R.grup(true), diger: () => LHD_R.obj('dots-horizontal') };
      return this._head(ico, this._secName(s), esc(this._t('edPh')) + ' · ' + roomL) + show + ['gorunum', 'kac', 'icinde', 'gruplar', 'diger'].filter((x) => G[x]).map((x) => this._sat('phbox', x, P[x](), T[x], x === 'gorunum' || x === 'kac' ? this._val(G[x].join('')) : x === 'icinde' ? this._y('nItem', { n: n }) : '', G[x].join(''))).join('') + (G.not || []).join('') + (rs ? '<div class="acts">' + rs.outerHTML + '</div>' : '');
    }
    const root = lhdYEl(super._secEditor(tab, s, lpWeights(tab).length)).querySelector('.ed'); root.querySelectorAll('.items, .empty, .acts').forEach((x) => x.remove());
    const G = lhdYSplit(root, (K, el) => { const a = K[0] || '', p = a.slice(0, a.indexOf(':')); if (el.classList.contains('hint')) return undefined; return a === 'data-f:sec.title' ? 'baslik' : /data-(scol|ssub)/.test(p) ? 'yer' : p === 'data-look' ? 'bicim' : /data-(tc|bc)/.test(p) ? 'kac' : /data-(slv|ssf)/.test(p) ? 'cizim' : /data-(cc|cr)/.test(p) ? 'kamera' : /data-(sfill|salign|sgap)/.test(p) ? 'dizilim' : a ? 'diger' : undefined; });
    const ci = Math.min(s.col || 0, lpWeights(tab).length - 1);
    const P = { baslik: LHD_R.baslik, bicim: () => LHD_R.isik(s.look === 'bar' ? 'bar' : 'tile'), kac: () => LHD_R.kac(s.look === 'bar' ? s.bar_columns || 2 : s.tile_columns || 5), cizim: () => lhdThLive(s.live || lpLiveMode() || 'auto'), yer: () => LHD_R.yer(ci), kamera: () => LHD_R.obj('cctv'), dizilim: () => LHD_R.bosluk(8), diger: () => LHD_R.obj('dots-horizontal') };
    const V = { baslik: s.title || '', dizilim: '', diger: '' };
    const r = (x) => (G[x] ? this._sat('box', x, P[x](), x === 'bicim' ? this._y('isiklar') : x === 'kamera' ? this._t('t_camera') : this._y(x), V[x] !== undefined ? V[x] : this._val(G[x].join('')), G[x].join('')) : '');
    const tip = lhdKutuTip(s), fark = (s.entities || []).filter((x) => { const q = lhdSekil(x); return q && q !== tip && lhdSekil(lhdUydur(x, s)) !== q; }).length;
    const uy = fark ? '<div class="yuy"><span>' + esc(this._y('uydurT', { n: fark })) + '</span><button class="btn" data-yuydur>' + esc(this._y('uydurB')) + '</button></div>' : '';
    return this._head(ico, this._secName(s), esc(this._y('nItem', { n: n })) + ' · ' + roomL) + uy + this._grp('box', { ekle: this._sat('box', 'ekle', this._pic('cihaz'), this._y('cihaz'), '', this._lz('box:ekle', () => this._yPick(this._curSec(this._curTab(this._work())) || s))), kart: this._sat('box', 'kart', this._pic('kart'), this._y('kart'), '', this._lz('box:kart', () => this._yCards())), enkart: this._sat('box', 'enkart', this._pic('enkart'), this._y('enkart'), '', this._lz('box:enkart', () => this._yEnCards())), icinde: this._sat('box', 'icinde', LHD_R.liste(), this._y('icinde'), this._y('nItem', { n: n }), this._yItems(s)),
      baslik: r('baslik'), bicim: r('bicim'), kac: r('kac'), cizim: r('cizim'), kamera: r('kamera'), yer: r('yer'), dizilim: r('dizilim'), diger: r('diger') }) +
      '<button class="ydel' + (this._ask === 'delsec' ? ' ask' : '') + '" data-a="delsec"><ha-icon class="s18" icon="mdi:trash-can-outline"></ha-icon>' + (this._ask === 'delsec' ? t('sure') : esc(this._y('rmS'))) + '</button>';
  }
  _yTab(tabs, tab) {
    const t = (k) => esc(this._t(k)), y = (k) => esc(this._y(k)), phE = this._phEd(), ico = lpIcon((phE && (this._phTabs().icons || {})[tab.id]) || tab.icon || 'mdi:door');
    const nm = (phE && (this._phTabs().names || {})[tab.id]) || tab.name || '';
    if (this._profLinked()) return this._head(ico, nm, y('roomk')) + this._linkedHtml();
    const shown = phE ? lhdOrderBy(tabs, this._phTabs().order) : tabs, root = lhdYEl(this._rpanelHtml(tabs, shown, tab, false, phE)).querySelector('.rpanel');
    const secs = this._ySecs(tab, phE);
    if (phE) {
      const G = lhdYSplit(root, (K, el) => { const a = K[0] || ''; return /^data-(phtn|phti)/.test(a) ? 'ad' : /^data-phtabh/.test(a) ? 'goster' : /^data-a/.test(a) ? 'not' : a ? 'diger' : 'goster'; });
      return this._head(ico, nm, esc(this._t('edPh'))) + this._sat('phtab', 'goster', LHD_R.gorun(''), this._y('goster'), this._val((G.goster || []).join('')), (G.goster || []).join('')) + this._sat('phtab', 'ad', '<span class="rs ob">' + ico + '</span>', this._y('ad'), '', (G.ad || []).join('')) + this._sat('phtab', 'kutular', LHD_R.liste(), this._y('kutular'), '', secs) + (G.diger ? this._sat('phtab', 'diger', LHD_R.obj('dots-horizontal'), this._y('diger'), '', G.diger.join('')) : '') + (G.not ? '<div class="acts">' + G.not.join('') + '</div>' : '');
    }
    const act = {}; root.querySelectorAll(':scope > [data-a="refill"], :scope > [data-a="deltab"]').forEach((b) => { act[b.getAttribute('data-a')] = b; b.remove(); });
    const G = lhdYSplit(root, (K, el) => { const a = K[0] || '', p = a.slice(a.indexOf(':') + 1); if (el.classList.contains('arst')) return 'alan'; if (el.classList.contains('hint')) return undefined; return /^data-f:tab\.(name|icon)/.test(a) ? 'ad' : a === 'data-f:tab.area' ? 'alan' : /^data-f:tab\.(scene|room)/.test(a) ? 'cizim' : /^data-f:tab\./.test(a) ? 'dugme' : /^data-tabbg/.test(a) ? 'odabg' : /^data-(a|split|grows)/.test(a) ? 'duzen' : a ? 'diger' : undefined; });
    const S0 = tab.bg, B = S0 && S0.mode ? (S0.mode === 'fx' ? (LP_BG_FX.filter((x) => x[0] === S0.fx)[0] || [])[this._lang === 'tr' ? 1 : 2] : S0.mode === 'color' ? this._t('bgColor') : this._t(S0.mode === 'black' ? 'phBlack' : 'phDark')) : this._t('tabBgSame');
    const ar = tab.area && this._areas()[tab.area], sn = LP_TAB_SENSORS.filter((k) => typeof tab[k] === 'string' && tab[k]).length;
    const P = { ad: () => '<span class="rs ob">' + ico + '</span>', alan: () => LHD_R.obj('home-map-marker'), dugme: () => LHD_R.dugmede(sn ? 'th' : 'no'), cizim: () => LHD_R.obj('home-heart'), odabg: () => LHD_R.zemin(esc(String(lpTabBg(tab) || lpBgOf(this._settings()) || LP_DARK_BG).replace(/ fixed/g, ''))), duzen: () => LHD_R.sutun(lpWeights(tab).length), diger: () => LHD_R.obj('dots-horizontal') };
    const V = { ad: '', alan: ar ? ar.name || tab.area : this._y('alanyok'), dugme: sn ? String(sn) : '', cizim: '', odabg: B || '', duzen: tab.layout === 'grid' ? this._t('layGrid') : String(lpWeights(tab).length), diger: '' };
    const r = (x) => (G[x] ? this._sat('tab', x, P[x](), this._y(x), V[x], G[x].join('')) : '');
    return this._head(ico, nm, esc(this._y('nItem', { n: (tab.sections || []).reduce((a, s) => a + (s.entities || []).length, 0) }))) + this._grp('tab', { ekle: this._sat('tab', 'ekle', this._pic('cihaz'), this._y('cihaz'), '', this._lz('tab:ekle', () => this._yPick(null))), kutu: this._sat('tab', 'kutu', this._pic('kutu'), this._y('kutu'), '', this._yMenu('addsec')), kutular: this._sat('tab', 'kutular', LHD_R.liste(), this._y('kutular'), String((tab.sections || []).length), secs), ad: r('ad'), dugme: r('dugme'), cizim: r('cizim'), odabg: r('odabg'), duzen: r('duzen'), alan: r('alan'), diger: r('diger'),
      doldur: (act.refill ? '<button class="kt" data-a="refill" title="' + t('refillT') + '">' + LHD_R.obj('auto-fix') + '<b>' + y('doldur') + '<small>' + t('refillT') + '</small></b></button>' : '') }) +
      (tabs.length < 2 ? '' : '<button class="ydel' + (this._ask === 'deltab' ? ' ask' : '') + '" data-a="deltab"><ha-icon class="s18" icon="mdi:trash-can-outline"></ha-icon>' + (this._ask === 'deltab' ? t('sure') : y('rmT')) + '</button>');
  }
  _ySecs(tab, phE) {
    const L = phE ? lhdPhoneOrder(tab, this._phOrd(tab)) : tab.sections || []; if (!L.length) return '<div class="empty">' + esc(this._t('noSec')) + '</div>';
    return '<div class="ylist" data-dl="secs">' + L.map((s) => { const h = phE && this._phSec(s.id).hide; return '<div class="yl' + (h ? ' off' : '') + '" data-di><span class="hd" data-handle><ha-icon class="s18" icon="mdi:drag-vertical"></ha-icon></span><button class="yb" data-ysec="' + esc(s.id) + '"><ha-icon icon="' + esc((LHD_TYPES[s.type] || LHD_TYPES.free).icon) + '"></ha-icon><b>' + esc(this._secName(s)) + '<small>' + esc(this._y('nItem', { n: (s.entities || []).length })) + '</small></b></button>' + (phE ? '<button class="tg' + (h ? '' : ' on') + '" data-phhide="' + esc(s.id) + '"></button>' : '') + '</div>'; }).join('') + '</div>' + (phE && this._phOrd(tab) ? '<div class="acts"><button class="btn sm" data-a="phresord">' + esc(this._t('phReset')) + '</button></div>' : '');
  }

  // ---- pencereler: ayarlar, enerji ve öğe ayarı artık pencere değil ----
  _modalHtml(tabs, tab, sec) {
    if (this._modal === 'item') return '';
    const h = super._modalHtml(tabs, tab, sec);
    return this._modal === 'auto' && this._ak && this._ak.mode === 'kur' ? this._kurHtml(h) : h;
  }
  // panoyu baştan kur: aynı seçenekler üç adıma bölünür
  _kurHtml(h) {
    const K = this._ak, st = K.adim = Math.max(1, Math.min(3, K.adim || 1)), d = document.createElement('div'); d.innerHTML = h;
    const A = Array.prototype.slice.call(d.querySelectorAll('.akr2 > .akst')), n = A.length;
    // sıra admin.js'teki gibi: odalar, sekmeler, türler | çizim, tablet, telefon, arka plan, efekt
    const of = (i) => (i < 3 ? 1 : i === 3 || i === n - 2 ? 2 : 3); let c = 0;
    A.forEach((x, i) => { if (of(i) !== st) return x.remove(); c++; const b = x.querySelector('.aksh > i'); if (b) b.textContent = String(c); });
    const ti = d.querySelector('.akht'); if (ti) ti.innerHTML = '<h2>' + esc(this._y('ad' + st)) + '</h2><span>' + esc(this._y('adim', { n: st })) + '</span>';
    const hd = d.querySelector('.akhd'); if (hd) hd.insertAdjacentHTML('afterend', '<div class="akdots">' + [1, 2, 3].map((x) => '<i' + (x <= st ? ' class="on"' : '') + '></i>').join('') + '</div>');
    const ft = d.querySelector('.akft'), go = ft && ft.querySelector('[data-a="autogo"]'), cl = ft && ft.querySelector('[data-a="close"]');
    if (cl && st > 1) cl.outerHTML = '<button class="btn lg" data-yk="adim:' + (st - 1) + '">' + esc(this._y('geri')) + '</button>';
    if (go) { if (st < 3) go.outerHTML = '<button class="btn lg pri" data-yk="adim:' + (st + 1) + '"' + (go.disabled ? ' disabled' : '') + '>' + esc(this._y('devam')) + '</button>'; else go.textContent = this._y('kur'); }
    return d.innerHTML;
  }

  // ---- çizim ----
  _renderProfile() {
    if (!this._hass) return;
    if (!this.shadowRoot || !STORE.data) return super._renderProfile();
    this._bgWait = null; const now0 = Date.now(), R = this.shadowRoot;
    if (this.getAttribute('lang') !== this._lang) this.setAttribute('lang', this._lang);
    const icm = 'ic-' + lpIconMode(); if (this.className !== icm) this.className = icm; this.style.setProperty('--lp-ic-on', lpIconTint());
    if (!LP_MDIC.map) lpMdicLoad();
    if (this._telS === undefined) { let s = ''; try { s = localStorage.getItem('lhd-preview-tel') || ''; } catch (e) {} this._telS = s; this._telGeri(); this._telS = ''; }
    if (!this._newsChk) { this._newsChk = true; this._newsAuto(); }
    let gone = false;
    if (this._prof && !lpProfile(STORE.data, this._prof)) { this._profSet(null); gone = true; if (['profManage', 'profRename', 'profDelete'].indexOf(this._modal) >= 0) this._modal = null; }
    if (this._modal === 'settings') { this._modal = null; this._kat = 'ayar'; } if (this._modal === 'energy') { this._modal = null; this._kat = 'enerji'; }
    if (this._modal === 'pick') { this._modal = null; this._op.box = 'ekle'; }
    if (this._yerG && !this._modal && !this._im && !this._yerW) { this._yerG = false; this._sec = null; }
    const linked = this._profLinked(), tabs = this._work(), tab = this._curTab(tabs); this._imSync(); if (linked) { this._sec = null; this._im = null; }
    const sec = linked ? null : this._curSec(tab); if (!sec && this._im) { this._im = null; if (this._modal === 'item') this._modal = null; }
    const t = (k, v) => esc(this._t(k, v)), y = (k, v) => esc(this._y(k, v)), phE = this._phEd(), scr = this._screenKey(), dv = scr === 'wall', narrow = (this.clientWidth || window.innerWidth) < 980; this._narrowNow = narrow;
    const selK = this._selK(); if (dv) { this._im = null; this._ts = false; if (this._modal === 'item') this._modal = null; if (this._kat === 'enerji') this._kat = 'ekle'; if (!this._dvId()) this._dn = null; } if (this._kat === 'enerji' && !this._enOn) { this._enOn = true; this._enStart(); } if (this._kat !== 'enerji') this._enOn = false;

    // önizlenen cihaz: hepsi açıkta, biçimi yanında; dar yerde listeye döner
    const cs = scr === 'custom' ? lhdCustomScr() : null, picks = this._settings().picks !== 'off' && LHDPicks.get().items.length, scrN = (k) => t('scr_' + k);
    const seg = '<div class="ydv" role="group" aria-label="' + y('scr') + '">' + LHD_SCREENS.map((x) => '<button data-yscrb="' + x[0] + '" aria-pressed="' + (x[0] === scr) + '"' + (x[0] === scr ? ' class="on"' : '') + '><i class="ysk ' + x[0] + '"></i>' + scrN(x[0]) + '</button>').join('') + '</div>';
    const dev = '<div class="ydvk"><div class="ydev">' + seg + '<select class="inp yscr" data-yscr aria-label="' + y('scr') + '">' + LHD_SCREENS.map((x) => '<option value="' + x[0] + '"' + (x[0] === scr ? ' selected' : '') + '>' + scrN(x[0]) + '</option>').join('') + '</select>' + // Dene, Düzenlemeye dön ve anahtar aynı noktada: düğme basılınca yerinde öbürüne dönüşür
      (this._dn ? '<button class="btn ydn don" data-ydn="x"><ha-icon class="s18" icon="mdi:pencil-outline"></ha-icon>' + y('dnDon') + '</button>' + this._dnBar() : ((dv ? this._dvId() : tab) ? '<button class="btn ydn" data-ydn="a" title="' + y('deneT') + '"><ha-icon class="s18" icon="mdi:play"></ha-icon>' + y('dene') + '</button>' : '') + (dv ? '' : this._profPicker()).replace('data-a="profManage"', 'data-ygo="ayar:tablet"')) + '<span class="grow"></span>' + (this._dn ? '' :
      '<a class="btn stb" href="' + LHD_REPO + '" target="_blank" rel="noopener" title="' + t('starT') + '" aria-label="' + t('starB') + '"><ha-icon class="s18" icon="mdi:star"></ha-icon><span class="l">' + t('starB') + '</span></a>' + (picks ? '<button class="btn shb" data-a="picks" title="' + t('picksS') + '" aria-label="' + t('picksB') + '"><ha-icon class="s18" icon="mdi:shopping-outline"></ha-icon><span class="l">' + t('picksB') + '</span></button>' : '')) + '</div></div>';
    const wh = LHD_SCREENS.filter((x) => x[0] === scr)[0], sw = cs ? cs[0] : wh[1] || window.innerWidth, sh = cs ? cs[1] : wh[2] || window.innerHeight;
    this._altH = dv ? this._dvAlt() : '<b>' + scrN(scr) + '</b>' + (cs ? '<span class="scrc" title="' + t('scrCustT') + '"><input class="inp" type="number" min="200" max="8000" data-scrw value="' + cs[0] + '">×<input class="inp" type="number" min="200" max="8000" data-scrh value="' + cs[1] + '"></span>' : '<span>' + sw + ' × ' + sh + '</span>') +
      (phE && !this._dn ? '<span class="n">' + y('scrPh') + '</span>' : '') + (this._scrPh(scr) && this._hasFolds() ? '<button class="btn sm pvfold' + (this._pvFoldsOn() ? ' on' : '') + '" data-a="pvfolds" title="' + t('pvFoldsT') + '">' + t('pvFolds') + '</button>' : '');
    const yB = this._yerBarH(), alt = '<div class="yalt' + (phE ? ' ph' : '') + (yB ? ' yer' : '') + '">' + (yB || this._altH) + '</div>';
    const KT = dv ? LHD_KAT.filter((x) => x[0] !== 'enerji') : LHD_KAT, ki = KT.map((x) => x[0]).indexOf(this._kat);
    const kat = '<div class="kat' + (selK ? ' yok' : '') + '" role="tablist" style="--i:' + ki + (dv ? ';grid-template-columns:repeat(3,1fr)' : '') + '"><i></i>' + KT.map((x) => '<button role="tab" data-kat="' + x[0] + '" aria-selected="' + (!selK && x[0] === this._kat) + '"' + (!selK && x[0] === this._kat ? ' class="on"' : '') + '>' + lpIcon(x[1]) + '<span>' + y(x[0]) + '</span></button>').join('') + '</div>';
    const lecInfo = LEC.installed(this._hass) && !this._settings().lec_seen ? '<div class="lecinfo" data-lecinfo><ha-icon icon="mdi:creation"></ha-icon><div class="t"><b>' + t('lecInfoT') + '</b><span>' + t('lecInfo') + '</span></div><button class="btn sm" data-ygo="gorunum:efekt">' + t('settings') + '</button><button class="btn sm pri" data-a="lecok">' + t('ok') + '</button></div>' : '';
    const e0 = R.querySelector('#yev'), evK = !!(selK && e0 && !(this._yWas && this._yWas.kat !== this._kat)), evH = evK ? '' : dv ? this._dvKat(this._kat) : this._katHtml(this._kat), secH = dv ? (selK ? this._dvOge(this._dvW()) : '') : !tab ? '' : selK === 'item' ? this._yItem(tab, sec) : selK === 'box' ? this._ySec(tab, sec) : selK === 'tab' ? this._yTab(tabs, tab) : '';

    // eski çizimden: kaydırma, odak, kayan katmanlar
    const refocus = this._keepFocus(R), act = R.activeElement, Q = (q) => R.querySelector(q);
    if (act && act.hasAttribute && act.hasAttribute('data-enf') && this._enE && act.tagName !== 'SELECT') this._enE.f[act.getAttribute('data-enf')] = act.value;
    if (act && act.hasAttribute && this._enE && this._enE.f.cy && act.tagName !== 'SELECT') { const cv = act.getAttribute('data-cyv'); if (cv) this._enE.f.cy.v[cv] = act.value; else if (act.hasAttribute('data-cyd')) lpCyInput(this, act); }
    const selKey = dv ? 'dv:' + this._dvI + this._dvS : selK + ':' + (selK === 'item' ? this._im.sec + ':' + this._im.idx : selK === 'box' ? this._sec : this._tab), was = this._yWas || { sel: '', kat: this._kat, k: '' };
    const keep = {}; ['.akr2', '.enddb', '.endmb', '.lrd', '.ov .db', '.ilist', '.gmain', '.ypf'].forEach((q) => { const el = Q(q); if (el && (el.scrollTop || el.scrollLeft)) keep[q] = [el.scrollTop, el.scrollLeft]; });
    const kur0 = Q('#yev .kurk'), kurH = kur0 ? kur0.offsetHeight + 12 : 0; const s0 = Q('#ysec'), app0 = Q('.ysag'), evT = e0 ? e0.scrollTop : 0, secT = s0 ? s0.scrollTop : 0, appT = app0 && app0.parentNode ? app0.parentNode.parentNode.scrollTop : 0, dragT = app0 ? app0.scrollTop : 0;
    const katCh = was.kat !== this._kat, selCh = !!was.sel !== !!selK, old = katCh && !selK && !was.sel ? e0 : !selK && was.sel ? s0 : null;
    this._yWas = { sel: selK, kat: this._kat, k: selKey };

    R.innerHTML = '<style>' + ADMIN_CSS + lhdYCont() + YONET_CSS + '</style><div class="app yeni' + (narrow ? ' narrowv' : '') + (this._dn ? ' dene' : '') + (dv ? ' duvar' : '') + (dv && !this._dvId() ? ' ilkdv' : '') + '"><div class="ym"><div class="ylft">' + dev + (dv ? this._dvUst() : '') + '<div class="pvbox"><div class="yfr"></div><div class="pvc"></div><div class="yhl"></div><div class="yring"><b class="ybk" data-ybk></b><span class="ybn"></span></div></div>' + alt + '</div>' +
      '<aside class="ysag"><div class="yust"><div class="yfind"><label><ha-icon class="s18" icon="mdi:magnify"></ha-icon><input data-ys autocomplete="off" spellcheck="false" placeholder="' + y('find') + '" aria-label="' + y('find') + '" value="' + esc(this._ys || '') + '"></label><div class="yres" hidden></div></div>' +
      '<button class="btn ic" data-a="undo" title="' + t('undoK') + '" aria-label="' + t('undoK') + '"' + (this._undo.length ? '' : ' disabled') + '><ha-icon class="s18" icon="mdi:undo"></ha-icon></button><button class="btn ic" data-a="redo" title="' + t('redoK') + '" aria-label="' + t('redoK') + '"' + (this._redo && this._redo.length ? '' : ' disabled') + '><ha-icon class="s18" icon="mdi:redo"></ha-icon></button></div>' +
      kat + '<div class="pan' + (selK ? ' sec' : '') + '"><div class="ly" id="yev">' + lecInfo + evH + '</div><div class="ly" id="ysec">' + secH + '</div></div></aside></div>' +
      this._enOver() + this._menuHtml() + this._modalHtml(tabs, tab, sec) + this._helpHtml() + '<div class="toast"><span></span><button data-a="undo">' + t('undo') + '</button></div></div>';

    if (evK) Q('#yev').replaceWith(e0);
    const ev = Q('#yev'), sc = Q('#ysec'), pan = Q('.pan'); ev.inert = !!selK; sc.inert = !selK;
    const kur1 = Q('#yev .kurk'); ev.scrollTop = katCh ? 0 : Math.max(0, evT - (kurH && !kur1 ? kurH : 0)); sc.scrollTop = was.k === selKey ? secT : 0; if (narrow && appT) Q('.app').scrollTop = appT; if (dragT) Q('.ysag').scrollTop = dragT;
    Object.keys(keep).forEach((q) => { const el = Q(q); if (el) { el.scrollTop = keep[q][0]; el.scrollLeft = keep[q][1]; } });
    Array.prototype.forEach.call(R.querySelectorAll('.menu'), (m) => { const vh = window.innerHeight, need = Math.min(m.scrollHeight + 2, vh - 16), b = m.getBoundingClientRect(); m.style.maxHeight = need + 'px'; if (b.top + need > vh - 8) m.style.top = Math.max(8, (parseFloat(m.style.top) || 0) - (b.top + need - (vh - 8))) + 'px'; });
    if (!narrow && (katCh || selCh) && !lhdYStill()) this._ySlide(pan, ev, sc, old, was, selK, ki);
    if (this._yerH && !this._modal && !this._im && this._yerW !== this._yerH) this._yerH = null;
    if (dv && this._dvTop) { this._dvTop = false; ev.scrollTop = 0; }
    this._mountPreview(tab, sec); this._histSync(); if (dv) this._dvMini();
    if (this._modal === 'auto') this._akMount();
    this._ceMount(); this._bind(tabs, tab, sec); refocus();
    this._yerBind(Q('.app')); if (this._yerD && this._yerD.gh) Q('.app').appendChild(this._yerD.gh); this._yerCiz(); this._yerBar();
    if (this._ys) this._yFind(this._ys);
    this._biCiz(); this._yMark(); clearTimeout(this._yMT); this._yMT = setTimeout(() => this._yMark(), 120);
    if (gone) this._toast(this._t('profGone'), false); else this._toastKeep(now0);
  }
  // kategori değişince içerik yana, seçim açılıp kapanınca liste sağdan kayar
  _ySlide(pan, ev, sc, old, was, selK, ki) {
    if (!ev.animate) return; const o = { duration: 260, easing: 'cubic-bezier(.25,.8,.3,1)' };
    const go = (el, a, b) => el.animate([a, b], o);
    if (old) { old.id = ''; old.inert = true; old.classList.add('giden'); pan.appendChild(old); }
    if (selK) { go(sc, { transform: 'translateX(100%)' }, { transform: 'none' }); return; }
    if (was.sel) { if (old) { old.style.zIndex = 3; go(old, { transform: 'none' }, { transform: 'translateX(100%)' }).onfinish = () => old.remove(); } go(ev, { transform: 'translateX(-14%)', opacity: .4 }, { transform: 'none', opacity: 1 }); return; }
    const d = ki > LHD_KAT.map((x) => x[0]).indexOf(was.kat) ? 1 : -1;
    if (old) go(old, { transform: 'none' }, { transform: 'translateX(' + -d * 100 + '%)' }).onfinish = () => old.remove();
    go(ev, { transform: 'translateX(' + d * 100 + '%)' }, { transform: 'none' });
  }
  // "Telefonda" satırı önizlemeyi telefona çevirir; satırdan ya da bölümden çıkınca (sayfa yenilense de) önceki ekran geri gelir
  _telYaz(v) { this._telS = v; try { if (v) localStorage.setItem('lhd-preview-tel', v); else localStorage.removeItem('lhd-preview-tel'); } catch (e) {} }
  _telGeri() { const s = this._telS; if (!s) return; this._telYaz(''); try { localStorage.setItem('lhd-preview-screen', s); } catch (e) {} }
  _katGec(k) {
    this._yerBirak(); if (k !== 'gorunum' || this._kat === 'gorunum') { if (this._telS) { this._telGeri(); this._op.gorunum = ''; } }
    if (this._im) this._imAuto(); this._dvKay(); this._dvSor = false;
    this._im = null; if (this._modal === 'item') this._modal = null; const s = this._selK(); this._dvS = null; this._sec = null; this._ts = false; this._q = ''; this._ask = null; this._menu = null;
    if (k === this._kat && !s) { const e = this.shadowRoot.querySelector('#yev'); if (e && e.scrollTo) e.scrollTo({ top: 0, behavior: 'smooth' }); }
    this._kat = k; this._render();
  }
  // satırı yerinde aç / kapat; dokunulan satır parmağın altında kalır, sığmıyorsa liste yumuşakça kayar
  _ac(id, force) {
    const p = id.split(':'), g = p[0], R = this.shadowRoot, el = R.querySelector('[data-k="' + id + '"]'); if (!el) return;
    const ly = el.closest('.ly'), on = force || this._op[g] !== p[1]; this._op[g] = on ? p[1] : ''; this._yOpWas = '';
    const lz = on && this._lzF && this._lzF[id], bx = lz && el.querySelector('.yic'); if (bx && (g === 'enerji' || !bx.children.length)) { bx.innerHTML = this._tidy(this._profContext(lz), el.querySelector('.kt > b').childNodes[0].textContent, id); this._yIcons(); }
    this._bi = ''; this._biCiz();
    if (el.classList.contains('on') === on) return;
    const sc = this._narrowNow ? R.querySelector('.app') : ly, y0 = el.getBoundingClientRect().top, t0 = performance.now();
    ly.querySelectorAll('.ac').forEach((x) => { const o = on && x === el; x.classList.toggle('on', o); x.firstElementChild.setAttribute('aria-expanded', String(o)); });
    const step = (tt) => {
      if (!el.isConnected) return; const d = el.getBoundingClientRect().top - y0; if (Math.abs(d) > .5) sc.scrollTop += d;
      if (tt - t0 < 320) return requestAnimationFrame(step);
      if (!on) return; const r = el.getBoundingClientRect(), b = sc.getBoundingClientRect(), f = r.bottom + 10 - Math.min(window.innerHeight, b.bottom); if (f > 0 && sc.scrollBy) sc.scrollBy({ top: Math.min(f, r.top - Math.max(0, b.top) - 10), behavior: 'smooth' });
    };
    requestAnimationFrame(step);
    if (on && el.getAttribute('data-hs')) this._yHl(el.getAttribute('data-hs'), 1500);
    if (on && !this._narrowNow && !('ontouchstart' in window)) { const q = /^(cihaz|ekle)$/.test(p[1]) && el.querySelector('[data-q]'); if (q) setTimeout(() => { if (q.isConnected) q.focus({ preventScroll: true }); }, 300); }
    // telefonun ayarları açılınca pano telefon olur, kapanınca eski ekrana döner
    const tel = id === 'gorunum:telefon' && on; if (tel && !this._phEd()) { this._telYaz(this._screenKey()); setTimeout(() => this._yScr('phone'), 330); } else if (!tel && g === 'gorunum' && this._telS) { const s = this._telS; this._telYaz(''); setTimeout(() => this._yScr(s), 330); }
  }
  _yScr(k) { const o = this._screenKey(); if (k === 'wall' || o === 'wall') { if (this._dn) { const V = this._dnv; this._dn = null; if (V) V.remove(); this._dnv = null; this._dnK = ''; } if (k === 'wall') { this._dvOnce = o; if (this._im) this._imAuto(); this._im = null; this._sec = null; this._ts = false; } } try { localStorage.setItem('lhd-preview-screen', k); } catch (e) {} this._render(); }

  // ---- panodaki işaretler: seçilenin çerçevesi, ayarın etkilediği yerler ----
  _yMark() {
    if (this._dv()) return;
    const R = this.shadowRoot, g = R && R.querySelector('.yring'), bx = R && R.querySelector('.pvbox'), C = this._pv && this._pv.shadowRoot; if (!g || !bx || !C) return;
    const k = this._selK(), M = this._im; let el = null;
    if (k === 'item' && !M.isNew) el = C.querySelector('[data-sec="' + M.sec + '"][data-idx="' + M.idx + '"]') || C.querySelector('[data-sec="' + M.sec + '"] [data-idx="' + M.idx + '"]'); else if (k === 'tab') el = C.querySelector('[data-nav="' + this._tab + '"]');
    // yeni seçilen öğe kaydırılan kutunun görünen yerine gelir; çerçeve ekranın dışına taşmaz
    const gk = k === 'item' ? M.sec + ':' + M.idx : ''; const eg = el && gk && el.getBoundingClientRect(), pg = eg && R.querySelector('.pvc').getBoundingClientRect(); if (el && gk && (this._yGk !== gk || eg.bottom > pg.bottom - 4)) { this._yGk = gk; this._yerGor(el); } else if (!gk) this._yGk = '';
    g.classList.toggle('bk', !!(el && k === 'item' && !this._phEd() && el.parentNode.classList.contains('grid') && lhdKind((this._imList(M) || [])[M.idx]) !== 'sub'));
    const r = el && el.getBoundingClientRect(), s = bx.getBoundingClientRect(), e = R.querySelector('.pvc').getBoundingClientRect(); if (!r || !r.width || r.top > e.bottom - 8 || r.bottom < e.top + 8) { g.style.opacity = 0; return; }
    g.style.cssText = 'opacity:1;left:' + (r.left - s.left - 4) + 'px;top:' + (r.top - s.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (Math.min(r.bottom, e.bottom - 4) - r.top + 8) + 'px';
  }
  _yHl(q, ms, wait) {
    clearTimeout(this._yHT); if (this._dv()) return; if (wait) { this._yHT = setTimeout(() => this._yHl(q, ms), wait); return; }
    const R = this.shadowRoot, L = R && R.querySelector('.yhl'), bx = R && R.querySelector('.pvbox'), C = this._pv && this._pv.shadowRoot; if (!L) return; L.innerHTML = ''; if (!q || !C || !bx) return;
    const s = bx.getBoundingClientRect(); let n = 0, h = '', E = []; try { E = C.querySelectorAll(q); } catch (e) {}
    Array.prototype.forEach.call(E, (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || n > 24 || r.top > s.bottom - 6 || r.bottom < s.top) return; n++; h += '<i style="left:' + (r.left - s.left - 3) + 'px;top:' + (r.top - s.top - 3) + 'px;width:' + (r.width + 6) + 'px;height:' + (Math.min(r.bottom, s.bottom - 4) - r.top + 6) + 'px"></i>'; });
    L.innerHTML = h; if (ms) this._yHT = setTimeout(() => { L.innerHTML = ''; }, ms);
  }
  // cihazın çerçevesi önizlemenin çevresinde durur
  _fit() {
    if (this._dv()) { const k = this.shadowRoot && this.shadowRoot.querySelector('.pvbox'); if (k && k.clientWidth && this._dvG !== k.clientWidth + 'x' + k.clientHeight && !this._dragOn) { clearTimeout(this._dvFT); this._dvFT = setTimeout(() => { if (this._dv()) this._dvTak(); }, 60); } return; }
    super._fit(); const R = this.shadowRoot, f = R && R.querySelector('.yfr'), p = R && R.querySelector('.pvc'), w = R && R.querySelector('.pvbox');
    if (f && p && w && p.style.width) { const a = p.getBoundingClientRect(), b = w.getBoundingClientRect(); f.style.cssText = 'left:' + (a.left - b.left) + 'px;top:' + (a.top - b.top) + 'px;width:' + a.width + 'px;height:' + a.height + 'px'; }
    this._yMark();
  }

  // ---- arama: bütün satırların içindeki ayarlar, panodaki öğeler, odalar ----
  _yIndex() {
    const key = this._lang + (this._prof || '') + (this._phEd() ? 1 : 0) + '|' + this._tab; if (this._yIx && this._yIx.key === key && this._yIx.d === STORE.data && Date.now() - this._yIx.at < 20000) return this._yIx.L;
    const L = [], seen = {}, add = (o) => { const k = lhdYFold(o.t) + '|' + o.go; if (!o.t || seen[k]) return; seen[k] = 1; L.push(o); };
    const labels = (root, go, sub, pic, ek) => root.querySelectorAll('.ac').forEach((a) => {
      const k = a.getAttribute('data-k'), b = a.querySelector('.kt > b'), ti = b ? b.childNodes[0].textContent.trim() : '', p = a.querySelector('.kt').firstElementChild, ph = p ? p.outerHTML : pic, e2 = ek[k.split(':')[1]] || '';
      add({ t: ti, s: sub, go: go + k, pic: ph, ek: e2, w: 0 });
      a.querySelectorAll('.yic .fld > label, .yic .srow .t b, .yic .aksub, .yic .ensh b, .yic .tft').forEach((l) => { const x = l.childNodes[0] && l.childNodes[0].nodeType === 3 ? l.childNodes[0].textContent.trim() : l.textContent.trim(); if (x.length > 1 && x.length < 70) add({ t: x, s: ti + (sub ? ' · ' + sub : ''), go: go + k, in: x, pic: ph, w: 1 }); });
    });
    const all0 = this._yAll; this._yAll = 1;
    try { LHD_KAT.forEach((c) => labels(lhdYEl(this._katHtml(c[0])), 'row|', this._y(c[0]), '', LHD_YEK)); } finally { this._yAll = all0; }
    add({ t: this._y('dene'), s: this._y('deneT'), go: 'act|dene', ek: 'test önizle try preview', pic: LHD_R.obj('play'), w: 0 });
    add({ t: this._d('ekran'), s: this._y('scr'), go: 'act|duvar', ek: 'shelly nspanel kare küçük ekran panel duvar tablet wall square small display', pic: LHD_R.obj('tablet-dashboard'), w: 0 });
    if (!this._profLinked()) Object.keys(LHD_TYPES).forEach((k) => add({ t: this._t('t_' + k), s: this._y('kutu'), go: 'row|ekle:kutu', pic: LHD_R.kutu(), w: 1 }));
    add({ t: this._y('bastan'), s: this._y('ayar'), go: 'act|autokur', ek: LHD_YEK.bastan, pic: LHD_R.obj('auto-fix'), w: 0 });
    // öğe, kutu ve oda ayarları: ilk uygun olanı açar
    if (!this._profLinked() && !this._phEd()) {
      const tabs = this._work(), tab = this._curTab(tabs), S0 = this._im, M0 = this._modal, X0 = this._sec, O0 = this._op.item, W0 = this._yOpWas, pick = (f) => { let r = null; (tab ? tab.sections || [] : []).some((s) => (s.entities || []).some((x, i) => { if (f(x)) { r = [s, i]; return true; } return false; })); return r; };
      [[(x) => { const k = lhdKind(x); return k === 'tile' && (typeof x === 'string' ? x : x.entity || '').indexOf('light.') === 0; }], [(x) => lhdKind(x) === 'climate'], [(x) => lhdKind(x) === 'scene'], [(x) => lhdKind(x) === 'value']].forEach((f) => {
        const r = pick(f[0]); if (!r) return; this._sec = r[0].id; const raw = r[0].entities[r[1]]; try { if (this._imLoad(r[1], raw, false)) labels(lhdYEl(this._yItem(tab, r[0])), 'it|' + r[0].id + '|' + r[1] + '|', this._itKind(raw) + ': ' + this._itName(raw), '', {}); } catch (e) {}
      });
      this._im = S0; this._modal = M0; this._sec = X0; this._op.item = O0; this._yOpWas = W0;
      const b = tab && (tab.sections || [])[0]; if (b) labels(lhdYEl(this._ySec(tab, b)), 'bx|' + b.id + '|', this._y('boxk') + ': ' + this._secName(b), '', {});
      if (tab) labels(lhdYEl(this._yTab(tabs, tab)), 'tb|' + tab.id + '|', this._y('roomk') + ': ' + (tab.name || ''), '', {});
      tabs.forEach((T) => { add({ t: T.name || '', s: this._y('roomk'), go: 'tb|' + T.id + '|', pic: '<span class="rs ob">' + lpIcon(T.icon || 'mdi:door') + '</span>', w: 2 }); (T.sections || []).forEach((s) => { if (s.title) add({ t: s.title, s: this._y('boxk') + ' · ' + (T.name || ''), go: 'bx|' + s.id + '||' + T.id, pic: LHD_R.kutu(), w: 3 }); (s.entities || []).forEach((x, i) => add({ t: this._itName(x), s: (T.name || '') + ', ' + this._y('where'), go: 'it|' + s.id + '|' + i + '||' + T.id, pic: '<span class="rs ob">' + this._itIcon(x) + '</span>', w: 2 })); }); });
    }
    this._yIx = { key: key, d: STORE.data, at: Date.now(), L: L }; return L;
  }
  _yFind(q) {
    const R = this.shadowRoot, box = R && R.querySelector('.yres'); if (!box) return; const f = lhdYFold(q).trim(); if (!f) { box.hidden = true; box.innerHTML = ''; return; }
    const W = f.split(/\s+/), L = this._profContext(() => this._yIndex()) || [];
    let hit = L.map((o) => { const a = lhdYFold(o.t), b = a + ' ' + lhdYFold((o.ek || '') + ' ' + (o.w < 2 ? o.s || '' : '')); if (!W.every((w) => b.indexOf(w) >= 0)) return null; return [o, (a.indexOf(f) === 0 ? 0 : (' ' + a).indexOf(' ' + f) >= 0 ? 1 : a.indexOf(f) >= 0 ? 2 : 4) + o.w * .3]; }).filter((x) => x).sort((x, y) => x[1] - y[1]);
    // sözcük başından tutan varken ortasından tutanlar gelmez ("dil" yazınca "edilen")
    const bas = hit.filter((x) => W.every((w) => (' ' + lhdYFold(x[0].t + ' ' + (x[0].ek || '') + ' ' + (x[0].w < 2 ? x[0].s || '' : ''))).replace(/[^a-z0-9]+/g, ' ').indexOf(' ' + w) >= 0)); if (bas.length) hit = bas; hit = hit.slice(0, 9);
    this._yHit = hit.map((x) => x[0]);
    box.innerHTML = hit.length ? hit.map((x, i) => '<button data-yhit="' + i + '"' + (i ? '' : ' class="on"') + '>' + (x[0].pic || '') + '<span><b>' + esc(x[0].t) + '</b><i>' + esc(x[0].s || '') + '</i></span></button>').join('') : '<p>' + esc(this._y('none')) + '</p>'; box.hidden = false;
  }
  _yHitGo(o) {
    if (o.go === 'act|dene') { this._ys = ''; this._dnAc(); return; }
    if (o.go === 'act|duvar') { this._ys = ''; this._telYaz(''); this._yScr('wall'); return; }
    this._ys = ''; this._q = ''; const p = o.go.split('|'), a = this.shadowRoot.activeElement; if (a && a.blur) a.blur();
    if (p[0] === 'act') { const b = document.createElement('button'); b.setAttribute('data-a', p[1]); b.hidden = true; this.shadowRoot.querySelector('.app').appendChild(b); b.click(); b.remove(); return; }
    let row = '';
    if (this._im) this._imAuto(); this._im = null; this._modal = null; if (this._dv()) this._dvCik();
    if (p[0] === 'row') { row = p[1]; this._sec = null; this._ts = false; this._kat = row.split(':')[0]; if (this._kat === 'enerji') this._op.enerji = ''; this._render(); }
    else if (p[0] === 'tb') { row = p[2]; this._tab = p[1]; this._sec = null; this._ts = true; this._render(); }
    else if (p[0] === 'bx') { row = p[2]; if (p[3]) this._tab = p[3]; this._ts = false; this._sec = p[1]; this._render(); }
    else if (p[0] === 'it') { row = p[3]; if (p[4]) this._tab = p[4]; if (row) this._op.item = row.split(':')[1]; this._pvItem(p[1], +p[2]); }
    if (!row) return;
    setTimeout(() => {
      if (!(this.shadowRoot.querySelector('[data-k="' + row + '"].on'))) this._ac(row, true);
      setTimeout(() => {
        const el = this.shadowRoot.querySelector('[data-k="' + row + '"]'); if (!el) return; let to = el.firstElementChild;
        if (o.in) Array.prototype.some.call(el.querySelectorAll('.fld > label, .srow .t b, .aksub, .ensh b, .tft'), (l) => { if ((l.childNodes[0] ? l.childNodes[0].textContent : '').trim() !== o.in && l.textContent.trim() !== o.in) return false; to = l.closest('.srow, .fld, .imvis') || l; return true; });
        to.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); to.classList.add('fl'); setTimeout(() => to.classList.remove('fl'), 2200);
      }, 380);
    }, 40);
  }

  // ---- olaylar: önce yeni panelinkiler, kalanı admin.js ----
  _bind(tabs, tab, sec) {
    const app = this.shadowRoot.querySelector('.app');
    app.addEventListener('click', (e) => { if (this._profContext(() => this._yClick(e)) === true) e.stopImmediatePropagation(); }); this._dvBag(app);
    super._bind(tabs, tab, sec);
    const q = this.shadowRoot.querySelector('[data-q]'), a = this._yFocQ; if (q && this.shadowRoot.activeElement === q && !a) q.blur();   // seçicinin arama kutusu her çizimde odağı almasın
    app.addEventListener('focusin', (e) => { this._yFocQ = !!(e.target.hasAttribute && e.target.hasAttribute('data-q')); });
    app.addEventListener('change', (e) => {
      const el = e.target; if (!el.hasAttribute) return;
      if (el.hasAttribute('data-yscr')) return this._yScr(el.value);
      const later = () => { clearTimeout(this._yLT); this._yLT = setTimeout(() => this._renderBg(), 350); };   // başlık, değer ve uyarılar tazelensin; o an basılan düğme yutulmasın
      if (this._im && !this._im.isNew && (el.hasAttribute('data-imf') || el.hasAttribute('data-imsr'))) { this._profContext(() => this._imAuto()); return later(); }
      if (['data-f', 'data-phtn', 'data-phti', 'data-phgn', 'data-if'].some((k) => el.hasAttribute(k))) later();
    });
    app.addEventListener('input', (e) => { const el = e.target; if (el.hasAttribute && el.hasAttribute('data-ys')) { this._ys = el.value; this._yFind(el.value); } if (el.hasAttribute && el.hasAttribute('data-q') && el.closest('.ypick')) { e.stopImmediatePropagation(); this._q = el.value; this._cVs = null; this._cYenile(); } if (el.hasAttribute && el.hasAttribute('data-ykq')) { this._ykq = el.value; const k = el.parentNode.querySelector('.ykl'); if (k) { k.innerHTML = this._yCardL(); this._yIcons(); } } });
    app.addEventListener('keydown', (e) => { if (e.target.hasAttribute && e.target.hasAttribute('data-ys') && e.key === 'Enter') { const o = this._yHit && this._yHit[0]; e.preventDefault(); e.stopImmediatePropagation(); if (o && this._ys) this._yHitGo(o); } }, true);
    if (!('ontouchstart' in window)) { app.addEventListener('pointerover', (e) => { const h = e.target.closest && e.target.closest('.ac:not(.on) > .kt'), q2 = h && h.parentNode.getAttribute('data-hs'); if (q2) this._yHl(q2); }); app.addEventListener('pointerout', (e) => { const h = e.target.closest && e.target.closest('.ac:not(.on) > .kt'); if (h && h.parentNode.getAttribute('data-hs')) this._yHl(''); }); }
  }
  _yClick(e) {
    const g = (s) => (e.target.closest ? e.target.closest(s) : null), at = (s) => { const x = g('[' + s + ']'); return x ? x.getAttribute(s) : null; };
    if (this._ys && !g('.yfind')) { this._ys = ''; const i = this.shadowRoot.querySelector('[data-ys]'); if (i) i.value = ''; this._yFind(''); }
    let v;
    if ((v = at('data-ydn')) !== null) { if (v === 'a') this._dnAc(); else if (v === 'x') this._dnKapat(); else if (this._dn) { this._dn.g = !this._dn.g; this._dn.h = null; this._dnK = ''; this._render(); } return true; }
    if ((v = at('data-yhit')) !== null) { this._yHitGo(this._yHit[+v]); return true; }
    if ((v = at('data-yscrb')) !== null) { if (v !== this._screenKey()) { this._telYaz(''); this._yScr(v); } return true; }
    if (this._dv() && !g('.ydvk') && this._dvTik(e)) return true;
    if ((v = at('data-kat')) !== null) { this._katGec(v); return true; }
    if ((v = at('data-ac')) !== null) { this._ac(v); return true; }
    if ((v = at('data-yi')) !== null) { this._biAc(v); return true; }
    const ld = g('.enlead'); if (ld && ld.scrollHeight > ld.clientHeight + 2 || (ld && ld.classList.contains('ac'))) { ld.classList.toggle('ac'); return true; }
    if (g('[data-yx]')) { this._yClose(); return true; }
    if ((v = at('data-ygo')) !== null) { this._menu = null; this._yHitGo({ go: 'row|' + v }); return true; }
    if (g('[data-ybox]')) { this._pvSel(this._im ? this._im.sec : this._sec); return true; }
    if ((v = at('data-ytab')) !== null) { if (!this._dragged) this._pvTab(v); return true; }
    if ((v = at('data-ysec')) !== null) { if (!this._dragged) this._pvSel(v); return true; }
    if ((v = at('data-yprof')) !== null) { this._ask = null; this._profSet(v); this._render(); return true; }
    if ((v = at('data-ydel')) !== null) {
      const M = this._im, n = this._itName(M.raw), sid = M.sec, tid = M.tab; this._im = null; this._modal = null; this._sec = null;
      this._edit((T) => { const x = T.filter((q) => q.id === tid)[0], S = x && (x.sections || []).filter((z) => z.id === sid)[0]; if (S && JSON.stringify(S.entities[+v]) === M.src) S.entities.splice(+v, 1); }, this._y('removed', { n: n })); return true;
    }
    if ((v = at('data-im')) !== null && this._sec) { if (!this._dragged) this._pvItem(this._sec, +v); return true; }
    if ((v = at('data-yk')) !== null) {
      const p = v.split(':');
      if (p[0] === 'adim' && this._ak) { this._ak.adim = +p[1]; this._render(); const r = this.shadowRoot.querySelector('.akr2'); if (r) r.scrollTop = 0; }
      if (p[0] === 'look') this._edit((T) => T.forEach((x) => (x.sections || []).forEach((s) => { if (s.type !== 'lights') return; if (p[1] === 'bar') s.look = 'bar'; else delete s.look; })));
      return true;
    }
    if (g('[data-newsgo]')) { this._newsFrom = null; try { localStorage.setItem('lemur-hd-news', PANEL_VERSION); } catch (x) {} this._modal = null; this._yHitGo({ go: 'row|gorunum:stil' }); return true; }
    if ((v = at('data-env')) !== null) { v = v === 'src' ? 'look' : v; this._enErr = ''; this._enAskAll = false; if (this._enImp) { this._enImp.ask = false; if (this._enImp.done) this._enImp = null; } this._ac('enerji:' + v, true); return true; }
    if (g('[data-yuydur]')) { const id = this._sec; this._edit((T) => T.forEach((x) => (x.sections || []).forEach((S) => { if (S.id === id) S.entities = (S.entities || []).map((q) => lhdUydur(q, S)); })), this._y('uydurOk')); return true; }
    if (Date.now() - (this._yerTik || 0) < 350 && this._yerSat(e)) return true;   // sürükleyip bırakmanın ardından gelen tık
    if ((v = at('data-yerb')) !== null) { const Y = this._yer; if (v === 'koy' && Y) this._yerKoy(Y.o, Y.on || { son: true }, true); else this._yerBirak(); return true; }
    { const el = this._yerSat(e), o = el && this._yerNe(el); if (o) { if (this._profLinked()) this._toast(this._t('profDetachFirst'), false); else this._yerSec(o); return true; } if (g('[data-pk]')) return true; }
    if ((v = at('data-ct')) !== null) { this._ct = v; this._cO = {}; this._cVs = null; this._cYenile(); return true; }
    if ((v = at('data-cgb')) !== null) { const o = this._cO = this._cO || {}; o[v] = !g('[data-cgb]').classList.contains('on'); this._cVs = null; this._cYenile(); return true; }
    const b = g('[data-a]'), a = b && !b.disabled ? b.getAttribute('data-a') : null;
    if (a === 'settings') { this._modal = null; this._katGec('ayar'); return true; }
    return false;
  }
  _yIcons() { this.shadowRoot.querySelectorAll('ha-state-icon[data-eid]').forEach((x) => { x.hass = this._hass; x.stateObj = this._hass.states[x.getAttribute('data-eid')]; }); }
}
function f0Twin(M) { try { return JSON.parse(M.f0).twin || ''; } catch (e) { return ''; } }
const lhdYStill = () => { try { return window.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
// admin.css'in dar ekran kuralları (enerji sayfaları, formlar) yan listede de geçerli olsun: listenin kendi genişliğine göre
const lhdYCont = () => { if (lhdYCont.c === undefined) lhdYCont.c = (ADMIN_CSS.match(/@media \(max-width: (6|7)\d\dpx\) \{(?:[^{}]|\{[^{}]*\})*\}/g) || []).map((x) => x.replace('@media', '@container yp')).join('\n'); return lhdYCont.c; };
