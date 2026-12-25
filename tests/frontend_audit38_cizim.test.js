// Çizim denetimi (0.37 sonrası): boşuna yazı yazma, HA açılırken teker teker gelen cihazlar, inmeyen simge dosyası, yeniden kurulumda
// kaybolan yer, sade iklim satırında şablon ad, sonradan yüklenen LEC, asılı kalan kamera isteği.
// Çalıştır: node --test tests/frontend_audit38_cizim.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = (f) => fs.readFileSync(path.join(__dirname, '../src/', f), 'utf8');
const tick = async () => { for (let i = 0; i < 60; i++) await Promise.resolve(); };

// sahte saat + panel-card.js (kaynaktan)
function env(extra) {
  const T = { now: 1e6, list: [], seq: 0 };
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(T.now); } static now() { return T.now; } }
  const ctx = Object.assign({ window: {}, HTMLElement: class {}, Date: D, localStorage: { getItem: () => null, setItem() {} },
    setTimeout: (f, ms) => { T.list.push({ id: ++T.seq, at: T.now + (ms || 0), f }); return T.seq; }, clearTimeout: (id) => { T.list = T.list.filter((x) => x.id !== id); }, setInterval: () => 0, clearInterval() {},
    lpIcon: () => '', LemurLightPopup: { update() {} }, LemurCardPopup: { update() {} }, lpEnVirtUsed: () => false }, extra || {});
  vm.createContext(ctx);
  vm.runInContext(read('i18n.js') + '\n' + read('safe.js') + '\n' + read('tpl.js') + '\n' + read('panel-card.js') + '\nlpEnVirtUsed = () => false;\nthis.Card = LemurHomeDashboardCard;', ctx);
  T.run = (ms) => { T.now += ms; let d; while ((d = T.list.filter((x) => x.at <= T.now).sort((a, b) => a.at - b.at)[0])) { T.list = T.list.filter((x) => x !== d); d.f(); } };
  return { ctx, T, card: (o) => Object.assign(Object.create(ctx.Card.prototype), { _config: {}, _last: {}, _lang: 'tr' }, o) };
}
// textContent'e kaç kez yazıldığını sayan öğe
function node(kids) {
  let v = ''; const cls = new Set();
  const n = { writes: 0, style: { setProperty() {}, removeProperty() {} }, classList: { contains: (c) => cls.has(c), add: (c) => cls.add(c), remove: (c) => cls.delete(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) },
    getAttribute: () => null, hasAttribute: () => false, setAttribute() {}, removeAttribute() {}, children: [], querySelector: (q) => (kids || {})[q] || null };
  Object.defineProperty(n, 'textContent', { get: () => v, set: (x) => { v = String(x); n.writes++; } });
  return n;
}

test('kaydırmalı çubuk: ad ve yüzde yalnız değişince yazılır', () => {
  const E = env({ LEC: { playing: {}, roomOf: () => null }, STORE: { data: null } }), nm = node(), pc = node(), el = node({ '.nm': nm, '.pc': pc });
  const c = E.card({ _icSwap: () => null, _hass: { states: {} } });
  const st = (b, q) => ({ entity_id: 'light.a', state: 'on', attributes: { friendly_name: 'Lamba', brightness: b, linkquality: q } });
  c._paintBar(el, st(128, 1), undefined, null); c._paintBar(el, st(128, 2), undefined, null);
  assert.equal(nm.writes, 1); assert.equal(pc.writes, 1);
  c._paintBar(el, st(255, 2), undefined, null);
  assert.equal(nm.writes, 1); assert.equal(pc.writes, 2); assert.equal(pc.textContent, '100%');
});

test('watt rozeti ve parlaklık yazısı kaynakta koşulsuz yazılmaz', () => {
  const s = read('panel-card.js');
  assert.ok(!/\n\s+b\.textContent = w > 0/.test(s));
  assert.ok(!/\n\s+el\.querySelector\('\.bbv'\)\.textContent = /.test(s));
});

