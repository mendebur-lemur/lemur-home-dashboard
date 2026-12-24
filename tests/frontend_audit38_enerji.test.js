// Enerji denetimi (v0.38): yılbaşı ve gece yarısı, fatura dönemi yılbaşını aşınca, istek başarısızken eldeki verinin kalması,
// geçen yılın saat saat inmemesi, biten ayın raporu, yaz saati. Sahte Home Assistant saatlik kWh'ten gün / ay dilimleri üretir.
// Çalıştır: node --test tests/
'use strict';
process.env.TZ = 'Europe/Istanbul';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const src = ['energy.js', 'enlooks.js', 'enplus.js', 'enrep.js'].map((f) => fs.readFileSync(path.join(__dirname, '../src/' + f), 'utf8')).join('\n');
const H = 3600000, at = (...a) => new Date(...a).getTime();
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= (e || 0.01), a + ' ≠ ' + b);

// rows: { id: (saat) => kWh }, pow: { id: (saat) => W }; saat dilimi işleminki (Home Assistant ile tarayıcı aynı)
function world(o) {
  const SET = { s: { energy: o.energy } }, ST = { now: 0, log: [], fail: null };
  const ctx = {
    window: {}, STORE: { data: o.data || {} }, lpSettings: () => SET.s, upper: (l, s) => String(s).toUpperCase(), pickLang: () => 'tr', esc: (s) => String(s),
    setTimeout: (f) => { Promise.resolve().then(f); }, clearTimeout: () => {},
    localStorage: { _d: {}, getItem(k) { return this._d[k] === undefined ? null : this._d[k]; }, setItem(k, v) { this._d[k] = String(v); } }
  };
  vm.createContext(ctx);
  vm.runInContext('var __NOW = 0; var __D = Date; Date = class extends __D { constructor(...a) { if (a.length) super(...a); else super(__NOW); } static now() { return __NOW; } };', ctx);
  vm.runInContext(src + '\nthis.E = { lpEnGet, lpEnDayTot, lpEnYtdInfo, lpEnYearPlan, lpEnVirtVals, lpEnStat, lpEnPrev, lpEnPeriod, lpEnNum, lpEnW, lpErData, lpErYear, lpExDevHtml, LP_EX_CARDS, LP_EN, LP_EX, LP_EL, lpEnCard }; this.setNow = (t) => { __NOW = t; };', ctx);
  const slot = (t, p) => { const d = new Date(t); if (p === 'day') d.setHours(0, 0, 0, 0); else if (p === 'month') { d.setHours(0, 0, 0, 0); d.setDate(1); } return d.getTime(); };
  const conn = { sendMessagePromise: (m) => {
    ST.log.push(m);
    if (ST.fail && ST.fail(m)) return Promise.reject(new Error('fail'));
    if (m.type === 'energy/get_prefs') return Promise.resolve({ energy_sources: [], device_consumption: [] });
    if (m.type !== 'recorder/statistics_during_period') return Promise.resolve({});
    const a = Math.ceil(Date.parse(m.start_time) / H) * H, b = Math.min(m.end_time ? Date.parse(m.end_time) : Infinity, Math.floor(ST.now / H) * H), out = {}, ch = m.types[0] === 'change';
    m.statistic_ids.forEach((id) => {
      const f = ch ? (o.rows || {})[id] : (o.pow || {})[id], L = []; if (!f || m.period === '5minute') return;
      let c = null, s0 = -1; const nx = (t) => { const d = new Date(t); if (m.period === 'day') d.setDate(d.getDate() + 1); else d.setMonth(d.getMonth() + 1); return d.getTime(); };
      let e = 0;
      for (let t = a; t < b; t += H) { if (!c || t >= e) { s0 = m.period === 'hour' ? t : slot(t, m.period); e = m.period === 'hour' ? t + H : nx(s0); c = { start: s0, end: e, change: 0, min: Infinity, mean: 0 }; L.push(c); } const v = f(t); c.change += v; c.min = Math.min(c.min, v); c.mean = v; }
      if (L.length) out[id] = L.map((x) => (ch ? { start: x.start, end: x.end, change: x.change } : { start: x.start, end: x.end, min: x.min, mean: x.mean }));
    });
    return Promise.resolve(out);
  } };
  const h = { connection: conn, states: o.states || {}, entities: {}, config: { currency: 'TRY' } }, E = ctx.E;
  const settle = () => new Promise((r) => setTimeout(r, 0)).then(() => new Promise((r) => setTimeout(r, 0)));
  const W = { E: E, h: h, SET: SET, ST: ST, ctx: ctx, settle: settle, now: (t) => { ST.now = t; ctx.setNow(t); },
    tick: async (t) => { W.now(t); E.lpEnGet(h, 'tr'); await settle(); return E.LP_EN.m; },
    rep: async (P) => { E.lpErData(h, E.LP_EN.m, P); await settle(); return E.lpErData(h, E.LP_EN.m, P); },
    card: async (it) => { E.lpEnCard(h, E.LP_EN.m, it, 'tr', false); await settle(); return E.lpEnCard(h, E.LP_EN.m, it, 'tr', false); } };
  return W;
}
const data = { ecats: [{ id: 'a', name: 'Mutfak' }], estimates: { x: { kind: 'fixed', w: 100, cat: 'a', name: 'X' } } };
const KAT = 'sensor.lhd_kat_a_energy', rows = { [KAT]: () => 0.5, 'sensor.m': () => 0.75 };
const meter = { power: 'sensor.mw', energy: 'sensor.m' }, base = { price_mode: 'single', price: 2 };

