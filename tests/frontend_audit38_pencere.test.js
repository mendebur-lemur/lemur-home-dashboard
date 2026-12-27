// Denetim (pencere alanı): iki parmak / duran avuç, sürüklerken komut seli, iyimser durumun kalması, önizleme penceresinin
// gerçek cihaza komut göndermesi, onayın iki kez çalışması, pencere açıkken sayfa değişmesi, bozuk gömülü kart.
// Çalıştır: node --test tests/frontend_audit38_pencere.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/\r\n/g, '\n');
const panel = rd('panel-card.js'), light = rd('lightpop.js'), cover = rd('coverpop.js'), cardp = rd('cardpop.js');
const pick = (s, re) => { const m = s.match(re); assert.ok(m, 'bulunamadı: ' + re); return m[0]; };

// ---- dokunma: sahte öğe, dokunan parmaklar kimlikli ----
function touchEnv() {
  const W = {}, reg = (L) => ({ addEventListener: (t, f) => { L[t] = (L[t] || []).filter((x) => x !== f).concat(f); }, removeEventListener: (t, f) => { L[t] = (L[t] || []).filter((x) => x !== f); } });
  const ctx = { Date, Math, setTimeout: () => 0, clearTimeout: () => {}, window: reg(W), document: reg(W) };
  vm.createContext(ctx);
  vm.runInContext(pick(panel, /const LP_HOLD_MS = [^\n]*\n/) + pick(panel, /function lpPress\(el, tap, hold\) \{[\s\S]*?\n\}\n/) + pick(panel, /function lpSlide\(el, o\) \{[\s\S]*?\n\}\n/) + pick(light, /function lpDrag\(el, onMove, onEnd\) \{[\s\S]*?\n\}\n/) + 'this.F = { lpPress, lpSlide, lpDrag };', ctx);
  const L = {}, el = Object.assign(reg(L), { classList: { add() {}, remove() {} }, getBoundingClientRect: () => ({ width: 100 }) });
  const fire = (map, t, e) => (map[t] || []).slice().forEach((f) => f(Object.assign({ type: t, button: 0, cancelable: true, preventDefault() {} }, e)));
  const P = (id, x) => ({ identifier: id, clientX: x, clientY: 5 });
  return { F: ctx.F, el, P, t: (type, ch, all) => fire(L, type, { changedTouches: ch, touches: all }), m: (type, x) => fire(L, type, { clientX: x, clientY: 5 }), w: (type, x) => fire(W, type, { clientX: x, clientY: 5 }) };
}

test('karo: iki parmakla dokunuş tek komut; duran avuç varken kaydırma dokunuş sayılmaz; başka karoda basılan fare burada bırakılınca çalışmaz', () => {
  const E = touchEnv(), { P } = E; let n = 0; E.F.lpPress(E.el, () => n++, null);
  E.t('touchstart', [P(1, 5)], [P(1, 5)]); E.t('touchstart', [P(2, 20)], [P(1, 5), P(2, 20)]); E.t('touchend', [P(2, 20)], [P(1, 5)]); E.t('touchend', [P(1, 5)], []);
  assert.strictEqual(n, 1);
  E.t('touchstart', [P(4, 5)], [P(9, 0), P(4, 5)]); E.t('touchmove', [P(4, 60)], [P(9, 0), P(4, 60)]); E.t('touchend', [P(4, 60)], [P(9, 0)]);
  assert.strictEqual(n, 1);
  E.t('touchstart', [P(5, 5)], [P(9, 0), P(5, 5)]); E.t('touchend', [P(5, 5)], [P(9, 0)]);
  assert.strictEqual(n, 2, 'duran avuç varken dokunuş çalışır');
  const M = touchEnv(); let k = 0; M.F.lpPress(M.el, () => k++, null);
  M.m('mouseup', 5); assert.strictEqual(k, 0); M.m('mousedown', 5); M.m('mouseup', 5); assert.strictEqual(k, 1);
});

test('çubuk: kaydırırken ikinci parmak kaydırmayı bozmaz, ışığı kapatmaz', () => {
  const E = touchEnv(), { P } = E, log = [];
  E.F.lpSlide(E.el, { tap: () => log.push('tap'), hold() {}, can: () => true, start: () => 0, move: (v) => log.push(v), end: () => log.push('end') });
  E.t('touchstart', [P(1, 0)], [P(1, 0)]); E.t('touchmove', [P(1, 10)], [P(1, 10)]); E.t('touchmove', [P(1, 40)], [P(1, 40)]);
  E.t('touchstart', [P(2, 90)], [P(1, 40), P(2, 90)]); E.t('touchend', [P(2, 90)], [P(1, 40)]); E.t('touchmove', [P(1, 50)], [P(1, 50)]); E.t('touchend', [P(1, 50)], []);
  assert.deepStrictEqual(log, [0, 30, 40, 'end']);
});

