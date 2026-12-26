'use strict';
// Telefonda gömülü kart ve satırlar kutunun genişliğini alır (#39); katlanır gruptaki kartlar 0 px kalmaz; kilit ve alarmın durumu
// çubukta HA'nın çevirisiyle. Çalıştır: node --test tests/frontend_audit38_ekran.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const css = fs.readFileSync(path.join(__dirname, '../src/base.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const src = fs.readFileSync(path.join(__dirname, '../src/panel-card.js'), 'utf8');
// seçici listesinde tam bu seçici olan bütün kuralların gövdesi
const rules = (sel) => css.split('}').map((r) => r.split('{')).filter((r) => r.length === 2 && r[0].split(',').some((x) => x.trim() === sel)).map((r) => r[1]).join(';');

test('#39: gömülü kart içeriği kadar genişlemez (telefonda satır düzenindeki kutuda da)', () => {
  assert.match(rules('.phone .box.spread > .emb'), /flex:\s*0 0 100%/);
  assert.match(rules('.emb'), /min-width:\s*0/);
});
test('telefonda uzun adlı satırlar ekrandan taşmaz', () => {
  assert.match(rules('.phone .box.spread > .vrows'), /max-width:\s*100%/);
});
test('telefonda görünümü seçilmiş enerji kartı tam genişlik (içeriği kadar, bazen 0 px kalıyordu)', () => {
  const sel = '.phone .box.spread > .enc.enlook';
  assert.match(rules(sel), /flex:\s*0 0 100%/);
  assert.ok(css.indexOf(sel) > css.indexOf('.phone .box > .enc.enlook {'));
  ['', '.en-tips', '.en-week', '.en-cats'].forEach((x) => { const H = (r) => (/(?:^|[^-])height:\s*(\d+)px/.exec(r) || [])[1]; assert.equal(H(rules('.phone .fbd > .enc.enlook' + x)), H(rules('.phone .box > .enc.enlook' + x))); assert.ok(H(rules('.phone .fbd > .enc.enlook' + x))); });   // katlanır grupta da
});
test('telefonda senaryo kutusundaki katlanır grubun kartları ve karoları tam satır (0 px değil), düğmeler ikişerli', () => {
  const r = rules('.phone .box.spread > .fbd > :not(.scene)');
  assert.match(r, /flex:\s*0 0 100%/); assert.match(r, /min-width:\s*0/);
  assert.match(rules('.phone .box.spread > .fbd > .scene'), /flex:\s*0 0 calc\(50% - 4px\)/);
});

function paint(id, state, lang, h) {
  const m = src.match(/\n  _paintBar\(el, st, v, fx\) \{[\s\S]*?\n  \}\n/), v = src.match(/\nfunction lpValText\(h, st, lang\) \{[\s\S]*?\n\}\n/);
  assert.ok(m && v);
  const D = { off: 'Kapalı', open: 'Açık', unavailable: 'Ulaşılamıyor' }, n = { nm: {}, pc: {} };
  const ctx = { TXT: { tr: D, en: { off: 'Off', open: 'Open', unavailable: 'Unavailable' } }, t: (l, k) => ctx.TXT[l][k], LP_ON: ['on', 'open'], LP_BAR_COLOR: '#fff', lpBarVal: () => 0, lpBarCan: () => false, lpFxRing: () => {}, lpFx: () => null, lpDur: String, lpTxt: (el, x) => { el.textContent = x; } };
  vm.createContext(ctx);
  vm.runInContext(v[0] + 'class X {' + m[0] + '}; this.X = X;', ctx);
  const x = new ctx.X(); x._lang = lang; x._hass = h; x._icSwap = () => null; x._live = () => {}; x._tx = (s) => s || '';
  x._paintBar({ style: { setProperty() {}, removeProperty() {} }, querySelector: (q) => n[q.slice(1)] }, { entity_id: id, state: state, attributes: { friendly_name: 'X' } }, undefined, null);
  return n.pc.textContent;
}
test('çubukta kilit ve alarm durumu HA çevirisiyle; bilinen durumlar değişmedi', () => {
  const h = { formatEntityState: (st) => ({ locked: 'Kilitli', armed_away: 'Dışarıda kuruldu' }[st.state] || 'HA:' + st.state) };
  assert.equal(paint('lock.kapi', 'locked', 'tr', h), 'Kilitli');
  assert.equal(paint('alarm_control_panel.ev', 'armed_away', 'tr', h), 'Dışarıda kuruldu');
  assert.equal(paint('light.a', 'off', 'tr', h), 'Kapalı');
  assert.equal(paint('light.a', 'unavailable', 'tr', h), 'Ulaşılamıyor');
  assert.equal(paint('lock.kapi', 'locked', 'en', {}), 'locked');   // eski HA: biçimleyici yok, eskisi gibi
});

test('alçak enerji kartında rakamların altı kesilmez; yalnız kısa kartta', () => {
  assert.match(css, /@container \(max-height: 160px\) \{ \.elbox4 b \{ line-height: 1\.15; flex: 0 0 auto; \} \}/);
});
