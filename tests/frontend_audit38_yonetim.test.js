// v0.38 yönetim denetimi: bildirimler, geri al, yarım yazı, eski kopyayla kayıt, telefon ayarları, bozuk yedek (src/admin.js, src/safe.js).
// Çalıştır: node --test tests/frontend_audit38_yonetim.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '../src/' + f), 'utf8');
const adm = rd('admin.js'), store = rd('store.js'), safe = rd('safe.js'), defs = rd('defaults.js');
const clone = (x) => JSON.parse(JSON.stringify(x));
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 0));
const method = (name) => {
  const head = new RegExp('^  (async )?' + name + '\\(', 'm').exec(adm);
  assert.ok(head, name);
  const start = head.index + head[0].length - 1, eol = adm.indexOf('\n', start);
  const one = /\}\s*(\/\/.*)?$/.test(adm.slice(start, eol));   // tek satırlık yöntem
  return (head[1] || '') + 'function ' + adm.slice(start, one ? eol : adm.indexOf('\n  }\n', start) + 4);
};
const tab = (id, ents) => ({ id: id, name: id, icon: 'mdi:door', columns: [1, 1, 1], sections: [{ id: 's-' + id, type: 'lights', title: 'x', col: 0, entities: ents || ['light.a', 'light.b'] }] });

function host(o) {
  o = o || {};
  const S = { data: clone({ tabs: o.tabs || [tab('home'), tab('salon')], settings: o.settings || {}, profiles: o.profiles || {}, ecats: o.ecats || [] }), subs: [], writes: [], refuse: null };
  S.set = (key, value) => { S.writes.push([key, clone(value)]); return S.refuse ? Promise.reject(S.refuse) : Promise.resolve(S.data); };
  S.onChange = (f) => { S.subs.push(f); return () => {}; };
  const txt = { textContent: '' }, btn = { hidden: true }, cls = new Set();
  const toast = { querySelector: (q) => (q === 'span' ? txt : btn), classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c) } };
  const h = { shadowRoot: { activeElement: null, querySelector: (q) => (q === '.toast' ? toast : null) }, _prof: null, _tab: 'salon', _sec: 's-salon', _undo: [], _redo: [], _modal: null, renders: 0,
    _render() { this.renders++; }, _undoBtn() {}, _profPaintOverrides() {}, _t: (k, v) => k + (v && v.e ? ':' + v.e : ''), _hass: { states: o.states || {} }, shown: () => (cls.has('show') ? txt.textContent : '') };
  const c = vm.createContext({ STORE: S, h, lhdClone: clone, lhdNormTab: (x) => x, console, setTimeout, clearTimeout, Promise, LHD_TWIN_DOMAINS: [] });
  vm.runInContext(safe.split('\n// Canlı abonelik')[0] + '\n' + store.slice(store.indexOf('const LP_OVR ='), store.indexOf('// Telefona özel görünüm')) + '\n' + defs.slice(defs.indexOf('function lhdItemKey'), defs.indexOf('// Telefondaki bölüm sırası')), c);
  ['_commit', '_commitBase', '_snap', '_unsnap', '_histCur', '_histApply', '_undoIt', '_redoIt', '_sub', '_renderBg', '_profSet', '_edit', '_setting', '_phEdit', '_phMove', '_phRekey', '_applyIcon', '_toast', '_toastKeep', '_imPut',
    '_settings', '_work', '_profOwn', '_profLinked', '_curTab', '_curSec', '_phOv', '_phSec', '_ename'].forEach((m) => vm.runInContext('h.' + m + ' = ' + method(m), c));
  return { h, S, c };
}

