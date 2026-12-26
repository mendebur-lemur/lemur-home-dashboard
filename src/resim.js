// Yeni yönetim panelinin küçük resimleri: her satır panonun küçük bir çizimi, değişen parça turuncu. LHD_R.ad(değer) → SVG
const LHD_R = (function () {
var A = '#F2A93B', G = 'rgba(255,255,255,.16)', H = 'rgba(255,255,255,.34)', W = 'rgba(255,255,255,.86)', BG = '#0d1015';
var r = function (x, y, w, h, c, q, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q === undefined ? 2 : q) + '" fill="' + c + '"' + (e || '') + '/>'; };
var c = function (x, y, q, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + f + '"' + (e || '') + '/>'; };
var t = function (x, y, s, z, f, e) { return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" font-weight="700" fill="' + (f || A) + '" text-anchor="middle" font-family="system-ui,Roboto,sans-serif"' + (e || '') + '>' + s + '</text>'; };
var p = function (d, f, s, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>'; };
var svg = function (s) { return '<svg class="rs" viewBox="0 0 96 60" aria-hidden="true">' + s + '</svg>'; };
var fr = r(1, 1, 94, 58, BG, 8, ' stroke="rgba(255,255,255,.2)"');
function pano(o) {
  o = o || {}; var s = fr, i, nw = o.nw || 13, nh = o.nh || 11;
  if (!o.nonav) for (i = 0; i < 3; i++) s += r(6 + i * (nw + 3), 6, nw, nh, o.nav || G, 3);
  s += o.top || (o.noclock ? '' : r(74, 9, 15, 5, G));
  var y = 6 + nh + 5, h = 54 - y; if (o.body) return s + o.body(y, h);
  for (i = 0; i < 6; i++) s += r(6 + i % 3 * 13, y + (i / 3 | 0) * (h / 2 + 1), 11, h / 2 - 1, o.tiles || G, 3);
  for (i = 0; i < 3; i++) s += r(47, y + i * (h / 3 + .4), 14, h / 3 - 2, o.scn || G, 3);
  for (i = 0; i < 2; i++) s += r(64, y + i * (h / 2 + 1), 26, h / 2 - 1, o.cards || G, 3);
  return s;
}
var off = function (s) { return '<g opacity=".28">' + s + '</g>'; };
var tile = function (in_, col) { return r(24, 5, 48, 50, '#171b22', 9, ' stroke="' + (col || H) + '" stroke-width="2"') + in_; };
var bulb = function (x, y, z, f) { return c(x, y, z, f) + r(x - z * .45, y + z * .85, z * .9, z * .5, f, 1); };
var win = function (x, y, w, h, s) { return r(x, y, w, h, '#20252d', 6, ' stroke="' + A + '" stroke-width="2"') + (s || ''); };
var phone = function (s) { return r(33, 2, 30, 56, BG, 6, ' stroke="rgba(255,255,255,.4)" stroke-width="2"') + s; };
var clocks = function (s) { return pano({ top: s }); };
var kose = function (x) { return fr + x; };
const R = {
  obj: function (n) { return '<span class="rs ob"><ha-icon icon="' + (String(n).indexOf(':') > 0 ? n : 'mdi:' + n) + '"></ha-icon></span>'; },
  ust: function () { return svg(clocks(t(78, 17, '18:20', 11))); },
  // üst şeridin köşesi yakından
  saat: function () { return svg(kose(t(48, 39, '18:20', 27))); },
  tarih: function () { return svg(kose(t(48, 24, '18:20', 17, H) + t(48, 45, '26.12', 17))); },
  hava: function () { return svg(kose(t(48, 24, '18:20', 17, H) + c(27, 40, 6.5, '#FFC861') + p('M26 48a5 5 0 0 1 1-9.500a7 7 0 0 1 13 2a4 4 0 0 1 0 7.500Z', W) + t(63, 47, '9°', 19))); },
  parlak: function (v) { return svg(kose(v === 'no' ? t(48, 38, '18:20', 23, H) : v === 'box' ? r(10, 14, 76, 32, '#20252d', 8, ' stroke="' + H + '"') + r(10, 14, 48, 32, A, 8) + t(48, 37, '18:20', 19, '#fff') : t(48, 31, '18:20', 21, W) + r(12, 40, 72, 6, G, 3) + r(12, 40, 45, 6, A, 3) + c(57, 43, 6, '#fff'))); },
  odadugme: function (v) { var z = { s: [10, 7], m: [13, 11], l: [17, 17] }[v]; return svg(pano({ nav: A, nw: z[0], nh: z[1] })); },
  habar: function (v) { return svg(v ? r(1, 1, 94, 58, BG, 8, ' stroke="rgba(255,255,255,.2)"') + r(1, 1, 94, 12, A, 6) + r(6, 5, 22, 4, '#1B1206', 2) + '<g transform="translate(9 14) scale(.8 .74)">' + pano().replace(fr, '') + '</g>' : pano()); },
  yanmenu: function (v) { return svg(v ? fr + r(1, 1, 22, 58, A, 7) + [10, 19, 28, 37].map(function (y) { return r(6, y, 12, 3, '#1B1206', 1.5); }).join('') + '<g transform="translate(23 3) scale(.75 .92)">' + pano().replace(fr, '') + '</g>' : pano()); },
  dil: function (v) { return svg(r(18, 10, 60, 34, '#20252d', 9) + p('M34 43l-3 10 13-10Z', '#20252d') + t(48, 34, v === 'tr' ? 'Işık' : v === 'en' ? 'Light' : 'A あ', 18)); },
  olcek: function () { return svg(pano({ noclock: 1 }) + p('M76 50l12-12M88 46v-8h-8', null, A, 3)); },
  mevsim: function (v) {
    var sun = function (x, z) { return c(x, 30, z, '#FFC861') + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { a = a * Math.PI / 180; return p('M' + (x + Math.cos(a) * (z + 4)) + ' ' + (30 + Math.sin(a) * (z + 4)) + 'L' + (x + Math.cos(a) * (z + 8)) + ' ' + (30 + Math.sin(a) * (z + 8)), null, '#FFC861', 2.5); }).join(''); };
    var sn = function (x, z) { return [0, 60, 120].map(function (a) { a = a * Math.PI / 180; return p('M' + (x - Math.cos(a) * z) + ' ' + (30 - Math.sin(a) * z) + 'L' + (x + Math.cos(a) * z) + ' ' + (30 + Math.sin(a) * z), null, '#9CCBFF', 3); }).join('') + c(x, 30, 3, '#DDF'); };
    return svg(v === 'summer' ? sun(48, 11) : v === 'winter' ? sn(48, 19) : sun(28, 8) + sn(70, 14)); },
  pencere: function (v) { return svg(r(6, 16, 24, 28, '#171b22', 6, ' stroke="' + H + '" stroke-width="2"') + bulb(18, 27, 5, H) + p('M34 30h8M39 26l4 4-4 4', null, H, 2) + (v === 'no' ? '<g opacity=".4">' + r(50, 6, 38, 48, 'none', 7, ' stroke="' + H + '" stroke-width="2" stroke-dasharray="4 4"') + '</g>' : win(50, 6, 38, 48, r(56, 13, 12, 34, G, 5) + r(56, 25, 12, 22, A, 5) + c(78, 19, 5, '#7CB8FF') + c(78, 32, 5, '#FF8FB1') + c(78, 45, 5, '#FFE2B8')))); },
  beyaz: function () { return svg(['#FF9227', '#FFA757', '#FFC18D', '#FFE4CE', '#F4F6FF', '#D6E4FF'].map(function (f, i) { return c(20 + i % 3 * 28, 17 + (i / 3 | 0) * 27, 10, f); }).join('')); },
  renkler: function () { return svg(['#E86A6A', '#E8A25C', '#D9CB62', '#6DBB7C', '#5AA9C9', '#6F86DB', '#A67BD1', '#D77BA8'].map(function (f, i) { return c(14 + i % 4 * 23, 17 + (i / 4 | 0) * 27, 9, f); }).join('')); },
  efekt: function (v) { return svg(v === false ? tile(bulb(48, 27, 8, H)) : '<defs><linearGradient id="fx"><stop stop-color="#A67BD1"/><stop offset=".5" stop-color="#5AA9C9"/><stop offset="1" stop-color="#6DBB7C"/></linearGradient></defs>' + tile(bulb(48, 27, 8, 'url(#fx)'), 'url(#fx)')); },
  profil: function () { return svg('<g transform="translate(2 4) scale(.62)">' + pano({ tiles: A }) + '</g><g transform="translate(34 20) scale(.62)">' + pano({ cards: A }) + '</g>'); },
  // öğe
  boyut: function (v) { var s = '', i; for (i = 0; i < 6; i++) s += r(8 + i % 3 * 28, 5 + (i / 3 | 0) * 27, 24, 23, G, 5); return svg(s + r(8, 5, v === '1x1' ? 24 : 52, v === '2x2' ? 50 : 23, A, 6)); },
  baslik: function () { return svg(r(8, 6, 80, 48, '#171b22', 8, ' stroke="' + H + '" stroke-width="2"') + r(26, 14, 44, 6, A, 3) + [0, 1, 2].map(function (i) { return r(16 + i * 22, 32, 19, 16, G, 4); }).join('')); },
  gorunum: function (v) { return svg(v === 'button' ? c(48, 24, 16, '#20252d', ' stroke="' + A + '" stroke-width="2"') + bulb(48, 21, 6, A) + r(34, 47, 28, 5, H) : v === 'row' ? r(6, 19, 84, 22, '#20252d', 8, ' stroke="' + A + '" stroke-width="2"') + bulb(20, 27, 5, A) + r(33, 27, 30, 6, H) + r(72, 25, 13, 10, A, 5) : tile(bulb(48, 23, 7, A) + r(36, 41, 24, 5, H), A)); },
  dokun: function (v) { return v === 'pop' ? R.pencere() : svg(v === 'ask' ? r(14, 7, 68, 46, '#20252d', 8, ' stroke="' + A + '" stroke-width="2"') + t(48, 29, '?', 20, W) + r(21, 37, 25, 10, G, 5) + r(50, 37, 25, 10, A, 5) : bulb(24, 26, 10, H) + p('M42 30h12M50 25l5 5-5 5', null, W, 2.5) + bulb(74, 26, 10, A) + [[74, 8, 74, 4], [58, 14, 55, 11], [90, 14, 93, 11]].map(function (q) { return p('M' + q[0] + ' ' + q[1] + 'L' + q[2] + ' ' + q[3], null, A, 2.5); }).join('')); },
  ikinci: function (v) { return svg(r(12, 6, 72, 48, '#171b22', 9, ' stroke="' + H + '" stroke-width="2"') + r(26, v === 'no' ? 26 : 16, 44, 7, W, 3) + (v === 'no' ? '' : r(32, 36, 32, 6, A, 3))); },
  renk: function (v) { return svg(v ? tile(bulb(48, 23, 8, v) + r(36, 41, 24, 5, H), v) : tile(bulb(40, 23, 6, A) + bulb(56, 23, 6, '#5AA9C9') + r(36, 41, 24, 5, H))); },
  simgeboy: function (v) { return svg(tile(bulb(48, 23, { s: 4, m: 7, l: 12 }[v], A) + r(38, 44, 20, 4, G))); },
  yaziboy: function (v) { return svg(tile(bulb(48, 18, 4, G) + t(48, 44, 'Aa', { s: 11, m: 16, l: 23 }[v]))); },
  gorun: function (v) { var e = p('M22 30Q48 6 74 30Q48 54 22 30Z', null, v === 'no' ? H : A, 3) + c(48, 30, 7, v === 'no' ? H : A); return svg(v === 'on' ? '<g transform="translate(-10 0) scale(.9)">' + e + '</g>' + bulb(82, 28, 8, '#FFC861') : e + (v === 'no' ? p('M28 50L68 10', null, '#EE7A6F', 3) : '')); },
  // kutu ve oda
  yer: function (v) { return svg(pano({ tiles: v === 0 ? A : G, scn: v === 1 ? A : G, cards: v === 2 ? A : G })); },
  bosluk: function (v) { var g = { 0: 1, 8: 5, 18: 11 }[v], z = 22; return svg([0, 1, 2].map(function (i) { return r(48 - z * 1.5 - g + i * (z + g), 30 - z - g / 2, z, z, A, 4) + r(48 - z * 1.5 - g + i * (z + g), 30 + g / 2, z, z, H, 4); }).join('')); },
  isik: function (v) { return svg(v === 'bar' ? [6, 24, 42].map(function (y, i) { return r(6, y, 84, 13, '#20252d', 5) + r(6, y, [60, 34, 72][i], 13, A, 5); }).join('') : [0, 1, 2, 3, 4, 5].map(function (i) { return r(8 + i % 3 * 28, 5 + (i / 3 | 0) * 27, 24, 23, '#20252d', 6, ' stroke="' + (i % 2 ? H : A) + '" stroke-width="2"') + bulb(20 + i % 3 * 28, 14 + (i / 3 | 0) * 27, 4, i % 2 ? H : A); }).join('')); },
  kac: function (v) { v = +v; var g = 3, z = (84 - g * (v - 1)) / v; return svg([0, 1].map(function (y) { var s = ''; for (var i = 0; i < v; i++) s += r(6 + i * (z + g), 6 + y * 26, z, 22, y ? H : A, 4); return s; }).join('')); },
  grup: function (v) { return svg(r(6, 8, 84, 14, v ? A : G, 5) + p('M77 13l4 4 4-4', null, v ? '#1B1206' : H, 2.5) + [0, 1, 2].map(function (i) { return r(6 + i * 29, 28, 26, 24, G, 5); }).join('')); },
  telefon: function () { return svg(phone(r(38, 9, 20, 6, A) + [0, 1, 2, 3].map(function (i) { return r(38 + i % 2 * 11, 19 + (i / 2 | 0) * 13, 9, 11, G, 2); }).join('') + r(38, 47, 20, 6, H))); },
  dugmede: function (v) { return svg(r(20, 5, 56, 50, '#171b22', 10, ' stroke="' + H + '" stroke-width="2"') + p('M36 34v-9l12-9 12 9v9Z', null, H, 2.5) + r(36, 43, 24, 5, H) + (v === 'no' ? '' : t(v === 'th' ? 60 : 64, 17, v === 'th' ? '24° %48' : '24°', 10))); },
  sutun: function (v) { v = +v; var s = '', z = (84 - 4 * (v - 1)) / v; for (var i = 0; i < v; i++) s += r(6 + i * (z + 4), 22, z, 32, A, 4); return svg(pano({ body: function () { return s; } })); },
  zemin: function (css) { return '<span class="rs ft" style="background:' + css + '"></span>'; },
  simgerenk: function (v) { return svg([0, 1, 2].map(function (i) { return bulb(20 + i * 28, 27, 9, v === 'full' ? ['#FFC94A', '#4FD1E6', '#F08FB4'][i] : v === 'mono' ? W : v === 'tint' ? (i ? H : A) : [A, H, '#4FD1E6'][i]); }).join('')); },
  iklim: function (v) { return svg(v === 'rows' ? [6, 24, 42].map(function (y, i) { return r(6, y, 84, 13, '#20252d', 5) + c(15, y + 6.5, 3.5, i === 1 ? H : A) + r(24, y + 4.5, 30, 4, H) + r(74, y + 3, 10, 7, i === 1 ? G : A, 3); }).join('') : v === 'live' ? r(6, 8, 84, 44, '#3a2010', 9, ' stroke="' + A + '" stroke-width="2"') + [0, 1, 2, 3].map(function (i) { return r(16 + i * 8, 20, 5, 20, A, 2.5); }).join('') + p('M18 15q3-3 0-6M27 15q3-3 0-6M36 15q3-3 0-6', null, '#FFC861', 1.8) + r(58, 19, 24, 5, W) + r(58, 33, 24, 9, G, 4) : r(6, 8, 84, 44, '#20252d', 9) + c(29, 30, 13, 'none', ' stroke="' + G + '" stroke-width="5"') + p('M29 17a13 13 0 1 1-11 20', null, A, 5) + r(54, 19, 27, 5, W) + r(54, 33, 27, 9, G, 4)); },
  kutu: function () { return svg(pano({ body: function (y, h) { return r(6, y, 38, h, G, 4) + r(48, y + .75, 41, h - 1.5, 'none', 4, ' stroke="' + A + '" stroke-width="1.5" stroke-dasharray="4 3"') + p('M68.5 ' + (y + h / 2 - 6) + 'v12M62.5 ' + (y + h / 2) + 'h12', null, A, 2.6); } })); },
  odalar: function () { return svg(fr + [0, 1, 2].map(function (i) { return r(8 + i * 27, 10, 24, 16, i ? G : A, 4); }).join('') + p('M22 42h52M66 36l8 6-8 6M30 36l-8 6 8 6', null, H, 2.5)); },
  liste: function () { return svg([8, 25, 42].map(function (y, i) { return r(8, y, 80, 12, i ? G : A, 4) + [0, 1].map(function (k) { return c(15, y + 4 + k * 4, 1.2, i ? H : '#1B1206'); }).join(''); }).join('')); },
  ekle: function () { return svg(tile(p('M48 19v22M37 30h22', null, A, 4), A)); },
  odaekle: function () { return svg(pano({ top: r(54, 6, 13, 11, 'none', 3, ' stroke="' + A + '" stroke-width="1.5"') + p('M60.500 9v5M58 11.500h5', null, A, 1.800) })); },
  priz: function () { return R.obj('power-plug-outline'); },
  enkart: function () { return svg(pano({ body: function () { return [14, 24, 18, 30, 22].map(function (h, i) { return r(8 + i * 10, 54 - h, 7, h, A, 2); }).join('') + r(62, 24, 28, 30, G, 4) + p('M76 32a8 8 0 1 0 8 8', null, H, 4); } })); }
};
return R;
})();
