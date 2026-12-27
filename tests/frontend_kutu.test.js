// öğe girdiği kutunun şeklini alır (src/kutu.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '../src/' + f), 'utf8');
const D = rd('defaults.js'), P = rd('panel-card.js'), fn = (s, h) => { const a = s.indexOf(h); assert.ok(a >= 0, h); return s.slice(a, s.indexOf('\n}\n', a) + 2); };
const c = { esc: String }; vm.createContext(c);
vm.runInContext(/const LHD_VALUE_DOMAINS = [^;]*;/.exec(D)[0] + '\n' + fn(D, 'function lhdKind(') + '\n' + fn(P, 'function lpSpan(') + '\n' + rd('kutu.js') + '\nthis.U=lhdUydur;this.S=lhdSekil;this.T=lhdKutuTip;this.B=lhdGozBoy;this.G=lpGoz;this.A=lhdEnAz;', c);
const J = (x) => JSON.parse(JSON.stringify(x)), box = (type, e) => ({ type: type, entities: e || [] });
const isik = box('lights', ['light.a', 'light.b']), sen = box('scenes', [{ name: 'x', action: null }, 'script.a']), kon = box('climate', ['climate.a', 'vacuum.a']);
const HER = ['light.z', 'switch.z', 'cover.z', 'script.z', 'climate.z', 'vacuum.z', 'media_player.z', 'sensor.z', 'binary_sensor.z', 'camera.z', { pet: 'p' }, { energy: 'week' }, { card: { type: 'markdown' } }, { name: 'boş', icon: 'mdi:a' }, { name: 'd', action: { service: 'a.b' } }];
test('ışık kutusuna giren her şey karo olur', () => HER.forEach((x) => assert.strictEqual(c.S(c.U(x, isik)), 'karo', JSON.stringify(x))));
test('senaryo kutusuna giren cihaz düğme olur; büyük kartlar kendi boyunda kalır', () => HER.forEach((x) => { const k = c.S(c.U(x, sen)); assert.ok(typeof x === 'string' && x !== 'camera.z' || x.name ? k === 'dugme' : k === 'kart' || k === 'kamera', JSON.stringify(x) + k); }));
test('kontrol kutusunda klima kart kalır, sayısal değer hâle kartı, ışık düğme olur', () => {
  assert.strictEqual(c.U('climate.z', kon), 'climate.z'); assert.strictEqual(J(c.U('sensor.z', kon)).look, 'halo'); assert.strictEqual(J(c.U('light.z', kon)).look, 'button');
});
test('gidip dönen öğe eski haline gelir, adı ve eylemi kalır', () => {
  ['light.z', 'climate.z', 'vacuum.z', 'media_player.z'].forEach((x) => { const ev = x === 'light.z' ? isik : kon; assert.deepStrictEqual(J(c.U(c.U(x, sen), ev)), x); });
  const s = { name: 'Film', icon: 'mdi:a', color: '#fff', action: { service: 'a.b' } }; assert.deepStrictEqual(J(c.U(c.U(s, isik), sen)), s); assert.strictEqual(s.look, undefined, 'asıl nesne değişmez');
});
test('tek satırlık HA kartı iki göz, ötekiler dört göz kaplar; dar kutuya büyük kart girmez', () => {
  assert.strictEqual(J(c.U({ card: { type: 'tile' } }, isik)).size, '2x1'); assert.strictEqual(J(c.U({ card: { type: 'markdown' } }, isik)).size, '2x2');
  assert.ok(c.A({ energy: 'week' }) > 150 && c.A({ card: { type: 'custom:lemur-hd-light-card' } }) > 230); ['light.a', 'sensor.a', 'script.a', { entity: 'climate.a', look: 'tile' }, { entity: 'climate.a', look: 'button' }].forEach((x) => assert.strictEqual(c.A(x), 0));
  assert.strictEqual(J(c.U('climate.z', kon, undefined, 180)).look, 'button', 'dar sütunda klima düğme olur');
});
test('şekli uyan öğeye dokunulmaz', () => { const x = { entity: 'light.z', size: '2x2', color: '#fff' }; assert.strictEqual(c.U(x, isik), x); const h = { subtitle: 'ARA' }; assert.strictEqual(c.U(h, isik), h); });
test('kutunun şekli çoğunluktur; boşsa türü', () => {
  assert.strictEqual(c.T(box('free')), 'karo'); assert.strictEqual(c.T(box('scenes')), 'dugme'); assert.strictEqual(c.T(box('free', ['script.a', 'script.b', 'light.a'])), 'dugme'); assert.strictEqual(c.T(box('lights', ['light.a', 'script.a'])), 'karo');
});
test('büyük kart dar gözde kesilmez, ızgaradan taşmaz', () => {
  assert.strictEqual(c.B({ entity: 'climate.a', size: '2x1' }, 5, 125), '2x1'); assert.strictEqual(c.B({ entity: 'climate.a', size: '2x1' }, 3, 118), 'row'); assert.strictEqual(c.B({ energy: 'week', size: '2x2' }, 2, 100), '2x2');
  assert.strictEqual(c.B({ entity: 'climate.a', size: '3x2' }, 6, 130), '3x1', 'ince kart iki göz yüksekliğe çıkmaz');
  assert.strictEqual(c.G('<div class="emb" data-x="1">a</div>', 'grid-column:span 2;'), '<div class="gcel emb" data-x="1" style="grid-column:span 2;">a</div>');
  assert.strictEqual(c.G('<div class="a" style="b:c">', 'd:e;'), '<div class="gcel a" style="d:e;b:c">');
});