test('teker teker gelen cihazlar: ilki hemen, kalanı yarım saniyede bir topluca; hiçbiri kaybolmaz', () => {
  const E = env(), ids = Array.from({ length: 40 }, (_, i) => 'light.l' + i); let builds = 0, updates = 0;
  const c = E.card({ _sig: 'x', _hass: { states: {} }, _missing: ids.slice(), _watched: ['light.v'] });
  c._render = function () { const S = this._hass.states, miss = ids.filter((x) => !S[x]); if (miss.length !== this._missing.length) { builds++; this._missing = miss; } this._last = { 'light.v': S['light.v'] }; };
  c._update = function () { updates++; this._last = { 'light.v': this._hass.states['light.v'] }; };
  const S = {}, put = (id, v) => { S[id] = v; c.hass = { states: Object.assign({}, S) }; };
  put(ids[0], {}); assert.equal(builds, 1, 'ilk cihaz beklemez');
  for (let i = 1; i < 40; i++) { E.T.run(20); put(ids[i], {}); }
  E.T.run(600);
  assert.ok(builds <= 4, 'kurulum sayısı ' + builds);
  assert.equal(c._missing.length, 0, 'bütün cihazlar çizildi');
  // beklerken var olan bir cihazın değişikliği bekletilmez
  c._missing = ['light.z']; c._lateAt = E.T.now; updates = 0;
  put('light.z', {}); put('light.v', { n: 1 });
  assert.equal(updates, 1);
  c._sig = null; const b = builds; E.T.run(600); assert.equal(builds, b, 'sökülen kart çizmez');
});

test('sade iklim satırı: şablon adın sonradan gelen sonucu yazılır', () => {
  const E = env({ STORE: { data: null }, lpSettings: () => ({}), lpLvScreen: () => '', lpEntIcon: () => '', lpEnPct: (v) => v + '%' }); let name = '…', html = '', n = 0;
  const el = node(); Object.defineProperty(el, 'innerHTML', { get: () => html, set: (x) => { html = x; n++; } }); el._item = { entity: 'climate.k', name: '{{ x }}' };
  const c = E.card({ _hass: { states: { 'climate.k': { state: 'heat', last_updated: '1', attributes: { hvac_modes: ['heat', 'off'] } } } }, _tx: () => name });
  c._paintClr(el); assert.match(html, /<b>…<\/b>/);
  name = 'Salon 21°'; c._paintClr(el); assert.match(html, /<b>Salon 21°<\/b>/);
  c._paintClr(el); assert.equal(n, 2, 'değişmeyince yeniden çizilmez');
});

test('yeniden kurulumda kaydırılmış kolon ve açık iklim satırı kalır; başka sayfada ve düzenlemede sıfırdan', () => {
  const E = env(), box = (sub, id, top) => ({ scrollTop: top, classList: { contains: (k) => k === 'sub' && sub }, getAttribute: (a) => ({ 'data-col': '2', 'data-sub': '0', 'data-secs': id })[a] });
  const c = E.card({ shadowRoot: { querySelectorAll: () => [box(true, '', 300), box(false, 's1', 0), box(false, 's2', 40)] }, _clrs: [{ _open: true, _menu: 'fan', _item: { entity: 'climate.a' } }, { _item: { entity: 'climate.b' } }] });
  assert.equal(c._keep({ id: 'a' }), null);
  assert.equal(JSON.stringify(c._keep({ id: 'a' })), JSON.stringify({ open: { 'climate.a': { m: 'fan' } }, top: [['c2:0', 300], ['bs2', 40]] }));
  assert.equal(c._keep({ id: 'b' }), null);
  c._config = { edit: true }; c._keep({ id: 'b' }); assert.equal(c._keep({ id: 'b' }), null);
});

test('kamera: cevapsız kalan istek 30 sn sonra bırakılır, geç gelen eski cevap yenisini bozmaz', () => {
  const imgs = [], E = env({ document: { hidden: false }, Image: class { constructor() { imgs.push(this); } } });
  const el = node({ img: { src: '' } }); el._pic = '/api/camera_proxy/camera.a?token=1'; el._at = 0; el._item = { refresh: 5 };
  const c = E.card({ isConnected: true, _hass: { states: {} }, _cams: [el] });
  c._camTick(); assert.equal(imgs.length, 1);
  for (let i = 0; i < 29; i++) { E.T.now += 1000; c._camTick(); } assert.equal(imgs.length, 1, 'yavaş kamera beklenir');
  E.T.now += 3000; c._camTick(); assert.equal(imgs.length, 2);
  imgs[0].onerror(); assert.ok(el._busy, 'eski isteğin hatası sayılmaz'); assert.ok(!el._fail);
  imgs[1].onload(); assert.equal(el._busy, false); assert.ok(el.classList.contains('ok'));
});

