// Dene (src/dene.js) ve panoda yer seçme (src/yer.js): yalnız ekranda denerken eve komut gitmez, aynı cihaz iki kez konmaz
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), D = rd('src/dene.js'), R = rd('src/yer.js'), H = rd('src/cihaz.js'), P = rd('src/panel-card.js'), Y = rd('src/yonet.js');
const metot = (S, ad) => { const i = S.indexOf('\n  ' + ad + '('); assert.ok(i > 0, ad); return S.slice(i, S.indexOf('\n  }', i) + 4); };

test('yalnız ekranda denerken okuma istekleri geçer, yazma istekleri geçmez', () => {
  const c = {}; vm.createContext(c); const a = D.indexOf('const LHD_DNW'), b = D.indexOf('\n', D.indexOf('const lhdDnOku')); vm.runInContext(D.slice(a, b) + ';this.f = lhdDnOku;', c);
  ['history/history_during_period', 'recorder/statistics_during_period', 'weather/subscribe_forecast', 'camera/stream', 'config/entity_registry/list'].forEach((t) => assert.ok(c.f({ type: t }), t));
  ['call_service', 'execute_script', 'fire_event', 'lovelace/config/save', 'config/entity_registry/update', 'config/area_registry/create', 'config/device_registry/remove', 'recorder/import_statistics', 'energy/save_prefs', ''].forEach((t) => assert.ok(!c.f({ type: t }), t));
  assert.ok(!c.f(null));
});
test('yalnız ekranda denerken ayrıntı penceresi, kilit, alarm ve mama kaydı gerçeğe dokunmaz', () => {
  assert.ok(/sim = !!cf\.demo && cf\.dene !== 'ev'/.test(P)); const i = P.indexOf('STORE.feed('); assert.ok(i > 0 && /dnYok\(\)/.test(P.slice(i - 400, i)));
});
test('panoda aynı kutuya aynı cihaz ikinci kez konmaz; senaryo ve ışık efekti de sayılır', () => {
  const c = { lpLecKind: (x) => { const s = x.action.service || ''; return s.indexOf('lec.') === 0 ? s.slice(4) : null; }, Date: Date }; vm.createContext(c);
  const o = new (vm.runInContext('(class {' + metot(R, '_yerKoy') + metot(H, '_cVar') + '})', c))();
  const S = { id: 's1', entities: ['light.a', { entity: 'switch.b' }, { action: { service: 'scene.turn_on', target: 'scene.c' } }, { action: { service: 'lec.play', data: { room: 'r', effect: 'e' } } }] };
  let soz = []; Object.assign(o, { _yer: { }, _yerSecs: () => [S], _yerCiz() {}, _yerBar() {}, _toast: (t) => soz.push(t), _y: (k) => k, _work: () => [], _curTab: () => null });
  ['light.a', 'switch.b', 'scene.c', 'lec:r:e'].forEach((pk) => { o._yer = {}; o._yerKoy({ pk: pk, ad: 'X' }, { sec: 's1' }); assert.strictEqual(o._yer, null, pk); });
  assert.strictEqual(soz.join(), 'yerVar,yerVar,yerVar,yerVar'); assert.strictEqual(S.entities.length, 4);
});
test('yönetim metinleri iki dilde aynı anahtarları taşır', () => {
  ['yerVar', 'yerYuk', 'cBos', 'dnLec', 'dnYok'].forEach((k) => assert.strictEqual(Y.split(k + ': ').length, 3, k));
});
test('örnek resimlerde sabit tarih yok: son çalışan senaryo her zaman canlı görünür', () => {
  assert.ok(!/'20\d\d-\d\d-\d\dT/.test(rd('src/bilgi.js')));
  const c = { LHD_MN: { home: {} }, lhdDemoHome: () => ({}), lhdDemoHass: () => ({ states: { 'scene.a': { entity_id: 'scene.a', state: 'off', attributes: {} } } }), Date: Date }; vm.createContext(c);
  const M = rd('src/mini.js'), i = M.indexOf('function lhdMnHass('), f = vm.runInContext(M.slice(i, M.indexOf('\n}', i) + 2) + ';lhdMnHass', c);
  const n = Date.now() - Date.parse(f({}, 'tr', { st: { 'scene.a': ['@az'] } }).states['scene.a'].state); assert.ok(n > 0 && n < 36e5);
});
test('cihaz listesinde "Panoda" yazısı canlı durumla ezilmez; pano Home Assistant\'tan ayrı dildeyse durum panonun dilinde', () => {
  assert.ok(/closest\('\.dis, \.var'\)/.test(H));
  const o = new (vm.runInContext('(class {' + metot(H, '_cDurum') + '})', vm.createContext({ String: String })))();
  const Y2 = { tr: { cAcik: 'Açık', cKap: 'Kapalı' }, en: { cAcik: 'On', cKap: 'Off' } }; o._y = (k) => Y2[o._lang][k];
  o._hass = { locale: { language: 'en' }, formatEntityState: (S) => ({ on: 'On', off: 'Off', closed: 'Closed' })[S.state] + '*', states: { 'light.a': { state: 'off', attributes: {} }, 'cover.a': { state: 'closed', attributes: {} }, 'binary_sensor.h': { state: 'on', attributes: { device_class: 'motion' } }, 'binary_sensor.k': { state: 'on', attributes: { device_class: 'door' } } } };
  o._lang = 'tr'; assert.strictEqual(['light.a', 'cover.a', 'binary_sensor.k', 'binary_sensor.h'].map((i) => o._cDurum(i)).join(), 'Kapalı,Kapalı,Açık,On*');
  o._lang = 'en'; assert.strictEqual(o._cDurum('light.a'), 'Off*');   // aynı dil: Home Assistant'ın yazısı
  o._hass.locale.language = 'tr'; assert.strictEqual(o._cDurum('cover.a'), 'Closed');
  const B = rd('custom_components/lemur_home_dashboard/frontend/lemur-home-dashboard.js'); assert.ok(/own==='tr'\|\|own==='en'/.test(B.replace(/\s/g, '')));
});
