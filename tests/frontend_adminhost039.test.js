// Yönetim paneli ayrı dosyada: kutu (src/admin-host.js) dosyayı bir kez yükler, HA'nın verdiklerini aktarır; yanlış sürümde ve
// inmeyen dosyada boş ekran bırakmaz.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = fs.readFileSync(path.join(__dirname, '../src/admin-host.js'), 'utf8');

function env(serve) {
  const urls = [], waits = [];
  class El {
    constructor() { this.ch = []; this.style = {}; this.at = {}; this.ev = {}; }
    set textContent(v) { this.ch = v ? [v] : []; }
    get textContent() { return this.ch.map((c) => (typeof c === 'string' ? c : c.textContent)).join('|'); }
    setAttribute(k, v) { this.at[k] = v; }
    addEventListener(k, f) { this.ev[k] = f; }
    appendChild(c) { this.ch.push(c); c.parentNode = this; return c; }
    removeChild(c) { this.ch = this.ch.filter((x) => x !== c); c.parentNode = null; }
  }
  const win = {}, head = new El();
  head.appendChild = (s) => { s.parentNode = head; urls.push(s.src); Promise.resolve().then(() => { const r = serve(urls.length, s.src); if (r === null) return s.onerror(); win.__LEMUR_HD_ADMIN = r; s.onload(); }); };
  const ctx = { PANEL_VERSION: '9.9.9', window: win, HTMLElement: El, HTMLScriptElement: function () {}, navigator: { language: 'tr' }, console: { error() {} }, Date, Math, Promise,
    document: { head, createElement: () => new El() }, location: { reload() { ctx.reloaded = 1; } }, LP_DEFS: [], lpDefineAll() {}, lpCore: () => ({ x: 1 }),
    pickLang: () => 'tr', t: (l, k, v) => k + (v && v.v ? ' ' + v.v : ''), clearTimeout() {}, setTimeout: (f, ms) => { if (ms === 700) return 1; waits.push(ms); Promise.resolve().then(f); return 2; } };
  vm.createContext(ctx); vm.runInContext(SRC + '\nthis.H = LemurHomeDashboardAdminHost;', ctx);
  return { ctx, urls, waits, H: ctx.H };
}
const settle = async () => { for (let i = 0; i < 60; i++) await Promise.resolve(); };
class Ui { }
const good = { v: '9.9.9', boot: (c) => { good.core = c; return Ui; } };

test('ilk açılışta yüklenir, önce ve sonra verilen değerler aktarılır, ikinci kutu yeniden yüklemez', async () => {
  const E = env(() => good), h = new E.H();
  h.hass = { a: 1 }; h.narrow = false; h.panel = { p: 1 };
  assert.strictEqual(E.urls.length, 0); h.connectedCallback(); await settle();
  const ui = h.ch[0]; assert.ok(ui instanceof Ui); assert.deepStrictEqual([ui.hass, ui.narrow, ui.panel], [{ a: 1 }, false, { p: 1 }]); assert.ok(!('route' in ui));
  assert.deepStrictEqual(good.core, { x: 1 }); assert.strictEqual(E.ctx.LP_DEFS[0][0], 'lemur-hd-admin-ui');
  h.hass = { a: 2 }; assert.deepStrictEqual(ui.hass, { a: 2 });
  h.disconnectedCallback(); h.connectedCallback(); await settle(); assert.strictEqual(h.ch[0], ui);
  const g = new E.H(); g.connectedCallback(); await settle(); assert.ok(g.ch[0] instanceof Ui);
  assert.deepStrictEqual(E.urls, ['/lemur_home_dashboard/lemur-home-dashboard-admin.js?v=9.9.9']);
});
test('inmezse seyrelerek dener, sonra yazı ve düğme; düğme yeniden dener', async () => {
  let up = false; const E = env(() => (up ? good : null)), h = new E.H();
  h.connectedCallback(); await settle();
  assert.strictEqual(E.urls.length, 4); assert.deepStrictEqual(E.waits, [1500, 3000, 6000]); assert.strictEqual(new Set(E.urls.slice(0, 2)).size, 2);
  assert.match(h.textContent, /adm_fail\|adm_retry/);
  up = true; h.ch[0].ch[1].ev.click(); await settle(); assert.ok(h.ch[0] instanceof Ui);
});
test('başka sürüm gelirse bir kez önbelleksiz ister; yine farklıysa sayfayı yenileme düğmesi', async () => {
  const E = env((n) => (n === 1 ? { v: '9.9.8', boot: () => Ui } : good)), h = new E.H();
  h.connectedCallback(); await settle(); assert.ok(h.ch[0] instanceof Ui); assert.strictEqual(E.urls.length, 2); assert.match(E.urls[1], /&r=\d+$/);
  const F = env(() => ({ v: '10.0.0', boot: () => { throw new Error('çalışmamalı'); } })), g = new F.H();
  g.connectedCallback(); await settle(); assert.strictEqual(F.urls.length, 2); assert.match(g.textContent, /newer 10\.0\.0\|newer_btn/); assert.ok(!F.ctx.reloaded);
  g.ch[0].ch[1].ev.click(); assert.strictEqual(F.ctx.reloaded, 1);
});