test('"Kaydedildi" yalnız entegrasyon kabul edince yazılır; reddedilince yalnız hata görünür', async () => {
  const { h, S } = host();
  let done; S.set = () => new Promise((a, b) => { done = [a, b]; });
  h._edit((T) => { T[1].name = 'A'; });
  await tick(); assert.equal(h.shown(), '');
  done[0]({}); await tick(); assert.equal(h.shown(), 'saved');
  h._setting('theme_name', 'x'); h._tl = null;
  const seen = []; const t0 = h._toast; h._toast = function (x, u, w) { if (!(w && w.then)) seen.push(x); return t0.call(h, x, u, w); };
  done[1]({ code: 'invalid', message: 'RED' }); await tick();
  assert.deepEqual(seen, ['err:RED']); assert.equal(h.shown(), 'err:RED');
  // geç gelen kabul, arada çıkan bildirimin üstüne yazmaz
  h._edit((T) => { T[1].name = 'B'; }); h._toast('undone', false); done[0]({}); await tick();
  assert.equal(h.shown(), 'undone');
});

test('bildirimin hemen ardından gelen çizim onu silmez; sonraki çizimler eskisi gibi siler', () => {
  const { h } = host();
  h._toast('akOk'); h.shadowRoot.querySelector('.toast').classList.remove('show');
  h._toastKeep(Date.now()); assert.equal(h.shown(), 'akOk');
  h.shadowRoot.querySelector('.toast').classList.remove('show');
  h._toastKeep(Date.now() + 1000); assert.equal(h.shown(), '');
  clearTimeout(h._tt);
});

test('hiçbir şey değiştirmeyen işlem kaydetmez, geri al adımı bırakmaz ve ileri alı silmez', () => {
  const { h, S } = host({ settings: { theme_name: 'x' } });
  h._edit((T) => { T[1].name = 'A'; }); h._undoIt();
  const n = S.writes.length;
  h._edit((T) => { T[1].sections[0].col = 0; }); h._setting('theme_name', 'x'); h._phEdit((p) => { delete p.tabs.hide.salon; });
  assert.equal(S.writes.length, n); assert.equal(h._undo.length, 0); assert.equal(h._redo.length, 1);
  h._redoIt(); assert.equal(S.data.tabs[1].name, 'A');
  clearTimeout(h._tt);
});

test('reddedilen profil / kategori ekranda da sunucudaki hâline döner; boş geri al adımı kalmaz', async () => {
  const { h, S } = host({ ecats: [{ id: 'a' }] });
  S.refuse = { code: 'invalid', message: 'RED' };
  h._snap(); await h._commit('profiles', { masa: { name: 'Masa' } });
  assert.deepEqual(Object.keys(S.data.profiles), []); assert.equal(h._undo.length, 0);
  assert.equal(await h._commit('ecats', []), false); assert.deepEqual(clone(S.data.ecats), [{ id: 'a' }]);
  // sekmeler geri alınabilir: ekranda kalır
  h._edit((T) => { T[1].name = 'A'; }); await tick(); assert.equal(S.data.tabs[1].name, 'A'); assert.equal(h._undo.length, 1);
  clearTimeout(h._tt);
});

test('başka ekrandan gelen kayıt yarım yazıyı silmez: çizim alandan çıkınca yapılır', async () => {
  const { h, S } = host();
  h._sub();
  const L = {}; const el = { tagName: 'INPUT', value: 'Yarım', defaultValue: 'Salon', addEventListener: (t, f) => { L[t] = f; } };
  h.shadowRoot.activeElement = el;
  const push = (d) => { S.data = Object.assign({}, S.data, d); S.subs.forEach((f) => f(S.data)); };
  push({ feed: { a: 1 } }); push({ feed: { a: 2 } });
  assert.equal(h.renders, 0);
  h.shadowRoot.activeElement = null; L.blur(); await tick(330);
  assert.equal(h.renders, 1);
  push({ feed: { a: 3 } }); assert.equal(h.renders, 2);          // yazılmıyorsa hemen
  h._dragOn = true; push({ feed: { a: 4 } }); assert.equal(h.renders, 2); assert.ok(h._bgWait);   // sürüklerken de beklenir
});

