// 0.38 denetimi, pano tarafı: canlı kartlarda dokunma, ses, iki hedefli termostat, bozuk öğe, ayar değişince yeniden kurulum
// Çalıştır: node --test tests/frontend_mantik038.test.js
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const R = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const panel = R('panel-card.js');
function env(settings) {
  const T = { q: [], n: 0, now: 1e6 }, w = { addEventListener() {}, removeEventListener() {}, location: { pathname: '/x' } };
  const c = { window: w, HTMLElement: class {}, customElements: { get: () => undefined, define() {} }, document: { addEventListener() {}, createElement: () => ({}), documentElement: { style: {} } }, localStorage: { getItem: () => null, setItem() {} }, navigator: {}, location: w.location, history: {}, Event: class {}, console,
    setInterval: () => 0, clearInterval() {}, requestAnimationFrame() {}, setTimeout: (f, ms) => { T.q.push({ id: ++T.n, f, at: T.now + (ms || 0) }); return T.n; }, clearTimeout: (id) => { T.q = T.q.filter((x) => x.id !== id); } };
  vm.createContext(c); c.__now = () => T.now;
  vm.runInContext('Date.now = () => __now();', c);
  vm.runInContext(['i18n.js', 'safe.js', 'mdic.js', 'live.js', 'scenes.js', 'scenes2.js', 'scenes3.js', 'scenes4.js', 'scenes5.js', 'scenes6.js', 'defaults.js', 'panel-card.js'].map(R).join('\n') +
    '\nvar lpSettings = () => (' + JSON.stringify(settings || {}) + '), lpCyIs = (s) => !!(s && s.attributes.lhd_cycle), lpEnPct = (v) => "%" + v, lpEnIsVal = () => false, STORE = { data: {} }; const LP_ICON_HASH = "", LP_LECI_HASH = ""; this.X = { card: LemurHomeDashboardCard, press: lpPress, slide: lpSlide, mp: typeof lpMpPause === "function" ? lpMpPause : null, tr: typeof lpTry === "function" ? lpTry : null, svg: lpScnSvg, SCN: LP_SCN, ROOM: LP_SCN_ROOM, act: lpActType, paint: (f) => { lpScnPaint = f; }, en: (p, w) => { lpEnTileP = p; lpEnWSum = w; } }; var lpEnTileP, lpEnWSum;', c);
  // bekleyen zamanlayıcıları ms kadar ilerlet
  T.go = (ms) => { const end = T.now + ms; for (;;) { const x = T.q.filter((y) => y.at <= end).sort((a, b) => a.at - b.at)[0]; if (!x) break; T.q = T.q.filter((y) => y !== x); T.now = x.at; x.f(); } T.now = end; };
  c.X.paint(() => true);
  return { X: c.X, T };
}
// olay dinleyen sahte öğe; parça: içindeki alt öğe
function node(kids) {
  const L = {}, k = new Set(kids || []), cl = new Set();
  return { L, k, cl, style: { setProperty() {}, removeProperty() {} }, classList: { add: (x) => cl.add(x), remove: (x) => cl.delete(x), contains: (x) => cl.has(x), toggle: (x, v) => (v ? cl.add(x) : cl.delete(x)) }, contains(x) { return x === this || k.has(x); }, getBoundingClientRect: () => ({ width: 100 }),
    addEventListener(t, f) { (L[t] = L[t] || []).push(f); }, removeEventListener(t, f) { L[t] = (L[t] || []).filter((x) => x !== f); }, fire(t, e) { (L[t] || []).slice().forEach((f) => f(Object.assign({ type: t, button: 0, cancelable: true, preventDefault() {}, stopPropagation() {} }, e))); } };
}
const P = (id, x, y) => ({ identifier: id, clientX: x || 5, clientY: y || 5 });
test('dokunuş sürerken basılan parça sökülürse dokunuş yine dokunuştur, sonraki dokunuş yutulmaz', () => {
  const { X, T } = env(), q = node(), el = node([q]); let tap = 0, hold = 0;
  X.press(el, () => tap++, () => hold++);
  el.fire('touchstart', { target: q, touches: [P(0)], changedTouches: [P(0)] });
  el.k.delete(q);                                                       // kart yeniden yazıldı
  q.fire('touchend', { target: q, touches: [], targetTouches: [], changedTouches: [P(0)] });
  T.go(1000); assert.deepEqual([tap, hold], [1, 0]); assert.equal((q.L.touchend || []).length, 0, 'dinleyici kalmaz');
  const q2 = node(); el.k.add(q2);
  el.fire('touchstart', { target: q2, touches: [P(0)], changedTouches: [P(0)] });
  const e = { target: q2, touches: [], targetTouches: [], changedTouches: [P(0)] }; q2.fire('touchend', e); el.fire('touchend', e);   // sökülmedi: olay ikisine de gelir
  T.go(1000); assert.deepEqual([tap, hold], [2, 0]);
});
test('çubuk kaydırılırken simgesi değişirse kaydırma sürer ve biter', () => {
  const { X } = env(), q = node(), el = node([q]); let v = null, fin = 0;
  X.slide(el, { tap() {}, hold() {}, can: () => true, start: () => 50, move: (x) => { v = x; }, end: () => fin++ });
  el.fire('touchstart', { target: q, touches: [P(0)], changedTouches: [P(0)] }); el.k.delete(q);
  q.fire('touchmove', { target: q, touches: [P(0, 20)], targetTouches: [P(0, 20)] }); q.fire('touchmove', { target: q, touches: [P(0, 40)], targetTouches: [P(0, 40)] });
  q.fire('touchend', { target: q, touches: [], targetTouches: [], changedTouches: [P(0, 40)] });
  assert.equal(v, 70); assert.equal(fin, 1);
});
const media = (E, a) => {
  const calls = [], st = { entity_id: 'media_player.a', state: 'playing', attributes: Object.assign({ volume_level: 0.3, supported_features: 4 }, a) };
  const c = Object.create(E.X.card.prototype); c._hass = { states: { 'media_player.a': st }, callService: (d, s, x) => { calls.push([s, x]); } }; c._lang = 'tr'; c._act = () => {}; c._paintCv = () => {}; c._previewProfile = (f) => f();
  const el = node(); el._item = { entity: 'media_player.a' }; el._sp = { it: el._item, m: 1, hc: {} }; c._cvBind(el);
  const btn = (k) => ({ disabled: false, closest: () => ({ disabled: false, getAttribute: () => k }) });
  return { calls, el, btn, press: (k) => el.fire('click', { target: btn(k) }) };
};
test('ses düğmesi: önceki basışın bekleme süresi dolarken yeniden basılınca boş ses düzeyi gitmez', () => {
  const E = env(), M = media(E);
  M.press('vup'); E.T.go(2900); M.press('vup'); E.T.go(4000);
  assert.deepEqual(JSON.parse(JSON.stringify(M.calls.map((x) => x[1].volume_level))), [0.35, 0.4]);
});
test('kartın üstünde basılıp düğmede bırakılan fare kartı basılı bırakmaz', () => {
  const E = env(), M = media(E), txt = { closest: () => null };
  M.el.fire('mousedown', { target: txt, clientX: 1, clientY: 1 }); assert.ok(M.el.cl.has('down'));
  let stop = 0; (M.el.L.mouseup || []).forEach((f) => f({ type: 'mouseup', target: M.btn('pp'), stopPropagation: () => { stop++; } }));
  assert.equal(stop, 0); assert.ok(!M.el.cl.has('down'));
});
test('fareyle düğmeye basılıyken kart yeniden yazılmaz, bırakılınca yazılır', () => {
  const E = env(), c = Object.create(E.X.card.prototype), el = node(); let n = 0; c._previewProfile = (f) => f(); c._pdBind(el);
  const go = () => { if (el._pd && c._pdWait(el, go)) return; n++; };
  el.fire('mousedown', { target: { closest: () => ({}) } }); go(); assert.equal(n, 0); E.T.go(700); assert.equal(n, 1); go(); assert.equal(n, 2);
  el.fire('mousedown', { target: { closest: () => ({}) } }); el.fire('click', {}); go(); assert.equal(n, 3);
});
const clv = (E, state, a, el) => {
  const c = Object.create(E.X.card.prototype); c._hass = { states: { 'climate.a': { entity_id: 'climate.a', state, last_updated: state, attributes: Object.assign({ supported_features: 387, hvac_modes: ['off', 'heat', 'heat_cool'] }, a) } } }; c._lang = 'tr'; c._scnNames = () => []; c._tx = (x) => x;
  let h = ''; const W = { parentNode: null, set innerHTML(v) { h = v; }, get innerHTML() { return h; } }; el = el || Object.assign(node(), { _clw: W }); W.parentNode = el; el._clw = W; el._item = { entity: 'climate.a', name: 'T' }; el._key = null;
  c._paintClv(el); return { el, h: () => (/<div class="cvt[^>]*>(?:<button[^>]*>−<\/button>)?<b(?: class="(\w+)")?>([^<]*)<\/b>/.exec(h) || []).slice(1) };
};
test('iki hedefli termostat: aralık yazılır; önceki tek hedef güncelmiş gibi durmaz', () => {
  const E = env({ climate_style: 'live' }), A = clv(E, 'heat', { temperature: 22 }); assert.deepEqual(A.h(), [undefined, '22°']);
  assert.deepEqual(clv(E, 'heat_cool', { temperature: null, target_temp_low: 20, target_temp_high: 25.5 }, A.el).h(), [undefined, '20–25,5°']);
  assert.ok(!/data-c="up"/.test(A.el._clw.innerHTML), 'aralıkta − + yok');
  assert.deepEqual(clv(E, 'heat_cool', { temperature: null }, A.el).h(), [undefined, '–']);
  assert.deepEqual(clv(E, 'off', { temperature: null }, A.el).h(), ['dim', '22°'], 'kapalıyken son bilinen hedef soluk');
});
test('oynat / duraklat desteklemeyen oynatıcı: karoya dokununca bu komut gitmez', () => {
  const { X } = env(), f = (x) => X.mp({ attributes: { supported_features: x } });
  assert.deepEqual([f(1), f(16384), f(152461), f(384), f(0), f(undefined)], [true, true, true, false, false, true]);
  assert.ok(/\|\| !lpMpPause\(st\)\) return false;\n    this\._hass\.callService\('media_player', 'media_play_pause'/.test(panel)); assert.equal(panel.split('this._mpTap(id)) return').length, 3, 'karo ve düğme aynı');
});
test('bir öğenin hatası ötekileri durdurmaz, günlüğe bir kez yazılır', () => {
  const { X, T } = env(), out = [1, 2, 3].map(X.tr((x) => { if (x === 2) throw new Error('bozuk'); return x; })); assert.deepEqual(out, [1, '', 3]);
  X.tr(() => { throw new Error('bozuk'); })(); assert.equal(T.q.length, 1); assert.throws(() => T.go(1), /bozuk/);
  const u = panel.slice(panel.indexOf('  _update0() {')); assert.ok(!/\(this\._(?:tiles|rows|clrs|cvs|vals|ents|cams|badges|pets) \|\| \[\]\)\.forEach\(\(/.test(u));
});
test('imza: senaryo biçimi (basınca / son senaryo) ve öbür sekmelerin öğeleri değişince pano yeniden kurulur', () => {
  const m = /const sig = JSON\.stringify\(\[[^\n]*/.exec(panel)[0]; assert.ok(/, lpActLive\(\), lpNavLive\(\), lpActLive\(\) === 'keep' \|\| lpNavLive\(\) === 'lit' \? this\._tabsN : 0,/.test(m));
});
test('elle yazılmış sahne ve oda adı nesnenin kendi özelliğine denk gelmez', () => {
  const { X } = env(); ['constructor', '__proto__', 'toString'].forEach((k) => { assert.ok(!X.SCN[k] && !X.ROOM[k], k); assert.equal(X.act({ scene: k }, 'Film', ''), 'senfilm'); });
});

test('°F evde adımı bildirmeyen termostat 1 derece ilerler', () => {
  assert.ok(/a\.target_temp_step \|\| \(\(a\.temperature_unit \|\| \(\(this\._hass\.config \|\| \{\}\)\.unit_system \|\| \{\}\)\.temperature\) === '°F' \? 1 : 0\.5\)/.test(panel));
});
test('prizi ölçülen karo: güç sensörü de izlenir, makine başlayınca hareket hemen başlar', () => {
  const { X } = env(), c = Object.create(X.card.prototype), S = { 'switch.m': { entity_id: 'switch.m', state: 'on', attributes: {} }, 'sensor.m_power': { entity_id: 'sensor.m_power', state: '1', attributes: {} } };
  X.en(() => 'sensor.m_power', () => 1); c._hass = { states: S }; c._watched = ['switch.m']; c._last = {}; c._scnNames = () => []; const el = Object.assign(node(), { _lvk: 'mdi:washing-machine', _fit: '' });
  c._live(el, S['switch.m']); c._live(el, S['switch.m']); assert.deepEqual([...c._watched], ['switch.m', 'sensor.m_power']); assert.equal(c._last['sensor.m_power'], S['sensor.m_power']);
});
