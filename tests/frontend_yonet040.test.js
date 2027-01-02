// Yeni yönetim paneli (src/yonet.js): ayarlar admin.js'te kalır, burada yalnız satırlara dağıtılır. Hiçbir ayar kaybolmasın diye:
// tanınmayan ayar "Diğer" satırına düşer, kaydeden kod tektir, Basit / Gelişmiş ayrımı kalkmıştır.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const Y = rd('src/yonet.js'), A = rd('src/admin.js'), B = rd('build.py');

test('paketteki panel yeni panel; admin.js sınıfından türer', () => {
  assert.ok(/"admin\.js", "resim\.js", "mini\.js", "bilgi\.js", "yonet\.js", "yer\.js", "cihaz\.js", "dene\.js", "duvaryon\.js"\)/.test(B) && /return LemurHomeDashboardYonet;/.test(B));
  assert.ok(/class LemurHomeDashboardYonet extends LemurHomeDashboardAdmin/.test(Y));
  assert.ok(/_adv\(\) \{ return true; \}/.test(Y));
});

test('admin.js ayar pencerelerindeki her ayar özniteliği tanınıyor ya da bilinerek dışarıda', () => {
  const fn = (n) => { const i = A.indexOf('\n  ' + n + '('); assert.ok(i > 0, n); const j = A.indexOf('\n  }\n', i); return A.slice(i, j); };
  const src = ['_modalHtml', '_imHtml', '_secEditor', '_secBoxHtml', '_rpanelHtml', '_tabSensorsHtml', '_tabArHtml', '_lightPopRows', '_headerRows', '_bbRows', '_navRows', '_wallsHtml', '_updRow', '_phLookHtml', '_secEditorPh', '_profOverridesHtml'].map(fn).join('\n');
  const used = Array.from(new Set((src.match(/data-[a-z]+(?==|"| |>)/g) || [])));
  const L = JSON.parse('[' + /const LHD_YATTR = \[([\s\S]*?)\];/.exec(Y)[1].replace(/'/g, '"') + ']');
  // pencere ve liste öznitelikleri: ayar değil ya da yanındaki ayarla aynı parçada durur
  const other = ['data-ovl', 'data-sh', 'data-sjump', 'data-val', 'data-v', 'data-q', 'data-pf', 'data-iq', 'data-icset', 'data-ak', 'data-akpick', 'data-akurl', 'data-di', 'data-dl', 'data-handle', 'data-if', 'data-im', 'data-del', 'data-advon', 'data-imscadd', 'data-ip', 'data-lpkdel', 'data-lpcpick', 'data-lpchex', 'data-lpcdel', 'data-wldel', 'data-updno', 'data-phlk', 'data-phgdel', 'data-prof', 'data-profreset'];
  assert.deepStrictEqual(used.filter((x) => L.indexOf(x) < 0 && other.indexOf(x) < 0), []);
});

test('bilinmeyen ayar atılmaz, Diğer satırına düşer', () => {
  assert.ok(/return SH\[sh\] \|\| 'diger';/.test(Y) && /return a \? 'diger' : undefined;/.test(Y) && (Y.match(/a \? 'diger' :/g) || []).length >= 4);
  assert.ok(/this\._row\('ayar', 'diger', '', j\('diger'\)\)/.test(Y));
  // satırlara ayrılan her ayar grubu bir satırda çiziliyor
  const set = Y.slice(Y.indexOf('  _ySet() {'), Y.indexOf('  _seg(path')), kat = Y.slice(Y.indexOf('  _katHtml('), Y.indexOf('  _linkedHtml('));
  Array.from(new Set(set.match(/return '([a-z]+)'/g).map((x) => x.slice(8, -1)).concat(['duvar', 'efekt', 'yardim', 'yedek', 'guncel', 'tablet']))).forEach((k) => assert.ok(kat.indexOf("j('" + k + "')") > 0 || (k === 'stil' && kat.indexOf("j('stil')") > 0), k));
  const item = Y.slice(Y.indexOf('  _yItem('), Y.indexOf('  _yArea(')), order = JSON.parse(/const order = (\[[^\]]+\])/.exec(item)[1].replace(/'/g, '"'));
  Array.from(new Set(item.slice(0, item.indexOf('const G = ')).match(/return '([a-z]+)'/g).map((x) => x.slice(8, -1)))).concat(['ad', 'sensor', 'diger']).forEach((k) => assert.ok(order.indexOf(k) >= 0, k));
});

test('yazılarda sekme / bölüm yerine oda / kutu; iki dil aynı anahtarlarda', () => {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(Y.slice(Y.indexOf('const YT = {'), Y.indexOf('const LHD_KAT = [')).replace(/^const /gm, 'var '), ctx);
  assert.deepStrictEqual(Object.keys(ctx.YT.tr).sort(), Object.keys(ctx.YT.en).sort());
  const w = (l, s) => ctx.LHD_YW[l].reduce((x, r) => x.replace(r[0], r[1]), s);
  assert.strictEqual(w('tr', 'Bu bölümde eklenir; Bölümler, sekmenin adı, sekmeyi, kolonun sağı, iklim bölümünde'), 'Bu kutuda eklenir; Kutular, odanın adı, odayı, sütunun sağı, iklim kutusunda');
  assert.strictEqual(w('en', 'Every tab and section; Tabs, sections, tablet'), 'Every room and box; Rooms, boxes, tablet');
});

test('öğe ayarı hemen kaydedilir, yarım kalan kaydedilmez, geri al açık', () => {
  assert.ok(/try \{ it = this\._imBuild\(M, true\); \} catch \(e\) \{ M\.err = e\.message; return; \}/.test(Y));
  assert.ok(/it = lhdImKeep\(M\.raw, it0, it\);/.test(Y) && /this\._imPut\(M, it, true\);/.test(Y));
  assert.ok(/_keyLock\(\) \{ return !!this\._dn \|\| this\._winOpen\(\) \|\| \(this\._im && this\._im\.isNew\); \}/.test(Y));
});

test('yeni kodda ?. ve ?? yok (ES2017)', () => { [Y, rd('src/resim.js'), rd('src/bilgi.js'), rd('src/mini.js')].forEach((s) => assert.ok(!/\?\?|\?\.[a-zA-Z_[(]/.test(s.replace(/'(?:[^'\\]|\\.)*'/g, "''")))); });

test('köşedeki i ve seçenek resimleri: iki dilde de var, eşleme olmayan resme gitmez, resimler panonun kendi kartından', () => {
  const c = { lhdMini: (o) => { assert.ok(o.W > 0 && o.H > 0 && o.t.length && o.t[0].sections, 'tarif'); return '<lhd-mini s="' + JSON.stringify(o) + '"></lhd-mini>'; }, lpIcon: (x) => { assert.ok(/^(mdi|lhd):[a-z0-9-]+$/.test(x), x); return '<i>' + x + '</i>'; }, esc: (x) => String(x) }; vm.createContext(c); vm.runInContext(rd('src/bilgi.js') + ';this.B = LHD_BI;', c);
  const K = Array.from(c.B('*', true)); assert.ok(K.length > 150);
  K.forEach((k) => [true, false].forEach((tr) => { const F = c.B(k, tr); assert.ok(F.length >= 1 && F.length <= 6, k); F.forEach((f) => { assert.ok(f[0].length <= 60, k + ' ' + f[0]); assert.ok(f[1] && !/NaN|undefined|\[object/.test(f[1]), k + ' ' + f[1]); if (!tr && k !== 'language') assert.ok(!/[ğüşıöçĞÜŞİÖÇ]/.test(f[0] + f[1]), k + ' ' + f[0] + f[1]); }); }));
  assert.strictEqual(c.B('yok', true), null); assert.strictEqual(c.B('constructor', true), null);
  const o = {}; vm.createContext(o); vm.runInContext(Y.slice(Y.indexOf('const LHD_YBA = {'), Y.indexOf('let lhdYBs')).replace(/^const /gm, 'var '), o);
  [o.LHD_YBA, o.LHD_YBR].forEach((M) => Object.keys(M).forEach((k) => assert.ok(K.indexOf(M[k]) >= 0, k + ' → ' + M[k])));
  const mn = JSON.parse('[' + /const LHD_YMN = \[([^\]]*)\]/.exec(Y)[1].replace(/'/g, '"') + ']'); mn.forEach((k) => assert.ok(K.indexOf(k) >= 0 && c.B(k, true).filter((f) => f[2] !== undefined).length > 1, k));
});
