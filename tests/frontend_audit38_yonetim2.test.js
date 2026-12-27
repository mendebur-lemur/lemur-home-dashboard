// v0.38 genel sürüm denetimi, yönetim paneli: öğe penceresinde Karo seçimi, Stil seç'in kaydı, Ayarlar, profil zemini, çeviri anahtarları.
// Çalıştır: node --test tests/frontend_audit38_yonetim2.test.js
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '../src/' + f), 'utf8');
const adm = rd('admin.js'), defs = rd('defaults.js'), store = rd('store.js'), sc3 = rd('scenes3.js'), strat = rd('strategy.js');
const clone = (x) => JSON.parse(JSON.stringify(x));
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const fnSrc = (src, head) => { const a = src.indexOf(head); assert.ok(a >= 0, head); return src.slice(a, src.indexOf('\n}\n', a) + 2); };
const line = (src, head) => { const a = src.indexOf(head); assert.ok(a >= 0, head); return src.slice(a, src.indexOf('\n', a)); };
const method = (head) => { const a = adm.indexOf('\n  ' + head + '('); assert.ok(a >= 0, head); return 'function ' + adm.slice(a + 3, adm.indexOf('\n  }\n', a) + 4); };

// ---- öğe penceresi ----
function item() {
  const ctx = { LHD_VALUE_DOMAINS: ['sensor'], LHD_GOZ: ['2x1', '2x2', '3x2', 'row'], lhdClone: clone, lhdIsObj: isObj, lpNoLit: () => false, lhdScVal: () => '', lpLecKind: () => '' };
  vm.createContext(ctx);
  vm.runInContext(fnSrc(defs, 'function lhdKind(') + '\n' + line(adm, 'const LHD_IM_TILE') + '\n' + line(adm, 'function lhdImKind(') + '\n' + fnSrc(adm, 'function lhdImKeep(') +
    '\nthis.save = ' + method('_imSave') + '; this.build = ' + method('_imBuild') + ';', ctx);
  return (raw, ch) => {
    const it = typeof raw === 'string' ? { entity: raw } : clone(raw);
    const f = Object.assign({ name: '', icon: '', size: '', icon_size: '', text_size: '', live: '', scene: '', room: '', body: '', form: '', color: '', color_on: '', bg: '', look: '', secK: '', scRows: [], tapK: 'def', holdK: 'def' }, it);
    if (it.secondary) f.secK = it.secondary;
    if (it.confirm) f.cfm = true;
    let out;
    const h = { _imBuild: ctx.build, _imAct: () => undefined, _imPut: (M, x) => { out = x; }, _hass: { states: {} }, _t: (k) => k, _render() {}, _im: { raw: it, f0: JSON.stringify(f), f: Object.assign(clone(f), ch) } };
    ctx.save.call(h); assert.ok(!h._im.err, h._im.err);
    return clone(out);
  };
}
test('klima, süpürge ve oynatıcıda Görünüm: Karo kaydedilir, karonun çizim ayarlarıyla birlikte', () => {
  const S = item();
  ['climate.a', 'vacuum.a', 'media_player.a'].forEach((e) => {
    assert.deepEqual(S(e, { look: 'tile' }), { entity: e, look: 'tile' });
    assert.deepEqual(S({ entity: e, name: 'Ad' }, { look: 'tile', size: '2x1', live: 'all', scene: 'klima', form: 'full' }), { entity: e, name: 'Ad', size: '2x1', live: 'all', scene: 'klima', form: 'full', look: 'tile' });
    assert.deepEqual(S(e, {}), { entity: e });
  });
});
test('karodan karta dönünce karoya özel alanlar kalmaz; ad, simge, çizim ve bilinmeyen alan durur', () => {
  const S = item(), T = { entity: 'climate.a', look: 'tile', name: 'Ad', icon: 'mdi:sofa', scene: 'klima', size: '2x2', live: 'all', room: 'salon', body: 'light', form: 'full', secondary: 'state', confirm: true, kind: 'ac' };
  assert.deepEqual(S(T, { look: '' }), { entity: 'climate.a', name: 'Ad', icon: 'mdi:sofa', scene: 'klima', kind: 'ac' });
  assert.deepEqual(S(T, {}), T);
});

