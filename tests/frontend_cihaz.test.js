// Cihaz ekle listesi (src/cihaz.js), Kart ekle listesi ve panoda oda sırası
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), C = rd('src/cihaz.js'), Y = rd('src/yonet.js'), P = rd('src/panel-card.js');
const ctx = () => { const c = { LemurHomeDashboardYonet: function () {}, lhdFold: (x) => String(x || '').toLocaleLowerCase('tr'), lpEnIsVal: (x) => x.indexOf('sensor.lhd_en') === 0 }; vm.createContext(c); vm.runInContext(C + ';this.X = LemurHomeDashboardYonet.prototype; this.T = LHD_CT;', c); return c; };
const st = (state, dc) => ({ state: state, attributes: dc ? { device_class: dc } : {} });

test('her cihaz bir türe girer', () => {
  const c = ctx(), S = { 'light.a': st('on'), 'switch.a': st('on'), 'cover.a': st('open'), 'climate.a': st('heat'), 'fan.a': st('on'), 'lock.a': st('locked'), 'binary_sensor.k': st('off', 'door'), 'binary_sensor.b': st('off', 'battery'), 'sensor.t': st('21', 'temperature'), 'sensor.w': st('5', 'power'), 'sensor.x': st('a'), 'scene.a': st(''), 'automation.a': st('on'), 'media_player.a': st('off'), 'vacuum.a': st('docked'), 'camera.a': st('idle'), 'timer.a': st('idle'), 'sensor.lhd_en_x': st('1') };
  const o = Object.create(c.X); o._hass = { states: S }; const r = {}; Object.keys(S).forEach((k) => { r[k] = o._cTur(k); assert.ok(c.T[r[k]], k); });
  assert.strictEqual(Object.keys(S).map((k) => r[k]).join(), 'isik,priz,perde,iklim,iklim,kapi,kapi,diger,isi,enerji,diger,senaryo,senaryo,medya,supurge,kamera,diger,enerji');
});
test('çok parçalı cihaz tek satırda toplanır, üç parçaya kadar ayrı durur', () => {
  const c = ctx(), o = Object.create(c.X); o._lang = 'tr'; const x = (id, ad, dv, dad, yok) => ({ id: id, ad: ad, dv: dv, dad: dad, yok: !!yok });
  const S = [10, 2, 1, 3].map((n) => x('light.s' + n, 'Şerit Bölüt ' + n, 'd1', 'Şerit')), A = x('light.s', 'Şerit', 'd1', 'Şerit');
  let G = o._cTopla(S.concat([A, x('light.e1', 'Esp Sol', 'd2', 'Esp'), x('light.e2', 'Esp Sağ', 'd2', 'Esp'), x('light.y', 'Avize', '', '', true)]));
  assert.strictEqual(Array.from(G).map((g) => g.x.ad + ':' + g.alt.length).join(), 'Esp Sağ:0,Esp Sol:0,Şerit:4,Avize:0');   // ulaşılamayan sonda
  assert.strictEqual(Array.from(G[2].alt).map((q) => q.ad.slice(-2).trim()).join(), '1,2,3,10');   // sayılar sırayla
  G = o._cTopla(S, { d1: 1 }); assert.ok(G.length === 1 && G[0].grup === 'Şerit' && G[0].pn && G[0].alt.length === 4);   // asıl ışık panodaysa bölütler dağılmaz
  G = o._cTopla([1, 2, 3, 4].map((n) => x('sensor.y' + n, 'Yazıcı Değer ' + n, 'd3', 'Yazıcı'))); assert.ok(G.length === 1 && G[0].grup === 'Yazıcı');
});
test('enerji kartları ayrı satırda; kart listesinde panonun ve Home Assistant\'ın kartları açıkta', () => {
  assert.ok(/ekle: \[\['c_pano', \['cihaz', 'kutu', 'kart', 'enkart'\]\]/.test(Y) && /box: \[\['c_ic', \['ekle', 'kart', 'enkart', 'icinde'\]\]/.test(Y));
  const a = Y.slice(Y.indexOf('  _yCards() {'), Y.indexOf('  _yEnCards() {')); assert.ok(!/addenergy/.test(a) && /x\.g === 'ha'/.test(a) && /x\.g === 'halo'/.test(a) && /x\.g === 'custom'/.test(a) && /data-cpyaml/.test(a));
});
test('oda düğmesi panoda sürüklenir: görünmeyen odalar yerinde kalır, telefonda yalnız telefon sırası değişir', () => {
  assert.ok(/lpFire\(this, 'lhd-navorder', \{ ids: navIds \}\)/.test(P) && /addEventListener\('lhd-navorder'/.test(Y));
  const i = Y.indexOf('  _yNavSira(ids) {'), src = Y.slice(i, Y.indexOf('\n  }', i) + 4), c = { lhdOrderBy: (T, o) => (o ? T.slice().sort((a, b) => o.indexOf(a.id) - o.indexOf(b.id)) : T.slice()) }; vm.createContext(c);
  const N = vm.runInContext('(class { ' + src + ' })', c).prototype._yNavSira, W = () => ['a', 'b', 'c', 'd'].map((id) => ({ id: id }));
  let T = W(); N.call({ _work: W, _phEd: () => false, _phTabs: () => ({}), _edit: (f) => f(T) }, ['c', 'a', 'd']); assert.strictEqual(T.map((x) => x.id).join(), 'c,b,a,d');
  let p = { tabs: {} }; N.call({ _work: W, _phEd: () => true, _phTabs: () => ({}), _phEdit: (f) => f(p), _edit: () => assert.fail('tablet') }, ['b', 'a', 'c', 'd']); assert.strictEqual(Array.from(p.tabs.order).join(), 'b,a,c,d');
});
test('Dene: komutlar yalnız ekranda işlenir, yazan istek eve gitmez; açılırsa gerçek hass kullanılır', async () => {
  const c = { LemurHomeDashboardYonet: function () {}, LHD_H: null, setTimeout: setTimeout, Promise: Promise }; vm.createContext(c);
  const dm = rd('src/demohome.js'); vm.runInContext(dm.slice(dm.indexOf('function lhdDemoHass(')) + rd('src/dene.js') + ';this.X = LemurHomeDashboardYonet.prototype;', c);
  const git = [], R = { states: { 'light.a': { state: 'off', attributes: {} }, 'switch.b': { state: 'on', attributes: {} }, 'lock.k': { state: 'locked', attributes: {} }, 'scene.s': { state: '', attributes: {} }, 'media_player.m': { state: 'playing', attributes: {} } }, entities: {}, areas: {}, callService: () => git.push('servis'), callWS: (m) => { git.push(m.type); return Promise.resolve(1); }, connection: { sendMessagePromise: (m) => { git.push(m.type); return Promise.resolve(1); } } };
  const o = Object.create(c.X); o._hass = R; o._dn = { g: false }; let h = o._dnHassEv();
  h.callService('light', 'turn_on', { entity_id: 'light.a' }); h.callService('homeassistant', 'toggle', { entity_id: ['switch.b'] }); h.callService('lock', 'unlock', {}, { entity_id: 'lock.k' }); h.callService('media_player', 'media_play_pause', { entity_id: 'media_player.m' }); h.callService('scene', 'turn_on', { entity_id: 'scene.s' });
  h = o._dn.h; assert.strictEqual(['light.a', 'switch.b', 'lock.k', 'media_player.m'].map((x) => h.states[x].state).join(), 'on,off,unlocked,paused'); assert.ok(h.states['scene.s'].state && h.lhdDemo);
  await h.callWS({ type: 'call_service' }); await h.connection.sendMessagePromise({ type: 'lemur_home_dashboard/set' }); assert.strictEqual(git.length, 0); assert.strictEqual(R.states['light.a'].state, 'off');
  await h.connection.sendMessagePromise({ type: 'history/history_during_period' }); assert.strictEqual(git.join(), 'history/history_during_period');
  o._dn = { g: true }; assert.strictEqual(o._dnHassEv(), R);
});
