// 0.36.0'dan 0.38'e geçiş denetimi. Çalıştır: node --test tests/frontend_gecis038.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const R = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('telefonda ikinci satırlı küçük sahne karosunda ad, alt yazının üstüne binmez', () => {
  const c = R('src/base.css'), a = c.indexOf('.phone .tile.scn-s > .nm { bottom: 6px; }'), m = /\.phone \.tile\.scn-s\.sc2 > \.nm \{ bottom: (\d+)px; \}/.exec(c);
  assert.ok(a > 0 && m && m.index > a, 'ikinci satır kuralı sonra gelir');
  assert.ok(+m[1] >= 8 + 13, 'alt yazı: 8 px aşağıda, 13 px yüksek');
});

test('sayı olmayan tuval genişliği ya da karo sayısı panoyu dondurmaz', () => {
  const vm = require('vm'), s = R('src/panel-card.js'), a = s.indexOf('function lpGridRows('), b = s.indexOf('\n}', a) + 2;
  const c = vm.createContext({ lpSpan: (it, n) => [Math.min(it.w || 1, n), 1] });
  vm.runInContext(s.slice(a, b) + '\nthis.f = lpGridRows;', c);
  const run = (n) => { c.n = n; return vm.runInContext('f([{}, { w: 2 }, {}], n)', c, { timeout: 2000 }); };
  assert.equal(run(NaN), 3); assert.equal(run(undefined), 3); assert.equal(run(0), 3); assert.equal(run(2), 2); assert.equal(run(4), 1);
  assert.match(s, /const cw = \+\(lpSettings\(\)\.canvas \|\| \{\}\)\.width \|\| 1280;/);
});

test('canlı enerji kartının sınıfı hâledeki düzey yazısının biçimini almaz', () => {
  const c = R('src/base.css');
  assert.ok(!/^\.enlv \{/m.test(c)); assert.match(c, /^\.enin \.enlv \{ font-size: 14px;/m);   // .enlv: kartın kutusu da (scenes6.js lpEnDress)
});

test('canlı enerji kartında arka plandaki grafik Standart\'taki gibi karonun kenarlarına dayanır', () => {
  const c = R('src/base.css'); assert.match(c, /\.encat\.bgc > \.esp \{ position: absolute;/);
  assert.ok(!/\.enlv \.encat (?:> )?(?:\.esp|svg)\b[^{]*\{[^}]*position: relative/.test(c), 'aynı ağırlıkta sonraki kural konumu bozmasın');
});
