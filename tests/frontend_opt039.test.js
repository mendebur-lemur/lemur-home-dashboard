// Boştaki yük: efekt çerçevesi ve enerji akışı yalnız saydamlık ve yer değişimiyle oynar (tarayıcı bunları işlemciyi yormadan çizer).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const rd = (f) => fs.readFileSync(path.join(__dirname, '../src/' + f), 'utf8');
const P = rd('panel-card.js'), CSS = rd('base.css');

const a = P.indexOf('const LP_FX = ['), b = P.indexOf('function lpFxRing'), c = P.indexOf('\n}', b) + 2;
class El { constructor() { this.ch = []; } setAttribute() {} appendChild(x) { this.ch.push(x); x.parentNode = this; } removeChild(x) { this.ch.splice(this.ch.indexOf(x), 1); x.parentNode = null; } }
const ctx = { document: { createElement: () => new El() } };
vm.createContext(ctx);
vm.runInContext(P.slice(a, c) + '\nthis.X = { LP_FX, LP_FX_CSS, lpFxRing };', ctx);
const X = ctx.X;

test('efekt çerçevesi: renk geçişi eski kenarlık animasyonuyla aynı', () => {
  const num = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const key = (n, i) => { const m = X.LP_FX_CSS.match(new RegExp('@keyframes lpfr' + n + '-' + i + '\\{((?:[^{}]*\\{[^{}]*\\})*)\\}'))[1]; const L = []; m.replace(/([^{}]+)\{opacity:(\d)\}/g, (_, p, o) => p.split(',').forEach((x) => L.push([parseFloat(x), +o]))); return L; };
  const at = (L, f) => { for (let i = 1; i < L.length; i++) if (f <= L[i][0]) return L[i][0] === L[i - 1][0] ? L[i][1] : L[i - 1][1] + (L[i][1] - L[i - 1][1]) * (f - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[L.length - 1][1]; };
  X.LP_FX.forEach((p) => {
    const n = p.c.length, C = p.c.map(num), K = p.c.map((x, i) => (i ? key(n, i) : null));
    for (let f = 0; f < 100; f += 0.7) {
      let v = C[0]; for (let i = 1; i < n; i++) { const o = at(K[i], f); v = v.map((x, k) => x + (C[i][k] - x) * o); }
      const s = Math.floor(f / 100 * n), g = f / 100 * n - s, w = C[s].map((x, k) => x + (C[(s + 1) % n][k] - x) * g);
      v.forEach((x, k) => assert.ok(Math.abs(x - w[k]) < 4, p.k + ' %' + f.toFixed(1)));
    }
  });
});

test('efekt çerçevesi: bir kez eklenir, efekt değişince yenilenir, bitince kalkar', () => {
  const el = new El(), f = X.LP_FX[0], g = X.LP_FX[1];
  X.lpFxRing(el, f); const r = el.ch[0]; X.lpFxRing(el, f);
  assert.strictEqual(el.ch.length, 1); assert.strictEqual(el.ch[0], r);
  X.lpFxRing(el, g); assert.strictEqual(el.ch.length, 1); assert.notStrictEqual(el.ch[0], r);
  X.lpFxRing(el, null); assert.strictEqual(el.ch.length, 0); X.lpFxRing(el, null);
});

test('sürekli çalan hiçbir hareket her karede yeniden boyama istemez', () => {
  const inf = new Set(); CSS.replace(/animation:\s*([\w-]+)[^;}]*infinite/g, (_, n) => inf.add(n));
  const bad = []; CSS.replace(/@keyframes ([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g, (_, n, body) => { if (inf.has(n)) (body.match(/[\w-]+\s*:/g) || []).forEach((x) => { if (!/^(transform|opacity)\s*:/.test(x)) bad.push(n + ' ' + x); }); });
  assert.deepStrictEqual(bad, []);
  assert.ok(!/keyframes lpfr[^}]*(color|shadow)/.test(X.LP_FX_CSS));
});
test('adında rainbow geçen efekt gökkuşağı paletinde döner (içindeki "rain" yağmur sayılmaz)', () => {
  const i = P.indexOf('const LP_FX = ['), j = P.indexOf('function lpFxByName('), k = P.indexOf('\n}', j) + 2, c = {}; vm.createContext(c);
  vm.runInContext(P.slice(i, P.indexOf('\n];', i) + 3) + P.slice(P.indexOf('const LP_FX_NONE'), k) + '\nthis.f = lpFxByName;', c);
  assert.strictEqual(['Rainbow', 'Rainbow Wave', 'Gökkuşağı', 'Rain', 'Fire', 'None'].map((x) => (c.f(x) || {}).k || '-').join(), 'rainbow,rainbow,rainbow,water,fire,-');
});