// ---- Stil seç ----
const ACT = line(sc3, 'const lpActOf =');
function stil(settings, K, o) {
  o = o || {};
  const ctx = { STORE: { data: { settings: settings, tabs: [] } }, lhdClone: clone, lhdIsObj: isObj, lpProfEqual: (a, b) => JSON.stringify(a) === JSON.stringify(b) };
  vm.createContext(ctx);
  vm.runInContext(ACT + '\nconst lpFxHues = () => [1, 2];\n' + fnSrc(strat, 'function lpBgCss(') + '\nthis.go = ' + method('_autoApply') + '; this.ph = ' + method('_akPhStyle') + '; this.sel = ' + method('_akBgSel') + ';', ctx);
  const base = { mode: 'stil', look: 'tiles', bg: 'zen', clim: 'halo', bgColor: '#111111', bgUrl: '', nav: 'cats', plights: 'auto', sheet: true, hold: 'popup', lec: true, live: 'auto', form: 'auto', act: '', nvl: '', enl: 'off' };
  const A = Object.assign({}, base, o.from || {});
  ['look', 'bg', 'clim', 'bgColor', 'bgUrl', 'hold', 'lec', 'live', 'form', 'act', 'nvl', 'enl'].forEach((k) => { A[k + '0'] = A[k]; });
  A.phone0 = [A.nav, A.plights, A.sheet];
  const w = [], h = { _ak: Object.assign(A, K), _prof: null, _undo: [], _redo: ['r'], _profLinked: () => false, _settings: () => ctx.STORE.data.settings, _snap() { h._undo.push(1); h._redo = []; }, _unsnap(r) { h._undo.pop(); h._redo = r; },
    _commit: (k, v) => { w.push([k, clone(v)]); return Promise.resolve(); }, _akLook: (t) => t, _work: () => [], _akPhStyle: ctx.ph, _akBgSel: ctx.sel, _akLecOk: () => true, _render() {}, _toast() {}, _t: (k) => k };
  ctx.go.call(h);
  return { w: w, h: h };
}
test('Stil seç: dokunmadan Uygula hiçbir şey yazmaz, geri al adımı bırakmaz', () => {
  [{}, { live_icons: 'all' }, { background: "url('/local/a.jpg') center / cover" }].forEach((s) => {
    const r = stil(s, {}, { from: { live: s.live_icons || 'auto', bg: s.background ? 'img' : 'zen', bgUrl: s.background ? '/local/a.jpg' : '' } });
    assert.deepEqual(r.w, []); assert.equal(r.h._undo.length, 0); assert.deepEqual(r.h._redo, ['r']);
  });
});
test('Stil seç: yalnız değişen ayar yazılır; varsayılanın aynısı olan düğme seçimi sabitlenmez', () => {
  assert.deepEqual(stil({}, { live: 'all', act: 'flash', nvl: 'sel' }).w, [['settings', { live_icons: 'all' }]]);
  assert.deepEqual(stil({}, { live: 'all', act: 'off', nvl: 'lit' }).w, [['settings', { act_live: 'off', nav_live: 'lit', live_icons: 'all' }]]);
  assert.deepEqual(stil({ hold: 'ha' }, { clim: 'live', enl: 'on' }, { from: { hold: 'ha' } }).w, [['settings', { hold: 'ha', climate_style: 'live', en_live: 'on' }]]);
  const p = stil({}, { nav: 'rooms' }).w[0][1]; assert.deepEqual(p, { phone: { nav: 'rooms', lights: 'auto', sheet: true } });
});