test('öğe penceresi açıkken liste başka yerden değişirse kayıt doğru öğeye gider, silindiyse kimsenin üstüne yazmaz', () => {
  const run = (left) => {
    const { h, S } = host({ tabs: [tab('salon', ['light.a', 'light.b', 'light.c'])] });
    h._im = { tab: 'salon', sec: 's-salon', idx: 1, raw: { entity: 'light.b' }, src: '"light.b"', f: {} };
    S.data.tabs[0].sections[0].entities = left;
    h._imPut(h._im, { entity: 'light.b', name: 'B' });
    clearTimeout(h._tt);
    return [clone(S.data.tabs[0].sections[0].entities), h.shown()];
  };
  assert.deepEqual(run(['light.b', 'light.c'])[0], [{ entity: 'light.b', name: 'B' }, 'light.c']);
  const [L, msg] = run(['light.a', 'light.c']);
  assert.deepEqual(L, ['light.a', 'light.c']); assert.equal(msg, 'errConflict');
});

test('telefon ayarları: adres değişince taşınır, sekme / bölüm silinince atılır, tek geri alla geri gelir', () => {
  const ph = { tabs: { hide: { salon: true }, icons: { salon: 'mdi:sofa', home: 'mdi:home' }, order: ['salon', 'home'] }, order: { salon: ['s-salon'] }, secs: { 's-salon': { look: 'rows' }, 's-home': { hide: true } } };
  const { h, S } = host({ settings: { phone: ph } });
  h._edit((T) => { T[1].id = 'kiler'; }); h._phMove('salon', 'kiler');
  assert.deepEqual(clone(S.data.settings.phone), { tabs: { hide: { kiler: true }, icons: { kiler: 'mdi:sofa', home: 'mdi:home' }, order: ['kiler', 'home'] }, order: { kiler: ['s-salon'] }, secs: ph.secs });
  h._edit((T) => { T.splice(1, 1); }); h._phMove('kiler', '', ['s-salon']);
  assert.deepEqual(clone(S.data.settings.phone), { tabs: { icons: { home: 'mdi:home' }, order: ['home'] }, secs: { 's-home': { hide: true } } });
  h._undoIt(); h._undoIt();
  assert.deepEqual(clone(S.data.settings.phone), ph); assert.equal(h._undo.length, 0);
  clearTimeout(h._tt);
});

test('simge seçiciden değişen düğme telefonda gizli kalır', () => {
  const { h, S } = host({ tabs: [tab('salon', [{ name: 'X', icon: 'mdi:play', action: null }])], settings: { phone: { secs: { 's-salon': { hide_items: ['n:X|mdi:play'] } } } } });
  h._ip = { kind: 'item', idx: 0 }; h._applyIcon('mdi:sofa');
  assert.deepEqual(clone(S.data.settings.phone.secs['s-salon'].hide_items), ['n:X|mdi:sofa']);
  clearTimeout(h._tt);
});

test('sayı olan cihaz adı metne çevrilir (cihaz seçici sıralarken çöküyordu)', () => {
  const { h } = host({ states: { 'light.a': { attributes: { friendly_name: 123 } } } });
  assert.equal(h._ename('light.a'), '123'); assert.equal(h._ename('light.yok'), 'light.yok');
});

test('yedekte sayı olmayan kolon, karo sayısı ve ızgara yeri atılır; geçerli değerler aynen kalır', () => {
  const c = vm.createContext({}); vm.runInContext(safe.split('\n// Canlı abonelik')[0] + '\nthis.f = lhdCleanTabs;', c);
  const s = (x) => clone(c.f([{ id: 'a', sections: [Object.assign({ id: 's', entities: [] }, x)] }])[0].sections[0]);
  assert.deepEqual(s({ col: 'x', sub: null, tile_columns: 'x', bar_columns: -3, cam_columns: {}, g: { x: 0, y: 0, w: '<img src=x>', h: 4 }, gm: 5 }), { id: 's', entities: [] });
  const ok = { id: 's', entities: [], col: 2, sub: 1, tile_columns: 5, bar_columns: 2, cam_columns: 0, cam_refresh: 30, g: { x: 0, y: 30, w: 6, h: 4 }, gm: { x: 0, y: 0, w: 6, h: 4 } };
  assert.deepEqual(s(ok), ok);
});

