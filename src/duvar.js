// ============================================================================
//  Lemur Home Dashboard - Duvar ekranı
//  Küçük duvar panelleri (Shelly Wall Display, Sonoff NSPanel Pro...) için pano: sayfada 1, 2, 4 ya da 6 büyük düğme, yana kaydırınca
//  öbür sayfa. Veri bir pano profilidir: profiles[id].wall = { per, live, sleep, shape }, düğmeler profilin tek sekmesinin tek bölümünde.
//  Düğmeler panonun kendi karolarıdır (LemurHomeDashboardCard); burada yalnız dizilimleri değişir. Basılı tutunca açılan pencere cihazın
//  yapabildiğine göre çizilir. Ekranlar eski ve yavaş olabilir: ?. ?? yok, CSS'te inset ve esnek kutuda gap yok, görünmeyen sayfa çizilmez.
// ============================================================================
const LP_DV_TXT = {
  tr: { off: 'Kapalı', on: 'Açık', unav: 'Ulaşılamıyor', open: 'Aç', close: 'Kapat', stop: 'Durdur', opening: 'Açılıyor', closing: 'Kapanıyor', half: 'Yarı açık', pct: '%{n}', pctOpen: '%{n} açık', inside: 'İçeride {n}', white: 'Beyaz', color: 'Renk',
    cool: 'Soğut', heat: 'Isıt', dry: 'Kurut', fan_only: 'Fan', auto: 'Oto', heat_cool: 'Oto', f_auto: 'Oto', f_low: 'Düşük', f_medium: 'Orta', f_mid: 'Orta', f_high: 'Yüksek', f_quiet: 'Sessiz', f_silent: 'Sessiz', f_turbo: 'Turbo', fan: 'Fan: {n}', power: 'Aç, kapat', less: 'Azalt', more: 'Artır', x: 'Pencereyi kapat',
    empty: 'Bu ekranda henüz düğme yok. Yönetim panelinde Duvar ekranından ekle.', gone: 'Bu duvar ekranı silinmiş.', wait: 'Cihazlar bekleniyor…' },
  en: { off: 'Off', on: 'On', unav: 'Unavailable', open: 'Open', close: 'Close', stop: 'Stop', opening: 'Opening', closing: 'Closing', half: 'Partly open', pct: '{n}%', pctOpen: '{n}% open', inside: 'Inside {n}', white: 'White', color: 'Color',
    cool: 'Cool', heat: 'Heat', dry: 'Dry', fan_only: 'Fan', auto: 'Auto', heat_cool: 'Auto', f_auto: 'Auto', f_low: 'Low', f_medium: 'Medium', f_mid: 'Medium', f_high: 'High', f_quiet: 'Quiet', f_silent: 'Quiet', f_turbo: 'Turbo', fan: 'Fan: {n}', power: 'On, off', less: 'Less', more: 'More', x: 'Close this window',
    empty: 'No buttons on this screen yet. Add them under Wall in the admin panel.', gone: 'This wall display was deleted.', wait: 'Waiting for the devices…' }
};
const lpDvT = (l, k, n) => { const s = (LP_DV_TXT[l] || LP_DV_TXT.en)[k] || LP_DV_TXT.en[k] || k; return n === undefined ? s : s.replace('{n}', n); };
// tasarım ölçüsü: ekranın kısa kenarı 480; gerçek ekran buna göre büyür ya da küçülür. Kolon x satır: sayfadaki düğme sayısına göre
const LP_DV_BOX = { sq: [480, 480], wide: [960, 480], tall: [480, 960] };
const LP_DV_GRID = { sq: { 1: [1, 1], 2: [1, 2], 4: [2, 2], 6: [2, 3] }, wide: { 1: [1, 1], 2: [2, 1], 4: [2, 2], 6: [3, 2] }, tall: { 1: [1, 1], 2: [1, 2], 4: [1, 4], 6: [2, 3] } };
const LP_DV_DOM = ['light', 'switch', 'input_boolean', 'cover', 'climate', 'vacuum', 'fan', 'script', 'scene', 'button', 'input_button', 'sensor', 'binary_sensor'];
const LP_DV_IDLE = 60000, LP_DV_POP = 20000;
const lpDvShape = (w, h) => (w > h * 1.4 ? 'wide' : h > w * 1.4 ? 'tall' : 'sq');
const lpDvWide = (x) => /^(climate|vacuum)\./.test(lpDvId(x));   // bütün satırı kaplayanlar
// öğeleri sayfalara böler: { c, r, P: [[öğe...]] }; yarım kalan satırın yanına geniş öğe girmez, alt satıra geçer
function lpDvPages(items, per, shape) {
  const z = LP_DV_GRID[shape][per], c = z[0], r = z[1], P = []; let s = null, d = 0;
  items.forEach((x) => {
    const w = lpDvWide(x); let g = w ? c : 1; if (w && s && d % c) g += c - d % c;
    if (!s || d + g > c * r) { s = []; P.push(s); d = 0; g = w ? c : 1; }
    s.push(x); d += g;
  });
  return { c: c, r: r, P: P };
}
// sayfadaki satırlar: art arda karolar tek ızgara, geniş öğe kendi satırı. [{ w, n }]: n satır sayısı
function lpDvRuns(items, c) {
  const R = []; items.forEach((x) => { const w = lpDvWide(x), l = R[R.length - 1]; if (w || !l || l.w) R.push({ w: w, n: 1, k: 1 }); else { l.k++; l.n = Math.ceil(l.k / c); } });
  return R;
}
function lpDvCss(c, r, runs) {
  const n = c * r, kk = r >= 3, fz = n === 1 ? 40 : n === 2 ? 30 : n <= 4 ? 25 : 20, ic = (n === 1 ? 190 : n <= 4 ? 96 : 60) + 'px';
  return '.nav,.phd,.clock,.pbar,.pnav{display:none!important}.wrap{padding:0!important;margin:0!important;min-height:0!important;height:100%!important;background:none!important}' +
    '.pcol{position:absolute!important;left:12px!important;right:12px!important;top:12px!important;bottom:24px!important;margin:0!important;padding:0!important;display:block!important}' +
    '.box{height:100%!important;border:0!important;background:none!important;padding:0!important;margin:0!important;box-shadow:none!important;display:block!important;overflow:visible!important}.box>*{margin:0!important}.box>*+*{margin-top:12px!important}.box>.st,.box>h3{display:none!important}' +
    runs.map((x, i) => '.box>:nth-child(' + (i + 1) + '){height:calc((100% - ' + (r - 1) * 12 + 'px)/' + r + '*' + x.n + ' + ' + (x.n - 1) * 12 + 'px)!important}').join('') +
    '.gsq{padding:0!important;min-height:0!important;position:relative!important;width:100%!important}.grid{position:absolute!important;left:0!important;top:0!important;right:0!important;bottom:0!important;display:grid!important;gap:12px!important;grid-template-columns:repeat(' + c + ',minmax(0,1fr))!important;grid-auto-rows:minmax(0,1fr)!important;grid-template-rows:none!important}' +
    '.tile{border-radius:26px!important;border-width:3px!important;aspect-ratio:auto!important;height:auto!important;min-height:0!important}.tile .nm{font-size:' + fz + 'px!important;line-height:1.15!important;font-weight:500!important}' +
    '.tile:not(.scn) .lic{--mdc-icon-size:' + ic + ';width:' + ic + '!important;height:' + ic + '!important}.tile.val .lic{--mdc-icon-size:' + (kk ? 36 : 54) + 'px;width:' + (kk ? 36 : 54) + 'px!important;height:' + (kk ? 36 : 54) + 'px!important}.tile.val:not(.scn) .vl{font-size:' + Math.round(fz * 1.5) + 'px!important;line-height:1.2!important}.tile.val.scn>.vl{font-size:' + Math.round(fz * 0.84) + 'px!important;line-height:1.2!important;bottom:9px!important}.tile.val.scn>.nm{bottom:' + Math.round(fz * 1.05 + 11) + 'px!important}' +
    '.tile:not(.on){background:#12161d!important;border-color:#232a35!important}.tile:not(.on) .scnb,.tile:not(.on) .snbg{background:none!important}' +
    '.clr{width:100%!important;min-height:0!important;border-radius:26px!important;position:relative!important;overflow:hidden!important}.clr .clw{position:absolute!important;left:0!important;top:0!important;right:0!important;bottom:0!important;display:block!important;padding:0!important;height:auto!important;margin:0!important}' +
    '.cv1{position:absolute!important;left:' + (kk ? 104 : 148) + 'px!important;right:' + (kk ? 84 : 112) + 'px!important;top:' + (kk ? 8 : 22) + 'px!important;padding:0!important;margin:0!important;display:block!important;text-align:left!important}.cv1,.cv1 b,.cv1 span,.cv1 u,.cv1 em{max-height:none!important;height:auto!important}' +
    '.cv1 b{display:block!important;font-size:' + (kk ? 21 : 27) + 'px!important;line-height:1.2!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}.cv1 span{display:block!important;overflow:visible!important;font-size:' + (kk ? 16 : 20) + 'px!important;line-height:1.35!important;white-space:nowrap!important}.cv1 span u,.cv1 em{overflow:visible!important;line-height:inherit!important}.cv1 span u:nth-child(3),.cv1 .cvc{display:none!important}' +
    '.cvp{position:absolute!important;right:' + (kk ? 10 : 16) + 'px!important;top:' + (kk ? 8 : 16) + 'px!important;width:' + (kk ? 60 : 82) + 'px!important;height:' + (kk ? 50 : 78) + 'px!important;border-radius:20px!important;margin:0!important}.cvp svg,.cvp .lic{width:36px!important;height:36px!important}' +
    '.cvm{position:absolute!important;left:' + (kk ? 10 : 16) + 'px!important;right:' + (kk ? 10 : 16) + 'px!important;bottom:' + (kk ? 8 : 16) + 'px!important;height:' + (kk ? 56 : 86) + 'px!important;margin:0!important;padding:0!important;display:flex!important}.clr:not(.vac) .cvb{display:none!important}.clr.vac .cvb{height:100%!important;flex:1!important;font-size:' + (kk?16:19) + 'px!important;border-radius:20px!important}.clr.vac .cvb .lic,.clr.vac .cvb svg{width:' + (kk?26:34) + 'px!important;height:' + (kk?26:34) + 'px!important}' +
    '.cvt{flex:1!important;height:100%!important;border-radius:20px!important;background:rgba(8,11,16,.55)!important;display:flex!important;align-items:stretch!important;justify-content:space-between!important;padding:0!important}.cvt b{font-size:' + (kk ? 32 : 42) + 'px!important;align-self:center!important}.cvt button{width:34%!important;height:100%!important;font-size:' + (kk ? 38 : 50) + 'px!important;border-radius:20px!important;margin:0!important}';
}
// duvar ekranında panonun hangi ayarları geçerli: ev geneli (dil, mevsim, efekt kartı...) aynı, görünüm buranın kendisi
function lpDvSet(base, live) {
  const o = Object.assign({}, base, { live_icons: live, act_live: 'keep', climate_style: 'live', scene_form: '', bg: { mode: 'dark' }, header: { clock: false }, phone: { nav: 'top' }, bright: { on: false } });
  if (lhdIsObj(base.energy)) o.energy = Object.assign({}, base.energy, { badge: 'off' });
  delete o.background; return o;
}

