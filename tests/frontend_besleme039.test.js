// Besleme kartı (v0.39): yazılar, yay, tür çizimleri, seçenekler
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const R = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const C = { esc: (x) => String(x), lpIcon: (x) => 'IC:' + x, STORE: { data: {} } }; vm.createContext(C);
vm.runInContext(R('src/pet.js') + ';this.o={L:lpPetLines,P:lpPetPart,K:LP_PET_KINDS,D:LP_PET_DR,C:LP_PET_CLR,I:lpPetIc,T:LP_PET_TXT}', C);
const o = C.o, now = Date.parse('2026-12-26T12:00:00Z'), H = 36e5, rec = (l, d) => ({ last: new Date(now + l * H).toISOString(), due: new Date(now + d * H).toISOString() });
const cat = { name: 'Pamuk', kind: 'cat' }, L = (...a) => Array.from(o.L(...a));
test('kartta iki satır: kalan süre ve ad; türe göre mama ya da yem', () => {
  assert.deepEqual(L('tr', cat, rec(-5, 2.8), now), ['2 sa 48 dk', 'Pamuk']);
  assert.deepEqual(L('tr', cat, rec(-5, 2.8), now, false, '*'), ['2 sa 48 dk', 'Mama Saati']);
  assert.deepEqual(L('tr', { name: 'B', kind: 'bird' }, rec(-12, -0.1), now, false, '*'), ['Yem zamanı', 'Yem Saati']);
  assert.deepEqual(L('tr', cat, rec(-9, -1), now, false, 'Akşam maması'), ['1 sa gecikti', 'Akşam maması']);
  assert.deepEqual(L('tr', { name: 'Y', kind: 'snake' }, rec(-80, 95), now), ['3 gün 23 sa', 'Y']);
  assert.deepEqual(L('tr', cat, {}, now), ['Henüz beslenmedi', 'Pamuk']);
  assert.deepEqual(L('tr', cat, rec(0, 8), now, true), ['Beslendi', 'Geri almak için dokun']);
  assert.deepEqual(L('en', cat, rec(-9, -1), now), ['1 h late', 'Pamuk']);
});
test('yay kalan sürenin payını gösterir; gecikince ve hiç beslenmeyince boş', () => {
  assert.equal(o.P(cat, rec(-6, 2), now), 0.25); assert.equal(o.P(cat, rec(-9, -1), now), 0); assert.equal(o.P(cat, {}, now), 0); assert.equal(o.P(cat, rec(0, 8), now, true), 1);
});
test('her türün çizimi, rengi, adı ve entegrasyonda karşılığı var', () => {
  const adm = R('src/admin.js'), py = /PET_KINDS = \(([^)]*)\)/.exec(R('custom_components/lemur_home_dashboard/safety.py'))[1];
  Object.keys(o.K).forEach((k) => { assert.ok(o.D[k] && o.C[k], k); assert.equal(adm.split(' pk_' + k + ':').length, 3, k); assert.ok(py.indexOf('"' + k + '"') >= 0, k); });
  assert.equal(Object.keys(o.D).length, Object.keys(o.K).length); assert.equal(Object.keys(o.K).length, py.split(',').length);
  assert.deepEqual(Object.keys(o.T.tr).sort(), Object.keys(o.T.en).sort());
});
test('elle seçilmiş simge korunur, seçilmemişse türün çizimi', () => {
  assert.equal(o.I({ kind: 'cat', icon: 'mdi:ladybug' }), 'IC:mdi:ladybug'); assert.match(o.I({ kind: 'cat' }), /^<svg class="pti"/); assert.match(o.I({ kind: 'cat', icon: 'mdi:cat' }), /^<svg/); assert.match(o.I({ kind: 'yok' }), /q-pat/);
});
test('hareketler yalnız .mv ile bir kez oynar, sürekli dönen yok', () => {
  const css = R('src/base.css'), q = css.split('\n').filter((x) => /\.q-/.test(x) && /animation:/.test(x)); assert.ok(q.length > 8);
  q.forEach((x) => { assert.doesNotMatch(x, /infinite/); assert.match(x, /\.mv \.q-/); });
});
