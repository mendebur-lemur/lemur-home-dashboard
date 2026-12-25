// Ekran denetimi (v0.38): sahnenin zemini, duvarı ve tavana uzanan çizgileri yassı / uzun karoda kenara varmadan bitmez
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
test('uzun karo (1x2, kutuyu dolduran): tavana uzanan çizimler havada kesilmez', () => {
  ['', '2', '3', '4', '5', '6'].forEach((n) => { const m = R('src/scenes' + n + '.js').replace(/<clipPath[\s\S]*?<\/clipPath>/g, '').match(/M[-\d.]+ -90(?:H[-\d.]+)?V[-\d.]+(?![-\d.L])/g); assert.equal(m, null, 'scenes' + n); });
});
test('yassı karo (2x1, senaryo düğmesi): zemin ve duvar kenara kadar', () => {
  ['', '2', '3', '4', '5', '6'].forEach((n) => { const s = R('src/scenes' + n + '.js'); assert.ok(!/M-240 -?[\d.]+H|H-240(?![\d.])|H320(?![\d.])/.test(s), 'scenes' + n); });
  assert.match(R('src/base.css'), /\.snh\[d\^="M-900"\]/);
});