test('pencere kaydırıcısı: basan parmak izlenir; olaylar öğeden dinlenir (yeniden çizimde sürükleme bitebilsin)', () => {
  const E = touchEnv(), { P } = E, log = [];
  E.F.lpDrag(E.el, (p) => log.push(p.clientX), () => log.push('end'));
  E.t('touchstart', [P(8, 50)], [P(7, 0), P(8, 50)]); E.t('touchmove', [P(8, 60)], [P(7, 0), P(8, 60)]);
  E.t('touchend', [P(7, 0)], [P(8, 60)]); E.t('touchend', [P(8, 60)], []); E.t('touchmove', [P(8, 70)], [P(8, 70)]);
  assert.deepStrictEqual(log, [50, 60, 'end']);
  E.m('mousedown', 5); E.w('mousemove', 9); E.w('mouseup', 9); E.w('mousemove', 20);
  assert.deepStrictEqual(log.slice(3), [5, 9, 'end']);
});

// ---- ışık penceresi ----
function lamp(attrs) {
  const T = [], calls = [], ctx = { window: {}, document: {}, Date, Math, Object, Array, JSON, LEC: { installed: () => false }, setTimeout: (f, ms) => { T.push({ f, ms }); return 0; }, clearTimeout() {} };
  vm.createContext(ctx);
  vm.runInContext(light + '; this.K = LemurLightPopup; this.LP_POP = LP_POP;', ctx);
  const p = Object.create(ctx.K.prototype), sl = { _settle: { v: 80, until: Date.now() + 3000 }, getAttribute: () => 'light.a' };
  p._id = 'light.a'; p._pan = { querySelectorAll: () => [sl] }; p.synced = 0; p._sync = function () { this.synced++; };
  p._h = { states: { 'light.a': { entity_id: 'light.a', state: 'on', attributes: attrs || {} } }, entities: {}, callService: (d, s, x) => { calls.push(x); return Promise.resolve(); } };
  return { ctx, p, sl, T, calls };
}

test('güç düğmesi: ışık hiç cevap vermezse 5 sn sonra gerçeğe döner; bırakılan parlaklık "Kapalı"yken tutulmaz', () => {
  const { p, sl, T } = lamp(); p._toggle('light.a');
  assert.strictEqual(sl._settle, null);
  const t = T.filter((x) => x.ms > 5000)[0]; assert.ok(t, 'yeniden çizim kurulmalı');
  const n = p.synced; t.f(); assert.strictEqual(p.synced, n + 1);
});

test('beyaz tonu ışığın aralığında gönderilir; aralık bildirmeyen ışıkta düğmenin değeri', () => {
  const a = lamp({ min_color_temp_kelvin: 2700, max_color_temp_kelvin: 6000 }).p, b = lamp().p;
  assert.deepStrictEqual([2200, 4000, 6500].map((k) => a._kLim('light.a', k)), [2700, 4000, 6000]);
  assert.deepStrictEqual([2200, 6500].map((k) => b._kLim('light.a', k)), [2200, 6500]);
  assert.ok(/color_temp_kelvin: this\._kLim\(/.test(light));
});

test('sürükleme: önceki komut bitmeden ara değer yok (en çok 1,5 sn), aynı değer yeniden gitmez', async () => {
  const g = lamp().p._gate(); let ok; assert.strictEqual(g.busy(), false);
  g.wait(new Promise((r) => { ok = r; })); assert.strictEqual(g.busy(), true); ok(); await new Promise((r) => setTimeout(r, 0)); assert.strictEqual(g.busy(), false);
  g.wait(Promise.reject(new Error('x'))); await new Promise((r) => setTimeout(r, 0)); assert.strictEqual(g.busy(), false);
  g.wait(null); assert.strictEqual(g.busy(), false);
  assert.ok(/if \(sent === pct \|\| \(!fin && gate\.busy\(\)\)\) return;/.test(light) && /sent === hs\.join\(','\) \|\| \(!fin && gate\.busy\(\)\)\) return;/.test(light));
});

test('özellikler sonradan gelirse pencere yeniden kurulur: yalnız kısılabilen ışık, perde düğmeleri', () => {
  const { p } = lamp({}); const k0 = p._tabKey([]);
  p._h.states['light.a'] = { state: 'on', attributes: { supported_color_modes: ['brightness'] } };
  assert.notStrictEqual(p._tabKey([]), k0);
  assert.ok(/st\.state !== 'unavailable' && this\._fK !== this\._fKey\(\)/.test(cover) && /this\._fK = this\._fKey\(\);/.test(cover));
});

