// lemur-home-dashboard-card: bir sekmeyi baştan sona çizer (üst şerit + kolonlar).
// Görünüm referans tablet panosuyla birebir (ölçüler base.css'te).
// Çizim iki aşamalı: iskelet sekme ya da ayar değişince bir kez kurulur (_build), durum değişince sadece karolar güncellenir (_update).
// Böylece gömülü kartların (iklim, süpürge) halesi ve karoların efekt animasyonu her durum değişiminde baştan başlamaz.
// Eski Safari (iOS 12) için ?. ve ?? yok, pointer event yok (touch + mouse).
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// yazı yalnız değiştiyse yazılır: aynı yazıyı yeniden yazmak da yerleşimi baştan hesaplatır (parlaklık güncellemesi başına bir yerleşim, v0.33)
const lpTxt = (el, s) => { if (el && el.textContent !== s) el.textContent = s; };
const LP_TAB_SENSORS = ['temperature_sensor', 'humidity_sensor', 'presence_sensor'];
function lpTabSensors(tab) {
  // sıcaklık ve nem: ışık karosundaki watt rozeti gibi sağ üst köşede küçük rozet (simge ve ad yerinden oynamaz);
  // varlık: simgenin arkasında yavaşça nefes alan hâle
  const values = LP_TAB_SENSORS.slice(0, 2).map((k, i) => typeof tab[k] === 'string' && tab[k] ? '<span class="nts" data-nav-sensor="' + esc(tab[k]) + '" data-nk="' + (i ? 'h' : 't') + '"><span class="ntval">—</span></span>' : '').join('');
  const presence = typeof tab.presence_sensor === 'string' && tab.presence_sensor ? '<div class="ntpresence" data-nav-sensor="' + esc(tab.presence_sensor) + '" data-presence role="img" aria-label="—"></div>' : '';
  return (values ? '<div class="ntstats">' + values + '</div>' : '') + presence;
}
// rozet yazısı: sıcaklık "24,8°" (bir ondalık, tam sayıysa "26°", birim yok), nem "%48" (İngilizcede "48%"); sayı değilse çizgi
function lpTabSensorText(st, kind, lang) {
  if (!st || st.state === 'unavailable' || st.state === 'unknown') return '—';
  const v = parseFloat(st.state); if (!isFinite(v)) return '—';
  if (kind === 'h') return lang === 'tr' ? '%' + Math.round(v) : Math.round(v) + '%';
  const r = Math.round(v * 10) / 10, s = r === Math.round(r) ? String(r) : r.toFixed(1);
  return (lang === 'tr' ? s.replace('.', ',') : s) + '°';
}
const LP_HOLD_MS = 400;

