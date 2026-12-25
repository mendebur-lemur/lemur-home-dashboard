// Parlaklığını bildirmeyen yanan ışık (Home Assistant yeni başladı, ışık yalnız "açık" dedi): kaydırıcı %45'e çekilip bırakılınca
// %100'e zıplamasın. Çalıştır: node --test tests/frontend_brightlast038.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '../src/panel-card.js'), 'utf8');
const fn = (head) => { const a = src.indexOf(head); assert.ok(a >= 0, head); return src.slice(a, src.indexOf('\n}\n', a) + 3); };
function env(mem) {
  const store = mem ? { 'lhd-light-mem': JSON.stringify(mem) } : {}, calls = [];
  const c = vm.createContext({ LP_OPT: { mem: null, pend: {}, t: null }, clearTimeout() {}, setTimeout: (f) => { f(); return 1; }, localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } } });
  vm.runInContext(['function lpBarVal(', 'function lpBriLast(', 'function lpBriSent(', 'function lpBarSet(', 'function lpOptMem(', 'function lpOptRemember(', 'function lpOptSave('].map(fn).join('\n'), c);
  c.store = store; c.calls = calls; c.hass = (st) => ({ states: { [st.entity_id]: st }, callService: (d, s, x) => { calls.push([d, s, x]); } });
  return c;
}
const L = (a, s) => ({ entity_id: 'light.a', state: s || 'on', attributes: Object.assign({ supported_color_modes: ['color_temp', 'rgb'] }, a) });

test('değerini bildirmeyen ışıkta panodan gönderilen parlaklık görünür; bildirince gerçeği', () => {
  const c = env(), u = L({ color_mode: 'unknown', brightness: null });
  assert.equal(c.lpBarVal(u), 100);   // hiç bilinmiyorsa eskisi gibi
  c.lpBarSet(c.hass(u), 'light.a', 45);
  assert.equal(c.lpBarVal(u), 45); assert.deepEqual(JSON.parse(JSON.stringify(c.calls)), [['light', 'turn_on', { entity_id: 'light.a', brightness_pct: 45 }]]);
  assert.equal(c.lpBarVal(L({ color_mode: 'rgb', brightness: 204 })), 80);
  assert.equal(c.lpBarVal(L({}, 'off')), 0);
});
test('değerini bildiren ışıkta gönderilen değer belleğe yazılmaz', () => {
  const c = env({ 'light.a': { brightness: 204 } }), k = L({ color_mode: 'rgb', brightness: 204 });
  c.lpBarSet(c.hass(k), 'light.a', 20);
  assert.equal(c.lpOptMem()['light.a'].brightness, 204);
});
test('"unknown" bildiren ışık bilinen renk ve parlaklığı silmez', () => {
  const M = { brightness: 115, rgb_color: [10, 132, 255], color_mode: 'rgb' }, c = env({ 'light.a': M });
  c.lpOptRemember(L({ color_mode: 'unknown', brightness: null, rgb_color: null }));
  assert.deepEqual(JSON.parse(JSON.stringify(c.lpOptMem()['light.a'])), { rgb_color: [10, 132, 255], brightness: 115, color_mode: 'rgb' });
  assert.equal(c.lpBarVal(L({ color_mode: 'unknown', brightness: null })), 45);
  c.lpOptRemember(L({ color_mode: 'color_temp', brightness: 255, rgb_color: [255, 200, 150] }));
  assert.equal(c.lpOptMem()['light.a'].brightness, 255);
});
test('yalnız aç / kapat ışığı eskisi gibi %100 sayılır; önizleme belleğe yazmaz', () => {
  const c = env(), o = { entity_id: 'light.b', state: 'on', attributes: { color_mode: 'onoff', supported_color_modes: ['onoff'] } };
  c.lpOptRemember(o); assert.equal(c.lpBarVal(o), 100);
  const u = L({ color_mode: 'unknown' }), h = c.hass(u); h.lhdDemo = true; c.lpBarSet(h, 'light.a', 30);
  assert.equal(c.lpBarVal(u), 100);
});