test('önizleme penceresine gerçek hass verilmez (dokunuş evdeki ışığa gitmesin), gerçek pencereye önizlemeninki de', () => {
  const { ctx } = lamp(), U = (from, to) => { const p = { _h: from, set hass(h) { this.got = h; } }; ctx.LP_POP.cur = p; ctx.K.update(to); return !!p.got; };
  assert.deepStrictEqual([U({ lhdDemo: true }, {}), U({}, { lhdDemo: true }), U({}, {}), U({ lhdDemo: true }, { lhdDemo: true })], [false, false, true, true]);
  assert.ok(/lpPopFor\(LP_CPOP\.cur, hass\)/.test(cardp));
});

// ---- kart penceresi ve onay ----
function popEnv() {
  const L = {}, late = [], stack = [null], q = [];
  const el = () => { const h = {}, kids = {}, o = { classList: { add() {}, remove() {} }, addEventListener: (t, f) => { h[t] = f; }, click: () => h.click({}), attachShadow: () => (o.shadowRoot = { querySelector: (s) => kids[s] || (kids[s] = el()) }) }; return o; };
  const ctx = { window: { addEventListener: (t, f) => { (L[t] = L[t] || []).push(f); }, removeEventListener: (t, f) => { L[t] = (L[t] || []).filter((x) => x !== f); } },
    history: { get state() { return stack[stack.length - 1]; }, pushState: (s) => stack.push(s), back: () => q.push(() => { stack.pop(); (L.popstate || []).slice().forEach((f) => f({})); }) },
    document: { createElement: el, querySelector: () => null, body: { appendChild() {} } }, requestAnimationFrame: (f) => f(), setTimeout: (f, ms) => { if (ms >= 400) late.push(f); return 0; },
    esc: String, lpCardT: (l, k) => k, pickLang: () => 'tr', lpMountCard: () => {}, LP_CPOP_CSS: '' };
  vm.createContext(ctx);
  vm.runInContext(pick(cardp, /const LP_CPOP = \{ cur: null, mnt: null \};[^\n]*\nclass LemurCardPopup \{[\s\S]*?\n\}\n/) + 'this.K = LemurCardPopup;', ctx);
  return { K: ctx.K, stack, run: () => { while (q.length) q.shift()(); late.splice(0).forEach((f) => f()); } };
}

test('onay: "Evet"e hızlı iki dokunuş işi bir kez çalıştırır', () => {
  const c = popEnv(); let n = 0; const p = c.K.confirm({}, 'tr', '?', () => n++), y = p._host.shadowRoot.querySelector('[data-yes]');
  y.click(); y.click(); c.run(); y.click(); assert.strictEqual(n, 1);
});

test('pencere açıkken başka sayfaya geçildiyse kapatmak o sayfadan çıkarmaz; normalde pencerenin adımı geri alınır', () => {
  const a = popEnv(), p = a.K._open({}, { title: 'x' }, 'tr'); a.stack.push({ sayfa: 2 }); p.close(); a.run();
  assert.deepStrictEqual(a.stack[a.stack.length - 1], { sayfa: 2 });
  const b = popEnv(); b.K._open({}, { title: 'x' }, 'tr').close(); b.run(); assert.deepStrictEqual(b.stack, [null]);
  assert.ok(/if \(history\.state && history\.state\.lhdPop\) history\.back\(\)/.test(light));
});

test('bozuk gömülü kart güncellemeyi durdurmaz', () => {
  const p = popEnv().K._open({}, { title: 'x' }, 'tr'); let got = null;
  p._els = [{ set hass(h) { throw new Error('bozuk'); } }, { set hass(h) { got = h; } }]; const h = {}; p.hass = h;
  assert.strictEqual(got, h);
  assert.ok(/\(this\._embeds \|\| \[\]\)\.forEach\(\(e\) => \{ try \{ e\.hass = /.test(panel));
});

test('Halo / kart katmanında da "Dokununca onay iste" sorulur; çubukta reddedilen ve kapatılan değer tutulmaz', () => {
  assert.ok(/if \(it\.confirm\) \{ lpPress\(ov, \(\) => this\._confirm\(it, /.test(panel));
  assert.ok(/pr\.catch\(\(\) => \{ if \(b\._settle === S0\) b\._settle = null; draw\(\); \}\)/.test(panel));
  assert.ok(/if \(!it\.tap \|\| it\.tap === 'toggle'\) b\._settle = null; this\._act\(it\.tap, id, 'toggle'\)/.test(panel));
});

test('iklim satırı: 0,1 derece adımda komuta kayan nokta artığı gitmez', () => {
  const m = pick(panel, /el\._tgt = (Math\.max\(lo, Math\.min\(hi, .*?\));   \/\//).replace(/^el\._tgt = /, '').replace(/;   \/\/$/, '');
  const f = new Function('lo', 'hi', 'base', 'c', 'step', 'return ' + m);   // eslint-disable-line no-new-func
  assert.strictEqual(f(5, 30, 22.1, 'up', 0.1), 22.2); assert.strictEqual(f(5, 30, 22, 'dn', 0.5), 21.5); assert.strictEqual(f(5, 30, 30, 'up', 1), 30);
});