// Dokun / basılı tut. Parmak kayarsa (kaydırma) hiçbir şey yapmaz.
// açık panolar (pencere açılınca animasyonları durdurmak için)
const LP_CARDS = window.__LEMUR_HD_CARDS || (window.__LEMUR_HD_CARDS = []);
// Pencere açıkken alttaki panoların sonsuz animasyonları durur (iklim kartlarının parlaması, efekt çerçeveleri): arkada
// bulanık görünen şey için her karede boyama yapılmasın, pencerenin içi akıcı kalsın. Kapanınca devam eder (v0.33).
function lpPauseUnder(on) {
  LP_CARDS.forEach((c) => {
    const R = c.shadowRoot, w = R && R.querySelector('.wrap'); if (!w) return;
    w.classList.toggle('paused', !!on);
    Array.prototype.forEach.call(w.querySelectorAll('*'), (e) => {   // gömülü kartlar (kendi gölge kökleri)
      const sr = e.shadowRoot; if (!sr) return;
      const old = sr.querySelector('style[data-lhd-pause]');
      if (on && !old) { const st = document.createElement('style'); st.setAttribute('data-lhd-pause', ''); st.textContent = '*, *::before, *::after { animation-play-state: paused !important; }'; sr.appendChild(st); }
      if (!on && old) sr.removeChild(old);
    });
  });
}
// dokunulan düğme hemen seçili görünür (kardeşlerinden seçili işareti kalkar); asıl geçiş bir kare sonra yapılır
function lpSelNow(R, b) {
  const p = b.parentNode; if (!p) return;
  Array.prototype.forEach.call(p.children, (x) => { if (x !== b && x.classList.contains('sel') && !x.hasAttribute('data-navfx')) x.classList.remove('sel'); });
  b.classList.add('sel');
}
function lpNextFrame(f) { if (window.requestAnimationFrame) requestAnimationFrame(() => setTimeout(f, 0)); else setTimeout(f, 16); }
// Basılan parça dokunuş sürerken yerinden sökülürse (saniyede bir değişen kart yeniden yazılır) touchend öğeye ulaşmaz: dokunuş basılı
// tutma sayılıyor, sonraki dokunuş yutuluyordu. Olaylar o zaman sökülen parçadan dinlenir
function lpTouchKeep(el, e, H) {
  const q = e.target, K = Object.keys(H);
  const f = (x) => { if (!el.contains(q)) H[x.type](x); if (x.type !== 'touchmove' && !(x.targetTouches && x.targetTouches.length)) K.forEach((n) => q.removeEventListener(n, f)); };
  K.forEach((n) => q.addEventListener(n, f, { passive: false }));
}
function lpPress(el, tap, hold) {
  let timer = null, held = false, moved = false, sx = 0, sy = 0, touched = 0;   // son dokunuşun zamanı: ardından gelen taklit fare olayları yok sayılır
  // dn: bu öğede basıldı; tid: basan parmak. Ekranda duran ikinci parmak sayılmaz (iki parmakla dokunuş iki komut gönderiyordu),
  // başka öğede basılıp burada bırakılan fare de
  let dn = false, tid;
  const own = (L) => { for (let i = 0; L && i < L.length; i++) if (L[i].identifier === tid) return L[i]; return null; };
  const start = (x, y) => {
    dn = true; held = false; moved = false; sx = x; sy = y; clearTimeout(timer);
    el.classList.add('down');
    if (hold) timer = setTimeout(() => { held = true; el.classList.remove('down'); hold(); }, LP_HOLD_MS);
  };
  const cancel = () => { moved = true; clearTimeout(timer); el.classList.remove('down'); };
  const end = () => { const ok = dn && !held && !moved; dn = false; clearTimeout(timer); el.classList.remove('down'); if (ok) tap(); };
  el.addEventListener('touchstart', (e) => { touched = Date.now(); if (dn && own(e.touches)) return; const p = (e.changedTouches && e.changedTouches[0]) || e.touches[0]; tid = p.identifier; start(p.clientX, p.clientY); if (e.target && e.target !== el) lpTouchKeep(el, e, T); }, { passive: true });
  const T = {
    touchmove: (e) => { const p = own(e.touches); if (!p) return; if (Math.abs(p.clientX - sx) > 10 || Math.abs(p.clientY - sy) > 10) cancel(); },
    touchend: (e) => { if (e.cancelable) e.preventDefault(); if (e.changedTouches && !own(e.changedTouches)) return; end(); },
    touchcancel: () => { dn = false; cancel(); }   // sayfa kaymaya başladı: basış bitti
  };
  Object.keys(T).forEach((n) => el.addEventListener(n, T[n], { passive: n === 'touchmove' }));
  const tch = () => Date.now() - touched < 800;   // dokunmatik + fareli cihazda fare dokunuştan sonra da çalışsın (v0.35.2)
  el.addEventListener('mousedown', (e) => { if (tch() || e.button !== 0) return; start(e.clientX, e.clientY); });
  el.addEventListener('mouseup', () => { if (tch()) return; end(); });
  el.addEventListener('mouseleave', () => { if (!tch()) cancel(); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
// Kaydırmalı çubuk: dokun aç/kapat, sağa-sola kaydır değer (parlaklık, perde konumu, fan hızı), basılı tut pencere.
// Kaydırma parmağın başladığı yerden göreli (dokununca değer zıplamaz). Dikey hareket sayfayı kaydırır.
// o: { tap, hold, can() → kaydırılabilir mi, start() → şu anki değer 0-100, move(v), end() }
function lpSlide(el, o) {
  let timer = null, held = false, mode = null, sx = 0, sy = 0, sv = 0, w = 1, touched = 0, dn = false, tid;   // dn, tid: lpPress'teki gibi
  const own = (L) => { for (let i = 0; L && i < L.length; i++) if (L[i].identifier === tid) return L[i]; return null; };
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const begin = (x, y) => {
    dn = true; held = false; mode = null; sx = x; sy = y; clearTimeout(timer);
    el.classList.add('down');
    timer = setTimeout(() => { if (mode) return; held = true; el.classList.remove('down'); o.hold(); }, LP_HOLD_MS);
  };
  const move = (x, y, e) => {
    const dx = x - sx, dy = y - sy;
    if (!mode && !held) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) && o.can()) {
        mode = 'drag'; clearTimeout(timer); el.classList.remove('down'); el.classList.add('drag');
        sv = o.start(); w = el.getBoundingClientRect().width || 1; sx = x;
      } else if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { mode = 'scroll'; clearTimeout(timer); el.classList.remove('down'); }
    }
    if (mode === 'drag') { if (e && e.cancelable) e.preventDefault(); o.move(clamp(sv + (x - sx) / w * 100)); }
  };
  const end = () => {
    if (!dn) return;
    dn = false; clearTimeout(timer); el.classList.remove('down');
    if (mode === 'drag') { el.classList.remove('drag'); o.end(); } else if (!held && !mode) o.tap();
    mode = null;
  };
  el.addEventListener('touchstart', (e) => { touched = Date.now(); if (dn && own(e.touches)) return; const p = (e.changedTouches && e.changedTouches[0]) || e.touches[0]; tid = p.identifier; begin(p.clientX, p.clientY); if (e.target && e.target !== el) lpTouchKeep(el, e, T); }, { passive: true });
  const T = {
    touchmove: (e) => { const p = own(e.touches); if (p) move(p.clientX, p.clientY, e); },
    touchend: (e) => { if (e.cancelable) e.preventDefault(); if (e.changedTouches && !own(e.changedTouches)) return; end(); },
    touchcancel: () => { dn = false; clearTimeout(timer); el.classList.remove('down'); if (mode === 'drag') { el.classList.remove('drag'); o.end(); } mode = 'scroll'; }
  };
  Object.keys(T).forEach((n) => el.addEventListener(n, T[n], { passive: false }));
  el.addEventListener('mousedown', (e) => {
    if (Date.now() - touched < 800 || e.button !== 0) return;
    begin(e.clientX, e.clientY);
    const mm = (ev) => move(ev.clientX, ev.clientY, ev);
    const mu = () => { document.removeEventListener('mousemove', mm, true); document.removeEventListener('mouseup', mu, true); end(); };
    document.addEventListener('mousemove', mm, true); document.addEventListener('mouseup', mu, true);
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
// Çubuğun kaydırdığı değer (0-100): ışıkta parlaklık, perdede konum, fanda hız. Kaydırılamayan cihazda null.
function lpBarCan(st) {
  if (!st) return false;
  const d = st.entity_id.split('.')[0], a = st.attributes || {};
  if (d === 'light') { const m = a.supported_color_modes || []; return !(m.length && m.every((x) => x === 'onoff')); }
  if (d === 'cover') return typeof a.current_position === 'number';
  if (d === 'fan') return typeof a.percentage === 'number' || ((a.supported_features || 0) & 1) === 1;
  return false;
}
function lpBarVal(st) {
  const d = st.entity_id.split('.')[0], a = st.attributes || {};
  if (d === 'cover') return typeof a.current_position === 'number' ? a.current_position : (st.state === 'open' ? 100 : 0);
  if (st.state !== 'on') return 0;
  if (d === 'light' && typeof a.brightness === 'number') return Math.max(1, Math.round(a.brightness / 2.55));
  if (d === 'fan' && typeof a.percentage === 'number') return a.percentage;
  return d === 'light' ? lpBriLast(st) : 100;
}
// parlaklığını bildirmeyen yanan ışık (Home Assistant yeni başladı, ışık yalnız "açık" dedi): panodan gönderilen ya da en son bilinen değer.
// %100 sayılıyordu: kaydırıcı %45'e çekilip bırakılınca 3 sn sonra %100'e zıplıyordu
function lpBriLast(st) {
  const m = lpOptMem()[st.entity_id];
  return m && m.brightness > 0 ? Math.min(100, Math.max(1, Math.round(m.brightness / 2.55))) : 100;
}
function lpBriSent(h, id, pct) {
  const st = h && h.states[id]; if (!st || h.lhdDemo || !(pct > 0) || typeof (st.attributes || {}).brightness === 'number') return;
  lpOptMem()[id] = Object.assign({}, lpOptMem()[id], { brightness: Math.round(pct * 2.55) }); lpOptSave();
}
function lpBarSet(h, id, v) {
  const d = id.split('.')[0];
  if (d === 'light') lpBriSent(h, id, v);
  if (d === 'light') return v > 0 ? h.callService('light', 'turn_on', { entity_id: id, brightness_pct: v }) : h.callService('light', 'turn_off', { entity_id: id });
  if (d === 'cover') return h.callService('cover', 'set_cover_position', { entity_id: id, position: v });
  if (d === 'fan') return v > 0 ? h.callService('fan', 'set_percentage', { entity_id: id, percentage: v }) : h.callService('fan', 'turn_off', { entity_id: id });
}
const LP_BAR_COLOR = '#F0A93B';
// bu panonun (profilin) sekmelerinde sanal enerji değeri kullanılan bir öğe var mı (sekmeler değişince yeniden bakılır)
function lpEnVirtUsed(profile = LP_PROF.id) {
  const d = STORE.data; if (!d) return false;
  const T = lpProfTabs(d, profile);
  if (LP_EN.vu && LP_EN.vu.t === T) return LP_EN.vu.v;
  const v = JSON.stringify(T || []).indexOf('sensor.lhdx_') >= 0;
  LP_EN.vu = { t: T, v: v }; return v;
}
// enerji kartı olan ilk sekmeye git; başka bir profilin sekmesi bu panoda açılamaz
function lpEnGoTab(profile = LP_PROF.id) {
  const d = STORE.data, T = new Set(lpProfTabs(d, profile) || []);
  const tab = lpAllTabs(d).find((x) => T.has(x) && (x.sections || []).some((s) => s.type === 'energy'));
  if (!tab) return false;
  const seg = location.pathname.split('/').filter((x) => x), base = '/' + (seg[0] || 'lemur-home-dashboard');
  history.pushState(null, '', base + '/' + tab.id);
  const ev = new Event('location-changed', { bubbles: true, composed: true }); ev.detail = { replace: false }; window.dispatchEvent(ev);
  return true;
}
// enerji değerine (sensor.lhd_ev_*, sensor.lhd_oda_*, sanal sensor.lhdx_*) dokununca panonun kendi penceresi: anlık güç → cihazların şu anki
// listesi, tüketim / tutar → Analiz; kategori gücü (sensor.lhd_kat_*_power) → o kategorinin penceresi. HA'nın penceresi açılmaz. Enerji verisi henüz
// yoksa gelince açılır; 8 sn içinde gelmezse Enerji sekmesi, o da yoksa son çare HA'nın penceresi (sanal değerde hiçbir şey). Önizlemede
// (demo, düzenleme) sekme değişmez, HA'nın penceresi açılmaz. Kart sayfadan çıktıysa (sekme değişti) hiçbir şey yapılmaz
const lpEnKatCat = (id) => { const m = typeof id === 'string' ? /^sensor\.lhd_kat_(.+)_power$/.exec(id) : null; return m ? 'sensor.lhd_kat_' + m[1] + '_energy' : null; };
function lpEnValView(id) { const kc = lpEnKatCat(id); return kc ? { k: 'cat', id: kc } : /_power$/.test(id) || id === 'sensor.lhdx_olcmeyen' ? { k: 'cat', id: '__all' } : { k: 'ana', show: null }; }
function lpEnValOpen(card, id) {
  const V = lpEnValView(id), ok = () => !!lpEnGet(card._hass, card._lang);
  const open = () => {
    if (card.isConnected === false) return;
    const M = lpEnGet(card._hass, card._lang), cf = card._config || {};
    // kategori modelde yoksa (silindi) bütün cihazların listesi
    if (M && typeof card._enOpen === 'function') { card._enOpen(V.k === 'cat' && V.id !== '__all' && !(M.cats || []).some((c) => c.id === V.id) ? { k: 'cat', id: '__all' } : V); return; }
    if (cf.demo || cf.edit) return;
    if (!lpEnGoTab(cf.profile || null) && !lpEnIsVirt(id)) lpFire(card, 'hass-more-info', { entityId: id });
  };
  if (ok() || typeof lpEnSub !== 'function') { open(); return; }
  let fin = false; const un = lpEnSub(() => { if (fin || !ok()) return; fin = true; un(); open(); });
  setTimeout(() => { if (fin) return; fin = true; un(); open(); }, 8000);
}
// bir öğenin hatası (cihazın bozuk özniteliği) panonun geri kalanını durdurmasın; aynı hata günlüğe (errlog.js) bir kez yazılır
const LP_OOPS = {};
function lpOops(e) { const m = String((e && e.message) || e); if (LP_OOPS[m]) return; LP_OOPS[m] = 1; setTimeout(() => { throw e; }, 0); }
const lpTry = (f) => (x, i) => { try { return f(x, i); } catch (e) { lpOops(e); return ''; } };
function lpFire(node, type, detail) {
  if (type === 'hass-more-info' && detail && lpEnIsVirt(detail.entityId)) { lpEnGoTab(node._config ? node._config.profile || null : undefined); return; }   // sanal enerji değeri: Enerji sekmesine git
  const ev = new Event(type, { bubbles: true, composed: true });
  ev.detail = detail;
  node.dispatchEvent(ev);
}
// Kolon genişlikleri: sayı dizisi (oran, ör. [56, 17, 25.5]); eski kayıtlarda "56%" metni de olabilir.
const LP_DEFAULT_COLS = [56, 17, 25.5];
// Kolon içi sütun sayısı (1-3); genişlik kolondan eşit paylaşılır, ayrıca ayarlanmaz.
function lpSplits(tab, n) {
  const sp = (tab && tab.splits) || [];
  const out = [];
  for (let i = 0; i < n; i++) { const v = parseInt(sp[i], 10); out.push(v >= 1 && v <= 3 ? v : 1); }
  return out;
}
function lpWeights(tab) {
  const c = (tab && tab.columns && tab.columns.length) ? tab.columns : LP_DEFAULT_COLS;
  return c.map((x) => { const v = parseFloat(typeof x === 'object' && x ? x.w : x); return v > 0 ? v : 10; });
}
// ---- serbest ızgara (tab.layout === 'grid'): bölümler 12 sütunluk ızgarada {x, y, w, h}; dikey ekranda 6 sütun ----
// s.g geniş ekranın yeri, s.gm dikey ekranınki (tab.gm_own: elle düzenlendi, yoksa geniş düzenden türetilir).
// tab.gfit: false ise satır yüksekliği sabit (tab.growh px) ve sayfa kayar; yoksa düzen ekranı doldurur (tab.grows satır).
const LP_GMIN = { halo: [3, 4], cats: [3, 3], flow: [3, 4], top: [3, 3], week: [3, 3], day: [3, 3], battery: [2, 2], tariff: [3, 3], meter: [3, 3], tips: [3, 2], standby: [2, 2] };
function lpGMin(s, C) {
  const e = (s.entities || [])[0], k = s.type === 'energy' && e && typeof e === 'object' ? e.energy : null, m = LP_GMIN[k] || [2, 2];
  return C === 6 ? [Math.max(2, Math.ceil(m[0] / 2) + (m[0] > 2 ? 1 : 0)), m[1]] : m;
}
const lpGHit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
// çakışanları aşağı iter, sonra boşlukları yukarı toplar; taşınan (moved) yerinde kalır
function lpGSettle(L, moved, C) {
  L.forEach((o) => { o.w = Math.max(1, Math.min(C, o.w)); o.x = Math.max(0, Math.min(C - o.w, o.x)); o.y = Math.max(0, o.y); o.h = Math.max(1, o.h); });
  const ord = L.slice().sort((a, b) => (a.id === moved ? -1 : b.id === moved ? 1 : 0) || a.y - b.y || a.x - b.x), done = [];
  ord.forEach((o) => { while (done.some((p) => lpGHit(p, o))) o.y++; done.push(o); });
  const by = L.slice().sort((a, b) => a.y - b.y || a.x - b.x), put = [];
  by.forEach((o) => { if (o.id !== moved) while (o.y > 0) { o.y--; if (put.some((p) => lpGHit(p, o))) { o.y++; break; } } put.push(o); });
  return L;
}
// sütunlu düzenden ızgaraya: kolon genişlikleri 12'ye, aynı kolondaki kutular grow oranında 12 satıra bölünür
function lpGridFromCols(T) {
  const W = lpWeights(T), sum = W.reduce((a, b) => a + b, 0) || 1, n = W.length, xs = [], ws = []; let acc = 0;
  W.forEach((w, i) => { const x0 = Math.round(acc / sum * 12), x1 = i === n - 1 ? 12 : Math.round((acc + w) / sum * 12); xs.push(x0); ws.push(Math.max(1, x1 - x0)); acc += w; });
  const by = W.map(() => []); (T.sections || []).forEach((s) => by[Math.max(0, Math.min(n - 1, s.col || 0))].push(s));
  by.forEach((L, i) => { const g = L.reduce((a, s) => a + (parseFloat(s.grow) > 0 ? parseFloat(s.grow) : 1), 0) || 1; let y = 0; L.forEach((s, k) => { const h = k === L.length - 1 ? Math.max(2, 12 - y) : Math.max(2, Math.round((parseFloat(s.grow) > 0 ? parseFloat(s.grow) : 1) / g * 12)); s.g = { x: xs[i], y: y, w: ws[i], h: h }; y += h; }); });
  return T;
}
// boşlukları kapat: her kutu önce sağa, sonra en alt satıra kadar aşağı uzar (yalnız boş hücrelere)
function lpGFill(L, C, rows) {
  const ord = L.slice().sort((a, b) => a.y - b.y || a.x - b.x), free = (o, c) => !L.some((p) => p !== o && lpGHit(p, c));
  ord.forEach((o) => { while (o.x + o.w < C && free(o, { x: o.x, y: o.y, w: o.w + 1, h: o.h })) o.w++; });
  ord.forEach((o) => { while (o.y + o.h < rows && free(o, { x: o.x, y: o.y, w: o.w, h: o.h + 1 })) o.h++; });
  return L;
}
// ızgaranın sütun sayısı: kart dikeyse 6, değilse 12 (tab._gn önizlemede zorlar)
function lpGridC(el, tab) {
  const lh = parseFloat(getComputedStyle(el).getPropertyValue('--lp-h')) || window.innerHeight, ow = el.offsetWidth || window.innerWidth;
  return tab._gn === 6 || (tab._gn !== 12 && ow < lh * 0.95) ? 6 : 12;
}
// bölümlerin yerleri: { id: {x, y, w, h} }
function lpGridPos(T, C, ids) {
  const S = (T.sections || []).filter((s) => !ids || ids.indexOf(s.id) >= 0), out = {};
  // yeri olmayan (yeni eklenen) bölüm en alta, kartın en küçüğünden küçük olmayan 4×4 ile girer
  const wide = S.map((s) => { const g = s.g || {}, m = lpGMin(s, 12); return { id: s.id, s: s, x: +g.x || 0, y: g.y === undefined ? 999 : +g.y || 0, w: +g.w || Math.max(4, m[0]), h: +g.h || Math.max(4, m[1]) }; });
  if (C === 12) { lpGSettle(wide, null, 12); wide.forEach((o) => { out[o.id] = { x: o.x, y: o.y, w: o.w, h: o.h }; }); return out; }
  if (T.gm_own && S.every((s) => s.gm)) { const L = S.map((s) => ({ id: s.id, x: +s.gm.x || 0, y: +s.gm.y || 0, w: +s.gm.w || 3, h: +s.gm.h || 4 })); lpGSettle(L, null, C); L.forEach((o) => { out[o.id] = o; }); return out; }
  // dikey: geniş düzenin okuma sırasıyla, genişlik yarıya (en az kartın en küçüğü), boş ilk yere
  const put = [];
  wide.sort((a, b) => a.y - b.y || a.x - b.x).forEach((o) => {
    const m = lpGMin(o.s, C), w = Math.max(m[0], Math.min(C, Math.round(o.w / 2) || 1)), h = Math.max(m[1], o.h);
    let y = 0, x = 0, ok = false;
    for (y = 0; !ok && y < 400; y++) for (x = 0; x <= C - w; x++) { const c = { x: x, y: y, w: w, h: h }; if (!put.some((p) => lpGHit(p, c))) { ok = true; break; } }
    const c = { id: o.id, x: x, y: y - 1, w: w, h: h }; put.push(c); out[o.id] = c;
  });
  return out;
}
const lpEnt = (x) => (typeof x === 'string' ? { entity: x } : (x && x.entity ? x : null));
// Gömülü kart (Halo) tanımlı mı? customElements.get'e güvenilmez (kayıt defteri değişmiş olabilir), öğeyi oluşturup bakıyoruz.
const LP_HAS = {};
function lpHas(tag) {
  if (LP_HAS[tag]) return true;
  try { const el = document.createElement(tag); if (typeof el.setConfig === 'function') LP_HAS[tag] = true; } catch (e) {}
  return !!LP_HAS[tag];
}
const lpItem = (x) => (typeof x === 'string' ? { entity: x } : (x && (x.entity || x.name) ? x : null));
// karoda "açık" sayılan durumlar (ışık, priz, perde açık, medya çalıyor...)
const LP_ON = ['on', 'open', 'opening', 'closing', 'playing', 'cleaning'];
// Anında tepki: aç/kapat'a dokununca karo cihazın cevabını beklemeden yeni durumda çizilir.
// Işığın son rengi ve parlaklığı bu tarayıcıda hatırlanır (lhd-light-mem); açarken karo o renkte yanar.
// Gerçek durum gelince (ya da 5 sn içinde gelmezse) karo gerçeğe göre yeniden çizilir; başka yerden değiştiyse gerçek olan kalır.
const LP_OPT = window.__LEMUR_HD_OPT || (window.__LEMUR_HD_OPT = { mem: null, pend: {}, t: null });
const LP_OPT_DOMAINS = ['light', 'switch', 'input_boolean', 'fan'];
const LP_NOTOG = ['lock', 'alarm_control_panel', 'water_heater', 'lawn_mower'];   // homeassistant.toggle'ın atladığı alanlar (toggle / turn_on servisi yok)
const LP_OPT_MS = 5000;
function lpOptMem() {
  if (!LP_OPT.mem) {
    let m = null; try { m = JSON.parse(localStorage.getItem('lhd-light-mem') || 'null'); } catch (e) {}
    LP_OPT.mem = m && typeof m === 'object' && !Array.isArray(m) ? m : {};
  }
  return LP_OPT.mem;
}
// yanan ışığın rengini ve parlaklığını hatırla (değiştiyse kaydet; yazma 2 sn toplanır)
function lpOptRemember(st) {
  if (!st || st.state !== 'on' || st.entity_id.indexOf('light.') !== 0) return;
  const a = st.attributes || {}, o = {};
  if (Array.isArray(a.rgb_color) && a.rgb_color.length >= 3) o.rgb_color = a.rgb_color.slice(0, 3);
  if (typeof a.brightness === 'number') o.brightness = a.brightness;
  if (typeof a.color_mode === 'string') o.color_mode = a.color_mode;
  const M = lpOptMem(), id = st.entity_id;
  // renk ve parlaklığını henüz bildirmeyen ışık bilineni silmesin
  if (M[id] && (a.color_mode === 'unknown' || !a.color_mode)) ['rgb_color', 'brightness', 'color_mode'].forEach((k) => { if (M[id][k] !== undefined && (o[k] === undefined || k === 'color_mode')) o[k] = M[id][k]; });
  if (M[id] && JSON.stringify(M[id]) === JSON.stringify(o)) return;
  M[id] = o; lpOptSave();
}
function lpOptSave() {
  clearTimeout(LP_OPT.t);
  LP_OPT.t = setTimeout(() => { try { localStorage.setItem('lhd-light-mem', JSON.stringify(lpOptMem())); } catch (e) {} }, 2000);
}
// dokunuşta beklenen durumu hazırla; aç/kapat edilebilen bir cihaz değilse false
function lpOptToggle(h, id) {
  const st = h && h.states[id], d = String(id).split('.')[0];
  if (!st || LP_OPT_DOMAINS.indexOf(d) < 0 || (st.state !== 'on' && st.state !== 'off')) return false;
  const on = st.state === 'off', a = Object.assign({}, st.attributes);
  if (d === 'light') {
    if (on) Object.assign(a, lpOptMem()[id] || {});
    else ['rgb_color', 'brightness', 'hs_color', 'xy_color', 'rgbw_color', 'rgbww_color', 'color_temp', 'color_temp_kelvin', 'effect'].forEach((k) => { delete a[k]; });
  }
  LP_OPT.pend[id] = { from: st, st: Object.assign({}, st, { state: on ? 'on' : 'off', attributes: a }), until: Date.now() + LP_OPT_MS };
  return true;
}
// yedek kontrol (twins.py): lambanın yedeği ve son 30 dakikada yedek yolun kullanıldığı zaman
const lpTwinOf = (id) => { const T = STORE.data && STORE.data.twins; const r = T && T[id]; return r && typeof r.backup === 'string' ? r.backup : null; };
function lpFbAt(id) {
  const F = STORE.data && STORE.data.fallback, v = F && F[id]; if (!v) return null;
  const ms = Date.parse(v); return ms && Date.now() - ms < 30 * 60000 ? ms : null;
}
// çizimde kullanılacak durum: cevap beklenirken beklenen durum, gelince (ya da süre dolunca) gerçeği
function lpEff(S, id) {
  const p = LP_OPT.pend[id], r = S[id];
  if (!p) return r;
  if (r && Date.now() < p.until && r.state === p.from.state) return p.st;
  delete LP_OPT.pend[id];
  return r;
}

// Efekt oynayan ışık: çerçeve ve simge efektin adına göre seçilen paletle döner, hafif parlar (tablet panosundaki Govee karoları).
const LP_FX = [
  { k: 'music', d: 3, c: ['#ff3b6b', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2'], t: (e) => e.slice(0, 5) === 'music' },
  { k: 'water', d: 6, c: ['#0a84ff', '#5ac8fa', '#00c7ff', '#2b6cff'], w: ['sea', 'ocean', 'lake', 'river', 'ice', 'glacier', 'snow', 'winter', 'rain', 'wave', 'ripple', 'deep', 'fog', 'cloud'] },
  { k: 'fire', d: 5, c: ['#ff453a', '#ff9f0a', '#ff6b00', '#ff2d55'], w: ['fire', 'blood', 'dracarys', 'sunset', 'sunrise', 'autumn', 'desert', 'candle'] },
  { k: 'forest', d: 6, c: ['#30d158', '#a3e635', '#00c78c', '#34c759'], w: ['forest', 'grass', 'green', 'spring', 'leaf', 'tree', 'oasis', 'mountain', 'summer'] },
  { k: 'aurora', d: 7, c: ['#bf5af2', '#5e5ce6', '#0a84ff', '#af52de'], w: ['aurora', 'night', 'moon', 'twilight', 'galaxy', 'dream', 'coven', 'arctic'] },
  { k: 'rainbow', d: 5, c: ['#ff3b30', '#ff9f0a', '#ffd60a', '#34c759', '#0a84ff', '#bf5af2'], w: ['rainbow', 'colorful', 'flower', 'cherry', 'birthday', 'bloom', 'party'] },
  { k: 'other', d: 6, c: ['#ffd60a', '#ff9f0a', '#ffe9a8'] }
];
const LP_FX_NONE = ['', 'none', 'off', 'solid', 'static', 'normal'];
function lpFx(st) {
  if (!st || st.state !== 'on') return null;
  return lpFxByName(st.attributes.effect);
}
function lpFxByName(name) {
  const ef = String(name || '').toLowerCase().replace(/^\s+|\s+$/g, '');
  if (LP_FX_NONE.indexOf(ef) >= 0) return null;
  if (/rainbow|gökkuşağı/.test(ef)) return LP_FX.filter((p) => p.k === 'rainbow')[0];   // 'rain' (yağmur) içinde geçtiği için su paletine düşüyordu
  for (let i = 0; i < LP_FX.length; i++) {
    const p = LP_FX[i];
    if (p.t ? p.t(ef) : (!p.w || p.w.some((w) => ef.indexOf(w) >= 0))) return p;
  }
  return null;
}
// Çerçeve üst üste duran ince halkalarla çizilir (karonun içindeki .fxr), yalnız saydamlıkları değişir: sıradaki renk öncekinin üstünde belirir,
// tam görününce alttaki söner. Renk geçişi eskisiyle aynı; ama kenarlık rengi her karede yeniden boyanmadığı için boştaki tableti yormaz.
const LP_FX_CSS = LP_FX.map((p) => '.tile.fx-' + p.k + ',.bar.fx-' + p.k + '{--fx0:' + p.c[0] + '}').join('') +
  LP_FX.map((p) => p.c.length).filter((n, i, L) => L.indexOf(n) === i).map((n) => {
    let o = ''; const pc = (x) => (x * 100 / n).toFixed(2) + '%';
    for (let i = 1; i < n; i++) o += '@keyframes lpfr' + n + '-' + i + '{0%,' + pc(i - 1) + '{opacity:0}' + pc(i) + '{opacity:1}' + (i < n - 1 ? pc(i + 1) + '{opacity:1}' + pc(i + 1.05) + ',100%{opacity:0}' : '100%{opacity:0}') + '}';
    return o;
  }).join('');
function lpFxRing(el, fx) {
  const old = el._fxr, k = fx ? fx.k : '';
  if (old && old.k === k && old.b.parentNode === el) return;
  if (old) { if (old.b.parentNode) old.b.parentNode.removeChild(old.b); el._fxr = null; }
  if (!fx) return;
  const b = document.createElement('b'), n = fx.c.length; b.className = 'fxr'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = fx.c.map((c, i) => '<i style="border-color:' + c + (i ? ';animation:lpfr' + n + '-' + i + ' ' + fx.d + 's linear infinite' : ';opacity:1') + '"></i>').join('');
  el.appendChild(b); el._fxr = { k: k, b: b };
}

// Telefon görünümü: dar ekranda (700 px altı) pano ölçeklenmez; üst şerit kayar, bölümler alt alta, karolar 3'lü.
// Yönetim panelinin önizlemesi "Telefon" ekranında config.phone ile zorlar.
const LP_PHONE_W = 700;
// telefon düzeninde kartın genişliği (yönetim panelinin telefon önizlemesinde çerçevenin genişliği); geniş ekranda karo sayısı artar (karo ~120 px): 390 px'te 3, 800 px'te 6
// genişlik ölçeklemeden bağımsız (offsetWidth): yönetim panelindeki küçültülmüş telefon önizlemesi de gerçek telefon gibi sayılır
const lpPhoneW = (el) => Math.min((el && (el.offsetWidth || el.getBoundingClientRect().width)) || window.innerWidth || 390, 1100);
const lpPhoneKey = (el, cfg) => (lpIsPhone(cfg) ? 'p' + Math.floor(lpPhoneW(el) / 120) : 't');
function lpIsPhone(cfg) {
  if (cfg && typeof cfg.phone === 'boolean') return cfg.phone;
  return lpPhoneScreen();   // src/scale.js
}

// üst şeritteki Efektler düğmesi: LEC kuruluysa varsayılan açık
function lpLecNav(h) {
  const st = lpSettings();
  return LEC.installed(h) && st.lec_nav !== false;
}

// üst şerit (ayar nav): oda düğmelerinin genişliği ve yüksekliği (tuval pikseli; varsayılan 235×155, tablet panosundaki ölçü),
// cols: düğmeler ilk N kolonun genişliğini eşit paylaşır ve N. kolonun kenarında biter (0 = kapalı), fx_in: Efektler de bu alanda
function lpNavCfg() {
  const st = lpSettings(), n = lhdIsObj(st.nav) ? st.nav : {};
  const num = (v, lo, hi) => { const x = typeof v === 'string' ? parseFloat(v) : v; return typeof x === 'number' && isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : null; };
  return { w: num(n.w, 80, 400), h: num(n.h, 60, 260), cols: num(n.cols, 0, 6) || 0, fx_in: n.fx_in === true };
}
// Saatte parlaklık (ayar bright, isteğe bağlı, varsayılan kapalı): üst şeritte saatin olduğu alan kaydırılınca sekmenin
// odasındaki açık ışıkların hepsi aynı parlaklığa gelir. look: yok = gizli (yalnız saat, kaydırınca belirir), 'box' = oda
// düğmesi gibi kutu; icon: true = solda ampul simgesi; value: 'always' = dolgu ve yüzde hep görünür (yoksa yalnız kaydırırken);
// phone: false = telefon düzeninde (telefon, dikey tablet) sayfa adı + saat satırı kaydırılmaz (varsayılan kaydırılır).
function lpBrightCfg() {
  const s = lpSettings(), b = lhdIsObj(s.bright) ? s.bright : {};
  // all_off: true = hiç ışık açık değilken ve en son açık olanlar bilinmiyorken kaydırma sekmedeki kısılabilir bütün ışıkları açar (varsayılan: hiçbir şey yapmaz)
  return { on: b.on === true, box: b.look === 'box', icon: b.icon === true, always: b.value === 'always', phone: b.phone !== false, allOff: b.all_off === true };
}
function lpHeaderCfg() {
  const s = lpSettings(), h = lhdIsObj(s.header) ? s.header : {};
  return { clock: h.clock !== false, date: h.date === true, weather: h.weather === true,
    entity: typeof h.weather_entity === 'string' && /^weather\.[a-z0-9_]+$/.test(h.weather_entity) ? h.weather_entity : '' };
}
// ışık penceresindeki hazır beyaz tonları ve hazır renkler (Ayarlar → Işık penceresi); boşsa penceredeki varsayılanlar kullanılır
function lpLightPopCfg() {
  const s = lpSettings(), p = lhdIsObj(s.lightpop) ? s.lightpop : {};
  const k = Array.isArray(p.kelvin) ? p.kelvin.map((v) => Math.round(+v)).filter((v) => v >= 1500 && v <= 9000).slice(0, 6) : [];
  const c = Array.isArray(p.colors) ? p.colors.filter((v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)).slice(0, 12) : [];
  return { kelvin: k.length ? k : null, colors: c.length ? c : null };
}
// kelvin değerinin düğme rengi: bilinen noktalar arasında doğrusal geçiş (varsayılan düğmelerin renkleri aynen çıkar)
const LP_KELVIN_PTS = [[1500, [255, 122, 0]], [2200, [255, 146, 39]], [2700, [255, 167, 87]], [3200, [255, 184, 123]], [3500, [255, 193, 141]], [4000, [255, 206, 166]], [5000, [255, 228, 206]], [6500, [255, 254, 250]], [9000, [214, 228, 255]]];
function lpKelvinCss(k) {
  const P = LP_KELVIN_PTS; k = Math.max(P[0][0], Math.min(P[P.length - 1][0], +k || 0));
  let i = 1; while (i < P.length - 1 && k > P[i][0]) i++;
  const a = P[i - 1], b = P[i], f = (k - a[0]) / (b[0] - a[0]);
  return 'rgb(' + [0, 1, 2].map((q) => Math.round(a[1][q] + (b[1][q] - a[1][q]) * f)).join(',') + ')';
}
// saat alanındaki tarih ve sıcaklık yazısı: yerel biçimleme pahalı ve her durum değişikliğinde sorulur; aynı gün / aynı değer için bir kez
const LP_HDR = { dk: '', d: '', tk: '', t: '' };
function lpHdrDate(lang) {
  const d = new Date(), k = lang + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(), loc = lang === 'tr' ? 'tr-TR' : 'en-GB';
  if (LP_HDR.dk !== k) { LP_HDR.d = d.toLocaleDateString(loc, { weekday: 'short' }) + ', ' + d.toLocaleDateString(loc, { day: 'numeric', month: 'short' }); LP_HDR.dk = k; }
  return LP_HDR.d;
}
function lpHdrTemp(v, lang) {
  const k = lang + v;
  if (LP_HDR.tk !== k) { LP_HDR.t = v.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { maximumFractionDigits: 1 }) + '°'; LP_HDR.tk = k; }
  return LP_HDR.t;
}
const LP_WEATHER_IC = { 'clear-night': 'night', cloudy: 'cloudy', exceptional: 'cloudy-alert', fog: 'fog', hail: 'hail', lightning: 'lightning',
  'lightning-rainy': 'lightning-rainy', partlycloudy: 'partly-cloudy', pouring: 'pouring', rainy: 'rainy', snowy: 'snowy', 'snowy-rainy': 'snowy-rainy', sunny: 'sunny', windy: 'windy', 'windy-variant': 'windy-variant' };

// telefon seçenekleri (ayar phone), her biri ayrı açılır:
//   nav: 'cats' (v0.17 varsayılan: altta kategoriler: Işıklar, İklim, Senaryolar...) | 'rooms' (odalar altta) | 'top' (oda düğmeleri üstte, eski düzen)
//   lights: 'auto' (bölüm ayarındaki gibi, varsayılan) | 'tiles' (karo) | 'rows' (tek sıra, kaydırarak parlaklık)
//   sheet: ışık penceresi ekranın altından açılır (varsayılan açık; kapatılınca false saklanır)
//   flat: çerçevesiz bölümler (v0.29): telefonda bölüm kutusu çizilmez, başlık küçük etiket olur (varsayılan kapalı)
function lpPhoneCfg() {
  const st = lpSettings(), p = lhdIsObj(st.phone) ? st.phone : {};
  return { nav: p.nav === 'rooms' || p.nav === 'top' ? p.nav : 'cats', lights: p.lights === 'tiles' || p.lights === 'rows' ? p.lights : 'auto', sheet: p.sheet !== false, flat: p.flat === true };
}
// iklim kartlarının stili (ayar climate_style): 'halo' (varsayılan, Halo iklim kartı) ya da 'rows' (sade satır: durum, hedef, mod, fan, salınım)
function lpClimStyle() { const st = lpSettings(); return st.climate_style === 'rows' || st.climate_style === 'live' ? st.climate_style : 'halo'; }
// Canlı: satırın kodu, sahnesi arkada (hafif çizim seçilen ekranda sahne yok, sade satır)
const lpClimRow = () => lpClimStyle() !== 'halo', lpClimLive = () => lpClimStyle() === 'live' && !lpLvScreen();
// oynat / duraklat (PLAY 16384, PAUSE 1) desteklemeyen oynatıcıya bu komut gitmez (HA geri çevirir)
const lpMpPause = (st) => { const f = (st.attributes || {}).supported_features; return f === undefined || f === null || !!(+f & 16385); };
// kontrol kartının tek renk düğme simgeleri (24×24, çizgi)
const LP_CI = { power: 'M12 3V11M7 6.2A8 8 0 1 0 17 6.2', play: '!M8 5L19 12 8 19Z', pause: '!M7 5h3.6v14H7ZM13.4 5H17v14h-3.6Z', stop: '!M6.5 6.5h11v11h-11Z', dock: 'M4 11L12 4 20 11M6.5 9.5V20H17.5V9.5M12 9.5V16M9 13.2L12 16.2 15 13.2', pin: 'M12 21S5 14.5 5 9.5A7 7 0 0 1 19 9.5C19 14.5 12 21 12 21ZM12 12A2.5 2.5 0 1 0 12 7 2.5 2.5 0 0 0 12 12',
  cool: 'M12 3V21M4.2 7.5L19.8 16.5M4.2 16.5L19.8 7.5M9.5 4.5L12 7 14.5 4.5M9.5 19.5L12 17 14.5 19.5', heat: 'M12 3C13 7 18 9 18 14.5A6 6 0 0 1 6 14.5C6 12 7.5 10.5 8.5 9.5 9 11 10 11.5 10.5 11.5 10 8 11 5 12 3Z', auto: 'M5 12A7 7 0 0 1 17 7.2M17 3.5V7.5H13M19 12A7 7 0 0 1 7 16.8M7 20.5V16.5H11', dry: 'M12 3.5C15 7.5 18 10.5 18 14.5A6 6 0 0 1 6 14.5C6 10.5 9 7.5 12 3.5ZM9 15A3 3 0 0 0 12 18',
  fan: 'M12 12C8 10 8 4 12 4S15 9 12 12C14 8 20 8 20 12S15 15 12 12C16 14 16 20 12 20S9 15 12 12C10 16 4 16 4 12S9 9 12 12', wind: 'M3 9H14A2.8 2.8 0 1 0 11.5 5M3 13H18.5A2.6 2.6 0 1 1 16 17M3 17H10A2 2 0 1 1 8.2 20', updown: 'M8 20V5M4.5 8.5L8 5 11.5 8.5M16 4V19M12.5 15.5L16 19 19.5 15.5' };
LP_CI.check = 'M5 12.5L10 17.5 19 7'; LP_CI.prev = '!M18 6v12L9 12ZM6 6h2v12H6Z'; LP_CI.next = '!M6 6v12L15 12ZM16 6h2v12h-2Z'; LP_CI.mute = 'M4 9.5H8L13 5.5V18.5L8 14.5H4ZM16.5 9.5L21 14.5M21 9.5L16.5 14.5';
LP_CI.heat_cool = LP_CI.auto; LP_CI.fan_only = LP_CI.fan;
// dar kartta durum satırının sığmayan parçası bütünüyle düşer, yarım kalmaz
const lpCvSeg = (h) => h.split(' · ').map((x, i) => '<u>' + (i ? ' · ' : '') + x + '</u>').join('');
const lpCi = (k) => { const p = LP_CI[k] || '', f = p.charAt(0) === '!'; return '<svg class="lpci" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (f ? p.slice(1) : p) + '"' + (f ? ' fill="currentColor" stroke="currentColor" stroke-width="1.5"' : ' fill="none" stroke="currentColor" stroke-width="2.1"') + ' stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
// süpürgenin pili: seçilen sensör, cihazın özniteliği, sonra aynı adlı pil sensörü (Halo kartıyla aynı sıra)
const lpVacIds = (it) => { const o = String(it.entity || '').split('.')[1]; return [it.battery_sensor, 'sensor.' + o + '_battery', 'sensor.' + o + '_battery_level']; };
function lpVacBat(S, it, a) { const L = lpVacIds(it), n = (id) => lpNum(S[id]); const s0 = n(L[0]); if (s0 !== null) return s0; if (typeof a.battery_level === 'number') return a.battery_level; const s1 = n(L[1]); return s1 !== null ? s1 : n(L[2]); }
// konfor seviyesi: hesap Halo iklim kartının kendisinden alınır (gömülü kart), öğede eşik ya da renk ayarı varsa o da geçerli olur
const LP_CONF = {
  tr: { very_cold: 'Çok soğuk', cold: 'Serin', cool: 'Serin', comfort: 'Konforlu', comfortable: 'Konforlu', humid: 'Nemli', dry: 'Kuru', warm: 'Biraz sıcak', hot: 'Sıcak' },
  en: { very_cold: 'Very cold', cold: 'Cool', cool: 'Cool', comfort: 'Comfortable', comfortable: 'Comfortable', humid: 'Humid', dry: 'Dry', warm: 'A bit warm', hot: 'Hot' } };
function lpClimConf(hass, it, lang) {
  try {
    const K = customElements.get('lemur-hd-climate-card'), o = Object.create(K.prototype);
    const D = K.allDefaults(), c = Object.assign({}, D); Object.keys(it).forEach((k) => { if (it[k] !== undefined && it[k] !== null) c[k] = it[k]; });
    o._config = c; o._hass = hass;
    const m = o._model(); if (m.t === null || m.lost || !m.main) return null;
    const zk = m.tone[m.tone.length - 1], w = LP_CONF[lang === 'tr' ? 'tr' : 'en'][m.kind === 'ac' ? m.label : zk];
    let rgb = m.band.rgb; try { rgb = o._haloStyle({ tone: [zk] }, m.band).rgb || rgb; } catch (e) {}
    return w ? { w: w, rgb: rgb } : null;
  } catch (e) { return null; }
}
// klimanın son çalıştığı mod (bu ekranda görülen); aç düğmesi onunla açar. HA'nın turn_on'u bazı cihazlarda ilk modu seçiyor
const LP_CL = { m: null };
function lpClimLast() { if (!LP_CL.m) { try { LP_CL.m = JSON.parse(localStorage.getItem('lhd-clim') || '{}') || {}; } catch (e) { LP_CL.m = {}; } } return LP_CL.m; }
function lpClimKeep(id, mode) { const m = lpClimLast(); if (m[id] === mode) return; m[id] = mode; try { localStorage.setItem('lhd-clim', JSON.stringify(m)); } catch (e) {} }
function lpClimOn(hass, st) {
  const a = st.attributes || {}, ms = (a.hvac_modes || []).filter((m) => m !== 'off'), last = lpClimLast()[st.entity_id];
  if (last && ms.indexOf(last) >= 0) hass.callService('climate', 'set_hvac_mode', { entity_id: st.entity_id, hvac_mode: last });
  else if ((+a.supported_features || 0) & 256) hass.callService('climate', 'turn_on', { entity_id: st.entity_id });
  else if (ms.length) hass.callService('climate', 'set_hvac_mode', { entity_id: st.entity_id, hvac_mode: ms.indexOf('cool') >= 0 ? 'cool' : ms[0] });
}
const LP_HVAC = {
  tr: { off: 'Kapalı', heat: 'Isıtma', cool: 'Soğutma', auto: 'Otomatik', heat_cool: 'Isıt / soğut', dry: 'Nem alma', fan_only: 'Fan' },
  en: { off: 'Off', heat: 'Heat', cool: 'Cool', auto: 'Auto', heat_cool: 'Heat / cool', dry: 'Dry', fan_only: 'Fan' } };
const LP_HACT = {
  tr: { heating: 'Isıtıyor', cooling: 'Soğutuyor', idle: 'Bekliyor', off: 'Kapalı', drying: 'Nem alıyor', fan: 'Fan çalışıyor', preheating: 'Isınıyor', defrosting: 'Buz çözüyor' },
  en: { heating: 'Heating', cooling: 'Cooling', idle: 'Idle', off: 'Off', drying: 'Drying', fan: 'Fan', preheating: 'Preheating', defrosting: 'Defrosting' } };
const LP_FANW = {
  tr: { auto: 'Oto', low: 'Düşük', medium: 'Orta', middle: 'Orta', mid: 'Orta', high: 'Yüksek', quiet: 'Sessiz', silent: 'Sessiz', turbo: 'Turbo', strong: 'Güçlü', on: 'Açık', off: 'Kapalı', vertical: 'Dikey', horizontal: 'Yatay', both: 'İkisi', stopped: 'Kapalı', stop: 'Kapalı', swing: 'Açık', rangefull: 'Tam', fixedtop: 'Üst', fixedmiddletop: 'Orta üst', fixedmiddle: 'Orta', fixedmiddlebottom: 'Orta alt', fixedbottom: 'Alt', standard: 'Standart', normal: 'Normal', max: 'En yüksek', min: 'En düşük', gentle: 'Hafif', balanced: 'Dengeli', mop: 'Paspas' },
  en: { auto: 'Auto', low: 'Low', medium: 'Medium', middle: 'Medium', mid: 'Medium', high: 'High', quiet: 'Quiet', silent: 'Quiet', turbo: 'Turbo', strong: 'Strong', on: 'On', off: 'Off', vertical: 'Vertical', horizontal: 'Horizontal', both: 'Both', stopped: 'Off', stop: 'Off', swing: 'On', rangefull: 'Full', fixedtop: 'Top', fixedmiddletop: 'Upper middle', fixedmiddle: 'Middle', fixedmiddlebottom: 'Lower middle', fixedbottom: 'Bottom', standard: 'Standard', normal: 'Normal', max: 'Max', min: 'Min', gentle: 'Gentle', balanced: 'Balanced', mop: 'Mop' } };
const lpClW = (map, lang, v) => {
  const d = map[lang] || map.en, k = String(v), lk = k.toLowerCase();
  if (d[k] || d[lk]) return d[k] || d[lk];
  // birleşik adlar (ör. "Medium low", "mid_high"): kelime kelime çevrilir
  const w = lk.split(/[\s_-]+/).filter(Boolean).map((x) => d[x] ? d[x].toLowerCase() : x).join(' ');
  return w.charAt(0).toUpperCase() + w.slice(1);
};
const LP_VAC = {
  tr: { docked: 'İstasyonda', cleaning: 'Temizliyor', returning: 'İstasyona dönüyor', paused: 'Duraklatıldı', idle: 'Beklemede', error: 'Hata', unavailable: 'Ulaşılamıyor' },
  en: { docked: 'Docked', cleaning: 'Cleaning', returning: 'Returning', paused: 'Paused', idle: 'Idle', error: 'Error', unavailable: 'Unavailable' } };
const lpNum = (st) => { const x = st ? parseFloat(st.state) : NaN; return isFinite(x) ? x : null; };

// kategori görünümünün durumu (hangi kategori, ışıklarda hangi oda): bütün sekme kartları paylaşır
const LP_PH = window.__LEMUR_HD_PH || (window.__LEMUR_HD_PH = { cat: null, room: null });
const LP_CATS = ['lights', 'climate', 'scenes', 'camera', 'energy', 'other'];
const LP_CAT_IC = { lights: 'mdi:lightbulb-group', climate: 'mdi:thermostat', scenes: 'lhd:scene-switch', camera: 'mdi:cctv', energy: 'mdi:lightning-bolt', other: 'mdi:view-grid-outline',
  vacuum: 'mdi:robot-vacuum', media: 'mdi:speaker', devices: 'mdi:devices' };
// kamera: kamera bölümü ya da yalnız kameralardan oluşan bölüm (Kameralar kategorisi bütün sekmelerin kameralarını toplar)
const lpCamOnly = (s) => (s.entities || []).length > 0 && s.entities.every((x) => { const e = lpEnt(x); return !!e && String(e.entity).indexOf('camera.') === 0; });
// enerji: enerji bölümü ya da yalnız enerji kartlarından oluşan bölüm
const lpEnOnly = (s) => (s.entities || []).length > 0 && s.entities.every((x) => !!x && typeof x.energy === 'string');
const lpSecCat = (s) => (!s ? 'other' : s.type === 'lights' || s.type === 'climate' || s.type === 'scenes' ? s.type : s.type === 'camera' || lpCamOnly(s) ? 'camera' : s.type === 'energy' || lpEnOnly(s) ? 'energy' : 'other');
// kategori görünümü: bütün sekmelerin o türdeki bölümleri tek sayfada (her biri sekmenin adıyla). Işıklarda oda oda gezilir
// ("Tümü" bütün evin ışıkları, aynı cihaz iki sekmede varsa bir kez). Kayıtlı sekmeler değişmez, sayfa yalnız çizilirken kurulur.
// Aynı cihaz birden çok sekmedeyse (ör. Ev özeti ve Hol) bir kez, odasının sekmesinde gösterilir: alanı (area) olan sekme önce,
// yoksa sıradaki ilk sekme (v0.36, #24: Hol'deki süpürge "Ev" başlığı altında çıkıyordu, Hol hiçbir yerde görünmüyordu).
// st: { cat, room } (yoksa bütün kartların ortak durumu LP_PH; yönetim panelindeki önizleme kendi durumunu verir)
function lpCatView(tabs, cur, st, S) {
  tabs = tabs.map(lhdNormTab);
  st = st || LP_PH;
  const has = (s) => (s.entities || []).length > 0 || (s._folds || []).some((F) => (F.entities || []).length > 0);   // katlanır gruplardakiler de sayılır
  const cats = LP_CATS.filter((c) => tabs.some((T) => (T.sections || []).some((s) => lpSecCat(s) === c && has(s))));
  if (!cats.length) return null;
  const cat = cats.indexOf(st.cat) >= 0 ? st.cat : cats[0];
  const rooms = cat === 'lights' ? tabs.filter((T) => (T.sections || []).some((s) => lpSecCat(s) === 'lights' && has(s))) : [];
  const roomIds = ['all'].concat(rooms.map((T) => T.id));
  // tek oda: "Tümü" aynı ışıkları gösterir, seçim yok (şerit çizilmez)
  const room = rooms.length === 1 ? rooms[0].id : roomIds.indexOf(st.room) >= 0 ? st.room : (rooms.some((T) => T.id === cur.id) ? cur.id : 'all');
  const secs = [], seen = {}, own = {};
  const one = cat === 'lights' && room !== 'all' ? rooms.filter((T) => T.id === room)[0] : null;
  const keyOf = (x) => { const e = lpEnt(x); return e && e.entity ? String(e.entity) : ''; };
  const listsOf = (s) => [s.entities || []].concat((s._folds || []).map((F) => F.entities || []));
  // telefonda gizlenen öğe (önizlemede listede kalır, _phHide) sahip sayılmaz, sayfanın adına da girmez: telefonda o öğe yok
  const hidIn = (s, x) => Array.isArray(s._phHide) && s._phHide.indexOf(lhdItemKey(x)) >= 0;
  // sahip: alanı olan sekme, sonra alanı olmayan oda sekmeleri, en son özet (home); koşullu (visible) kopya ancak koşulsuzu yoksa
  const ordT = tabs.filter((T) => !!T.area).concat(tabs.filter((T) => !T.area && T.id !== 'home'), tabs.filter((T) => !T.area && T.id === 'home'));
  if (cat !== 'scenes' && !one) [false, true].forEach((cond) => ordT.forEach((T) => (T.sections || []).forEach((s) => {
    if (lpSecCat(s) === cat) listsOf(s).forEach((L) => L.forEach((x) => { const k = keyOf(x); if (k && !own[k] && !hidIn(s, x) && (cond || !(x && x.visible))) own[k] = T.id; }));
  })));
  // İklim sayfasının adı ve simgesi içindekine göre: yalnız iklim cihazları (ya da boş) "İklim", yalnız süpürge, yalnız medya,
  // karışıksa (iklimin yanında süpürge ya da medya da varsa) "Cihazlar". Sayfanın kendisi ve yaz / kış geçişi aynı kalır.
  const ck = {};
  tabs.forEach((T) => (T.sections || []).forEach((s) => { if (lpSecCat(s) === 'climate') listsOf(s).forEach((L) => L.forEach((x) => { const k = lhdKind(x), e = lpEnt(x); if (k && k !== 'sub' && !hidIn(s, x) && !(S && e && e.entity && !S[e.entity])) ck[k] = 1; })); }));
  const ckn = Object.keys(ck), clim = !ckn.length ? 'climate' : ckn.length === 1 && (ck.climate || ck.vacuum || ck.media) ? ckn[0] : 'devices';
  (one ? [one] : tabs).forEach((T) => (T.sections || []).forEach((s) => {
    if (lpSecCat(s) !== cat || !has(s)) return;
    const dd = (L) => (cat !== 'scenes' && !one ? (L || []).filter((x) => { const k = keyOf(x); if (!k || hidIn(s, x)) return true; if (seen[k] || own[k] !== T.id) return false; seen[k] = 1; return true; }) : (L || []));
    // cihazları başka sekmeye giden ara başlık (altında cihaz kalmadı) çizilmez; yalnız ara başlığı kalan bölüm de
    const isSub = (x) => lhdKind(x) === 'sub';
    const ents0 = dd(s.entities), cutN = ents0.length < (s.entities || []).length;
    const ents1 = cutN ? ents0.filter((x, i) => !isSub(x) || (i + 1 < ents0.length && !isSub(ents0[i + 1]))) : ents0;
    const ents = cutN && !ents1.some((x) => !isSub(x)) ? [] : ents1, fl = (s._folds || []).map((F) => Object.assign({}, F, { entities: dd(F.entities) })).filter((F) => F.entities.length);   // aynı cihaz gruplarda da bir kez
    if (!ents.length && !fl.length) return;
    secs.push(Object.assign({}, s, { col: 0, sub: 0, entities: ents, _folds: fl.length ? fl : null, title: one || cat === 'energy' ? s.title : (T.name || s.title), _tid: T.id }));
  }));
  // iklim: bütün odalar tek kutuda, oda adları küçük ara başlık (Halo ya da sade satırlar)
  if (cat === 'climate' && secs.length) {
    const all = [], fl = [], mg = [], hx = [];
    secs.forEach((s, i) => { const p = secs[i - 1]; if (!p || p._tid !== s._tid || p.title !== s.title) { all.push({ subtitle: s.title || '', _catSub: true }); mg.push([s._tid, s.id]); }   // aynı odanın ikinci bölümü: oda adı bir kez
      s.entities.forEach((x) => { if (hidIn(s, x)) hx.push(all.length); all.push(x); mg.push([s._tid, s.id]); }); (s._folds || []).forEach((F) => fl.push(F)); });
    const srcs = secs.map((s) => s.id);
    secs.length = 0;
    secs.push({ id: 'lhd-cat-climate', type: 'climate', title: '', col: 0, sub: 0, entities: all, _folds: fl.length ? fl : null, _mg: mg, _srcs: srcs, _hidIdx: hx.length ? hx : null });
  }
  return { tab: { id: cur.id, name: cur.name, icon: cur.icon, area: one ? one.area || null : null, columns: [1], sections: secs }, cat: cat, cats: cats, rooms: rooms, room: room, clim: clim };
}
// kategorinin alttaki çubuktaki ve sayfa başlığındaki adı / simgesi (İklim sayfası içindekine göre adlanır)
const lpCatName = (cv, c) => (c === 'climate' && cv && cv.clim ? cv.clim : c);
// telefonda (altta kategoriler) sekmenin bir bölümü hangi sayfada: { cat, room }. Bölüm boşsa ya da yoksa sekmenin ilk dolu bölümü;
// sekmede hiç dolu bölüm yoksa null. Yönetim panelinin telefon önizlemesi seçili bölümü bununla gösterir.
function lpPvNote(w, cv, lang) {
  const sp = (k, v) => '<span class="pvn">' + esc(t(lang, k, v)) + '</span>';
  return '<div class="pvw">' + (w.hid ? sp('pv_hid', { tab: w.name }) : w.chips.length ? sp('pv_where', { tab: w.name }) +
    w.chips.map((c) => '<span class="pvc' + (c.cat === cv.cat ? ' sel' : '') + '" data-cat="' + c.cat + '">' + esc(t(lang, 'c_' + lpCatName(cv, c.cat))) + ' · ' + c.n + '</span>').join('') : sp('pv_none', { tab: w.name })) +
    (w.sel ? sp(w.sel === 'hid' ? 'pv_selhid' : 'pv_selempty') : (w.empty && !w.hid ? sp('pv_empty') : '')) + '</div>';
}
function lpPhoneWhere(T, secId) {
  if (!T) return null;
  const has = (s) => (s.entities || []).length > 0 || (s._folds || []).some((F) => (F.entities || []).length > 0);
  const L = (lhdNormTab(T).sections || []).filter(has), s = L.filter((x) => x.id === secId)[0] || L[0];
  if (!s) return null;
  const c = lpSecCat(s);
  return { cat: c, room: c === 'lights' ? T.id : null };
}
// önizlemedeki kategori sayfasında tıklanan yer hangi sekmenin hangi bölümü: [sekme, bölüm] (yoksa null). idx: tıklanan öğenin
// kutudaki sırası, kutunun boş yeriyse null. İklim'in tek kutusunda (_mg) öğenin kaynağı; boş yerde seçili sekmenin o sayfadaki
// bölümü (öğeleri başka odaların başlığı altında gösterilse de), o da yoksa ilk başlığın bölümü.
function lpPvPick(tab, S0, sid, idx) {
  const cv = tab._cvs, mg = S0 && S0._mg;
  let tid = S0 && S0._tid;
  if (mg) {
    let r = idx === null ? mg.filter((m) => m[0] === cv.cur)[0] : mg[idx];
    if (!r && idx === null) { const k = Object.keys(cv.mine)[0]; r = k ? [cv.cur, cv.mine[k]] : mg[0]; }
    if (!r) return null;
    tid = r[0]; sid = r[1];
  }
  // seçili sekmede de olan öğe başka sekmenin başlığı altında gösteriliyorsa (aynı cihaz iki sekmede): seçili sekmedeki bölümü seçilir
  const it0 = S0 && idx !== null ? (S0.entities || [])[idx] : null, own = it0 && !it0._catSub ? cv.mine[lhdItemKey(it0)] : '';
  if (own) { tid = cv.cur; sid = own; }
  return [tid, sid];
}
// önizlemedeki kategori sayfası: seçili sekmede olmayan öğeler (ve yalnız onlardan oluşan kutular) soluk çizilir, kopya kaydedilmez (_ph)
function lpPvMark(cv, cur) {
  const mine = {}, lists = (s) => [s.entities || []].concat((s._folds || []).map((F) => F.entities || []));
  (lhdNormTab(cur).sections || []).forEach((s) => { if (lpSecCat(s) === cv.cat) lists(s).forEach((L) => L.forEach((x) => { const k = lhdItemKey(x); if (k && !mine[k]) mine[k] = s.id; })); });
  const dim = (x) => Object.assign(typeof x === 'string' ? { entity: x } : {}, typeof x === 'string' ? {} : x, { _oth: true });
  const oth = (x, tid) => tid !== cur.id && !(x && x._catSub) && !mine[lhdItemKey(x)];
  const secs = (cv.tab.sections || []).map((s) => {
    const mg = s._mg, tidOf = (i) => (mg ? (mg[i] || [])[0] : s._tid);
    const E = (s.entities || []).map((x, i) => ((x && x._catSub ? tidOf(i) !== cur.id : oth(x, tidOf(i))) ? dim(x) : x));
    const F = s._folds ? s._folds.map((G) => Object.assign({}, G, { entities: (G.entities || []).map((x) => (oth(x, s._tid) ? dim(x) : x)) })) : s._folds;
    // İklim'in tek kutusu: seçili sekmenin bölümü, öğeleri başka odaların başlığı altında olsa da kutunun bölümlerinden (seçili çerçevesi)
    const srcs = mg && s._srcs ? s._srcs.concat(Object.keys(mine).map((k) => mine[k]).filter((id, i, a) => s._srcs.indexOf(id) < 0 && a.indexOf(id) === i)) : s._srcs;
    return Object.assign({}, s, { entities: E, _folds: F, _srcs: srcs, _oth: !mg && s._tid !== cur.id && E.every((x) => !!x && !!x._oth) });
  });
  return Object.assign({}, cv.tab, { sections: secs, _ph: true, _cvs: { cur: cur.id, mine: mine } });   // mine: öğe anahtarı → seçili sekmedeki bölümü
}

// Telefona özel ayarlar (v0.22). Sekmeler ve cihazlar tablet ile ortak; telefonda çizilirken sekmenin bir kopyası kurulur:
//   settings.phone.secs[bölüm] = { hide: true, look: 'tiles' | 'rows' | 'rows2', cols: 2-6, hide_items: [öğe anahtarı (lhdItemKey)], item_order: [öğe anahtarları],
//                                  folds: [{ name, icon, items: [öğe anahtarları] }] (katlanır gruplar, bölümün sonunda sırayla) }
//   settings.phone.tabs = { order: [sekme], hide: { sekme: true }, names: { sekme: ad }, icons: { sekme: simge } }   (oda düğmeleri)
//   settings.phone.style = { icon_style, icon_tint, climate_style, bg, background }   (lpPhoneMerge)
//   settings.phone.order[sekme] = [bölüm kimlikleri]   (telefondaki sıra; yoksa kolon kolon)
// Kopyada bütün bölümler tek kolonda (telefon zaten alt alta dizer), gizli bölümler yok. Düzenleme önizlemesinde gizli öğeler
// soluk görünür (sıra numaraları bozulmasın diye listede kalır), normal panoda hiç çizilmez. _ph işaretli kopya kaydedilmez.
// katlanır grupların açık/kapalı durumu bu tarayıcıda (localStorage lhd-fold)
function lpFoldMap() { try { const v = JSON.parse(localStorage.getItem('lhd-fold') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
function lpFoldOpen(id) { return lpFoldMap()[id] === 1; }
function lpFoldSet(id, o) { const m = lpFoldMap(); if (o) m[id] = 1; else delete m[id]; try { localStorage.setItem('lhd-fold', JSON.stringify(m)); } catch (e) {} }
function lpPhoneOv() { const p = lpSettings().phone; return lhdIsObj(p) ? p : {}; }
function lpPhoneTab(T, edit, folds) {
  if (!T) return T;
  const P = lpPhoneOv(), SO = lhdIsObj(P.secs) ? P.secs : {}, OR = lhdIsObj(P.order) ? P.order : {};
  const ord = Array.isArray(OR[T.id]) && OR[T.id].length ? OR[T.id] : null;
  // normal panoda ayar yoksa sekmenin kendisi; telefon önizlemesinde (edit) hep kopya: orada yapılan sürükleme telefona yazılır
  if (!edit && !ord && !(T.sections || []).some((s) => lhdIsObj(SO[s.id]))) return T;
  const N = lhdNormTab(T), out = [];
  lhdPhoneOrder(N, ord).forEach((s) => {
    const o = lhdIsObj(SO[s.id]) ? SO[s.id] : {};
    if (o.hide) return;
    const c = Object.assign({}, s, { col: 0, sub: 0 });
    if (Array.isArray(o.item_order) && o.item_order.length) c.entities = lhdOrderBy(s.entities || [], o.item_order, lhdItemKey);   // telefona özel öğe sırası
    if (o.look === 'tiles' || o.look === 'rows') c._phLook = o.look;
    if (o.look === 'rows2') { c._phLook = 'rows'; c._phBc = 2; }   // ikili sıra: iki çubuk yan yana (v0.29)
    const n = parseInt(o.cols, 10); if (n >= 2 && n <= 6) c._phCols = n;
    const hi = Array.isArray(o.hide_items) ? o.hide_items.filter((x) => typeof x === 'string') : [];
    if (hi.length) { if (edit) c._phHide = hi; else c.entities = (c.entities || []).filter((x) => hi.indexOf(lhdItemKey(x)) < 0); }
    // katlanır gruplar (v0.29): her grubun öğeleri bölümün sonunda, dokununca açılan bir satırda. Düzenleme önizlemesinde öğeler yerinde kalır
    const FL = Array.isArray(o.folds) ? o.folds.filter((g) => lhdIsObj(g) && Array.isArray(g.items) && g.items.length) : [];
    if (FL.length && (!edit || folds)) {   // düzenlemede de "Grupları göster" açıksa (v0.29.6)
      c._folds = [];
      FL.forEach((g, gj) => {
        const inG = (x) => g.items.indexOf(lhdItemKey(x)) >= 0, fe = (c.entities || []).filter(inG);
        c.entities = (c.entities || []).filter((x) => !inG(x));
        if (fe.length) c._folds.push(Object.assign({}, c, { title: '', entities: fe, _folds: null, _fk: s.id + '#' + gj, _foldName: typeof g.name === 'string' ? g.name : '', _foldIcon: typeof g.icon === 'string' ? g.icon : '' }));
      });
    }
    out.push(c);
  });
  return Object.assign({}, N, { v: 2, sections: out, _ph: true });
}

// Mevsim: ayarda yoksa aya göre (Mayıs-Eylül yaz). Kış'ta petek, Yaz'da klima kartları.
function lpSeason() {
  const s = lpSettings().season;
  if (s === 'summer' || s === 'winter') return s;
  const m = new Date().getMonth() + 1;
  return m >= 5 && m <= 9 ? 'summer' : 'winter';
}

// Öğe boyutu (size): karonun ızgarada kapladığı hücre. '1x1' (varsayılan), '2x1', '1x2', '2x2', 'row' (satır boyu)
function lpSpan(it, c) {
  const z = String((it && it.size) || '');
  if (z === 'row') return [c, 1];
  const m = /^([1-9])x([1-3])$/.exec(z);
  return m ? [Math.min(+m[1], c), +m[2]] : [1, 1];
}
// Izgaranın satır sayısı: öğeler sırayla, boşlukları dolduran (dense) yerleşimle; hepsi 1x1 ise ceil(n / c)
function lpGridRows(items, c) {
  if (!(c >= 1)) c = 1;   // sayı olmayan sütun sayısı (elle düzenlenmiş yedek) döngüyü bitirmiyordu
  const occ = [];
  const free = (r, x, w, h) => { for (let j = r; j < r + h; j++) for (let i = x; i < x + w; i++) if (occ[j] && occ[j][i]) return false; return true; };
  let rows = 0;
  items.forEach((it) => {
    const sp = lpSpan(it, c), w = sp[0], h = sp[1];
    for (let r = 0; ; r++) {
      let done = false;
      for (let x = 0; x + w <= c; x++) if (free(r, x, w, h)) {
        for (let j = r; j < r + h; j++) { occ[j] = occ[j] || []; for (let i = x; i < x + w; i++) occ[j][i] = 1; }
        rows = Math.max(rows, r + h); done = true; break;
      }
      if (done) break;
    }
  });
  return rows;
}
// Simge ve yazı boyutu (icon_size / text_size: 's' | 'm' | 'l'; yoksa bugünkü ölçü). Öğenin style'ına CSS değişkeni olarak yazılır.
const LP_ICW = { row: { s: '18px', m: '22px', l: '28px' }, tile: { s: '28%', m: '40%', l: '56%' }, val: { s: '24%', m: '32%', l: '46%' }, bar: { s: '24px', m: '34px', l: '46px' }, scene: { s: '28px', m: '40px', l: '58px' } };
const LP_FS = { row: { s: 13, m: 15, l: 18 }, tile: { s: 13, m: 16, l: 20 }, val: { s: 14, m: 17, l: 22 }, bar: { s: 14, m: 17, l: 21 }, scene: { s: 15, m: 18, l: 23 } };
function lpItemStyle(it, kind, c) {
  let st = '';
  if (c) { const sp = lpSpan(it, c); if (it.size === 'row') st += 'grid-column:1/-1;'; else { if (sp[0] > 1) st += 'grid-column:span ' + sp[0] + ';'; if (sp[1] > 1) st += 'grid-row:span ' + sp[1] + ';'; } }
  if (c && lpWide(it, c) && it.icon_size && LP_ICWP[it.icon_size]) st += '--lp-icwp:' + LP_ICWP[it.icon_size] + ';';
  if (it.icon_size && LP_ICW[kind][it.icon_size]) st += '--lp-icw:' + LP_ICW[kind][it.icon_size] + ';';
  if (it.text_size && LP_FS[kind][it.text_size]) st += '--lp-fs:' + LP_FS[kind][it.text_size] + 'px;';
  return st;
}
const LP_HALO_DOMAINS = ['sensor', 'number', 'input_number'];
// gömülü kartın (Halo görünümü, kart öğesi) yüksekliği: height = '1' | '1.5' | '2' satır
const LP_EMB_H = { 1: 96, 1.5: 144, 2: 192 };
// Halo kartının yazı ve simge boyutu (öğenin text_size / icon_size), kartın içine eklenen stil
function lpHaloStyle(it) {
  const T = { s: [13, 11], m: [16, 13.5], l: [20, 16] }[it.text_size], I = { s: [56, 32], m: [74, 44], l: [90, 54] }[it.icon_size];
  // natural: kart kutuyu doldurmaz, kendi boyunda kalır (kart olarak eklenmiş Halo sensör kartlarıyla aynı görünüm, v0.35)
  let css = it.natural ? '' : ':host{height:100%}ha-card{height:100%;box-sizing:border-box}.compact .top{height:100%;min-height:80px}';
  if (T) css += '.name{font-size:' + T[0] + 'px;line-height:' + Math.round(T[0] * 1.4) + 'px}.sec{font-size:' + T[1] + 'px;line-height:' + Math.round(T[1] * 1.35) + 'px;max-height:none}';
  if (I) css += '.ic{width:' + I[0] + 'px;height:' + I[0] + 'px;--mdc-icon-size:' + I[1] + 'px}.ic svg{width:' + I[1] + 'px;height:' + I[1] + 'px}.txt{left:' + (I[0] + 12) + 'px}';
  // yüksek (1,5 ya da 2 satır) hâle kartı: kart uzar, simge diğer kartlardaki gibi sol üst köşede kalır (v0.35.1)
  const HH = LP_EMB_H[it.height];
  if (HH && +it.height >= 1.5) css += '.compact .top{height:' + HH + 'px}';
  // ad ve değer yer değiştirir (swap): değer üstte, adın boyunda; ad altta küçük (ör. "6 sa 18 dk" / "Yem Saati")
  if (it.swap) css += '.txt{display:flex;flex-direction:column-reverse}.txt .sec{font-size:' + (T ? T[0] : 14) + 'px;line-height:' + Math.round((T ? T[0] : 14) * 1.4) + 'px;font-weight:500;color:var(--primary-text-color);-webkit-line-clamp:1;max-height:none}' +
    '.txt .name{font-size:' + (T ? T[1] : 12) + 'px;line-height:' + Math.round((T ? T[1] : 12) * 1.35) + 'px;font-weight:400;color:var(--secondary-text-color)}';
  // çerçeve (state_colors frame): kartın kenarı ve zemini o durumun rengini alır; blink/pulse ile yanıp söner (dikkat çeksin)
  if (it._frame) {
    const c = String(it._frame), fx = it._frameFx, d = fx === 'blink' ? 1 : fx === 'pulse' ? 1.6 : 0;
    css += 'ha-card{box-shadow:inset 0 0 0 2px ' + lpHexA(c, 0.95) + '}' +
      'ha-card::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;background:' + lpHexA(c, 0.2) + ';box-shadow:inset 0 0 22px ' + lpHexA(c, 0.45) +
      (d ? ';animation:lhdfr ' + d + 's ease-in-out infinite' : '') + '}' +
      '@keyframes lhdfr{0%,100%{opacity:.25}50%{opacity:1}}@media (prefers-reduced-motion:reduce){ha-card::after{animation:none}}';
  }
  return css;
}
// A4 öğe renkleri. zones: { t: [4 sınır], c: [5 renk] } (Halo kartlarındaki bölge mantığı): değer t[k]'ye eşit ya da büyükse bir üst bölge
function lpZone(it, st) {
  const z = it && it.zones; if (!z || !st) return null;
  const v = parseFloat(st.state); if (isNaN(v)) return null;
  const T = z.t || [], C = z.c || [];
  let i = 0;
  for (let k = 0; k < 4; k++) { const x = parseFloat(T[k]); if (!isNaN(x) && v >= x) i = k + 1; }
  return C[i] || null;
}
// duruma göre görünüm: state_colors = { entity (verilmezse öğenin varlığı), map: { durum: renk | { color, effect, name, icon, frame } } }
//   color  renk (#rrggbb ya da green, red...); effect  hâle hareketi: breathe, pulse, blink, still, none (yalnız hâle görünümü)
//   name / icon  o durumda gösterilecek ad ve simge (hâle görünümü); frame  true: kartın çerçevesi de renklenir, blink/pulse ile yanıp söner
function lpMapStyle(it, S) {
  const m = it && it.state_colors; if (!m || typeof m !== 'object' || !m.map) return null;
  const id = m.entity || it.entity, st = id && S ? S[id] : null;
  if (!st) return null;
  const v = m.map[st.state];
  if (typeof v === 'string') return v ? { color: v } : null;
  return lhdIsObj(v) ? v : null;
}
function lpMapColor(it, S) { const o = lpMapStyle(it, S); return o && typeof o.color === 'string' && o.color ? o.color : null; }
const LP_HALO_FX = ['breathe', 'pulse', 'blink', 'still', 'none'];
// Halo kartının hale rengi (Halo'nun kendi renk adlarıyla da verilebilir: green, blue...)
const LP_HALO_RGB = { green: '#28BE64', blue: '#008CFF', ice: '#78D7FF', yellow: '#FFCD28', orange: '#FF8C1E', red: '#FF3737', purple: '#A064FF', grey: '#969696' };
function lpHexA(c, a) { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (!m) return c; const n = parseInt(m[1], 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
// geniş ve tek satır yüksekliğindeki karo (2x1, satır boyu): simge ve yazı yan yana
const lpWide = (it, c) => { const sp = lpSpan(it, c); return sp[0] >= 2 && sp[1] === 1 && c >= 2; };
const LP_ICWP = { s: '28px', m: '40px', l: '56px' };
const lpStyleA = (st) => (st ? ' style="' + st + '"' : '');
// Değer karosu: açık/kapalı durumu olan alanlar ve "açık" sayılan durumları
const LP_VAL_ONOFF = ['binary_sensor', 'timer', 'person', 'device_tracker', 'update', 'calendar'];
const LP_VAL_ON = ['on', 'active', 'home', 'open'];
function lpDur(sec) {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60, p = (n) => (n < 10 ? '0' : '') + n;
  return h ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s);
}
function lpDurParse(x) { const p = String(x || '').split(':').map(Number); if (p.some(isNaN) || !p.length) return null; return p.reduce((a, b) => a * 60 + b, 0); }
// Değer metni: HA'nın kendi biçimi (çeviri, birim, ondalık) varsa o; yoksa durum + birim. Çalışan zamanlayıcıda kalan süre.
function lpValText(h, st, lang) {
  const a = st.attributes || {}, d = st.entity_id.split('.')[0];
  if (d === 'timer' && st.state === 'active') {
    let left = null;
    if (a.finishes_at) left = (Date.parse(a.finishes_at) - Date.now()) / 1000;
    else { const r = lpDurParse(a.remaining); if (r !== null) left = r - (Date.now() - Date.parse(st.last_changed || st.last_updated || '')) / 1000; }
    if (left !== null && !isNaN(left)) return lpDur(left);
  }
  if (st.state === 'unavailable') return t(lang, 'unavailable');
  if (a.lhd_cycle === true) { const c = lpCyLabel(h, st, lang); if (c) return c; }   // makine durumu: "Çalışıyor · 32 dk" (src/cycle.js)
  if (h && typeof h.formatEntityState === 'function') { try { const v = h.formatEntityState(st); if (v !== undefined && v !== null && v !== '') return String(v); } catch (e) {} }
  if (st.state === 'unknown') return '—';
  const s = TXT[lang] && TXT[lang][st.state] ? t(lang, st.state) : st.state;
  return a.unit_of_measurement ? s + ' ' + a.unit_of_measurement : s;
}

// saat biçimi: yalnız Home Assistant'ta açıkça 12 saat seçildiyse (hass.locale.time_format === '12') 12 saat; bunun dışında
// ('24', dile göre, sisteme göre, ayar yok) her zaman 24 saat. Dile göre 12 saate geçmek panoda ÖÖ / ÖS eki çıkardığı için bırakıldı (v0.36.0b3)
function lpAmPm(h) {
  const lc = (h && h.locale) || {};
  return lc.time_format === '12';
}
// ÖÖ / ÖS (AM / PM) panonun dilinde; Intl yoksa AM / PM
function lpDayPeriod(d, lang) {
  try { const p = new Intl.DateTimeFormat(lang, { hour: 'numeric', hour12: true }).formatToParts(d).filter((x) => x.type === 'dayPeriod')[0]; if (p && p.value) return p.value; } catch (e) {}
  return d.getHours() < 12 ? 'AM' : 'PM';
}

class LemurHomeDashboardCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; if (!this._config.admin_preview) LP_PROF.id = this._config.profile || null; this._sig = null; if (this._hass) this._render(); }
  // ışık penceresi; önizlemede (demo) ekran yerine önizleme kutusunda, seçilen telefon/alttan ayarıyla açılır
  _popOpen(h, id, item, room) {
    const opts = this._popOptions();
    return opts.withProfile(() => LemurLightPopup.open(h, id, item, room, opts));
  }
  _covOpen(h, id, item) {
    const opts = this._popOptions();
    return opts.withProfile(() => LemurCoverPopup.open(h, id, item, opts));
  }
  _popOptions() {
    const opts = { withProfile: (fn) => this._previewProfile(fn) };
    const c = this._config;
    if (!c.demo || !c.demo_mount) return opts;
    const ph = lpIsPhone(c), ds = c.demo_settings || {}, pc = lhdIsObj(ds.phone) ? ds.phone : {};
    return Object.assign(opts, { mount: c.demo_mount, phone: ph, sheet: ph && pc.sheet !== false });
  }
  // önizlemede bir ışığın penceresini aç (yanan ışık öncelikli)
  lhdDemoPop() {
    const R = this.shadowRoot; if (!R || !this._hass) return;
    const L = Array.prototype.slice.call(R.querySelectorAll('[data-light]')).filter((b) => /^light\./.test(b.getAttribute('data-light')));
    const S = this._hass.states, b = L.filter((x) => (S[x.getAttribute('data-light')] || {}).state === 'on')[0] || L[0];
    if (b) this._popOpen(this._hass, b.getAttribute('data-light'), b._item, null);
  }
  getCardSize() { return 12; }

  set hass(h) {
    const first = !this._hass;
    if (h && !(this._config && this._config.demo) && lpEnVirtUsed((this._config && this._config.profile) || null)) h = this._previewProfile(() => { lpEnEnsure(h); return lpEnVirt(h); });   // enerji değerleri (sanal sensörler) panoda kullanılıyorsa
    this._hass = h;
    // Otomatik kur önizlemesi (hayali ev): sahte hass ile çizilir, panonun kayıtlı verisine ve LEC'e dokunulmaz
    if (first && this._config && this._config.demo) { this._render(); return; }
    if (first) { LEC.load(h); STORE.load(h).then(() => this._render()).catch(() => this._render()); return; }
    LemurLightPopup.update(h);
    LemurCardPopup.update(h);
    if (!this._sig) return;
    (this._embeds || []).forEach((e) => { try { e.hass = e._lpCy ? lpCyHass(h, e._lpCy, this._lang) : h; } catch (x) {} });   // hata veren gömülü kart bütün panonun güncellemesini durduruyordu
    if (this._ens && this._ens.length) { const L = this._enIds || []; for (let i = 0; i < L.length; i++) if (h.states[L[i]] !== this._enLast[L[i]]) { this._enPaint(false); break; } }
    if (this._enP && this._enP.act && h.states[this._enP.act] !== this._enP.actSt) this._enP.draw();
    if (this._enP && this._enP.cy && h.states[this._enP.cy] !== this._enP.cySt) this._enP.draw();   // makine durumu değişti
    const late = this._late(), w = this._watched || [];
    for (let i = 0; i < w.length; i++) if (h.states[w[i]] !== this._last[w[i]]) { if (late === 'wait') this._update(); else this._render(); if (late === 'now') this._lateAt = Date.now(); return; }
    if (late === 'now') { this._render(); this._lateAt = Date.now(); }
    if (late) return;
    // watt rozeti: sensörü henüz bulunmayan karo varsa yeni varlık gelince yeniden bakılır (lpEnTileP)
    if ((this._enNoP || []).length && Object.keys(h.states).length !== LP_EN.tpN) { this._render(); return; }
  }
  // panoda olup HA'da henüz olmayan cihaz geldi mi: 'now' iskelet hemen kurulsun, 'wait' az önce kuruldu, yarım saniye içinde gelenlerle
  // birlikte kurulacak. HA açılırken cihazlar teker teker geliyor; her biri bütün sekmeyi baştan kuruyordu
  _late() {
    const S = this._hass.states;
    if (!(this._missing || []).some((id) => S[id])) return '';
    const left = (this._lateAt || 0) + 500 - Date.now();
    if (left <= 0 || left > 500) return 'now';
    if (!this._lateT) this._lateT = setTimeout(() => { this._lateT = null; if (!this._sig) return; this._render(); this._lateAt = Date.now(); }, left);
    return 'wait';
  }
  connectedCallback() {
    if (!this._config || !this._config.admin_preview) LP_PROF.id = (this._config && this._config.profile) || null;
    if (LP_CARDS.indexOf(this) < 0) LP_CARDS.push(this);
    // yeni sürüm uyarısı (src/store.js): yalnız gerçek pano sayar, yönetim panelindeki önizleme kartı saymaz
    if (!this._nw && !(this._config && (this._config.demo || (this._config.wall && !this._config.wall.real)))) { this._nw = 1; lhdNewerUse(true, this._hass ? pickLang(this._hass) : null); }
    if (!this._unsub) this._unsub = STORE.onChange((d) => {
      this._def = null;
      if (this._config && !this._config.edit && !this._config.demo) {
        const profile = this._config.profile, st = lpProfSettings(d, profile);
        LemurScale.set(st.canvas || null, st.kiosk || null, lpBgBase(lpPhoneScreen() ? lpPhoneMerge(st) : st), profile);   // ölçek ve kiosk ayarı canlı değişsin
      }
      this._render();
    });
    if (!this._lecUnsub) this._lecUnsub = LEC.onChange((kind) => {
      if (kind === 'rooms') { this._sig = null; this._render(); return; }
      if (kind === 'effects' || kind === 'info') return;   // oda listesi değişti: izlenen ışıklar değişir
      this._last = {}; if (this._sig) this._update();                       // oynayan efekt değişti: karolar ve düğmeler
    });
    if (!this._leciUnsub) this._leciUnsub = lpLecIconsSub(() => this._render());   // LEC simgeleri yüklendi
    // renkli simge seti yüklendi: ilk çizim tarayıcıdaki simge önbelleğiyle eksiksiz yapıldıysa (full === false) baştan çizilmez,
    // yalnız durumlar yerinde tazelenir (v0.33)
    if (!this._mdicUnsub) this._mdicUnsub = lpMdicSub((full) => { if (full === false) { this._last = {}; if (this._sig) this._update(); } else { this._sig = null; this._render(); } });
    if (!this._enUnsub) this._enUnsub = lpEnSub(() => { if (this._ens && this._ens.length) this._enPaint(true); this._enDot(); });   // enerji verisi yüklendi
    if (!this._clock) this._clock = setInterval(() => this._tick(), 15000);
    // ekran açılınca (sayfa yeniden görünür) saat ve "… önce" yazıları beklemeden tazelenir (v0.35.2)
    if (!this._vis) { this._vis = () => { if (!document.hidden && this._hass) this._tick(); }; document.addEventListener('visibilitychange', this._vis); }
    // ekran döndürülünce ya da pencere daralınca telefon ↔ tablet görünümü
    if (!this._rsz) { this._rsz = () => { const p = lpPhoneKey(this, this._config); if (p !== this._phone || this._gStale()) { this._phone = p; this._sig = null; this._render(); } else this._postSoon(); }; window.addEventListener('resize', this._rsz); }
    // pencere değişmeden kartın genişliği değişirse (yan menü açılıp kapandı, önizleme çerçevesi): telefonda karo sütunu
    if (!this._wRO && window.ResizeObserver) { this._wRO = new ResizeObserver(() => { const p = lpPhoneKey(this, this._config); if (p !== this._phone && this._hass) { this._phone = p; this._sig = null; this._render(); } }); this._wRO.observe(this); }
    this._phone = lpPhoneKey(this, this._config);
    if (this._hass) this._render();
  }
  disconnectedCallback() {
    clearTimeout(this._mvT); this._mvT = 0;
    const ci = LP_CARDS.indexOf(this); if (ci >= 0) LP_CARDS.splice(ci, 1);
    if (this._nw) { this._nw = 0; lhdNewerUse(false); }
    if (this._unsub) { this._unsub(); this._unsub = null; }
    if (this._lecUnsub) { this._lecUnsub(); this._lecUnsub = null; }
    if (this._leciUnsub) { this._leciUnsub(); this._leciUnsub = null; }
    if (this._mdicUnsub) { this._mdicUnsub(); this._mdicUnsub = null; }
    if (this._enUnsub) { this._enUnsub(); this._enUnsub = null; }
    this._enClose(true);
    clearTimeout(this._enT); this._enT = null;
    clearInterval(this._tipT); this._tipT = null;
    clearInterval(this._clock); this._clock = null;
    if (this._vis) { document.removeEventListener('visibilitychange', this._vis); this._vis = null; }
    clearInterval(this._tmr); this._tmr = null;
    clearTimeout(this._lateT); this._lateT = null;
    clearInterval(this._camT); this._camT = null;
    if (this._rsz) { window.removeEventListener('resize', this._rsz); this._rsz = null; }
    if (this._wRO) { this._wRO.disconnect(); this._wRO = null; }
    if (this._edMove) { window.removeEventListener('pointermove', this._edMove); window.removeEventListener('pointerup', this._edUp); window.removeEventListener('pointercancel', this._edUp); this._edMove = null; }
    if (this._edRO) { this._edRO.disconnect(); this._edRO = null; }
    lpTplOff(this._tplCb); clearTimeout(this._tplT); this._tplT = null;   // şablon geri çağrısı (geri takılınca _tx yeniden ekler)
    this._keepK = null;
    this._sig = null;   // geri takılınca baştan kurulsun (dinleyiciler yeniden bağlansın)
  }

  _tabs() {
    if (this._config && this._config.demo) return this._config.demo_tabs || [];
    const tabs = lpProfTabs(STORE.data, this._config && this._config.profile);
    if (tabs && tabs.length) return tabs;
    if (!this._def) this._def = buildDefaultTabs(this._hass, pickLang(this._hass));
    return this._def;
  }
  _tick() {
    this._headerPaint(); lpMvStart(this);
    if (this._pets && this._pets.length) this._previewProfile(() => this._pets.forEach((el) => lpPetPaint(el, this._lang, Date.now())));   // "2 sa önce", durum rengi
    if (this._ticks % 4 === 0 && this._hasAgo) this._repaint();                       // "son değişim" ikinci satırları
    if (this._ticks % 4 === 3 && this._ens && this._ens.length) this._enPaint(true);  // enerji: dakikada bir (veri 5 dk'da bir tazelenir)
    if (this._ticks % 4 === 1) this._enDot();
    this._ticks = (this._ticks || 0) + 1;
    if (this._ticks % 20 === 0 && this._def && this._hass) { this._def = null; this._render(); }   // otomatik düzen 5 dk'da bir tazelenir
  }
  _time() {
    const d = new Date(), mm = ('0' + d.getMinutes()).slice(-2);
    if (!lpAmPm(this._hass)) return ('0' + d.getHours()).slice(-2) + ':' + mm;
    // 12 saat: saat sıfırsız (HA gibi), ÖÖ/ÖS yanında yarım boyda (saat kutusu telefonda da taşmaz)
    return (d.getHours() % 12 || 12) + ':' + mm + '<small style="font-size:0.45em;font-weight:600;margin-left:0.2em;opacity:0.75">' + esc(lpDayPeriod(d, pickLang(this._hass))) + '</small>';
  }
  _headerHtml() {
    const c = this._header || lpHeaderCfg(), h = this._hass, lang = this._lang || pickLang(h);
    if (!c.date && !c.weather) return c.clock ? this._time() : '';
    let html = c.clock ? '<span class="htime">' + this._time() + '</span>' : '';
    if (c.date) html += '<span class="hdate">' + esc(lpHdrDate(lang)) + '</span>';
    if (c.weather && (c.entity || !h.user || h.user.is_admin)) {   // "Kaynak seç" yalnız ayarı yapabilene
      const st = h.states[c.entity], a = (st && st.attributes) || {}, ok = st && st.state !== 'unavailable' && st.state !== 'unknown';
      const condition = !c.entity ? t(lang, 'weather_source') : !st || st.state === 'unavailable' ? t(lang, 'unavailable') : st.state === 'unknown' ? '—' :
        LP_WEATHER_IC[st.state] ? t(lang, 'weather_' + st.state) : lpValText(h, st, lang);
      const temp = ok && typeof a.temperature === 'number' && isFinite(a.temperature) ? lpHdrTemp(a.temperature, lang) : '';
      const text = (temp ? temp + ' · ' : '') + condition;
      html += '<span class="hweather" title="' + esc(((a.friendly_name || c.entity) ? (a.friendly_name || c.entity) + ': ' : '') + text) + '">' +
        lpIcon('mdi:weather-' + (ok && LP_WEATHER_IC[st.state] ? LP_WEATHER_IC[st.state] : 'cloudy')) + (temp ? '<b class="htemp">' + esc(temp) + '</b>' : '') + '<span>' + esc(condition) + '</span></span>';
    }
    return html;
  }
  _headerPaint() {
    const c = this.shadowRoot && this.shadowRoot.querySelector('.clock');
    if (c) { const html = this._previewProfile(() => this._headerHtml()); if (this._headerLast !== html) { c.innerHTML = html; this._headerLast = html; } }
  }

  // telefon önizlemesi (kategoriler): yönetim panelinde sekme ya da bölüm değişince o bölümün telefondaki sayfası; önizlemedeki
  // çubuğa / oda hapına dokunulunca o sayfa (bir sonraki seçime kadar)
  _pvState(tab) {
    const key = (this._config.tab || '') + '|' + (this._config.selected || '');
    if (this._pvKey !== key) { this._pvKey = key; const w = lpPhoneWhere(tab, this._config.selected); if (w) this._pvc = w; }
    return this._pvc || { cat: null, room: null };
  }
  // önizlemenin üstündeki not: seçili sekmenin öğeleri telefonda hangi sayfalarda, boş / gizli bölümler
  _pvWhere(tabs, tab) {
    const has = (s) => (s.entities || []).length > 0 || (s._folds || []).some((F) => (F.entities || []).length > 0);
    const cnt = {}, raw = this._tabs().filter((x) => x.id === tab.id)[0], sel = this._config.selected || '';
    (lhdNormTab(tab).sections || []).forEach((s) => {
      const hi = s._phHide || [], n = (s.entities || []).filter((x) => hi.indexOf(lhdItemKey(x)) < 0).length + (s._folds || []).reduce((a, F) => a + (F.entities || []).length, 0);
      if (n) cnt[lpSecCat(s)] = (cnt[lpSecCat(s)] || 0) + n;
    });
    const ps = (tab.sections || []).filter((s) => s.id === sel)[0], inRaw = !!raw && (lhdNormTab(raw).sections || []).some((s) => s.id === sel);
    return { name: tab.name || '', hid: !tabs.some((x) => x.id === tab.id), chips: LP_CATS.filter((c) => cnt[c]).map((c) => ({ cat: c, n: cnt[c] })),
      empty: (tab.sections || []).some((s) => !has(s)), sel: !sel ? '' : ps ? (has(ps) ? '' : 'empty') : (inRaw ? 'hid' : '') };
  }

  // Her kart kendi profiliyle çizilir; zamanlayıcılar ve olaylar bitince önceki ayarlar geri gelir.
  _previewProfile(fn) {
    const id = LP_PROF.id, prev = LP_OVR.s, c = this._config || {};
    LP_PROF.id = c.profile || null;
    LP_OVR.s = null;
    try {
      if (c.demo) LP_OVR.s = c.demo_settings || {};
      else if (lpIsPhone(c)) { const b = lpSettings(), m = lpPhoneMerge(b); if (m !== b) LP_OVR.s = m; }
      return fn();
    } finally { LP_PROF.id = id; LP_OVR.s = prev; }
  }
  _render() {
    if (!this._hass) return;
    this._previewProfile(() => this._render0());
  }
  _render0() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    const h = this._hass, S = h.states, lang = pickLang(h);
    if (this._nw) LHD_NEWER.lang = lang;
    const raw = this._tabs(); let tabs = raw, allTabs = raw;
    // telefonda (ve telefon önizlemesinde) sekmeler telefona özel ayarlarla kurulur; oda düğmeleri telefona özel sırada,
    // gizlenen sekmeler şeritte yok (doğrudan açılırsa yine çizilir), ad ve simge telefona özel olabilir
    if (lpIsPhone(this._config)) {
      const ed = !!(this._config && this._config.edit), PT = lhdIsObj(lpPhoneOv().tabs) ? lpPhoneOv().tabs : {};
      const NM = lhdIsObj(PT.names) ? PT.names : {}, IC = lhdIsObj(PT.icons) ? PT.icons : {}, HD = lhdIsObj(PT.hide) ? PT.hide : {};
      allTabs = tabs.map((T) => { let x = lpPhoneTab(T, ed, !!(this._config && this._config.folds)); if ((typeof NM[T.id] === 'string' && NM[T.id]) || (typeof IC[T.id] === 'string' && IC[T.id])) x = Object.assign({}, x, NM[T.id] ? { name: NM[T.id] } : {}, IC[T.id] ? { icon: IC[T.id] } : {}); return x; });
      const vis = lhdOrderBy(allTabs.filter((T) => !HD[T.id]), PT.order);
      tabs = vis.length ? vis : allTabs;
    }
    const tab = allTabs.filter((x) => x.id === (this._config && this._config.tab))[0] || tabs[0];
    // telefonda sekmeler her çizimde yeniden hazırlanır: değişip değişmedikleri ham sekmelere ve telefon ayarına bakılarak anlaşılır
    // (yoksa "son senaryo canlı kalır" seçiliyken telefon her durum değişikliğinde baştan kuruluyordu)
    const po = lpIsPhone(this._config) ? lpSettings().phone : null;
    if (this._tabsO !== raw || this._tabsP !== po) { this._tabsO = raw; this._tabsP = po; this._tabsN = (this._tabsN || 0) + 1; }   // son senaryo ve ışığı yanan oda öbür sekmelerin öğelerine de bakar
    this._tabName = tab ? tab.name || '' : '';
    if (!tab) { this.shadowRoot.innerHTML = ''; this._sig = null; return; }
    const season = lpSeason();
    // telefonda altta kategoriler: sayfa bütün sekmelerden kurulur (düzenleme önizlemesinde değil)
    // düzenleme önizlemesinde de telefon seçenekleri görünür; kategori sayfası yerine sekmenin kendisi düzenlenir
    const pc = lpPhoneCfg(), ph = lpIsPhone(this._config) && !this._config.edit;
    // yönetim panelinin telefon önizlemesi (v0.36, #24): telefondaki kategori sayfasının aynısı; hangi sayfa olduğu önizlemenin
    // kendi durumunda (seçili bölümün telefondaki sayfası ya da önizlemede dokunulan kategori / oda), panoyu etkilemez
    const pve = lpIsPhone(this._config) && !!this._config.edit && pc.nav === 'cats';
    this._cat = ph && pc.nav === 'cats' ? lpCatView(tabs, tab, null, S) : (pve ? lpCatView(tabs, tab, this._pvState(tab), S) : null);
    let view = this._cat ? this._cat.tab : tab;
    if (pve && this._cat) view = Object.assign(lpPvMark(this._cat, tab), { _pvw: this._pvWhere(tabs, tab) });
    // iskeleti değiştiren her şey: sekme ayarı, mevsim, dil, var olan cihazlar
    const present = [], vis = [];
    const allOf = (s) => (s.entities || []).concat.apply(s.entities || [], (s._folds || []).map((F) => F.entities || []));   // katlanır gruplardakiler de
    (view.sections || []).forEach((s) => allOf(s).forEach((x) => {
      const e = lpEnt(x); if (e && S[e.entity]) { present.push(e.entity); if (lhdKind(x) === 'scene') { const a = S[e.entity].attributes || {}; vis.push([a.friendly_name || '', a.icon || '']); } }   // düğmenin adı / simgesi HA'dan (iskelette yazılı)
      if (x && x.visible) vis.push(lpVisible(x.visible, S));   // koşullu öğe: koşul değişince iskelet yeniden kurulur
      if (x && x.state_colors) vis.push(JSON.stringify(lpMapStyle(x, S)));      // duruma göre görünüm (Halo kartı yeniden kurulur)
      if (e && S[e.entity] && String(e.entity).indexOf('climate.') === 0) vis.push((S[e.entity].attributes.hvac_modes || []).indexOf('cool') >= 0 ? 'ac' : 'cl');   // klima mı petek mi (Yaz / Kış)
      if (e && lpCyIs(S[e.entity])) vis.push('cy');   // makine durumu: sayfa açılırken ulaşılamıyorsa (HA yeni başladı) gelince kart yeniden kurulur (katman, yazı, ad)
      if (e && lpEnIsVal(e.entity) && !(x && Array.isArray(x.extra))) vis.push(lpEnHaloExtra(e.entity, S).join(','));   // enerji Halo kartının yan değerleri (kullanılabilir olanlar)
    }));
    const canvas = lpSettings().canvas || {};
    const sig = JSON.stringify([view, pc, lpLvScreen(), lpSettings().scene_form || 0, lpActLive(), lpNavLive(), lpActLive() === 'keep' || lpNavLive() === 'lit' ? this._tabsN : 0, lpSettings().en_live ? 1 : 0, this._cat ? [this._cat.cat, this._cat.room, this._cat.clim] : 0, season, lang, present, vis, tabs.map((x) => [x.id, x.name, x.icon, x.scene, x.room, x.temperature_sensor, x.humidity_sensor, x.presence_sensor, x.bg ? x.bg.mode + (x.bg.color || '') : 0]), JSON.stringify(lpSettings().bg || 0), lpHas('lemur-hd-climate-card'), LEC.installed(h), lpLecNav(h), lpIsPhone(this._config) && this._config.edit ? lpPhoneKey(this, this._config) : lpIsPhone(this._config), !!this._config.edit, !!this._config.read_only, this._config.selected || '', !!LP_LECI.map, lpIconMode(), lpIconTint(), lpIconTintLight(), lpLiveMode(), LP_MDIC.gen || 0, lpNavCfg(), lpClimStyle(), lpBrightCfg(), lpHeaderCfg(), lpEnBadge(), canvas.width || 0]);   // kanvas genişliği: karo sütun sayısı (tileGrid)
    if (lpEnBadge() && (this._enNoP || []).some((x) => lpEnTileP(h, x))) this._sig = null;   // rozetsiz bir karonun güç sensörü geldi
    let K = null;
    if (sig !== this._sig) { this._sig = sig; K = this._keep(view); this._build(view, tabs, lang, season); }
    if (K) (this._clrs || []).forEach((el) => { const o = K.open[(el._item || {}).entity]; if (o) { el._open = true; el._menu = o.m; } });
    this._update();
    if (K) K.top.forEach((x) => { const el = Array.prototype.filter.call(this.shadowRoot.querySelectorAll('.sub, .box'), (e) => this._keepId(e) === x[0])[0]; if (el) el.scrollTop = x[1]; });
  }

  // aynı sayfa yeniden kurulurken (koşullu öğe göründü, ayar değişti, cihaz geldi) kullanıcının bıraktığı yer kalsın: kaydırılmış kolon, açık iklim satırı
  _keepId(el) { return el.classList.contains('sub') ? 'c' + el.getAttribute('data-col') + ':' + el.getAttribute('data-sub') : 'b' + el.getAttribute('data-secs'); }
  _keep(view) {
    const k = this._config.edit ? null : view.id + '|' + (this._cat ? this._cat.cat + '|' + this._cat.room : ''), same = k !== null && this._keepK === k;
    this._keepK = k;
    if (!same) return null;
    const open = {}, top = [];
    (this._clrs || []).forEach((el) => { if (el._open && el._item) open[el._item.entity] = { m: el._menu }; });
    Array.prototype.forEach.call(this.shadowRoot.querySelectorAll('.sub, .box'), (el) => { if (el.scrollTop > 0) top.push([this._keepId(el), el.scrollTop]); });
    return { open: open, top: top };
  }

  // --- iskelet ---
  _build(tab, tabs, lang, season) {
    tab = lhdNormTab(tab);
    this._gTab = null;   // ızgara çizilirse yeniden atanır (_gStale)
    const h = this._hass, S = h.states;
    if (this.getAttribute('lang') !== lang) this.setAttribute('lang', lang);
    const tiles = [], tileItems = [], rows = [], rowIt = [], embeds = [], vals = [], cards = [], visW = [], ssItems = [], clrs = [], cams = [], ens = [];
    // şablonlu (A6) sabit yazılar: yer tutucu span, _update'te doldurulur
    const txs = (s) => (lpIsTpl(s) ? '<span data-tx="' + esc(s) + '">…</span>' : esc(s));
    const lecRooms = {};   // bu sekmede LEC'ten oynayan efekti sorulacak odalar
    // ayarda olup şu an HA'da olmayan cihazlar: gelince (ör. HA yeniden başladıktan sonra) pano yeniden kurulur
    this._missing = [];
    (tab.sections || []).forEach((s) => (s.entities || []).concat.apply(s.entities || [], (s._folds || []).map((F) => F.entities || [])).forEach((x) => { const e = lpEnt(x); if (e && !S[e.entity]) this._missing.push(e.entity); }));
    const edit = !!this._config.edit, editable = edit && !this._config.read_only, selected = this._config.selected || '';
    const phone = lpIsPhone(this._config);
    let curSec = '';
    // her öğe hangi bölümün kaçıncı öğesi: düzenleme modunda sürükle-bırak için
    const mark = (i) => ' data-sec="' + esc(curSec) + '" data-idx="' + i + '"';
    // düzenleme modunda koşulu şu an sağlanmayan öğe soluk görünür (normal panoda hiç çizilmez, yer kaplamaz)
    const hidA = (it) => (it._hid ? ' data-hid="1"' : '') + (it._oth ? ' data-oth="1"' : '');   // önizlemede başka sekmenin öğesi (soluk)
    // değer karosu (sensör, zamanlayıcı...): simge, değer, ad. Çubuk görünümünde yatay çubuk
    const valTile = (it, bar, c, sc) => {
      vals.push(it);
      const ic = lpIsLecIcon(it.icon) ? lpIcon(it.icon) : '<span class="lic mdic"></span>';
      if (bar) return '<div class="bar val" data-lv="' + lpLvOf(it, sc) + '" data-val="' + esc(it.entity) + '" data-vi="' + (vals.length - 1) + '"' + lpStyleA(lpItemStyle(it, 'bar', c)) + hidA(it) + mark(it._i) + '>' + ic + '<div class="bt"><div class="nm"></div><div class="pc"></div></div></div>';
      return '<div class="tile val' + (lpEnIsVal(it.entity) ? ' entl' : '') + (c && lpWide(it, c) ? ' wide" data-wide="1' : '') + '" data-lv="' + lpLvOf(it, sc) + '" data-fit="' + lpScnFit(it, c, lpLvOf(it, sc)) + '" data-sf="' + lpSfOf(it, sc) + '" data-val="' + esc(it.entity) + '" data-vi="' + (vals.length - 1) + '"' + lpStyleA(lpItemStyle(it, 'val', c)) + hidA(it) + mark(it._i) + '>' + ic + '<div class="vl"></div><div class="nm"></div>' + (it.secondary ? '<div class="sl"></div>' : '') + '</div>';
    };
    const emb = (tag, cfg, id, i, it) => {
      if (!lpHas(tag)) { rows.push(id); return '<div class="row" data-row="' + esc(id) + '"' + mark(i) + '></div>'; }
      embeds.push({ tag: tag, cfg: Object.assign({ language: lang }, cfg), it: it || null });
      return '<div class="emb' + (it && LP_EMB_H[it.height] ? ' hfix' : '') + '" data-emb="' + (embeds.length - 1) + '"' + (it && LP_EMB_H[it.height] ? ' style="min-height:' + LP_EMB_H[it.height] + 'px"' : '') + (it ? hidA(it) : '') + mark(i) + '></div>';
    };
    // canlı değer kartı (climate_style = live): Halo sensör kartının hesabı ve ayarları, solda değerin çizimi. _paintCv çizer
    const cvs = [], cvEl = (it, hc) => { cvs.push({ it: it, hc: hc }); return '<div class="clr clv cvv" data-cv="' + (cvs.length - 1) + '"' + hidA(it) + mark(it._i) + '></div>'; };
    // görünümü değiştirilmiş varlık öğesi (düğme ya da satır): simge, ad, değer/durum. _paintEnt çizer
    const ents = [];
    const entEl = (it, look) => {
      ents.push(it);
      const ei = ' data-ent="' + esc(it.entity) + '" data-ei="' + (ents.length - 1) + '"' + hidA(it) + mark(it._i);
      const ic = lpIsLecIcon(it.icon) ? lpIcon(it.icon) : '<span class="lic mdic"></span>';
      if (look === 'row') return '<div class="vrow"' + lpStyleA(lpItemStyle(it, 'row', 0)) + ei + '>' + ic + '<span class="rn"></span><span class="rv"></span></div>';
      return '<div class="scene ebtn"' + lpStyleA(lpItemStyle(it, 'scene', 0)) + ei + '><div class="si">' + ic + '</div><div class="sb"><b class="sn"></b><i class="sv"></i></div></div>';
    };
    // eylem öğesi (düğme) karo ya da satır görünümünde: dokununca düğme gibi çalışır (data-scene)
    const actEl = (s, it, look, c) => {
      const st = it.entity ? S[it.entity] : null, cc = it.color || '#5B8DEF';
      if (st && (!it.name || !it.icon) && visW.indexOf(it.entity) < 0) visW.push(it.entity);   // ad / simge HA'dan: değişince imza yeniden hesaplanır
      const name = it.name || (st ? st.attributes.friendly_name || it.entity : '');
      const icon = it.icon || (st && st.attributes.icon) || 'mdi:play';
      const ic = lpIcon(icon, 'acti', 'color:' + esc(cc));
      if (look === 'row') return '<div class="vrow act" style="--sc:' + esc(cc) + ';' + lpItemStyle(it, 'row', 0) + '" data-scene="' + esc(s._fk || s.id) + ':' + it._i + '"' + hidA(it) + mark(it._i) + '>' + ic + '<span class="rn">' + txs(name) + '</span></div>';
      if (look === 'bar') return '<div class="bar act" style="--sc:' + esc(cc) + ';' + lpItemStyle(it, 'bar', c) + '" data-scene="' + esc(s._fk || s.id) + ':' + it._i + '"' + hidA(it) + mark(it._i) + '>' + ic + '<div class="bt"><div class="nm">' + txs(name) + '</div></div></div>';
      const ac = lpActLive() ? lpActType(it, name, icon) : '';
      if (ac) return '<div class="tile act scn scn-s snq snap snact' + (ac === 'sengenel' ? ' scn-g' : '') + '" style="--sc:' + esc(cc) + ';' + lpActCols(ac, esc(cc), name) + lpItemStyle(it, 'tile', c) + '" data-scene="' + esc(s._fk || s.id) + ':' + it._i + '"' + hidA(it) + mark(it._i) + '>' + lpScnBoxH(ac, 's') + (ac === 'sengenel' ? ic : '') + '<div class="nm">' + txs(name) + '</div></div>';
      return '<div class="tile act" style="--sc:' + esc(cc) + ';' + lpItemStyle(it, 'tile', c) + '" data-scene="' + esc(s._fk || s.id) + ':' + it._i + '"' + hidA(it) + mark(it._i) + '>' + ic + '<div class="nm">' + txs(name) + '</div></div>';
    };
    const withIdx = (arr, norm) => (arr || []).map((x, i) => { const e = norm(x); return e ? Object.assign({ _i: i }, e) : null; }).filter(Boolean);
    // Bölüm serbest: öğeler sırayla, kendi türüne göre çizilir. Art arda gelen aynı türden öğeler bir grup olur:
    // karolar (ışık, priz, perde, fan... ve boş karo) bir ızgara, senaryo düğmeleri, iklim/süpürge kartları ve medya satırları alt alta.
    // Bölümde sadece karo varsa ızgara kutuyu doldurur (tablet panosundaki gibi); başka öğelerle birlikteyse karolar kare kalır.
    const tileGrid = (s, items, only) => {
      // Karo sayısı ayardaki kadar, ama sütun daraldıysa karolar 70 px'ten küçülmesin diye azalır (kanvas en az W piksel geniş)
      const cw = +(lpSettings().canvas || {}).width || 1280;   // _render'daki canvas bu fonksiyonda yok (PR #35'te karo çizen her pano boş kalıyordu)
      const sumW = widths.reduce((a, b) => a + b, 0), ci = Math.max(0, Math.min(widths.length - 1, s.col || 0));
      const inner = (cw - 8 - 20 * widths.length) * widths[ci] / sumW / splits[ci] - 12 - 40;
      // kaydırmalı çubuklar: bölüm ayarı look = 'bar' (her yerde) ya da 'phone' (telefonda otomatik)
      // telefon seçeneği Işıklar: Tek sıra (her öğe bir satır, kaydırarak parlaklık) ya da Karo; yoksa bölümün ayarı
      const pl = phone ? (s._phLook || lpPhoneCfg().lights) : 'auto';   // bölümün telefona özel görünümü önce gelir
      if (pl === 'rows' || (pl !== 'tiles' && (s.look === 'bar' || (s.look === 'phone' && phone)))) {
        const want = s.bar_columns || (items.length > 12 ? 3 : 2), bc = pl === 'rows' ? (s._phBc || 1) : phone ? Math.min(want, 2) : Math.max(1, Math.min(want, Math.floor((inner + 8) / 158))) || 2;
        // çubukların arasında büyük kart: tam satır; ince kart bir, ötekiler iki çubuk boyunda
        const fixB = !(only && !phone), fillB = !fixB, cel = items.some((x) => x._cel); if (cel) items = items.map((x) => (x._cel ? Object.assign({}, x, { size: lhdGozler(x).length > 2 ? bc + 'x3' : 'row' }) : x));
        // tablette satırlar kutuyu doldurur ama bir çubuk kutunun altıda birinden uzun olmaz; telefonda ya da başka öğelerle birlikteyken sabit yükseklik
        const br = Math.max(6, lpGridRows(items, bc));
        const dense = items.some((x) => x.size) ? ';grid-auto-flow:row dense' : '';
        return '<div class="bars' + (fillB ? '' : ' fixed') + '" data-sec="' + esc(s.id) + '" style="grid-template-columns:repeat(' + bc + ',minmax(0,1fr))' + (fillB ? ';grid-template-rows:repeat(' + br + ',minmax(' + (cel ? 100 : 60) + 'px,1fr))' : cel ? ';grid-auto-rows:minmax(' + (phone ? 58 : 72) + 'px,auto)' : '') + dense + (typeof s.gap === 'number' ? ';grid-gap:' + s.gap + 'px' : '') + '">' +
          items.map(lpTry((it) => {
            if (it._cel) return lpGoz(tekH(s, Object.assign({}, it, { _k: it._cel })), 'grid-column:1/-1;' + (it.size !== 'row' ? 'grid-row:span ' + it.size.split('x')[1] + ';' : ''));
            if (it._val) return valTile(it, true, bc, s);
            if (it._act) return actEl(s, it, 'bar', bc);
            if (!it.entity) return '<div class="bar ph"' + lpStyleA(lpItemStyle(it, 'bar', bc)) + hidA(it) + mark(it._i) + '>' + lpIcon(it.icon || 'mdi:lightbulb') + '<div class="bt"><div class="nm">' + esc(it.name || '') + '</div></div></div>';
            tiles.push(it.entity); tileItems.push(it);
            return '<div class="bar" data-lv="' + lpLvOf(it, s) + '" data-light="' + esc(it.entity) + '" data-ti="' + (tileItems.length - 1) + '"' + lpStyleA(lpItemStyle(it, 'bar', bc)) + hidA(it) + mark(it._i) + '><div class="bf"></div>' + (lpIsLecIcon(it.icon) ? lpIcon(it.icon) : '<span class="lic mdic"></span>') + '<div class="bt"><div class="nm"></div><div class="pc"></div></div></div>';
          })).join('') + '</div>';
      }
      // 4 ve daha çok satırda satırlar kutuyu doldurur; daha azında karolar kare kalır, altı boş kalır.
      // Kare için padding yüzdesi kullanılıyor (genişliğe göre); aspect-ratio eski Safari'de yok.
      const c = phone ? (s._phCols || Math.max(Math.min(s.tile_columns || 5, 3), Math.min(8, Math.floor(lpPhoneW(this) / 120)))) : Math.max(1, Math.min(s.tile_columns || 5, Math.floor((inner + 8) / 78))) || 5;
      const cel = items.some((x) => x._cel), gw = (phone ? lpPhoneW(this) - 30 : inner) / c; if (cel) items = items.map((x) => (x._cel ? Object.assign({}, x, { size: lhdGozBoy(x, c, gw) }) : x));
      const r = lpGridRows(items, c), fill = !phone && (r >= 4 || !!s.fill);
      // başka öğelerle aynı kutudaysa karolar kalan yeri doldurur, gerekirse kısalır (kartlar kendi yüksekliğinde kalır)
      const gs = 'grid-template-columns:repeat(' + c + ',minmax(0,1fr));grid-template-rows:repeat(' + r + ',' + (cel ? (fill ? 'minmax(108px,1fr)' : 'minmax(' + Math.max(108, Math.round(gw) - 8) + 'px,auto)') : fill ? (only ? 'minmax(84px,1fr)' : 'minmax(56px,1fr)') : '1fr') + ')' + (items.some((x) => x.size) ? ';grid-auto-flow:row dense' : '');
      const G = typeof s.gap === 'number' ? s.gap : 8, gs2 = gs + (typeof s.gap === 'number' ? ';grid-gap:' + G + 'px' : '');   // bölüm ayarı Aralık
      const open = cel && !fill ? '<div class="grid kisa" data-sec="' + esc(s.id) + '" style="' + gs2 + '">' : fill ? '<div class="grid" data-sec="' + esc(s.id) + '" style="' + gs2 + '">'
        : '<div class="gsq" data-sec="' + esc(s.id) + '" style="padding-bottom:calc((100% - ' + (G * (c - 1)) + 'px) / ' + c + ' * ' + r + ' + ' + (G * (r - 1)) + 'px)"><div class="grid" style="' + gs2 + '">';
      return open + items.map(lpTry((it) => {
        if (it._cel) return lpGoz(tekH(s, Object.assign({}, it, { _k: it._cel })), lpItemStyle({ size: it.size }, 'tile', c));
        if (it._val) return valTile(it, false, c, s);
        if (it._act) return actEl(s, it, 'tile', c);
        if (!it.entity) return '<div class="tile ph"' + lpStyleA(lpItemStyle(it, 'tile', c)) + hidA(it) + mark(it._i) + '>' + lpIcon(it.icon || 'mdi:lightbulb') + '<div class="nm">' + esc(it.name || '') + '</div></div>';
        tiles.push(it.entity); tileItems.push(it);
        return '<div class="tile' + (lpWide(it, c) ? ' wide" data-wide="1' : '') + '" data-lv="' + lpLvOf(it, s) + '" data-fit="' + lpScnFit(it, c, lpLvOf(it, s)) + '" data-sf="' + lpSfOf(it, s) + '" data-light="' + esc(it.entity) + '" data-ti="' + (tileItems.length - 1) + '"' + lpStyleA(lpItemStyle(it, 'tile', c)) + hidA(it) + mark(it._i) + '>' + (lpIsLecIcon(it.icon) ? lpIcon(it.icon) : '<span class="lic mdic"></span>') + '<div class="nm"></div>' + (it.secondary ? '<div class="sl"></div>' : '') + '</div>';
      })).join('') + (fill || cel ? '</div>' : '</div></div>');
    };
    const sceneBtn = (s, it, i) => {
      const lecOn = LEC.installed(h), k = lpLecKind(it), c = it.color || '#5B8DEF';
      let lec = '';
      if (k) {
        const room = k === 'open' ? (it.action.room || tab.area || '') : ((it.action.data && it.action.data.room) || '');
        if (room) lecRooms[room] = 1;
        lec = ' data-lk="' + esc(k) + '" data-lroom="' + esc(room) + '" data-lfx="' + esc((it.action.data && it.action.data.effect) || '') + '"';
      }
      const st = it.entity ? S[it.entity] : null;
      if (st && (!it.name || !it.icon) && visW.indexOf(it.entity) < 0) visW.push(it.entity);   // ad / simge HA'dan: değişince imza yeniden hesaplanır
      const name = it.name || (st ? st.attributes.friendly_name || it.entity : '');
      const icon = it.icon || (st && st.attributes.icon) || 'mdi:play';
      const ac = lpActLive() ? lpActType(it, name, icon) : '';
      return '<div class="scene' + (k ? ' lec' + (lecOn ? '' : ' na') : '') + (ac ? ' snq snact' : '') + '" style="--sc:' + esc(c) + ';' + (ac ? lpActCols(ac, esc(c), name) : '') + lpItemStyle(it, 'scene', 0) + '" data-scene="' + esc(s._fk || s.id) + ':' + i + '"' + lec + hidA(it) + mark(i) + '>' + (ac ? lpScnBoxH(ac, 'a') : '') + '<div class="si">' + (ac && ac !== 'sengenel' ? '' : lpIcon(icon, '', 'color:' + esc(c))) + '</div>' +
        (it.secondary ? '<span class="s2w"><b>' + txs(name) + '</b><i class="ss" data-ss="' + (ssItems.push(it) - 1) + '"></i></span>' : '<span>' + txs(name) + '</span>') + '</div>';
    };
    const camH = (s, x) => { cams.push(Object.assign({}, x, { _secRef: s.cam_refresh })); return '<div class="cam" data-cam="' + esc(x.entity) + '" data-cmi="' + (cams.length - 1) + '"' + hidA(x) + mark(x._i) + '><img alt="" draggable="false"><div class="cof">' + lpIcon('mdi:video-off') + '<span class="c0">' + esc(t(lang, 'cam_off')) + '</span><span class="c1">' + esc(t(lang, 'cam_nopic')) + '</span></div><div class="cnm"></div></div>'; };
    const petH = (x) => '<div class="petc' + (+x.height >= 1.5 ? ' big' : '') + '" data-pet="' + esc(x.pet) + '"' + (x.label ? ' data-plb="' + esc(String(x.label).slice(0, 40)) + '"' : '') + hidA(x) + mark(x._i) + '></div>';
    // tek öğe: senaryo düğmesi, kart, satır, kamera... (karolar tileGrid'de)
    const tekH = (s, x) => {
      if (x._k === 'camera') return camH(s, x);
      if (x._k === 'pet') return petH(x);
      if (x._k === 'scene') return sceneBtn(s, x, x._i);
      if (x._k === 'ebtn') return entEl(x, 'button');
      if (x._k === 'halo') {
        const hc = { type: 'custom:lemur-hd-sensor-card', entity: x.entity };
        const ms = lpMapStyle(x, S) || {};                              // duruma göre görünüm (renk, hareket, ad, simge, çerçeve)
        const cyS = lpCyIs(S[x.entity]) ? S[x.entity] : null;   // makine durumu: adı makinenin adı, alt satırı "Çalışıyor · 32 dk" (src/cycle.js)
        if (!cyS && S[x.entity].state === 'unavailable' && visW.indexOf(x.entity) < 0) visW.push(x.entity);   // ulaşılamıyor: gelince imza yeniden hesaplanır (makine durumuysa kart yeniden kurulur)
        const nm = typeof ms.name === 'string' && ms.name ? ms.name : x.name || (cyS && cyS.attributes.device_name), icn = typeof ms.icon === 'string' && ms.icon ? ms.icon : x.icon;
        if (nm) hc.name = nm;
        if (icn && !lpIsLecIcon(icn)) hc.icon = icn;
        if (lpEnIsVal(x.entity)) { const ex = Array.isArray(x.extra) ? x.extra : lpEnHaloExtra(x.entity, S); if (ex.length) hc.extra = ex; if (!Array.isArray(x.extra)) lpEnHaloExtra(x.entity, null).forEach((q) => { if (visW.indexOf(q) < 0) visW.push(q); }); }   // enerji değeri: altında ilgili değerler, iklim kartı boyunda
        const hcol = lpMapColor(x, S) || x.color;                       // sabit renk ya da duruma göre renk
        if (hcol) hc.color = LP_HALO_RGB[hcol] || hcol;
        const hfx = LP_HALO_FX.indexOf(ms.effect) >= 0 ? ms.effect : (LP_HALO_FX.indexOf(x.effect) >= 0 ? x.effect : '');
        if (hfx) hc.effect = hfx;
        const xi = ms.frame ? Object.assign({}, x, { _frame: hc.color || '#FF3737', _frameFx: hfx }) : x;
        if (cyS) xi._cy = 1;
        if (lpClimLive() && lpHas('lemur-hd-sensor-card')) return cvEl(xi, hc);
        return emb('lemur-hd-sensor-card', hc, x.entity, x._i, xi);
      }
      if (x._k === 'energy') { ens.push(x); return '<div class="enc en-' + esc(x.energy) + (lpEnIsLook(x) ? ' enlook' : '') + '" data-en="' + (ens.length - 1) + '"' + hidA(x) + mark(x._i) + '></div>'; }
      // kart olarak eklenmiş Halo sensör kartı: canlı görünümde öbür değerlerle aynı
      if (x._k === 'card' && lpClimLive() && lpHas('lemur-hd-sensor-card') && /^custom:lemur-(?:hd-)?sensor-card$/.test(x.card.type || '') && S[x.card.entity]) return cvEl(Object.assign({}, x, { entity: x.card.entity, name: x.name || x.card.name, icon: x.icon || x.card.icon }), Object.assign({}, x.card));
      // iklim ve süpürge kartı da canlı görünümde panonun öbür iklim kartları gibi
      if (x._k === 'card' && lpClimLive() && /^custom:lemur-(?:hd-)?(?:climate|vacuum)-card$/.test(x.card.type || '') && S[x.card.entity]) { const q = Object.assign({}, x.card, x); delete q.type; delete q.card; q.entity = x.card.entity; clrs.push(q); return '<div class="clr' + (/vacuum-card$/.test(x.card.type) ? ' vac' : '') + '" data-clr="' + (clrs.length - 1) + '"' + hidA(x) + mark(x._i) + '></div>'; }
      if (x._k === 'card') { cards.push(x); return '<div class="emb hc' + (LP_EMB_H[x.height] ? ' hfix" style="min-height:' + LP_EMB_H[x.height] + 'px' : '') + '" data-hc="' + (cards.length - 1) + '"' + hidA(x) + mark(x._i) + '></div>'; }
      if (x._k === 'sub') return '<div class="subt' + (x._catSub ? ' csub' : '') + '"' + hidA(x) + mark(x._i) + '>' + esc(x.subtitle) + '</div>';
      const c = Object.assign({}, x); delete c._i; delete c._k; delete c._cel; if (x._cel) delete c.size; delete c._val; delete c._hid; delete c._act; delete c._oth;
      if (x._k === 'climate' && lpClimRow()) { clrs.push(x); return '<div class="clr" data-clr="' + (clrs.length - 1) + '"' + hidA(x) + mark(x._i) + '></div>'; }
      if (x._k === 'climate') return emb('lemur-hd-climate-card', Object.assign(c, { type: 'custom:lemur-hd-climate-card' }), x.entity, x._i, x._oth ? { _oth: true } : undefined);
      if (x._k === 'vacuum' && lpClimRow()) { clrs.push(x); return '<div class="clr vac" data-clr="' + (clrs.length - 1) + '"' + hidA(x) + mark(x._i) + '></div>'; }
      if (x._k === 'vacuum') return emb('lemur-hd-vacuum-card', Object.assign(c, { type: 'custom:lemur-hd-vacuum-card' }), x.entity, x._i, x._oth ? { _oth: true } : undefined);
      if (x._k === 'media' && lpClimLive()) { cvs.push({ it: x, m: 1 }); return '<div class="clr clv cvm1" data-cv="' + (cvs.length - 1) + '"' + hidA(x) + mark(x._i) + '></div>'; }
      rows.push(x.entity); rowIt.push(x); return '<div class="row" data-row="' + esc(x.entity) + '" data-ri="' + (rowIt.length - 1) + '"' + hidA(x) + mark(x._i) + '></div>';
    };
    // satırlar yan yana en çok üç; dar kutuda ad okunsun diye her biri en az 185 px (sayı elle seçildiyse o)
    const rwN = (s, g) => (phone || g.full ? 1 : Math.max(1, Math.min(s.row_columns || 3, g.items.length)));
    const bodyOf = (s) => {
      const lecOn = LEC.installed(h);
      const all = (s.entities || []).map((x, i) => {
        const k = lhdKind(x); if (!k) return null;
        const it = typeof x === 'string' ? { entity: x } : x;
        if (it.entity && !S[it.entity]) return null;                                // HA'da (şimdilik) yok
        if (k === 'scene' && lpLecKind(it) && !lecOn && !edit) return null;          // LEC kurulu değilse LEC düğmesi görünmez
        if (it.visible && it.visible.entity && visW.indexOf(it.visible.entity) < 0) visW.push(it.visible.entity);
        const sce = it.state_colors && (it.state_colors.entity || it.entity);
        if (sce && visW.indexOf(sce) < 0) visW.push(sce);
        // telefonda gizlenen öğe (yalnız telefon düzenleme önizlemesinde listede kalır) koşulu sağlanmayan öğe gibi soluk görünür
        const hid = (!!s._phHide && s._phHide.indexOf(lhdItemKey(x)) >= 0) || (!!s._hidIdx && s._hidIdx.indexOf(i) >= 0) || (!!it.visible && !lpVisible(it.visible, S));
        if (hid && !edit) return null;                                              // koşul sağlanmıyor: çizilmez, boşluk kalmaz
        // görünüm (look): eylem öğesi karo/satır, varlık öğesi düğme/satır, değer öğesi Halo kartı. Verilmezse türünün bugünkü görünümü
        const lk = it.look, d0 = it.entity ? it.entity.split('.')[0] : '';
        const base = { _i: i, _hid: hid };
        if (k === 'scene' && lk === 'tile') return Object.assign(base, { _k: 'tile', _act: true }, it);
        if (k === 'scene' && lk === 'row') return Object.assign(base, { _k: 'vrow', _act: true }, it);
        if ((k === 'value' || k === 'tile' || k === 'climate' || k === 'vacuum' || k === 'media') && it.entity && (lk === 'button' || lk === 'row')) return Object.assign(base, { _k: lk === 'row' ? 'vrow' : 'ebtn', _val: k === 'value' }, it);
        // Stil seç'te "Sade" (climate_style rows): Halo görünümlü değer de sade satır çizilir (tam genişlik); öğenin kayıtlı görünümü değişmez
        if (k === 'value' && lk === 'halo' && LP_HALO_DOMAINS.indexOf(d0) >= 0) return lpClimStyle() === 'rows' ? Object.assign(base, { _k: 'vrow', _val: true, _full: true }, it) : Object.assign(base, { _k: 'halo' }, it);
        if (k === 'energy') return LP_EN_TYPES.indexOf(it.energy) >= 0 ? Object.assign(base, it, { _k: 'energy' }) : null;
        return Object.assign(base, { _k: k === 'ph' || k === 'value' ? 'tile' : k, _val: k === 'value' }, it);
      }).filter(Boolean);
      if (!all.length) return null;
      all.forEach((x) => { if (x.size && ['camera', 'pet', 'energy', 'card', 'climate', 'vacuum', 'media'].indexOf(x._k) >= 0) { x._cel = x._k; x._k = 'tile'; } });   // boyutu seçilmiş büyük kart: karoların ızgarasında durur (src/kutu.js)
      // iklim: bölümde hem klima hem petek varsa mevsime göre biri gösterilir (başlıkta Yaz/Kış düğmesi)
      const isAC = (x) => (x.kind ? x.kind === 'ac' : (S[x.entity].attributes.hvac_modes || []).indexOf('cool') >= 0);
      const cl = all.filter((x) => x._k === 'climate'), both = !this._config.wall && cl.some(isAC) && cl.some((x) => !isAC(x));   // duvar ekranında seçilen klima da petek de hep durur
      cl.forEach((x) => { if (visW.indexOf(x.entity) < 0) visW.push(x.entity); });   // hvac_modes gelince / değişince imza yeniden hesaplanır
      const items0 = both ? all.filter((x) => x._k !== 'climate' || (season === 'winter' ? !isAC(x) : isAC(x))) : all;
      // kategori sayfasının oda ara başlığı: altında (mevsime göre) cihaz kalmadıysa çizilmez
      const items = items0.filter((x, i, arr) => !x._catSub || (arr[i + 1] && !arr[i + 1]._catSub));
      if (!items.length) return null;
      const groups = [];
      items.forEach((x) => { const g = groups[groups.length - 1]; if (g && g.k === x._k && !g.full === !x._full && (x._k === 'tile' || x._k === 'vrow' || x._k === 'pet' || x._k === 'camera')) g.items.push(x); else groups.push({ k: x._k, items: [x], full: !!x._full }); });
      const hasTiles = groups.some((g) => g.k === 'tile'), onlyTiles = groups.length === 1 && hasTiles;
      const html = groups.map((g) => {
        if (g.k === 'tile') return tileGrid(s, g.items, onlyTiles);
        // besleme kartları: kutuya sığdığı kadar yan yana (en az 220 px)
        // kameralar: anlık görüntü karosu (16:9); kutuya sığdığı kadar yan yana, her biri en az 240 px (telefonda tek sütun). Dokununca canlı görüntü penceresi
        // "Satırda kaç kamera" (s.cam_columns 1-4) seçiliyse o kadar; telefonda en fazla 2
        const camN = Math.max(0, Math.min(4, +s.cam_columns || 0)), camP = phone ? Math.min(camN || 1, 2) : camN;
        if (g.k === 'camera') return '<div class="cams" style="grid-template-columns:' + (camP ? 'repeat(' + camP + ',minmax(0,1fr))' : 'repeat(auto-fit,minmax(240px,1fr));grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))') + '">' +
          g.items.map((x) => camH(s, x)).join('') + '</div>';
        if (g.k === 'pet') return '<div class="pets">' + g.items.map(petH).join('') + '</div>';
        // satırlar: ince yatay satırlar, kutuya sığdığı kadar yan yana (en az 170 px)
        if (g.k === 'vrow') return '<div class="vrows' + (g.full ? ' vfull' : '') + '" style="grid-template-columns:repeat(' + rwN(s, g) + ',minmax(0,1fr))' + (rwN(s, g) > 1 && !s.row_columns ? ';grid-template-columns:repeat(auto-fit,minmax(max(185px,calc((100% - ' + (8 * (rwN(s, g) - 1) + 2) + 'px) / ' + rwN(s, g) + ')),1fr))' : '') + '">' +
          g.items.map(lpTry((x) => (x._act ? actEl(s, x, 'row') : entEl(x, 'row')))).join('') + '</div>';
        return g.items.map(lpTry((x) => tekH(s, x))).join('');
      }).join('');
      // başlık biçimi: karo ya da düğmeyle başlayan bölüm büyük başlık, kartla başlayan küçük başlık
      const first = groups[0].k;
      // kare karolu (gsq) kutu da içeriğinden kısa olamaz (alttaki karo kesilmez)
      return { kind: first === 'tile' || first === 'scene' ? 'md' : 'hd', spread: !hasTiles, mix: hasTiles && !onlyTiles, season: both, html: html, fit: html.indexOf('class="gsq"') >= 0 };
    };

    // Her bölüm bir kutu. Yerleşim: kolonlar (genişlik oranı) ve her kolonun içinde 1-3 eşit sütun (tab.splits). Bölümün yeri: col + sub.
    // Düzenleme modunda boş bölüm de bir kutu olarak görünür (içine sürüklenebilsin diye).
    const widths = lpWeights(tab), splits = lpSplits(tab, widths.length);
    const cols = widths.map((w, i) => { const a = []; for (let j = 0; j < splits[i]; j++) a.push([]); return a; });
    const gbx = [];   // serbest ızgarada her bölümün kutusu
    (tab.sections || []).forEach((s) => {
      const ci = Math.max(0, Math.min(cols.length - 1, s.col || 0)), sj = Math.max(0, Math.min(splits[ci] - 1, s.sub || 0));
      curSec = s.id;
      let b = bodyOf(s);
      (s._folds || []).forEach((F) => {   // katlanır grup: başlık çubuğu (ışık çubuğu boyunda) ve altında öğeleri; açık/kapalı localStorage'da
        const fb = bodyOf(F); if (!fb) return;
        const FE = (F.entities || []).filter((x) => { const e = lpEnt(x); if (e && !S[e.entity]) return false; return !(x && typeof x === 'object' && x.visible && !lpVisible(x.visible, S)); });   // HA'da olmayan ya da koşulu yüzünden gizli öğe sayılmaz
        const ids = FE.map((x) => (typeof x === 'string' ? x : x && x.entity)).filter(Boolean), op = lpFoldOpen(F._fk);
        const fh = '<div class="fh' + (op ? ' open' : '') + '" data-fold="' + esc(F._fk) + '">' + lpIcon(F._foldIcon || 'mdi:chevron-down-box-outline') + '<b>' + esc(F._foldName || t(lang, 'fold_more')) + '</b>' +
          '<span class="fc" data-fn="' + FE.length + '" data-fcnt="' + esc(ids.join(',')) + '">' + esc(t(lang, 'fold_n', { n: FE.length })) + '</span><span class="fch"><ha-icon icon="mdi:chevron-down"></ha-icon></span></div>' +
          '<div class="fbd"' + (op ? '' : ' hidden') + '>' + fb.html + '</div>';
        // senaryo kutusu (spread) yayılı kalır; karo kutusu karışık olur (v0.29.6: senaryolarda grup açılınca kalan düğmeler daralıyordu)
        b = b ? Object.assign({}, b, { html: b.html + fh, mix: b.spread ? b.mix : true, fit: b.fit || fb.fit }) : Object.assign({}, fb, { html: fh, mix: fb.spread ? fb.mix : true });
      });
      if (!b && edit) b = { kind: 'md', html: '<div class="eph" data-sec="' + esc(s.id) + '">' + esc(t(lang, 'edit_empty')) + '</div>' };
      if (!b) return;
      cols[ci][sj].push({ title: s.title || '', kind: b.kind, season: !!b.season, spread: b.spread, mix: b.mix, fit: !!b.fit, html: b.html, secs: [s.id].concat(edit && s._srcs ? s._srcs : []), oth: !!s._oth, grow: parseFloat(s.grow) > 0 ? parseFloat(s.grow) : 1, gap: typeof s.gap === 'number' ? s.gap : null,
        fill: !!s.fill, align: !s.fill && (s.align === 'center' || s.align === 'spread') ? s.align : '' });   // doldururken hizalama yok (aralık kaybolmasın)
      gbx.push({ s: s, b: cols[ci][sj][cols[ci][sj].length - 1] });
    });
    const used = [];
    cols.forEach((c, i) => { if (editable || c.some((x) => x.length)) used.push(i); });   // düzenlemede boş kolon da görünür

    // Lemur Light Effect Card kuruluysa üst şeridin sonunda "Efektler": efekt ekranını bu sekmenin odasıyla açar (ayarlardan kapatılabilir)
    const navFx = lpLecNav(h) ? '<div class="navb fxb" data-navfx><div class="ni">' + lpIcon('mdi:creation') + '</div><div class="nn">' + esc(t(lang, 'effects')) + '</div></div>' : '';
    const nlv = lpNavLive(), nvT = (x) => (nlv ? lpNavType(x) : null);
    const navBtns = tabs.map((x) => { const q = nvT(x); return '<div class="navb' + (x.id === tab.id ? ' sel' : '') + (q ? ' snq snnv' + (LP_SCN_LTS.indexOf(q[0]) < 0 ? ' snap' : '') : nlv ? ' snnb' : '') + '"' + (q ? ' style="--sc1:' + (LP_SCN_BC[q[0]] || '#FFB454') + ';--sc3:#FFE9C2"' : '') + ' data-nav="' + esc(x.id) + '">' + (q ? lpScnBoxH(q[0], 'n', q[1]) : '') + '<div class="ni">' + (q ? '' : lpIcon(x.icon || 'mdi:home-outline')) + '</div><div class="nn">' + esc(x.name) + '</div>' + lpTabSensors(x) + '</div>'; }).join('');
    const hc = this._header = lpHeaderCfg(), headerHtml = this._headerLast = this._headerHtml();
    const hiClass = hc.date || hc.weather ? ' hasinfo' : '';
    const clock0 = '<div class="clock' + (hc.date || hc.weather ? ' hinfo' + (!phone && (lpNavCfg().h || 155) >= 130 ? ' hwr' : '') : '') + '"' + (!headerHtml ? ' hidden' : '') + '>' + headerHtml + '</div>';
    const bbc = lpBrightCfg();
    this._bbTab = tab;
    // telefon düzeninde (telefon, dikey tablet) saatte parlaklık: üstteki sayfa adı + saat satırı kaydırılır (v0.28.11)
    const bbPh = bbc.on && bbc.phone && phone && !edit;
    // telefonda İklim sayfası: bölüm başlığı yok, yaz / kış geçişi sayfa adının kendisi; simge yalnız dokununca kısa süre görünür (v0.32)
    const phd = (name, ssn) => { const b = '<b' + (ssn ? ' class="pssn' + (this._ssnT && Date.now() - this._ssnT < 1500 ? ' show' : '') + '" data-season="1"' : '') + '>' + esc(name) + (ssn ? lpIcon(season === 'winter' ? 'mdi:snowflake' : 'mdi:white-balance-sunny', 'season') : '') + '</b>'; return bbPh
      ? '<div class="phd bbar' + hiClass + (bbc.always ? ' bbal' : '') + '" data-bbar><div class="bbf"></div>' + b + '<span class="bbv"></span>' + clock0 + '</div>'
      : '<div class="phd' + hiClass + '">' + b + clock0 + '</div>'; };
    const clock = bbc.on && !phone ? '<div class="bbar' + (bbc.box ? ' bbbox' : '') + (bbc.always ? ' bbal' : '') + '" data-bbar><div class="bbf"></div>' +
      (bbc.icon ? lpIcon('lhd:bulb-bright', 'bbi') : '') + clock0 + '<span class="bbv"></span></div>' : clock0;
    const nc = lpNavCfg(), nst = (nc.w ? '--lp-nav-w:' + nc.w + 'px;' : '') + (nc.h ? '--lp-nav-h:' + nc.h + 'px;' : '');
    // kolona hizala: düğmeler ilk N kolonun üstünü eşit paylaşır, sağ kenarları N. kolonun kutusuyla aynı çizgide biter;
    // Efektler (içeride değilse) ve saat kalan kolonların üstünde. Telefonda ve kolon sayısı yetmezse normal şerit.
    // Kolonu az olan sekmede (ör. tek sütunluk Kameralar sekmesi) şerit kaymasın: hizalama yeterli kolonu olan ilk sekmenin
    // kolonlarına göre yapılır; şerit o kolon oranlarıyla ayrı bir ızgarada çizilir (aynı aralıkla, böylece düğmeler aynı yerde kalır).
    // Kolonları farklı olan sekmede de (ör. 30/40/30 Enerji, tek sütunluk Kameralar) şerit kaymasın: hizalama her sekmede aynı
    // referans sekmeye göre yapılır (yeterli kolonu olan ilk sekme). Referans sekmenin kendisi normal ızgarada çizilir.
    const nsm = !phone && nc.h && nc.h < 150 ? ' nsm' : '';
    let navCols = 0, navRef = null;
    if (!phone && nc.cols > 0) {
      const refUsed = (T) => { const w = lpWeights(T), u = []; w.forEach((x, i) => { if ((T.sections || []).some((s) => Math.min(Math.max(0, +s.col || 0), w.length - 1) === i && (s.entities || []).length)) u.push(w[i]); }); return u; };
      let ref = null;
      for (let k = 0; k < tabs.length && !ref; k++) { const u = refUsed(tabs[k]); if (u.length > nc.cols) { ref = tabs[k]; navRef = u; } }
      const same = ref && (ref.id === tab.id || JSON.stringify(navRef) === JSON.stringify(used.map((i) => widths[i])));
      if (same || !ref) { navRef = null; navCols = nc.cols < used.length ? nc.cols : 0; } else navCols = nc.cols;
    }
    const navPos = (a, b) => (navRef ? 'grid-column:' + a + ' / ' + b + ';grid-row:1;' : 'grid-area:1 / ' + a + ' / 2 / ' + b + ';');
    const nav0 = navCols
      ? '<div class="nav navl' + nsm + '" style="' + navPos(1, navCols + 1) + nst + '">' + navBtns + (nc.fx_in ? navFx : '') + '</div>' +
        '<div class="nav navr" style="' + navPos(navCols + 1, -1) + nst + '">' + (nc.fx_in ? '' : navFx) + clock + '</div>'
      : '<div class="nav' + nsm + '"' + (nst ? ' style="' + nst + '"' : '') + '>' + navBtns + navFx + clock + '</div>';
    const nav = navRef ? '<div class="navg" style="grid-area:h;display:grid;grid-column-gap:12px;min-width:0;grid-template-columns:' + navRef.map((w) => 'minmax(0,' + w + 'fr)').join(' ') + '">' + nav0 + '</div>' : nav0;
    // telefon: odalar ya da kategoriler altta (uygulama gibi); üstte yalnız sayfanın adı ve saat
    const pcf = lpPhoneCfg(), pbOn = phone && pcf.nav !== 'top';
    // önizlemede (düzenleme) kategori çubuğu görünür ama sayfa sekmenin kendisidir: üstte sekmenin adı
    const cv = pbOn ? (this._cat || (edit && pcf.nav === 'cats' ? lpCatView(tabs, tab) : null)) : null, cvPage = cv && (!edit || !!this._cat);   // önizleme de telefondaki sayfayı çizer (#24)
    let pHead = '', pBar = '';
    if (pbOn) {
      const fxI = lpLecNav(h) ? '<div class="pbi fxb" data-navfx>' + lpIcon('mdi:creation') + '<span>' + esc(t(lang, 'effects')) + '</span></div>' : '';
      if (cv) {
        pBar = cv.cats.map((c) => '<div class="pbi' + (c === cv.cat ? ' sel' : '') + '" data-cat="' + c + '">' + lpIcon(LP_CAT_IC[lpCatName(cv, c)]) + '<span>' + esc(t(lang, 'c_' + lpCatName(cv, c))) + '</span></div>').join('') + fxI;
        if (cvPage) { const rt = cv.rooms.filter((T) => T.id === cv.room)[0]; this._bbTab = cv.cat === 'lights' ? (rt || null) : tab; }   // Işıklar: seçili oda (Hepsi: sayfadaki ışıklar)
        pHead = phd(cvPage ? t(lang, 'c_' + lpCatName(cv, cv.cat)) : tab.name || '', cvPage && cv.cat === 'climate' && cols.some((c) => c.some((u) => u.some((b) => b.season)))) + (edit && tab._pvw ? lpPvNote(tab._pvw, cv, lang) : '') +
          (cvPage && cv.rooms.length > 1 ? '<div class="ppills">' + ['all'].concat(cv.rooms.map((T) => T.id)).map((id) => { const T = cv.rooms.filter((x) => x.id === id)[0]; return '<div class="pp' + (id === cv.room ? ' sel' : '') + '" data-room="' + esc(id) + '">' + esc(T ? T.name : t(lang, 'c_all')) + '</div>'; }).join('') + '</div>' : '');
      } else {
        pBar = tabs.map((x) => '<div class="pbi' + (x.id === tab.id ? ' sel' : '') + '" data-nav="' + esc(x.id) + '">' + lpIcon(x.icon || 'mdi:home-outline') + '<span>' + esc(x.name) + '</span></div>').join('') + fxI;
        pHead = phd(tab.name || '');
      }
      pBar = '<div class="pbar">' + pBar + '</div>';
    }
    const seasonIcon = lpIcon(season === 'winter' ? 'mdi:snowflake' : 'mdi:white-balance-sunny', 'season');
    // aynı sütunda birden çok kutu varsa yükseklikler "grow" oranında paylaşılır (düzenlemede aradaki çizgi sürüklenerek değişir)
    // fill: öğeler kutunun yüksekliğini doldurur; align: içeriğe göre olan kutuda öğeler ortada ya da eşit aralıkla
    const boxHtml = (b, multi) => '<div class="box' + (b.spread ? ' spread' : '') + (b.mix ? ' mix' : '') + (b.fit ? ' fit' : '') + (b.fill ? ' fill' : '') + (b.align ? ' al-' + b.align : '') + (edit && b.secs.indexOf(selected) >= 0 ? ' selbox' : '') + (b.oth ? ' oth' : '') + '" data-secs="' + esc(b.secs.join(',')) + '"' +
      (multi || b.gap !== null ? ' style="' + (multi ? 'flex:' + b.grow + ' 1 0px;min-height:auto;' : '') + (b.gap !== null ? '--lp-gap:' + b.gap + 'px;--lp-gapg:' + b.gap + 'px' : '') + '"' : '') + '>' +
      (editable ? '<div class="bgrip" title="' + esc(t(lang, 'drag_box')) + '"><ha-icon icon="mdi:drag"></ha-icon></div>' : '') +
      (b.title ? '<div class="title ' + b.kind + (b.season ? ' season" data-season="1">' + seasonIcon : '">') + '<span>' + esc(b.title) + '</span></div>' : '') +
      b.html + '</div>';   // spread: başlık da dahil hepsi kutuya eşit aralıkla dağılır (tablet panosundaki justify-content: space-between)
    const subHtml = (i, j, boxes) => '<div class="sub" data-col="' + i + '" data-sub="' + j + '">' +
      (boxes.length ? boxes.map((b) => boxHtml(b, boxes.length > 1)).join('')
        : '<div class="box colempty"><span>' + esc(t(lang, 'col_empty')) + '</span><button class="addsec" data-addsec="' + i + ':' + j + '">+ ' + esc(t(lang, 'add_section')) + '</button>' +
          (j === 0 && widths.length > 1 && cols[i].every((x) => !x.length) ? '<button class="addsec coldel" data-coldel="' + i + '">− ' + esc(t(lang, 'col_del')) + '</button>' : '') + '</div>') + '</div>';
    let grid, body;
    if (phone) {
      // telefon: kolonlar soldan sağa, sütunlar sırayla alt alta; boş sütun yer kaplamaz
      grid = '';
      const bx = [];
      const gy = (x) => { const g = x.s.g || {}; return g.y === undefined ? 999 : +g.y || 0; };   // yeri olmayan bölüm tablette olduğu gibi en altta
      if (tab.layout === 'grid' && !tab._ph) gbx.slice().sort((a, b) => gy(a) - gy(b) || ((a.s.g || {}).x || 0) - ((b.s.g || {}).x || 0)).forEach((x) => bx.push(x.b));   // ızgarada okuma sırası
      else cols.forEach((c) => c.forEach((boxes) => boxes.forEach((b) => bx.push(b))));
      body = '<div class="pcol">' + (bx.length ? bx.map((b) => boxHtml(b, false)).join('') : '<div class="box empty">' + esc(t(lang, 'empty')) + '</div>') + '</div>';
    } else if (tab.layout === 'grid' && gbx.length) {
      // serbest ızgara: geniş ekranda 12, dikeyde 6 sütun; ekrana sığdır ya da sabit satırla kaydır
      const C = lpGridC(this, tab), P = lpGridPos(tab, C, gbx.map((x) => x.s.id));
      let rows = 0; gbx.forEach((x) => { const p = P[x.s.id]; if (p) rows = Math.max(rows, p.y + p.h); });
      const fit = tab.gfit !== false, R0 = fit ? Math.max(+tab.grows || 12, rows) : rows + (edit ? 2 : 0);
      if (fit && !edit) lpGFill(Object.keys(P).map((k) => P[k]), C, R0);   // panoda boş hücre kalmaz (düzenlemede gerçek yerler görünür)
      this._gC = C; this._gR = R0; this._gTab = tab;
      grid = 'grid-template-columns:1fr;grid-template-areas:\'h\' \'c0\'';
      body = '<div class="gl' + (fit ? ' gfit' : ' gscr') + '" data-gl style="grid-area:c0;grid-template-columns:repeat(' + C + ',minmax(0,1fr));grid-template-rows:repeat(' + R0 + ',' + (fit ? 'minmax(0,1fr)' : (+tab.growh || 70) + 'px') + ')">' +
        gbx.map((x) => { const p = P[x.s.id]; return '<div class="gcell" data-gsec="' + esc(x.s.id) + '" style="grid-column:' + (p.x + 1) + ' / span ' + p.w + ';grid-row:' + (p.y + 1) + ' / span ' + p.h + '">' + boxHtml(x.b, false) + (editable ? '<i class="grz" title="' + esc(t(lang, 'drag_size')) + '"></i>' : '') + '</div>'; }).join('') + '</div>';
    } else if (used.length) {
      // kolon genişlikleri oran (fr): kolon sayısı ne olursa olsun ekrana sığar, aralıklar taşırmaz
      grid = 'grid-template-columns:' + used.map((i) => 'minmax(0,' + widths[i] + 'fr)').join(' ') + ';grid-template-areas:\'' + used.map(() => 'h').join(' ') + '\' \'' + used.map((i) => 'c' + i).join(' ') + '\'';
      body = used.map((i) => {
        // normal panoda boş sütun yer kaplamaz; düzenlemede görünür
        const subs = cols[i].map((boxes, j) => ({ j: j, boxes: boxes })).filter((x) => editable || x.boxes.length);
        return '<div class="col" data-col="' + i + '" style="grid-area:c' + i + '"><div class="subs" style="grid-template-columns:repeat(' + subs.length + ',minmax(0,1fr))">' +
          subs.map((x) => subHtml(i, x.j, x.boxes)).join('') + '</div></div>';
      }).join('');
    } else {
      grid = 'grid-template-columns:1fr;grid-template-areas:\'h\' \'c0\'';
      body = '<div class="col" style="grid-area:c0"><div class="subs"><div class="sub"><div class="box empty">' + esc(t(lang, 'empty')) + '</div></div></div></div>';
    }
    const R = this.shadowRoot;
    R.innerHTML = '<style>' + CSS + LP_FX_CSS + '</style><div class="wrap ic-' + lpIconMode() + (lpIconTintLight() ? ' ic-lightc' : '') + (edit ? ' edit' : '') + (phone ? ' phone' + (lpPhoneCfg().flat ? ' flat' : '') : '') + (pbOn ? ' pb' : '') + (lpBgLight(phone ? lpPhoneMerge(lpSettings()) : lpSettings(), phone && ((lpSettings().phone || {}).style || {}).bg ? null : tab) ? ' bglight' : '') + '" style="' + grid + ';--lp-ic-on:' + lpIconTint() + '">' + (pbOn ? pHead : nav) + body + pBar + '</div>';
    // açık enerji penceresi yeniden çizimde silinmesin (v0.35.1: telefon döndürülünce kayboluyor, açık sayılmaya devam ediyordu)
    if (this._enP && this._enP.el) { if (this._enP.el.classList.contains('ph') === phone) { R.appendChild(this._enP.el); setTimeout(() => { if (this._enP) lpPauseUnder(true); }, 0); } else this._enClose(); }

    // gömülü kartlar
    this._embeds = [];
    R.querySelectorAll('[data-emb]').forEach((ph) => {
      const spec = embeds[+ph.getAttribute('data-emb')];
      const el = document.createElement(spec.tag);
      try { el.setConfig(spec.cfg); } catch (e) { ph.textContent = String((e && e.message) || e); return; }
      if (spec.it && spec.it._cy) el._lpCy = spec.cfg.entity;   // makine durumu: değeri yazıyla
      el.hass = el._lpCy ? lpCyHass(h, el._lpCy, lang) : h;
      ph.appendChild(el);
      this._embeds.push(el);
      if (spec.it) ph._item = spec.it;
      if (spec.it && spec.tag === 'lemur-hd-sensor-card' && el.shadowRoot) { const st = document.createElement('style'); st.textContent = lpHaloStyle(spec.it); el.shadowRoot.appendChild(st); }
      // hâle öğesinin dokun / basılı tut ayarını aşağıdaki şeffaf katman (tapov) çalıştırır; burada ikinci bir dinleyici eklenmez (v0.35.1: çift çalışıyordu)
    });
    // gömülü HA kartları (HA'nın kart yardımcısıyla; yüklenemezse kısa uyarı)
    R.querySelectorAll('[data-hc]').forEach((ph) => {
      const ci = cards[+ph.getAttribute('data-hc')];
      ph._item = ci;
      // kart kendini yeniden kurdurunca (ll-rebuild) eskisi listeden çıkar
      lpMountCard(ph, ci.card, () => this._hass, lang, (el) => { if (!ph.isConnected || !this._embeds) return; const o = this._embeds.indexOf(ph._emb); if (o >= 0) this._embeds.splice(o, 1); ph._emb = el; this._embeds.push(el); });
    });
    this._txEls = Array.prototype.slice.call(R.querySelectorAll('[data-tx]'));
    this._ssEls = []; R.querySelectorAll('[data-ss]').forEach((el) => { el._item = ssItems[+el.getAttribute('data-ss')]; this._ssEls.push(el); });
    this._pets = []; R.querySelectorAll('[data-pet]').forEach((el) => this._pets.push(el)); lpMvStart(this);
    // enerji kartları: veri src/energy.js'ten (HA enerji ayarları ve kayıtları); anlık değer değişince yeniden çizilir
    const enDn = () => { this._enDownT = Date.now(); };   // basış ile bırakış arasına yeniden çizim girmesin (v0.33)
    this._ens = []; R.querySelectorAll('[data-en]').forEach((el) => { el._item = ens[+el.getAttribute('data-en')]; this._ens.push(el); el.addEventListener('touchstart', enDn, { passive: true }); el.addEventListener('mousedown', enDn); });
    this._enAt = 0; this._enLast = {};

    // kameralar: görüntü birkaç saniyede bir yenilenir (öğe ayarı refresh, yoksa bölüm ayarı cam_refresh, sn; varsayılan 10). Sekme görünmüyorsa yenilenmez.
    this._cams = []; R.querySelectorAll('[data-cam]').forEach((el) => { el._item = cams[+el.getAttribute('data-cmi')]; el._at = 0; this._cams.push(el); });
    clearInterval(this._camT); this._camT = this._cams.length ? setInterval(() => this._camTick(), 1000) : null;
    this._ents = []; R.querySelectorAll('[data-ent]').forEach((el) => { el._item = ents[+el.getAttribute('data-ei')]; this._ents.push(el); });
    this._vals = []; R.querySelectorAll('[data-val]').forEach((el) => { el._item = vals[+el.getAttribute('data-vi')]; el._bar = el.classList.contains('bar'); el._wide = el.hasAttribute('data-wide'); el._fit = el.getAttribute('data-fit'); el._sf = el.getAttribute('data-sf'); el._lvm = el.getAttribute('data-lv') || ''; this._vals.push(el); });
    this._postSoon();
    this._tiles = []; R.querySelectorAll('[data-light]').forEach((el) => { el._item = tileItems[+el.getAttribute('data-ti')]; el._bar = el.classList.contains('bar'); el._wide = el.hasAttribute('data-wide'); el._fit = el.getAttribute('data-fit'); el._sf = el.getAttribute('data-sf'); el._lvm = el.getAttribute('data-lv') || ''; this._tiles.push(el); });
    // ışık / priz karosunda watt rozeti (Enerji sayfası → Görünüm): karonun güç sensörü izlenir
    this._badges = [];
    if (lpEnBadge()) this._tiles.forEach((el) => { const p = lpEnTileP(h, el.getAttribute('data-light')); if (p) { el._pw = p; this._badges.push(el); } });
    this._enNoP = lpEnBadge() ? this._tiles.filter((el) => !el._pw).map((el) => el.getAttribute('data-light')) : [];
    this._rows = []; R.querySelectorAll('[data-row]').forEach((el) => { el._item = el.hasAttribute('data-ri') ? rowIt[+el.getAttribute('data-ri')] : null; this._rows.push(el); });
    this._clrs = []; R.querySelectorAll('[data-clr]').forEach((el) => { el._item = clrs[+el.getAttribute('data-clr')]; this._clrs.push(el); if (!edit) this._clrBind(el); });
    this._cvs = []; R.querySelectorAll('[data-cv]').forEach((el) => { el._sp = cvs[+el.getAttribute('data-cv')]; el._item = el._sp.it; this._cvs.push(el); if (!edit) this._cvBind(el); });
    const cvW = []; cvs.forEach((x) => [x.it.entity].concat(x.hc ? x.hc.extra || [] : [], x.hc && x.hc.switch_entity ? [x.hc.switch_entity] : []).forEach((e) => { if (typeof e === 'string' && cvW.indexOf(e) < 0) cvW.push(e); }));
    const clrW = []; clrs.forEach((x) => [x.entity, x.temperature_sensor, x.humidity_sensor, x.outdoor_sensor].concat(x.entities || [], String(x.entity).indexOf('vacuum.') === 0 ? lpVacIds(x).filter((q) => S[q]) : []).forEach((e) => { if (typeof e === 'string' && clrW.indexOf(e) < 0) clrW.push(e); }));
    // LEC: karoların odaları da sorulur; efekt düğmesi olan odaların ışıkları izlenir (değişince oynayan efekt yeniden sorulur)
    tiles.forEach((id) => { const r = LEC.roomOf(id); if (r) lecRooms[r] = 1; });
    if (!LEC.rooms && !this._config.demo) LEC.load(h);   // HA açılırken LEC pano çizildikten sonra yüklendi: odaları şimdi alınır (gelince yeniden çizilir)
    this._lecRooms = Object.keys(lecRooms).filter((r) => LEC.hasRoom(r));
    const lecLights = [];
    this._lecRooms.forEach((r) => LEC.lightsOf(r).forEach((id) => { if (tiles.indexOf(id) < 0 && lecLights.indexOf(id) < 0) lecLights.push(id); }));
    this._watched = tiles.concat(rows, clrW, cvW, lecLights, cams.map((x) => x.entity), vals.concat(ents, ssItems).map((x) => x.entity).filter((x) => x && tiles.indexOf(x) < 0), visW);
    this._navSensors = Array.prototype.slice.call(R.querySelectorAll('[data-nav-sensor]'));
    this._navSensors.forEach((el) => { const id = el.getAttribute('data-nav-sensor'); if (this._watched.indexOf(id) < 0) this._watched.push(id); });
    // oda düğmesi canlıysa: seçilen ya da ışığı yanan oda
    this._navLv = nlv ? Array.prototype.slice.call(R.querySelectorAll('.snnv')).map((el) => { const x = tabs.filter((y) => y.id === el.getAttribute('data-nav'))[0]; return { el: el, sel: x.id === tab.id, l: nlv === 'lit' ? lpTabLit(x, this._hass.states) : [] }; }) : [];
    this._actAll = lpActLive() === 'keep' && !edit ? lpActAll(tabs, S) : []; this._acts = [];
    this._actAll.forEach((o) => lpActIds(o.it).forEach((id) => { if (this._watched.indexOf(id) < 0) this._watched.push(id); }));
    this._navLv.forEach((o) => o.l.forEach((id) => { if (this._watched.indexOf(id) < 0) this._watched.push(id); }));
    if (hc.weather && hc.entity && this._watched.indexOf(hc.entity) < 0) this._watched.push(hc.entity);
    this._badges.forEach((el) => [].concat(el._pw).forEach((x) => { if (this._watched.indexOf(x) < 0) this._watched.push(x); }));
    if (!edit && LEC.installed(h)) this._lecRooms.forEach((r) => LEC.query(h, r));
    this._last = {};
    this._lang = lang;
    if (this._ens.length) { this._enPaint(true); if (!edit) this._ens.forEach((el) => this._enBind(el)); }
    this._enDot();

    // düzenleme modu (yönetim panelindeki önizleme): cihazlara dokunulmaz; tıklama seçer, sürükleme taşır, çizgiler boyutlandırır
    if (edit) { this._editBind(R, tab, widths, used); return; }
    (this._cams || []).forEach((el) => lpPress(el, () => this._camOpen(el)));
    const bbEl = R.querySelector('[data-bbar]');
    if (bbEl) this._bbBind(bbEl);
    // dokunuşlar
    R.querySelectorAll('[data-nav]').forEach((b) => lpPress(b, () => {
      const id = b.getAttribute('data-nav');
      if (id === tab.id) return;
      lpSelNow(R, b);   // seçili işareti hemen; yeni sayfa çizilene kadar boş bakılmaz (v0.33)
      lpNextFrame(() => {
        if (this._config.demo) { this._config = Object.assign({}, this._config, { tab: id }); this._sig = null; this._render(); return; }
        const base = location.pathname.split('/').slice(0, 2).join('/');
        // pano açıkken eklenen sekmenin HA'da henüz görünümü yok: sayfa baştan yüklenir, pano yeniden üretilir
        const views = window.__LHD_VIEWS_BY ? window.__LHD_VIEWS_BY[this._config.profile || ''] : window.__LHD_VIEWS;
        if (views && views.indexOf(id) < 0) { location.assign(base + '/' + id); return; }
        history.pushState(null, '', base + '/' + id);
        lpFire(window, 'location-changed', { replace: false });
      });
    }));
    const dnEv = this._config.dene === 'ev', dnYok = () => { if (this._config.dene) lpFire(this, 'lhd-dene-yok'); }, more = (id) => { if ((this._config.demo && !this._config.dene) || this._own(id, true)) return; if (this._config.demo && !dnEv) { dnYok(); return; } lpFire(this, 'hass-more-info', { entityId: id }); };
    this._tiles.forEach((b) => {
      const id = b.getAttribute('data-light');
      // basılı tut: varsayılan bizim ışık penceremiz; ayarda seçildiyse HA'nın penceresi ya da LEC'in efekt ekranı (lambanın odasıyla)
      const hold = () => {
        const mode = this._previewProfile(lpHoldMode), h = this._hass, d = id.split('.')[0];
        if (mode !== 'ha' && d === 'cover') { this._covOpen(h, id, b._item); return; }   // perde: bizim perde penceremiz
        if (mode !== 'ha' && this._ownCard(id, b._item)) return;
        if (mode === 'lec' && (!this._config.demo || dnEv) && LEC.installed(h) && LEC.open(h, LEC.roomOf(id) || tab.area)) return;
        if (mode !== 'ha' && (d === 'light' || d === 'switch' || d === 'input_boolean')) { this._popOpen(h, id, b._item, LEC.roomOf(id) || tab.area); return; }
        more(id);
      };
      const it = b._item || {};
      const tap0 = () => { if ((!it.tap || it.tap === 'toggle') && this._ownCard(id, it)) return; if (!it.tap && this._mpTap(id)) return; if (!it.tap || it.tap === 'toggle') b._settle = null; this._act(it.tap, id, 'toggle'); };   // kaydırılan değer tutulurken kapatılan ışık yanık görünmesin
      const tap = () => this._confirm(it, tap0);
      const hold2 = it.hold ? () => this._act(it.hold, id, undefined, true) : hold;   // öğede tap/hold verildiyse o
      if (!b._bar) { lpPress(b, tap, hold2); return; }
      lpSlide(b, {
        tap: tap, hold: hold2,
        can: () => { const st = this._hass.states[id]; return lpBarCan(st) && st.state !== 'unavailable'; },   // ulaşılamayan cihaza komut gitmez (dokunuştaki gibi)
        start: () => { const st = this._hass.states[id]; return b._settle && Date.now() < b._settle.until ? b._settle.v : (st ? lpBarVal(st) : 0); },
        move: (v) => { b._drag = true; b._dv = v; this._previewProfile(() => this._paintBar(b, this._hass.states[id], v)); },
        end: () => {
          b._drag = false; const v = b._dv;
          if (typeof v !== 'number') return;
          // gönderilen değer, cihazın yeni durumu gelene kadar (en çok 3 sn) çubukta kalır; geri zıplamaz
          b._settle = { v: v, until: Date.now() + 3000 };
          const S0 = b._settle, draw = () => { if (!b._drag) this._previewProfile(() => this._paintBar(b, lpEff(this._hass.states, id))); }, pr = lpBarSet(this._hass, id, v);
          setTimeout(draw, 3100);
          if (pr && pr.catch) pr.catch(() => { if (b._settle === S0) b._settle = null; draw(); });   // komut reddedildi: çubuk hemen gerçeğe döner (karolardaki gibi)
        }
      });
    });
    this._rows.forEach((b) => lpPress(b, () => more(b.getAttribute('data-row'))));
    // düğme / satır görünümündeki varlık: değer öğesinde cihaz penceresi, diğerlerinde aç/kapat (öğenin tap/hold'u önce gelir)
    this._ents.forEach((b) => {
      const id = b.getAttribute('data-ent'), it = b._item || {}, d = id.split('.')[0];
      const holdDef = () => { const hm = this._previewProfile(lpHoldMode); if (hm !== 'ha' && this._ownCard(id, it)) return; if (!it._val && hm !== 'ha' && d === 'cover') { this._covOpen(this._hass, id, it); return; } if (!it._val && hm !== 'ha' && (d === 'light' || d === 'switch' || d === 'input_boolean')) this._popOpen(this._hass, id, it, LEC.roomOf(id) || tab.area); else more(id); };
      lpPress(b, () => this._confirm(it, () => { if ((!it.tap || it.tap === 'toggle') && this._ownCard(id, it)) return; if (!it.tap && this._mpTap(id)) return; this._act(it.tap, id, it._val ? 'more-info' : 'toggle'); }), it.hold ? () => this._act(it.hold, id, undefined, true) : holdDef);
    });
    // besleme kartı: dokun "Besledim" (10 sn içinde yeniden dokununca geri alınır), basılı tut son beslemeler
    this._pets.forEach((b) => lpPress(b, () => this._previewProfile(() => {
      const id = b.getAttribute('data-pet'), now = Date.now();
      if (!STORE.data || !(STORE.data.pets || {})[id]) return;
      if (this._config.demo && !dnEv) { dnYok(); return; }   // yalnız ekranda denerken besleme kaydı yazılmaz
      if (b._fedAt && now - b._fedAt < 10000) { b._fedAt = 0; b._pk = null; lpPetPaint(b, lang, now); STORE.feed(id, true); return; }
      b._fedAt = now; b._pk = null; lpPetPaint(b, lang, now); STORE.feed(id, false); if (!lpMvOff()) lpMvOnce(b, 'sev', 1600);
      setTimeout(() => this._previewProfile(() => { b._pk = null; lpPetPaint(b, this._lang, Date.now()); }), 10100);
    }), () => lpPetHistory(this._hass, this._lang, b.getAttribute('data-pet'))));
    // gömülü kart (kart öğesi ya da Halo görünümü): öğede tap/hold verildiyse kartın üstüne şeffaf katman, kartın kendi tıklaması yerine o çalışır
    R.querySelectorAll('[data-hc],[data-emb]').forEach((ph) => {
      // makine durumu ve enerji değeri (Halo görünümü): kartın kendi tıklaması HA'nın penceresini açar; katman dokunuşu panonun penceresine götürür (_own)
      const it = ph._item, own = !!it && !it.card && !!it.entity && (lpCyIs(h.states[it.entity]) || lpEnIsVal(it.entity) || !!lpEnKatCat(it.entity));
      if (!it || (!it.tap && !it.hold && !own)) return;
      const ov = document.createElement('div'); ov.className = 'tapov'; ph.appendChild(ov);
      const id = it.entity || (it.card && it.card.entity) || '';
      if (it.confirm) { lpPress(ov, () => this._confirm(it, () => this._act(it.tap, id, 'more-info')), () => this._act(it.hold, id, 'more-info', true)); return; }   // öğedeki "Dokununca onay iste" burada da sorulur (karo ve düğmelerdeki gibi)
      lpPress(ov, () => this._act(it.tap, id, 'more-info'), () => this._act(it.hold, id, 'more-info', true));
    });
    // değer karosu: dokun → öğenin tap'i (varsayılan cihaz penceresi), basılı tut → hold'u (varsayılan cihaz penceresi)
    this._vals.forEach((b) => { const id = b.getAttribute('data-val'), it = b._item || {}; lpPress(b, () => this._confirm(it, () => this._act(it.tap, id, 'more-info')), () => this._act(it.hold, id, 'more-info', true)); });
    const sceneItem = (b) => { const v = b.getAttribute('data-scene'), k = v.lastIndexOf(':'), p = [v.slice(0, k), v.slice(k + 1)]; let s = (tab.sections || []).filter((x) => x.id === p[0])[0]; (tab.sections || []).forEach((x) => (x._folds || []).forEach((F) => { if (F._fk === p[0]) s = F; })); const it = s && s.entities && s.entities[+p[1]]; return typeof it === 'string' ? { entity: it } : it; };
    if (this._actAll.length) this._acts = Array.prototype.slice.call(R.querySelectorAll('.snact')).map((b) => { b._acD = () => this._actPaint(this._hass.states); return { el: b, key: lpActKey(sceneItem(b)) }; });
    R.querySelectorAll('[data-scene]').forEach((b) => lpPress(b, () => this._confirm(sceneItem(b), () => {
      if (lpActLive()) lpActMark(sceneItem(b));
      lpActRun(b); if (this._acts.length) this._actPaint(this._hass.states, b); b.classList.remove('ran'); void b.offsetWidth; b.classList.add('ran'); setTimeout(() => b.classList.remove('ran'), 900);   // v0.32: çalıştığı görünsün
      const it = sceneItem(b);
      if (it && it.tap) { this._act(it.tap, it.entity); return; }   // öğede dokunma eylemi verildiyse o
      if (it && it.entity && !it.action) {   // düğme olarak eklenmiş betik, sahne, otomasyon, buton
        const d = it.entity.split('.')[0];
        const sv = d === 'automation' ? 'trigger' : (d === 'button' || d === 'input_button') ? 'press' : 'turn_on';
        this._hass.callService(d, sv, { entity_id: it.entity }); return;
      }
      if (!it || !it.action) return;
      if (!it.action.service) { this._act(it.action, it.entity); return; }   // pencerede kart aç, HA biçimli eylem...
      const lk = lpLecKind(it);
      if (lk && this._config.demo && !dnEv) { dnYok(); return; }   // önizlemede efekt ekranı açılmaz, efekt çalmaz
      if (lk === 'open') { if (!LEC.open(this._hass, it.action.room || tab.area) && dnEv) lpFire(this, 'lhd-dene-yok', { lec: true }); return; }
      if (lk) { LEC.run(this._hass, it.action); return; }
      // servis: hedef varlık kimliği, liste ya da { area_id, entity_id... } olabilir; data ile birleşir (_act)
      this._act(it.action, it.entity);
    }), (() => { const it0 = sceneItem(b); return it0 && it0.hold ? () => this._act(it0.hold, it0.entity) : null; })()));
    R.querySelectorAll('[data-season]').forEach((b) => lpPress(b, () => { this._ssnT = Date.now(); if (this._config.demo) { if (this._config.sezon) this._config.sezon(this._previewProfile(lpSeason) === 'winter' ? 'summer' : 'winter'); return; } STORE.season(this._previewProfile(lpSeason) === 'winter' ? 'summer' : 'winter'); }));
    R.querySelectorAll('[data-fold]').forEach((b) => lpPress(b, () => { const o = !b.classList.contains('open'); b.classList.toggle('open', o); const bd = b.nextElementSibling; if (bd) bd.hidden = !o; lpFoldSet(b.getAttribute('data-fold'), o); if (o) this._cvFitSoon(); }));
    R.querySelectorAll('[data-navfx]').forEach((b) => lpPress(b, () => { if (this._config.demo && !dnEv) { dnYok(); return; } if (!LEC.open(this._hass, tab.area) && dnEv) lpFire(this, 'lhd-dene-yok', { lec: true }); }));
    // telefon kategorileri: alttaki kategori, üstteki oda; ışıklarda sağa sola kaydırınca sonraki / önceki oda
    const goCat = (c, room) => { LP_PH.cat = c; LP_PH.room = room; this._sig = null; this._render(); try { window.scrollTo(0, 0); } catch (e) {} };
    R.querySelectorAll('[data-cat]').forEach((b) => lpPress(b, () => { lpSelNow(R, b); lpNextFrame(() => goCat(b.getAttribute('data-cat'), LP_PH.room)); }));
    R.querySelectorAll('[data-room]').forEach((b) => lpPress(b, () => { lpSelNow(R, b); lpNextFrame(() => goCat(LP_PH.cat || 'lights', b.getAttribute('data-room'))); }));
    this._ppScroll = true;   // seçili oda hapı çizim bitince ortaya kaydırılır (_post; çizimin ortasında yerleşim hesaplatıyordu)
    const cvw = this._cat, wrapEl = R.querySelector('.wrap');
    if (cvw && cvw.rooms.length && wrapEl) {
      let sx = null, sy = 0;
      wrapEl.addEventListener('touchstart', (e) => {
        const tg = e.target && e.target.closest ? e.target.closest('.bar, .ppills, .pbar, .emb, [data-bbar]') : null;   // parlaklık çubuğu, saatte parlaklık, oda şeridi ve kartlar kendi kaydırmasını kullanır
        sx = tg || e.touches[0].clientX <= LP_EDGE ? null : e.touches[0].clientX; sy = e.touches[0].clientY;   // sol kenar: yan menünün kaydırması (src/scale.js)
      }, { passive: true });
      wrapEl.addEventListener('touchend', (e) => {
        if (sx === null) return;
        const p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy; sx = null;
        if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
        const ids = cvw.rooms.length > 1 ? ['all'].concat(cvw.rooms.map((T) => T.id)) : [], i = ids.indexOf(cvw.room) + (dx < 0 ? 1 : -1);
        if (i >= 0 && i < ids.length) goCat('lights', ids[i]);
      }, { passive: true });
    }
  }

  // --- düzenleme modu: tıkla seç, sürükle taşı, çizgiden boyutlandır ---
  // Kart değişikliği kendisi kaydetmez; yeni sekme ayarını 'lhd-change' ile yönetim paneline verir, panel kaydeder.
  _editBind(R, tab, widths, used) {
    const wrap = R.querySelector('.wrap');
    const clone = () => JSON.parse(JSON.stringify(tab));
    // telefona özel kopya (_ph) asla kaydedilmez: telefonda sürükleme yalnız telefon sırasını değiştirir ('lhd-phorder' bölümler, 'lhd-phitems' öğeler)
    const emit = (nt) => { if (!tab._ph) lpFire(this, 'lhd-change', { tab: nt }); };
    const zoom = () => { const r = this.getBoundingClientRect(); return (r.width && this.offsetWidth) ? r.width / this.offsetWidth : 1; };
    const secById = (T, id) => (T.sections || []).filter((x) => x.id === id)[0];
    const listOf = (s) => (s.entities = s.entities || []);
    // bölümler serbest: her öğe her bölüme taşınabilir
    const typeOf = (id) => (secById(tab, id) ? 'any' : '');
    const r2 = (x) => Math.round(x * 100) / 100;
    const arr = (x) => Array.prototype.slice.call(x);
    R.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => { if (!this._dragged) lpFire(this, 'lhd-tab', { tab: b.getAttribute('data-nav') }); }));
    const pvGo = (c, room) => { this._pvc = { cat: c, room: room }; this._sig = null; this._render(); };
    R.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => pvGo(b.getAttribute('data-cat'), (this._pvc || {}).room || null)));
    R.querySelectorAll('[data-room]').forEach((b) => b.addEventListener('click', () => pvGo((this._cat && this._cat.cat) || 'lights', b.getAttribute('data-room'))));
    if (this._config.read_only) return;

    let D = null;   // süren sürükleme
    // boyutlandırma tutamakları: kolonların arasında dikey, aynı kolonda üst üste duran kutuların arasında yatay
    const place = () => {
      if (!wrap.isConnected || D) return;
      if (wrap.classList.contains('phone')) return;   // telefonda kolon/satır boyutlandırma yok
      // sığmayan kutuyu işaretle
      arr(R.querySelectorAll('.box[data-secs]')).forEach((b) => {
        const over = b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 2;
        b.classList.toggle('over', over);
        if (over) b.setAttribute('data-over', t(this._lang || 'tr', 'too_full')); else b.removeAttribute('data-over');
      });
      arr(R.querySelectorAll('.colh,.rowh')).forEach((x) => x.remove());
      const cols = arr(R.querySelectorAll('.col[data-col]'));
      for (let k = 0; k < cols.length - 1; k++) {
        const a = cols[k], b = cols[k + 1], hd = document.createElement('div');
        hd.className = 'colh'; hd.setAttribute('data-k', k);
        hd.style.left = ((a.offsetLeft + a.offsetWidth + b.offsetLeft) / 2 - 7) + 'px';
        hd.style.top = a.offsetTop + 'px'; hd.style.height = a.offsetHeight + 'px';
        wrap.appendChild(hd);
      }
      arr(R.querySelectorAll('.sub[data-sub]')).forEach((c) => {
        const bx = arr(c.children).filter((x) => x.hasAttribute('data-secs'));
        for (let j = 0; j < bx.length - 1; j++) {
          const hd = document.createElement('div');
          hd.className = 'rowh'; hd.setAttribute('data-col', c.getAttribute('data-col')); hd.setAttribute('data-sub', c.getAttribute('data-sub')); hd.setAttribute('data-j', j);
          hd.style.left = c.offsetLeft + 'px'; hd.style.width = c.offsetWidth + 'px';
          hd.style.top = ((bx[j].offsetTop + bx[j].offsetHeight + bx[j + 1].offsetTop) / 2 - 7) + 'px';
          wrap.appendChild(hd);
        }
      });
    };
    requestAnimationFrame(place); setTimeout(place, 400); setTimeout(place, 1500);

    const clearMarks = () => { lpSlotSil(R); return arr(R.querySelectorAll('.dropl,.dropr,.dropt,.dropd,.dropin')).forEach((x) => x.classList.remove('dropl', 'dropr', 'dropt', 'dropd', 'dropin')); };
    // öğe başka şekilde bir kutuya giriyorsa gideceği yer yeni şekliyle, çizgili karo olarak görünür (src/kutu.js)
    const slot = (sec, idx) => {
      const src = secById(tab, D.el.getAttribute('data-sec')), dst = secById(tab, sec), raw = src && listOf(src)[+D.el.getAttribute('data-idx')]; if (!dst || raw === undefined) return;
      const bw = lpKutuW(lpKutuEl(R, sec)), y = src === dst ? raw : lhdUydur(raw, dst, undefined, bw), L = this._lang || 'tr', im = D.el.querySelector('.lic'), q = lpEnt(raw) || raw || {}, st = q.entity && this._hass.states[q.entity]; D.target = { sec: sec, idx: idx };
      const sl = lpSlotKoy(R, D.target, { it: src === dst ? null : typeof y === 'string' ? { entity: y } : y, darT: t(L, 'slot_dar'), doluT: src === dst ? '' : t(L, 'slot_dolu'), ad: D.ad, ikon: im && im.classList ? im.outerHTML : st ? lpIcon(q.icon || lpEntIcon(st)) : '', karo: lhdSekil(y) === 'karo', size: y && y.size }, sec + ':' + idx); D.red = !!(sl && sl._red); D.bw = bw; if (D.gh) D.gh.classList.toggle('yok', D.red);
    };
    const line = (left, top, width) => {
      let ln = R.querySelector('.dropline');
      if (!ln) { ln = document.createElement('div'); ln.className = 'dropline'; wrap.appendChild(ln); }
      ln.style.left = left + 'px'; ln.style.top = top + 'px'; ln.style.width = width + 'px';
    };
    // bırakma hedefi: işaretçinin altındaki (ya da en yakın) sütun
    const colAt = (x) => {
      const cols = arr(R.querySelectorAll('.sub[data-sub]'));
      let best = null, bd = 1e9;
      cols.forEach((c) => { const r = c.getBoundingClientRect(); const d = x < r.left ? r.left - x : (x > r.right ? x - r.right : 0); if (d < bd) { bd = d; best = c; } });
      return best;
    };

    const down = (e) => {
      if (e.button !== 0) return;
      const tg = e.target;
      const ch = tg.closest('.colh'), rh = tg.closest('.rowh');
      const nav = tg.closest('[data-nav]'); if (nav) { D = { kind: 'nav', el: nav, sx: e.clientX, sy: e.clientY, on: false, z: zoom() }; e.preventDefault(); return; }   // oda düğmesi: sırası değişir
      const item = !ch && !rh ? tg.closest('[data-idx]') : null;
      const box = !ch && !rh && !item ? tg.closest('.box[data-secs]') : null;
      const gcell = tab.layout === 'grid' && !tab._ph ? tg.closest('.gcell') : null;
      if (gcell && !item && (tg.closest('.grz') || box)) {   // ızgarada kutu taşınır ya da köşesinden büyütülür
        const gl = R.querySelector('[data-gl]'), C = this._gC || 12, Rn = this._gR || 12;
        const pos = {}; arr(gl.querySelectorAll('.gcell')).forEach((c) => { const a = c.style.gridColumn.match(/(\d+)\s*\/\s*span\s*(\d+)/), b = c.style.gridRow.match(/(\d+)\s*\/\s*span\s*(\d+)/); if (a && b) pos[c.getAttribute('data-gsec')] = { id: c.getAttribute('data-gsec'), x: +a[1] - 1, w: +a[2], y: +b[1] - 1, h: +b[2] }; });
        const id = gcell.getAttribute('data-gsec'), sec = secById(tab, id);
        D = { kind: tg.closest('.grz') ? 'gsize' : 'gmove', el: gcell, id: id, sx: e.clientX, sy: e.clientY, on: false, z: zoom(), C: C, cw: gl.offsetWidth / C, ch: (tab.gfit !== false ? gl.offsetHeight / Rn : (+tab.growh || 70)), pos: pos, o: JSON.parse(JSON.stringify(pos[id])), min: lpGMin(sec || {}, C), gl: gl };
        e.preventDefault(); return;
      }
      if (!ch && !rh && !item && !box) return;
      if (tab._cvs && (item ? item.hasAttribute('data-oth') : !!box && box.classList.contains('oth'))) return;   // başka sekmenin öğesi: yalnız dokunup seçilir
      D = { kind: ch ? 'col' : rh ? 'row' : item ? 'item' : 'box', el: ch || rh || item || box, sx: e.clientX, sy: e.clientY, on: false, z: zoom() };
      if (ch) {
        const k = +ch.getAttribute('data-k'), cols = arr(R.querySelectorAll('.col[data-col]'));
        D.a = used[k]; D.b = used[k + 1]; D.pa = cols[k].offsetWidth; D.pb = cols[k + 1].offsetWidth; D.W = widths.slice();
      }
      if (rh) {
        const c = R.querySelector('.sub[data-col="' + rh.getAttribute('data-col') + '"][data-sub="' + rh.getAttribute('data-sub') + '"]'), j = +rh.getAttribute('data-j');
        const bx = arr(c.children).filter((x) => x.hasAttribute('data-secs'));
        D.A = bx[j]; D.B = bx[j + 1]; D.ha = D.A.offsetHeight; D.hb = D.B.offsetHeight;
        D.ga = parseFloat(D.A.style.flexGrow) || 1; D.gb = parseFloat(D.B.style.flexGrow) || 1;
      }
      e.preventDefault();
    };
    const move = (e) => {
      if (!D) return;
      const dx = (e.clientX - D.sx) / D.z, dy = (e.clientY - D.sy) / D.z;
      if (!D.on) {
        if (Math.abs(e.clientX - D.sx) + Math.abs(e.clientY - D.sy) < 6) return;
        D.on = true;
        if (D.kind === 'nav') {
          const er = D.el.getBoundingClientRect(), g = D.el.cloneNode(true), cs = getComputedStyle(D.el);
          D.home = { p: D.el.parentNode, n: D.el.nextSibling }; D.ids0 = arr(D.el.parentNode.querySelectorAll('[data-nav]')).map((x) => x.getAttribute('data-nav')).join();
          D.gx = (D.sx - er.left) / D.z; D.gy = (D.sy - er.top) / D.z; g.removeAttribute('data-nav'); g.classList.add('lpghost', 'lpgnav'); g.style.width = D.el.offsetWidth + 'px'; g.style.height = D.el.offsetHeight + 'px'; g.style.color = cs.color;
          D.el.classList.add('dragging'); wrap.appendChild(g); D.gh = g;
        }
        if (D.kind === 'box' || D.kind === 'item' || D.kind === 'gmove' || D.kind === 'gsize') D.el.classList.add('dragging');
        // kutu: küçük bir başlık kartı imleci izler; kutunun kendisi canlı olarak yeni yerine geçer, ötekiler kayar
        if (D.kind === 'box') {
          D.home = { p: D.el.parentNode, n: D.el.nextSibling };
          const tl = D.el.querySelector('.title'), g = document.createElement('div');
          g.className = 'lpghost lpgbox'; g.textContent = (tl && tl.textContent.trim()) || '⠿';
          wrap.appendChild(g); D.gh = g; D.gx = 24; D.gy = 26;
        }
        // öğe: tutulan karo parmağı/imleci izler (kopyası), yerinde soluk hali kalır ve öteki öğeler canlı olarak kenara kayar
        if (D.kind === 'item') {
          const er = D.el.getBoundingClientRect();
          D.home = { p: D.el.parentNode, n: D.el.nextSibling };
          D.gx = (D.sx - er.left) / D.z; D.gy = (D.sy - er.top) / D.z;
          const rw = (listOf(secById(tab, D.el.getAttribute('data-sec')) || {}))[+D.el.getAttribute('data-idx')], q = lpEnt(rw) || rw || {}, st = q.entity && this._hass.states[q.entity], nm = D.el.querySelector('.nm, .sn, .rn');
          D.ad = String(q.name || q.subtitle || (st && st.attributes.friendly_name) || ((nm || {}).textContent || '').trim() || (q.card && (q.card.title || q.card.name || ((this._hass.states[q.card.entity] || {}).attributes || {}).friendly_name || q.card.type)) || q.entity || '').slice(0, 40);
          // büyük kartın kopyası boş kalır (içi ayrı çizilir): imleci küçük bir ad kartı izler
          const kart = /(^| )(emb|clr|enc|petc|cam)( |$)/.test(D.el.className), g = kart ? document.createElement('div') : D.el.cloneNode(true); if (kart) { g.className = 'lpgbox'; g.textContent = D.ad || '⠿'; D.gx = -16; D.gy = -14; }
          g.classList.remove('dragging'); g.classList.add('lpghost');
          g.removeAttribute('data-idx'); g.removeAttribute('data-sec');
          if (!kart) { g.style.width = D.el.offsetWidth + 'px'; g.style.height = D.el.offsetHeight + 'px'; }
          wrap.appendChild(g); D.gh = g;
        }
        if (D.kind !== 'item') arr(R.querySelectorAll('.colh,.rowh')).forEach((x) => { if (x !== D.el) x.style.display = 'none'; });   // kutu kayarken tutamaklar yerinde kalmasın
      }
      if (D.kind === 'nav') {   // düğme canlı olarak yeni sırasına geçer, ötekiler kayar
        const wr = wrap.getBoundingClientRect(), p = D.home.p, pr = p.getBoundingClientRect(); D.gh.style.left = ((e.clientX - wr.left) / D.z - D.gx) + 'px'; D.gh.style.top = ((e.clientY - wr.top) / D.z - D.gy) + 'px';
        if (p.scrollWidth > p.clientWidth + 2) { if (e.clientX > pr.right - 40 * D.z) p.scrollLeft += 14; else if (e.clientX < pr.left + 40 * D.z) p.scrollLeft -= 14; }
        const L = arr(p.querySelectorAll('[data-nav]')).filter((x) => x !== D.el), b = L.filter((x) => { const r = x.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; })[0], ref = b || (L.length ? L[L.length - 1].nextSibling : null);
        if (ref !== D.el && D.el.nextSibling !== ref) p.insertBefore(D.el, ref);
        return;
      }
      if (D.kind === 'gmove' || D.kind === 'gsize') {
        const o = D.pos[D.id], L = Object.keys(D.pos).map((k) => D.pos[k]);
        if (D.kind === 'gmove') { o.x = Math.round(D.o.x + dx / D.cw); o.y = Math.max(0, Math.round(D.o.y + dy / D.ch)); }
        else { o.w = Math.max(D.min[0], Math.min(D.C - o.x, Math.round(D.o.w + dx / D.cw))); o.h = Math.max(D.min[1], Math.round(D.o.h + dy / D.ch)); }
        lpGSettle(L, D.id, D.C);
        arr(D.gl.querySelectorAll('.gcell')).forEach((c) => { const p = D.pos[c.getAttribute('data-gsec')]; if (!p) return; c.style.gridColumn = (p.x + 1) + ' / span ' + p.w; c.style.gridRow = (p.y + 1) + ' / span ' + p.h; });
        if (tab.gfit === false) { let rr = 0; L.forEach((p) => { rr = Math.max(rr, p.y + p.h); }); D.gl.style.gridTemplateRows = 'repeat(' + (rr + 2) + ',' + (+tab.growh || 70) + 'px)'; }
        else { let rr = 0; L.forEach((p) => { rr = Math.max(rr, p.y + p.h); }); if (rr > (this._gR || 12)) D.gl.style.gridTemplateRows = 'repeat(' + rr + ',minmax(0,1fr))'; }
        return;
      }
      if (D.kind === 'col') {
        // kolon, içindeki sütun sayısı kadar daralabilir: her sütun en dar kanvasta (W, genelde 1280) en az 150 px.
        // Sınır oran olarak hesaplanır; önizleme ya da ekran daha geniş olsa da dar tablette sütun ezilmez.
        const spl = lpSplits(tab, widths.length), n = widths.length;
        const cw = this._previewProfile(() => (lpSettings().canvas || {}).width) || 1280;
        const k = (wrap.offsetWidth - 8 - 20 * n) / (cw - 8 - 20 * n);
        const ma = spl[D.a] * 150 * Math.max(1, k), mb = spl[D.b] * 150 * Math.max(1, k);
        const tot = D.pa + D.pb, na = Math.max(ma, Math.min(tot - mb, D.pa + dx));
        const sum = widths[D.a] + widths[D.b];
        D.W[D.a] = r2(sum * na / tot); D.W[D.b] = r2(sum - D.W[D.a]);
        wrap.style.gridTemplateColumns = used.map((i) => 'minmax(0,' + D.W[i] + 'fr)').join(' ');
        D.el.style.left = (parseFloat(D.el.style.left) + (e.clientX - (D.lx || D.sx)) / D.z) + 'px'; D.lx = e.clientX;
        return;
      }
      if (D.kind === 'row') {
        const tot = D.ha + D.hb, nh = Math.max(100, Math.min(tot - 100, D.ha + dy)), sum = D.ga + D.gb;
        D.na = r2(sum * nh / tot); D.nb = r2(sum - D.na);
        D.A.style.flexGrow = D.na; D.B.style.flexGrow = D.nb;
        D.el.style.top = (parseFloat(D.el.style.top) + (e.clientY - (D.ly || D.sy)) / D.z) + 'px'; D.ly = e.clientY;
        return;
      }
      if (D.kind === 'box') {
        if (D.gh) { const wr = wrap.getBoundingClientRect(); D.gh.style.left = ((e.clientX - wr.left) / D.z - D.gx) + 'px'; D.gh.style.top = ((e.clientY - wr.top) / D.z - D.gy) + 'px'; }
        const c = tab._ph ? R.querySelector('.pcol') : colAt(e.clientX); if (!c) return;   // telefonda tek sütun
        const bx = arr(c.children).filter((x) => x.hasAttribute('data-secs') && x !== D.el);
        let before = null;
        for (let i = 0; i < bx.length; i++) { const r = bx[i].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { before = bx[i]; break; } }
        // kutu hemen oraya geçer (sütunun boş yer tutucusu varsa onun önüne)
        const ref = before || (bx.length ? bx[bx.length - 1].nextSibling : (c.firstChild || null));
        if (D.el.parentNode !== c || (ref !== D.el && D.el.nextSibling !== ref)) { try { c.insertBefore(D.el, ref); } catch (x) {} }
        D.target = tab._ph ? { ph: true } : { col: +c.getAttribute('data-col'), sub: +c.getAttribute('data-sub'), before: before ? before.getAttribute('data-secs').split(',')[0] : null };
        return;
      }
      if (D.kind === 'item') {
        if (D.gh) { const wr = wrap.getBoundingClientRect(); D.gh.style.left = ((e.clientX - wr.left) / D.z - D.gx) + 'px'; D.gh.style.top = ((e.clientY - wr.top) / D.z - D.gy) + 'px'; }
        const under = R.elementFromPoint ? R.elementFromPoint(e.clientX, e.clientY) : null; if (!under || !under.closest) return;
        if (under.closest('.yslot')) return;   // çizgili yerin üstünde: yeri belli
        const own = D.el.getAttribute('data-sec'), it = under.closest('[data-idx]');
        // telefonda öğe yalnız kendi bölümünde yer değiştirir (telefona özel öğe sırası)
        if (tab._ph && it && it !== D.el && it.getAttribute('data-sec') !== own) return;
        const yan = it && (it.classList.contains('tile') || it.classList.contains('bar') || it.classList.contains('cam') || it.classList.contains('gcel') || lpYan(it));
        const sonra = () => { const r = it.getBoundingClientRect(); return yan ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2; };
        // aynı yerde duran ya da aynı biçimdeki öğenin üstünde: öğe hemen oraya geçer, ötekiler kayar
        if (it && it !== D.el && (it.parentNode === D.el.parentNode || (it.getAttribute('data-sec') === own || lhdKutuTip(secById(tab, it.getAttribute('data-sec'))) === lhdKutuTip(secById(tab, own), +D.el.getAttribute('data-idx'))) && it.classList[0] === D.el.classList[0])) {
          clearMarks(); D.target = null; D.red = false; D.el.style.display = ''; if (D.gh) D.gh.classList.remove('yok');
          const after = sonra(), ref = after ? it.nextSibling : it;
          if (ref !== D.el && D.el.nextSibling !== ref) it.parentNode.insertBefore(D.el, ref);
          D.live = true;
          return;
        }
        if (it === D.el || tab._ph) { if (it === D.el) { clearMarks(); D.target = null; } return; }
        if (it) { const x = { sec: it.getAttribute('data-sec'), idx: +it.getAttribute('data-idx') + (sonra() ? 1 : 0) }; if (D.target && D.target.sec === x.sec && D.target.idx === x.idx) return; clearMarks(); slot(x.sec, x.idx); return; }
        // öğenin üstünde değil: kutunun sonuna eklenir
        const bx = under.closest('.box[data-secs]');
        if (bx && !(D.live && bx.contains(D.el))) {   // canlı taşınan öğe bu kutudaysa yeri zaten belli
          const sid = bx.getAttribute('data-secs').split(',').filter((id) => secById(tab, id))[0]; if (!sid || (sid === own && bx.contains(D.el))) return;
          const n = listOf(JSON.parse(JSON.stringify(secById(tab, sid)))).length; if (D.target && D.target.sec === sid && D.target.idx === n) return; clearMarks(); slot(sid, n);
        }
      }
    };
    const up = (ev) => {
      if (!D) return;
      if (ev && ev.type === 'pointercancel') D.iptal = true;   // sistem dokunuşu kesti: yarım kalan yere kaydedilmez
      const d = D; D = null;
      clearMarks();
      const ln = R.querySelector('.dropline'); if (ln) ln.remove();
      if (d.el) d.el.classList.remove('dragging');
      if (d.gh) d.gh.remove();
      if (!d.on) return;   // sürüklenmedi: tıklama olarak kalır
      // canlı taşınan öğe: yeni yeri yanındaki öğeden okunur (sonraki öğenin önü ya da öncekinin arkası)
      let liveT = null;
      if (d.kind === 'item' && d.live && !d.target) {
        const sib = (fw) => { let x = fw ? d.el.nextElementSibling : d.el.previousElementSibling; while (x && !x.hasAttribute('data-idx')) x = fw ? x.nextElementSibling : x.previousElementSibling; return x; };
        const nx = sib(true), pv = sib(false);
        liveT = nx ? { sec: nx.getAttribute('data-sec'), idx: +nx.getAttribute('data-idx') } : pv ? { sec: pv.getAttribute('data-sec'), idx: +pv.getAttribute('data-idx') + 1 } : null;
      }
      const navIds = d.kind === 'nav' ? arr(d.home.p.querySelectorAll('[data-nav]')).map((x) => x.getAttribute('data-nav')) : null;
      // telefonda bölüm sırası: kutuların son dizilişi (gizli bölümler zaten kopyada yok, yönetim paneli onları yerinde tutar)
      const phOrd = d.kind === 'box' && tab._ph ? arr(R.querySelectorAll('.pcol > .box[data-secs]')).map((b) => b.getAttribute('data-secs').split(',')[0]) : null;
      // telefonda öğe sırası: bölümdeki öğelerin son dizilişi, öğe anahtarlarıyla
      let phItems = null;
      if (d.kind === 'item' && tab._ph && d.live) {
        const sid = d.el.getAttribute('data-sec'), S0 = secById(tab, sid), bxe = d.el.closest('.box[data-secs]');
        // occ: aynı anahtarlı öğeler (ikizler) arasındaki sırası; yönetim paneli hangi ikizin sürüklendiğini bununla bulur
        const E0 = S0 ? S0.entities || [] : [], ix = bxe ? arr(bxe.querySelectorAll('[data-idx][data-sec="' + sid + '"]')).map((x) => +x.getAttribute('data-idx')) : [];
        // İklim'in tek kutusu: sıra, seçili sekmenin kaynak bölümlerine ayrı ayrı yazılır
        if (S0 && bxe && S0._mg) { const by = {}; ix.forEach((i) => { const m = S0._mg[i]; if (!m || m[0] !== tab._cvs.cur || (E0[i] && E0[i]._catSub)) return; (by[m[1]] = by[m[1]] || []).push(lhdItemKey(E0[i])); }); phItems = { multi: Object.keys(by).map((k) => ({ sec: k, keys: by[k] })) }; }
        else if (S0 && bxe) phItems = { sec: sid, keys: ix.map((i) => lhdItemKey(E0[i])), occ: ix.map((i) => { let n = 0; for (let j = 0; j < i; j++) if (lhdItemKey(E0[j]) === lhdItemKey(E0[i])) n++; return n; }) };
      }
      // değişiklik olmazsa (ya da kaydedilmezse) öğe/kutu eski yerine döner; kaydedilirse pano zaten yeniden çizilir
      if (d.home && d.home.p) { try { d.home.p.insertBefore(d.el, d.home.n && d.home.n.parentNode === d.home.p ? d.home.n : null); } catch (e) {} }
      if (liveT) d.target = liveT;
      arr(R.querySelectorAll('.colh,.rowh')).forEach((x) => { x.style.display = ''; });
      this._dragged = true; setTimeout(() => { this._dragged = false; }, 0);
      if (d.iptal) { this._dragged = true; const bit = () => { window.removeEventListener('pointerup', bit); window.removeEventListener('pointercancel', bit); setTimeout(() => { this._dragged = false; }, 0); }; window.addEventListener('pointerup', bit); window.addEventListener('pointercancel', bit); this._sig = null; this._render(); return; }
      if (navIds) { if (navIds.join() !== d.ids0) lpFire(this, 'lhd-navorder', { ids: navIds }); return; }
      if (d.kind === 'col') { const nt = clone(); nt.columns = d.W; return emit(nt); }
      if (d.kind === 'gmove' || d.kind === 'gsize') {
        const nt = clone(), key = d.C === 6 ? 'gm' : 'g';
        (nt.sections || []).forEach((s) => { const p = d.pos[s.id]; if (p) s[key] = { x: p.x, y: p.y, w: p.w, h: p.h }; });
        if (d.C === 6) nt.gm_own = true;
        return emit(nt);
      }
      if (d.kind === 'row') {
        if (d.na === undefined) return;
        const nt = clone();
        const ha = secById(nt, d.A.getAttribute('data-secs').split(',')[0]), hb = secById(nt, d.B.getAttribute('data-secs').split(',')[0]);
        if (ha) ha.grow = d.na; if (hb) hb.grow = d.nb;
        return emit(nt);
      }
      if (phItems) { (phItems.multi || [phItems]).forEach((p) => lpFire(this, 'lhd-phitems', p)); return; }
      if (tab._ph && d.kind === 'item') return;
      if (phOrd) { if (d.target && phOrd.join() !== (tab.sections || []).map((x) => x.id).join()) lpFire(this, 'lhd-phorder', { tab: tab.id, order: phOrd }); return; }
      if (d.kind === 'box' && d.target) {
        const nt = clone(), group = d.el.getAttribute('data-secs').split(',');
        const moving = nt.sections.filter((s) => group.indexOf(s.id) >= 0), rest = nt.sections.filter((s) => group.indexOf(s.id) < 0);
        const spl = lpSplits(nt, lpWeights(nt).length);
        const subOf = (x) => Math.min(x.sub || 0, (spl[x.col || 0] || 1) - 1);
        moving.forEach((x) => { x.col = d.target.col; if (d.target.sub) x.sub = d.target.sub; else delete x.sub; });
        let at = rest.length;
        if (d.target.before) at = rest.map((x) => x.id).indexOf(d.target.before);
        else { for (let i = rest.length - 1; i >= 0; i--) if ((rest[i].col || 0) === d.target.col && subOf(rest[i]) === d.target.sub) { at = i + 1; break; } }
        if (at < 0) at = rest.length;
        nt.sections = rest.slice(0, at).concat(moving, rest.slice(at));
        if (JSON.stringify(nt.sections) !== JSON.stringify(tab.sections)) emit(nt);
        return;
      }
      if (d.kind === 'item' && d.target && d.red) { lpFire(this, 'lhd-red', {}); return; }   // kırmızı yer: bırakılmaz, öğe eski yerinde kalır
      if (d.kind === 'item' && d.target) {
        const nt = clone(), sid = d.el.getAttribute('data-sec'), si = +d.el.getAttribute('data-idx');
        const src = secById(nt, sid), dst = secById(nt, d.target.sec);
        if (!src || !dst) return;
        let di = d.target.idx;
        if (src === dst && si < di) di--;
        if (src === dst && si === di) return;
        const obj = listOf(src).splice(si, 1)[0];
        listOf(dst).splice(di, 0, src === dst ? obj : lhdUydur(obj, dst, undefined, d.bw));   // başka kutuya giren öğe onun şeklini alır
        emit(nt);
      }
    };
    if (this._edDown && this._edWrap) this._edWrap.removeEventListener('pointerdown', this._edDown);
    if (this._edMove) { window.removeEventListener('pointermove', this._edMove); window.removeEventListener('pointerup', this._edUp); window.removeEventListener('pointercancel', this._edUp); }
    this._edWrap = wrap; this._edDown = down; this._edMove = move; this._edUp = up;
    if (this._edKey) window.removeEventListener('keydown', this._edKey, true);
    this._edKey = (e) => { if (e.key === 'Escape' && D && D.on) { e.preventDefault(); e.stopPropagation(); D.iptal = true; up(); } };   // sürüklerken Escape: bırakılmadan eski yerine döner
    window.addEventListener('keydown', this._edKey, true);
    wrap.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    if (window.ResizeObserver) { if (this._edRO) this._edRO.disconnect(); this._edRO = new ResizeObserver(() => { if (!D) place(); }); this._edRO.observe(wrap); }

    // tıklama: bölümü seç (sürüklemeden sonra gelen tıklama sayılmaz); boş sütundaki "+ Bölüm ekle" panelin menüsünü açar
    wrap.addEventListener('click', (e) => {
      if (this._dragged) return;
      const cd = e.target.closest ? e.target.closest('[data-coldel]') : null;
      if (cd) return lpFire(this, 'lhd-coldel', { col: +cd.getAttribute('data-coldel') });
      const ad = e.target.closest ? e.target.closest('[data-addsec]') : null;
      if (ad) { const p = ad.getAttribute('data-addsec').split(':'); return lpFire(this, 'lhd-addsec', { col: +p[0], sub: +p[1], x: e.clientX, y: e.clientY }); }
      const bx = e.target.closest ? e.target.closest('.box[data-secs]') : null; if (!bx) return;
      const hit = e.target.closest('[data-sec]');
      let sid = hit ? hit.getAttribute('data-sec') : bx.getAttribute('data-secs').split(',')[0];
      if (tab._cvs) {   // önizlemede kategori sayfası: bölüm hangi sekmenin (İklim'in tek kutusunda öğenin kaynağı)
        // katlanır gruptaki öğenin sıra numarası grubun içindeki yeridir (kutunun listesindeki değil): kutuya tıklanmış sayılır
        const pk = lpPvPick(tab, secById(tab, sid), sid, hit && hit.hasAttribute('data-idx') && !hit.closest('.fbd') ? +hit.getAttribute('data-idx') : null);
        if (!pk) return;
        sid = pk[1];
        if (pk[0] && pk[0] !== tab._cvs.cur) lpFire(this, 'lhd-tab', { tab: pk[0] });
      }
      // seçili kutudaki öğeye tıklamak öğe ayarını açar (ilk tıklama kutuyu seçer). Telefon ve kategori önizlemesinde sıra kayıtlı sırayla aynı olmayabilir: yalnız tablet düzeninde
      if (hit && hit.hasAttribute('data-idx') && !tab._ph && !tab._cvs && sid && (sid === this._config.selected || this._config.pick)) return lpFire(this, 'lhd-item', { section: sid, idx: +hit.getAttribute('data-idx') });
      lpFire(this, 'lhd-select', { section: sid });
    });
  }

  // kaydırmalı çubuğu çiz: dolgu değer kadar (ışığın renginde), simge renkli, altta yüzde ya da durum.
  // v verilirse (kaydırırken) o değer gösterilir; yoksa cihazın durumu (gönderilen değer yerleşene kadar o).
  _paintBar(el, st, v, fx) {
    if (!st) return;
    const a = st.attributes, it = el._item || {}, d = st.entity_id.split('.')[0], lang = this._lang;
    if (typeof v !== 'number') {
      v = lpBarVal(st);
      if (el._settle) { if (Date.now() < el._settle.until && Math.abs(el._settle.v - v) > 1) v = el._settle.v; else el._settle = null; }
    }
    if (fx === undefined) fx = lpFx(st) || (st.state === 'on' ? lpFxByName(LEC.playing[LEC.roomOf(st.entity_id)]) : null);
    const on = v > 0 || LP_ON.indexOf(st.state) >= 0, na = st.state === 'unavailable' || st.state === 'unknown';
    const rgb = a.rgb_color && a.rgb_color[0] + a.rgb_color[1] + a.rgb_color[2] >= 12 ? 'rgb(' + a.rgb_color.join(',') + ')' : '';
    el.className = 'bar' + (on && !na ? ' on' : '') + (na ? ' na' : '') + (fx ? ' fx fx-' + fx.k : '') + (el._drag ? ' drag' : '') + (el._fb ? ' fbk' : '');
    lpFxRing(el, fx);
    el.style.setProperty('--bar-c', fx ? fx.c[0] : (d === 'light' && rgb ? rgb : LP_BAR_COLOR));
    el.style.setProperty('--p', (na ? 0 : v) + '%');
    if (on && !na && !fx && d === 'light' && rgb) el.style.setProperty('--tile-rgb', rgb); else el.style.removeProperty('--tile-rgb');
    const ic = this._icSwap(el, st, it, 1), nm = el.querySelector('.nm'), pc = el.querySelector('.pc');
    this._live(el, st);
    lpTxt(nm, this._tx(it.name) || a.friendly_name || st.entity_id);
    let txt;
    if (na) txt = t(lang, 'unavailable');
    else if (lpBarCan(st) && (on || d === 'cover')) txt = v + '%';
    else txt = TXT[lang][st.state] ? t(lang, st.state) : lpValText(this._hass, st, lang);   // kilit, alarm: HA'nın çevirisi ("locked" değil "Kilitli")
    lpTxt(pc, txt);
  }

  // karo / çubuk simgesi (span.lic.mdic): öğenin simgesi, varlığın HA'daki simgesi ya da durumuna göre varsayılan, hepsi setten.
  // Durum değişince (kapı açıldı, priz kapandı) simge de değişir. Set yüklenmediyse boş kalır. i: simgenin öğedeki sırası.
  // own: öğenin istediği simge (verilmezse it.icon; değer karosunda duruma göre icon_on/icon_off).
  // Açıkça verilen simgenin sette karşılığı yoksa HA'nın düz simgesi (ha-icon) çizilir; ampul ya da noktaya dönmez.
  _icSwap(el, st, it, i, own, mono) {
    if (own === undefined) own = it.icon;
    const old = el.children[i];
    if (!old) return old;
    if (lpIsLecIcon(own)) {
      if (old.getAttribute('data-n') === own) return old;
      const tmp = document.createElement('div'); tmp.innerHTML = lpIcon(own);
      const x = tmp.firstChild; x.setAttribute('data-n', own); el.replaceChild(x, old); return x;
    }
    // set yüklenmediyse simge tarayıcıdaki önbellekten çizilir (v0.33); önbellekte eksik bir cevap varsa dokunulmaz, set gelince çizilir
    const pre = !LP_MDIC.map; let m0 = false;
    if (pre) { lpMdicLoad(); if (!lpMdicSeed()) return old; m0 = !!LP_MDIC.miss; LP_MDIC.miss = false; }
    const flat = !!own && lpIconFlat(own);
    const k = flat ? null : lpMdicKey(lpEntIcon(st, own)) || lpMdicKey(lpStateIconName(st)) || LP_MDIC_FALLBACK;
    // renk verilmiş öğede simge tek renk (currentColor) çizilir, rengi CSS'ten (--ic)
    const lv = !flat && el.classList && (el.classList.contains('tile') || el.classList.contains('bar')) ? el._lvm || '' : '';   // canlı simge yalnız karo ve çubukta (lpLvOf)
    el._lvk = lv ? k : '';
    // simge sette yok: canlı simgesi olmaz ama sahnesi adından, cihazından ya da elle seçimden bulunabilir
    el._lvf = flat && el.classList && el.classList.contains('tile') && el._lvm ? own : '';
    const key = flat ? 'ha:' + own : (mono ? k + '#m' : k) + (lv ? '#l' : ''), same = old.getAttribute('data-n') === key;
    const svg = flat || same ? '' : (mono ? lpMono(k) : lpMdicGet(k));
    if (pre) { const missed = !!LP_MDIC.miss; LP_MDIC.miss = m0 || missed; if (missed) return old; }
    if (same) return old;
    old.setAttribute('data-n', key);
    if (flat) { old.className = 'lic haic'; old.innerHTML = '<ha-icon icon="' + esc(own) + '"></ha-icon>'; }
    else {
      const lh = lv && svg ? lpLiveIcon(k, svg, st ? st.entity_id.split('.')[0] : '') : '';
      old.className = 'lic mdic' + (lh ? ' lvi' : ''); old.innerHTML = lh || svg;
    }
    return old;
  }
  // canlı simge ve sahne (live.js, scenes.js): karo çizildikten hemen sonra, aynı karede (sınıf yeniden yazılsa da hareket baştan başlamaz)
  // son çalışan senaryo canlı kalır (hareketsiz); yenisi başlayınca eskisi söner. now: şu an basılan düğme, HA'dan zamanı gelene kadar
  _actPaint(S, now) {
    const cur = lpActCur(this._actAll, S);
    this._acts.forEach((o) => { const el = o.el, on = now ? false : o.key === cur; el._keep = on; if (el._acT) return; el.classList.toggle('sno1', on); });
  }
  // oda düğmeleri: seçilen oda (ya da ışığı yanan oda) sahnesiyle canlanır; ışığın rengi en parlak lambadan
  _navPaint(S) {
    const lit = lpNavLive() === 'lit';
    this._navLv.forEach((o) => {
      let on = o.sel, c = null;
      if (lit && o.l.length) { const L = o.l.map((id) => lpEff(S, id)).filter((x) => x && x.state === 'on'); on = L.length > 0; L.sort((a, b) => (b.attributes.brightness || 0) - (a.attributes.brightness || 0)); if (on) { const g = lpLiveRgb(L[0]), q = g ? [g[0], g[2]] : lpScnWhite(L[0].attributes); c = q; } }
      else if (lit) on = o.sel;
      if (c && c.join() !== o.c) { o.c = c.join(); o.el.style.setProperty('--sc1', c[0]); o.el.style.setProperty('--sc3', c[1]); }
      if (o.on === on) return; const first = o.on === undefined; o.on = on;
      const f = () => { o.el.classList.toggle('sno1', o.on); o.el.classList.toggle('lvr', o.on && o.sel); };
      if (first && on && o.sel && !lit) requestAnimationFrame(() => requestAnimationFrame(f)); else f();
    });
  }
  _live(el, st) {
    const F = el._lvf || '', ds = st.entity_id.split('.')[0], it0 = el._item || {};
    const k = el._lvk || (F && el._fit && !el._bar && (LP_SCN[it0.scene] || lpScnPick(F, ds, it0, this._scnNames(el, st), st)) ? F : '');
    if (!k) { if (el._scn) lpScnPaint(el, st, '', null, '', []); el.classList.remove('lvr'); return; }
    const d = ds; let w = null;
    if (d === 'switch' || d === 'input_boolean') { if (!el._lvp) { el._lvp = lpEnTileP(this._hass, st.entity_id) || null; if (el._lvp) [].concat(el._lvp).forEach((x) => { if ((this._watched || []).indexOf(x) < 0) { this._watched.push(x); this._last[x] = this._hass.states[x]; } }); }   // güç sensörü de izlenir: makine başlayınca hareket başka bir cihazın değişmesini beklemesin
      w = el._lvp ? lpEnWSum(this._hass.states, el._lvp) : null; }
    lpLivePaint(el, st, k, w); el._lvw = lpLiveRun(st, k, w);
    const fit = el._bar ? '' : el._fit || '';
    if (fit && !this._config.demo && !this._config.admin_preview) lpLvProbe(() => { this._sig = null; if (this._hass) this._render(); });
    lpScnPaint(el, st, k, w, fit, fit ? this._scnNames(el, st) : []);
  }
  // çalan ya da duraklatılmış oynatıcı: dokununca oynat / duraklat (karo, düğme, satır aynı)
  _mpTap(id) {
    const st = this._hass.states[id]; if (id.indexOf('media_player.') !== 0 || !st || ['playing', 'paused', 'buffering'].indexOf(st.state) < 0 || !lpMpPause(st)) return false;
    this._hass.callService('media_player', 'media_play_pause', { entity_id: id }); return true;
  }
  // karo olarak duran klima, petek ve süpürge: dokununca kapanmaz, kendi kartımız pencerede açılır (HA penceresi değil)
  _ownCard(id, it) {
    const d = id.split('.')[0]; if (d !== 'climate' && d !== 'vacuum') return false;
    if (!this._hass.states[id]) return true;
    const c = Object.assign({}, it, { type: 'custom:lemur-hd-' + d + '-card', entity: id });
    ['look', 'live', 'scene', 'room', 'body', 'size', 'tap', 'hold', 'color', 'color_on', 'bg', 'visible'].forEach((x) => { delete c[x]; });
    LemurCardPopup.open(this._hass, { title: (it && it.name) || (this._hass.states[id].attributes || {}).friendly_name || id, card: c }, this._lang);
    return true;
  }
  // sahnedeki odayı bulmak için: öğenin adı, HA'daki adı, alanının adı, sekmenin adı
  _scnNames(el, st) {
    const h = this._hass, e = (h.entities || {})[st.entity_id] || {}, dv = e.device_id && h.devices ? h.devices[e.device_id] : null, ar = (h.areas || {})[e.area_id || (dv && dv.area_id)];
    const L = [(el._item || {}).name, st.attributes.friendly_name, ar && ar.name, this._tabName];
    if (dv) L.dev = [dv.manufacturer, dv.model, dv.name_by_user || dv.name];   // biçim ipucu (konsol, hoparlör)
    return L;
  }
  // öğenin renkleri: simge rengi (color), açıkken renk (color_on), eşiğe göre renk (zones), arka plan tonu (bg). Simge tek renge geçerse true
  _colorize(el, it, st, on) {
    const mc = lpMapColor(it, this._hass.states), z0 = lpZone(it, st) || mc, z = z0 ? (LP_HALO_RGB[z0] || z0) : null;
    const col = z || (on && it.color_on) || (LP_HALO_RGB[it.color] || it.color) || '';
    if (col) el.style.setProperty('--ic', col); else el.style.removeProperty('--ic');
    if (col) el.classList.add('icc');
    if (z) { el.style.setProperty('--tile-rgb', z); el.classList.add('zc'); }
    else if (on && it.color_on) el.style.setProperty('--tile-rgb', it.color_on);
    if (it.bg) el.style.setProperty('background-color', lpHexA(it.bg, 0.22));
    return !!col;
  }

  // A7 onay: öğede confirm verildiyse ("Evi Kapa" gibi) dokununca önce sorulur
  _confirm(it, fn) {
    if (!it || !it.confirm) return fn();
    const st = it.entity ? this._hass.states[it.entity] : null;
    const name = this._tx(it.name) || (st && st.attributes.friendly_name) || it.entity || '';
    LemurCardPopup.confirm(this._hass, this._lang, typeof it.confirm === 'string' ? this._tx(it.confirm) : lpCardT(this._lang, 'ask', { n: name }), fn);
  }
  // A6 şablon metin: {{ }} / {% %} içeren yazı Home Assistant'ta çözülür (render_template), sonuç gelince yeniden çizilir
  _tx(s) {
    if (!lpIsTpl(s)) return s || '';
    if (!this._tplCb) this._tplCb = () => { if (this._tplT) return; this._tplT = setTimeout(() => { this._tplT = null; this._repaint(); }, 60); };
    const v = lpTpl(this._hass, s, this._tplCb);
    return v === null ? '…' : v;
  }
  // aç/kapat dokunuşu: karoyu hemen beklenen durumda çiz, süre dolunca gerçeğe göre yeniden çiz
  _optTap(id) {
    if (!lpOptToggle(this._hass, id) || !this._sig) return;
    delete this._last[id]; this._update();
    setTimeout(() => { if (this._sig && this._hass) { delete this._last[id]; this._update(); } }, LP_OPT_MS + 100);
  }
  _repaint() {
    if (!this._hass || !this._sig) return;
    this._last = {};
    [this._vals, this._ents].forEach((L) => (L || []).forEach((el) => el.removeAttribute('data-p')));
    this._update();
  }
  // A5 ikinci satır: 'state' durum, 'last_changed' son değişim, 'attr:ad' öznitelik, ya da şablon metin
  _sec2(it, st) {
    const s = it && it.secondary; if (!s) return null;
    if (s === 'last_changed') this._hasAgo = true;
    if (s === 'state') return st ? lpValText(this._hass, st, this._lang) : '';
    if (s === 'last_changed') { if (!st) return ''; const ms = Date.now() - Date.parse(st.last_changed); return ms < 60000 ? lpPetT(this._lang, 'now') : lpPetT(this._lang, 'ago', { t: lpPetDur(this._lang, ms) }); }
    if (s.indexOf('attr:') === 0) {
      const k = s.slice(5), v = st && st.attributes ? st.attributes[k] : undefined;
      if (v === undefined || v === null) return '';
      if (this._hass.formatEntityAttributeValue) { try { return String(this._hass.formatEntityAttributeValue(st, k)); } catch (e) {} }
      return String(v);
    }
    return this._tx(s);
  }

  // Öğe eylemi (dokun / basılı tut / düğme). a:
  //   'more-info' | 'toggle' | 'none'                     cihaz penceresi, aç/kapat, hiçbir şey
  //   { service: 'timer.start', target, data }            servis çalıştır (target: varlık kimliği, liste ya da { entity_id })
  //   { popup: { title, card } }                          kartı panonun kendi penceresinde aç
  //   { action: 'more-info' | 'toggle' | 'navigate' | 'perform-action', ... }   HA'nın kart biçimi de olur
  // a yoksa def (varsayılan) yapılır. id: öğenin varlığı
  // panonun kendi penceresi olan değerler: makine durumu (dokun: Bitti'yken Boşaltıldı, değilse cihazın enerji penceresi; basılı tut: hep pencere)
  // ve enerji değerleri (lpEnValOpen). true dönerse iş görülmüştür, HA'nın penceresi açılmaz
  _own(id, hold) {
    const h = this._hass, st = id && h && h.states ? h.states[id] : null;
    if (st && lpCyIs(st)) { lpCyTap(this, id, !!hold); return true; }
    if (lpEnIsVal(id) || lpEnKatCat(id)) { lpEnValOpen(this, id); return true; }
    return false;
  }
  _act(a, id, def, hold) {
    const h = this._hass;
    if (a === undefined || a === null || a === '') a = def;
    if (!a) return;
    // yalnız ekranda denerken HA'nın cihaz penceresi, sayfa geçişi ve bağlantı açılmaz (penceredeki düğmeler gerçek)
    const cf = this._config || {}, sim = !!cf.demo && cf.dene !== 'ev', yok = () => { if (cf.dene) lpFire(this, 'lhd-dene-yok'); };
    if (typeof a === 'string') {
      if (a === 'more-info') { if (id && !this._own(id, hold)) if (sim) yok(); else lpFire(this, 'hass-more-info', { entityId: id }); return; }
      if (a === 'toggle') {
        if (!id) return;
        // aç/kapat servisi olmayan alan (kilit, alarm...): homeassistant.toggle bunları sessizce atlar; cihaz penceresi açılır (kod orada girilir)
        if (sim && id.indexOf('lock.') === 0 && cf.dene && h.states[id]) { h.callService('lock', h.states[id].state === 'locked' ? 'unlock' : 'lock', { entity_id: id }); return; }
        if (LP_NOTOG.indexOf(id.split('.')[0]) >= 0) { if (sim) { yok(); return; } lpFire(this, 'hass-more-info', { entityId: id }); return; }
        // v0.32: ulaşılamayan cihaza komut gitmez (kapalı ışık gibi görünüp dokununca boşa komut gidiyordu); yedeği olan lamba hariç
        if (h.states[id] && h.states[id].state === 'unavailable' && !lpTwinOf(id)) return;
        if (id.indexOf('cover.') === 0) {   // hareket eden perdeye dokunmak durdurur (hareketini bildirmeyen motorda da)
          const cs = h.states[id], stop = cs && (cs.attributes || {}).supported_features & LP_COV_F.stop && lpCovMv(id, cs);
          lpCovCmd(id, cs, stop ? 'stop' : 'toggle'); if (stop) { h.callService('cover', 'stop_cover', { entity_id: id }); return; }
        }
        this._optTap(id);
        // yedek kontrolü olan lamba: entegrasyon önce hızlı yoldan dener, cevap gelmezse yedekten gönderir (twins.py)
        const pr = lpTwinOf(id) ? h.callService('lemur_home_dashboard', 'control', { entity_id: id, action: 'toggle' }) : h.callService('homeassistant', 'toggle', { entity_id: id });
        // komut reddedildiyse karo hemen gerçek duruma döner (v0.33; önce 5 sn açık görünüp sessizce geri dönüyordu)
        if (pr && pr.catch) pr.catch(() => { if (LP_OPT.pend[id]) { delete LP_OPT.pend[id]; this._last = {}; if (this._sig) this._update(); } });
        return;
      }
      return;
    }
    if (typeof a !== 'object') return;
    if (a.popup) { const pp = lhdIsObj(a.popup) ? a.popup : {}; LemurCardPopup.open(h, { title: pp.title, card: pp.card }, this._lang); return; }   // pencere içeriği yalnız kart
    const sv = a.service || a.perform_action;
    if (!sv && typeof a.action === 'string') {
      if (sim && (a.action === 'navigate' || a.action === 'url')) { yok(); return; }
      if (a.action === 'navigate') {
        const np = a.navigation_path;
        if (typeof np !== 'string' || !np || /^[a-z][a-z0-9+.-]*:/i.test(np) || /^[\\/][\\/]/.test(np)) return;
        try { history.pushState(null, '', np); } catch (e) { return; }
        lpFire(window, 'location-changed', { replace: false }); return;
      }
      if (a.action === 'url' && lhdSafeUrl(a.url_path)) { window.open(a.url_path, '_blank', 'noopener'); return; }
      if (a.action === 'more-info' || a.action === 'toggle') this._act(a.action, a.entity || id, undefined, hold); 
      return;
    }
    if (typeof sv !== 'string' || sv.indexOf('.') < 0) return;
    const p = sv.split('.'), d = Object.assign({}, a.data || a.service_data || {}), tg = a.target;
    if (typeof tg === 'string' || Array.isArray(tg)) d.entity_id = tg;
    else if (tg && typeof tg === 'object') Object.keys(tg).forEach((k) => { d[k] = tg[k]; });
    h.callService(p[0], p[1], d);
  }

  // sade satır (iklim ve süpürge, ayar climate_style = rows): tek satırda simge, ad, durum ve en sık kullanılan düğmeler
  // (iklimde hedef − +, süpürgede başlat/duraklat ve istasyon). Satıra dokununca altı açılır: aç/kapat, mod, fan, salınım
  // ya da durdur, bul, emiş gücü (yalnız cihazın desteklediği). Hedef değişikliği bir an bekletilip tek komut gider;
  // birlikte kontrol edilen ikinci iklim cihazı (entities) aynı komutu alır.
  _paintClr(el) {
    if (el._pd && this._pdWait(el, () => this._paintClr(el))) return;
    if (lpClimLive()) { this._paintClv(el); return; }
    const S = this._hass.states, lang = this._lang, it = el._item || {}, st = S[it.entity], vac = el.classList.contains('vac');
    const key = [st, S[it.temperature_sensor], S[it.humidity_sensor], el._tgt, el._menu, el._open, this._tx(it.name)].map((x) => (x && x.last_updated) || x).join('|');   // şablon adın sonucu sonradan gelir
    if (el._key === key) return;
    el._key = key;
    const cls = 'clr' + (vac ? ' vac' : '') + (el._open ? ' open' : '');
    if (!st) { el.className = cls + ' na'; el.innerHTML = '<div class="cl1"><div class="ct"><b>' + esc(it.name || it.entity) + '</b><span>' + esc(t(lang, 'unavailable')) + '</span></div></div>'; return; }
    const a = st.attributes, mode = st.state, na = mode === 'unavailable' || mode === 'unknown';
    const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB');
    const ib = (c, icon, on) => '<button class="cib' + (on ? ' on' : '') + '" data-c="' + c + '"><ha-icon icon="' + icon + '"></ha-icon></button>';
    const chip = (k, label, v, on) => '<button class="cch' + (label ? '' : ' one') + (el._menu === k ? ' sel' : '') + (on ? ' on' : '') + '" data-c="' + k + '">' + (label ? '<i>' + esc(label) + '</i>' : '') + '<b>' + esc(v) + '</b></button>';
    const name = esc(this._tx(it.name) || a.friendly_name || it.entity);
    let sub, right = '', stepH = '', more = '', opts = [], curO = null, omap = LP_FANW, kind = 'off';
    if (vac) {
      const busy = mode === 'cleaning';
      kind = busy ? 'cool' : mode === 'error' ? 'err' : mode === 'returning' ? 'heat' : 'off';
      sub = '<em>' + esc(lpClW(LP_VAC, lang, mode)) + '</em>' + (typeof a.battery_level === 'number' ? ' · ' + lpEnPct(a.battery_level, lang) : '');
      // kapalı satırda tek düğme (başlat ya da duraklat), dar telefonda ad sığsın. Açıkken sağdaki düğme gizlenir,
      // yerine iklimdeki hedef alanı gibi iki büyük düğme gelir: başlat/duraklat ve istasyona dön (v0.28.9)
      // yalnız cihazın desteklediği düğmeler (VacuumEntityFeature: PAUSE 4, STOP 8, RETURN_HOME 16, FAN_SPEED 32, LOCATE 512, START 8192); öznitelik yoksa hepsi
      const vf = a.supported_features === undefined || a.supported_features === null ? 0xFFFFFF : (+a.supported_features || 0);
      const main = busy ? (vf & 4 ? 'vpause' : vf & 8 ? 'vstop' : null) : (vf & 8192 ? 'vstart' : null);
      const mIc = main === 'vpause' ? 'mdi:pause' : main === 'vstop' ? 'mdi:stop' : 'mdi:play', mTx = main === 'vpause' ? 'cl_pause' : main === 'vstop' ? 'cl_stop' : 'cl_start';
      if (!na && !el._open && main) right = ib(main, mIc, busy);   // kapalıyken tek düğme; istasyona dön açınca
      const big = (c, icon, label, on, off) => '<button class="cbig' + (on ? ' on' : '') + '" data-c="' + c + '"' + (off ? ' disabled' : '') + '><ha-icon icon="' + icon + '"></ha-icon><span>' + esc(label) + '</span></button>';
      const bigs = (main ? big(main, mIc, t(lang, mTx), busy) : '') + (vf & 16 ? big('vdock', 'mdi:home-import-outline', t(lang, 'cl_dock'), mode === 'returning', mode === 'docked') : '');
      if (!na && bigs) stepH = '<div class="cstep cvac">' + bigs + '</div>';
      const fs = vf & 32 ? a.fan_speed_list || [] : [];
      more = (vf & 8 && main !== 'vstop' ? chip('vstop', '', t(lang, 'cl_stop')) : '') + (vf & 512 ? chip('vloc', '', t(lang, 'cl_find')) : '') + (fs.length ? chip('vfan', t(lang, 'cl_suction'), lpClW(LP_FANW, lang, a.fan_speed || '–')) : '');
      if (el._menu === 'vfan') { opts = fs; curO = a.fan_speed; }
    } else {
      const on = !na && mode !== 'off';
      kind = !on ? 'off' : /cool/.test(mode) || a.hvac_action === 'cooling' ? 'cool' : /heat/.test(mode) || a.hvac_action === 'heating' ? 'heat' : mode === 'dry' ? 'dry' : 'fan';
      const cur = lpNum(S[it.temperature_sensor]) !== null ? lpNum(S[it.temperature_sensor]) : (typeof a.current_temperature === 'number' ? a.current_temperature : null);
      const hum = lpNum(S[it.humidity_sensor]) !== null ? lpNum(S[it.humidity_sensor]) : (typeof a.current_humidity === 'number' ? a.current_humidity : null);
      const tgt = typeof el._tgt === 'number' ? el._tgt : (typeof a.temperature === 'number' ? a.temperature : null);
      const act = na ? t(lang, 'unavailable') : a.hvac_action ? lpClW(LP_HACT, lang, a.hvac_action) : lpClW(LP_HVAC, lang, mode);
      sub = '<em>' + esc(act) + '</em>' + (cur !== null ? ' · ' + esc(t(lang, 'cl_now')) + ' ' + f1(cur) + '°' : '') + (hum !== null && el._open ? ' · ' + lpEnPct(hum, lang) : '');
      // kapalıyken sağda yalnız hedef; karta dokununca açılır, hedef − + ve öbür ayarlar altta
      if (tgt !== null && !na) {
        right = el._open ? '' : '<b class="ctg ctv">' + f1(tgt) + '°</b>';
        stepH = '<div class="cstep"><button class="cbt" data-c="dn">−</button><b class="ctg">' + f1(tgt) + '°</b><button class="cbt" data-c="up">+</button></div>';
      }
      const modes = (a.hvac_modes || []).filter((m) => m !== 'off'), fans = a.fan_modes || [], sw = a.swing_modes || [];
      // güç yalnız cihaz o yöne geçebiliyorsa: kapatmak için TURN_OFF (128) ya da 'off' modu, açmak için TURN_ON (256) ya da bir mod
      const cf = +a.supported_features || 0, canPw = on ? !!(cf & 128) || (a.hvac_modes || []).indexOf('off') >= 0 : !!(cf & 256) || modes.length > 0;
      more = (canPw ? chip('pw', t(lang, 'cl_power'), on ? t(lang, 'on') : t(lang, 'off'), on) : '') +
        (modes.length > 1 ? chip('mode', t(lang, 'cl_mode'), on ? lpClW(LP_HVAC, lang, mode) : '–') : '') +
        (fans.length ? chip('fan', t(lang, 'cl_fan'), lpClW(LP_FANW, lang, a.fan_mode || '–')) : '') +
        (sw.length ? chip('swing', t(lang, 'cl_swing'), lpClW(LP_FANW, lang, a.swing_mode || '–')) : '');
      if (el._menu === 'mode') { opts = modes; curO = mode; omap = LP_HVAC; }
      if (el._menu === 'fan') { opts = fans; curO = a.fan_mode; }
      if (el._menu === 'swing') { opts = sw; curO = a.swing_mode; }
    }
    if (el._open && !na) right = '<button class="cib" data-c="info" title="' + esc(t(lang, 'cl_more')) + '"><ha-icon icon="mdi:information-outline"></ha-icon></button>';   // açıkken ayrıntılar başlıkta
    let h = '<div class="cl1"><span class="cli">' + lpIcon(lpEntIcon(st, it.icon)) + '</span><div class="ct" data-c="tog"><b>' + name + '</b><span>' + sub + '</span></div><div class="crt">' + right + '</div>' +
      (na ? '' : '<span class="chev"><ha-icon icon="mdi:chevron-' + (el._open ? 'up' : 'down') + '"></ha-icon></span>') + '</div>';
    if (el._open && !na) {
      h += stepH + (more ? '<div class="cl2 n' + (more.split('class="cch').length - 1) + '">' + more + '</div>' : '');
      if (opts.length) h += '<div class="cmenu">' + opts.map((o) => '<button class="cop' + (o === curO ? ' sel' : '') + '" data-o="' + esc(o) + '">' + esc(lpClW(omap, lang, o)) + '</button>').join('') + '</div>';
    }
    el.className = cls + ' k-' + kind + (na ? ' na' : '');
    el.innerHTML = h;
  }
  // canlı kart (climate_style = live): düzeni ve boyu Halo kartıyla aynı. Solda cihazın sahnesi, yanında ad ve durum, sağ üstte tek ana düğme
  // (klimada aç / kapat, süpürgede başlat / duraklat), altta en çok üç kutu. Mod ve fan kutusuna dokununca seçenekler aynı satırda çıkar, kart büyümez
  _paintClv(el) {
    const S = this._hass.states, lang = this._lang, it = el._item || {}, st = S[it.entity], vac = el.classList.contains('vac');
    const key = [st, S[it.temperature_sensor], S[it.humidity_sensor], S[it.outdoor_sensor], vac ? lpVacBat(S, it, (st && st.attributes) || {}) : 0, el._tgt, el._menu, el._wait, this._tx(it.name)].map((x) => (x && x.last_updated) || x).join('|');
    if (el._key === key) return;
    el._key = key;
    let W = el._clw; if (!W || W.parentNode !== el) { el.innerHTML = '<div class="clw"></div>'; W = el._clw = el.firstChild; el._scn = null; }   // sahne kalıcı: yazılar yenilenirken hareket baştan başlamaz
    const a = (st && st.attributes) || {}, mode = st ? st.state : 'unavailable', na = mode === 'unavailable' || mode === 'unknown';
    const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB'), wt = (c) => (el._wait === c ? ' wait' : '');
    const main = (c, icon, on, tip) => '<button class="cvp' + (on ? ' on' : '') + wt(c) + '" data-c="' + c + '" title="' + esc(tip) + '"' + (na ? ' disabled' : '') + '>' + lpCi(icon) + '</button>';
    const box = (c, icon, label, x) => '<button class="cvb' + wt(c) + '" data-c="' + c + '"' + (na ? ' disabled' : x || '') + '>' + lpCi(icon) + (label ? '<span>' + esc(label) + '</span>' : '') + '</button>';
    let sub, conf = '', pw = '', cells = [], opts = [], curO = null, omap = LP_FANW, kind = 'off';
    if (vac) {
      const busy = mode === 'cleaning', vf = a.supported_features === undefined || a.supported_features === null ? 0xFFFFFF : (+a.supported_features || 0), fs = vf & 32 && it.show_fan_speed !== false ? a.fan_speed_list || [] : [], bt = lpVacBat(S, it, a);
      kind = busy ? 'cool' : mode === 'error' ? 'err' : mode === 'returning' ? 'heat' : 'off';
      sub = '<em>' + esc(na ? t(lang, 'unavailable') : lpClW(LP_VAC, lang, mode)) + '</em>' + (typeof bt === 'number' ? ' · ' + lpEnPct(Math.round(bt), lang) : '');
      const m = busy ? (vf & 4 ? 'vpause' : vf & 8 ? 'vstop' : '') : (vf & 8192 ? 'vstart' : '');
      if (m) pw = main(m, m === 'vpause' ? 'pause' : m === 'vstop' ? 'stop' : 'play', busy, t(lang, m === 'vpause' ? 'cl_pause' : m === 'vstop' ? 'cl_stop' : 'cl_start'));
      if (vf & 8 && m !== 'vstop' && it.show_stop !== false) cells.push(box('vstop', 'stop', '', /^(cleaning|paused|returning)$/.test(mode) ? '' : ' disabled'));
      if (vf & 16 && it.show_return !== false) cells.push(box('vdock', 'dock', '', mode === 'docked' ? ' disabled' : ''));
      if (fs.length) cells.push(box('vfan', 'fan', lpClW(LP_FANW, lang, a.fan_speed || '–'))); else if (vf & 512 && it.show_locate !== false) cells.push(box('vloc', 'pin', ''));
      if (el._menu === 'vfan') { opts = fs; curO = a.fan_speed; }
    } else {
      const on = !na && mode !== 'off'; if (on) lpClimKeep(it.entity, mode);
      kind = !on ? 'off' : /cool/.test(mode) || a.hvac_action === 'cooling' ? 'cool' : /heat/.test(mode) || a.hvac_action === 'heating' ? 'heat' : mode === 'dry' ? 'dry' : 'fan';
      const cur = lpNum(S[it.temperature_sensor]) !== null ? lpNum(S[it.temperature_sensor]) : (typeof a.current_temperature === 'number' ? a.current_temperature : null);
      const hum = lpNum(S[it.humidity_sensor]) !== null ? lpNum(S[it.humidity_sensor]) : (typeof a.current_humidity === 'number' ? a.current_humidity : null);
      // kapalıyken hedef bildirmeyen klima: son bilinen hedef soluk durur
      const tgt = typeof el._tgt === 'number' ? el._tgt : (typeof a.temperature === 'number' ? a.temperature : null); if (tgt !== null) el._ltg = tgt;
      const rng = tgt === null && typeof a.target_temp_low === 'number' && typeof a.target_temp_high === 'number' ? f1(a.target_temp_low) + '–' + f1(a.target_temp_high) + '°' : '';   // iki hedefli (Otomatik) termostat
      sub = '<em>' + esc(na ? t(lang, 'unavailable') : a.hvac_action ? lpClW(LP_HACT, lang, a.hvac_action) : lpClW(LP_HVAC, lang, mode)) + '</em>' + (cur !== null ? ' · ' + f1(cur) + '°' : '') + (hum !== null ? ' · ' + lpEnPct(hum, lang) : '');
      const mf = Array.isArray(it.hvac_modes) ? it.hvac_modes : null, modes = (a.hvac_modes || []).filter((m) => m !== 'off' && (!mf || mf.indexOf(m) >= 0)), fans = a.fan_modes || [], cf = +a.supported_features || 0;   // Halo kartının seçenekleri burada da geçerli
      if (on ? !!(cf & 128) || (a.hvac_modes || []).indexOf('off') >= 0 : !!(cf & 256) || modes.length > 0) pw = main('pw', 'power', on, t(lang, 'cl_power'));
      const cf0 = na ? null : lpClimConf(this._hass, it, lang); if (cf0) conf = '<i class="cvc" style="--cf:rgb(' + esc(cf0.rgb) + ')">' + esc(cf0.w) + '</i>';
      const tx = tgt !== null ? tgt : on ? null : el._ltg, off = na || tgt === null ? ' disabled' : '';
      if ((tgt !== null || rng || cf & 1) && it.show_target !== false) cells.push(rng ? '<div class="cvt rng"><b>' + rng + '</b></div>' : '<div class="cvt"><button data-c="dn"' + off + '>−</button><b' + (on ? '' : ' class="dim"') + '>' + (typeof tx === 'number' ? f1(tx) + '°' : '–') + '</b><button data-c="up"' + off + '>+</button></div>');
      const lm = on ? mode : lpClimLast()[it.entity] || '';   // kapalıyken: aç düğmesinin açacağı mod
      if (modes.length > 1 && it.show_hvac_modes !== false) cells.push(box('mode', LP_CI[lm] ? lm : 'auto', lm ? lpClW(LP_HVAC, lang, lm) : t(lang, 'cl_mode')));
      if (fans.length && it.show_fan_modes !== false) cells.push(box('fan', 'wind', lpClW(LP_FANW, lang, a.fan_mode || '–')));
      if (el._menu === 'mode') { opts = ['cool', 'heat', 'heat_cool', 'auto', 'dry', 'fan_only'].filter((m) => modes.indexOf(m) >= 0); curO = mode; omap = LP_HVAC; }
      if (el._menu === 'fan') { opts = fans; curO = a.fan_mode; }
    }
    el.className = 'clr clv' + (vac ? ' vac' : '') + ' k-' + kind + (na ? ' na' : '');
    W.innerHTML = '<div class="cv1"><b>' + esc(this._tx(it.name) || a.friendly_name || it.entity) + '</b><span>' + lpCvSeg(sub) + '</span>' + conf + '</div>' + pw +
      '<div class="cvm' + (opts.length ? ' op' : '') + '">' + (opts.length ? opts.map((o) => '<button class="cvb' + (o === curO ? ' on' : '') + '" data-o="' + esc(o) + '">' + (omap === LP_HVAC && opts.length < 5 ? lpCi(o) : '') + '<span>' + esc(lpClW(omap, lang, o)) + '</span></button>').join('') : cells.join('')) + '</div>';
    if (opts.length) { const q = W.querySelector('.cvm.op'), o = q && q.querySelector('.on'); if (o && q.scrollWidth > q.clientWidth) q.scrollLeft = o.offsetLeft - 24; }   // seçili seçenek görünür başlasın
    if (!st) { if (el._scn) { el.removeChild(el._scn); el._scn = null; } return; }
    // simge oda simgesiyse (koltuk, masaüstü, yatak) kartta eşya değil cihazın kendisi çizilir
    const k = lpScnClvK(it.icon || a.icon || '', vac) || (vac ? 'mdi:robot-vacuum' : '');
    lpScnPaint(el, st, k, null, 'k', this._scnNames(el, st));
    el.classList.toggle('lvr', !na && !!lpLiveRun(st, k || 'mdi:thermostat', null));
  }
  // canlı kartın sahnesi (değer ve medya); on: aydınlık: çizim yalnız türü değişince yeniden kurulur
  _cvScn(el, ty, on, run, ln) {
    if (el._scnK !== ty || !el._scn) { if (el._scn && el._scn.parentNode) el.removeChild(el._scn); const b = document.createElement('div'); b.className = 'scnb sn-' + ty.replace(/^(hop|konsol).*/, '$1'); b.innerHTML = '<i class="snbg"></i>' + (ln ? lpCvLn(ty) : lpScnSvg(ty, 'k', '')); el.appendChild(b); el._scn = b; el._scnK = ty; }
    el.classList.add('scn', 'scn-k', 'snq'); el.classList.toggle('snap', LP_SCN_LTS.indexOf(ty) < 0); el.classList.toggle('sno1', !!on); el.classList.toggle('lvr', !!run);
  }
  _paintCv(el) {
    if (el._pd && this._pdWait(el, () => this._paintCv(el))) return;
    const sp = el._sp, it = sp.it, h0 = this._hass, S = h0.states, lang = this._lang, st = S[it.entity]; if (sp.m) { this._paintCvm(el); return; }
    const key = [st, this._tx(it.name)].concat((sp.hc.extra || []).map((x) => S[x]), S[sp.hc.switch_entity], S[lpCvTimer(it)], lpCvTimer(it) && Math.floor(Date.now() / 60000)).map((x) => (x && x.last_updated) || x).join('|') + (st && lpCyIs(st) ? lpCyLabel(h0, st, lang) : '');
    if (el._key === key) return; el._key = key;
    if (!el._clw) { el.innerHTML = '<div class="clw"></div>'; el._clw = el.firstChild; }
    const cy = lpCyIs(st), a = (st && st.attributes) || {}, K = customElements.get('lemur-hd-sensor-card'); let m = null;
    try { const o = Object.create(K.prototype), c = Object.assign({}, K.allDefaults()); Object.keys(sp.hc).forEach((k) => { if (sp.hc[k] !== undefined && sp.hc[k] !== null) c[k] = sp.hc[k]; }); o._config = c; o._hass = cy ? lpCyHass(h0, it.entity, lang) : h0; m = o.view(lang); } catch (e) { m = { name: it.entity, sec: [st ? lpValText(h0, st, lang) : ''], band: { rgb: '150,150,150' }, boxes: [] }; }
    const na = !st || st.state === 'unavailable' || st.state === 'unknown', cs = String(sp.hc.color || ''), rgb = na ? 'rgb(125,132,144)' : cs ? (/^\d/.test(cs) ? 'rgb(' + cs + ')' : cs) : 'rgb(' + m.band.rgb + ')';
    const nm = esc(this._tx(sp.hc.name || it.name) || m.name || it.entity), sec = m.sec.filter(Boolean), val = '<em>' + esc(sec[0] || '') + '</em>' + sec.slice(1).map((x) => ' · ' + esc(x)).join('');
    const sw = !cy && !!(it.swap || sp.hc.swap), big = sw && +it.height >= 1.5, done = cy && st.state === 'done', run = cy && st.state === 'running', bx = (m.boxes || []).slice(0, 3);
    el.style.setProperty('--clc', rgb); el.style.setProperty('--clg', rgb); el.style.setProperty('--sc1', rgb); el.style.setProperty('--sc3', 'rgb(240,244,250)');
    el.className = 'clr clv cvv' + (na ? ' na' : '') + (bx.length || big ? '' : ' cvs') + (cy ? '' : sw ? ' cvw' + (big ? ' cvw2' + (+it.height < 2 ? ' h15' : '') : it.natural ? ' cvn' : '') : ' cvq') + (done || it._frame ? ' cvfr' : '') + (it._frame && /^(?:blink|pulse)$/.test(it._frameFx) ? ' cvbl' : '') + ((done && a.emptied_button && S[a.emptied_button]) || (sp.hc.switch_entity && S[sp.hc.switch_entity]) ? ' hp' : '');
    const pr = run && a.avg_minutes > 0 && a.elapsed >= 0 ? Math.min(97, a.elapsed / a.avg_minutes * 100) : 0;
    // değer: solda ad ve ne anlama geldiği (Konforlu, Zayıf...), sağda sayının kendisi; kartın tamamı değerin bölgesinin tek renginde
    const lab = cy ? '' : na ? t(lang, 'unavailable') : m.sec.length > 1 ? m.sec[0] : '', vt = cy || na ? '' : String(m.sec[m.sec.length - 1] || ''), vm = /^([−\-\d.,]+)\s*(\S.*)$/.exec(vt);
    el._clw.innerHTML = (cy ? '<div class="cv1"><b>' + nm + '</b><span>' + lpCvSeg(val) + '</span></div>' :
      sw ? '<div class="cv1 cvy"><b>' + esc(vt || lab) + '</b><span>' + nm + (lab && vt ? ' · <em>' + esc(lab) + '</em>' : '') + '</span></div>' :   // değer öne alınmışsa: değer üstte büyük, ad altında; çizim kendi renginde
      '<div class="cv1 cvx"><div class="cvt1"><div><b>' + nm + '</b>' + (lab ? '<span><em>' + esc(lab) + '</em></span>' : '') + '</div><strong>' + (vm && !/^\S+\s\d/.test(vm[2]) ? esc(vm[1]) + '<small>' + esc(vm[2]) + '</small>' : esc(vt)) + '</strong></div></div>') +
      (done && a.emptied_button && S[a.emptied_button] ? '<button class="cvp on" data-c="empt" title="' + esc(lpCyT(lang, 'winNow')) + '">' + lpCi('check') + '</button>' : sp.hc.switch_entity && S[sp.hc.switch_entity] ? '<button class="cvp' + (S[sp.hc.switch_entity].state === 'on' ? ' on' : '') + '" data-c="sw">' + lpCi('power') + '</button>' : '') +
      (bx.length ? '<div class="cvm">' + bx.map((x) => '<button class="cvb" data-c="x" data-x="' + esc(x.entity) + '" title="' + esc(x.title || '') + '"><span>' + esc(x.text) + '</span></button>').join('') + '</div>' : '') + (pr ? '<i class="cvpr" style="width:' + pr.toFixed(1) + '%"></i>' : '');
    const bl = st && a.unit_of_measurement === '%' ? parseFloat(st.state) : NaN; el.style.setProperty('--pd', isNaN(bl) ? 0.7 : Math.max(0.05, Math.min(1, bl / 100)).toFixed(2));
    const ty = lpScnVal(st, it, m.name), ln = sw && (LP_CVL[ty] || ty === 'balikyemi');
    if (sw) { const hx = /^#([0-9a-f]{6})$/i.exec(rgb), n = hx ? parseInt(hx[1], 16) : 0, q = hx ? [0, n >> 16, n >> 8 & 255, n & 255] : /^rgb\((\d+), ?(\d+), ?(\d+)\)$/.exec(rgb), soft = q ? 'rgb(' + [q[1], q[2], q[3]].map((x) => Math.round(+x * 0.78 + 52)).join(',') + ')' : rgb; el.style.setProperty('--cva', soft); el.style.setProperty('--cvk', na || it._frame || ty === 'otomatik' || ty === 'akvlamba' ? soft : ty === 'balikyemi' ? '#9FDCEC' : LP_SCN_BC[ty] || soft); }   // çizgi: durumu anlatan çizim durumun yumuşatılmış renginde, ötekiler kendi renginde
    if (sw) {   // köşedeki yay: kalan süre, yüzde ya da açık/kapalı; öğe bir kez kurulur ki değişince yumuşak kayar
      const F = { s: [13, 11], m: [16, 13.5], l: [20, 16] }[it.text_size]; el.style.setProperty('--cvb', (F ? F[0] * (big ? 1.3 : 1) : big ? 22 : 16) + 'px'); el.style.setProperty('--cvn', (F ? F[1] : big ? 14 : 13) + 'px');
      if (!el._arc) { const d = document.createElement('div'); d.className = 'cvar'; d.innerHTML = '<svg width="92" height="92" aria-hidden="true"><path d="' + LP_CVA[0] + '"/><path class="v" d="' + LP_CVA[0] + '"/></svg>'; el.appendChild(d); el._arc = d.querySelector('.v'); }
      const v = lpCvPart(st, it, S, Date.now()); el._arc.style.strokeDasharray = LP_CVA[1]; el._arc.style.strokeDashoffset = (LP_CVA[1] * (1 - v)).toFixed(1); el._arc.style.opacity = v ? 1 : 0;
    }
    el.classList.toggle('cvoff', sw && (na || !!it._frame));
    this._cvScn(el, ty, !na && (sw || cy && st.state !== 'idle'), run || sw && !na, ln);
    if (!cy) this._cvFitSoon();   // yeni değer daha uzun olabilir
  }
  _paintCvm(el) {
    const it = el._sp.it, S = this._hass.states, lang = this._lang, st = S[it.entity], key = [st && st.last_updated, el._wait, el._v, this._tx(it.name)].join('|');
    if (el._key === key) return; el._key = key;
    if (!el._clw) { el.innerHTML = '<div class="clw"></div>'; el._clw = el.firstChild; }
    const a = (st && st.attributes) || {}, s = st ? st.state : 'unavailable', na = s === 'unavailable' || s === 'unknown', f = +a.supported_features || 0, off = s === 'off' || s === 'standby', play = s === 'playing' || s === 'buffering', act = play || s === 'paused';
    const btn = (c, ic, on) => '<button class="cvp' + (on ? ' on' : '') + (el._wait === c ? ' wait' : '') + '" data-c="' + c + '"' + (na ? ' disabled' : '') + '>' + lpCi(ic) + '</button>', box = (c, ic) => '<button class="cvb" data-c="' + c + '"' + (na ? ' disabled' : '') + '>' + lpCi(ic) + '</button>';
    const pp = act && f & 16385, pw = off ? f & 128 : f & 256, main = pp ? btn('pp', play ? 'pause' : 'play', play) : pw ? btn('mpw', 'power', !off && !na) : !off && f & 16384 ? btn('pp', 'play') : '';
    const vol = typeof el._v === 'number' ? el._v : typeof a.volume_level === 'number' ? a.volume_level : null, cells = [];
    if (act && f & 16) cells.push(box('mprev', 'prev')); if (act && f & 32) cells.push(box('mnext', 'next'));
    if (!off && f & 1028) cells.push('<div class="cvt"><button data-c="vdn">−</button><b' + (a.is_volume_muted ? ' class="dim"' : '') + '>' + (vol === null ? lpCi('mute') : lpEnPct(Math.round(vol * 100), lang)) + '</b><button data-c="vup">+</button></div>');
    if (pp && pw && cells.length < 3) cells.push(box('mpw', 'power'));
    const c = na || off ? '#7D8490' : '#8F9BFF', ti = [a.media_title, a.media_artist].filter(Boolean).join(' · ') || (act ? '' : a.app_name || a.source || '');
    el.style.setProperty('--clc', c); el.style.setProperty('--clg', c); el.style.setProperty('--sc1', c); el.style.setProperty('--sc3', '#E6EAFF');
    el.className = 'clr clv cvm1' + (na ? ' na' : '') + (cells.length ? '' : ' cvs') + (main ? ' hp' : '');
    el._clw.innerHTML = '<div class="cv1"><b>' + esc(this._tx(it.name) || a.friendly_name || it.entity) + '</b><span><em>' + esc(na ? t(lang, 'unavailable') : lpValText(this._hass, st, lang)) + '</em></span>' + (ti ? '<span class="cvti">' + esc(ti) + '</span>' : '') + '</div>' + main + (cells.length ? '<div class="cvm">' + cells.join('') + '</div>' : '');
    const k = lpEntIcon(st, it.icon) || '', ty = LP_SCN[it.scene] ? it.scene : st ? lpScnPick(k, 'media_player', it, this._scnNames(el, st), st) : 'hoparlor';
    this._cvScn(el, LP_SCN[ty] ? ty : 'hoparlor', !na && !off, play);
  }
  // düğmeye basılıyken kart yeniden yazılmaz: basılan düğme değişince tıklama hiç gelmiyordu (saniyede bir değişen sensör)
  _pdBind(el) {
    el.addEventListener('mousedown', (e) => { if (e.target && e.target.closest && e.target.closest('[data-c], [data-o]')) el._pd = Date.now(); }, true);
    el.addEventListener('click', () => { el._pd = 0; }, true);
  }
  _pdWait(el, f) {
    if (Date.now() - el._pd > 600) return false;
    if (!el._pt) el._pt = setTimeout(() => { el._pt = null; el._pd = 0; this._previewProfile(f); }, 620);
    return true;
  }
  _cvBind(el) {
    const it = el._item, id = it.entity;
    lpPress(el, () => this._confirm(it, () => this._act(it.tap, id, 'more-info')), () => this._act(it.hold, id, 'more-info', true));
    // mouseup durdurulmaz: kartın üstünde basılıp düğmede bırakılan fare kartı basılı bırakıyordu
    ['touchstart', 'mousedown', 'pointerdown', 'touchend'].forEach((n) => el.addEventListener(n, (e) => { if (e.target && e.target.closest && e.target.closest('[data-c]')) e.stopPropagation(); }, true));
    this._pdBind(el);
    el.addEventListener('click', (e) => {
      const b = e.target && e.target.closest ? e.target.closest('[data-c]') : null; if (!b || b.disabled) return; e.stopPropagation(); e.preventDefault();
      const c = b.getAttribute('data-c'), st = this._hass.states[id], a = (st && st.attributes) || {}, mp = (sv, d) => this._hass.callService('media_player', sv, Object.assign({ entity_id: id }, d || {}));
      if (c === 'empt') { this._hass.callService('button', 'press', { entity_id: a.emptied_button }); return; }
      if (c === 'sw') { this._hass.callService('homeassistant', 'toggle', { entity_id: el._sp.hc.switch_entity }); return; }
      if (c === 'x') { this._act('more-info', b.getAttribute('data-x')); return; }
      if (c === 'pp') mp('media_play_pause'); if (c === 'mpw') mp(st.state === 'off' || st.state === 'standby' ? 'turn_on' : 'turn_off'); if (c === 'mprev') mp('media_previous_track'); if (c === 'mnext') mp('media_next_track');
      if (c === 'vdn' || c === 'vup') {
        if (typeof a.volume_level !== 'number' || !(+a.supported_features & 4)) { mp(c === 'vup' ? 'volume_up' : 'volume_down'); return; }
        el._v = Math.max(0, Math.min(1, Math.round((typeof el._v === 'number' ? el._v : a.volume_level) * 20 + (c === 'vup' ? 1 : -1)) / 20)); this._previewProfile(() => this._paintCv(el)); clearTimeout(el._vt); clearTimeout(el._vr); const v = el._v;   // önceki basışın geri dönüşü yeni değeri silmesin (boş ses düzeyi gidiyordu)
        el._vt = setTimeout(() => { mp('volume_set', { volume_level: v }); el._vr = setTimeout(() => { el._v = null; this._previewProfile(() => this._paintCv(el)); }, 2500); }, 450); return;
      }
      el._wait = c; this._previewProfile(() => this._paintCv(el)); clearTimeout(el._wtm); el._wtm = setTimeout(() => { el._wait = null; this._previewProfile(() => this._paintCv(el)); }, 1500);
    }, true);
  }
  _clrBind(el) {
    this._pdBind(el);
    const vac = el.classList.contains('vac');
    const ids = () => { const it = el._item || {}; return [it.entity].concat(vac ? [] : (it.entities || []).filter((x) => typeof x === 'string' && x.indexOf('climate.') === 0)); };
    const call = (dom, svc, data) => this._hass.callService(dom, svc, Object.assign({ entity_id: ids() }, data || {}));
    el.addEventListener('click', (e) => this._previewProfile(() => {
      const b = e.target && e.target.closest ? e.target.closest('[data-c], [data-o]') : null;
      const it = el._item || {}, st = this._hass.states[it.entity];
      if (el._clw) {
        // canlı kart: boş yerine dokununca ayrıntı penceresi; basılan düğme cihaz cevap verene kadar yanıp söner; açık seçenek satırı kendiliğinden kapanır
        clearTimeout(el._mtm);
        if (!b) { if (el._menu) { el._menu = null; this._paintClr(el); } else if (st) this._ownCard(it.entity, it); return; }
        if (!st || b.disabled) return;
        const c1 = b.getAttribute('data-c'), wait = (w) => { el._wait = w; this._paintClr(el); clearTimeout(el._wtm); const u = st.last_updated, q = (n) => { el._wtm = setTimeout(() => { const s2 = this._hass.states[it.entity]; if (n && s2 && s2.last_updated === u) { q(n - 1); return; } el._wait = null; this._previewProfile(() => this._paintClr(el)); }, 500); }; q(12); };
        if (b.getAttribute('data-o') === null && !/^(mode|fan|vfan)$/.test(c1)) el._menu = null;
        if (/^(mode|fan|vfan)$/.test(c1)) el._mtm = setTimeout(() => { el._menu = null; this._previewProfile(() => this._paintClr(el)); }, 7000);
        if (b.getAttribute('data-o') !== null) wait(el._menu);
        if (c1 === 'pw' && st.state === 'off') {   // son kullanılan modla açılır (hedef, fan cihazda kalır)
          ids().forEach((x) => { const s2 = this._hass.states[x]; if (s2 && s2.state === 'off') lpClimOn(this._hass, s2); }); wait('pw'); return;
        }
        if (/^(pw|vstart|vpause|vstop|vdock|vloc)$/.test(c1)) wait(c1);
      }
      if (!b || !st) { if (!b) { el._open = !el._open; el._menu = null; this._paintClr(el); } return; }
      const a = st.attributes, c = b.getAttribute('data-c'), o = b.getAttribute('data-o');
      if (o !== null) {
        const m = el._menu; el._menu = null;
        if (m === 'mode') call('climate', 'set_hvac_mode', { hvac_mode: o });
        else if (m === 'fan') call('climate', 'set_fan_mode', { fan_mode: o });
        else if (m === 'swing') call('climate', 'set_swing_mode', { swing_mode: o });
        else if (m === 'vfan') call('vacuum', 'set_fan_speed', { fan_speed: o });
        this._paintClr(el); return;
      }
      if (c === 'tog') { el._open = !el._open; el._menu = null; this._paintClr(el); return; }
      if (c === 'info') { lpFire(this, 'hass-more-info', { entityId: it.entity }); return; }
      if (c === 'pw') {
        // TURN_ON (256) / TURN_OFF (128) desteklemeyen cihaza (ör. termostat vanası) HA bu komutları göndermez: modla açılıp kapanır (hâle kartı gibi)
        const off = st.state === 'off';
        ids().forEach((x) => {
          const s2 = this._hass.states[x]; if (!s2) return;
          const a2 = s2.attributes || {}, f = +a2.supported_features || 0, ms = (a2.hvac_modes || []).filter((m) => m !== 'off');
          if (f & (off ? 256 : 128)) this._hass.callService('climate', off ? 'turn_on' : 'turn_off', { entity_id: x });
          else if (!off) { if ((a2.hvac_modes || []).indexOf('off') >= 0) this._hass.callService('climate', 'set_hvac_mode', { entity_id: x, hvac_mode: 'off' }); }
          else if (ms.length) this._hass.callService('climate', 'set_hvac_mode', { entity_id: x, hvac_mode: ms.indexOf('cool') >= 0 ? 'cool' : ms[0] });
        });
        return;
      }
      if (c === 'vstart') { call('vacuum', 'start'); return; }
      if (c === 'vpause') { call('vacuum', 'pause'); return; }
      if (c === 'vdock') { call('vacuum', 'return_to_base'); return; }
      if (c === 'vstop') { call('vacuum', 'stop'); return; }
      if (c === 'vloc') { call('vacuum', 'locate'); return; }
      if (c === 'mode' || c === 'fan' || c === 'swing' || c === 'vfan') { el._menu = el._menu === c ? null : c; this._paintClr(el); return; }
      if (c === 'up' || c === 'dn') {
        const step = +a.target_temp_step || ((a.temperature_unit || ((this._hass.config || {}).unit_system || {}).temperature) === '°F' ? 1 : 0.5), lo = typeof a.min_temp === 'number' ? a.min_temp : 5, hi = typeof a.max_temp === 'number' ? a.max_temp : 35;
        const base = typeof el._tgt === 'number' ? el._tgt : (typeof a.temperature === 'number' ? a.temperature : null); if (base === null) return;
        el._tgt = Math.max(lo, Math.min(hi, +(Math.round((base + (c === 'up' ? step : -step)) / step) * step).toFixed(2)));   // 0,1 adımda 22.200000000000003 gitmesin
        this._paintClr(el);
        clearTimeout(el._tmr);
        el._tmr = setTimeout(() => { const v = el._tgt; call('climate', 'set_temperature', { temperature: v }); setTimeout(() => { if (el._tgt === v) { el._tgt = null; this._previewProfile(() => this._paintClr(el)); } }, 4000); }, 700);
      }
    }));
  }

  // değer karosunu çiz: simge (duruma göre), değer (HA'nın biçimiyle, birimli), ad. Zamanlayıcı çalışırken geri sayar.
  _paintVal(el, st) {
    const it = el._item || {}, a = st.attributes || {}, d = st.entity_id.split('.')[0];
    const na = st.state === 'unavailable';
    // açık/kapalı durumu olanlar (ikili sensör, zamanlayıcı, kişi...) duruma göre renklenir; ölçüm gösterenler hep canlı
    const two = LP_VAL_ONOFF.indexOf(d) >= 0, on = two && LP_VAL_ON.indexOf(st.state) >= 0;
    el.className = (el._bar ? 'bar' : 'tile') + ' val' + (lpEnIsVal(st.entity_id) && !el._bar ? ' entl' : '') + (el._wide ? ' wide' : '') + (on ? ' on' : '') + (!two && !na ? ' live' : '') + (na ? ' na' : '');
    if (el._bar) el.style.setProperty('--p', '0%');
    el.style.removeProperty('--tile-rgb');
    const mono = this._colorize(el, it, st, on);
    const own = (on ? it.icon_on : (two ? it.icon_off : null)) || it.icon;
    this._icSwap(el, st, it, 0, own, mono);
    this._live(el, st);
    const nm = el.querySelector('.nm'), vl = el.querySelector(el._bar ? '.pc' : '.vl');
    const nmT = this._tx(it.name) || (a.lhd_cycle === true && a.device_name) || a.friendly_name || st.entity_id, vlT = lpValText(this._hass, st, this._lang);
    // swap: ad üstte büyük, değer altta
    lpTxt(nm, it.swap && !el._bar ? vlT : nmT);
    lpTxt(vl, it.swap && !el._bar ? nmT : vlT);
    lpTxt(el.querySelector('.sl'), this._sec2(it, st) || '');
  }
  // düğme ya da satır görünümündeki varlık öğesi
  _paintEnt(el, st) {
    const it = el._item || {}, a = st.attributes || {}, d = st.entity_id.split('.')[0], row = el.classList.contains('vrow');
    const na = st.state === 'unavailable' || (!it._val && st.state === 'unknown');
    const two = !it._val || LP_VAL_ONOFF.indexOf(d) >= 0;
    const on = it._val ? two && LP_VAL_ON.indexOf(st.state) >= 0 : LP_ON.indexOf(st.state) >= 0;
    el.className = (row ? 'vrow' : 'scene ebtn') + (on ? ' on' : '') + (!two && !na ? ' live' : '') + (na ? ' na' : '') + (el._fb ? ' fbk' : '');
    const rgb = on && !it._val && a.rgb_color ? 'rgb(' + a.rgb_color.join(',') + ')' : '';
    if (rgb) el.style.setProperty('--tile-rgb', rgb); else el.style.removeProperty('--tile-rgb');
    const mono = this._colorize(el, it, st, on);
    // Sade stilde satıra dönen Halo değeri (_full): duruma göre ad ve simge de (state_colors map: name, icon) Halo kartındaki gibi
    const ms = it._full ? (lpMapStyle(it, this._hass.states) || {}) : {};
    const own = (typeof ms.icon === 'string' && ms.icon) || (on ? it.icon_on : (two ? it.icon_off : null)) || it.icon;
    this._icSwap(row ? el : el.firstChild, st, it, 0, own, mono);
    const txt = it._val ? lpValText(this._hass, st, this._lang) : (na ? t(this._lang, 'unavailable') : (this._hass.formatEntityState ? lpValText(this._hass, st, this._lang) : (TXT[this._lang][st.state] ? t(this._lang, st.state) : st.state)));
    const put = (q, v) => { const x = el.querySelector(q); if (x.textContent !== v) x.textContent = v; };
    put(row ? '.rn' : '.sn', (typeof ms.name === 'string' && ms.name) || this._tx(it.name) || (a.lhd_cycle === true && a.device_name) || a.friendly_name || st.entity_id);
    const s2 = this._sec2(it, st);
    put(row ? '.rv' : '.sv', s2 !== null ? s2 : txt);
  }
  _timers() {
    const act = (this._vals || []).some((el) => { const st = this._hass.states[el.getAttribute('data-val')]; return st && st.entity_id.indexOf('timer.') === 0 && st.state === 'active'; });
    if (act && !this._tmr) this._tmr = setInterval(() => {
      if (!this.isConnected || !this._hass) return;
      (this._vals || []).forEach((el) => { const id = el.getAttribute('data-val'), st = this._hass.states[id]; if (st && id.indexOf('timer.') === 0 && st.state === 'active') { const vl = el.querySelector(el._bar ? '.pc' : '.vl'); if (vl) vl.textContent = lpValText(this._hass, st, this._lang); } });
    }, 1000);
    if (!act && this._tmr) { clearInterval(this._tmr); this._tmr = null; }
  }

  // --- durum güncellemesi (iskelete dokunmadan) ---
  // Saatte parlaklık: etkilenen ışıklar sekmedeki ışık karoları ve sekmenin odası (alanı) varsa o alandaki bütün ışıklar;
  // yalnız o an açık ve kısılabilir olanlar.
  // off: true ise kapalı (ama ulaşılabilir) kısılabilir ışıklar da; yalnız sekmedeki karolar (alanın görünmeyen ışıkları kendiliğinden açılmasın)
  _bbIds(off) {
    const h = this._hass, S = h.states, out = [], tab = this._bbTab;
    const add = (id) => {
      if (!id || id.split('.')[0] !== 'light' || out.indexOf(id) >= 0) return;
      const st = S[id]; if (st && (off ? (st.state === 'on' || st.state === 'off') : st.state === 'on') && lpBarCan(st)) out.push(id);
    };
    (this._tiles || []).forEach((b) => add(b.getAttribute('data-light')));
    if (!off && tab && tab.area) {
      const ents = h.entities || {}, devs = h.devices || {};
      let C = this._bbA;   // alanın ışıkları: kayıt ya da alan değişince yeniden bulunur (v0.33; her güncellemede bütün kayıt geziliyordu)
      if (!C || C.e !== ents || C.d !== devs || C.a !== tab.area) {
        const ids = [];
        Object.keys(ents).forEach((id) => {
          const e = ents[id];
          if (!e || e.hidden || e.entity_category || id.split('.')[0] !== 'light') return;
          const d = e.device_id && devs[e.device_id];
          if ((e.area_id || (d && d.area_id)) === tab.area) ids.push(id);
        });
        C = this._bbA = { e: ents, d: devs, a: tab.area, ids: ids };
      }
      C.ids.forEach(add);
    }
    return out;
  }
  // kaydırınca etkilenecekler: açık ışıklar; hiçbiri açık değilse bu sekmede en son açık olanlar (nasıl kapatıldıkları fark etmez;
  // bu tarayıcıda saklanır, sayfa yenilense de kalır). Onlar da bilinmiyorsa hiçbir şey yapılmaz: kaydırma kendiliğinden bütün evi
  // yakmasın. Ayar bright.all_off açıksa o durumda sekmedeki kısılabilir bütün ışık karoları açılır (v0.36, GitHub #22)
  _bbKey() { const T = this._bbTab; return (T && T.id) || ''; }
  _bbMemGet() {
    if (!this._bbMem) { let m = null; try { m = JSON.parse(localStorage.getItem('lhd-bb-mem') || 'null'); } catch (e) {} this._bbMem = (m && typeof m === 'object' && !Array.isArray(m)) ? m : {}; }
    return this._bbMem;
  }
  _bbMemSet(L) {
    const k = this._bbKey(), a = this._bbMemGet()[k], old = Array.isArray(a) ? a : [];
    if (old.length === L.length && old.every((x, i) => x === L[i])) { clearTimeout(this._bbMemT); this._bbMemT = 0; return; }
    // liste küçülüyorsa (ışıklar tek tek kapanıyor, ulaşılamaz oluyor) hemen yazılmaz: 20 sn sonra hâlâ açık ışık varsa o zamanki liste.
    // 20 sn: durumu geç bildiren ışıklar (evde Govee kutusu ötekilerden 5 sn'den fazla sonra kapandı, bellek yalnız o kaldı). Hepsi kapanınca sayaç iptal edilir (_bbPaint)
    if (L.length < old.length && L.every((x) => old.indexOf(x) >= 0)) {
      // aynı küçülmüş liste için sayaç yeniden başlatılmaz: evde her durum değişikliğinde (watt sensörleri, birkaç saniyede bir) buraya gelinir, sayaç hiç dolmuyordu (v0.36.0b6)
      const g = k + '|' + L.join();
      if (this._bbMemT && this._bbMemG === g) return;
      clearTimeout(this._bbMemT); this._bbMemG = g;
      this._bbMemT = setTimeout(() => { this._bbMemT = 0; if (this.isConnected === false || !this._hass || this._bbKey() !== k) return;   // kart ekrandan kalktı ya da sekme değişti: yazılmaz
        const N = this._bbIds(); if (N.length) this._bbMemPut(k, N); }, 20000);
      return;
    }
    clearTimeout(this._bbMemT); this._bbMemT = 0;
    this._bbMemPut(k, L);
  }
  _bbMemPut(k, L) {
    // her sekmenin kartı ayrı: yazmadan önce kayıt yeniden okunur (başka sekmenin kartının yazdığı silinmesin)
    let f = null; try { f = JSON.parse(localStorage.getItem('lhd-bb-mem') || 'null'); } catch (e) {}
    const M = Object.assign(this._bbMemGet(), f && typeof f === 'object' && !Array.isArray(f) ? f : {});
    M[k] = L.slice();
    try { localStorage.setItem('lhd-bb-mem', JSON.stringify(M)); } catch (e) {}
  }
  _bbTargets() {
    const L = this._bbIds(); if (L.length) return L;
    // bellekteki ışık hâlâ bu sekmenin karosu ya da alanının ışığı olmalı (sekmeden çıkarılan, başka odaya taşınan ışık yanmasın)
    const T = this._bbTab, here = (this._tiles || []).map((b) => b.getAttribute('data-light')).concat(T && T.area && this._bbA && this._bbA.a === T.area ? this._bbA.ids : []);
    const S = this._hass.states, ok = (id) => { const st = S[id]; return typeof id === 'string' && id.split('.')[0] === 'light' && !!st && (st.state === 'on' || st.state === 'off') && here.indexOf(id) >= 0; };
    const a = this._bbMemGet()[this._bbKey()], M = (Array.isArray(a) ? a : []).filter(ok);
    if (M.length) return M;
    return lpBrightCfg().allOff ? this._bbIds(true) : [];
  }
  _bbVal(L) {
    if (typeof this._bbDrag === 'number') return this._bbDrag;
    if (this._bbHold && Date.now() < this._bbHold.until) return this._bbHold.v;
    if (!L.length) return 0;
    let s = 0; L.forEach((id) => { s += lpBarVal(this._hass.states[id]); });
    return Math.round(s / L.length);
  }
  _bbPaint() {
    const el = this.shadowRoot && this.shadowRoot.querySelector('[data-bbar]');
    if (!el || !this._hass) return;
    const L = this._bbIds(), v = this._bbVal(L), lang = this._lang || 'tr';
    if (!(this._config && (this._config.demo || this._config.edit))) { if (L.length) this._bbMemSet(L); else if (this._bbMemT) { clearTimeout(this._bbMemT); this._bbMemT = 0; } }   // en son açık olanlar: hepsi kapanınca kaydırma bunları yeniden açar
    el.classList.toggle('bbon', L.length > 0);
    el.classList.toggle('bboff', !L.length && typeof this._bbDrag !== 'number');
    el.querySelector('.bbf').style.width = v + '%';
    const bv = el.querySelector('.bbv'), bx = v === 0 ? t(lang, 'off') : lpEnPct(v, lang);
    if (bv.textContent !== bx) bv.textContent = bx;
  }
  // göreli kaydırma (panodaki çubuklar gibi): yatay hareket 8 px'i geçince başlar, dikey hareket sayfayı kaydırır;
  // bırakınca tek komut: %0 ise kapat, değilse brightness_pct. Gönderilen değer 3 sn ekranda kalır.
  // çizimden sonra ölçüye bakan düzeltmeler (v0.32): yassı karo yan yana dizilir, kayan kutuda "aşağıda daha var" izi
  // ızgara başka bir boyutta çizildi (tablet döndü, önizleme kutusu sonradan boyutlandı): sütun sayısı artık farklı mı
  _gStale() { const T = this._gTab; return !!T && !!this._gC && this.isConnected && lpGridC(this, T) !== this._gC; }
  // canlı kartların ölçüye bakan düzeni: dar kart (data-n) ve değeri adın altına inen kart (data-st). Önce yazılır, sonra hepsi birden ölçülür
  _cvFit() {
    const L = (this._clrs || []).concat(this._cvs || []).filter((el) => el.classList.contains('clv')); if (!L.length) return;
    const w = L.map((el) => el.offsetWidth);
    L.forEach((el, i) => { if (!w[i]) return; const n = w[i] < 250 ? '2' : w[i] < 350 ? '1' : ''; if (n) { if (el.getAttribute('data-n') !== n) el.setAttribute('data-n', n); } else if (el.hasAttribute('data-n')) el.removeAttribute('data-n'); });
    const V = L.filter((el, i) => w[i] && el.querySelector('.cvt1')); V.forEach((el) => el.removeAttribute('data-st'));
    V.map((el) => { const c = el.querySelector('.cvt1'), b = c.querySelector('b'); return c.scrollWidth > c.clientWidth + 1 || b.scrollWidth > b.clientWidth + 1; }).forEach((x, i) => { if (x) V[i].setAttribute('data-st', ''); });
  }
  _cvFitSoon() {
    if (this._cvfT) return; const run = () => { this._cvfT = 0; try { this._cvFit(); } catch (e) {} };
    this._cvfT = window.requestAnimationFrame ? requestAnimationFrame(run) : setTimeout(run, 30);
  }
  // halkanın içindeki ev çizimi halkanın boyuna göre: küçük halkada küçülür, yazıya yer kalmayacak kadar küçükse hiç çizilmez
  _enHsFit(R) {
    const L = Array.prototype.slice.call(R.querySelectorAll('.ensc.enhs')), H = L.map((q) => { const h = q.closest('.enhalo'); return h ? Math.min(h.offsetWidth, h.offsetHeight) : 0; });
    L.forEach((q, i) => { const s = H[i], ph = !!q.closest('.phone'); if (!s) return; q.classList.toggle('no', s < (ph ? 170 : 225)); q.classList.toggle('sm', !ph && s < 300); });
  }
  _postSoon() {
    if (this._postT) return;
    const run = () => { this._postT = 0; try { this._post(); } catch (e) {} };
    this._postT = window.requestAnimationFrame ? requestAnimationFrame(run) : setTimeout(run, 30);
    setTimeout(() => { try { this._post(); } catch (e) {} }, 500);   // simgeler ve yazı tipi yerleşince bir kez daha
  }
  _post() {
    const R = this.shadowRoot; if (!R) return;
    if (this._ppScroll) { this._ppScroll = false; const pp = R.querySelector('.ppills .pp.sel'); if (pp && pp.scrollIntoView) { try { pp.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} } }
    // karo, simge + ad üst üste sığmayacak kadar yassıysa (çok geniş ekran, çok satır) geniş karo düzenine geçer
    const hb = this.getBoundingClientRect(), ultra = hb.height > 0 && hb.width / hb.height > 2;   // yalnız çok geniş ekran (21:9 ve üstü)
    Array.prototype.forEach.call(R.querySelectorAll('.grid > .tile'), (el) => {
      if (el.hasAttribute('data-wide')) return;
      const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
      const flat = ultra && h < w * 0.48 + 30;
      if (flat !== el.classList.contains('autow')) { el.classList.toggle('autow', flat); el.classList.toggle('wide', flat); }
    });
    this._cvFit(); this._enHsFit(R);
    // grafik küçük çizildiğinde eksen yazıları okunur kalsın (en çok 1,6 kat)
    Array.prototype.forEach.call(R.querySelectorAll('svg.ench2'), (sv) => {
      const vb = (sv.getAttribute('viewBox') || '').split(' '), w = sv.getBoundingClientRect().width, k = w && +vb[2] ? +vb[2] / w : 1;
      sv.style.setProperty('--ts', String(Math.max(1, Math.min(1.6, k)).toFixed(2)));
    });
    Array.prototype.forEach.call(R.querySelectorAll('.sub, .box'), (el) => {
      const chk = () => { const more = el.scrollHeight - el.clientHeight > 8, st = getComputedStyle(el).overflowY; const sc = more && (st === 'auto' || st === 'scroll');
        el.classList.toggle('more', sc && el.scrollHeight - el.clientHeight - el.scrollTop > 8); };
      if (!el._moreB) { el._moreB = true; el.addEventListener('scroll', chk, { passive: true }); }
      chk();
    });
  }
  _bbBind(el) {
    let down = false, mode = null, sx = 0, sy = 0, sv = 0, w = 1, pid = null;
    el.addEventListener('pointerdown', (e) => {
      if (!this._previewProfile(() => this._bbTargets()).length) return;
      down = true; mode = null; sx = e.clientX; sy = e.clientY; pid = e.pointerId;
    });
    el.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!mode) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          mode = 'drag'; sv = this._bbVal(this._bbIds()); w = el.getBoundingClientRect().width || 1; sx = e.clientX;
          el.classList.add('bbdrag'); try { el.setPointerCapture(pid); } catch (x) {}
        } else if (Math.abs(dy) > 10) { down = false; return; }
      }
      if (mode === 'drag') {
        if (e.cancelable) e.preventDefault();
        this._bbDrag = Math.max(0, Math.min(100, Math.round(sv + (e.clientX - sx) / w * 100)));
        this._bbPaint();
      }
    });
    const finish = (send) => {
      if (!down) return;
      down = false; el.classList.remove('bbdrag');
      if (mode !== 'drag') return;
      const v = this._bbDrag, L = this._previewProfile(() => this._bbTargets()); this._bbDrag = null;
      if (send && typeof v === 'number' && L.length && !(this._config && this._config.demo && !this._config.dene)) {
        this._bbHold = { v: v, until: Date.now() + 3000 };
        if (v === 0) this._hass.callService('light', 'turn_off', { entity_id: L });
        else { L.forEach((id) => lpBriSent(this._hass, id, v)); this._hass.callService('light', 'turn_on', { entity_id: L, brightness_pct: v }); }
        setTimeout(() => this._bbPaint(), 3100);
      }
      this._bbPaint();
    };
    el.addEventListener('pointerup', () => finish(true));
    el.addEventListener('pointercancel', () => finish(false));
  }
  // --- kameralar ---
  // Görüntü HA'nın kamera vekilinden gelir (entity_picture, içinde HA'nın birkaç dakikada bir yenilediği erişim anahtarı).
  // Yeni görüntü önce arkada yüklenir, hazır olunca değişir: karo yenilenirken kararıp parlamaz.
  _camLoad(el) {
    const p = el._pic; if (!p || el._busy) return;
    const tk = el._busy = el._at = Date.now();
    const url = p + (p.indexOf('?') >= 0 ? '&' : '?') + '_=' + el._at;
    const im = new Image();
    im.onload = () => { if (el._busy !== tk) return; el._busy = false; el._fail = 0; const img = el.querySelector('img'); if (img) img.src = im.src; el.classList.add('ok'); el.classList.remove('nop'); };
    // Bazı kameralar bir süre istenmeyince ilk görüntüde hata verir (ör. 3B yazıcı kamerası: önce 500, sonra hep 200).
    // Tek hata görünmez: 2 ve 4 sn sonra yeniden denenir, eldeki son görüntü kalır. Üç kez üst üste alınamazsa
    // "Görüntü alınamıyor" (ör. tablet ekranı kapalı, kamera kapalı); sonra da yenileme aralığında denemeye devam edilir.
    im.onerror = () => {
      if (el._busy !== tk) return;   // beklemekten vazgeçilen istek (_camTick)
      el._busy = false; el._fail = (el._fail || 0) + 1;
      if (el._fail >= 3) { el.classList.add('nop'); el.classList.remove('ok'); return; }
      el._at = Date.now() - (el._rf || 10) * 1000 + el._fail * 2000;   // _camTick 2 sn, sonra 4 sn içinde yeniden dener
    };
    im.src = this._hass && this._hass.hassUrl ? this._hass.hassUrl(url) : url;
  }
  _camTick() {
    if (document.hidden || !this.isConnected) return;
    const now = Date.now();
    (this._cams || []).forEach((el) => {
      if (el.classList.contains('na') || !el._pic) return;
      const it = el._item || {}, r = Math.max(2, Math.min(600, parseFloat(it.refresh) || parseFloat(it._secRef) || 10));   // öğenin ayarı, yoksa bölümün (cam_refresh)
      el._rf = r;
      if (el._busy && now - el._busy > 30000) el._busy = false;   // cevapsız kalan istek (ağ koptu, HA kapandı) görüntüyü dondurmasın
      if (now - el._at >= r * 1000) this._camLoad(el);
    });
  }
  _camOpen(el) {
    const id = el.getAttribute('data-cam'), st = this._hass.states[id], it = el._item || {};
    if (!st) return;
    const name = this._tx(it.name) || st.attributes.friendly_name || id;
    LemurCardPopup._open(this._hass, { title: name, card: { type: 'picture-entity', entity: id, camera_view: 'live', show_name: false, show_state: false }, wide: true }, this._lang);
  }
  // enerji kartlarını çiz: force değilse en çok 2 sn'de bir (güç sensörleri sık değişir); arada gelen değişiklik sonra çizilir
  _enPaint(force) { this._previewProfile(() => this._enPaint0(force)); }
  _enPaint0(force) {
    if (!this._ens || !this._ens.length || !this._hass) return;
    const now = Date.now();
    if (!force && now - this._enAt < 2000) {
      if (!this._enT) this._enT = setTimeout(() => { this._enT = null; this._enPaint(true); }, 2000 - (now - this._enAt));
      return;
    }
    if (this._tipHold) { if (!this._enT) this._enT = setTimeout(() => { this._enT = null; this._enPaint(true); }, 700); return; }
    if (this._enDownT && now - this._enDownT < 400) { if (!this._enT) this._enT = setTimeout(() => { this._enT = null; this._enPaint(true); }, 420 - (now - this._enDownT)); return; }
    clearTimeout(this._enT); this._enT = null; this._enAt = now;
    const h = this._hass, M = lpEnGet(h, this._lang), ph = lpIsPhone(this._config);
    this._enIds = lpEnIds(M); this._enLast = {};
    this._enIds.forEach((id) => { this._enLast[id] = h.states[id]; });
    this._ens.forEach(lpTry((el) => {
      const html = lpEnCard(h, M, Object.assign({ _w: el.clientWidth, _h: el.classList.contains('gcel') ? el.clientHeight : 0 }, el._item || {}), this._lang, ph);
      if (el._html !== html) { el._html = html; el.innerHTML = html; if (lpEnCv()) { try { lpEnDress(el, M, h.states); } catch (e) {} } else el.classList.remove('enlv'); }
    }));
    this._tipShow();
    if (lpEnCv()) this._enHsFit(this.shadowRoot);
    if (this._enP && this._enP.draw) this._enP.draw();   // açık enerji penceresi de güncel kalsın
    // ipuçları birden fazlaysa 6 sn'de bir sıradakine geçilir (yeniden çizmeden)
    const many = this._ens.some((el) => el.querySelectorAll('.entip').length > 1);
    if (many && !this._tipT) this._tipT = setInterval(() => { this._tipI = (this._tipI || 0) + 1; this._tipShow(); }, 6000);
    if (!many && this._tipT) { clearInterval(this._tipT); this._tipT = null; }
  }
  _tipShow() {
    (this._ens || []).forEach((el) => {
      const L = el.querySelectorAll('.entip'); if (!L.length) return;
      const k = (this._tipI || 0) % L.length;
      for (let i = 0; i < L.length; i++) L[i].classList.toggle('on', i === k);
    });
  }
  // İpucu olunca Enerji sekmesinin düğmesinde küçük nokta (Enerji sayfası → İpuçları, varsayılan kapalı)
  _enDot() { this._previewProfile(() => this._enDot0()); }
  _enDot0() {
    const R = this.shadowRoot, h = this._hass; if (!R || !h) return;
    const on = lpEnTipCfg().dot === true && lpEnTipCfg().on !== false && !this._config.edit && !this._config.demo;
    const tabs = on ? this._tabs().filter((T) => (T.sections || []).some((x) => x.type === 'energy' || lpEnOnly(x))) : [];
    let n = 0;
    if (tabs.length) { const M = lpEnGet(h, this._lang); n = M ? lpEnTips(h, M, this._lang).length : 0; }
    R.querySelectorAll('.navb[data-nav], .pbi[data-nav]').forEach((b) => { const id = b.getAttribute('data-nav'); b.classList.toggle('endot', n > 0 && tabs.some((T) => T.id === id)); });
    R.querySelectorAll('.pbi[data-cat="energy"]').forEach((b) => b.classList.toggle('endot', n > 0));   // telefonda kategori çubuğu
  }
  // dokunuşlar: kategori karosu o kategorinin cihazlarını açar, cihaz satırı cihaz penceresini
  _enBind(el) {
    // ipucu: dokununca ilgili cihaz, basılı tutunca "bunu gösterme" (bu cihazda)
    // eski Safari'de pointer olayı yok: dokunma ve fare ayrı
    let hold = null, held = false, touched = 0;
    const stop = () => { clearTimeout(hold); hold = null; this._tipHold = false; };
    const begin = (tg) => {
      const tp = tg && tg.closest ? tg.closest('[data-entip]') : null; if (!tp) return;
      held = false; stop();
      this._tipHold = true;   // basılıyken yeniden çizilmesin (eski Safari dokunuşu kopan düğüme gönderir)
      hold = setTimeout(() => { hold = null; held = true; this._tipHold = false; lpEnTipHide(tp.getAttribute('data-entip')); tp.classList.add('gone'); setTimeout(() => { this._enPaint(true); this._enDot(); }, 500); }, LP_HOLD_MS);
    };
    el.addEventListener('touchstart', (e) => { touched = Date.now(); begin(e.target); }, { passive: true });
    el.addEventListener('mousedown', (e) => { if (Date.now() - touched > 800 && e.button === 0) begin(e.target); });
    ['touchend', 'touchcancel', 'touchmove', 'mouseup', 'mouseleave'].forEach((ev) => el.addEventListener(ev, stop, { passive: true }));
    el.addEventListener('contextmenu', (e) => { if (e.target && e.target.closest && e.target.closest('[data-entip]')) e.preventDefault(); });
    el.addEventListener('click', (e) => {
      const tg = e.target && e.target.closest ? e.target : null; if (!tg) return;
      const tip = tg.closest('[data-entip]');
      if (tip) { if (held) { held = false; return; } const te = tip.getAttribute('data-tipent'); if (te && !this._config.demo) lpFire(this, 'hass-more-info', { entityId: te }); return; }
      // v0.30: cihaza, kategoriye ve halkaya dokununca panonun kendi penceresi; grafikte dokunulan saatin değeri
      const dv = tg.closest('[data-endev]'); if (dv) { this._enOpen({ k: 'dev', id: dv.getAttribute('data-endev') }); return; }
      const pg = tg.closest('[data-enpg]');   // v0.31: Analiz ve Raporlar pencereleri
      if (pg) {
        const now = new Date();
        if (pg.getAttribute('data-enpg') === 'rep') this._enOpen({ k: 'rep', mode: 'm', y: now.getFullYear(), m: now.getMonth() });
        else { let show = null; try { show = JSON.parse(decodeURIComponent(pg.getAttribute('data-enshow') || '')); } catch (x) {} this._enOpen({ k: 'ana', show: show }); }
        return;
      }
      const dy = tg.closest('[data-enday]'); if (dy) { lpExDayTip(dy, e.clientX, lpEnGet(this._hass, this._lang), this._lang); return; }
      const cat = tg.closest('[data-encat]'), more = tg.closest('[data-enmore]');
      if (cat) { this._enPop(cat.getAttribute('data-encat')); return; }
      if (tg.closest('[data-enall]') && !more) { this._enPop('__all'); return; }
      if (more && more.getAttribute('data-enmore')) {
        const v = more.getAttribute('data-enmore'), M = lpEnGet(this._hass, this._lang), d = M && M.devs ? M.devs.filter((x) => x.p === v)[0] : null;
        if (d) { this._enOpen({ k: 'dev', id: d.id }); return; }
        if (!this._config.demo) lpFire(this, 'hass-more-info', { entityId: v });
      }
    });
  }
  _enPop(catId) { this._enOpen({ k: 'cat', id: catId }); }
  // enerji penceresi (v0.30): kategori, cihaz ya da "şu an çekenler"; veri gelince ve değerler değişince yeniden çizilir.
  // Tablette ortada, telefonda alttan açılır. Listeden cihaza geçince Geri ile önceki pencereye dönülür.
  // nav: true = geri tuşuyla ya da pano kapanırken (geçmişe dokunulmaz), 'keep' = içinden başka sayfası açılıyor (geçmiş adımı kalır)
  _enClose(nav) {
    const P = this._enP; this._enP = null; if (!P) return;
    lpPauseUnder(false);
    if (P.unsub) P.unsub(); clearTimeout(P.armT); clearTimeout(P.idleT);
    if (P.el && P.el.parentNode) P.el.parentNode.removeChild(P.el);
    if (nav !== 'keep' && this._enH) { window.removeEventListener('popstate', this._enH); this._enH = null; if (nav !== true) { try { history.back(); } catch (e) {} } }
  }
  _enOpen(V, keep) {
    const R = this.shadowRoot; if (!R || this.isConnected === false) return;   // sayfadan çıkmış kartta pencere açılmaz (geçmiş adımı, duran animasyonlar)
    const M0 = this._previewProfile(() => lpEnGet(this._hass, this._lang)); if (!M0) return;
    const stack = keep && this._enP ? this._enP.stack.concat([this._enP.P]) : [];
    this._enClose('keep');
    // geri tuşu pencereyi kapatsın (ışık penceresindeki gibi; v0.35.1: açık kalıyor, geri tuşu panodan çıkıyordu)
    if (!this._enH && !this._config.demo && !this._config.edit) {
      try { history.pushState(Object.assign({}, history.state, { lhdPop: 1 }), ''); this._enH = () => { window.removeEventListener('popstate', this._enH); this._enH = null; this._enClose(true); }; window.addEventListener('popstate', this._enH); } catch (e) { this._enH = null; }
    }
    const ph = lpIsPhone(this._config), pop = document.createElement('div');
    pop.className = 'enpop expop' + (ph ? ' ph' : '');
    R.appendChild(pop);
    const S = { el: pop, P: V, stack: stack, arm: false };
    this._enP = S;
    lpPauseUnder(true);
    const popDn = () => { S.down = Date.now(); };
    pop.addEventListener('touchstart', popDn, { passive: true }); pop.addEventListener('mousedown', popDn);
    S.draw = () => this._previewProfile(() => {
      if (this._enP !== S) return;
      if (S.down && Date.now() - S.down < 400) { if (!S.dt) S.dt = setTimeout(() => { S.dt = null; S.draw(); }, 420); return; }   // basılıyken çizme
      const M = lpEnGet(this._hass, this._lang); if (!M) return;
      const html = lpExPopHtml(this._hass, M, S.P, this._lang, ph, S.arm, S.stack.length > 0);
      if (!html) { this._enClose(); return; }
      if (pop._h !== html) { const sc = pop.firstChild ? pop.firstChild.scrollTop : 0; pop._h = html; pop.innerHTML = html; if (pop.firstChild) pop.firstChild.scrollTop = sc; }
      // aç/kapat düğmesinin varlığı: durumu değişince pencere yeniden çizilir (güç sensörü değişmese de düğme doğru yazsın)
      const ab = pop.querySelector('[data-enact]'); S.act = ab ? ab.getAttribute('data-enact') : null; S.actSt = S.act ? this._hass.states[S.act] : null;
      const cb = pop.querySelector('[data-ency]'); S.cy = cb ? cb.getAttribute('data-ency') : null; S.cySt = S.cy ? this._hass.states[S.cy] : null;
    });
    S.unsub = lpEnSub(S.draw);
    S.draw();
    // v0.32 telefonda: tutamaç vardı ama aşağı çekince kapanmıyordu. İçerik en üstteyken aşağı çekince kapanır (grafikler hariç)
    if (ph) {
      let sy = null;
      pop.addEventListener('touchstart', (e) => { const pd = pop.firstChild, t1 = e.target && e.target.closest ? e.target.closest('svg, [data-enday]') : null; sy = pd && !t1 && pd.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
      pop.addEventListener('touchmove', (e) => { if (sy === null || !pop.firstChild) return; const dy = e.touches[0].clientY - sy; if (dy > 0) { pop.firstChild.style.transition = 'none'; pop.firstChild.style.transform = 'translateY(' + dy + 'px)'; } }, { passive: true });
      pop.addEventListener('touchend', (e) => { if (sy === null) return; const dy = e.changedTouches[0].clientY - sy; sy = null; if (pop.firstChild) { pop.firstChild.style.transition = ''; pop.firstChild.style.transform = ''; } if (dy > 90) this._enClose(); }, { passive: true });
      pop.addEventListener('touchcancel', () => { if (sy === null) return; sy = null; if (pop.firstChild) { pop.firstChild.style.transition = ''; pop.firstChild.style.transform = ''; } }, { passive: true });
    }
    // tablette 2 dakika dokunulmazsa pencere kapanır, ekran canlı görünüme döner
    if (!ph) { const idle = () => { clearTimeout(S.idleT); S.idleT = setTimeout(() => { if (this._enP === S) this._enClose(); }, 120000); }; idle(); ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => pop.addEventListener(ev, idle, { passive: true })); }
    pop.addEventListener('click', (e) => {
      const t0 = e.target, c = (q) => (t0.closest ? t0.closest(q) : null);
      if (t0 === pop || c('[data-enclose]')) { this._enClose(); return; }
      if (c('[data-enback]')) { const st = S.stack.slice(), prev = st.pop(); this._enOpen(prev); if (this._enP) this._enP.stack = st; if (this._enP) this._enP.draw(); return; }
      const dv = c('[data-endev]'); if (dv) { this._enOpen({ k: 'dev', id: dv.getAttribute('data-endev') }, true); return; }
      const ct = c('[data-encat]'); if (ct) { this._enOpen({ k: 'cat', id: ct.getAttribute('data-encat') }, true); return; }
      const rp = c('[data-enrep]');
      if (rp && S.P.k === 'rep') {   // rapor: ay / yıl, önceki / sonraki dönem
        const a = rp.getAttribute('data-enrep'), Q = Object.assign({}, S.P), now = new Date();
        if (a === 'mode:m') { Q.mode = 'm'; if (Q.y === now.getFullYear()) Q.m = now.getMonth(); else Q.m = 11; }
        else if (a === 'mode:y') Q.mode = 'y';
        else if (Q.mode === 'y') Q.y += a === 'next' ? 1 : -1;
        else { const d = new Date(Q.y, Q.m + (a === 'next' ? 1 : -1), 1); Q.y = d.getFullYear(); Q.m = d.getMonth(); }
        if (Q.mode === 'y' ? Q.y > now.getFullYear() : (Q.y > now.getFullYear() || (Q.y === now.getFullYear() && Q.m > now.getMonth()))) return;
        S.P = Q; S.draw(); return;
      }
      if (c('[data-encsv]') && S.P.k === 'rep') {
        const f = this._previewProfile(() => lpErCsv(this._hass, lpEnGet(this._hass, this._lang), S.P, this._lang)); if (!f) return;
        try { const u = URL.createObjectURL(new Blob([f.text], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 1000); } catch (x) {}
        return;
      }
      const ac = c('[data-enact]');
      if (ac) {
        const id = ac.getAttribute('data-enact'), st = this._hass.states[id], dom = id.split('.')[0];
        if (this._config.demo || !st) return;
        // priz ya da anahtar kapatmak iki dokunuş ister (bilgisayar gibi bir cihaz yanlışlıkla kapanmasın); ışık tek dokunuş
        if (dom !== 'light' && st.state === 'on' && !S.arm) { S.arm = true; S.draw(); clearTimeout(S.armT); S.armT = setTimeout(() => { S.arm = false; S.draw(); }, 4000); return; }
        S.arm = false; clearTimeout(S.armT);
        this._hass.callService(dom, 'toggle', { entity_id: id });
        S.draw();
        return;
      }
      const more = c('[data-enmore]');
      if (more && more.getAttribute('data-enmore') && !this._config.demo) { lpFire(this, 'hass-more-info', { entityId: more.getAttribute('data-enmore') }); }
    });
  }
  _navSensorsPaint() {
    const h = this._hass, lang = this._lang;
    (this._navSensors || []).forEach((el) => {
      const id = el.getAttribute('data-nav-sensor'), st = h.states[id];
      if (st && this._last[id] === st) return;
      const presence = el.hasAttribute('data-presence');
      const full = !st || st.state === 'unavailable' ? t(lang, 'unavailable') : st.state === 'unknown' ? '—' :
        presence ? (st.state === 'on' ? t(lang, 'present') : st.state === 'off' ? t(lang, 'absent') : '—') : lpValText(h, st, lang);
      const text = presence ? full : lpTabSensorText(st, el.getAttribute('data-nk'), lang);
      lpTxt(el.querySelector('.ntval'), text);
      el.title = ((st && st.attributes.friendly_name) || id) + ': ' + full;
      if (presence) { el.setAttribute('aria-label', el.title); el.parentNode.title = el.title; }
      el.classList.toggle('active', presence && !!st && st.state === 'on');
    });
  }
  _update() { this._previewProfile(() => this._update0()); }
  _update0() {
    const h = this._hass, S = h.states, lang = this._lang;
    (this._watched || []).forEach((id) => { if (this._last[id] !== S[id] && id.indexOf('cover.') === 0) lpCovSee(id, S[id]); });
    this._navSensorsPaint();
    this._headerPaint();
    const RF = this.shadowRoot;   // katlanır grubun başlığında kaç öğe, kaçı açık
    if (RF) RF.querySelectorAll('[data-fcnt]').forEach((el) => { const n = +el.getAttribute('data-fn') || 0, on = el.getAttribute('data-fcnt').split(',').filter((id) => id && S[id] && LP_ON.indexOf(S[id].state) >= 0).length; const tx = t(lang, on ? 'fold_on' : 'fold_n', { n: n, on: on }); if (el.textContent !== tx) el.textContent = tx; el.classList.toggle('on', on > 0); });
    // LEC odalarındaki bir ışık değiştiyse o odada oynayan efekti yeniden sor
    if (this._lecRooms && this._lecRooms.length && !this._config.edit) {
      const seen = {};
      (this._watched || []).forEach((id) => { if (this._last[id] && S[id] !== this._last[id]) { const r = LEC.roomOf(id); if (r && !seen[r] && this._lecRooms.indexOf(r) >= 0) { seen[r] = 1; LEC.watch(h, r); } } });
    }
    (this._tiles || []).forEach(lpTry((el) => {
      const id = el.getAttribute('data-light'), st = lpEff(S, id);
      if (this._last[id] !== S[id]) lpOptRemember(S[id]);   // değişmeyen ışık yeniden yazıya çevrilmesin
      const fb = lpFbAt(id);
      if (el._fb !== fb) { el._fb = fb; delete this._last[id]; el.title = fb ? t(lang, 'fb', { t: new Date(fb).toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) }) : ''; }
      if (!st || this._last[id] === st) return;
      const a = st.attributes, it = el._item || {}, on = LP_ON.indexOf(st.state) >= 0 || lpLvOn(st);
      // efekt: ışığın kendi efekti; yoksa LEC'in o odada oynattığı efekt (yanan ışıklarda)
      const fx = lpFx(st) || (st.state === 'on' ? lpFxByName(LEC.playing[LEC.roomOf(id)]) : null);
      if (el._bar) { if (!el._drag) this._paintBar(el, st, null, fx); return; }
      el.className = 'tile' + (el._wide ? ' wide' : '') + (on ? ' on' : '') + (st.state === 'unavailable' || st.state === 'unknown' ? ' na' : '') + (fx ? ' fx fx-' + fx.k : '') + (el._fb ? ' fbk' : '');
      lpFxRing(el, fx);
      const rgb = on && !fx && a.rgb_color ? 'rgb(' + a.rgb_color.join(',') + ')' : '';
      if (rgb) el.style.setProperty('--tile-rgb', rgb); else el.style.removeProperty('--tile-rgb');
      const mono = this._colorize(el, it, st, on);
      this._icSwap(el, st, it, 0, undefined, mono);
      this._live(el, st);
      lpTxt(el.querySelector('.nm'), this._tx(it.name) || a.friendly_name || id);
      if (st.state === 'unavailable') el.setAttribute('data-na', t(lang, 'unavailable')); else if (el.hasAttribute('data-na')) el.removeAttribute('data-na');
      lpTxt(el.querySelector('.sl'), this._sec2(it, st) || '');
    }));
    // prizi ölçülen cihaz: durumu "açık" kalırken gücü değişirse (makine başladı, bitti) hareket de değişir
    (this._tiles || []).forEach(lpTry((el) => { if (el._lvm && el._lvp) { const st = lpEff(S, el.getAttribute('data-light')); if (st && el._lvk && lpLiveRun(st, el._lvk, lpEnWSum(S, el._lvp)) !== el._lvw) this._live(el, st); } }));
    lpTry(() => { if (this._navLv && this._navLv.length) this._navPaint(S); })();
    lpTry(() => { if (this._acts && this._acts.length) this._actPaint(S); })();
    (this._rows || []).forEach(lpTry((el) => {
      const id = el.getAttribute('data-row'), st = S[id];
      if (!st || this._last[id] === st) return;
      const a = st.attributes;
      let txt;
      if (st.state === 'unavailable') txt = t(lang, 'unavailable');
      else if (st.state === 'playing') txt = a.media_title ? a.media_title + (a.media_artist ? ' · ' + a.media_artist : '') : t(lang, 'playing');
      else txt = TXT[lang][st.state] ? t(lang, st.state) : lpValText(h, st, lang);
      el.className = 'row' + (st.state === 'playing' || st.state === 'on' ? ' on' : '');
      el.innerHTML = lpIcon(lpEntIcon(st)) + '<div class="rt"><div class="rn">' + esc(this._tx((el._item || {}).name) || a.friendly_name || id) + '</div><div class="rs">' + esc(txt) + '</div></div>';
    }));
    (this._clrs || []).forEach(lpTry((el) => this._paintClr(el)));
    (this._cvs || []).forEach(lpTry((el) => this._paintCv(el)));
    (this._vals || []).forEach(lpTry((el) => {
      const id = el.getAttribute('data-val'), st = S[id];
      if (!st || (this._last[id] === st && el.getAttribute('data-p'))) return;
      el.setAttribute('data-p', '1');
      this._paintVal(el, st);
    }));
    (this._pets || []).forEach(lpTry((el) => lpPetPaint(el, lang, Date.now())));
    (this._badges || []).forEach(lpTry((el) => {
      const w = lpEnWSum(S, el._pw), lst = S[el.getAttribute('data-light')], on = !!lst && LP_ON.indexOf(lst.state) >= 0;
      let b = el.querySelector('.enb');
      if (w === null || !(on || lpEnBadge() === 'always')) { if (b) b.parentNode.removeChild(b); return; }
      if (!b) { b = document.createElement('span'); b.className = 'enb'; el.appendChild(b); }
      lpTxt(b, w > 0 && w < 10 && Math.round(w) !== w ? lpEnNum(w, 1, lang) + ' W' : lpEnWs(w, lang));
      b.classList.toggle('off', !on);
    }));
    if (this._ens && this._ens.length) this._enPaint(false);
    (this._cams || []).forEach(lpTry((el) => {
      const id = el.getAttribute('data-cam'), st = S[id];
      if (!st || this._last[id] === st) return;
      // görüntü yalnız Home Assistant'ın kendi adresinden (/api/camera_proxy/...): başka bir siteye istek gitmez
      const pic = typeof st.attributes.entity_picture === 'string' && /^\/[^\/\\]/.test(st.attributes.entity_picture) ? st.attributes.entity_picture : '';
      const it = el._item || {}, off = st.state === 'unavailable' || st.state === 'unknown' || !pic;
      el.classList.toggle('na', off);
      lpTxt(el.querySelector('.cnm'), this._tx(it.name) || st.attributes.friendly_name || id);
      if (!off && el._pic !== pic) { el._pic = pic; el._at = 0; el._fail = 0; this._camLoad(el); }
    }));
    (this._txEls || []).forEach(lpTry((el) => lpTxt(el, this._tx(el.getAttribute('data-tx')))));
    (this._ssEls || []).forEach(lpTry((el) => { const it = el._item || {}; lpTxt(el, this._sec2(it, it.entity ? S[it.entity] : null) || ''); }));
    (this._ents || []).forEach(lpTry((el) => {
      const id = el.getAttribute('data-ent'), st = lpEff(S, id);
      lpOptRemember(S[id]);
      const fb = lpFbAt(id);
      if (el._fb !== fb) { el._fb = fb; el.removeAttribute('data-p'); el.title = fb ? t(lang, 'fb', { t: new Date(fb).toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) }) : ''; }
      if (!st || (this._last[id] === st && el.getAttribute('data-p'))) return;
      el.setAttribute('data-p', '1');
      this._paintEnt(el, st);
    }));
    this._timers();
    (this._watched || []).forEach((id) => { this._last[id] = S[id]; });
    this._bbPaint();
    // LEC düğmeleri: efekti oynuyorsa (ya da efekt ekranı düğmesinin odasında bir efekt oynuyorsa) yanar
    const R = this.shadowRoot;
    if (R) Array.prototype.forEach.call(R.querySelectorAll('.scene[data-lk]'), (el) => {
      const k = el.getAttribute('data-lk'), room = el.getAttribute('data-lroom');
      const on = k === 'play' ? LEC.isPlaying(room, el.getAttribute('data-lfx')) : (k === 'open' ? !!LEC.playing[room] : false);
      el.classList.toggle('on', on);
    });
  }
}
