// Ekran denetimi (v0.38): dar kolonda canlı kartlar
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const R = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const PC = R('src/panel-card.js'), CSS = R('src/base.css');
const method = (n) => { const i = PC.indexOf('\n  ' + n + '('), j = PC.indexOf('\n  }\n', i); assert.ok(i > 0 && j > i, n); return PC.slice(i + 1, j + 4); };
test('canlı kartlar: dar kart işaretlenir, sığmayan değer adın altına iner, geniş karta dönünce izler silinir', () => {
  const C = vm.runInNewContext('(class {' + method('_cvFit') + '})'), at = {};
  const mk = (w, over) => { const A = {}, b = { scrollWidth: 50, clientWidth: 50 }, c = { get scrollWidth() { return over && !('data-st' in A) ? 400 : 100; }, clientWidth: 100, querySelector: () => b };
    return { A: A, offsetWidth: w, classList: { contains: () => true }, querySelector: () => c, getAttribute: (k) => (k in A ? A[k] : null), hasAttribute: (k) => k in A, setAttribute: (k, v) => { A[k] = v; }, removeAttribute: (k) => { delete A[k]; } }; };
  const o = new C(), a = mk(225, true), b = mk(340), c = mk(370, true), g = mk(0, true); g.A['data-n'] = '1'; o._clrs = [b]; o._cvs = [a, c, g];
  o._cvFit(); assert.equal(a.A['data-n'], '2'); assert.ok('data-st' in a.A); assert.equal(b.A['data-n'], '1'); assert.ok(!('data-st' in b.A)); assert.ok(!('data-n' in c.A) && 'data-st' in c.A);
  assert.equal(g.A['data-n'], '1');   // kapalı grupta ölçülemeyen kart eski halinde kalır
  o._cvFit(); assert.ok('data-st' in a.A);   // ikinci ölçüm sonucu değiştirmez
  a.offsetWidth = 380; o._cvFit(); assert.ok(!('data-n' in a.A));
});
test('canlı kartlar: seçenek satırında yazı kısalmaz, satır yana kayar', () => {
  assert.match(CSS, /\.cvm\.op \{ overflow-x: auto;/); assert.match(CSS, /\.clv \.cvm\.op \.cvb \{ flex: 1 0 auto;/);
});
test('iki satır yazılı küçük karo: yazının altında koyu zemin', () => { assert.match(CSS, /\.scn-s\.sc2\.sno1 \.scnb::after \{ height: 66px;/); });
test('canlı enerji halkası: ev çizimi küçük halkada küçülür ya da çizilmez, telefonda eşik düşük', () => {
  const C = vm.runInNewContext('(class {' + method('_enHsFit') + '})'), f = (R) => new C()._enHsFit(R);
  const mk = (w, h, ph) => { const C = {}; return { C: C, classList: { toggle: (k, v) => { C[k] = v; } }, closest: (q) => (q === '.enhalo' ? { offsetWidth: w, offsetHeight: h } : ph ? {} : null) }; };
  const L = [mk(500, 160), mk(400, 260), mk(500, 460), mk(300, 210, true)]; f({ querySelectorAll: () => L });
  assert.deepEqual(L.map((x) => [x.C.no, x.C.sm]), [[true, true], [false, true], [false, false], [false, false]]);
});
test('telefon: "kutuyu doldur" açıkken canlı kartlar alt alta kalır; değer karosunda ad ile değer üst üste binmez', () => {
  assert.match(CSS, /\.phone \.box > \.clr\.clv \{ flex: 0 0 100%; height: 138px;/);
  assert.ok(CSS.indexOf('.phone .box > .clr.clv {') > CSS.indexOf('.box.fill > .clr.clv {'));   // aynı ağırlıkta sonra gelen geçerli
  assert.match(CSS, /\.phone \.tile\.scn-s\.sc2 > \.nm \{ bottom: 2\dpx;/);
});
test('perde penceresi: karoda elle seçilen çizim pencerede de aynı tür ve yönde; öğedeki "cover" önce gelir', () => {
  const src = R('src/coverpop.js'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j + b.length); };
  const F = vm.runInNewContext(cut('const LP_COV_STYLES', ';') + 'const LP_COV_F={topen:16,tclose:32,tpos:128};' + cut('const LP_COV_SCN', ' : null);') + cut('function lpCovStyle', '\n}\n') + cut('function lpCovDir', '\n}\n') + '({ s: lpCovStyle, d: lpCovDir })');
  const st = { attributes: { device_class: 'curtain' } }, q = (it) => { const s = F.s(st, it); return s + ':' + F.d(s, it); };
  assert.equal(q({}), 'center:l'); assert.equal(q({ scene: 'stor' }), 'shade:l'); assert.equal(q({ scene: 'jaluzi' }), 'blind:l'); assert.equal(q({ scene: 'dikeystorsag' }), 'vert:r'); assert.equal(q({ scene: 'perdesag' }), 'side:r');
  assert.equal(q({ scene: 'perdesag', cover_dir: 'l' }), 'side:l'); assert.equal(q({ scene: 'jaluzi', cover: 'side' }), 'side:l'); assert.equal(q({ scene: 'constructor' }), 'center:l');
});
test('kart penceresi (kamera, klima, onay) açılırken arkadaki pano durur, kapanınca devam eder', () => {
  const s = R('src/cardpop.js'), c = s.indexOf('  close(fromNav) {'); assert.ok(s.indexOf('lpPauseUnder(true)') > 0 && s.indexOf('lpPauseUnder(true)') < c && s.indexOf('lpPauseUnder(false)', c) > c);
});
