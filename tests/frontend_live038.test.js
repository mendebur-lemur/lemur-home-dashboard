// Canlı simgeler ve sahneler (src/live.js, src/scenes.js): saf işlevler
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const R = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const ICONS = JSON.parse(R('custom_components/lemur_home_dashboard/frontend/mdi-color.json'));
const S = {}; const ctx = { lpSettings: () => S, lpCyIs: (st) => !!(st.attributes && st.attributes.lhd_cycle), lpSpan: (it, c) => { const m = /^(\d)x(\d)$/.exec(it.size || ''); return m ? [Math.min(+m[1], c), +m[2]] : [1, 1]; } };
ctx.lhdKind = (it) => (it && !it.entity && it.action ? "scene" : "x"); vm.createContext(ctx); vm.runInContext(R('src/live.js') + R('src/scenes.js') + R('src/scenes2.js') + R('src/scenes3.js') + R('src/scenes4.js') + R('src/scenes5.js') + R('src/scenes6.js') + ';this.X = { RB: LP_SCN_RB, ROOM: LP_SCN_ROOM, ROOMED: LP_SCN_ROOMED, svg: lpScnSvg, BX: LP_SCN_BX, MX: LP_SCN_MX, OWN: LP_SCN_OWN, LTS: LP_SCN_LTS, sf: lpSfOf, hw: lpScnHw, act: lpActPick, nav: lpNavPick, side: lpScnSide, cov: lpScnCov, cur: lpActCur, all: lpActAll, mark: lpActMark, ids: lpActIds, GR: LP_SCN_GR, idle: lpLiveIdle, hint: lpScnHint, pick: lpScnPick, white: lpScnWhite, screen: lpLvScreen, screenSet: lpLvScreenSet, bc: lpScnBc,  T: LP_LV_T, SCN: LP_SCN, DEV: LP_SCN_DEV2.concat(LP_SCN_DEV), LT: LP_SCN_LT, parts: lpLvParts, icon: lpLiveIcon, run: lpLiveRun, rgb: lpLiveRgb, type: lpScnType, fit: lpScnFit, svg: lpScnSvg, mode: lpLiveMode, of: lpLvOf, room: lpScnRoom, ROOM: LP_SCN_ROOM, RN: LP_SCN_RN, N: LP_SCN_N, roomed: LP_SCN_ROOMED };', ctx);
const X = ctx.X, st = (id, s, a) => ({ entity_id: id, state: s, attributes: a || {} });
test('her simge parçalarına ayrılır; tablodaki her ad sette var ve parça numaraları simgede bulunur', () => {
  Object.keys(ICONS).forEach((k) => assert.ok(X.parts(ICONS[k]), k));
  Object.keys(X.T).forEach((k) => { assert.ok(ICONS[k], k); const n = X.parts(ICONS[k]).parts.length; X.T[k].split(';').filter((r) => r[0] !== '+').forEach((r) => { const q = r.split('=')[0]; if (q !== '*') q.split('-').forEach((i) => assert.ok(+i < n, k + ' ' + r)); }); });
});
test('canlı simge çizimin bütün parçalarını korur, betik ya da olay eklemez', () => {
  ['mdi:fan', 'mdi:washing-machine', 'lhd:aquarium', 'mdi:coffee'].forEach((k) => {
    const h = X.icon(k, ICONS[k], 'switch'), cnt = (s) => (s.match(/[ML][^ML"]*/g) || []).length;
    assert.ok(h.indexOf('class="dz lv') > 0, k); assert.ok(!/<script|\son[a-z]+=/i.test(h)); assert.ok(h.length > ICONS[k].length && cnt(h) >= cnt(X.parts(ICONS[k]).parts.join('')), k);
    assert.equal((h.match(/<svg/g) || []).length, (h.match(/<\/svg>/g) || []).length);
  });
});
test('ışık simgesi: ışın ve hâle ayrı katman, renkler değişkenden, gradyan adları karoya özel; kapalı çizimler ve beklenmeyen biçim olduğu gibi', () => {
  const a = X.icon('lhd:ceiling-main-only', ICONS['lhd:ceiling-main-only'], 'light'), b = X.icon('lhd:ceiling-main-only', ICONS['lhd:ceiling-main-only'], 'light');
  assert.match(a, /lv-ray/); assert.match(a, /var\(--lv3,#FFF1A8\)/i);
  const id = (s) => / id="([^"]+)"/.exec(s)[1]; assert.notEqual(id(a), id(b)); assert.ok(a.indexOf('url(#' + id(a) + ')') > 0);
  assert.ok(!/<[a-z]+[^>]* style="[^"]*"[^>]* style="/i.test(a));
  assert.equal(X.icon('lhd:strip-off', ICONS['lhd:strip-off'], 'light'), ''); assert.equal(X.icon('mdi:x', '<svg viewBox="0 0 24 24"><rect/></svg>', 'light'), '');
});
test('çalışıyor mu: boşta bekleyen makine durur, ölçülmeyen priz durumuna göre', () => {
  assert.equal(X.run(st('switch.a', 'on'), 'mdi:washing-machine', 2), false); assert.equal(X.run(st('switch.a', 'on'), 'mdi:washing-machine', 300), true); assert.equal(X.run(st('switch.a', 'on'), 'mdi:washing-machine', null), true);
  assert.equal(X.run(st('switch.a', 'on'), 'lhd:table-lamp-dome', 4), true); assert.equal(X.run(st('light.a', 'off')), false); assert.equal(X.run(st('light.a', 'unavailable')), false);
  assert.equal(X.run(st('vacuum.a', 'docked')), false); assert.equal(X.run(st('vacuum.a', 'cleaning')), true);
  assert.equal(X.run(st('climate.a', 'heat', { hvac_action: 'idle' })), false); assert.equal(X.run(st('cover.a', 'open')), false); assert.equal(X.run(st('cover.a', 'opening')), true);
  assert.equal(X.run(st('sensor.lhd_x_cycle', 'running', { lhd_cycle: true })), true); assert.equal(X.run(st('sensor.lhd_x_cycle', 'done', { lhd_cycle: true })), false);
});
test('ışığın rengi yalnız renk kipinde; beyaz tonlarında simgenin kendi sarısı', () => {
  assert.equal(X.rgb(st('light.a', 'on', { color_mode: 'color_temp', rgb_color: [255, 180, 107] })), null); assert.equal(X.rgb(st('light.a', 'on', { color_mode: 'hs', rgb_color: [255, 250, 245] })), null);
  assert.equal(X.rgb(st('light.a', 'on', { color_mode: 'rgb', rgb_color: [0, 0, 128] }))[0], 'rgb(0,0,255)');
});
test('karo çizimi: öğe, bölüm, pano sırasıyla; sahnenin biçimi karonun boyundan', () => {
  assert.equal(X.of({}, {}), ''); S.live_icons = 'scenes'; assert.equal(X.of({}, {}), 'scenes'); assert.equal(X.of({ live: 'off' }, { live: 'all' }), ''); assert.equal(X.of({}, { live: 'all' }), 'all'); assert.equal(X.of({ live: 'icons' }, { live: 'all' }), 'icons'); assert.equal(X.of({ live: '<x>' }, null), 'scenes');
  S.live_icons = '<x>'; assert.equal(X.mode(), ''); S.live_icons = 'all'; assert.equal(X.mode(), 'all'); delete S.live_icons;
  assert.equal(X.fit({ size: '2x2' }, 5, 'icons'), ''); assert.equal(X.fit({}, 5, 'scenes'), ''); assert.equal(X.fit({}, 5, 'all'), 's');
  assert.equal(X.fit({ size: '2x2' }, 5, 'scenes'), 'b'); assert.equal(X.fit({ size: '2x1' }, 5, 'all'), 'w'); assert.equal(X.fit({ size: '1x2' }, 5, 'scenes'), 't'); assert.equal(X.fit({ size: 'row' }, 5, 'all'), ''); assert.equal(X.fit({ size: '2x1' }, 1, 'scenes'), '');
});
test('her eşleme var olan bir sahneye gider; bütün sahneler bütün biçim ve odalarda geçerli SVG', () => {
  X.DEV.concat(X.LT).forEach((r) => assert.ok(X.SCN[r[1]], r[1]));
  const T = { 'lhd:strip-sofa-under': 'koltuk', 'lhd:tv-top-strip': 'tv', 'lhd:strip-kitchen-under-upper': 'mutfak', 'lhd:strip-kitchen-upper-top': 'mutfakust', 'lhd:stairs-under': 'merdiven', 'lhd:stairs-top-ceiling': 'tavan', 'lhd:balcony-ceiling-light': 'tavan', 'lhd:balcony-light': 'dis', 'lhd:curtain-pelmet-light': 'perdelik', 'lhd:strip-desk-edge': 'masaustu', 'lhd:floor-lamp-halo-lantern': 'fenerlamba', 'lhd:floor-lamp-arc': 'lamba', 'lhd:ceiling-main-only': 'tavan', 'lhd:ceiling-backlight-only': 'hale', 'lhd:drop-ceiling-strip': 'gizli', 'lhd:wc-ceiling-light': 'tavan', 'mdi:lightbulb': 'sarkit' };
  Object.keys(T).forEach((k) => assert.equal(X.type(k, 'light'), T[k], k));
  assert.equal(X.type('mdi:dishwasher', 'switch'), 'bulasik'); assert.equal(X.type('mdi:washing-machine', 'switch'), 'camasir'); assert.equal(X.type('mdi:power-plug', 'switch'), 'priz'); assert.equal(X.type('mdi:curtains', 'cover'), 'perde');
  Object.keys(X.SCN).forEach((k) => { assert.ok(X.N[k] && X.N[k][0] && X.N[k][1], k); ['s', 'w', 't', 'b'].forEach((f) => (X.roomed.indexOf(k) >= 0 ? Object.keys(X.ROOM) : ['']).forEach((rm) => { const h = X.svg(k, f, rm); assert.match(h, /^<svg class="snv"/); assert.ok(!/undefined|NaN|\[object/.test(h), k + rm); assert.equal((h.match(/<g[ >]/g) || []).length, (h.match(/<\/g>/g) || []).length, k + rm); const ids = (h.match(/ id="[^"]+"/g) || []); assert.equal(new Set(ids).size, ids.length, k); (h.match(/url\(#[^)]+\)/g) || []).forEach((u) => assert.ok(h.indexOf(' id="' + u.slice(5, -1) + '"') > 0, k + ' ' + u)); })); });
  Object.keys(X.ROOM).forEach((k) => assert.ok(X.RN[k], k));
});
test('oda: seçilen, simge, karonun adı, alan, sekme sırasıyla', () => {
  const R0 = (w, k, ...n) => X.room(w, k, n);
  assert.equal(R0('', 'lhd:ceiling-main-only', 'Mutfak Tavan'), 'mutfak'); assert.equal(R0('', 'lhd:ceiling-main-only', 'Giriş Ambiyans', '', 'Salon'), 'giris'); assert.equal(R0('', 'lhd:wc-ceiling-light', 'Alt Kat'), 'wc'); assert.equal(R0('', 'lhd:balcony-ceiling-light', 'Tavan'), 'balkon');
  assert.equal(R0('ofis', 'lhd:wc-ceiling-light', 'Mutfak'), 'ofis'); assert.equal(R0('<x>', 'mdi:x', 'Tavan', undefined, 'Yatak Odası'), 'yatak'); assert.equal(R0('', 'mdi:x', 'ÇOCUK ODASI'), 'cocuk'); assert.equal(R0('', 'mdi:x', 'Bathroom ceiling'), 'banyo'); assert.equal(R0('', 'mdi:x', 'Tavan'), 'salon'); assert.equal(R0('', 'mdi:x', 'GİRİŞ'), 'giris');
});

test('simge → sahne: bütün setin beklenen eşlemesi (scene_map.json); desen değişirse fark burada görünür', () => {
  const M = JSON.parse(R('tests/scene_map.json')), got = {};
  Object.keys(ICONS).forEach((k) => { const t = X.type(k, 'switch'); if (t) (got[t] = got[t] || []).push(k); });
  assert.deepEqual(JSON.parse(JSON.stringify(got)), M);
  // adı cihaza benzeyen ama o cihaz olmayanlar
  ['lhd:coffee-table', 'mdi:radiobox-blank', 'lhd:baby-monitor', 'mdi:theater', 'lhd:power-strip', 'lhd:laundry-basket', 'mdi:light-switch', 'mdi:lightning-bolt', 'lhd:wall-switch-decoupled'].forEach((k) => assert.equal(X.type(k, 'switch'), '', k));
});
test('biçim ipucu: üretici, model ve addan en yakın genel biçim; bilinmeyen cihazda boş', () => {
  const H = (...n) => X.hint(n);
  assert.equal(H('Sony Interactive Entertainment', 'PlayStation 5'), 'konsoldik'); assert.equal(H('Microsoft', 'Xbox Series X'), 'konsolkutu'); assert.equal(H('Nintendo', 'Switch'), 'konsolel');
  assert.equal(H('Apple', 'HomePod mini'), 'hopkure'); assert.equal(H('Apple', 'HomePod'), 'hopsilindir'); assert.equal(H('Sonos', 'Arc'), 'hopsoundbar'); assert.equal(H('Sonos', 'Era 100'), 'hopkompakt'); assert.equal(H('Sonos', 'Roam'), 'hoptasinir');
  assert.equal(H('Shelly', 'Plug S', 'Mutfak prizi'), ''); assert.equal(H(null, undefined), ''); assert.equal(H('Search', 'march'), ''); assert.equal(H('Arc Lamba'), '');
  const N = (l, ...dev) => Object.assign(l, { dev });
  assert.equal(X.pick('mdi:speaker', 'media_player', {}, N(['Salon'], 'Sonos', 'Arc')), 'hopsoundbar'); assert.equal(X.pick('mdi:television', 'media_player', {}, N(['Oyun'], 'Microsoft', 'Xbox')), 'konsolkutu');
  assert.equal(X.pick('lhd:smart-speaker-mini', 'media_player', { icon: 'lhd:smart-speaker-mini' }, N(['Salon'], 'Sonos', 'Arc')), 'hopkure'); assert.equal(X.pick('mdi:power-plug', 'switch', {}, N(['Xbox prizi'])), 'konsolkutu'); assert.equal(X.pick('lhd:table-lamp-dome', 'switch', {}, N(['Echo lambası'])), 'masa');
});
test('üç durum: açık ama çalışmayan cihaz hazır sayılır', () => {
  assert.equal(X.idle(st('climate.a', 'heat', { hvac_action: 'idle' })), true); assert.equal(X.idle(st('climate.a', 'off')), false); assert.equal(X.idle(st('media_player.a', 'paused')), true); assert.equal(X.idle(st('media_player.a', 'standby')), false);
  assert.equal(X.idle(st('vacuum.a', 'docked')), false); assert.equal(X.idle(st('vacuum.a', 'error')), true); assert.equal(X.idle(st('switch.a', 'on')), true); assert.equal(X.idle(st('switch.a', 'unavailable')), false);
});
test('beyazın tonu Kelvin ile kesintisiz değişir; Kelvin yoksa bildirilen renkten bulunur', () => {
  const b = (a) => +/,(\d+)\)$/.exec(X.white(a)[0])[1]; let p = b({ color_temp_kelvin: 2000 });
  for (let K = 2000; K <= 5500; K += 100) { const v = b({ color_temp_kelvin: K }); assert.ok(v >= p && v - p < 20, K); p = v; }
  assert.ok(b({ rgb_color: [255, 180, 100] }) < b({ rgb_color: [255, 250, 245] })); assert.equal(X.white({ rgb_color: [220, 235, 255] })[0], 'rgb(194,217,255)'); assert.equal(X.white({ rgb_color: [0, 0, 0] })[0].indexOf('NaN'), -1);
});
test('bu ekranın sınırı ortak ayarı yalnız aşağı çeker', () => {
  S.live_icons = 'all'; X.screenSet('icons'); assert.equal(X.of({}, {}), 'icons'); assert.equal(X.of({ live: 'off' }, {}), ''); X.screenSet('off'); assert.equal(X.of({ live: 'all' }, {}), ''); X.screenSet('auto:icons'); assert.equal(X.of({}, {}), 'icons'); X.screenSet(''); assert.equal(X.of({}, {}), 'all'); delete S.live_icons;
  X.screenSet('icons'); assert.equal(X.of({}, {}), ''); X.screenSet('');
});

test('sahne listesi: her sahne tam bir grupta; kapı ve garaj cover olarak kendi sahnesinde', () => {
  const all = [].concat(...X.GR.map((g) => g[2])); assert.deepEqual(all.slice().sort(), Object.keys(X.SCN).sort()); assert.equal(new Set(all).size, all.length); X.GR.forEach((g) => assert.ok(g[0] && g[1]));
  assert.equal(X.type('mdi:garage', 'cover'), 'garajkapi'); assert.equal(X.type('mdi:gate-open', 'cover'), 'bahcekapi'); assert.equal(X.type('mdi:roller-shade', 'cover'), 'perde'); assert.equal(X.type('mdi:alarm-light', 'siren'), 'siren'); assert.equal(X.type('lhd:plant-grow-light', 'light'), 'evbitki');
});
test('sahne CSS: hareketler yalnız transform ve opacity; hareketi azalt kuralı var', () => {
  const css = R('src/base.css'), K = css.match(/@keyframes (?:sn|lv)[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g) || []; assert.ok(K.length > 40);
  K.forEach((k) => (k.match(/[;{]\s*([a-z-]+)\s*:/g) || []).forEach((x) => assert.match(x, /transform|opacity|animation-timing-function/, k.slice(0, 60))));
});

test('sahnelerde vector-effect yok (her karede bütün sayfayı yeniden yerleştiriyordu)', () => { assert.ok(!/vector-effect/.test(R('src/scenes.js') + R('src/scenes2.js') + R('src/scenes3.js') + R('src/scenes4.js') + R('src/scenes5.js') + R('src/scenes6.js'))); });
test('klima ve süpürge karosu: simgesi termostat olsa da türünden sahne', () => {
  const P = (id, s, a, k) => X.pick(k || 'mdi:thermostat', id.split('.')[0], {}, [], st(id, s, a));
  assert.equal(P('climate.a', 'heat', { hvac_modes: ['off', 'heat'] }), 'isitici'); assert.equal(P('climate.a', 'cool', { hvac_modes: ['off', 'heat', 'cool'] }), 'klima'); assert.equal(P('vacuum.a', 'docked', {}, 'mdi:x'), 'robot'); assert.equal(P('lock.a', 'locked', {}, 'mdi:x'), 'kilit'); assert.equal(P('switch.a', 'on', {}, 'mdi:x'), '');
});

test('Stil seç: karo çizimi önizlemeye ve kayda gider; Sade ayarı siler', () => {
  const A = R('src/admin.js'); assert.match(A, /data-ak="live:'/); assert.match(A, /s\.live_icons = K\.live === 'auto' \? null : K\.live;/); assert.match(A, /K\.live !== K\.live0/); assert.match(A, /delete s\.live_icons/);
});

test('paketle gelmeyen yazı tipi adı kullanılmaz (bilgisayarda eksik harfli kopyası kurulu olabilir)', () => { assert.ok(!/font-family:[^;]*Archivo/.test(R('src/admin.css') + R('src/base.css'))); });

test('sahne biçimi: öğe, bölüm, pano sırasıyla; bilinmeyen değer yok sayılır, varsayılan kapalıyken sade', () => {
  assert.equal(X.sf({}, {}), 'calm'); S.scene_form = 'full'; assert.equal(X.sf({}, {}), 'full'); assert.equal(X.sf({}, { form: 'calm' }), 'calm'); assert.equal(X.sf({ form: 'full' }, { form: 'calm' }), 'full'); S.scene_form = 'win'; assert.equal(X.sf({}, {}), 'calm'); S.scene_form = '<x>'; assert.equal(X.sf({ form: 'q' }, null), 'calm'); delete S.scene_form;
});

test('kapalı hâl tek ölçüde: her sahnenin alanı ölçülü, hepsi aynı merkezde ve benzer büyüklükte; açıkken cihaz kesilmez', () => {
  const names = Object.keys(X.SCN).filter((k) => k !== 'genel'), sz = {};
  names.forEach((k) => {
    const b = X.BX[k]; assert.ok(b && b.length === 4, k + ' ölçülmemiş (node dev/sahne_olc.js yaz)');
    ['s', 'b', 'w', 't'].forEach((f) => {
      const h = X.svg(k, f, ''), v = h.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), m = h.match(/--at:translate\(([-\d.]+)px,([-\d.]+)px\) scale\(([\d.]+)\)/).slice(1).map(Number);
      const o = X.MX[k] || 0.5, cx = m[0] + m[2] * (b[0] + b[2] * o), cy = m[1] + m[2] * (b[1] + b[3] / 2);
      assert.ok(Math.abs((cx - v[0]) / v[2] - 0.5) < 0.01 && Math.abs((cy - v[1]) / v[3] - (f === 'w' ? 0.5 : 0.42)) < 0.01, k + ' ' + f + ' ortada değil');
      assert.ok(b[2] * m[2] / v[2] < 0.67 && b[3] * m[2] / v[3] < 0.55, k + ' ' + f + ' taşıyor');
      assert.ok(b[2] * m[2] / v[2] * Math.max(o, 1 - o) < 0.45, k + ' ' + f + ' kenara yaslanıyor');   // asıl cihaz ortada, yanındaki parça karonun içinde
      if (f === 's') sz[k] = Math.sqrt(b[2] * b[3]) * m[2] / v[2];
      if (X.LTS.indexOf(k) < 0 && X.OWN.indexOf(k) < 0) assert.ok(b[1] > v[1] && b[1] + b[3] < v[1] + v[3], k + ' ' + f + ' kesiliyor');
    });
  });
  Object.keys(X.MX).forEach((k) => assert.ok(X.SCN[k] && X.MX[k] > 0.3 && X.MX[k] < 0.7, k));
  assert.ok(Math.abs(sz.camasir - sz.bulasik) < 0.02 && Math.abs(sz.camasir - sz.kurutma) < 0.05 && Math.abs(sz.camasir - sz.yazici) < 0.05);
});

test('odası bilinen lamba kapalıyken de odasını belli eder; oda bilinmiyorsa yalnız lamba', () => {
  assert.deepEqual(Object.keys(X.RB).sort(), Object.keys(X.ROOM).sort());
  X.ROOMED.forEach((t) => {
    assert.ok(!/class="snk"/.test(X.svg(t, 's', '')), t);
    const seen = new Set(Object.keys(X.ROOM).map((r) => { const h = X.svg(t, 's', r), k = h.match(/<g class="snk" style="--at:translate\([^)]+\) scale\(([\d.]+)\)[^>]*>(.{40})/); assert.ok(k && +k[1] > 0.5, t + ' ' + r); return h.slice(h.indexOf('snk')); }));
    assert.equal(seen.size, Object.keys(X.ROOM).length);
  });
});

test('yavaş ekran ölçümü: gerçekten yavaşsa hafifler; arkada kalan pencere (saniyede 1 kare) yavaş sayılmaz', () => {
  const run = (hz) => {
    let t = 0, q = [], done = 0; const m = {}; const c = { lpSettings: () => ({}), document: { hidden: false }, performance: { now: () => t }, localStorage: { getItem: (k) => m[k] || null, setItem: (k, v) => { m[k] = v; }, removeItem: (k) => { delete m[k]; } }, setTimeout: (f, ms) => { q.push([t + ms, f]); }, requestAnimationFrame: (f) => { q.push([t + 1000 / hz, f]); } };
    vm.createContext(c); vm.runInContext(R('src/live.js') + ';this.P = lpLvProbe', c); c.P(() => { done++; });
    while (q.length && t < 400000) { q.sort((a, b) => a[0] - b[0]); const [w, f] = q.shift(); t = w; f(); }
    return [done, m['lhd-live'] || ''];
  };
  assert.deepEqual(run(60), [0, '']); assert.deepEqual(run(1), [0, '']); assert.deepEqual(run(10), [1, 'auto:icons']);
});

test('kontrol kartları: Canlı yalnız ayar live iken ve ekran hafif çizimde değilken; sahne yazı yenilenince yeniden kurulmaz', () => {
  const src = R('src/panel-card.js'), a = src.slice(src.indexOf('function lpClimStyle()'), src.indexOf('const LP_HVAC'));
  const c = { s: {}, scr: '' }; c.lpSettings = () => c.s; c.lpLvScreen = () => c.scr; vm.createContext(c); vm.runInContext(a + ';this.S = lpClimStyle; this.W = lpClimRow; this.L = lpClimLive', c);
  assert.deepEqual([c.S(), c.W(), c.L()], ['halo', false, false]);
  c.s = { climate_style: 'rows' }; assert.deepEqual([c.S(), c.W(), c.L()], ['rows', true, false]);
  c.s = { climate_style: 'live' }; assert.deepEqual([c.S(), c.W(), c.L()], ['live', true, true]);
  c.scr = 'icons'; assert.deepEqual([c.W(), c.L()], [true, false], 'hafif ekranda sade satır');
  c.scr = ''; c.s = { climate_style: 'xx' }; assert.equal(c.S(), 'halo');
  assert.ok(/W\.innerHTML = '<div class="cv1">/.test(src), 'yazılar kendi kutusunda yenilenir');
});

test('üretici ve modelden biçim: Hue ve Govee ışıkları; öğede simge seçiliyse simge kazanır', () => {
  const h = (...d) => X.hw({ dev: d });
  const M = [['Signify Netherlands B.V.', 'Hue play', 'TV sol', 'isikbar'], ['Signify', 'Hue Play gradient lightstrip 65', '', 'tv'], ['Signify', 'Play gradient light tube compact', '', 'tvtup'], ['Signify', 'Hue Play wall washer', '', 'duvaryika'], ['Signify', 'Hue go', '', 'kase'], ['Signify', 'Hue Go portable table lamp', '', 'mantar'], ['Signify', 'Hue iris', '', 'egikkure'], ['Signify', 'Hue bloom', '', 'egikkure'],
    ['Signify', 'Signe gradient floor', '', 'cubuklamba'], ['Signify', 'Signe gradient table', '', 'cubukmasa'], ['Signify', 'Hue color lamp', '', 'ampul'], ['Signify', 'Hue Centris ceiling', '', 'spotbar'], ['Signify', 'Hue lightstrip plus', '', 'gizli'], ['Signify', 'Hue Lily outdoor spot', '', 'bahcespot'],
    ['Govee', 'H60B0', '', 'dalga'], ['Govee', 'H60B2', '', 'uckollu'], ['Govee', 'H605C', '', 'tv'], ['Govee', 'H6046', '', 'isikbar'], ['Govee', 'H80A4', '', 'tavanhalekare'], ['Govee', 'H60A1', '', 'tavanhale'], ['Govee', 'H618A', '', 'gizli'], ['Govee', 'H61A2', '', 'neonhalat'], ['Govee', 'H1630', '', 'fenerlamba'], ['Govee', 'H6079', '', 'cubuklamba'], ['Govee', 'H6061', '', 'altigen'], ['Govee', 'H70B1', '', 'isikperde'], ['Govee', 'H705D', '', 'sacak'], ['Govee', 'H7076', '', 'yukariasagikutu'], ['Govee', 'H7075', '', 'duvarpanel'], ['Signify', 'Econic outdoor wall light', '', 'fenerduvar'], ['Signify', 'Econic outdoor post light', '', 'fenerdirek'], ['Signify', 'Amarant linear outdoor light', '', 'lineerspot'], ['IKEA', 'TRADFRI', '', '']];
  M.forEach((r) => assert.equal(h(r[0], r[1], r[2]), r[3], r[1]));
  const st = { entity_id: 'light.x', state: 'on', attributes: {} }, nm = (n, d) => { const L = [n]; L.dev = d; return L; };
  assert.equal(X.pick('mdi:lightbulb', 'light', {}, nm('Play Sol', ['Signify', 'Hue play', '']), st), 'isikbarsol');
  assert.equal(X.pick('mdi:lightbulb', 'light', {}, nm('Sağ ışık', ['Signify', 'Hue play', '']), st), 'isikbarsag');
  // tek armatürün iki ışığı: ana ışık ve ambiyans adından ayrılır
  [['Salon', 'tavanhalekare'], ['Salon Ambiyans', 'tavanambkare'], ['Salon Ana Işık', 'tavananakare'], ['Main light', 'tavananakare']].forEach((r) => assert.equal(X.pick('mdi:lightbulb', 'light', {}, nm(r[0], ['Govee', 'H60A4', '']), st), r[1], r[0]));
  assert.equal(X.pick('lhd:floor-lamp-arc', 'light', { icon: 'lhd:floor-lamp-arc' }, nm('x', ['Govee', 'H60B0', '']), st), 'lamba');
  assert.equal(X.pick('mdi:curtains', 'cover', {}, nm('Salon sol perde', []), { entity_id: 'cover.x', state: 'open', attributes: {} }), 'perdesol');
});

test('senaryo ve oda düğmesinin çizimi adından bulunur (TR, EN)', () => {
  [['Tüm ışıkları aç', 'senac'], ['Tüm evi kapat', 'senkapa'], ['All off', 'senkapa'], ['Good night', 'senuyku'], ['Günaydın', 'sengunaydin'], ['Film zamanı', 'senfilm'], ['Movie', 'senfilm'], ['Günlük ışıkları aç', 'sengunluk'], ['Eve geldim', 'sengeldim'], ['Evden çıkış', 'sencikis'], ['Balkon Keyfi', 'senbalkon'], ['Akşam yemeği', 'senyemek'], ['Bebek uykusu', 'senbebek'], ['Kahvaltı', 'senkahve'], ['Oyun', 'senoyun'], ['Toplantı', 'sentoplanti'], ['Misafir', 'senmisafir'], ['Parti', 'senparti'], ['Xyz', 'sengenel']].forEach((r) => assert.equal(X.act(r[0], ''), r[1], r[0]));
  assert.deepEqual(Array.from(X.nav('Mutfak', '')), ['tavan', 'mutfak']); assert.deepEqual(Array.from(X.nav('Ev', '')), ['evim', '']); assert.equal(X.nav('Zzz', 'mdi:cog'), null);
});

test('senaryo ve oda düğmesi ayarları: panelde, profilde ve sunucuda aynı anahtarlar; varsayılan kapalı', () => {
  const A = R('src/admin.js'), P = R('custom_components/lemur_home_dashboard/safety.py'), T = R('src/store.js');
  ['act_live', 'nav_live'].forEach((k) => { assert.ok(P.indexOf('"' + k + '"') > 0, k); assert.ok(T.indexOf("'" + k + "'") > 0, k); });
  assert.match(A, /seg\('act_live', lpActOf\(s\.act_live, s\.live_icons\)/); assert.match(A, /data-f="tab\.scene"/); assert.match(A, /opt\('clim:live'/);
  assert.match(A, /if \(k === 'scene'\) \{ setS\('live', f\.live\); setS\('scene', f\.scene\); \}/);
});

test('canlı kart: konfor seviyesi Halo kartının hesabıyla aynı; süpürgenin pili sensörden de okunur', () => {
  const src = R('src/panel-card.js'), a = src.slice(src.indexOf('const lpVacIds'), src.indexOf('// klimanın son çalıştığı mod'));
  const K = function () {}; K.allDefaults = () => ({ kind: 'auto' }); K.prototype._model = function () { return { t: 25, main: {}, lost: false, kind: this._config.kind === 'radiator' ? 'radiator' : 'ac', label: 'humid', tone: ['off', 'comfort'], band: { rgb: '40,190,100' } }; }; K.prototype._haloStyle = () => { throw new Error('x'); };
  const c = { customElements: { get: () => K }, lpNum: (s) => (s && isFinite(parseFloat(s.state)) ? parseFloat(s.state) : null) }; vm.createContext(c); vm.runInContext(a + ';this.C = lpClimConf; this.B = lpVacBat', c);
  assert.deepEqual([c.C({}, { entity: 'climate.a' }, 'tr').w, c.C({}, { entity: 'climate.a' }, 'en').w, c.C({}, { entity: 'climate.a', kind: 'radiator' }, 'tr').w, c.C({}, { entity: 'climate.a' }, 'tr').rgb], ['Nemli', 'Humid', 'Konforlu', '40,190,100']);
  assert.equal(c.B({ 'sensor.r_battery': { state: '71' } }, { entity: 'vacuum.r' }, {}), 71); assert.equal(c.B({}, { entity: 'vacuum.r' }, { battery_level: 60 }), 60); assert.equal(c.B({}, { entity: 'vacuum.r' }, {}), null);
});

test('son senaryo canlı kalır: en son çalışan betik ya da sahne; anlık iş hepsini söndürür, 12 saat sonra biter', () => {
  const now = Date.now(), iso = (m) => new Date(now - m * 60000).toISOString(), T = [{ sections: [{ entities: [{ name: 'Film', action: { service: 'script.turn_on', data: { entity_id: 'script.film' } } }, { name: 'Uyku', action: { service: 'script.uyku' } }, { entity: 'scene.rahat', name: 'Rahat' }, { name: 'Tüm evi kapat', action: { service: 'script.turn_on', target: { entity_id: 'script.kapa' } } }] }] }];
  const S = (f, u, r, k) => ({ 'script.film': { state: 'off', attributes: { last_triggered: f && iso(f) } }, 'script.uyku': { state: 'off', attributes: { last_triggered: u && iso(u) } }, 'scene.rahat': { state: r ? iso(r) : 'unknown', attributes: {} }, 'script.kapa': { state: 'off', attributes: { last_triggered: k && iso(k) } } });
  const cur = (s) => { const L = X.all(T, s), k = X.cur(L, s), o = L.filter((x) => x.key === k)[0]; return o ? o.it.name : ''; };
  assert.equal(cur(S(5, 60, 90, 300)), 'Film'); assert.equal(cur(S(50, 4, 90, 300)), 'Uyku'); assert.equal(cur(S(50, 40, 1, 300)), 'Rahat'); assert.equal(cur(S(50, 40, 90, 2)), '', 'evi kapat söndürür'); assert.equal(cur(S(800, 0, 0, 0)), '', '12 saat'); assert.equal(cur(S(0, 0, 0, 0)), '');
});

test('perde çeşidi: simgeden, addan, cihaz sınıfından; dikey storda yan', () => {
  assert.equal(X.cov('lhd:zebra-blind', '', '', true), 'storzebra'); assert.equal(X.cov('mdi:window-shutter', '', '', true), 'panjur'); assert.equal(X.cov('mdi:curtains', 'Salon Stor', '', true), 'stor'); assert.equal(X.cov('', 'Mutfak', 'shutter', false), 'panjur'); assert.equal(X.cov('mdi:curtains', 'Salon', 'curtain', true), '');
  const st = { entity_id: 'cover.x', state: 'open', attributes: {} }, p = (n, ic) => { const L = [n]; L.dev = []; return X.pick(ic || 'mdi:curtains', 'cover', { icon: ic || 'mdi:curtains' }, L, st); };
  assert.equal(p('Dikey stor sağ'), 'dikeystorsag'); assert.equal(p('Dikey stor sol'), 'dikeystor'); assert.equal(p('Sol perde'), 'perdesol'); assert.equal(p('Panjur', 'mdi:window-shutter'), 'panjur'); assert.equal(p('Tente'), 'tente');
});

test('canlı kart: oda simgesi verilmiş klima ve petekte eşya değil cihaz çizilir', () => {
  const f = vm.runInContext('lpScnClvK', ctx);
  ['mdi:desktop-tower-monitor', 'mdi:bed', 'mdi:sofa-outline', 'lhd:room-bathroom', ''].forEach((k) => assert.ok(['', 'klima', 'isitici'].indexOf(vm.runInContext('lpScnType', ctx)(f(k, false), 'climate')) >= 0, k));
  assert.equal(f('mdi:radiator', false), 'mdi:radiator'); assert.equal(f('mdi:robot-vacuum', true), 'mdi:robot-vacuum'); assert.equal(f('mdi:desktop-tower-monitor', false), '');
assert.ok(!/clv\.tall/.test(R('src/base.css'))); assert.match(R('src/base.css'), /\.box\.fill > \.clr\.clv \{[^}]*max-height: 150px/, 'kutuyu doldururken çok az uzar');
});

test('değer kartının çizimi: makine, evin gücü, cihaz sınıfı, ad, birim; elle seçilen önce gelir', () => {
  const f = vm.runInContext('lpScnVal', ctx), st = (id, a, s) => ({ entity_id: id, state: s || '1', attributes: a || {} });
  const v = (a, it, id) => f(st(id || 'sensor.x', a), it || {}, '');
  assert.equal(v({ device_class: 'temperature' }), 'termometre'); assert.equal(v({ device_class: 'carbon_dioxide' }), 'havakalite'); assert.equal(v({}, {}, 'sensor.lhd_ev_power'), 'evguc'); assert.equal(v({ unit_of_measurement: 'kWh' }), 'enerji');
  assert.equal(v({ friendly_name: 'Yem Saati' }, { icon: 'mdi:fish' }), 'balikyemi'); assert.equal(v({ friendly_name: 'KH' }), 'testtupu'); assert.equal(v({ friendly_name: 'Bilinmeyen' }), 'gosterge'); assert.equal(v({ device_class: 'temperature' }, { scene: 'nemolcer' }), 'nemolcer');
});

test('ikili sensörün çizimi cihaz sınıfından; öğede simge seçildiyse simgeden', () => {
  const p = (dc, it) => { const L = ['X']; L.dev = []; return X.pick((it && it.icon) || 'mdi:water', 'binary_sensor', it || {}, L, { entity_id: 'binary_sensor.x', state: 'on', attributes: { device_class: dc } }); };
  assert.equal(p('moisture'), 'sukacagi'); assert.equal(p('door'), 'kapi'); assert.equal(p('window'), 'pencere'); assert.equal(p('motion'), 'hareket'); assert.equal(p('door', { icon: 'mdi:garage' }) !== 'kapi', true);
});

test('hiç kapatılmayan ışık oda düğmesini yakmaz: eşitleme kutusu kendiliğinden, öbürleri öğe ayarından', () => {
  const f = vm.runInContext('lpNoLit', ctx), L = vm.runInContext('lpTabLit', ctx);
  assert.equal(f({ name: 'Sync Box' }), true); assert.equal(f({ name: 'Sync Box', nolit: false }), false); assert.equal(f({ name: 'Tavan' }), false); assert.equal(f({ name: 'Tavan', nolit: true }), true);
  assert.deepEqual(Array.from(L({ sections: [{ entities: ['light.a', { entity: 'light.sync_box_govee' }, { entity: 'light.b', nolit: true }, { entity: 'light.c' }] }] }, { 'light.sync_box_govee': { entity_id: 'light.sync_box_govee', attributes: {} } })), ['light.a', 'light.c']);
});

test('enerji kartlarının çizimi addan bulunur; ayar profilde de geçerli', () => {
  const f = vm.runInContext('lpEnScn', ctx);
  assert.equal(f('Işıklar', 'mdi:lightbulb'), 'ampul'); assert.equal(f('Bilgisayar ve TV', ''), 'ekran'); assert.equal(f('Alt Kat PC', ''), 'oyunpc'); assert.equal(f('Beyaz Eşyalar', ''), 'buzdolabi'); assert.equal(f('Klima ve Kombi', ''), 'kombi'); assert.equal(f('Altyapı', ''), 'modem'); assert.equal(f('Diğer', 'mdi:lightning-bolt'), 'priz');
  assert.ok(R('src/store.js').indexOf("'en_live'") > 0 && R('custom_components/lemur_home_dashboard/safety.py').indexOf('"en_live"') > 0);
});

test('kapalı çizimler küçük: kapalı pano kalabalık görünmesin', () => { assert.match(R('src/scenes.js'), /let LP_SCN_Q = 0\.72;/); });

test('varsayılan: sahneli panoda senaryo basınca canlanır, seçilen oda canlanır; sade pano güncellemeyle değişmez; "off" sade', () => {
  const a = vm.runInContext('lpActOf', ctx), n = vm.runInContext('lpNavOf', ctx);
  assert.deepEqual([a(undefined, 'all'), a(undefined, ''), a('keep', 'all'), a('off', 'all'), a('flash', '')], ['flash', 'off', 'keep', 'off', 'flash']);
  assert.deepEqual([n(undefined, 'all'), n(undefined, ''), n('lit', ''), n('off', 'all')], ['sel', 'off', 'lit', 'off']);
});

test('değer kartı tek renk: çizim, yazı ve zemin değerin bölgesinin renginde; sayı büyük', () => {
  const c = R('src/base.css'), j = R('src/panel-card.js');
  assert.match(c, /\.clv\.cvq:not\(\.na\) \.snr[^{]*\{ stroke: var\(--clc\) !important/); assert.match(c, /\.clv\.cvq:not\(\.na\) > \.scnb \.snbg \{ opacity: 0\.3/); assert.match(c, /\.cvx strong \{[^}]*font-size: 22px/);
  assert.ok(!/LP_CV_V|cvsc/.test(c + j));
});
