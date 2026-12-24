// Birleştirme denetimi: sayfa kaydırması karoda başlayınca (tarayıcı touchcancel gönderir) ya da parmağın kalkışı hiç gelmeyince
// karo basılı sayılmaz; ekranda başka parmak / avuç dururken de sonraki dokunuş çalışır.
// Çalıştır: node --test tests/frontend_audit38_denetim.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const panel = fs.readFileSync(path.join(__dirname, '../src/panel-card.js'), 'utf8').replace(/\r\n/g, '\n');
const pick = (re) => { const m = panel.match(re); assert.ok(m, 'bulunamadı: ' + re); return m[0]; };
function env() {
  const L = {}, ctx = { Date, Math, setTimeout: () => 0, clearTimeout() {}, document: {} }; vm.createContext(ctx);
  vm.runInContext(pick(/const LP_HOLD_MS = [^\n]*\n/) + pick(/function lpPress\(el, tap, hold\) \{[\s\S]*?\n\}\n/) + pick(/function lpSlide\(el, o\) \{[\s\S]*?\n\}\n/) + 'this.F = { lpPress, lpSlide };', ctx);
  const el = { addEventListener: (t, f) => { (L[t] = L[t] || []).push(f); }, classList: { add() {}, remove() {} }, getBoundingClientRect: () => ({ width: 100 }) };
  return { F: ctx.F, el, P: (id, x) => ({ identifier: id, clientX: x, clientY: 5 }), t: (type, ch, all) => L[type].forEach((f) => f({ type, changedTouches: ch, touches: all, preventDefault() {} })) };
}
['lpPress', 'lpSlide'].forEach((k) => test(k + ': yarıda kesilen basıştan sonra dokunuş, ekranda başka parmak dururken de çalışır', () => {
  const E = env(), { P } = E; let n = 0;
  if (k === 'lpPress') E.F.lpPress(E.el, () => n++, null); else E.F.lpSlide(E.el, { tap: () => n++, hold() {}, can: () => false, start: () => 0, move() {}, end() {} });
  const tap = (id) => { E.t('touchstart', [P(id, 5)], [P(2, 0), P(id, 5)]); E.t('touchend', [P(id, 5)], [P(2, 0)]); };
  E.t('touchstart', [P(1, 5)], [P(1, 5)]); E.t('touchcancel', [P(1, 5)], []); tap(3); assert.strictEqual(n, 1, 'touchcancel sonrası');
  E.t('touchstart', [P(4, 5)], [P(4, 5)]); tap(5); assert.strictEqual(n, 2, 'kalkışı gelmeyen parmak sonrası');
}));
