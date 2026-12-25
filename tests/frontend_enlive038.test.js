// "Bugün" süren saati de sayar: HA'nın saatlik kaydı saat bitince oluşuyor, pano bir saate kadar geriden geliyordu (00:30'da 0).
// Çalıştır: node --test tests/frontend_enlive038.test.js
'use strict';
process.env.TZ = 'Europe/Istanbul';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '../src/energy.js'), 'utf8');
const at = (...a) => new Date(...a).getTime(), D = 86400000;
function env(now) {
  const c = vm.createContext({ window: {}, STORE: { data: {} }, lpSettings: () => ({}), localStorage: { getItem: () => null, setItem() {} }, setTimeout, clearTimeout });
  vm.runInContext('var __N = ' + now + '; var __D = Date; Date = class extends __D { constructor(...a) { if (a.length) super(...a); else super(__N); } static now() { return __N; } };', c);
  vm.runInContext(src + '\nthis.live = lpEnLive;', c);
  return (r, S, ids) => JSON.parse(JSON.stringify(c.live(r, ids || Object.keys(r), S)));
}
const st = (v, u, x) => ({ state: String(v), attributes: Object.assign({ unit_of_measurement: u || 'kWh', state_class: 'total_increasing' }, x) });
const T0 = at(2026, 11, 25), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' ≠ ' + b);

test('süren saat son kayıttan bu yana eklenir; eldeki veri değişmez', () => {
  const r = { a: [{ start: T0 - D, change: 14, state: 14 }, { start: T0, change: 5.09, state: 5.09 }], w: [{ start: T0, change: 1, state: 21 }] }, c = JSON.stringify(r);
  const o = env(at(2026, 11, 25, 4, 38))(r, { a: st(6.05), w: st(21500, 'Wh') });
  near(o.a[1].change, 6.05); assert.equal(o.a[0].change, 14); near(o.w[0].change, 1.5); assert.equal(JSON.stringify(r), c);
});
test('gece yarısından sonra: günün dilimi yokken sayaçtan, sıfırlanan günlük sensörde yeni değer', () => {
  const r = { gun: [{ start: T0 - D, change: 14, state: 14 }], top: [{ start: T0 - D, change: 3, state: 120 }] }, S = { gun: st(0.4, 'kWh', { state_class: 'total', last_reset: 'x' }), top: st(120.7) };
  const o = env(at(2026, 11, 25, 0, 35))(r, S);
  assert.deepEqual(o.gun[1], { start: T0, change: 0.4, state: 0.4 }); assert.equal(o.top[1].start, T0); near(o.top[1].change, 0.7);
  assert.deepEqual(env(at(2026, 11, 25, 0, 5))(r, S), r);   // dünün son saati henüz yazılmadı: bugüne sayılmaz
});
test('bozuk ve belirsiz değerler eklenmez', () => {
  const r = { a: [{ start: T0, change: 2, state: 100 }] }, f = env(at(2026, 11, 25, 12, 30));
  [st('unavailable'), st(99999), st(99.5), st(0), st(30.2), st(101, 'GJ'), undefined, st(0.3, 'kWh', { state_class: 'total' })].forEach((x) => assert.deepEqual(f(r, { a: x }), r));
  assert.deepEqual(f({ a: [{ start: T0, change: 2 }] }, { a: st(103) }), { a: [{ start: T0, change: 2 }] });   // sayaç değeri gelmediyse
  const old = { a: [{ start: T0 - 5 * D, change: 2, state: 100 }] }; assert.deepEqual(f(old, { a: st(130) }), old);   // günlerdir kayıt yok
  assert.equal(f({ a: r.a }, null) && f(r, null).a[0].change, 2);
});
