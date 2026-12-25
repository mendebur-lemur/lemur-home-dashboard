// Canlı simgeler ve sahneler (src/live.js, src/scenes.js): saf işlevler
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const R = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const ICONS = JSON.parse(R('custom_components/lemur_home_dashboard/frontend/mdi-color.json'));
const S = {}; const ctx = { lpSettings: () => S, lpCyIs: (st) => !!(st.attributes && st.attributes.lhd_cycle), lpSpan: (it, c) => { const m = /^(\d)x(\d)$/.exec(it.size || ''); return m ? [Math.min(+m[1], c), +m[2]] : [1, 1]; } };
vm.createContext(ctx); vm.runInContext(R('src/live.js') + R('src/scenes.js') + R('src/scenes2.js') + ';this.X = { RB: LP_SCN_RB, ROOM: LP_SCN_ROOM, ROOMED: LP_SCN_ROOMED, svg: lpScnSvg, BX: LP_SCN_BX, OWN: LP_SCN_OWN, LTS: LP_SCN_LTS, sf: lpSfOf, GR: LP_SCN_GR, idle: lpLiveIdle, hint: lpScnHint, pick: lpScnPick, white: lpScnWhite, screen: lpLvScreen, screenSet: lpLvScreenSet, bc: lpScnBc,  T: LP_LV_T, SCN: LP_SCN, DEV: LP_SCN_DEV2.concat(LP_SCN_DEV), LT: LP_SCN_LT, parts: lpLvParts, icon: lpLiveIcon, run: lpLiveRun, rgb: lpLiveRgb, type: lpScnType, fit: lpScnFit, svg: lpScnSvg, mode: lpLiveMode, of: lpLvOf, room: lpScnRoom, ROOM: LP_SCN_ROOM, RN: LP_SCN_RN, N: LP_SCN_N, roomed: LP_SCN_ROOMED };', ctx);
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
  const T = { 'lhd:strip-sofa-under': 'koltuk', 'lhd:tv-top-strip': 'tv', 'lhd:strip-kitchen-under-upper': 'mutfak', 'lhd:strip-kitchen-upper-top': 'mutfakust', 'lhd:stairs-under': 'merdiven', 'lhd:stairs-top-ceiling': 'tavan', 'lhd:balcony-ceiling-light': 'tavan', 'lhd:balcony-light': 'dis', 'lhd:curtain-pelmet-light': 'perdelik', 'lhd:strip-desk-edge': 'masaustu', 'lhd:floor-lamp-halo-lantern': 'ayakli', 'lhd:floor-lamp-arc': 'lamba', 'lhd:ceiling-main-only': 'tavan', 'lhd:ceiling-backlight-only': 'hale', 'lhd:drop-ceiling-strip': 'gizli', 'lhd:wc-ceiling-light': 'tavan', 'mdi:lightbulb': 'sarkit' };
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

test('sahnelerde vector-effect yok (her karede bütün sayfayı yeniden yerleştiriyordu)', () => { assert.ok(!/vector-effect/.test(R('src/scenes.js') + R('src/scenes2.js'))); });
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
      const cx = m[0] + m[2] * (b[0] + b[2] / 2), cy = m[1] + m[2] * (b[1] + b[3] / 2);
      assert.ok(Math.abs((cx - v[0]) / v[2] - 0.5) < 0.01 && Math.abs((cy - v[1]) / v[3] - (f === 'w' ? 0.5 : 0.42)) < 0.01, k + ' ' + f + ' ortada değil');
      assert.ok(b[2] * m[2] / v[2] < 0.67 && b[3] * m[2] / v[3] < 0.55, k + ' ' + f + ' taşıyor');
      if (f === 's') sz[k] = Math.sqrt(b[2] * b[3]) * m[2] / v[2];
      if (X.LTS.indexOf(k) < 0 && X.OWN.indexOf(k) < 0) assert.ok(b[1] > v[1] && b[1] + b[3] < v[1] + v[3], k + ' ' + f + ' kesiliyor');
    });
  });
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
