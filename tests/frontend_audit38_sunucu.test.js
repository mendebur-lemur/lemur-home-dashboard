// Sunucu denetimi (0.37.0b1 sonrası): yeni sürüm uyarısı HA açılırken de öğrenilir ve eski sunucu için çıkmaz; kaçan
// değişiklik fark edilir; entegrasyon yokken istekler katlanmaz. Çalıştır: node --test tests/frontend_audit38_sunucu.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '../src/' + f), 'utf8');
const D = 'lemur_home_dashboard/';

// sahte sunucu ve elle ilerletilen saat
function page(o) {
  let now = 0, seq = 0;
  const timers = [], ready = [];
  const S = { version: o.server, up: true, sent: {}, data: { settings: {}, tabs: ['eski'] }, revs: { tabs: 1 }, cb: null };
  const bad = () => Promise.reject({ code: 'unknown_command' });
  const conn = {
    connected: true, commands: new Map(), addEventListener: (k, f) => ready.push(f),
    sendMessagePromise(m) {
      const k = m.type.replace(D, ''); S.sent[k] = (S.sent[k] || 0) + 1;
      if (!S.up) return bad();
      if (k === 'info') return Promise.resolve({ version: S.version });
      if (k === 'get') return Promise.resolve(Object.assign({}, S.data, { revs: Object.assign({}, S.revs) }));
      if (k === 'set') return m.rev !== undefined && m.rev !== (S.revs[m.key] || 0) ? Promise.reject({ code: 'conflict' }) : Promise.resolve({});
      return Promise.resolve({});
    },
    subscribeMessage(cb) {
      S.sent.subscribe = (S.sent.subscribe || 0) + 1;
      if (!S.up) return bad();
      S.cb = cb; conn.commands.set(1, { callback: cb }); return Promise.resolve(() => {});
    }
  };
  const add = (f, ms, every) => { timers.push({ id: ++seq, f, at: now + ms, every: every ? ms : 0 }); return seq; };
  const pages = [];
  const ctx = { window: {}, document: {}, location: { pathname: '/lemur-home/ev', search: '' }, console, fetch: (u) => { pages.push(u); return Promise.resolve(); },
    navigator: { serviceWorker: { controller: o.sw ? {} : null } }, t: () => '', PANEL_VERSION: o.page, setTimeout: (f, ms) => add(f, ms || 0, false), setInterval: (f, ms) => add(f, ms, true) };
  vm.createContext(ctx);
  vm.runInContext(rd('safe.js') + '\n' + rd('store.js') + '\nthis.STORE = STORE; this.N = LHD_NEWER;', ctx);
  const flush = async () => { for (let i = 0; i < 4; i++) await new Promise((r) => setImmediate(r)); };
  const run = async (ms) => {
    const end = now + ms;
    for (;;) {
      await flush();
      let t = null;
      timers.forEach((x) => { if (x.at <= end && (!t || x.at < t.at)) t = x; });
      if (!t) break;
      now = t.at;
      if (t.every) t.at += t.every; else timers.splice(timers.indexOf(t), 1);
      t.f();
    }
    now = end; await flush();
  };
  // HA yeniden başladı: abonelikler gitti, entegrasyon henüz yok
  const restart = () => { S.up = false; conn.commands.clear(); ready.forEach((f) => f()); };
  return { S, conn, pages, run, flush, restart, STORE: ctx.STORE, N: ctx.N };
}

test('güncelleme sonrası HA açılırken bağlanan tablet yeni sürümü öğrenir', async () => {
  const P = page({ page: '0.36.0', server: '0.36.0' });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  assert.strictEqual(P.N.v, null);
  P.S.version = '0.37.0b1';
  P.restart();
  await P.run(14000);                         // entegrasyon ~14 sn sonra kurulur
  P.S.up = true;
  await P.run(10000);
  assert.strictEqual(P.N.v, '0.37.0b1');
});