// _bind sahte bir kökle: çizimden sonra veri "soft" kayıtla değişti (yeniden çizim yok), olaylar güncel veriyi kullanmalı
function bound(cur, extra) {
  const L = {}, W = {};
  const app = { addEventListener: (t, f) => { (L[t] = L[t] || []).push(f); } };
  const lists = extra && extra.list ? [extra.list] : [];
  const R = { querySelector: (s) => (s === '.app' ? app : null), querySelectorAll: (s) => (s === '[data-dl]' ? lists : []), appendChild() {} };
  const h = Object.assign({ shadowRoot: R, _modal: null, _hass: { states: {} }, _render() { this.r = (this.r || 0) + 1; }, _t: (k) => k, _profContext: (f) => f(), _work: () => clone(cur.tabs), _phEd: () => false,
    _imOpen(i, raw) { this.opened = [i, raw]; }, _arMake(id, n) { this.made = [id, n]; }, _edit(fn) { const T = clone(cur.tabs); fn(T); cur.tabs = T; this.edits = (this.edits || 0) + 1; } }, extra && extra.h);
  const c = vm.createContext({ h, console, setTimeout, STORE: { data: cur }, window: { addEventListener: (t, f) => { W[t] = f; }, removeEventListener() {} }, lpProfTabs: (d) => d.tabs, lhdItemKey: (x) => JSON.stringify(x), lhdMove: (a, i, j) => a.splice(j, 0, a.splice(i, 1)[0]) });
  vm.runInContext('h._bind = ' + method('_bind'), c);
  const T = clone(cur.tabs); h._bind(T, T[0], T[0].sections[0]);
  return { h, L, W };
}
const btn = (attr, val) => { const el = { disabled: false, getAttribute: () => val, hasAttribute: (n) => n === attr }; return { closest: (q) => (q === '[' + attr + ']' ? el : null), getAttribute: () => val }; };

test('ad yazıp hemen çarka basınca pencere yeni adla açılır (eski ad geri kaydediliyordu)', () => {
  const cur = { tabs: [tab('salon', ['light.a'])] }, { h, L } = bound(cur);
  cur.tabs[0].sections[0].entities[0] = { entity: 'light.a', name: 'Yeni' };
  L.click[0]({ target: btn('data-im', '0') });
  assert.deepEqual(clone(h.opened), [0, { entity: 'light.a', name: 'Yeni' }]);
});

test('sekme adı yazılıp "alan oluştur"a basınca alan yeni adla oluşur', () => {
  const cur = { tabs: [tab('salon')] }, { h, L } = bound(cur);
  cur.tabs[0].name = 'Kiler';
  L.click[0]({ target: btn('data-a', 'armake') });
  assert.deepEqual(clone(h.made), ['salon', 'Kiler']);
});

test('yazı seçerken imleç pencerenin dışında bırakılırsa pencere kapanmaz; dışarı tıklama kapatır', () => {
  const { h, L } = bound({ tabs: [tab('salon')] }, { h: { _modal: 'pick' } });
  const ov = { closest: (q) => (q === '[data-ovl]' ? ov : null) };
  L.mousedown[0]({ target: {} }); L.click[0]({ target: ov }); assert.equal(h._modal, 'pick');
  L.mousedown[0]({ target: ov }); L.click[0]({ target: ov }); assert.equal(h._modal, null);
});

