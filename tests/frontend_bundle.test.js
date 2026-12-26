// Derlenmiş paket sözdizimi açısından geçerli olmalı (bir yazıdaki kaçmamış kesme işareti bütün paneli boş bırakır). Çalıştır: node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const FE = path.join(__dirname, '../custom_components/lemur_home_dashboard/frontend/');
const rd = (n) => fs.readFileSync(FE + n, 'utf8');
test('the built bundles parse', () => {
  ['lemur-home-dashboard.js', 'lemur-home-dashboard-admin.js'].forEach((n) => assert.doesNotThrow(() => new vm.Script(rd(n)), n));
});
test('tablet dosyasında yönetim paneli yok; yönetimin istediği her ad veriliyor', () => {
  const m = rd('lemur-home-dashboard.js'), a = rd('lemur-home-dashboard-admin.js');
  assert.ok(!/class LemurHomeDashboardAdmin extends/.test(m) && /class LemurHomeDashboardAdmin extends/.test(a));
  assert.ok(!/LHD_GUIDE|LHD_CHANGES|ADMIN_CSS/.test(m));
  const names = (x) => x.split(',').map((s) => s.trim()).sort().join();
  assert.strictEqual(names(m.match(/lpCore=\(\)=>\(\{([^}]*)\}\)/)[1]), names(a.match(/boot:\(core\)=>\{const ?\{([^}]*)\}=core/)[1]));
  assert.ok(m.length < 1250000, 'tablete inen dosya büyüdü: ' + m.length);
});
test('jstok: yorum ve girinti atılır, yazılar, şablonlar ve düzenli ifadeler değişmez', () => {
  const src = "/* a */ const a = 'x // y', b = `p ${ `q /* ${1 + 2} */` } //r`;  // son\n  const r = /[/]\\/\\*/g, d = 8 / 2 / 1;\nlet i = 1; i = i + +i\nconst s = i - -i; [a, b, r.source, d, i, s, 'a/*b*/c'.length].join('|')";
  const out = require('child_process').execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-c', 'import sys;sys.path.insert(0,sys.argv[1]);import jstok;sys.stdout.reconfigure(encoding="utf-8");sys.stdout.write(jstok.strip(jstok.tokens(sys.argv[2])))', path.join(__dirname, '..'), src], { encoding: 'utf8' });
  assert.ok(!/son|\/\* a/.test(out)); assert.strictEqual(vm.runInNewContext(out), vm.runInNewContext(src));
});
