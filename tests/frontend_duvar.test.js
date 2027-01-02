// Duvar ekranı (src/duvar.js, src/duvaryon.js): sayfalara bölme, cihaza göre pencere, profilin ayarı, iki dil
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), D = rd('src/duvar.js'), Y = rd('src/duvaryon.js'), ST = rd('src/store.js');
const c = vm.createContext({ Math: Math });
const al = (S, a, b) => { const i = S.indexOf(a), j = S.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return S.slice(i, j); };
vm.runInContext('const lhdIsObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);' + al(ST, 'const lpDvId', '\nconst lpDvIs') + al(D, 'const LP_DV_TXT', '// duvar ekranında panonun hangi') + al(D, 'const lpDvMM', '// perde çizimi:') +
  ';this.x = { cfg: lpDvCfg, pages: lpDvPages, runs: lpDvRuns, kind: lpDvKind, kel: lpDvKel, shape: lpDvShape, txt: LP_DV_TXT, k2r: lpDvK2r, h2r: lpDvH2r, r2h: lpDvR2h, css: lpDvCss, grid: LP_DV_GRID };', c);
const X = c.x, L = (...a) => a.map((n) => 'light.l' + n), js = (x) => JSON.parse(JSON.stringify(x));

test('sayfalar: klima bütün satırı kaplar, yarım satırın yanına girmez, hiçbir öğe kaybolmaz', () => {
  assert.deepStrictEqual(js(X.pages(L(1, 2, 3, 4, 5), 4, 'sq').P.map((p) => p.length)), [4, 1]);
  assert.deepStrictEqual(js(X.pages(['light.a', 'climate.k', 'light.b'], 4, 'sq').P), [['light.a', 'climate.k'], ['light.b']]);
  assert.deepStrictEqual(js(X.pages(['climate.a', 'climate.b', { entity: 'climate.c', name: 'C' }], 4, 'sq').P.map((p) => p.length)), [2, 1]);
  ['sq', 'wide', 'tall'].forEach((sh) => [1, 2, 4, 6].forEach((per) => {
    const z = X.grid[sh][per]; assert.strictEqual(z[0] * z[1], per);
    const it = ['light.a', 'climate.b', 'light.c', 'light.d', 'vacuum.e', 'cover.f', 'light.g', 'climate.h'], G = X.pages(it, per, sh);
    assert.deepStrictEqual(js([].concat.apply([], G.P)), it);
    G.P.forEach((p) => assert.ok(X.runs(p, G.c).reduce((n, r) => n + r.n, 0) <= G.r, sh + per));
  }));
});
test('pencere cihazın yapabildiğine göre; ayarlanacak bir şeyi olmayanda açılmaz', () => {
  const k = (id, a) => X.kind({ entity_id: id, attributes: a || {} });
  assert.strictEqual(k('light.a', { supported_color_modes: ['onoff'] }), ''); assert.strictEqual(k('light.a'), ''); assert.strictEqual(k('switch.a'), '');
  assert.strictEqual(k('light.a', { supported_color_modes: ['brightness'] }), 'kis'); assert.strictEqual(k('light.a', { supported_color_modes: ['color_temp'] }), 'beyaz');
  assert.strictEqual(k('light.a', { supported_color_modes: ['color_temp', 'xy'] }), 'renkli'); assert.strictEqual(k('light.a', { supported_color_modes: ['rgbw'] }), 'renkli');
  assert.strictEqual(k('fan.a', { supported_features: 1 }), 'kis'); assert.strictEqual(k('fan.a', { supported_features: 8 }), ''); assert.strictEqual(k('cover.a'), 'perde'); assert.strictEqual(k('climate.a'), 'iklim'); assert.strictEqual(k('sensor.a'), ''); assert.strictEqual(X.kind(null), '');
});
test('beyaz tonu lambanın kendi aralığında; eski mired değerleri de okunur', () => {
  assert.deepStrictEqual(js(X.kel({ min_color_temp_kelvin: 2700, max_color_temp_kelvin: 6500 })), [2700, 6500]); assert.deepStrictEqual(js(X.kel({ min_mireds: 153, max_mireds: 500 })), [2000, 6536]); assert.deepStrictEqual(js(X.kel({})), [2200, 6500]);
  const h = X.r2h(X.h2r(210, 60)); assert.ok(Math.abs(h[0] - 210) < 2 && Math.abs(h[1] - 60) < 2); X.k2r(2700).forEach((v) => assert.ok(v >= 0 && v <= 255));
});
test('profilin duvar ayarı: bozuk değer varsayılana döner, duvar ekranı olmayan profil null', () => {
  assert.strictEqual(X.cfg({ name: 'a' }), null); assert.strictEqual(X.cfg(null), null);
  assert.deepStrictEqual(js(X.cfg({ name: 'a', wall: { per: 5, live: 1, shape: 'x' } })), { name: 'a', per: 4, live: 'all', sleep: true, shape: 'sq', items: [] });
  assert.deepStrictEqual(js(X.cfg({ name: 'a', wall: { per: 6, live: 'off', sleep: false, shape: 'tall' }, tabs: [{ sections: [{ entities: ['light.a', { entity: 'light.b', name: 'B' }, { type: 'sub' }, null] }] }] }).items), ['light.a', { entity: 'light.b', name: 'B' }]);
});
test('ekran biçimi: kare, geniş, dikey', () => { assert.strictEqual(X.shape(480, 480), 'sq'); assert.strictEqual(X.shape(720, 720), 'sq'); assert.strictEqual(X.shape(960, 472), 'wide'); assert.strictEqual(X.shape(1280, 752), 'wide'); assert.strictEqual(X.shape(390, 844), 'tall'); });
test('yazılar iki dilde aynı anahtarları taşır', () => {
  assert.deepStrictEqual(Object.keys(X.txt.tr).sort(), Object.keys(X.txt.en).sort());
  const T = vm.runInNewContext('(' + al(Y, '{\n  tr: { ekran:', '};\n') + '})'); assert.deepStrictEqual(Object.keys(T.tr).sort(), Object.keys(T.en).sort());
});
test('eski tarayıcı: duvar kodunda ?. ve ?? yok, CSS\'te inset yok', () => {
  assert.ok(!/\?\.[a-zA-Z_[(]/.test(D.replace(/\/\/.*$/gm, '')) && !/\?\?/.test(D.replace(/\/\/.*$/gm, ''))); assert.ok(!/[{;]inset:/.test(D));
});
test('küçük ekranda Home Assistant penceresi açılmaz; duvar profili tablet seçicisinde görünmez', () => {
  assert.ok(/hass-more-info', \(e\) => e\.stopPropagation\(\)/.test(D)); assert.ok(/ids = lpProfIds\(d\)\.filter\(\(id\) => !lpDvIs\(d, id\)\)/.test(rd('src/admin.js')));
  assert.ok(/lpDvCfg\(lpProfile\(data, profile\)\)/.test(rd('src/strategy.js')) && /lpDvIs\(d, pid\)|lpDvCfg\(lpProfile\(d, pid\)\)/.test(rd('src/scale.js')));
});
