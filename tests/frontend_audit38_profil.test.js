// 0.38 denetimi, pano profilleri: iki yönetim paneli (geri al, çakışma bildirimi), kaydedilemeyen değişikliğin bildirimi, aynı ad,
// kimlik, var olan pano, geri yükleme penceresi, enerji taraması. Gerçek STORE + sayaçlı sahte sunucu + admin.js yöntemleri.
// Çalıştır: node --test tests/frontend_audit38_profil.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const SRC = process.env.LHD_SRC || path.join(__dirname, '../src');
const rd = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const adm = rd('admin.js'), store = rd('store.js'), safe = rd('safe.js'), auto = rd('autodash.js'), card = rd('panel-card.js');
const clone = (x) => JSON.parse(JSON.stringify(x));
const T = (...ids) => ids.map((id) => ({ id, name: id, sections: [] }));
const meth = (n) => { const m = new RegExp('^  (async )?' + n + '\\(.*$', 'm').exec(adm); assert.ok(m, n); return /\}$/.test(m[0]) ? m[0] : adm.slice(m.index, adm.indexOf('\n  }\n', m.index) + 4); };
const tick = () => new Promise((r) => setTimeout(r, 5));

function server(data) {
  const S = { data: Object.assign({ tabs: T('home', 'salon'), settings: { season: 'winter' }, profiles: {} }, data), revs: {}, live: [], refuse: null };
  const view = () => clone(Object.assign({}, S.data, { revs: S.revs }));
  S.put = (k, v, count) => { S.data = Object.assign({}, S.data, { [k]: clone(v) }); if (count !== false) S.revs[k] = (S.revs[k] || 0) + 1; S.live.forEach((f) => f({ __part: { [k]: clone(S.data[k]) }, revs: clone(S.revs) })); };
  S.handle = async (m) => {
    if (/\/set$/.test(m.type)) {
      if (S.refuse) throw { code: 'invalid', message: S.refuse };
      if (m.rev !== undefined && m.rev !== (S.revs[m.key] || 0)) throw { code: 'conflict', message: m.key };
      S.put(m.key, m.value); return view();
    }
    if (/\/restore$/.test(m.type)) {
      if (Object.keys(m.data).some((k) => m.revs && m.revs[k] !== (S.revs[k] || 0))) throw { code: 'conflict', message: 'tabs' };
      Object.keys(m.data).forEach((k) => S.put(k, m.data[k])); return view();
    }
    return /\/get$/.test(m.type) ? view() : { version: '0' };
  };
  return S;
}
const METHODS = ['_commit', '_commitBase', '_snap', '_unsnap', '_renderBg', '_histCur', '_undoIt', '_redoIt', '_histApply', '_sub', '_profSet', '_profOwn', '_profLinked', '_settings', '_edit', '_setting', '_work',
  '_profNew', '_profRename', '_profDel', '_profDetach', '_profReset', '_profDash', '_restoreHtml', '_backupApply', '_bkWrite', '_bkErrText', '_bkParts', '_t'];