test('midnight: "today" starts from zero at once, not after five minutes', async () => {
  const W = world({ rows: rows, data: data, energy: base });
  let M = await W.tick(at(2026, 11, 31, 23, 58));
  near(W.E.lpEnVirtVals(W.h).bugun, 11.5);
  M = await W.tick(at(2027, 0, 1, 0, 0, 5));
  assert.strictEqual(M.days.t[M.days.t.length - 1], at(2027, 0, 1));
  assert.strictEqual(W.E.lpEnVirtVals(W.h).bugun, 0);
  assert.strictEqual(W.E.lpEnVirtVals(W.h).ay_kwh, 0);
});

test('new year: the year total belongs to the new year as soon as it has a record', async () => {
  const W = world({ rows: rows, data: data, energy: Object.assign({ meter: meter }, base, { solar: { sun: true, prod: 'sensor.pv' } }) });
  await W.tick(at(2026, 11, 31, 23, 50));
  near(W.E.lpEnYtdInfo(W.E.LP_EN.m).k, (365 * 24 - 1) * 0.75);
  for (const m of [1, 28, 58, 67]) await W.tick(at(2027, 0, 1, 0, m));   // the year was refreshed every 30 min: nothing until 01:28
  near(W.E.lpEnYtdInfo(W.E.LP_EN.m).k, 0.75);
});

test('a bill period that crosses New Year keeps its December days (solar home, grid meter)', async () => {
  const W = world({ rows: rows, data: data, energy: { price_mode: 'bill', bills: [{ from: '2026-11-16', to: '2026-12-15', kwh: 300, tl: 900 }], meter: meter, solar: { sun: true, prod: 'sensor.pv' } } });
  await W.tick(at(2027, 0, 6, 12, 30));
  near(W.E.lpEnVirtVals(W.h).ay_kwh, Math.round((21 * 24 + 12) * 0.75), 0.5);   // 16 Dec - 6 Jan 12:00 (was 99: only January)
  near(W.E.lpEnYtdInfo(W.E.LP_EN.m).k, (5 * 24 + 12) * 0.75);                    // the year is still January only
});

test('last year typed by hand is not carried into the next year', async () => {
  const e = Object.assign({ prev_year: 3800, meter: meter }, base), W = world({ rows: rows, data: data, energy: e });
  await W.tick(at(2026, 11, 20, 12, 0));
  assert.strictEqual(W.E.lpEnPrev(), 3800);                    // 2025 total, as saved by earlier versions
  const V = world({ rows: { [KAT]: () => 0.2, 'sensor.m': () => 0.3 }, data: data, energy: e });
  await V.tick(at(2027, 0, 5, 12, 0));
  near(V.E.lpEnPrev(), 365 * 24 * 0.3);                        // 2026 from the records
  assert.strictEqual(V.E.lpEnYearPlan(V.E.LP_EN.m).prevOver, false);
  V.SET.s.energy.prev_year_of = 2026;
  assert.strictEqual(V.E.lpEnPrev(), 3800);
});

