// Yeni sürüm uyarısı: entegrasyon (HACS güncellemesi ve HA yeniden başlatmasından sonra) bu dosyadan farklı bir sürüm
// bildirirse, pano ya da yönetim paneli açıkken üstte küçük bir uyarı çıkar: "Yeni sürüm yüklendi, görmek için sayfayı yenile".
// Sayfa yalnızca kullanıcı Yenile'ye basınca yenilenir. Tarayıcının ya da HA'nın önbelleğine dokunulmaz; paket adresindeki
// ?v=<sürüm> yeni dosyanın yüklenmesini zaten sağlar. Uyarı yalnızca bizim ekranlarımız açıkken görünür (users sayacı).
const LHD_NEWER = window.__LEMUR_HD_NEWER || (window.__LEMUR_HD_NEWER = { v: null, users: 0, el: null, lang: 'en', hidden: false });
function lhdNewerPaint() {
  const N = LHD_NEWER, show = !!N.v && N.users > 0 && !N.hidden;
  if (!show) { if (N.el) { N.el.remove(); N.el = null; } return; }
  if (N.el) return;
  const d = document.createElement('div');
  d.setAttribute('role', 'status');
  d.setAttribute('style', 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:14px;background:rgba(20,24,31,0.96);color:#ECEDEF;border:1px solid rgba(255,255,255,0.14);box-shadow:0 6px 24px rgba(0,0,0,0.45);font:14px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:calc(100vw - 32px);box-sizing:border-box');
  const msg = document.createElement('span'); msg.textContent = t(N.lang, 'newer', { v: N.v });
  const btn = document.createElement('button'); btn.textContent = t(N.lang, 'newer_btn');
  btn.setAttribute('style', 'flex:none;border:0;border-radius:10px;padding:7px 14px;background:#5B8DEF;color:#0B1020;font:inherit;font-weight:700;cursor:pointer');
  btn.addEventListener('click', () => location.reload());
  const x = document.createElement('button'); x.textContent = '\u00d7'; x.setAttribute('aria-label', t(N.lang, 'newer_close'));
  x.setAttribute('style', 'flex:none;border:0;background:none;color:#ECEDEF;font-size:20px;line-height:1;padding:4px 8px;cursor:pointer;opacity:.7');
  x.addEventListener('click', () => { N.hidden = true; lhdNewerPaint(); });
  d.appendChild(msg); d.appendChild(btn); d.appendChild(x);
  document.body.appendChild(d); N.el = d;
}
// ekran (pano kartı ya da yönetim paneli) takılınca +1, çıkarılınca -1
function lhdNewerUse(on, lang) {
  LHD_NEWER.users = Math.max(0, LHD_NEWER.users + (on ? 1 : -1));
  if (lang) LHD_NEWER.lang = lang;
  lhdNewerPaint();
}
// a, b'den eski mi: 0.36.0b8 < 0.36.0b9 < 0.36.0 (admin.js _updCheck ile aynı sıra)
function lhdVerOlder(a, b) {
  const num = (v) => { const m = /^(\d+)\.(\d+)\.(\d+)(?:b(\d+))?/.exec(String(v)) || []; return [+m[1] || 0, +m[2] || 0, +m[3] || 0, m[4] !== undefined ? +m[4] : Infinity]; };
  const x = num(a), y = num(b);
  for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
}
function lhdVerCheck(conn) {
  lhdRetryMsg(conn, { type: 'lemur_home_dashboard/info' }).then((info) => {   // HA açılırken entegrasyon henüz yoksa yeniden dener
    const want = info && info.version;
    if (want && LHD_NEWER.srv === undefined) LHD_NEWER.srv = want;   // sayfa açılırken sunucudaki sürüm
    if (!want || want === PANEL_VERSION || want === LHD_NEWER.v) return;
    // yeni dosyalar indi ama HA henüz yeniden başlamadı: sayfa zaten yeni, yenilemek bir şeyi değiştirmez
    if (want === LHD_NEWER.srv && lhdVerOlder(want, PANEL_VERSION)) return;
    LHD_NEWER.v = want; LHD_NEWER.hidden = false;
    // https'te HA'nın servis çalışanı sayfayı önce kendi kopyasından verir, arkada tazeler: Yenile'ye ilk basışta eski sürüm
    // yeniden geliyordu. Sayfa şimdiden bir kez istenir, kopya Yenile'ye basılana kadar tazelenir.
    try { if (navigator.serviceWorker && navigator.serviceWorker.controller) fetch(location.pathname + location.search, { credentials: 'same-origin' }).catch(() => {}); } catch (e) { /* önemsiz */ }
    if (LHD_NEWER.el) { LHD_NEWER.el.remove(); LHD_NEWER.el = null; }
    lhdNewerPaint();
  }).catch(() => {});
}
// Ortak ayarlar: entegrasyondan okunur, değişince bütün açık ekranlara gelir.
const STORE = window.__LEMUR_HOME_DASHBOARD_STORE || (window.__LEMUR_HOME_DASHBOARD_STORE = {
  data: null, conn: null, subs: [], loading: null, pending: 0,
  // v0.32: revs = her anahtarın (tabs, settings, estimates...) sunucudaki değişiklik sayacı; kayıt bu sayaçla gider, başka bir
  // ekran arada değiştirdiyse sunucu kaydı geri çevirir (conflict) ve güncel veri yeniden alınır. pk = kaydı süren anahtarlar.
  revs: null, pk: {},
  // ssn: sunucudan son gelen mevsim. settings kaydıyla gider: sayfa mevsime dokunmadıysa tabletin arada yaptığı yaz / kış kalır
  ssn: null,
  _ssnOf(d) { return d && lhdIsObj(d.settings) && typeof d.settings.season === 'string' ? d.settings.season : null; },
  load(hass) {
    if (this.data) return Promise.resolve(this.data);
    if (this.loading) return this.loading;
    this.conn = hass.connection;
    this.loading = lhdRetryMsg(this.conn, { type: 'lemur_home_dashboard/get' }).then((d) => {   // HA açılırken entegrasyon henüz yoksa bekleyip yeniden dener
      this.data = d;
      this.revs = d && lhdIsObj(d.revs) ? Object.assign({}, d.revs) : null;
      this.ssn = this._ssnOf(d);
      lhdVerCheck(this.conn);
      // kendi kaydımızın yankısı beklenirken gelen eski veri ekrandakini ezmesin
      // parts: yalnız değişen anahtar gelir (yaz / kış dokunuşu bütün tabloları her ekrana yollamasın); eski entegrasyon bunu tanımaz
      lhdLiveSub(this.conn, this.revs ? { type: 'lemur_home_dashboard/subscribe', parts: true } : { type: 'lemur_home_dashboard/subscribe' }, (msg) => {
        if (msg && msg.__part) {   // yalnız değişen anahtarlar
          if (!this.data) return;
          const P = msg.__part, R = lhdIsObj(msg.revs) ? msg.revs : {}, o = {};
          let any = false, miss = false;
          Object.keys(P).forEach((k) => { if (this.pk[k]) return; o[k] = P[k]; any = true; });   // kendi kaydı süren anahtar: yankı ya da çakışma, sunucu karar verir
          if (this.revs) Object.keys(R).forEach((k) => {
            if (this.pk[k]) return;
            // bu ekrana hiç gelmemiş bir değişiklik: sayaç alınırsa eldeki eski veri güncel sanılır ve kayıtla geri yazılırdı
            if (k !== 'season' && P[k] === undefined && R[k] !== (this.revs[k] || 0)) { miss = true; return; }
            this.revs[k] = R[k];
          });
          if (miss) this.refresh(true);
          if (!any) return;
          if (o.settings !== undefined) this.ssn = this._ssnOf(o);
          this.data = Object.assign({}, this.data, o);
          const d2 = this.data; this.subs.forEach((f) => f(d2)); return;
        }
        if (msg && msg.__fb) {   // bir lamba yedek yoldan kontrol edildi (src: twins.py)
          if (!this.data) return;
          this.data = Object.assign({}, this.data, { fallback: Object.assign({}, this.data.fallback, msg.__fb) });
          const d = this.data; this.subs.forEach((f) => f(d)); return;
        }
        if (msg && msg.__feed) {   // yalnız bir hayvanın besleme kaydı değişti
          if (!this.data) return;
          this.data = Object.assign({}, this.data, { feed: Object.assign({}, this.data.feed, msg.__feed) });
          const d = this.data; this.subs.forEach((f) => f(d)); return;
        }
        if (this.pending) return; this.data = msg; this.ssn = this._ssnOf(msg); if (msg && lhdIsObj(msg.revs)) this.revs = Object.assign({}, msg.revs); this.subs.forEach((f) => f(msg));
      }, () => {
        // bağlantı koparsa (HA yeniden başladı, tablet uyudu) dönüşte güncel ayarı al; o arada yapılan değişiklikler kaçmasın
        lhdVerCheck(this.conn);   // HA güncellemeyle yeniden başladıysa yeni sürüm uyarısı
        lhdRetryMsg(this.conn, { type: 'lemur_home_dashboard/get' }).then((n) => {
          if (n) this.revs = lhdIsObj(n.revs) ? Object.assign({}, n.revs) : null;   // HA yeniden başladıysa sayaçlar sıfırdan başlar
          if (n && !this.pending) { this.data = n; this.ssn = this._ssnOf(n); this.subs.forEach((f) => f(n)); }
        }).catch(() => {});
      });
      return d;
    }).catch((e) => { this.loading = null; throw e; });
    return this.loading;
  },
  set(key, value) {
    this.pending++; this.pk[key] = (this.pk[key] || 0) + 1;
    const done = () => { this.pending = Math.max(0, this.pending - 1); this.pk[key] = Math.max(0, (this.pk[key] || 0) - 1); };
    const msg = { type: 'lemur_home_dashboard/set', key: key, value: value };
    // sayaç gönderilir ve yerelde bir artar: art arda iki kendi kaydımız birbirine takılmaz
    if (this.revs) { msg.rev = this.revs[key] || 0; this.revs[key] = msg.rev + 1; }
    if (key === 'settings' && this.revs) msg.ssn = this.ssn;   // sayaç bilen (v0.32+) sunucu; ssn'yi v0.36 tanır
    return this.conn.sendMessagePromise(msg).then((r) => {
      done();
      // kayıt yoldayken gelen yaz / kış güncellemesi atlandı: mevsim, kaydın cevabındaki (sunucudaki) hâliyle alınır
      if (key === 'settings' && r && lhdIsObj(r.settings)) {
        const s = this._ssnOf(r); this.ssn = s;
        if (!this.pk[key] && this.data && this._ssnOf(this.data) !== s) {
          const st = Object.assign({}, this.data.settings);
          if (s === null) delete st.season; else st.season = s;
          this.data = Object.assign({}, this.data, { settings: st });
          const d = this.data; this.subs.forEach((f) => f(d));
        }
      }
      return r;
    }, (e) => {
      done();
      if (e && e.code === 'conflict') e.fresh = this.refresh();   // yönetim paneli bildirimini bu çizimden sonra yineler
      // geri çevrilen kayıt sunucuda sayacı artırmadı: yereldeki artış geri alınır (arada başka kayıt gitmediyse)
      else if (this.revs && msg.rev !== undefined && this.revs[key] === msg.rev + 1) this.revs[key] = msg.rev;
      throw e;
    });
  },
  // yedekten geri yükleme (v0.36.0b4): dosyadaki bütün anahtarlar tek mesajda. Entegrasyon hepsini ws_set'in kurallarıyla
  // denetler, biri bile geçmezse hiçbirini yazmaz; ekrandaki veri ancak kabul edilince değişir (sunucunun temizlediği hâliyle)
  restore(values) {
    const keys = Object.keys(values);
    this.pending++; keys.forEach((k) => { this.pk[k] = (this.pk[k] || 0) + 1; });
    const done = () => { this.pending = Math.max(0, this.pending - 1); keys.forEach((k) => { this.pk[k] = Math.max(0, (this.pk[k] || 0) - 1); }); };
    const msg = { type: 'lemur_home_dashboard/restore', data: values };
    if (this.revs) { msg.revs = {}; keys.forEach((k) => { msg.revs[k] = this.revs[k] || 0; }); }
    return this.conn.sendMessagePromise(msg).then((r) => {
      done();
      const o = {};
      keys.forEach((k) => { o[k] = r && r[k] !== undefined ? r[k] : values[k]; });
      if (this.revs && r && lhdIsObj(r.revs)) keys.concat(['feed']).forEach((k) => { if (r.revs[k] !== undefined) this.revs[k] = r.revs[k]; });
      if (o.settings !== undefined) this.ssn = this._ssnOf(o);
      if (r && lhdIsObj(r.feed)) o.feed = r.feed;   // hayvanlar değiştiyse sıradaki beslemeler yeniden hesaplandı
      this.data = Object.assign({}, this.data, o);
      const d = this.data; this.subs.forEach((f) => f(d));
      return r;
    }, (e) => {
      done();
      if (e && e.code === 'conflict') e.fresh = this.refresh();
      throw e;
    });
  },
  // sunucudaki güncel veriyi al (çakışmadan sonra): bütün ekranlar yeniden çizer
  refresh(soft) {   // soft: kendi kaydımız sürüyorsa dokunma
    return lhdRetryMsg(this.conn, { type: 'lemur_home_dashboard/get' }).then((n) => {
      if (n && !(soft && this.pending)) { this.data = n; this.ssn = this._ssnOf(n); this.revs = lhdIsObj(n.revs) ? Object.assign({}, n.revs) : null; this.subs.forEach((f) => f(n)); }
      return n;
    }).catch(() => null);
  },
  // Yaz/Kış: yönetici olmayan kullanıcı (evdeki tablet) da değiştirebilir. Ekran beklemeden hemen değişir.
  season(value) {
    if (this.data) {
      this.data = Object.assign({}, this.data, { settings: Object.assign({}, this.data.settings, { season: value }) });
      this.ssn = value;
      const d = this.data;
      this.subs.forEach((f) => f(d));
    }
    return this.conn ? this.conn.sendMessagePromise({ type: 'lemur_home_dashboard/season', season: value }) : Promise.resolve();
  },
  // Besleme kartı: "Besledim" (ve geri al). Her kullanıcı yapabilir; sonuç abonelikle bütün ekranlara gelir.
  feed(pet, undo) { return this.conn ? this.conn.sendMessagePromise({ type: 'lemur_home_dashboard/feed', pet: pet, undo: !!undo }).catch(() => null) : Promise.resolve(); },   // bir dakikadan kısa sürede ikinci besleme sayılmaz (too_soon)
  onChange(f) { this.subs.push(f); return () => { this.subs = this.subs.filter((x) => x !== f); }; }
});
// Panonun ayarları. Otomatik kur önizlemesi (hayali ev) çizilirken kısa süre kendi seçimleriyle değiştirilir (LP_OVR.s)
const LP_OVR = { s: null };
const LP_PROF = { id: null };
const LP_PROF_KEYS = ['canvas', 'kiosk', 'bg', 'background', 'theme_name', 'icon_style', 'icon_tint', 'icon_tint_light', 'live_icons', 'scene_form', 'act_live', 'nav_live', 'en_live',
  'climate_style', 'nav', 'header', 'bright', 'hold', 'lec_nav', 'lec_hold', 'lightpop', 'phone'];
const lpProfHas = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function lpProfile(data, id) {
  const profiles = data && data.profiles;
  if (typeof id !== 'string' || !/^[a-z0-9_-]{1,40}$/.test(id) || !lhdIsObj(profiles) || !lpProfHas(profiles, id)) return null;
  const p = profiles[id];
  return lhdIsObj(p) && typeof p.name === 'string' ? p : null;
}
function lpProfIds(data) { return Object.keys((data && data.profiles) || {}).filter((id) => lpProfile(data, id)); }
const lpDvId = (x) => (typeof x === 'string' ? x : x && typeof x.entity === 'string' ? x.entity : '');
// profilden duvar ekranının ayarı; duvar ekranı değilse null
function lpDvCfg(p) {
  const w = p && lhdIsObj(p.wall) ? p.wall : null; if (!w) return null;
  const T = Array.isArray(p.tabs) ? p.tabs[0] : null, S = T && Array.isArray(T.sections) ? T.sections[0] : null;
  return { name: p.name, per: [1, 2, 4, 6].indexOf(w.per) >= 0 ? w.per : 4, live: w.live === 'off' ? 'off' : 'all', sleep: w.sleep !== false, shape: ['sq', 'wide', 'tall'].indexOf(w.shape) >= 0 ? w.shape : 'sq',
    items: ((S && S.entities) || []).filter((x) => lpDvId(x)) };
}
const lpDvIs = (data, id) => !!lpDvCfg(lpProfile(data, id));
const lpProfSubkeys = (k, v) => Object.keys(v).filter((x) => x !== '__proto__' && !(k === 'header' && x === 'weather_entity'));
function lpProfMerge(base, over) {
  if (!lhdIsObj(over)) return base;
  let out = base;
  LP_PROF_KEYS.forEach((k) => {
    if (!lpProfHas(over, k)) return;
    let v = over[k];
    if (k !== 'phone' && lhdIsObj(v)) {
      const keys = lpProfSubkeys(k, v);
      if (!keys.length) return;
      const o = lhdIsObj(base[k]) ? Object.assign({}, base[k]) : {};
      keys.forEach((x) => { o[x] = v[x]; });
      v = o;
    }
    if (out === base) out = Object.assign({}, base);
    out[k] = v;
  });
  return out;
}
// Bağlı profilin telefon düzeni ana sekmelerle birlikte değişir.
const LP_PROF_PHONE_LAYOUT = ['tabs', 'secs', 'order'];
function lpProfPhoneStyle(phone) {
  if (!lhdIsObj(phone) || !LP_PROF_PHONE_LAYOUT.some((k) => lpProfHas(phone, k))) return phone;
  const style = Object.assign({}, phone);
  LP_PROF_PHONE_LAYOUT.forEach((k) => { delete style[k]; });
  return style;
}
let lpProfMemo = null;
function lpProfSettings(data, id) {
  const s = data && data.settings, p = data && data.profiles;
  if (lpProfMemo && lpProfMemo.s === s && lpProfMemo.p === p && lpProfMemo.id === id) return lpProfMemo.v;
  const profile = lpProfile(data, id), over = profile && profile.settings;
  const v = lpProfMerge(s || {}, over);
  if (lhdIsObj(over) && lpProfHas(over, 'phone') && !Array.isArray(profile.tabs)) {
    const base = (s || {}).phone, phone = lpProfPhoneStyle(v.phone);
    if (lhdIsObj(base) && LP_PROF_PHONE_LAYOUT.some((k) => lpProfHas(base, k))) {
      v.phone = Object.assign({}, lhdIsObj(phone) ? phone : null);
      LP_PROF_PHONE_LAYOUT.forEach((k) => { if (lpProfHas(base, k)) v.phone[k] = base[k]; });
    } else v.phone = phone;
  }
  lpProfMemo = { s: s, p: p, id: id, v: v };
  return v;
}
function lpProfTabs(data, id) {
  const p = lpProfile(data, id);
  return p && Array.isArray(p.tabs) ? p.tabs : (data && data.tabs) || null;
}
function lpProfOwnTabs(data, id) { const p = lpProfile(data, id); return !!p && Array.isArray(p.tabs); }

// Ayarlar JSON olarak saklanır; nesnede anahtar sırası değişse de değer aynıdır.
function lpProfEqual(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => lpProfHas(b, k) && lpProfEqual(a[k], b[k]));
}
function lpProfSplit(base, merged, over, linked) {
  const b = Object.assign({}, merged), o = {};
  LP_PROF_KEYS.concat(['season']).forEach((k) => {
    if (lpProfHas(base, k)) b[k] = base[k]; else delete b[k];
    if (k === 'season' || !lpProfHas(merged, k)) return;
    const v = merged[k], a = base[k];
    if (k !== 'phone' && k !== 'bg' && lhdIsObj(v)) {   // zemin bütün saklanır: yalnız farkı saklanınca anada zemin türü değişince profilin zemini yanlış türle okunuyordu
      const prev = lhdIsObj(a) ? a : {}, diff = {};
      lpProfSubkeys(k, v).forEach((x) => { if (!lpProfEqual(v[x], prev[x])) diff[x] = v[x]; });
      if (Object.keys(diff).length) o[k] = diff;
      if (k === 'header' && v.weather_entity !== prev.weather_entity) {
        b.header = Object.assign({}, prev);
        if (lpProfHas(v, 'weather_entity')) b.header.weather_entity = v.weather_entity;
        else delete b.header.weather_entity;
      }
    } else if (k === 'phone' && linked) {
      const phone = lpProfPhoneStyle(v);
      const prev = lpProfPhoneStyle(a);
      if (!lpProfEqual(phone, prev === undefined ? {} : prev)) o.phone = phone;
    } else if (!lpProfEqual(v, a)) o[k] = v;
  });
  return { base: lpProfEqual(b, base) ? base : b, over: lpProfEqual(o, over) ? over : o };
}
function lpAllTabs(data) {
  const tabs = data && Array.isArray(data.tabs) ? data.tabs.slice() : [];
  const profiles = data && data.profiles;
  if (lhdIsObj(profiles)) Object.keys(profiles).forEach((id) => {
    if (lpProfOwnTabs(data, id)) tabs.push.apply(tabs, profiles[id].tabs);
  });
  return tabs;
}
function lpSettings() { return LP_OVR.s || (STORE.data ? lpProfSettings(STORE.data, LP_PROF.id) : {}); }
// Telefona özel görünüm (v0.22): settings.phone.style içindeki anahtarlar telefonda genel ayarların yerine geçer
const LP_PH_STYLE = ['icon_style', 'icon_tint', 'icon_tint_light', 'climate_style', 'bg', 'background'];
function lpPhoneMerge(s) {
  const st = s && lhdIsObj(s.phone) && lhdIsObj(s.phone.style) ? s.phone.style : null;
  if (!st || !Object.keys(st).length) return s;
  const o = Object.assign({}, s);
  LP_PH_STYLE.forEach((k) => { if (st[k] !== undefined && st[k] !== null) o[k] = st[k]; });
  return o;
}