test('saat alanındaki tarih: gün değişmedikçe yeniden biçimlenmez, gece yarısı değişir', () => {
  let n = 0; const E = env({ LP_EN: {} }), D = E.ctx.Date, o = Date.prototype.toLocaleDateString; D.prototype.toLocaleDateString = function (...a) { n++; return o.apply(this, a); };
  E.T.now = new Date(2026, 11, 25, 23, 59).getTime();
  const c = E.card({ _hass: { states: { 'weather.x': { entity_id: 'weather.x', state: 'sunny', attributes: { temperature: 21.44 } } } }, _header: { clock: true, date: true, weather: true, entity: 'weather.x' } });
  const a = c._headerHtml(); for (let i = 0; i < 50; i++) assert.equal(c._headerHtml(), a);
  assert.equal(n, 2); assert.match(a, /<span class="hdate">Cum, 25 Ara<\/span>/); assert.match(a, /<b class="htemp">21,4°<\/b>/);
  E.T.now += 120000; assert.match(c._headerHtml(), /<span class="hdate">Cmt, 26 Ara<\/span>/);
  c._lang = 'en'; assert.match(c._headerHtml(), /<span class="hdate">Sat, 26 Dec<\/span>.*21\.4°/);
});

test('watt rozeti: güç sensörü aranırken bütün ev karo başına gezilmez, sonuç aynı', () => {
  const s = read('energy.js'), pick = (a, b) => { const i = s.indexOf(a); assert.ok(i >= 0, a); return s.slice(i, s.indexOf(b, i) + b.length); };
  const est = {}, ctx = { STORE: { data: { estimates: est } }, LP_EN: { tp: {} } }; vm.createContext(ctx);
  vm.runInContext(pick('const lpEnIsPow', '\n') + pick('function lpEnTileP', '\n}\n') + 'this.f = lpEnTileP;', ctx);
  let walks = 0; const px = (o) => new Proxy(o, { ownKeys: (t) => { walks++; return Reflect.ownKeys(t); } });
  const S = {}, E = {}, W = { attributes: { device_class: 'power' } };
  for (let i = 0; i < 40; i++) { S['light.l' + i] = { attributes: {} }; E['light.l' + i] = { device_id: 'd' + i }; }
  S['sensor.uzun_ad_guc'] = S['sensor.kisa_w'] = S['sensor.d3_standby'] = W; E['sensor.uzun_ad_guc'] = E['sensor.kisa_w'] = { device_id: 'd2' }; E['sensor.d3_standby'] = { device_id: 'd3' };
  let h = { states: px(S), entities: px(E) };
  for (let r = 0; r < 5; r++) for (let i = 0; i < 40; i++) assert.equal(ctx.f(h, 'light.l' + i), i === 2 ? 'sensor.kisa_w' : null);
  assert.ok(walks <= 4, 'gezme sayısı ' + walks);
  // cihazın güç sensörü sonradan gelir: yeniden bakılır
  h = { states: Object.assign({}, S, { 'sensor.yeni': W }), entities: Object.assign({}, E, { 'sensor.yeni': { device_id: 'd7' } }) };
  assert.equal(ctx.f(h, 'light.l7'), 'sensor.yeni');
});

test('otomatik düzen: iklim cihazı başına bütün ev gezilmez, eşlenen sensör aynı', () => {
  const ctx = { window: {}, STORE: { data: null } }; vm.createContext(ctx);
  vm.runInContext(read('i18n.js') + '\n' + read('safe.js') + '\n' + read('defaults.js') + '\nthis.f = lpClimateItem;', ctx);
  let walks = 0; const S = {}, E = {}, add = (id, area, dc, dev) => { S[id] = { entity_id: id, state: '21', attributes: { friendly_name: id, device_class: dc } }; E[id] = { area_id: area, device_id: dev }; };
  for (let i = 0; i < 20; i++) { add('climate.k' + i, 'a' + i, undefined, 'dk' + i); add('sensor.k' + i + '_local_temperature', 'a' + i, 'temperature', 'dk' + i); add('sensor.oda' + i, 'a' + i, 'temperature', 'ds' + i); add('sensor.nem' + i, 'a' + i, 'humidity', 'ds' + i); }
  const h = { states: new Proxy(S, { ownKeys: (t) => { walks++; return Reflect.ownKeys(t); } }), entities: E, devices: {} };
  for (let i = 0; i < 20; i++) assert.equal(JSON.stringify(ctx.f(h, 'climate.k' + i)), JSON.stringify({ entity: 'climate.k' + i, temperature_sensor: 'sensor.oda' + i, humidity_sensor: 'sensor.nem' + i }));
  assert.equal(walks, 1);
  const S2 = Object.assign({}, S); delete S2['sensor.oda3']; delete S2['sensor.nem3'];
  assert.equal(JSON.stringify(ctx.f({ states: S2, entities: E, devices: {} }, 'climate.k3')), JSON.stringify({ entity: 'climate.k3' }), 'yeni durum nesnesinde yeniden bakılır');
});