// ---- Ayarlar ----
test('Ayarlar: iç içe ayarda varsayılana basmak boş nesne ve geri al adımı bırakmaz', () => {
  const ctx = { STORE: { data: { settings: {} } }, lhdClone: clone, lhdIsObj: isObj, LP_PROF_KEYS: ['kiosk', 'nav'] }; vm.createContext(ctx);
  vm.runInContext('this.set = ' + method('_setting') + ';', ctx);
  const w = [], h = { _prof: null, _undo: [], _redo: [], _settings: () => ctx.STORE.data.settings, _snap() { h._undo.push(1); }, _unsnap() { h._undo.pop(); }, _commit: (k, v) => { w.push(clone(v)); }, _render() {}, _toast() {}, _t: (k) => k };
  ctx.set.call(h, 'kiosk.hide_header', null); assert.deepEqual(w, []); assert.equal(h._undo.length, 0);
  ctx.set.call(h, 'kiosk.hide_header', 'touch'); assert.deepEqual(w, [{ kiosk: { hide_header: 'touch' } }]);
});

// ---- profil zemini ----
test('profilin zemini bütün saklanır: anada zemin türü değişince profilin zemini aynı kalır', () => {
  const c = vm.createContext({ console: console, lhdIsObj: isObj });
  vm.runInContext(store.slice(store.indexOf('const LP_PROF ='), store.indexOf('// Telefona özel görünüm')) + '\nthis.split = lpProfSplit; this.merge = lpProfMerge;', c);
  const base = { bg: { mode: 'fx', fx: 'zen' } }, o = clone(c.split(base, { bg: { mode: 'fx', fx: 'ocean' } }, {}, false).over);
  assert.deepEqual(o, { bg: { mode: 'fx', fx: 'ocean' } });
  const m = c.merge({ bg: { mode: 'dark' } }, o); assert.equal(m.bg.mode, 'fx'); assert.equal(m.bg.fx, 'ocean');
});

// ---- çeviriler ----
test('yönetim panelinde kullanılan her metin anahtarı iki dilde de var; yer tutucular aynı', () => {
  const src = adm.match(/const ADM = (\{[\s\S]*?\n\});/), A = vm.runInNewContext('(' + src[1] + ')'), rest = adm.replace(src[0], '') + rd('thumbs.js');
  assert.deepEqual(Object.keys(A.tr).sort(), Object.keys(A.en).sort());
  const used = {}; let m; const re = /\b_?[tT]\(\s*'([A-Za-z0-9_]+)'\s*([,)+]?)/g;
  while ((m = re.exec(rest))) if (m[2] !== '+') used[m[1]] = 1;
  const re2 = /\b_?t\([^()']*\? '([A-Za-z0-9_]+)' : '([A-Za-z0-9_]+)'\)/g; while ((m = re2.exec(rest))) { used[m[1]] = 1; used[m[2]] = 1; }
  assert.ok(Object.keys(used).length > 400);
  assert.deepEqual(Object.keys(used).filter((k) => A.tr[k] === undefined || A.en[k] === undefined), []);
  const ph = (s) => (String(s).match(/\{[a-z]+\}/g) || []).sort().join();
  Object.keys(A.tr).forEach((k) => { assert.equal(ph(A.tr[k]), ph(A.en[k]), k); assert.ok(!/[çğışöüİ]/.test(A.en[k]), 'en: ' + k); });
});

// ---- Basit mod ve telefon ----
test('karo boyutu Basit modda da var: yalnız boyutu değişen öğe "gelişmiş" sayılmaz', () => {
  const c = vm.createContext({}); vm.runInContext(fnSrc(rd('help.js'), 'function lhdItemAdv(') + '\nthis.f = lhdItemAdv;', c);
  assert.equal(c.f({ entity: 'light.a', size: '2x1', live: 'all', scene: 'spot' }), false); assert.equal(c.f({ entity: 'light.a', icon_size: 's' }), true);
});
test('telefonda kaydırılan panelde pencere, Otomatik kur, yardım ve bildirim ekrana sabit', () => {
  const css = rd('admin.css'); ['ov', 'akw', 'hlpov', 'toast'].forEach((k) => assert.match(css, new RegExp('\\.narrowv > \\.' + k + '[^{]*\\{ position: fixed')));
});
