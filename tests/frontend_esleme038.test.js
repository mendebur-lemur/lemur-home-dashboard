'use strict';
// v0.38: ad ve simgeden çizime eşleme. Bir sözcüğün içinde geçen kısa kalıplar, büyük I, kapatan düğmeler
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const R = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const c = { lpSettings: () => ({}), lpCyIs: () => false, lpMdicRaw: () => '' }; vm.createContext(c);
vm.runInContext(['live', 'scenes', 'scenes2', 'scenes3', 'scenes4', 'scenes5', 'scenes6'].map((f) => R('src/' + f + '.js')).join('\n') + ';this.X = { act: lpActPick, nav: lpNavPick, en: lpEnScn, val: lpScnVal, pick: lpScnPick, hw: lpScnHw, type: lpScnType, cols: lpActCols, svg: lpScnSvg }', c);
const X = c.X, all = (f, L) => L.forEach((r) => assert.equal(f(r[0], r[2] || ''), r[1], r[0]));

test('senaryo: kapatan düğme yer adından önce; perde ve alarm kendi çizimini korur', () => {
  all(X.act, [['Balkonu kapat', 'senkapa'], ['Bahçe ışıklarını kapat', 'senkapa'], ['Turn off garden lights', 'senkapa'], ['Licht aus', 'senkapa'], ['Perdeleri kapat', 'perde'], ['Alarmı kapat', 'senguvenlik'], ['Evden çıkarken kapat', 'sencikis'], ['Alle Lichter an', 'senac'], ['Balkon keyfi', 'senbalkon']]);
});
test('senaryo: sözcüğün içinde geçen kısa kalıp tutmaz (TR, EN, DE)', () => {
  all(X.act, [['Nachtmodus', 'sengece'], ['Partymodus', 'senparti'], ['Kinomodus', 'senfilm'], ['Visitors', 'senmisafir'], ['Update', 'sengenel'], ['Get ready', 'sengenel'], ['Okul', 'sengenel'], ['Network', 'sengenel'], ['Workout', 'kosubandi'], ['Spaß', 'sengenel'], ['Storage', 'sengenel'], ['Transport', 'sengenel']]);
  all(X.act, [['Çay', 'senmisafir'], ['Isıt', 'isitici'], ['IŞIKLAR', 'sengunluk'], ['Bahçeyi sula', 'sulama'], ['Date night', 'senromantik'], ['Aufwachen', 'sengunaydin']]);
  all(X.act, [['Zz', 'senoyun', 'lhd:scene-gaming'], ['Zz', 'senaksam', 'mdi:weather-sunset'], ['Zz', 'kuvet', 'mdi:bathtub'], ['Zz', 'sengenel', 'mdi:cog']]);
});
test('oda düğmesi: üst kat merdiven değil, termometre ev değil, şimşekli hava enerji değil', () => {
  const n = (a, b) => { const r = X.nav(a, b); return r ? r.join('/') : ''; };
  all(n, [['Upstairs', ''], ['Stairs', 'tavan/merdiven'], ['Kinomodus', ''], ['IPC', ''], ['PC Odası', 'tavan/ofis'], ['Embedded', ''], ['Bedroom', 'tavan/yatak'], ['İklim', '', 'mdi:home-thermometer'], ['Hava', '', 'mdi:weather-lightning'], ['Zz', 'evim/', 'mdi:home-outline'], ['Zz', 'enerji/', 'mdi:home-lightning-bolt'], ['Energie', 'enerji/'], ['Tüm Ev', 'evim/']]);
});
test('enerji: büyük I, sözcük içi kalıplar ve sık cihazlar', () => {
  all(X.en, [['Işıklar', 'ampul'], ['Isıtma', 'isitici'], ['ÇAMAŞIR MAKİNESİ', 'camasir'], ['Bahçe ışığı', 'ampul'], ['Energy clamp', 'priz'], ['Home theater', 'priz'], ['Visitor', 'priz'], ['Nintendo Switch', 'konsoldik'], ['Oyun konsolu', 'konsoldik'], ['Çamaşır kurutma makinesi', 'kurutma'], ['Saç kurutma makinesi', 'sackurutma'], ['Su ısıtıcı', 'ketil'], ['Water heater', 'kombi'], ['Akvaryum ısıtıcısı', 'akvaryum'], ['Mikrodalga', 'mikrodalga'], ['Kühlschrank', 'buzdolabi'], ['Waschmaschine', 'camasir'], ['Alt Kat PC', 'oyunpc'], ['Bilgisayar ve TV', 'ekran']]);
});
test('değer: telefon pili ev bataryası değil; hava kalitesi, yağmur, doğalgaz addan ve birimden', () => {
  const v = (n, a) => X.val({ entity_id: 'sensor.x', state: '1', attributes: Object.assign({ friendly_name: n }, a) }, {}, '');
  assert.equal(v('Phone', { icon: 'mdi:battery-80', device_class: 'battery' }), 'pilduzey'); assert.equal(v('Ev', { icon: 'mdi:home-battery' }), 'pil');
  assert.equal(v('Hava Kalitesi'), 'havakalite'); assert.equal(v('Rain today'), 'yagmur'); assert.equal(v('Train'), 'gosterge'); assert.equal(v('Doğalgaz', { unit_of_measurement: 'm³' }), 'gazsayaci'); assert.equal(v('Su', { unit_of_measurement: 'm³' }), 'susayaci'); assert.equal(v('April'), 'gosterge'); assert.equal(v('X', { unit_of_measurement: 'TL' }), 'para'); assert.equal(v('Memory', { icon: 'mdi:memory' }), 'sunucu');
});
test('oynatıcı: hoparlör simgesiyle gelen televizyon ve projeksiyon; Spotify spot lambası değil', () => {
  const p = (n, k, ...dev) => { const L = [n]; L.dev = dev; return X.pick(k, 'media_player', {}, L, { entity_id: 'media_player.x', state: 'on', attributes: {} }); };
  assert.equal(p('Apple TV', 'mdi:cast', 'Apple', 'Apple TV 4K'), 'ekran'); assert.equal(p('Projeksiyon', 'mdi:speaker'), 'projeksiyon'); assert.equal(p('TV hoparlörü', 'mdi:speaker'), 'hoparlor'); assert.equal(p('Spotify', 'mdi:spotify'), 'hoparlor'); assert.equal(p('PS5', 'mdi:television', 'Sony', 'PlayStation 5'), 'konsoldik');
});
test('ışık: Hue ürün adları yalnız Hue cihazında; TV ve kamera simgeleri karışmaz', () => {
  assert.equal(X.hw({ dev: ['x', 'Designer lamp'] }), ''); assert.equal(X.hw({ dev: ['Tuya', 'E27', 'Lily lambası'] }), ''); assert.equal(X.hw({ dev: ['Signify', 'Hue Lily outdoor spot'] }), 'bahcespot'); assert.equal(X.hw({ dev: ['Signify', 'Econic outdoor wall light'] }), 'fenerduvar');
  [['lhd:tv-cabinet-inside', 'tvunite'], ['mdi:cctv', 'projektor'], ['lhd:outdoor-permanent-eave', 'sacak'], ['lhd:outdoor-wall-up-down', 'yukariasagi'], ['lhd:chandelier-candle', 'sarkit'], ['mdi:lamps', 'masa']].forEach((r) => assert.equal(X.type(r[0], 'light'), r[1], r[0]));
});
test('perde: Romantik katlamalı perde değil; garaj cihaz sınıfından', () => {
  const p = (n, k, dc) => { const L = [n]; L.dev = []; return X.pick(k, 'cover', {}, L, { entity_id: 'cover.x', state: 'open', attributes: { device_class: dc } }); };
  assert.equal(p('Romantik köşe', 'mdi:curtains'), 'perde'); assert.equal(p('Roman shade', 'mdi:roller-shade'), 'katlamali'); assert.equal(p('Garage', 'mdi:door-closed', 'garage'), 'garajkapi');
});
test('senaryo düğmesinin çizimi soldan kesilmez; perde açan düğmede perde açılır, kapatanda kapalı kalır', () => {
  ['senrahat', 'sencekim', 'senefekt', 'senbalkon'].forEach((k) => { const v = /viewBox="(\S+)/.exec(X.svg(k, 'a', ''))[1]; assert.ok(+v <= 14, k + ' ' + v); });
  assert.match(X.cols('perde', '#fff', 'Perdeleri aç'), /--cva:0\.22/); assert.ok(!/--cva/.test(X.cols('perde', '#fff', 'Perdeleri kapat'))); assert.ok(!/--cva/.test(X.cols('senfilm', '#fff', 'Film')));
});