async function admin(S) {
  const c = vm.createContext({ window: {}, setInterval: () => 0, setTimeout, console, document: {}, location: {}, PANEL_VERSION: '0', t: () => '', localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    esc: (v) => String(v), lpIcon: () => '', lhdNormTab: (x) => x, lpBgOf: () => '', Blob: class {} });
  vm.runInContext(safe + '\n' + store + '\nconst lhdClone = (x) => JSON.parse(JSON.stringify(x));\n' + adm.slice(adm.indexOf('const ADM ='), adm.indexOf('\n};', adm.indexOf('const ADM =')) + 3) + '\n' +
    adm.slice(adm.indexOf('const LHD_BK_KEYS'), adm.indexOf('// oda sekmesi mi')) + '\n' + auto.match(/^const LHD_STRAT = .*$/m)[0] + '\n' + auto.slice(auto.indexOf('async function lhdCreateDash('), auto.lastIndexOf('lhdAutoDash();')) +
    '\nthis.STORE = STORE; this.A = {' + METHODS.map(meth).join(',\n') + '};', c);
  const h = Object.assign(Object.create(c.A), { _undo: [], _redo: [], _prof: null, _tab: null, _modal: null, _lang: 'tr', toast: null, _undoBtn() {}, _profPaintOverrides() {},
    _toast(x) { this.toast = x; },
    // gerçek çizim gibi: bildirim kutusu yeniden kurulur; başka ekranda silinen profil söylenir
    _render() { this.toast = null; if (this._prof && !c.lpProfile(c.STORE.data, this._prof)) { this._profSet(null); this.toast = this._t('profGone'); } } });
  h._hass = { states: {}, panels: {}, connection: { connected: true, addEventListener() {}, sendMessagePromise: (m) => S.handle(clone(m)), subscribeMessage(cb) { S.live.push(cb); return Promise.resolve(() => {}); } } };
  await c.STORE.load(h._hass); await tick();
  h._sub(); h.STORE = c.STORE; h.c = c;
  return h;
}

test('geri al: ana panodaki adım, arada başka panelde değişen profili eski hâline döndürmez', async () => {
  const S = server({ profiles: { b: { name: 'B', tabs: T('z') } } }), A = await admin(S), B = await admin(S);
  A._edit((x) => { x[0].name = 'A'; }); await tick();
  B._profSet('b'); B._edit((x) => { x[0].name = 'B'; }); await tick();
  A._undoIt(); await tick();
  assert.equal(S.data.tabs[0].name, 'home');
  assert.equal(S.data.profiles.b.tabs[0].name, 'B');
  A._redoIt(); await tick();
  assert.equal(S.data.tabs[0].name, 'A');
  assert.equal(S.data.profiles.b.tabs[0].name, 'B');
});

test('geri al / ileri al: bir profildeki adım, başka profilde arada yapılanı korur', async () => {
  const S = server({ profiles: { a: { name: 'A', tabs: T('x') }, b: { name: 'B', tabs: T('z') } } }), A = await admin(S), B = await admin(S);
  A._profSet('a'); A._edit((x) => { x[0].name = 'A1'; }); await tick();
  A._setting('canvas.width', 1920); await tick();
  B._profSet('b'); B._edit((x) => { x[0].name = 'B1'; }); await tick();
  A._undoIt(); A._undoIt(); await tick();
  assert.deepEqual(S.data.profiles, { a: { name: 'A', tabs: T('x') }, b: { name: 'B', tabs: [{ id: 'z', name: 'B1', sections: [] }] } });
  A._redoIt(); A._redoIt(); await tick();
  assert.equal(S.data.profiles.a.tabs[0].name, 'A1');
  assert.equal(S.data.profiles.a.settings.canvas.width, 1920);
  assert.equal(S.data.profiles.b.tabs[0].name, 'B1');
  // silinen profil geri alınınca gelir, öbürü yine korunur
  A._profDel('a'); await tick();
  B._edit((x) => { x[0].name = 'B2'; }); await tick();
  A._undoIt(); await tick();
  assert.equal(S.data.profiles.a.tabs[0].name, 'A1');
  assert.equal(S.data.profiles.b.tabs[0].name, 'B2');
});

test('geri al: adımın yazdığı şey başka panelde de değiştiyse üstüne yazılmaz ve söylenir; mevsim sayılmaz', async () => {
  const S = server(), A = await admin(S), B = await admin(S);
  A._edit((x) => { x[0].name = 'A'; }); await tick();
  B._edit((x) => { x[1].name = 'B'; }); await tick();
  A._undoIt(); await tick();
  assert.deepEqual(S.data.tabs.map((x) => x.name), ['A', 'B']);
  assert.equal(A.toast, A._t('histOld'));
  assert.equal(A._undo.length + A._redo.length, 0);
  A._setting('canvas.width', 1920); await tick();
  S.put('settings', Object.assign({}, S.data.settings, { season: 'summer' }), false);   // ws_season
  A._undoIt(); await tick();
  assert.deepEqual(S.data.settings, { season: 'summer' });
});