test('a failed refresh (Home Assistant restarting) keeps the numbers and retries in a minute', async () => {
  const W = world({ rows: rows, data: data, energy: Object.assign({ meter: meter }, base) });
  await W.tick(at(2026, 11, 25, 15, 0));
  const v = JSON.stringify(W.E.lpEnVirtVals(W.h)), saved = W.ctx.localStorage._d['lhd-en-cache'];
  W.ST.fail = () => true;
  const M = await W.tick(at(2026, 11, 25, 15, 6));
  assert.ok(M.days && !M.bad);
  assert.strictEqual(JSON.stringify(W.E.lpEnVirtVals(W.h)), v);
  assert.strictEqual(W.ctx.localStorage._d['lhd-en-cache'], saved);
  // over midnight yesterday's numbers are not shown as today's
  const N = await W.tick(at(2026, 11, 26, 0, 1));
  assert.ok(!N.days);
  W.ST.fail = null; W.ST.log.length = 0;
  await W.tick(at(2026, 11, 26, 0, 1, 30)); assert.strictEqual(W.ST.log.length, 0);
  assert.ok((await W.tick(at(2026, 11, 26, 0, 2, 5))).days);
});

test('last year is not downloaded hour by hour, nor every half hour; a bad month is still cleaned', async () => {
  const W = world({ rows: rows, data: data, energy: Object.assign({ meter: meter }, base) });
  const t0 = at(2026, 11, 25, 12, 2); await W.tick(t0);
  near(W.E.LP_EN.yr.prev, 365 * 24 * 0.75);
  const n = (p) => W.ST.log.filter((m) => m.period === p).length;
  assert.strictEqual(n('hour'), 0);
  W.ST.log.length = 0;
  for (let i = 1; i <= 60; i++) await W.tick(t0 + i * 60000);
  assert.strictEqual(n('hour') + n('month'), 0);
  assert.strictEqual(n('day'), 12);
  near(W.E.LP_EN.yr.prev, 365 * 24 * 0.75);
  // one 99999 kWh hour in March, a reset (-500) in May
  const bad = at(2025, 2, 10, 14), rst = at(2025, 4, 10, 14);
  const V = world({ rows: { 'sensor.m': (t) => (t === bad ? 99999 : t === rst ? -500 : 0.75) } , energy: base });
  V.now(t0);
  const r = await V.E.lpEnStat(V.h.connection, { type: 'recorder/statistics_during_period', start_time: new Date(at(2025, 0, 1)).toISOString(), end_time: new Date(at(2025, 4, 1)).toISOString(), period: 'month', statistic_ids: ['sensor.m'], types: ['change'] });
  near(r['sensor.m'][2].change, (31 * 24 - 1) * 0.75);
  assert.deepStrictEqual(V.ST.log.map((m) => m.period), ['month', 'day', 'hour']);
  assert.strictEqual(Date.parse(V.ST.log[2].end_time) - Date.parse(V.ST.log[2].start_time), 24 * H);
});

test('solar home: the grid meter comes in the same daily request', async () => {
  const W = world({ rows: rows, data: data, energy: Object.assign({ meter: meter, solar: { sun: true, prod: 'sensor.pv' } }, base) });
  const t0 = at(2026, 11, 25, 12, 2); await W.tick(t0); W.ST.log.length = 0;
  for (let i = 1; i <= 60; i++) await W.tick(t0 + i * 60000);
  const L = W.ST.log.filter((m) => m.period === 'day');
  assert.strictEqual(L.length, 12);
  assert.ok(L.every((m) => W.ST.now - Date.parse(m.start_time) < 4 * 24 * H));   // only the last days (was the whole year twice an hour)
});

test('report of the month that just ended: not the copy taken while it was running; kept only when complete', async () => {
  const W = world({ rows: rows, data: data, energy: Object.assign({ meter: meter }, base) }), P = { mode: 'm', y: 2026, m: 11 }, all = 31 * 24 * 0.75;
  await W.tick(at(2026, 11, 31, 20, 0));
  near((await W.rep(P)).tot, all - 3);
  await W.tick(at(2027, 0, 1, 0, 30));
  near((await W.rep(P)).tot, all);
  assert.ok(!W.ctx.localStorage._d['lhd-rep']);
  await W.tick(at(2027, 0, 1, 3, 0));
  W.ST.fail = (m) => m.period === 'month'; near((await W.rep(P)).tot, all);
  assert.ok(!W.ctx.localStorage._d['lhd-rep']);              // a query failed: not saved for good
  W.ST.fail = null; await W.tick(at(2027, 0, 1, 3, 2)); await W.rep(P);
  assert.ok(W.ctx.localStorage._d['lhd-rep']);
});

