// Metinler: her metin tr ve en. Arayüzde marka adı geçmez.
const TXT = {
  tr: { present: 'Var', absent: 'Yok', "weather_source": "Kaynak seç", "weather_clear-night": "Açık gece", "weather_cloudy": "Bulutlu", "weather_exceptional": "Olağan dışı", "weather_fog": "Sisli", "weather_hail": "Dolu", "weather_lightning": "Fırtınalı", "weather_lightning-rainy": "Gök gürültülü yağmur", "weather_partlycloudy": "Parçalı bulutlu", "weather_pouring": "Sağanak", "weather_rainy": "Yağmurlu", "weather_snowy": "Karlı", "weather_snowy-rainy": "Karla karışık yağmur", "weather_sunny": "Güneşli", "weather_windy": "Rüzgarlı", "weather_windy-variant": "Rüzgarlı ve bulutlu", home: 'Ev', other: 'Diğer', lights: 'IŞIKLAR', room_lights: '{area} IŞIKLARI', scenes: 'SENARYOLAR', shortcuts: 'KISAYOLLAR',
    control: 'EV KONTROL', other_control: 'DİĞER CİHAZLAR', media: 'MEDYA',
    empty: 'Bu odada gösterilecek cihaz yok. Yönetim panelinden ekleyebilirsin.',
    cam_off: 'Kamera çevrimdışı', drag_size: 'Sürükleyerek büyüt ya da küçült', cam_nopic: 'Görüntü alınamıyor', edit_empty: 'Boş kutu · dokunup cihaz ekle ya da başka kutudan bir öğeyi buraya sürükle', col_empty: 'Boş sütun · bir kutuyu ⠿ tutamağından tutup buraya sürükle ya da', add_section: 'Kutu ekle', effects: 'Efektler', c_lights: 'Işıklar', c_climate: 'İklim', c_scenes: 'Senaryolar', c_other: 'Diğer', c_camera: 'Kameralar', c_energy: 'Enerji', c_vacuum: 'Süpürge', c_media: 'Medya', c_devices: 'Cihazlar', pv_where: '{tab} telefonda:', pv_none: '{tab}: telefonda görünen bir öğesi yok.', pv_hid: '{tab} telefonda gizli: öğeleri hiçbir sayfada görünmez.', pv_empty: 'Boş bölümler telefonda görünmez.', pv_selempty: 'Seçili bölüm boş, telefonda görünmez.', pv_selhid: 'Seçili bölüm telefonda gizli.', cameras: 'Kameralar', c_all: 'Tümü', cl_mode: 'Mod', cl_fan: 'Fan', cl_swing: 'Salınım', cl_now: 'şu an', cl_power: 'Güç', cl_vac: 'Süpürge', cl_stop: 'Durdur', cl_start: 'Başlat', cl_pause: 'Duraklat', cl_dock: 'İstasyona dön', cl_more: 'Ayrıntılar', cl_find: 'Bul', cl_suction: 'Emiş', too_full: 'Ekrana sığmıyor', slot_dar: 'Kutu dar, sığmaz', slot_dolu: 'Kutu dolu, kaydırılır', drag_box: 'Kutuyu taşımak için tut ve sürükle',
    fb: 'Yedek yoldan kontrol edildi: {t}', fold_more: 'Diğer', col_del: 'Bu sütunu kaldır', fold_n: '{n} öğe', fold_on: '{n} öğe · {on} açık', heat: 'Isıtıyor', cool: 'Soğutuyor', idle: 'Beklemede', off: 'Kapalı', on: 'Açık', playing: 'Çalıyor', paused: 'Duraklatıldı', unavailable: 'Ulaşılamıyor', open: 'Açık', closed: 'Kapalı', opening: 'Açılıyor', closing: 'Kapanıyor',
    admin_title: 'Lemur Home Dashboard', admin_intro: 'Panonun sekmeleri, bölümleri ve boyutları burada düzenlenecek. (Yapım aşamasında)',
    reset: 'Varsayılana dön', save: 'Kaydet', saved: 'Kaydedildi', not_loaded: 'Lemur Home Dashboard entegrasyonu yüklü değil.',
    newer: 'Yeni sürüm yüklendi (v{v}). Görmek için sayfayı yenile.', newer_btn: 'Yenile', newer_close: 'Kapat',
    adm_load: 'Yönetim paneli yükleniyor…', adm_fail: 'Yönetim paneli yüklenemedi. Bağlantını kontrol edip yeniden dene.', adm_retry: 'Yeniden dene' },
  en: { present: 'Present', absent: 'Absent', "weather_source": "Choose a source", "weather_clear-night": "Clear night", "weather_cloudy": "Cloudy", "weather_exceptional": "Exceptional", "weather_fog": "Foggy", "weather_hail": "Hail", "weather_lightning": "Lightning", "weather_lightning-rainy": "Thunderstorms", "weather_partlycloudy": "Partly cloudy", "weather_pouring": "Pouring", "weather_rainy": "Rainy", "weather_snowy": "Snowy", "weather_snowy-rainy": "Sleet", "weather_sunny": "Sunny", "weather_windy": "Windy", "weather_windy-variant": "Windy and cloudy", home: 'Home', other: 'Other', lights: 'LIGHTS', room_lights: '{area} LIGHTS', scenes: 'SCENES', shortcuts: 'SHORTCUTS',
    control: 'CONTROLS', other_control: 'OTHER DEVICES', media: 'MEDIA',
    empty: 'Nothing to show on this tab yet. Add devices from the admin panel.',
    cam_off: 'Camera offline', drag_size: 'Drag to resize', cam_nopic: 'No picture', edit_empty: 'Empty box · tap it to add a device, or drag an item here from another box', col_empty: 'Empty sub-column · drag a box here by its ⠿ handle, or', add_section: 'Add box', effects: 'Effects', c_lights: 'Lights', c_climate: 'Climate', c_scenes: 'Scenes', c_other: 'Other', c_camera: 'Cameras', c_energy: 'Energy', c_vacuum: 'Vacuum', c_media: 'Media', c_devices: 'Devices', pv_where: '{tab} on the phone:', pv_none: '{tab}: nothing from this tab shows on the phone.', pv_hid: '{tab} is hidden on the phone: its items show on no page.', pv_empty: 'Empty sections do not show on the phone.', pv_selempty: 'The selected section is empty and does not show on the phone.', pv_selhid: 'The selected section is hidden on the phone.', cameras: 'Cameras', c_all: 'All', cl_mode: 'Mode', cl_fan: 'Fan', cl_swing: 'Swing', cl_now: 'now', cl_power: 'Power', cl_vac: 'Vacuum', cl_stop: 'Stop', cl_start: 'Start', cl_pause: 'Pause', cl_dock: 'Go to dock', cl_more: 'Details', cl_find: 'Locate', cl_suction: 'Suction', too_full: "Doesn't fit the screen", slot_dar: 'Box too narrow', slot_dolu: 'Box is full, it will scroll', drag_box: 'Hold and drag to move the box',
    fb: 'Controlled through the backup: {t}', fold_more: 'More', col_del: 'Remove this column', fold_n: '{n} items', fold_on: '{n} items · {on} on', heat: 'Heating', cool: 'Cooling', idle: 'Idle', off: 'Off', on: 'On', playing: 'Playing', paused: 'Paused', unavailable: 'Unavailable', open: 'Open', closed: 'Closed', opening: 'Opening', closing: 'Closing',
    admin_title: 'Lemur Home Dashboard', admin_intro: 'Tabs, sections and sizes of the dashboard will be edited here. (Work in progress)',
    reset: 'Reset to defaults', save: 'Save', saved: 'Saved', not_loaded: 'The Lemur Home Dashboard integration is not loaded.',
    newer: 'A new version is installed (v{v}). Reload the page to use it.', newer_btn: 'Reload', newer_close: 'Close',
    adm_load: 'Loading the admin panel…', adm_fail: 'The admin panel could not be loaded. Check your connection and try again.', adm_retry: 'Try again' }
};
// Dil: ayarda tr/en seçildiyse o, yoksa (auto) kullanıcının HA arayüz dili.
function pickLang(hass) {
  const st = window.__LEMUR_HOME_DASHBOARD_STORE, set = st && st.data && st.data.settings && st.data.settings.language;
  if (set === 'tr' || set === 'en') return set;
  const l = (hass && ((hass.locale && hass.locale.language) || hass.language)) || 'en';
  return String(l).toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en';
}
function t(lang, key, vars) {
  const d = TXT[lang] || TXT.en;
  let s = d[key] !== undefined ? d[key] : (TXT.en[key] !== undefined ? TXT.en[key] : key);
  if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
}
// Türkçe büyük harf (i → İ, ı → I). Eski Safari'de yerel ayarlı dönüşüm yoksa elle yapılır.
function upper(lang, s) {
  s = String(s);
  if (lang === 'tr') s = s.replace(/i/g, 'İ').replace(/ı/g, 'I');
  return s.toUpperCase();
}
