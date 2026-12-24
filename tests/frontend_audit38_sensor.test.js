// Denetim 0.38: Home Assistant 2026.3'ten beri Enerji ayarındaki şebeke kaynağı flow_from listesi taşımaz (tek sayaç, alanlar
// kaynağın kendisinde). Yıl hesabı ve birim fiyat iki biçimden de okunur. Çalıştır: node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '../src/energy.js'), 'utf8');
const ctx = { window: {}, SET: { s: {} }, STORE: { data: {} }, lpSettings: () => ({}), pickLang: () => 'tr', localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(src + '\nthis.E = { LP_EN, lpEnYearIds, lpEnModel };', ctx);
const E = ctx.E, plain = (x) => JSON.parse(JSON.stringify(x));
const price = { stat_energy_from: 'sensor.sayac', stat_cost: null, entity_energy_price: null, number_energy_price: 2.5 };
const OLD = { type: 'grid', flow_from: [price], flow_to: [] };
const NEW = Object.assign({ type: 'grid', stat_energy_to: null }, price);
[['eski', OLD], ['2026.3+', NEW]].forEach((x) => test('şebeke kaynağı, ' + x[0] + ' biçim', () => {
  const p = { energy_sources: [x[1]], device_consumption: [] };
  E.LP_EN.prefs = p;
  assert.deepStrictEqual(plain(E.lpEnYearIds({ cats: [] })), { src: 'grid', ids: ['sensor.sayac'] });
  assert.strictEqual(E.lpEnModel({ states: {} }, p).price, 2.5);
}));
test('yalnız verilen (dışa) sayaç: şebekeden çekilen yok', () => {
  E.LP_EN.prefs = { energy_sources: [Object.assign({}, NEW, { stat_energy_from: null, stat_energy_to: 'sensor.cikis' })] };
  assert.strictEqual(E.lpEnYearIds({ cats: [] }).src, 'panel');
});