test('LEC pano çizildikten sonra yüklenirse odaları yeniden kurulumda istenir', () => {
  assert.match(read('panel-card.js'), /if \(!LEC\.rooms && !this\._config\.demo\) LEC\.load\(h\);[^\n]*\n\s*this\._lecRooms = /);
});

// --- simge dosyası ---
const SVG = '<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>', SET = { 'mdi:sofa': SVG, 'mdi:lightbulb': SVG, 'mdi:circle-medium': SVG };
function icons(store, answers) {
  const timers = [], calls = [];
  const ctx = { window: {}, LP_ICON_HASH: 'h1', LP_LECI_HASH: 'h2', lpSettings: () => ({}), localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout: (i) => { if (timers[i - 1]) timers[i - 1].f = () => {}; },
    fetch: (u) => { calls.push(u); const a = answers.length > 1 ? answers.shift() : answers[0]; return a === 'net' ? Promise.reject(new Error('ağ')) : Promise.resolve({ ok: a !== 503, json: () => Promise.resolve(a) }); } };
  vm.createContext(ctx);
  vm.runInContext(read('safe.js') + '\n' + read('mdic.js') + '\nthis.X = { flat: lpIconFlat, svg: lpMdicSvg, load: lpMdicLoad, sub: lpMdicSub, S: LP_MDIC };', ctx);
  const flush = () => timers.splice(0).forEach((t) => t.f());
  return { X: ctx.X, timers, calls, flush };
}

test('simge dosyası inmezse yeniden denenir; yanlış cevap önbelleğe yazılmaz', async () => {
  const store = {}, I = icons(store, [503, 'net', {}, SET]); let subs = 0; I.X.sub(() => subs++);
  assert.equal(I.X.svg('mdi:sofa'), null);
  for (let k = 0; k < 3; k++) {
    await tick(); assert.equal(I.X.S.map, null); assert.equal(I.X.flat('mdi:sofa'), false);
    assert.equal(I.timers.length, 1, 'tek bekleyen deneme'); assert.equal(I.timers[0].ms, 3000 * Math.pow(2, k)); I.flush();
  }
  await tick(); assert.equal(I.calls.length, 4); assert.equal(subs, 1);
  assert.equal(I.X.svg('mdi:sofa'), SVG); assert.equal(I.X.flat('mdi:sofa'), false);
  I.flush(); assert.deepEqual(JSON.parse(store['lhd-ic']).f, {});
});

test('eski sürümün bozduğu simge önbelleği set gelince düzelir ve pano baştan çizilir', async () => {
  const store = { 'lhd-ic': JSON.stringify({ h: 'h1', k: { 'mdi:lightbulb': 0 }, s: { 'mdi:circle-medium': SVG }, f: { 'mdi:sofa': 1, 'mdi:yok-boyle': 1 } }) };
  const I = icons(store, [SET]); let full = null; I.X.sub((f) => { full = f; });
  assert.equal(I.X.flat('mdi:sofa'), true); assert.equal(I.X.flat('mdi:yok-boyle'), true); I.X.svg('mdi:lightbulb');
  await tick(); assert.equal(full, true); assert.equal(I.X.flat('mdi:sofa'), false); assert.equal(I.X.svg('mdi:lightbulb'), SVG);
  I.X.flat('mdi:yok-boyle'); I.flush();
  assert.deepEqual(JSON.parse(store['lhd-ic']).f, { 'mdi:yok-boyle': 1 });
  // sağlam önbellekte baştan çizilmez (v0.33 kazancı sürer)
  const J = icons(store, [SET]); let f2 = null; J.X.sub((f) => { f2 = f; }); J.X.flat('mdi:yok-boyle'); J.X.svg('mdi:lightbulb');
  await tick(); assert.equal(f2, false);
});
