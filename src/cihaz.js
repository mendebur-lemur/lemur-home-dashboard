// ============================================================================
//  Lemur Home Dashboard - Cihaz ekle listesi
//  Üstte türler (kaç cihaz olduğuyla), altında odalara göre cihazlar. Bir cihazın çok sayıda parçası (ışık bölütleri, yazıcının
//  değerleri) o cihazın altında toplanır. Adı bilinmeyen cihaz: evde aç ya da kapat, "Az önce değişenler"de belirir.
// ============================================================================
const LHD_CT = {   // tür: ad tr, ad en, simge, aramada da geçen sözcükler
  isik: ['Işıklar', 'Lights', 'lhd:pendant-light', 'ışık lamba aydınlatma led şerit light lamp strip bulb'],
  priz: ['Priz, anahtar', 'Plugs, switches', 'lhd:smart-plug', 'priz anahtar düğme fiş plug switch outlet'],
  perde: ['Perde, panjur', 'Covers', 'lhd:curtains-left', 'perde panjur stor garaj cover blind curtain garage'],
  iklim: ['İklim', 'Climate', 'lhd:thermostat-round', 'klima petek kombi ısıtma fan vantilatör climate heating radiator air'],
  isi: ['Sıcaklık, nem', 'Temperature', 'lhd:temp-humidity-sensor', 'sıcaklık ısı derece nem temperature humidity'],
  kapi: ['Kapı, hareket', 'Doors, motion', 'lhd:door-sensor', 'kapı pencere kilit hareket varlık su duman door window lock motion presence leak smoke'],
  senaryo: ['Senaryolar', 'Scenarios', 'lhd:welcome-home', 'senaryo sahne betik otomasyon düğme scene script automation button'],
  medya: ['TV, müzik', 'TV, music', 'lhd:tv-unit', 'televizyon tv müzik hoparlör medya ses speaker media player'],
  supurge: ['Süpürge', 'Vacuum', 'lhd:robot-vacuum-round', 'süpürge robot vacuum'],
  kamera: ['Kamera', 'Cameras', 'lhd:cam-indoor-pan', 'kamera görüntü camera'],
  enerji: ['Enerji', 'Energy', 'lhd:energy-clamp', 'güç watt kwh tüketim elektrik tutar power energy cost'],
  diger: ['Diğer', 'Other', 'mdi:dots-horizontal', 'sayaç zamanlayıcı yardımcı değer sensör timer counter helper value sensor']
};
const LHD_CKP = /^(door|window|opening|garage_door|motion|occupancy|presence|moisture|smoke|gas|lock|tamper|vibration|safety)$/;
const CIHAZ = {
  _cTur(id) {
    const d = id.split('.')[0], s = this._hass.states[id], c = (s && s.attributes.device_class) || '';
    if (lpEnIsVal(id)) return 'enerji'; if (d === 'light') return 'isik'; if (d === 'switch' || d === 'input_boolean') return 'priz'; if (d === 'cover') return 'perde'; if (d === 'climate' || d === 'fan') return 'iklim';
    if (d === 'lock' || (d === 'binary_sensor' && LHD_CKP.test(c))) return 'kapi'; if (['script', 'scene', 'automation', 'button', 'input_button'].indexOf(d) >= 0) return 'senaryo';
    if (d === 'media_player') return 'medya'; if (d === 'vacuum') return 'supurge'; if (d === 'camera') return 'kamera';
    if (d === 'sensor') return c === 'temperature' || c === 'humidity' ? 'isi' : /^(power|energy|monetary)$/.test(c) ? 'enerji' : 'diger';
    return 'diger';
  },
  // evdeki her şey tek kez taranır: { id, tur, oda, dv (cihaz), ad, yok (ulaşılamıyor), ara (aranan metin) }
  _cHepsi() {
    const S = this._hass.states, E = this._hass.entities || {}, D = this._hass.devices || {}, V = this._cV; if (V && V.S === S && V.E === E && V.D === D && V.L === this._lang) return V.R;
    const R = Object.keys(S).filter((id) => LHD_ALL_DOMAINS.indexOf(id.split('.')[0]) >= 0 && !(E[id] && (E[id].hidden || E[id].entity_category)) && (!lpEnIsVirt(id) || lpEnIsVal(id))).map((id) => {
      const e = E[id] || {}, d = (e.device_id && D[e.device_id]) || null, tur = this._cTur(id), oda = e.area_id || (d && d.area_id) || '';
      return { id: id, tur: tur, oda: oda, dv: d ? e.device_id : '', dad: d ? String(d.name_by_user || d.name || '') : '', ad: this._ename(id), yok: S[id].state === 'unavailable', t: S[id].last_changed, m: d ? (d.manufacturer || '') + ' ' + (d.model || '') : '' };
    });
    this._cV = { S: S, E: E, D: D, L: this._lang, R: R }; return R;
  },
  _cVar(sec) {   // bu kutuda (kutu seçili değilse sayfada) olanlar
    const h = {}, tab = this._curTab(this._work()); ((sec && sec.entities) || (tab ? tab.sections || [] : []).reduce((a, s) => a.concat(s.entities || []), [])).forEach((x) => { const id = typeof x === 'string' ? x : x && x.entity; if (id) h[id] = 1; const t = x && x.action && x.action.target; if (typeof t === 'string') h[t] = 1; const lk = x && x.action ? lpLecKind(x) : '', d = (x && x.action && x.action.data) || {}; if (lk === 'play') h['lec:' + d.room + ':' + d.effect] = 1; if (lk === 'stop') h['lecstop:' + d.room] = 1; }); return h;
  },
  // aynı cihazın parçaları: üçe kadar ayrı ayrı, fazlası asıl parçanın altında
  // panodakiler sona dizilir; sıra liste açıldığı andaki hâle göre durur, ekledikçe satırlar parmağın altından kaymaz
  _cTopla(L) {
    const Vs = this._cVs || {}, G = {}, O = [], kar = (a, b) => a.localeCompare(b, this._lang, { numeric: true }); L.forEach((x) => { const k = x.dv || x.id; if (!G[k]) O.push(G[k] = []); G[k].push(x); });
    const out = []; O.forEach((g) => {
      if (g.length <= 3) { g.forEach((x) => out.push({ x: x, alt: [] })); return; }
      const ad = lhdFold(g[0].dad), P = g.slice().sort((a, b) => (lhdFold(b.ad) === ad) - (lhdFold(a.ad) === ad) || a.yok - b.yok || a.ad.length - b.ad.length || kar(a.ad, b.ad)), bas = lhdFold(P[0].ad) === ad || /^(light|climate|switch|cover|vacuum|media_player)\./.test(P[0].id);
      out.push(bas ? { x: P[0], alt: P.slice(1).sort((a, b) => kar(a.ad, b.ad)) } : { grup: g[0].dad, dv: g[0].dv, alt: P.sort((a, b) => kar(a.ad, b.ad)) });
    });
    const ad = (o) => o.grup || o.x.ad, y = (o) => (o.x ? o.x.yok : o.alt.every((q) => q.yok)); const pn = (o) => (o.x && Vs[o.x.id] ? 1 : 0); return out.sort((a, b) => y(a) - y(b) || pn(a) - pn(b) || kar(ad(a), ad(b)));
  },
  _cDurum(id) { const S = this._hass.states[id]; if (!S || /^(scene|script|button|input_button|event)\./.test(id)) return ''; let r = '';
    // pano ile Home Assistant ayrı dildeyse açık / kapalı panonun diliyle yazılır
    const hl = String((this._hass.locale && this._hass.locale.language) || this._hass.language || '').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en', k = { on: 'cAcik', open: 'cAcik', off: 'cKap', closed: 'cKap' }[S.state];
    if (k && hl !== this._lang && (id.indexOf('binary_sensor.') !== 0 || /^(door|window|garage_door|opening)$/.test((S.attributes || {}).device_class))) return this._lang === 'en' && !/^o(n|ff)$/.test(S.state) ? S.state.charAt(0).toUpperCase() + S.state.slice(1) : this._y(k);
    try { r = this._hass.formatEntityState ? this._hass.formatEntityState(S) || '' : ''; } catch (e) {} if (!r || r === S.state) r = S.state === 'on' || S.state === 'off' ? this._y(S.state === 'on' ? 'cAcik' : 'cKap') : S.state + (S.attributes.unit_of_measurement ? ' ' + S.attributes.unit_of_measurement : ''); return String(r).slice(0, 22);
  },
  _cSat(x, o) {
    o = o || {}; let ad = x.ad; if (o.alt && x.dad && lhdFold(ad).indexOf(lhdFold(x.dad) + ' ') === 0) ad = ad.slice(x.dad.length + 1);
    const alt = [o.oda ? (x.oda ? this._area(x.oda) : '') : '', x.dad && !o.alt && lhdFold(x.ad).indexOf(lhdFold(x.dad)) < 0 ? x.dad : ''].filter((q) => q), st = o.var ? this._y(this._cS ? 'cVarK' : 'cVar') : x.yok ? this._y('cYok') : this._cDurum(x.id), ac = /^(on|open|playing|cleaning|heat|cool|unlocked)$/.test((this._hass.states[x.id] || {}).state);
    return '<div class="pi' + (o.var ? (this._cS ? ' dis' : ' var') : '') + (x.yok ? ' yok' : '') + (o.alt ? ' alt' : '') + '" data-pk="' + esc(x.id) + '" title="' + esc(x.id) + '">' + LHD_YTUT + '<div class="ico">' + lpIcon(lpEntIcon(this._hass.states[x.id])) + '</div><div class="t"><b>' + esc(ad) + '</b>' + (alt.length ? '<span>' + esc(alt.join(' · ')) + '</span>' : '') + '</div>' + (st ? '<span class="st' + (ac && !o.var ? ' on' : '') + '" data-pst="' + esc(x.id) + '">' + esc(st) + '</span>' : '') + '</div>';
  },
  _cAc(k, d) { const v = (this._cO || {})[k]; return v === undefined ? !!d : v; },
  _cBas(k, ad, n, ac, c, ic) { return '<button class="cgb' + (c ? ' ' + c : '') + (ac ? ' on' : '') + '" data-cgb="' + esc(k) + '" aria-expanded="' + ac + '">' + (ic ? lpIcon(ic) : '') + '<b>' + esc(ad) + '</b><i>' + esc(n) + '</i><ha-icon class="s18 ok" icon="mdi:chevron-down"></ha-icon></button>'; },
  _cListe(G, ar, V) {   // toplanmış cihazlar → satırlar
    return G.map((o) => {
      const k = 'd:' + (o.dv || (o.x.dv || o.x.id)) + (o.x ? o.x.tur : ''), ac = this._cAc(k), n = o.alt.length, bol = n ? '<button class="cpb' + (ac ? ' on' : '') + '" data-cgb="' + esc(k) + '">' + esc(o.x ? this._y('cParca', { n: n }) : this._y('cDeger', { n: n })) + '<ha-icon class="s18 ok" icon="mdi:chevron-down"></ha-icon></button>' : '';
      const alt = ac ? '<div class="calt">' + o.alt.map((x) => this._cSat(x, { alt: 1, var: V[x.id] })).join('') + '</div>' : '';
      return o.x ? '<div class="cdv">' + this._cSat(o.x, { oda: ar, var: V[o.x.id] }) + bol + alt + '</div>' : '<div class="cdv">' + this._cBas(k, o.grup, this._y('cDeger', { n: n }), ac, 'dv') + alt + '</div>';
    }).join('');
  },
  // evde şimdi elle değiştirilen: son iki dakikada durumu değişen cihazlar, en yenisi üstte
  _cSon(sec) {
    const V = this._cVar(sec), now = Date.now(), gor = {}, L = this._cHepsi().filter((x) => !x.yok && /^(light|switch|cover|fan|lock|climate|vacuum|media_player|input_boolean|binary_sensor)\./.test(x.id) && (x.id.indexOf('binary') || x.tur === 'kapi') && now - new Date(x.t).getTime() < 12e4).sort((a, b) => (a.t < b.t ? 1 : a.t > b.t ? -1 : a.ad.length - b.ad.length)).filter((x) => { const k = x.dv || x.id; if (gor[k]) return false; gor[k] = 1; return true; });
    // Home Assistant yeni açıldıysa her şey "az önce" değişmiş görünür
    return L.length && L.length <= 12 ? '<h3 class="ycap">' + esc(this._y('cSon')) + '</h3>' + L.slice(0, 4).map((x) => this._cSat(x, { oda: 1, var: V[x.id] })).join('') : '<div class="cipu"><ha-icon icon="mdi:gesture-tap-button"></ha-icon><span>' + esc(this._y('cIpu')) + '</span></div>';
  },
  _cTurler(sec) {
    const n = {}, g = {}; this._cHepsi().forEach((x) => { if (x.yok) return; const k = x.tur + (x.dv || x.id); if (g[k]) return; g[k] = 1; n[x.tur] = (n[x.tur] || 0) + 1; });
    const L = this._lang === 'tr' ? 0 : 1, T = Object.keys(LHD_CT).filter((k) => n[k] || (k === 'senaryo' && LEC.installed(this._hass)));
    if (T.indexOf(this._ct) < 0) { const w = sec && { scenes: 'senaryo', climate: 'iklim', vacuum: 'supurge', media: 'medya', camera: 'kamera', energy: 'enerji' }[sec.type]; this._ct = T.indexOf(w) >= 0 ? w : T[0]; }
    return T.map((k) => '<button data-ct="' + k + '"' + (k === this._ct ? ' class="on"' : '') + '>' + lpIcon(LHD_CT[k][2]) + '<b>' + esc(LHD_CT[k][L]) + '</b><i>' + (n[k] || '') + '</i></button>').join('');
  },
  _pickList(sec) {
    const vk = (sec ? sec.id : '') + '|' + this._tab; if (!this._cVs || this._cVk !== vk) { this._cVs = this._cVar(sec); this._cVk = vk; }
    const V = this._cVar(sec), H = this._cHepsi(), q = lhdYFold(this._q || '').trim(), bos = (t) => '<div class="empty">' + esc(t) + '</div>', tab = this._curTab(this._work()), ta = tab && tab.area;
    if (q) {   // arama her türe bakar: ad, oda, cihaz, marka, tür
      const W = q.split(/\s+/), B = {}; let n = 0; H.forEach((x) => { const a = x.ara || (x.ara = lhdYFold([x.ad, x.id, x.oda ? this._area(x.oda) : '', x.dad, x.m, LHD_CT[x.tur][0], LHD_CT[x.tur][1], LHD_CT[x.tur][3]].join(' '))); if (W.every((w) => a.indexOf(w) >= 0)) { (B[x.tur] = B[x.tur] || []).push(x); n++; } });
      const L = this._lang === 'tr' ? 0 : 1, puan = (k) => (lhdYFold(LHD_CT[k][0] + ' ' + LHD_CT[k][1] + ' ' + LHD_CT[k][3]).split(' ').some((z) => W.some((w) => w.length > 2 && z.indexOf(w) === 0)) ? 0 : 1);
      let kal = 60, fazla = 0; const h = Object.keys(LHD_CT).filter((k) => B[k]).sort((a, b) => puan(a) - puan(b)).map((k) => { const G = this._cTopla(B[k]), g = G.slice(0, kal); kal -= g.length; fazla += G.length - g.length; return g.length ? '<h3 class="ycap">' + esc(LHD_CT[k][L]) + '</h3>' + this._cListe(g, 1, V) : ''; }).join('');
      const lec = LEC.installed(this._hass) && LEC.rooms ? this._cLec(q, V) : ''; return h + lec + (fazla ? '<div class="yip">' + esc(this._y('cFazla', { n: fazla })) + '</div>' : '') || bos(this._t('nothing'));
    }
    const ct = this._ct || 'isik', A = H.filter((x) => x.tur === ct), L = A; let h = '';
    const TB = {}; this._work().forEach((x) => { if (x.area && x.icon) TB[x.area] = x.icon; });   // oda, panodaki düğmesinin simgesiyle
    const kut = (k, ad, l, d, ic) => { const G = this._cTopla(l), ac = this._cAc(ct + k, d); return '<div class="cgr">' + this._cBas(ct + k, ad, this._y(ct === 'senaryo' || k === '+' ? 'nItem' : 'nDev', { n: G.length }), ac, '', ic) + (ac ? '<div class="cgl">' + this._cListe(G, 0, V) + '</div>' : '') + '</div>'; };
    if (ct === 'senaryo') {
      const f = (r) => L.filter((x) => r.test(x.id)), a = f(/^(scene|script)\./), b = f(/^automation\./), c = f(/button\./), lec = LEC.installed(this._hass) && LEC.rooms ? this._cLec('', V) : '';
      h = (a.length ? kut('a', this._y('cSen'), a, false, 'lhd:welcome-home') : '') + (lec ? '<div class="cgr">' + this._cBas('senaryol', this._y('cEfekt'), '', this._cAc('senaryol'), '', 'mdi:creation') + (this._cAc('senaryol') ? '<div class="cgl">' + lec + '</div>' : '') + '</div>' : '') + (b.length ? kut('b', this._y('cOto'), b, false, 'mdi:auto-fix') : '') + (c.length ? kut('c', this._y('cDug'), c, false, 'mdi:gesture-tap') : '');
    } else {
      const G = {}; L.forEach((x) => { const k = x.yok ? '-' : !x.oda && /^input_/.test(x.id) ? '+' : x.oda; (G[k] = G[k] || []).push(x); });
      const O = (ta && G[ta] ? [ta] : []).concat(Object.keys(this._hass.areas || {}).filter((a) => G[a] && a !== ta)), tek = Object.keys(G).length === 1;
      h = O.map((a) => kut(':' + a, this._area(a), G[a], tek, TB[a] || 'mdi:door')).join('') + (G[''] ? kut(':', this._t('noArea2'), G[''], tek, 'mdi:help-circle-outline') : '') + (G['+'] ? kut('+', this._y('cYard'), G['+'], tek, 'mdi:tune') : '') + (G['-'] ? kut('-', this._y('cYokB'), G['-'], tek, 'mdi:power-plug-off') : '');
    }
    return h || bos(this._y('cBos'));
  },
  _cLec(q, V) { const d = document.createElement('div'); d.innerHTML = this._lecGroups({ entities: [] }, V, q); d.querySelectorAll('.pi .ck').forEach((c) => { c.outerHTML = LHD_YTUT; }); d.querySelectorAll('.pi .st').forEach((x) => x.remove()); return d.innerHTML; },
  _yNew() { const V = this._cVar(null), g = {}; this._cHepsi().forEach((x) => { if (!V[x.id] && !x.yok && !/^(sensor|binary_sensor|automation|input_|event)/.test(x.id)) g[x.dv || x.id] = 1; }); return Object.keys(g); },
  _yPick(sec) {
    this._cS = !!sec; const tr = this._cTurler(sec);
    return '<div class="ypick"><div class="yip">' + esc(this._y(sec ? 'yerIpS' : 'yerIp')) + '</div><input class="inp" data-q placeholder="' + esc(this._y('cAra')) + '" value="' + esc(this._q || '') + '"><div class="cson" data-cson>' + this._cSon(sec) + '</div><div class="ctk"' + (this._q ? ' hidden' : '') + '>' + tr + '</div><div class="plist">' + this._pickList(sec) + '</div></div>';
  },
  _cSec() { return this._cS && this._sec ? this._curSec(this._curTab(this._work())) : null; },
  _cYenile() { const R = this.shadowRoot; R.querySelectorAll('.ypick').forEach((p) => { const s = this._cSec(); p.querySelector('.ctk').hidden = !!this._q; p.querySelector('.ctk').innerHTML = this._cTurler(s); p.querySelector('.plist').innerHTML = this._pickList(s); }); this._yIcons(); },
  // evdeki durum değişince yalnız "az önce değişenler" ve satırların durumu yenilenir; sürüklerken dokunulmaz
  _cCanli() {
    if (this._cT) return; this._cT = setTimeout(() => {
      this._cT = 0; const l0 = this._cLg; this._cLg = this._hass && this._hass.language; if (l0 && l0 !== this._cLg && !this._modal && !this._yerD) { this._render(); this._yerBar(); }   // dil değişti
      const R = this.shadowRoot, s = R && R.querySelector('.ypick .cson'); if (!s || this._yerD || !this.isConnected) return;
      const h = this._cSon(this._cSec()); if (this._cSh !== h) { this._cSh = h; R.querySelectorAll('.ypick .cson').forEach((x) => { x.innerHTML = h; }); this._yIcons(); }
      R.querySelectorAll('.plist [data-pst]').forEach((e) => { if (e.closest('.dis, .var')) return; const id = e.getAttribute('data-pst'), st = this._hass.states[id], y = !st || st.state === 'unavailable' ? this._y('cYok') : this._cDurum(id); if (e.textContent !== y) { e.textContent = y; e.classList.toggle('on', !!st && /^(on|open|playing|cleaning|heat|cool|unlocked)$/.test(st.state)); } });
    }, 700);
  }
};
Object.keys(CIHAZ).forEach((k) => { LemurHomeDashboardYonet.prototype[k] = CIHAZ[k]; });