test('year-end estimate: days whose lowest power is 0 W are recorded days too', async () => {
  const W = world({ rows: rows, pow: { 'sensor.lhd_kat_a_power': (t) => (new Date(t).getHours() === 4 && new Date(t).getDate() !== 1 ? 0 : 500) }, data: data, energy: base });
  await W.tick(at(2026, 9, 1, 12, 0));
  const D = await W.rep({ mode: 'y', y: 2026 }), html = W.E.lpErYear(W.h, W.E.LP_EN.m, D, 'tr', false);
  const est = +/~([\d.]+) kWh/.exec(html)[1].replace(/\./g, '');
  near(est, 365 * 12, 40);                                   // was 122.000 kWh (10 days counted out of 274)
});

test('small numbers and units: no "-0", milliwatts are not watts', () => {
  const W = world({ energy: base });
  assert.strictEqual(W.E.lpEnNum(-0.3, 0, 'tr'), '0');
  assert.strictEqual(W.E.lpEnNum(-0.6, 0, 'tr'), '-1');
  assert.strictEqual(W.E.lpEnW({ x: { state: '2500', attributes: { unit_of_measurement: 'mW' } } }, 'x'), 2.5);
  assert.strictEqual(W.E.lpEnW({ x: { state: '2.5', attributes: { unit_of_measurement: 'kW' } } }, 'x'), 2500);
});

test('tariff card: the price is in the currency of Home Assistant, ₺ only for TRY', async () => {
  const W = world({ rows: rows, data: data, energy: base }), body = (look) => W.E.lpEnCard(W.h, W.E.LP_EN.m, { energy: 'tariff', look: look }, 'tr', false);
  await W.tick(at(2026, 11, 20, 12, 30));
  assert.ok(body('rcpt').indexOf('2,00 ₺') > 0); assert.ok(body('nums').indexOf('₺/kWh') > 0);
  W.h.config.currency = 'EUR';
  ['rcpt', 'nums', 'time'].forEach((x) => { const s = body(x); assert.ok(s.indexOf('₺') < 0, x); assert.ok(s.indexOf('€') > 0, x); });
});

test('daylight saving (Berlin): days and labels do not shift', async () => {
  process.env.TZ = 'Europe/Berlin';
  try {
    // 28 Mar 2027 has 23 hours, 31 Oct 2027 has 25
    const pow = { 'sensor.lhd_kat_a_power': (t) => { const d = new Date(t); return d.getDate() * 100 + d.getHours(); } };
    for (const d of [[2027, 2, 31], [2027, 10, 3]]) {
      const W = world({ rows: rows, pow: pow, data: data, energy: base, states: { 'sensor.lhd_kat_a_power': { state: '1', attributes: { unit_of_measurement: 'W' } } } });
      await W.tick(at(d[0], d[1], d[2], 12, 30)); await W.card({ energy: 'heat' });
      W.E.LP_EX.c.heat.v.g.forEach((r, i) => { const x = new Date(d[0], d[1], d[2] - 6 + i); r.forEach((v, hr) => { if (v !== null) assert.strictEqual(v, x.getDate() * 100 + hr); }); assert.ok(r[0] !== null); });
    }
    const W = world({ rows: rows, data: data, energy: base }), txt = (x) => x.replace(/<[^>]+>/g, ' ');
    // bill periods keep their day of the month across the change; the cards end the day before the next one
    W.SET.s = { energy: { price_mode: 'bill', bills: [{ from: '2027-09-16', to: '2027-10-15', kwh: 300, tl: 900 }] } };
    await W.tick(at(2027, 10, 10, 12));
    assert.ok(/16\.10 .* 14\.11/.test(txt(await W.card({ energy: 'period' }))));
    assert.ok(/16 Eki .* 14 Kas /.test(txt(await W.card({ energy: 'tariff', look: 'time' }))));
    W.now(at(2027, 11, 10, 12)); assert.strictEqual(W.E.lpEnPeriod().from, at(2027, 10, 15));
    // device window: weekday under each bar (31 Mar is a Wednesday)
    W.SET.s = { energy: base }; await W.tick(at(2027, 2, 31, 12, 30));
    const M = W.E.LP_EN.m, d1 = Object.assign({}, M.devs[0], { e: KAT }); W.E.lpExDevHtml(W.h, M, d1, 'tr', false); await W.settle();
    assert.ok(/Per +Cum +Cmt +Paz +Pzt +Sal +Bugün/.test(W.E.lpExDevHtml(W.h, M, d1, 'tr', false).replace(/<text[^>]*text-anchor="middle">[\d.,]+<\/text>/g, '').replace(/<[^>]+>/g, ' ')));
  } finally { process.env.TZ = 'Europe/Istanbul'; }
});
