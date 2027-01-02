// Pano stratejisi: `strategy: { type: custom:lemur-home-dashboard }` yazılan pano bu sınıfla üretilir.
// HA kuralı: custom:lemur-home-dashboard → <ll-strategy-dashboard-lemur-home-dashboard>, static generate(config, hass).

// Varsayılan zemin: tablet panosundaki arka plan resminin kendisi neredeyse düz koyu lacivert (#0b0e15), kenarlara doğru
// hafif kararıyor. Resim dosyası gerekmesin diye aynısı CSS ile çiziliyor.
// koyu zemin (Ayarlar → Arka plan → Koyu). v0.17'den beri varsayılan zemin efekt renkleri (Meditasyon), aşağıda
const LP_DARK_BG = 'radial-gradient(ellipse at center, #0b0e15 0%, #0b0e15 55%, #0a0c13 100%) fixed';

// Zemin seçenekleri (ayarlar → Arka plan): koyu (varsayılan), siyah, renk, efekt renkleri, resim.
// Efekt renkleri Lemur Light Effect Card'ın efekt paletleri: her efektin renk tonları (hue), kartın arkasındaki ışıltı gibi
// koyu zeminin üstüne yumuşak renk lekeleri olarak çizilir. Light Effect Card kurulu olmasa da seçilebilir.
const LP_BG_FX = [
  ['aurora', 'Kutup ışığı', 'Aurora', [150, 200, 280]], ['fire', 'Ateş', 'Fire', [8, 30]], ['candle', 'Mum ışığı', 'Candlelight', [32, 45]],
  ['rainbow', 'Gökkuşağı', 'Rainbow', [0, 120, 240]], ['sunrise', 'Gün doğumu', 'Sunrise', [30, 48]], ['sunset', 'Gün batımı', 'Sunset', [15, 330]],
  ['night', 'Gece', 'Night', [230, 255]], ['galaxy', 'Galaksi', 'Galaxy', [255, 290]], ['storm', 'Fırtına', 'Storm', [255, 50]],
  ['rain', 'Yağmur', 'Rain', [205, 225]], ['snow', 'Kar', 'Snow', [190, 205]], ['ocean', 'Okyanus', 'Ocean', [190, 215]],
  ['forest', 'Orman', 'Forest', [95, 135]], ['autumn', 'Sonbahar', 'Autumn', [22, 40]], ['blossom', 'Çiçek', 'Blossom', [320, 345]],
  ['desert', 'Çöl', 'Desert', [35, 45]], ['mountain', 'Dağ', 'Mountain', [30, 140]], ['planet', 'Gezegen', 'Planet', [20, 200]],
  ['sparkle', 'Işıltı', 'Sparkle', [50, 300]], ['romantic', 'Romantik', 'Romantic', [340, 355]], ['party', 'Parti', 'Party', [300, 190]],
  ['music', 'Müzik', 'Music', [285, 320, 200]], ['movie', 'Sinema', 'Movie', [230, 260]], ['sleep', 'Uyku', 'Sleep', [250, 270]],
  ['zen', 'Meditasyon', 'Meditation', [170, 280]], ['game', 'Oyun', 'Gaming', [120, 280]], ['art', 'Sanat', 'Art', [0, 60, 200]],
  ['coffee', 'Kahve', 'Coffee', [25, 35]], ['halloween', 'Cadılar bayramı', 'Halloween', [30, 280]], ['gradient', 'Geçiş', 'Gradient', [30, 210]]
];
// paletin önizlemesi ve zemini: ton listesinden yumuşak renk lekeleri (köşelerde) + koyu zemin
function lpFxHues(key) { const f = LP_BG_FX.filter((x) => x[0] === key)[0]; return f ? f[3] : [220]; }
function lpFxSwatch(hues) {
  const h = hues.length === 1 ? [hues[0], (hues[0] + 22) % 360] : hues;
  return 'linear-gradient(120deg,' + h.map((x, i) => 'hsl(' + x + ',75%,45%) ' + Math.round(i / (h.length - 1) * 100) + '%').join(',') + ')';
}
function lpBgCss(b) {
  if (!b || !b.mode || b.mode === 'dark') return null;
  if (b.mode === 'black') return '#000000';
  if (b.mode === 'color') return 'linear-gradient(rgba(0,0,0,0) 35%, rgba(0,0,0,0.25)) fixed, ' + (/^#[0-9a-fA-F]{3,8}$/.test(String(b.color || '')) ? b.color : '#0e1726');   // yalnız renk kodu (yedekten gelen başka değer dışarıdan adres yükletemesin)
  if (b.mode === 'img') return b.url ? "center / cover no-repeat fixed url('" + String(b.url).replace(/'/g, '') + "')" : null;
  if (b.mode === 'fx') {
    const hs = lpFxHues(b.fx), h = hs.length === 1 ? [hs[0], (hs[0] + 22) % 360] : hs;
    const pos = ['85% 10%', '10% 90%', '45% 55%'], a = [0.5, 0.45, 0.22];
    return h.slice(0, 3).map((x, i) => 'radial-gradient(ellipse 80% 70% at ' + pos[i] + ', hsla(' + x + ',75%,45%,' + a[i] + ') 0%, hsla(' + x + ',75%,45%,0) 70%) fixed').join(', ') + ', #0b0e15';
  }
  return null;
}

// varsayılan zemin: hiç seçilmediyse efekt renkleri (Meditasyon). Koyu seçildiyse { mode: 'dark' } saklanır
const LP_DEFAULT_BG_SEL = { mode: 'fx', fx: 'zen' };
const LP_DEFAULT_BG = lpBgCss(LP_DEFAULT_BG_SEL);
// ayarlardan çizilecek zemin: kayıtlı CSS, yoksa seçime göre (Koyu ya da varsayılan)
function lpBgOf(s) {
  s = s || {};
  if (typeof s.background === 'string' && s.background) return s.background;
  return s.bg && s.bg.mode === 'dark' ? LP_DARK_BG : (s.bg && s.bg.mode ? (lpBgCss(s.bg) || LP_DARK_BG) : LP_DEFAULT_BG);
}

// zeminin ana (en koyu, en alttaki) rengi: üst bar gizliyken telefonun durum çubuğu bu renge boyanır (#11)
// odaya özel zemin (v0.29.2): sekmenin bg'si ({mode: 'dark'|'black'|'color'|'fx', ...}); yoksa null
function lpTabBg(tab) { const b = tab && tab.bg; if (!b || typeof b !== 'object' || !b.mode) return null; return b.mode === 'dark' ? LP_DARK_BG : lpBgCss(b); }
// zemin açık renk mi (yalnız düz renk seçiminde): üstteki yazılar koyuya döner (v0.32)
function lpBgLight(s, tab) {
  const b = (tab && tab.bg && tab.bg.mode ? tab.bg : (s || {}).bg) || {};
  if (b.mode !== 'color' || !/^#[0-9a-fA-F]{6}$/.test(b.color || '')) return false;
  const n = parseInt(b.color.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, bl = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * bl) > 150;
}
function lpBgBase(s) {
  const b = (s || {}).bg || {};
  if (b.mode === 'img' || b.mode === 'black') return '#000000';
  const c = String(lpBgOf(s)).match(/#[0-9a-fA-F]{6}\b/g);
  return c ? c[c.length - 1] : '#0b0e15';
}

class LemurHomeDashboardStrategy extends HTMLElement {
  static async generate(config, hass) {
    const lang = pickLang(hass);
    let data = null;
    try { data = await STORE.load(hass); } catch (e) { data = null; }
    if (!data) {
      return { views: [{ title: 'Lemur Home Dashboard', type: 'panel', cards: [{ type: 'markdown', content: t(lang, 'not_loaded') }] }] };
    }
    const requested = config && config.profile;
    const profile = lpProfile(data, requested) ? requested : null;
    if (!profile && requested !== undefined && requested !== null && requested !== '') console.warn('Lemur Home Dashboard: unknown profile', requested);
    if (profile && lpDvCfg(lpProfile(data, profile))) {   // duvar ekranı (src/duvar.js): tek görünüm, kendi dizilimi
      const s = lpProfSettings(data, profile), bg = '#07090d'; LemurScale.set(null, s.kiosk || null, bg, profile);
      return { views: [{ title: lpProfile(data, profile).name, path: 'duvar', icon: 'mdi:tablet-dashboard', type: 'panel', background: bg, cards: [{ type: 'custom:lemur-home-dashboard-wall', profile: profile }] }] };
    }
    const saved = lpProfTabs(data, profile);
    const tabs = saved && saved.length ? saved : buildDefaultTabs(hass, lang);
    const settings = lpProfSettings(data, profile);
    const bgSet = lpPhoneScreen() ? lpPhoneMerge(settings) : settings;
    LemurScale.set(settings.canvas || null, settings.kiosk || null, lpBgBase(bgSet), profile);
    // Zemin: ayarda HA'nın görünüm arka planı biçiminde (resim, opaklık...) ya da CSS metni olarak verilebilir; HA kendisi çizer.
    const bg = lpBgOf(bgSet);   // telefonda telefona özel zemin
    const viewsBy = window.__LHD_VIEWS_BY || (window.__LHD_VIEWS_BY = Object.create(null));
    window.__LHD_VIEWS = viewsBy[profile || ''] = tabs.map((x) => x.id);   // hangi sekmelerin bu panoda HA görünümü var
    return {
      views: tabs.map((tab) => {
        const v = {
          title: tab.name,
          path: tab.id,
          icon: tab.icon,
          type: 'panel',
          background: (lpPhoneScreen() && settings.phone && settings.phone.style && settings.phone.style.bg) ? bg : (lpTabBg(tab) || bg),   // telefona özel zemin önce, sonra odanın kendi zemini
          cards: [{ type: 'custom:lemur-home-dashboard-card', tab: tab.id }]
        };
        if (profile) v.cards[0].profile = profile;
        if (settings.theme_name) v.theme = settings.theme_name;
        return v;
      })
    };
  }
}
