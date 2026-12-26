// Değeri öne alınmış değer kartı: köşedeki yayın doluluğu
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const S6 = fs.readFileSync(path.join(__dirname, '..', 'src/scenes6.js'), 'utf8'), i = S6.indexOf('const lpHms ='), j = S6.indexOf('function lpScnVal(');
const C = {}; vm.createContext(C); vm.runInContext(S6.slice(i, j) + ';this.f=lpCvPart;this.t=lpCvTimer;this.h=lpHms', C);
const st = (s, a) => ({ state: s, attributes: a || {} }), now = Date.parse('2026-12-26T10:00:00Z');
const it = { tap: { service: 'timer.start', target: 'timer.yem', data: { duration: '24:00:00' } } };
test('yay sayaçta kalan süreyi gösterir', () => {
  const tm = (s, a) => ({ 'timer.yem': st(s, Object.assign({ duration: '24:00:00' }, a)) });
  assert.equal(C.f(st('12 sa'), it, tm('active', { finishes_at: '2026-12-26T22:00:00Z' }), now), 0.5);
  assert.equal(C.f(st('x'), it, tm('active', { finishes_at: '2026-12-26T09:00:00Z' }), now), 0);
  assert.equal(C.f(st('x'), it, tm('paused', { remaining: '6:00:00' }), now), 0.25);
  assert.equal(C.f(st('x'), it, tm('idle'), now), 0);
  assert.equal(C.f(st('x'), it, {}, now), 1);   // sayaç yoksa dolu
  assert.equal(C.h('1 day, 0:00:00'), 86400);
});
test('yay: yüzde değeri, kapalı ve uyarı durumu; sayaç kimliği her yazılıştan okunur', () => {
  assert.equal(C.f(st('40', { unit_of_measurement: '%' }), {}, {}, now), 0.4);
  assert.equal(C.f(st('Açık'), {}, {}, now), 1); assert.equal(C.f(st('Kapalı'), { _frame: '#f00' }, {}, now), 0);
  assert.equal(C.f(st('unavailable'), {}, {}, now), 0); assert.equal(C.f(null, {}, {}, now), 0);
  assert.equal(C.t({ tap: { service: 'timer.start', target: { entity_id: ['timer.a'] } } }), 'timer.a');
  assert.equal(C.t({ tap: { action: 'perform-action', perform_action: 'timer.start', target: { entity_id: 'timer.b' }, data: { duration: '24:00:00' } } }), 'timer.b');
  assert.equal(C.t({ tap: { service: 'timer.start', data: { entity_id: 'timer.c' } } }), 'timer.c');
  assert.equal(C.t({ tap: { service: 'switch.toggle', target: 'switch.a' } }), ''); assert.equal(C.t({ tap: 'more-info' }), '');
});
test('telefonda köşe yaylı kartlar alt alta, tam genişlikte', () => {
  const CSS = fs.readFileSync(path.join(__dirname, '..', 'src/base.css'), 'utf8');
  assert.match(CSS, /\.phone \.box\.fill > \.clr\.clv\.cvw \{ flex: 0 0 100%;/); assert.ok(CSS.indexOf('.phone .box.fill > .clr.clv.cvw {') > CSS.indexOf('\n.box.fill > .clr.clv.cvw {'));
});