test('geri al: hiçbir şey yazmayan adım başka panelin değişikliğine dokunmaz', async () => {
  const S = server({ profiles: { a: { name: 'A' } } }), A = await admin(S), B = await admin(S);
  A._profSet('a'); A._setting('canvas.width', ''); await tick();   // zaten boş: kayıt yok
  B._edit((x) => { x[0].name = 'B'; }); await tick();
  A._undoIt(); await tick();
  assert.equal(S.data.tabs[0].name, 'B');
});

test('çakışma bildirimi güncel veri gelip panel yeniden çizilince de görünür', async () => {
  const S = server({ profiles: { a: { name: 'A' } } }), A = await admin(S);
  S.revs.tabs = 5;
  A._edit((x) => { x[0].name = 'A'; }); await tick();
  assert.equal(A.toast, A._t('errConflict'));
  // yeni profil çakışınca "başka bir ekranda silindi" denmez
  S.revs.profiles = 5;
  const id = A._profNew('Yeni', 'link'); A._profSet(id); A._render(); await tick();
  assert.equal(A.toast, A._t('errConflict'));
  assert.equal(A._prof, null);
  // yedekten geri yükleme
  S.revs.tabs = 9;
  A._bk = { data: { tabs: T('q') } }; await A._backupApply(); await tick();
  assert.equal(A.toast, A._t('errConflict'));
});