test('dosyalar indi, HA yeniden başlamadı: sayfa sunucudan yeni, "yenile" denmez', async () => {
  const P = page({ page: '0.37.0b1', server: '0.36.0' });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  assert.strictEqual(P.N.v, null);
  P.restart(); P.S.up = true;                  // bağlantı koptu, sunucu hâlâ eski
  await P.run(10000);
  assert.strictEqual(P.N.v, null);
});

test('uyarı gereken durumlar aynı: önbellekten gelen eski sayfa, beta → kararlı, sayfa açıkken eski sürüme dönüş', async () => {
  for (const [pg, sv] of [['0.36.0', '0.37.0b1'], ['0.37.0b1', '0.37.0b2'], ['0.37.0b1', '0.37.0']]) {
    const P = page({ page: pg, server: sv });
    await P.STORE.load({ connection: P.conn }); await P.flush();
    assert.strictEqual(P.N.v, sv);
  }
  const P = page({ page: '0.37.0', server: '0.37.0' });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  P.S.version = '0.36.0'; P.restart(); P.S.up = true;
  await P.run(10000);
  assert.strictEqual(P.N.v, '0.36.0');
});

test('abonelikten önce kaçan değişiklik: eski kopya güncel sanılmaz, veri yeniden alınır', async () => {
  const P = page({ page: '0', server: '0' });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  P.S.data = { settings: { a: 1 }, tabs: ['yeni'] }; P.S.revs = { tabs: 2, settings: 1 };   // tabs değişikliğini bu ekran görmedi
  P.S.cb({ __part: { settings: { a: 1 } }, revs: { tabs: 2, settings: 1 } });
  await P.flush();
  assert.deepStrictEqual(Array.from(P.STORE.data.tabs), ['yeni']);
  assert.strictEqual(P.STORE.revs.tabs, 2);
});

test('kaçan değişiklik kendi kaydımız sürerken fark edilirse eski kopyanın sayacı ilerlemez (sunucu kaydı geri çevirir)', async () => {
  const P = page({ page: '0', server: '0' });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  P.STORE.pending = 1;
  P.S.revs = { tabs: 2, settings: 1 };
  P.S.cb({ __part: { settings: {} }, revs: { tabs: 2, settings: 1 } });
  await P.flush();
  assert.strictEqual(P.STORE.revs.tabs, 1);
});

test('sıradan değişiklik ve yaz / kış sayacı yeniden istek doğurmaz', async () => {
  const P = page({ page: '0', server: '0' });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  const n = P.S.sent.get;
  P.S.cb({ __part: { settings: { season: 'winter' } }, revs: { tabs: 1, season: 1 } });
  P.S.cb({ __part: { tabs: ['b'] }, revs: { tabs: 2, season: 1 } });
  await P.flush();
  assert.strictEqual(P.S.sent.get, n);
  assert.deepStrictEqual(Array.from(P.STORE.data.tabs), ['b']);
});

test('entegrasyon kaldırıldıysa açık kalan ekranın istekleri katlanmaz', async () => {
  const P = page({ page: '0', server: '0' });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  P.restart(); P.S.sent = {};
  await P.run(3600000);
  const all = Object.values(P.S.sent).reduce((a, b) => a + b, 0);
  assert.ok(all < 2600, 'saatte ' + all + ' istek');     // eskiden 5190, şimdi 1905
  P.S.up = true;                                           // sonradan geri gelirse yine kendini toparlar
  await P.run(240000);
  assert.ok(P.conn.commands.size > 0);
});

test('servis çalışanı varsa sayfanın kopyası uyarı çıkarken tazelenir (Yenile ilk basışta yeni sürümü getirsin)', async () => {
  const P = page({ page: '0.36.0', server: '0.37.0b1', sw: true });
  await P.STORE.load({ connection: P.conn }); await P.flush();
  assert.deepStrictEqual(P.pages, ['/lemur-home/ev']);
  for (const o of [{ page: '0.36.0', server: '0.37.0b1' }, { page: '0.36.0', server: '0.36.0', sw: true }]) {   // http'de ve sürüm aynıyken istek yok
    const Q = page(o);
    await Q.STORE.load({ connection: Q.conn }); await Q.flush();
    assert.deepStrictEqual(Q.pages, []);
  }
});