// ---- bir sayfa: panonun kartı, duvar ekranının dizilimiyle ----
class LemurWallPage extends LemurHomeDashboardCard {
  // config.wall: { i, items, c, r, live, real (gerçek ekran), pop(id, öğe) }
  _tabs() {
    const W = this._config.wall; if (this._wtOf === W) return this._wt; this._wtOf = W;
    const S = []; W.items.forEach((x) => { const w = lpDvWide(x), l = S[S.length - 1], id = lpDvId(x), o = typeof x === 'string' ? { entity: x } : Object.assign({}, x); if (/^(script|scene|button|input_button|switch|input_boolean)\./.test(id)) o.look = 'tile';
      if (w || !l || l.w) S.push({ w: w, id: 'w' + W.i + '_' + S.length, type: 'lights', title: '', col: 0, cols: W.c, entities: [o] }); else l.entities.push(o); });
    return (this._wt = [{ id: 'w' + W.i, name: W.name || '', sections: S }]);
  }
  _previewProfile(fn) {
    const id = LP_PROF.id, prev = LP_OVR.s; LP_PROF.id = this._config.profile || null; LP_OVR.s = null;
    try {
      const b = lpSettings(), live = this._config.wall.live, M = this._wsM; if (!M || M.b !== b || M.l !== live) this._wsM = { b: b, l: live, v: lpDvSet(b, live) };
      LP_OVR.s = this._wsM.v; return fn();
    } finally { LP_PROF.id = id; LP_OVR.s = prev; }
  }
  _render0() {
    super._render0(); const R = this.shadowRoot, W = this._config.wall; if (!R || R.querySelector('style.dv')) return;
    const e = document.createElement('style'); e.className = 'dv'; e.textContent = lpDvCss(W.c, W.r, lpDvRuns(W.items, W.c)); R.appendChild(e);
  }
  _popOpen(h, id, item) { const W = this._config.wall; if (W.pop) W.pop(id, item); }
  _covOpen(h, id, item) { this._popOpen(h, id, item); }
  _ownCard(id, it) { if (id.indexOf('climate.') === 0) { this._popOpen(this._hass, id, it); return true; } return super._ownCard(id, it); }
  // küçük ekranda Home Assistant'ın kendi penceresi açılmaz
  connectedCallback() { if (!this._noMi) { this._noMi = 1; this.addEventListener('hass-more-info', (e) => e.stopPropagation()); } super.connectedCallback(); }
}

// ---- basılı tutunca açılan pencere ----
const LP_DV_IC = { guc: '<path d="M12 3v9"/><path d="M6.6 6.8a8 8 0 1 0 10.8 0"/>', kapat: '<path d="M6 6l12 12M18 6L6 18"/>', ust: '<path d="M5 15l7-7 7 7"/>', alt: '<path d="M5 9l7 7 7-7"/>', dur: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  ayir: '<path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/>', birles: '<path d="M3 6l6 6-6 6M21 6l-6 6 6 6"/>', sola: '<path d="M15 5l-7 7 7 7"/>', saga: '<path d="M9 5l7 7-7 7"/>', eksi: '<path d="M5 12h14"/>', arti: '<path d="M5 12h14M12 5v14"/>',
  gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/>',
  cool: '<path d="M12 3v18M4.2 7.500l15.600 9M19.800 7.500l-15.600 9"/><path d="M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>', heat: '<path d="M12 21c-3.900 0-6.500-2.600-6.500-6.200 0-4.300 4.100-6 4.300-11.300 4 1.800 5.200 5 5 7.300 1-.5 1.600-1.400 1.800-2.300 1.300 1.700 1.900 3.700 1.900 6.100 0 3.800-2.600 6.400-6.500 6.400z"/>',
  dry: '<path d="M12 3.500c3.500 4.200 5.800 7.200 5.800 10.700a5.800 5.800 0 0 1-11.600 0c0-3.500 2.300-6.500 5.800-10.700z"/>', fan_only: '<path d="M3 9h11a2.700 2.700 0 1 0-2.600-3.500M3 13h15.500a2.700 2.700 0 1 1-2.600 3.500M3 17h8"/>', auto: '<path d="M4.500 12a7.500 7.500 0 0 1 13-5l2 2M19.500 12a7.500 7.500 0 0 1-13 5l-2-2M19.500 4.500V9H15M4.500 19.500V15H9"/>' };