test('sürükleme: sistem keserse (pointercancel) ya da arada sekmeler değişirse taşınmaz', () => {
  const run = (end) => {
    const list = { getAttribute: (n) => (n === 'data-dl' ? 'tabs' : 'x'), setPointerCapture() {}, addEventListener(t, f) { this.down = f; } };
    const mk = (x) => ({ x, parentNode: list, classList: { add() {}, remove() {} }, style: {}, hasAttribute: (n) => n === 'data-di', getBoundingClientRect() { return { left: list.children.indexOf(this) * 100, width: 90, top: 0, height: 20 }; }, cloneNode: () => ({ classList: { add() {}, remove() {} }, removeAttribute() {}, style: {}, remove() {} }), get nextSibling() { return list.children[list.children.indexOf(this) + 1] || null; } });
    list.children = [mk(0), mk(1), mk(2)];
    list.insertBefore = (a, ref) => { list.children.splice(list.children.indexOf(a), 1); list.children.splice(ref ? list.children.indexOf(ref) : list.children.length, 0, a); };
    const cur = { tabs: [tab('a'), tab('b'), tab('c')] }, { h, W } = bound(cur, { list });
    const it = list.children[0];
    list.down({ button: 0, clientX: 5, clientY: 5, pointerId: 1, target: { closest: () => ({ closest: () => it }) } });
    W.pointermove({ clientX: 280, clientY: 5 }); assert.equal(h._dragOn, true);
    if (end === 'remote') cur.tabs = clone(cur.tabs);
    W.pointerup({ type: end === 'cancel' ? 'pointercancel' : 'pointerup' }); assert.equal(h._dragOn, false);
    return cur.tabs.map((x) => x.id).join('');
  };
  assert.equal(run('up'), 'bca'); assert.equal(run('cancel'), 'abc'); assert.equal(run('remote'), 'abc');
});

test('kart seçici kapatıldıktan sonra geç yüklenen kart düzenleyiciyi açmaz', async () => {
  let go; const h = { _hass: { states: {} }, _modal: 'cardpick', _cardClass: () => new Promise((r) => { go = r; }), _ceOpen(c) { this.ce = c; } };
  vm.runInContext('h._cpPick = ' + method('_cpPick'), vm.createContext({ h, Promise }));
  h._cpPick('custom:x'); h._modal = null; go(null); await tick(); assert.equal(h.ce, undefined);
  h._modal = 'cardpick'; h._cpPick('custom:x'); go(null); await tick(); assert.equal(h.ce.type, 'custom:x');
});

test('YAML: listede tırnaklı anahtarla başlayan eşleme okunur (kart kaydı "satır hatalı" diyordu)', () => {
  const c = vm.createContext({}); vm.runInContext(rd('yaml.js') + '\nthis.P = lhdYamlParse; this.D = lhdYamlDump;', c);
  const card = { type: 'custom:button-card', styles: { card: [{ '--mdc-icon-size': '20px' }, { 'font-size': '12px' }], 'grid (a)': [{ 'a b': 1, 'c: d': [{ '2': true }] }] } };
  assert.deepEqual(clone(c.P(c.D(card))), card);
  assert.deepEqual(clone(c.P('- "düz metin"\n- "a: b"\n- \'x\': 1\n  y: 2')), ['düz metin', 'a: b', { x: 1, y: 2 }]);
});

test('alt başlığın yazısı silinince öğe alt başlık olarak kalır (boş karoya dönüşüyordu)', () => {
  const cur = { tabs: [tab('salon', [{ subtitle: 'LAMBALAR' }, { name: 'Boş', icon: 'mdi:x' }])] }, { h, L } = bound(cur);
  h._phRekey = () => {}; const fire = (k, v) => L.change.forEach((f) => f({ target: { value: v, getAttribute: (n) => (n === 'data-if' ? k : null), hasAttribute: () => false } }));
  fire('0.subtitle', ''); fire('1.icon', '');
  assert.deepEqual(clone(cur.tabs[0].sections[0].entities), [{ subtitle: '' }, { name: 'Boş' }]);
});