test('kaydedilemeyen profil değişikliğinin nedeni ekranda kalır', async () => {
  const S = server({ profiles: { a: { name: 'A', settings: { canvas: { width: 2560 } } } } }), A = await admin(S);
  A._profSet('a'); S.refuse = 'olmaz';
  await A._profDetach(); assert.match(String(A.toast), /olmaz/);
  A.toast = null; await A._profReset('canvas.width'); assert.match(String(A.toast), /olmaz/);
  assert.match(adm, /_profDel\(this\._prof\)\.then\(\(ok\) => \{ if \(!ok && lpProfile\(STORE\.data, this\._prof\)\) return;/);
});

test('aynı adla ikinci profil oluşturulmaz, ad da değiştirilmez (harf büyüklüğü ve boşluk sayılmaz)', async () => {
  const S = server({ profiles: { isik: { name: 'Mutfak Işığı' }, b: { name: 'İkinci' } } }), A = await admin(S);
  for (const n of ['Mutfak Işığı', '  MUTFAK IŞIĞI ', 'mutfak ışığı']) {
    assert.equal(A._profNew(n, 'link'), null, n);
    assert.equal(A.toast, A._t('profNameUsed', { n: 'Mutfak Işığı' }));
  }
  assert.equal(A._profNew('ikinci', 'link'), null);
  assert.equal(await A._profRename('b', 'mutfak ışığı'), false);
  assert.equal(A._undo.length, 0);
  assert.notEqual(await A._profRename('b', 'İKİNCİ'), false);   // kendi adının yazımı değişebilir
  assert.equal(A._profNew('Mutfak', 'link'), 'mutfak');
  await tick(); assert.deepEqual(Object.keys(S.data.profiles), ['isik', 'b', 'mutfak']);
});

test('yeni profil kimliği JavaScript adı ya da yalnız çizgi olmaz; kayıtlı olan çalışmaya devam eder', async () => {
  const S = server({ profiles: { prototype: { name: 'Eski', tabs: T('x') } } }), A = await admin(S);
  assert.equal(A._profNew('Constructor', 'link'), 'constructor-2');
  assert.equal(A._profNew('__proto__', 'link'), 'proto');
  assert.equal(A._profNew('---', 'link'), 'profile');
  A._profSet('prototype'); assert.equal(A._prof, 'prototype');
  A._edit((x) => { x[0].name = 'yeni'; }); await tick();
  assert.equal(S.data.profiles.prototype.tabs[0].name, 'yeni');
});

test('profilin panosu varsa yenisi açılmaz, adıyla söylenir; okunamayan ve başka profile bağlı pano sayılmaz', async () => {
  const S = server({ profiles: { a: { name: 'A' } } }), A = await admin(S), made = [];
  const cfg = { ana: { strategy: { type: 'custom:lemur-home-dashboard' } }, diger: { strategy: { type: 'custom:lemur-home-dashboard', profile: 'b' } }, kart: { views: [] } };
  let list = [{ url_path: 'bos' }, { url_path: 'ana' }, { url_path: 'diger' }, { url_path: 'kart' }];
  A._hass.connection.sendMessagePromise = async (m) => {
    if (m.type === 'lovelace/dashboards/list') return list;
    if (m.type === 'lovelace/config') { if (!cfg[m.url_path]) throw { code: 'config_not_found' }; return cfg[m.url_path]; }
    if (m.type === 'lovelace/dashboards/create') { made.push(m.url_path); list = list.concat([{ url_path: m.url_path, title: m.title }]); return { id: 'x' }; }
    if (m.type === 'lovelace/config/save') cfg[m.url_path] = m.config;
  };
  await A._profDash('a');
  assert.deepEqual(made, ['lemur-a']); assert.equal(A.toast, A._t('profDashDone'));
  await A._profDash('a');
  assert.deepEqual(made, ['lemur-a']); assert.equal(A.toast, A._t('profDashHave', { t: 'A', u: 'lemur-a' }));
  delete cfg['lemur-a'];
  await A._profDash('a');   // okunamadı: eskisi gibi yenisi açılır
  assert.deepEqual(made, ['lemur-a', 'lemur-a-2']);
});

test('geri yükleme penceresi profillerin de değişeceğini söyler', async () => {
  const S = server({ profiles: { a: { name: 'A' }, eski: { tab: 'x' } } }), A = await admin(S);
  const html = (D) => { A._bk = { version: '0', data: Object.assign({ tabs: T('q') }, D) }; return A._restoreHtml(); };
  assert.ok(html({ profiles: { x: { name: 'X' }, y: { name: 'Y' } } }).includes(A._t('bkProf', { a: 1, b: 2 })));
  assert.ok(html({ profiles: {} }).includes(A._t('bkProf0', { a: 1 })));   // 0.36 yedeği
  assert.ok(!/profil/i.test(html({})));   // dosyada profil bölümü yok: dokunulmaz
  S.put('profiles', {});
  assert.ok(!/profil/i.test(html({ profiles: {} })));
});

test('enerji taraması yalnız bu panonun sekmelerindeki sanal sensör için yapılır', async () => {
  const E = (id) => [{ id: 't', sections: [{ entities: [id] }] }];
  const S = server({ tabs: E('light.a'), profiles: { a: { name: 'A', tabs: E('sensor.lhdx_olcmeyen') }, l: { name: 'L' } } }), A = await admin(S);
  vm.runInContext('const LP_EN = {};\n' + card.slice(card.indexOf('function lpEnVirtUsed('), card.indexOf('// enerji kartı olan ilk sekmeye git')) + 'this.used = lpEnVirtUsed;', A.c);
  assert.deepEqual([null, 'a', 'l', 'yok', null].map((p) => A.c.used(p)), [false, true, false, false, false]);
  S.put('tabs', E('sensor.lhdx_olcmeyen'));
  assert.deepEqual([null, 'l'].map((p) => A.c.used(p)), [true, true]);
  assert.match(card, /lpEnVirtUsed\(\(this\._config && this\._config\.profile\) \|\| null\)/);
});

test('yeni metinler Türkçe ve İngilizce var', async () => {
  const A = await admin(server());
  for (const k of ['profNameUsed', 'profDashHave', 'bkProf', 'bkProf0', 'histOld']) {
    A._lang = 'tr'; const tr = A._t(k); A._lang = 'en'; const en = A._t(k);
    assert.ok(tr !== k && en !== k && tr !== en, k);
  }
});