LP_DV_IC.heat_cool = LP_DV_IC.auto;
const lpDvSvg = (k) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + LP_DV_IC[k] + '</svg>';
const LP_DV_MOD = { cool: '#4FB4F2', heat: '#F2935A', dry: '#8FA9E8', fan_only: '#8FC7B8', auto: '#7FC98F', heat_cool: '#7FC98F' };
const lpDvMM = (a, b, c) => Math.max(b, Math.min(c, a));
function lpDvK2r(k) {
  const t = k / 100, r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332), g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * Math.pow(t - 60, -0.0755), b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305;
  return [r, g, b].map((x) => Math.round(lpDvMM(x, 0, 255)));
}
function lpDvH2r(h, s) { s /= 100; const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; }
function lpDvR2h(c) {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, x = Math.max(r, g, b), d = x - Math.min(r, g, b), h = !d ? 0 : x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, x ? d / x * 100 : 0];
}
// cihazın penceresi: kis (yalnız parlaklık ya da fan hızı) | beyaz | renkli | perde | iklim; ayarlanacak bir şeyi yoksa ''
function lpDvKind(st) {
  if (!st) return ''; const d = String(st.entity_id).split('.')[0], a = st.attributes || {}, m = Array.isArray(a.supported_color_modes) ? a.supported_color_modes : [];
  if (d === 'cover') return 'perde'; if (d === 'climate') return 'iklim';
  if (d === 'fan') return (a.supported_features || 0) & 1 ? 'kis' : '';
  if (d !== 'light') return '';
  if (m.some((x) => ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'].indexOf(x) >= 0)) return 'renkli';
  if (m.indexOf('color_temp') >= 0) return 'beyaz';
  return m.indexOf('brightness') >= 0 || m.indexOf('white') >= 0 ? 'kis' : '';
}
function lpDvKel(a) {
  const lo = a.min_color_temp_kelvin || (a.max_mireds ? Math.round(1e6 / a.max_mireds) : 2200), hi = a.max_color_temp_kelvin || (a.min_mireds ? Math.round(1e6 / a.min_mireds) : 6500);
  return hi > lo ? [lo, hi] : [2200, 6500];
}
// perde çizimi: y = d (yukarıdan inen), c (ortadan açılan), l / r (tek yandan toplanan)
function lpDvWin(p, y) {
  const k = 1 - p / 100, n = (x) => x.toFixed(1);
  let s = '<defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f6fb5"/><stop offset=".5" stop-color="#8f9dbd"/><stop offset=".8" stop-color="#f2c684"/></linearGradient><radialGradient id="gn" cx=".5" cy=".62" r=".4"><stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#ffdf9e" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="ku" x1="0" x2="1"><stop offset="0" stop-color="#1a212d"/><stop offset=".35" stop-color="#333d4f"/><stop offset=".6" stop-color="#262f3e"/><stop offset=".8" stop-color="#364154"/><stop offset="1" stop-color="#1a212d"/></linearGradient></defs>' +
    '<rect x="26" y="34" width="248" height="312" rx="4" fill="url(#gk)"/><rect x="26" y="34" width="248" height="312" fill="url(#gn)"/><path d="M26 262l52-38 44 34 50-52 58 50 44-26v116H26z" fill="#27324a"/><path d="M26 304l70-30 66 24 60-30 52 22v56H26z" fill="#161e2e"/><path d="M150 34v312M26 176h248" stroke="#0c1119" stroke-width="9"/><rect x="26" y="34" width="248" height="312" rx="4" fill="none" stroke="#0c1119" stroke-width="9"/>';
  const kanat = (sol, w, m) => { for (let i = 0; i < m; i++) { let x = 14 + i * w / m; if (!sol) x = 300 - x - w / m; s += '<rect x="' + n(x) + '" y="26" width="' + n(w / m + 0.6) + '" height="332" fill="url(#ku)"/>'; } s += '<path d="M' + n(sol ? 14 + w : 286 - w) + ' 28v330" stroke="#ffd9a0" stroke-width="2.5" opacity="' + (p ? 0.9 : 0.25) + '"/>'; };
  if (y === 'd') {
    const h = 6 + 316 * k; s += '<rect x="20" y="30" width="260" height="' + n(h) + '" fill="#242d3c"/>'; for (let q = 30 + h - 26; q > 36; q -= 26) s += '<rect x="20" y="' + n(q) + '" width="260" height="1.5" fill="#39455a"/>';
    return s + '<rect x="18" y="' + n(26 + h) + '" width="264" height="9" rx="4" fill="#ffd9a0" opacity="' + (p ? 1 : 0.45) + '"/><rect x="14" y="12" width="272" height="22" rx="8" fill="#465063"/>';
  }
  if (y === 'c') { kanat(true, 30 + 106 * k, 5); kanat(false, 30 + 106 * k, 5); } else kanat(y === 'l', 40 + 232 * k, 9);
  return s + '<rect x="8" y="16" width="284" height="10" rx="5" fill="#465063"/>';
}
const LP_DVP_CSS = '.pn{position:absolute;left:0;top:0;right:0;bottom:0;z-index:40;background:#07090d;padding:14px 16px 16px;box-sizing:border-box;display:flex;flex-direction:column;opacity:0;-webkit-transform:scale(.97);transform:scale(.97);transition:opacity .16s,transform .16s;user-select:none;-webkit-user-select:none;--r:120,130,150}.pn.in{opacity:1;-webkit-transform:none;transform:none}.pn *{box-sizing:border-box}' +
  '.pn:before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:radial-gradient(90% 75% at 50% 100%,rgba(var(--r),.16),transparent 70%);pointer-events:none}.pn.kp:before{opacity:0}.pn>*{position:relative}.pn>*+*{margin-top:14px}' +
  '.pn .ba{display:flex;align-items:center;flex:none;height:64px}.pn .ba>div{flex:1;min-width:0}.pn .ba b{display:block;font-size:25px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pn .ba u{display:block;text-decoration:none;font-size:20px;line-height:1.3;color:#a9b2c0;font-variant-numeric:tabular-nums;white-space:nowrap}' +
  '.pn button{font:inherit;color:#dfe4ec;background:#12161d;border:1.5px solid #262d39;border-radius:22px;padding:0;margin:0;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .15s,border-color .15s,color .15s;outline:none}.pn button:active{background:#1d2430}.pn button svg{width:32px;height:32px;flex:none}.pn .ba button{width:64px;height:64px;flex:none;margin-left:12px}.pn .ba .gc.on{color:rgb(var(--r));border-color:rgba(var(--r),.65)}.pn .ba .kt{border-color:transparent;background:none;color:#a9b2c0}' +
  '.pn .pgo{flex:1;min-height:0;display:flex}.pn .pgo>*+*{margin-left:16px}.pn .cb{position:relative;flex:1;min-width:0;border-radius:30px;background:#12161d;border:1.5px solid #262d39;overflow:hidden;touch-action:none;cursor:pointer}.pn .do{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,rgba(var(--r),.42),rgba(var(--r),.9));transition:height .12s}.pn .sr .do{transition:none}.pn.kp .do{background:#262d39}' +
  '.pn .do:after{content:"";position:absolute;left:50%;top:14px;width:64px;height:7px;margin-left:-32px;border-radius:9px;background:rgba(255,255,255,.92);box-shadow:0 1px 4px rgba(0,0,0,.35)}.pn .cb>svg{position:absolute;left:50%;bottom:20px;width:36px;height:36px;margin-left:-18px;color:#fff;opacity:.85;pointer-events:none}' +
  '.pn .hz{display:flex;flex-direction:column;width:104px;flex:none}.pn .hz button{flex:1;font-size:24px;font-weight:500}.pn .hz button+button{margin-top:12px}.pn .hz button.on,.pn .on2{border-color:#5B8DEF;color:#fff}.pn .hz button svg{width:40px;height:40px}.pn .hz button.sn{opacity:.4}' +
  '.pn .to .tt{position:absolute;left:8px;right:8px;height:58px;margin-top:-29px;border-radius:22px;border:4px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35);transition:top .12s;pointer-events:none}.pn .sr .tt{transition:none}.pn.kp .to,.pn.kp .dk{opacity:.45}' +
  '.pn .rk{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}.pn .dk{position:relative;border-radius:50%;touch-action:none;cursor:pointer;flex:none}.pn .dk canvas{width:100%;height:100%;display:block;border-radius:50%}.pn .dk i{position:absolute;width:56px;height:56px;margin:-28px;border-radius:50%;border:4px solid #fff;box-shadow:0 2px 12px rgba(0,0,0,.45);pointer-events:none}.pn .sc{display:flex;width:100%;flex:none;margin-top:14px}.pn .sc button{flex:1;height:66px;font-size:21px;font-weight:500}.pn .sc button+button{margin-left:12px}' +
  '.pn .pe{background:#0c1016}.pn .pe.yok{cursor:default}.pn .pe svg.pc{position:absolute;left:0;top:0;width:100%;height:100%;margin:0;bottom:0;opacity:1}.pn .hf{position:absolute;background:#fff;opacity:0}.pn .hf.on{opacity:.9}' +
  '.pn .ik{flex:1;min-height:0;display:flex;flex-direction:column}.pn .ik>*+*{margin-top:12px}.pn .he{flex:1;min-height:0;display:flex;align-items:stretch;border-radius:30px;background:#12161d;border:1.5px solid #262d39;overflow:hidden}.pn .he button{width:33%;flex:none;border:0;border-radius:0;background:none}.pn .he button svg{width:56px;height:56px}.pn .he b{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;font-size:92px;font-weight:400;letter-spacing:-3px;font-variant-numeric:tabular-nums;color:rgb(var(--r))}.pn .he b.uz{font-size:66px}.pn .he b.cu{font-size:40px;letter-spacing:-1px}.pn.kp .he b{color:#6b7483}' +
  '.pn .sr2{display:flex;flex:none}.pn .sr2 button{flex:1 1 0;min-width:0;height:92px;flex-direction:column;font-size:17px;overflow:hidden}.pn .sr2 button+button{margin-left:10px}.pn .sr2 button svg{margin-bottom:6px}.pn .sr2.fa button{height:66px;font-size:19px}.pn .sr2 button.on{color:var(--c,#fff);border-color:var(--c,#5B8DEF)}' +
  '.pn.tall .cf{flex-direction:column}.pn.tall .cf>*+*{margin-left:0;margin-top:16px}.pn.tall .hz{width:auto;height:110px;flex-direction:row}.pn.tall .hz button+button{margin-top:0;margin-left:12px}.pn.wide .ik{display:grid;grid-template-columns:5fr 4fr;grid-template-rows:minmax(0,1fr) auto;grid-gap:12px}.pn.wide .ik>*+*{margin-top:0}.pn.wide .he{grid-column:1/-1}.pn.wide .sr2 button,.pn.wide .sr2.fa button{height:92px}.pn.wide .sr2:last-child:nth-child(2){grid-column:1/-1}';

class LemurWallPop {
  // o: { box (içine çizileceği kutu), w, h (tasarım ölçüsü), hass, lang, item, close }
  constructor(id, o) {
    this.id = id; this.o = o; this.h = o.hass; this.l = o.lang; this.t = lpDvKind(this.h.states[id]); this.v = {}; this._busy = 0;
    const n = this.n = document.createElement('div'), T = (k) => esc(lpDvT(this.l, k)), sh = lpDvShape(o.w, o.h); n.className = 'pn ' + sh;
    n.innerHTML = '<div class="ba"><div><b></b><u></u></div>' + (this.t === 'perde' ? '' : '<button class="gc" data-i="guc" aria-label="' + T('power') + '">' + lpDvSvg('guc') + '</button>') + '<button class="kt" data-i="kapat" aria-label="' + T('x') + '">' + lpDvSvg('kapat') + '</button></div>' + this['_h_' + this.t](T);
    n.querySelector('.ba b').textContent = (o.item && o.item.name) || (this._st().attributes || {}).friendly_name || id;
    o.box.appendChild(n); if (this['_b_' + this.t]) this['_b_' + this.t]();
    n.addEventListener('click', (e) => this._tik(e)); n.addEventListener('contextmenu', (e) => e.preventDefault()); n.addEventListener('pointerdown', () => this._bos());
    this.boya(); this._bos(); requestAnimationFrame(() => n.classList.add('in'));
  }
  static can(st) { return !!lpDvKind(st); }
  close() { if (this.bitti) return; this.bitti = true; clearTimeout(this._tt); clearTimeout(this._vt); clearTimeout(this._dt); if (this._dg) this._dg(); const n = this.n; n.classList.remove('in'); setTimeout(() => n.remove(), 170); if (this.o.close) this.o.close(this); }
  hass(h) { if (this.h === h) return; const a = this.h.states[this.id]; this.h = h; if (a !== h.states[this.id] && !this._sr) this.boya(); }
  _bos() { clearTimeout(this._tt); this._tt = setTimeout(() => this.close(), LP_DV_POP); }
  _q(s) { return this.n.querySelector(s); }
  _st() { return this.h.states[this.id] || { entity_id: this.id, state: 'unavailable', attributes: {} }; }
  _al() { return this._st().state !== 'unavailable'; }
  // gönderilen değer, cihaz cevap verene kadar (en çok 3 sn) ekranda kalır; geri zıplamaz
  _tut(k, x) { this.v[k] = { x: x, t: Date.now() + 3000 }; clearTimeout(this._vt); this._vt = setTimeout(() => { if (!this.bitti && !this._sr) this.boya(); }, 3100); }
  _al2(k, d) { const o = this.v[k]; if (!o) return d; if (Date.now() > o.t) { delete this.v[k]; return d; } return o.x; }
  _git(d, s, x) {
    if (!this._al()) return null; const pr = this.h.callService(d, s, Object.assign({ entity_id: this.id }, x));
    if (pr && pr.catch) pr.catch(() => { this.v = {}; if (!this.bitti) this.boya(); }); return pr;
  }
  // parmakla sürükleme: fn(x, y 0..1, bitti). Ara değerler önceki komut bitmeden gönderilmez, bırakılan son değer hep gider
  _surukle(el, fn) {
    const yer = (e, b) => { const r = el.getBoundingClientRect(); fn(lpDvMM((e.clientX - r.left) / r.width, 0, 1), lpDvMM((e.clientY - r.top) / r.height, 0, 1), b); };
    el.addEventListener('pointerdown', (e) => { if (!this._al() || this._sr) return; this._sr = el; try { el.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add('sr'); yer(e, false); });
    el.addEventListener('pointermove', (e) => { if (this._sr === el) { this._bos(); yer(e, false); } });
    const son = (e, b) => { if (this._sr !== el) return; this._sr = null; el.classList.remove('sr'); if (b) yer(e, true); else this.boya(); };
    el.addEventListener('pointerup', (e) => son(e, true)); el.addEventListener('pointercancel', (e) => son(e, false));
  }
  _ara(son, f) { const t = Date.now(); if (!son && (t - this._busy < 250 || this._bek)) return; this._busy = t; const pr = f(); if (pr && pr.then) { const k = this._bek = {}, b = () => { if (this._bek === k) this._bek = null; }; setTimeout(b, 1500); pr.then(b, b); } }
  // ---- kurulum ----
  _h_kis(T) { const P = [100, 50, 10]; return '<div class="pgo cf"><div class="cb pa"><div class="do"></div>' + lpDvSvg(this.id.indexOf('fan.') === 0 ? 'fan_only' : 'gunes') + '</div><div class="hz">' + P.map((p) => '<button data-pc="' + p + '">' + esc(lpDvT(this.l, 'pct', p)) + '</button>').join('') + '</div></div>'; }
  _h_beyaz() { return '<div class="pgo"><div class="cb pa"><div class="do"></div>' + lpDvSvg('gunes') + '</div><div class="cb to"><div class="tt"></div></div></div>'; }
  _h_renkli(T) { const w = this.o.w, h = this.o.h, d = Math.floor(Math.min(h - 64 - 14 - 30 - 66 - 14, w - 32 - 16 - 112, 620)); return '<div class="pgo"><div class="cb pa"><div class="do"></div>' + lpDvSvg('gunes') + '</div><div class="rk" style="width:' + d + 'px"><div class="dk" style="width:' + d + 'px;height:' + d + 'px"><canvas width="' + d + '" height="' + d + '"></canvas><i></i></div><div class="sc"><button data-m="b">' + T('white') + '</button><button data-m="r">' + T('color') + '</button></div></div></div>'; }
  _yon() { const s = lpCovStyle(this._st(), this.o.item), d = lpCovDir(s, this.o.item); return s === 'center' ? 'c' : s === 'side' || s === 'vert' ? d : 'd'; }
  _h_perde(T) {
    const y = this._yon(), f = this._st().attributes.supported_features || 0, I = y === 'd' ? ['ust', 'alt'] : y === 'c' ? ['ayir', 'birles'] : y === 'l' ? ['sola', 'saga'] : ['saga', 'sola'];
    return '<div class="pgo cf"><div class="cb pe' + (f & LP_COV_F.pos ? '' : ' yok') + '"><svg class="pc" viewBox="0 0 300 372" preserveAspectRatio="none"></svg><div class="hf"></div></div><div class="hz">' +
      [['open', I[0], LP_COV_F.open], ['stop', 'dur', LP_COV_F.stop], ['close', I[1], LP_COV_F.close]].filter((x) => !f || f & x[2]).map((x) => '<button data-p="' + x[0] + '" aria-label="' + T(x[0]) + '">' + lpDvSvg(x[1]) + '</button>').join('') + '</div></div>';
  }
  _h_iklim(T) {
    const a = this._st().attributes, m = (a.hvac_modes || []).filter((x) => LP_DV_MOD[x]), f = Array.isArray(a.fan_modes) ? a.fan_modes : [];
    return '<div class="ik"><div class="he"><button data-d="-1" aria-label="' + T('less') + '">' + lpDvSvg('eksi') + '</button><b></b><button data-d="1" aria-label="' + T('more') + '">' + lpDvSvg('arti') + '</button></div>' +
      (m.length > 1 ? '<div class="sr2">' + m.map((x) => '<button data-hm="' + esc(x) + '" style="--c:' + LP_DV_MOD[x] + '">' + lpDvSvg(x) + T(x) + '</button>').join('') + '</div>' : '') +
      (f.length > 5 ? '<div class="sr2 fa"><button data-fn></button></div>' : f.length > 1 ? '<div class="sr2 fa">' + f.map((x) => '<button data-fm="' + esc(x) + '">' + esc(this._fad(x)) + '</button>').join('') + '</div>' : '') + '</div>';
  }
  _fad(x) { const k = 'f_' + String(x).toLowerCase(); return LP_DV_TXT.en[k] ? lpDvT(this.l, k) : String(x).charAt(0).toUpperCase() + String(x).slice(1); }
  _parlak() { this._surukle(this._q('.pa'), (x, y, b) => { const v = Math.max(1, Math.round((1 - y) * 100)); this._tut('br', v); this._tut('on', true); this._ara(b, () => { const p = lpBarSet(this.h, this.id, v); if (p && p.catch) p.catch(() => { this.v = {}; if (!this.bitti) this.boya(); }); return p; }); this.boya(); }); }
  _kgit(k, b) { k = Math.round(k / 50) * 50; this._tut('k', k); this._tut('on', true); this._ara(b, () => this._git('light', 'turn_on', { color_temp_kelvin: k })); this.boya(); }
  _b_kis() { this._parlak(); }
  _b_beyaz() {
    this._parlak(); const k = lpDvKel(this._st().attributes), g = [0, 0.25, 0.5, 0.75, 1].map((x) => 'rgb(' + lpDvK2r(k[1] - (k[1] - k[0]) * x) + ')');
    this._q('.to').style.background = 'linear-gradient(180deg,' + g + ')'; this._surukle(this._q('.to'), (x, y, b) => this._kgit(k[1] - (k[1] - k[0]) * y, b));
  }
  _b_renkli() {
    this._parlak(); const a = this._st().attributes, k = lpDvKel(a); this.m = a.color_mode === 'color_temp' ? 'b' : 'r';
    this._surukle(this._q('.dk'), (x, y, b) => {
      if (this.m === 'b') return this._kgit(k[0] + (k[1] - k[0]) * (1 - y), b);
      const X = x * 2 - 1, Y = y * 2 - 1, hs = [Math.round((Math.atan2(Y, X) * 180 / Math.PI + 360) % 360), Math.round(Math.min(1, Math.sqrt(X * X + Y * Y)) * 100)];
      this._tut('hs', hs); this._tut('on', true); this._ara(b, () => this._git('light', 'turn_on', { hs_color: hs })); this.boya();
    });
  }
  _b_perde() {
    if (!((this._st().attributes.supported_features || 0) & LP_COV_F.pos)) return; const y = this._yon();
    this._surukle(this._q('.pe'), (x, q, b) => {
      let v = Math.round(100 * (y === 'd' ? 1 - q : y === 'c' ? Math.min(1, Math.abs(x * 2 - 1)) : y === 'l' ? 1 - x : x)); if (v < 4) v = 0; if (v > 96) v = 100;
      this.hd = b ? null : v; if (b) { const st = this._st(), p = lpCovPos(st); lpCovCmd(this.id, st, v > (p === null ? 50 : p) ? 'open' : 'close'); this._git('cover', 'set_cover_position', { position: v }); } this.boya();
    });
  }
  _disk() {
    const c = this._q('canvas'), g = c.getContext('2d'), n = c.width, r = n / 2; g.clearRect(0, 0, n, n); this.dm = this.m;
    if (this.m === 'b') { const l = lpDvKel(this._st().attributes), y = g.createLinearGradient(0, 0, 0, n); for (let m = 0; m <= 6; m++) y.addColorStop(m / 6, 'rgb(' + lpDvK2r(l[1] - (l[1] - l[0]) * m / 6) + ')'); g.fillStyle = y; g.fillRect(0, 0, n, n); return; }
    if (g.createConicGradient) { const k = g.createConicGradient(0, r, r); for (let i = 0; i <= 12; i++) k.addColorStop(i / 12, 'hsl(' + i * 30 + ',100%,50%)'); g.fillStyle = k; g.fillRect(0, 0, n, n); }
    else for (let j = 0; j < 360; j++) { g.fillStyle = 'hsl(' + j + ',100%,50%)'; g.beginPath(); g.moveTo(r, r); g.arc(r, r, r, (j - 1) * Math.PI / 180, (j + 1) * Math.PI / 180); g.fill(); }
    const w = g.createRadialGradient(r, r, 0, r, r, r); w.addColorStop(0, '#fff'); w.addColorStop(0.12, 'rgba(255,255,255,.92)'); w.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = w; g.fillRect(0, 0, n, n);
  }
  // ---- durum ----
  boya() {
    const n = this.n, st = this._st(), al = this._al(), a = st.attributes || {}, u = this._q('.ba u'), L = (k, x) => lpDvT(this.l, k, x), t = this.t;
    if (t === 'perde') {
      const p = lpCovPos(st), h = lpCovMv(this.id, st), s = this.hd != null ? this.hd : null, y = this._yon(), g = p !== null ? p : st.state === 'closed' ? 0 : st.state === 'open' ? 100 : 50;
      u.textContent = !al ? L('unav') : s !== null ? (s === 0 ? L('off') : s === 100 ? L('on') : L('pctOpen', s)) : h ? L(h) + (p !== null ? ' · ' + L('pct', p) : '') : st.state === 'closed' || p === 0 ? L('off') : p !== null && p < 100 ? L('pctOpen', p) : st.state === 'open' ? L('on') : L('half');
      this._q('.pc').innerHTML = lpDvWin(g, y); const l = this._q('.hf'); l.className = 'hf' + (s !== null ? ' on' : '');
      if (s !== null) l.style.cssText = y === 'd' ? 'left:0;right:0;height:5px;top:' + (100 - s) + '%' : y === 'c' ? 'top:0;bottom:0;width:5px;left:' + (50 - s / 2) + '%;box-shadow:' + (s / 100 * this._q('.pe').clientWidth - 5) + 'px 0 0 #fff' : 'top:0;bottom:0;width:5px;left:' + (y === 'l' ? 100 - s : s) + '%';
      const sn = (k, x) => { const b = this._q('[data-p=' + k + ']'); if (b) b.classList.toggle('sn', !al || x); }; sn('open', g === 100 && !h && (p !== null || st.state === 'open')); sn('close', g === 0 && !h); sn('stop', p !== null && !h); return;
    }
    const on = al && this._al2('on', st.state !== 'off' && st.state !== 'unknown'); n.classList.toggle('kp', !on); this._q('.gc').classList.toggle('on', on);
    if (t === 'iklim') {
      const s = this._al2('hm', st.state), c = LP_DV_MOD[s] || '#788296', b = this._q('.he b'), T = this._al2('te', null), d = (x) => (typeof x === 'number' ? String(Math.round(x * 10) / 10).replace('.', this.l === 'tr' ? ',' : '.') + '°' : '–'); n.style.setProperty('--r', [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)).join());
      u.textContent = !al ? L('unav') : typeof a.current_temperature === 'number' ? L('inside', d(a.current_temperature)) : on ? L('on') : L('off');
      const iki = a.temperature == null && a.target_temp_low != null; b.textContent = iki ? d(T ? T[0] : a.target_temp_low) + ' – ' + d(T ? T[1] : a.target_temp_high) : d(T !== null ? T : a.temperature); b.className = iki ? 'cu' : b.textContent.length > 3 ? 'uz' : '';
      Array.prototype.forEach.call(n.querySelectorAll('[data-hm]'), (e) => e.classList.toggle('on', on && e.getAttribute('data-hm') === s));
      const fm = this._al2('fm', a.fan_mode); Array.prototype.forEach.call(n.querySelectorAll('[data-fm]'), (e) => e.classList.toggle('on', on && e.getAttribute('data-fm') === fm)); const fn = this._q('[data-fn]'); if (fn) fn.textContent = L('fan', this._fad(fm || '')); return;
    }
    const fan = this.id.indexOf('fan.') === 0, br = !on ? 0 : this._al2('br', fan ? Math.round(a.percentage || 0) : Math.max(1, Math.round((a.brightness || 0) / 2.55))), K = lpDvKel(a), hs = this._al2('hs', null), tk = this._al2('k', null), k = lpDvMM(tk || a.color_temp_kelvin || 2700, K[0], K[1]);
    const rg = fan ? [122, 176, 214] : hs && this.m === 'r' ? lpDvH2r(hs[0], hs[1]) : tk ? lpDvK2r(k) : (on && Array.isArray(a.rgb_color) && a.rgb_color) || (t === 'kis' ? [255, 190, 120] : lpDvK2r(k));
    n.style.setProperty('--r', rg.join()); this._q('.do').style.height = Math.max(br, on ? 9 : 0) + '%'; let s = !al ? L('unav') : on ? L('pct', br) : L('off'); const yk = (K[1] - k) / (K[1] - K[0]);
    Array.prototype.forEach.call(n.querySelectorAll('[data-pc]'), (e) => e.classList.toggle('on', on && +e.getAttribute('data-pc') === br));
    if (t === 'beyaz') { this._q('.tt').style.top = 'calc(37px + (100% - 74px)*' + yk + ')'; if (on) s += ' · ' + k + 'K'; }
    if (t === 'renkli') {
      if (this.dm !== this.m) this._disk(); const i = this._q('.dk i'); let c;
      if (this.m === 'r') { const q = hs || a.hs_color || lpDvR2h(rg), e = q[1] / 100 * 40; c = lpDvH2r(q[0], q[1]); i.style.left = 50 + Math.cos(q[0] * Math.PI / 180) * e + '%'; i.style.top = 50 + Math.sin(q[0] * Math.PI / 180) * e + '%'; }
      else { c = lpDvK2r(k); i.style.left = '50%'; i.style.top = 12 + yk * 76 + '%'; if (on) s += ' · ' + k + 'K'; }
      i.style.background = 'rgb(' + c + ')'; Array.prototype.forEach.call(n.querySelectorAll('[data-m]'), (e) => e.classList.toggle('on2', e.getAttribute('data-m') === this.m));
    }
    u.textContent = s;
  }
  // ---- düğmeler ----
  _tik(e) {
    const b = e.target.closest('button'); if (!b) return; const at = (k) => b.getAttribute('data-' + k), st = this._st(), a = st.attributes || {}, d = this.id.split('.')[0];
    if (at('i') === 'kapat') return this.close();
    if (at('i') === 'guc') {
      if (!this._al()) { if (lpTwinOf(this.id)) this.h.callService('lemur_home_dashboard', 'control', { entity_id: this.id, action: 'toggle' }); return; }
      const on = this._al2('on', st.state !== 'off'); this._tut('on', !on); delete this.v.br;
      if (d !== 'climate') this._git(d, on ? 'turn_off' : 'turn_on', {});
      else if (on) { this.son = this._al2('hm', st.state); delete this.v.hm; this._git('climate', 'set_hvac_mode', { hvac_mode: 'off' }); }
      else { const M = (a.hvac_modes || []).filter((x) => x !== 'off'), m = this.son || (M.length === 1 ? M[0] : ''); if (m) { this._tut('hm', m); this._git('climate', 'set_hvac_mode', { hvac_mode: m }); } else this._git('climate', 'turn_on', {}); }
    } else if (!this._al()) return;
    else if (at('pc')) { const v = +at('pc'); this._tut('br', v); this._tut('on', true); lpBarSet(this.h, this.id, v); }
    else if (at('m')) {
      this.m = at('m'); this._tut('on', true); delete this.v.hs; delete this.v.k;
      if (this.m === 'b') { const K = lpDvKel(a), k = lpDvMM(a.color_temp_kelvin || 2700, K[0], K[1]); this._tut('k', k); this._git('light', 'turn_on', { color_temp_kelvin: k }); } else { const q = this._hs || (a.color_mode !== 'color_temp' && a.hs_color) || [28, 70]; this._tut('hs', q); this._git('light', 'turn_on', { hs_color: q }); }
    } else if (at('p')) { const k = at('p'); lpCovCmd(this.id, st, k); this._git('cover', k + '_cover', {}); }
    else if (at('d')) {
      if (!this._al2('on', st.state !== 'off') || (a.temperature == null && a.target_temp_low == null)) return;
      const s = (a.target_temp_step || 1) * +at('d'), lo = a.min_temp || 5, hi = a.max_temp || 35, iki = a.temperature == null, q = this._al2('te', null);
      const v = iki ? (q || [a.target_temp_low, a.target_temp_high]).map((x) => lpDvMM(x + s, lo, hi)) : lpDvMM((q === null ? a.temperature : q) + s, lo, hi); this._tut('te', v);
      // art arda dokunuşlar tek komutta gider; pencere kapanırsa beklemeden
      clearTimeout(this._dt); this._dg = () => { clearTimeout(this._dt); this._dg = null; this._tut('te', v); this._git('climate', 'set_temperature', iki ? { target_temp_low: v[0], target_temp_high: v[1] } : { temperature: v }); }; this._dt = setTimeout(() => this._dg && this._dg(), 600);
    } else if (at('hm')) { this._tut('hm', at('hm')); this._tut('on', true); this._git('climate', 'set_hvac_mode', { hvac_mode: at('hm') }); }
    else if (at('fm') || b.hasAttribute('data-fn')) { const F = a.fan_modes || [], f = at('fm') || F[(F.indexOf(this._al2('fm', a.fan_mode)) + 1) % F.length]; this._tut('fm', f); this._git('climate', 'set_fan_mode', { fan_mode: f }); }
    this.boya();
  }
}

// ---- duvar ekranının kendisi: sayfalar, noktalar, pencere, bekleme saati ----
const LP_DV_CSS = ':host{display:block;position:relative;color:#ecedee;font-family:Roboto,Noto,system-ui,sans-serif}.dw{position:relative;overflow:hidden;background:#07090d}.ek{position:absolute;left:0;top:0;-webkit-transform-origin:0 0;transform-origin:0 0;overflow:hidden}' +
  '.sy{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;overflow-x:auto;overflow-y:hidden;-ms-scroll-snap-type:x mandatory;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior:contain}.sy::-webkit-scrollbar{display:none}.sf{flex:none;width:100%;height:100%;scroll-snap-align:start;scroll-snap-stop:always;position:relative;contain:strict}.sf.uz>*{visibility:hidden}' +
  '.nk{position:absolute;left:0;right:0;bottom:0;height:22px;display:flex;align-items:center;justify-content:center;pointer-events:none}.nk i{width:8px;height:8px;margin:0 4.5px;border-radius:9px;background:#4a515e;transition:width .2s}.nk i.on{width:24px;background:#dfe4ec}' +
  '.uy{position:absolute;left:0;top:0;right:0;bottom:0;background:#05070a;display:none;flex-direction:column;align-items:center;justify-content:center;z-index:50;cursor:pointer}.uyk .uy{display:flex}.uyk .sy,.uyk .nk{display:none}.uy b{font-size:150px;font-weight:300;letter-spacing:-5px;line-height:1;font-variant-numeric:tabular-nums}.uy u{text-decoration:none;font-size:30px;color:#9aa3b2;margin-top:16px}.uy small{font-size:18px;color:#9aa3b2;margin-top:18px;min-height:22px}' +
  '.bos{position:absolute;left:12px;top:12px;right:12px;bottom:12px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:24px;line-height:1.5;color:#98a1b0;padding:0 24px}' + LP_DVP_CSS;
class LemurHomeWall extends HTMLElement {
  // config: { profile, box: [en, boy] (yönetim panelindeki deneme; yoksa ekranın kalanı), demo }
  setConfig(c) { this._config = c || {}; this._k = ''; if (this._hass) this._ciz(); }
  getCardSize() { return 8; }
  set hass(h) {
    const ilk = !this._hass; this._hass = h;
    if (ilk) { STORE.load(h).then(() => this._ciz()).catch(() => this._ciz()); return; }
    // HA açılırken cihazlar teker teker gelir: hepsi için bir kez yeniden dizilir
    if (!this._gt && this._yok && this._yok.some((id) => h.states[id])) this._gt = setTimeout(() => { this._gt = 0; this._ciz(); }, 400);
    (this._P || []).forEach((k) => { k.hass = h; }); if (this._pop) this._pop.hass(h);
  }
  connectedCallback() {
    if (!this._un) this._un = STORE.onChange(() => this._ciz());
    if (!this._rs) { this._rs = () => this._olc(); window.addEventListener('resize', this._rs); }
    if (!this._st) this._st = setInterval(() => { this._olc(); this._saat(); }, 5000);
    if (this._hass && STORE.data) { this._k = ''; this._ciz(); }
    [150, 600, 1500].forEach((t) => setTimeout(() => this._olc(), t));   // üst bar ve menü gizlenince yer genişler
  }
  disconnectedCallback() {
    if (this._un) { this._un(); this._un = null; } if (this._rs) { window.removeEventListener('resize', this._rs); this._rs = null; }
    clearInterval(this._st); this._st = null; clearTimeout(this._bt); clearTimeout(this._gt); this._gt = 0; if (!this._config.demo) LP_DVN.i = -1; if (this._pop) this._pop.close();
  }
  _w() { return lpDvCfg(lpProfile(STORE.data, this._config.profile)); }
  _boy() {
    if (this._config.box) return this._config.box;
    const r = this.getBoundingClientRect(), y = Math.max(0, r.top + (window.pageYOffset || 0)); return [Math.round(this.clientWidth || window.innerWidth), Math.round(window.innerHeight - Math.min(y, window.innerHeight / 2))];
  }
  // ekran ölçüsü değişince yeniden dizilir; biçim aynıysa yalnız büyütme oranı değişir
  _olc() {
    const R = this.shadowRoot, dw = R && R.querySelector('.dw'); if (!dw || !this.isConnected) return; const b = this._boy(); if (b[0] < 40 || b[1] < 40) return;
    const z = Math.min(b[0], b[1]) / 480, w = Math.round(b[0] / z), h = Math.round(b[1] / z), k = [b[0], b[1]].join(); if (k === this._bk) return; this._bk = k;
    dw.style.width = b[0] + 'px'; dw.style.height = b[1] + 'px'; const ek = R.querySelector('.ek'); ek.style.width = w + 'px'; ek.style.height = h + 'px'; ek.style.transform = z === 1 ? 'none' : 'scale(' + z + ')'; this._d = [w, h];
    if (this._pop) this._pop.close(); if (this._sh !== lpDvShape(w, h)) this._ciz(); else this._git(this._i || 0);
  }
  _ciz() {
    if (!this._hass || !this.isConnected) return; if (!this.shadowRoot) { this.attachShadow({ mode: 'open' }); this.shadowRoot.innerHTML = '<style>' + LP_DV_CSS + '</style><div class="dw"><div class="ek"><div class="sy"></div><div class="nk"></div><div class="uy"><b></b><u></u><small></small></div></div></div>'; this._bagla(); }
    const R = this.shadowRoot, W = this._w(), lang = this._l = pickLang(this._hass), S = this._hass.states; if (!this._d) { this._sh = null; this._olc(); if (this._P) return; } const d = this._d || [480, 480], sh = this._sh = lpDvShape(d[0], d[1]), sy = R.querySelector('.sy');
    const it = W ? W.items.filter((x) => S[lpDvId(x)]) : []; this._yok = W ? W.items.map(lpDvId).filter((id) => !S[id]) : []; this._W = W;
    const k = JSON.stringify([W, it.map(lpDvId), sh, lang, this._config.profile]); if (k === this._k) return; this._k = k;
    if (this._pop) this._pop.close(); sy.innerHTML = ''; this._P = [];
    if (!it.length) { sy.innerHTML = '<div class="bos">' + esc(lpDvT(lang, !W ? 'gone' : W.items.length ? 'wait' : 'empty')) + '</div>'; R.querySelector('.nk').innerHTML = ''; return; }
    const G = lpDvPages(it, W.per, sh);
    G.P.forEach((s, i) => {
      const e = document.createElement('div'), c = document.createElement('lemur-hd-wall-page'); e.className = 'sf'; sy.appendChild(e);
      c.setConfig({ type: 'custom:lemur-home-dashboard-card', tab: 'w' + i, phone: true, profile: this._config.profile, wall: { i: i, items: s, c: G.c, r: G.r, live: W.live, name: W.name, real: !this._config.demo, pop: (id, item) => this._ac(id, item) } });
      e.appendChild(c); c.hass = this._hass; this._P.push(c);
    });
    R.querySelector('.nk').innerHTML = G.P.length > 1 ? G.P.map((x, i) => '<i class="' + (i ? '' : 'on') + '"></i>').join('') : ''; this._git(Math.min(this._i || 0, G.P.length - 1)); this._bosta();
  }
  _ac(id, item) { const st = this._hass.states[id]; if (this._pop || !LemurWallPop.can(st)) return; const d = this._d; this._pop = new LemurWallPop(id, { box: this.shadowRoot.querySelector('.ek'), w: d[0], h: d[1], hass: this._hass, lang: this._l, item: item, close: () => { this._pop = null; } }); }
  _git(i, yavas) { const sy = this.shadowRoot.querySelector('.sy'); this._i = i; const x = i * sy.clientWidth; if (yavas && sy.scrollTo) sy.scrollTo({ left: x, behavior: 'smooth' }); else sy.scrollLeft = x; this._nokta(i); }
  _nokta(i) { const R = this.shadowRoot; if (!this._config.demo) LP_DVN.i = i; Array.prototype.forEach.call(R.querySelectorAll('.nk i'), (e, j) => { e.className = i === j ? 'on' : ''; }); Array.prototype.forEach.call(R.querySelectorAll('.sf'), (e, j) => e.classList.toggle('uz', Math.abs(i - j) > 1 || (!this._ky && i !== j))); }   // görünmeyen sayfanın canlı çizimleri durur
  _bagla() {
    const R = this.shadowRoot, sy = R.querySelector('.sy'), uy = R.querySelector('.uy'); let t = 0;
    const ky = (v) => { if (this._ky === v) return; this._ky = v; this._nokta(this._i || 0); };
    sy.addEventListener('scroll', () => { const i = Math.round(sy.scrollLeft / (sy.clientWidth || 1)); ky(true); if (i !== this._i) { this._i = i; this._nokta(i); } clearTimeout(t); t = setTimeout(() => ky(false), 160); }, { passive: true });
    const say = () => this._bosta(); ['pointerdown', 'touchstart', 'keydown'].forEach((n) => R.addEventListener(n, say, { capture: true, passive: true }));
    // parmak değince yandaki sayfalar hazır olsun
    sy.addEventListener('pointerdown', () => { ky(true); clearTimeout(t); t = setTimeout(() => ky(false), 1200); }, { passive: true });
    let bas = 0, uz = 0; uy.addEventListener('pointerdown', () => { uz = 0; bas = setTimeout(() => { uz = 1; this._bilgi(); }, 3000); }); uy.addEventListener('pointerup', () => clearTimeout(bas)); uy.addEventListener('click', () => { if (!uz) this._uyu(false); uz = 0; });
    // fareyle (ve fare gibi davranan eski dokunmatik sürücülerde) sürükleyerek sayfa çevirme
    let x0 = null, l0 = 0, m = false; const bit = () => { if (x0 === null) return; x0 = null; if (!m) return; const w = sy.clientWidth, i = lpDvMM(Math.round((sy.scrollLeft + (sy.scrollLeft > l0 ? 0.3 : -0.3) * w) / w), 0, sy.children.length - 1); this._git(i, true); setTimeout(() => { sy.style.scrollSnapType = ''; }, 420); };
    sy.addEventListener('pointerdown', (e) => { m = false; if (e.pointerType === 'mouse') { x0 = e.clientX; l0 = sy.scrollLeft; } }); sy.addEventListener('pointermove', (e) => { if (x0 === null) return; const z = sy.getBoundingClientRect().width / sy.clientWidth || 1, d = (e.clientX - x0) / z; if (Math.abs(d) > 10) m = true; if (m) { sy.style.scrollSnapType = 'none'; sy.scrollLeft = l0 - d; } });
    sy.addEventListener('pointerup', bit); sy.addEventListener('pointerleave', bit); sy.addEventListener('click', (e) => { if (m) { m = false; e.stopPropagation(); e.preventDefault(); } }, true);
  }
  // dokunulmayınca: pencere kapanır, ilk sayfaya dönülür, istenmişse saat görünür
  _bosta() { clearTimeout(this._bt); if (this._config.demo || !this._W) return; this._bt = setTimeout(() => { if (this._pop) this._pop.close(); if (this._i) this._git(0); if (this._W && this._W.sleep) this._uyu(true); }, LP_DV_IDLE); }
  _uyu(v) { const ek = this.shadowRoot.querySelector('.ek'); ek.classList.toggle('uyk', v); this.shadowRoot.querySelector('.uy small').textContent = ''; if (v) this._saat(); else { this._git(0); this._bosta(); } }
  _saat() {
    const R = this.shadowRoot, ek = R && R.querySelector('.ek'); if (!ek || !ek.classList.contains('uyk')) return; const d = new Date(), am = lpAmPm(this._hass), h = am ? d.getHours() % 12 || 12 : ('0' + d.getHours()).slice(-2);
    const s = h + ':' + ('0' + d.getMinutes()).slice(-2), t = this._isi(); const b = R.querySelector('.uy b'), u = R.querySelector('.uy u'), x = [lpHdrDate(this._l), t].filter((y) => y).join(' · '); if (b.textContent !== s) b.textContent = s; if (u.textContent !== x) u.textContent = x;
  }
  _isi() {   // bu ekrandaki ilk sıcaklık: sensör, yoksa klima ya da petek
    const S = this._hass.states, L = this._W ? this._W.items.map(lpDvId).map((id) => S[id]).filter((x) => x) : [], a = L.filter((x) => x.attributes.device_class === 'temperature' && isFinite(x.state))[0], b = L.filter((x) => typeof x.attributes.current_temperature === 'number')[0];
    const v = a ? +a.state : b ? b.attributes.current_temperature : null; return v === null ? '' : String(Math.round(v * 10) / 10).replace('.', this._l === 'tr' ? ',' : '.') + '°';
  }
  // saate 3 saniye basılı tutunca ekranın ölçüsü ve tarayıcısı: destek için
  _bilgi() {
    const el = this.shadowRoot.querySelector('.uy small'), m = /Chrome\/(\d+)/.exec(navigator.userAgent || ''), t0 = performance.now(); let n = 0;
    const say = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(say); else el.textContent = window.innerWidth + ' × ' + window.innerHeight + ' · ' + (Math.round((window.devicePixelRatio || 1) * 100) / 100) + 'x · ' + (m ? 'Chrome ' + m[1] : 'Safari') + ' · ' + n + ' fps · v' + PANEL_VERSION; }; requestAnimationFrame(say);
  }
}
