// Ayar panelindeki örnek resimler çizim değil, panonun kendisidir: gerçek kart, hayali evle ve gösterilen ayarla küçük kutuda çizilir.
// lhdMini(tarif) → <lhd-mini> yazısı; tarif: { s: ayarlar, t: sekmeler, tab, W, H: kartın ölçüsü, f: yakınlaşılan parça (seçici), p: çevresindeki pay,
//   ph: telefon, pop: ışık penceresi, st: { varlık: [durum, öznitelik] }, css: ek biçem, up / dn: üstüne konan yazı (HA çubuğu gibi) }
const LHD_MN = { pool: [], max: 40, home: {}, spec: {}, n: 0 };
function lhdMini(o, c) { const k = JSON.stringify(o); let id = LHD_MN.spec['=' + k]; if (!id) { id = 'm' + (++LHD_MN.n); LHD_MN.spec['=' + k] = id; LHD_MN.spec[id] = o; } return '<lhd-mini' + (c ? ' class="' + c + '"' : '') + ' k="' + id + '" style="--ar:' + ((o.vw || 16) / (o.vh || 10)).toFixed(3) + '"></lhd-mini>'; }
function lhdMnHass(base, lang, o) {
  let H = LHD_MN.home[lang]; if (!H) { H = LHD_MN.home[lang] = lhdDemoHass(base, lhdDemoHome(lang), () => {}); }
  const S = Object.assign({}, H.states);
  Object.keys(o.st || {}).forEach((id) => { const x = o.st[id], b = S[id] || { entity_id: id, attributes: {}, last_changed: '2026-01-01T00:00:00Z', last_updated: '2026-01-01T00:00:00Z' }; S[id] = Object.assign({}, b, { state: x[0] === '@az' ? new Date(Date.now() - 6e5).toISOString() : x[0], attributes: Object.assign({}, b.attributes, x[1] || {}) }); });   // '@az': az önce çalıştı (sabit tarih yazılırsa bir süre sonra sönük görünür)
  return Object.assign({}, H, { lhdDemo: true, states: S, callService: () => Promise.resolve(), config: Object.assign({}, H.config, { components: o.lec ? ['lemur_light_effects'] : [] }) });
}
if (typeof customElements !== 'undefined' && !customElements.get('lhd-mini')) {
  customElements.define('lhd-mini', class extends HTMLElement {
    connectedCallback() {
      this.setAttribute('aria-hidden', 'true'); if (this._io || this._el) return;
      if (LHD_MN.pool.some((x) => x[0] === this.getAttribute('k'))) { this.classList.add('ok'); this._go(); if (window.ResizeObserver) { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); } return; }   // panel yeniden çizildi: resim göz kırpmadan yerine gelir
      this._io = new IntersectionObserver((E) => { if (E.some((e) => e.isIntersecting)) { this._io.disconnect(); this._io = null; this._go(); } }); this._io.observe(this);
      if (window.ResizeObserver) { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
    }
    disconnectedCallback() {
      if (this._io) { this._io.disconnect(); this._io = null; } if (this._ro) { this._ro.disconnect(); this._ro = null; }
      if (this._el) { const P = LHD_MN.pool; P.unshift([this.getAttribute('k'), this._el, this._r]); this._el = null; if (P.length > LHD_MN.max) P.length = LHD_MN.max; }   // panel yeniden çizilince aynı resim baştan kurulmaz
    }
    _go() {
      const k = this.getAttribute('k'), o = LHD_MN.spec[k]; if (!o || !this.isConnected) return;
      const i = LHD_MN.pool.findIndex((x) => x[0] === k); let el;
      if (i >= 0) { const x = LHD_MN.pool.splice(i, 1)[0]; el = this._el = x[1]; this._r = x[2]; this.appendChild(el); this._fit(); this.classList.add('ok'); this._pop(el.querySelector('lemur-home-dashboard-card'), o); return; }
      const host = lhdMnHost(this); if (!host || !host._hass) return;
      el = this._el = document.createElement('div'); el.className = 'mnb'; el.style.cssText = 'width:' + o.W + 'px;height:' + o.H + 'px;--lp-h:' + (o.H - (o.top || 0) - (o.alt || 0)) + 'px'; this.appendChild(el);
      const card = document.createElement('lemur-home-dashboard-card'), s = Object.assign({ bg: { mode: 'dark' }, header: { clock: true } }, o.s || {});
      if (o.pet) lhdMnPet(o.pet, host._lang === 'tr');
      if (o.css) { const r0 = card._render; card._render = function () { r0.call(this); if (!this.shadowRoot) return; const st = document.createElement('style'); st.textContent = o.css; this.shadowRoot.appendChild(st); }; }   // kart her çizildiğinde ek biçem yerinde kalır
      if (o.up) el.insertAdjacentHTML('beforeend', o.up);
      const cfg = { type: 'custom:lemur-home-dashboard-card', admin_preview: true, demo: true, demo_tabs: o.t, demo_settings: s, demo_mount: el, tab: o.tab || o.t[0].id, phone: !!o.ph };
      card.setConfig(cfg); el.appendChild(card); card.setConfig(cfg); card.hass = lhdMnHass(host._hass, host._lang === 'tr' ? 'tr' : 'en', o);
      el.style.background = o.bg || String(lpBgOf(o.ph ? lpPhoneMerge(s) : s) || LP_DARK_BG).replace(/ fixed/g, '');
      if (o.dn) el.insertAdjacentHTML('beforeend', o.dn);
      this._pop(card, o);
      const R = card.shadowRoot, b = el.getBoundingClientRect(), z = b.width / o.W || 1; let r = [0, 0, o.W, o.H];
      if (o.f) { const L = Array.prototype.slice.call(R.querySelectorAll(o.f)).map((x) => x.getBoundingClientRect()).filter((x) => x.width); if (L.length) { const p = o.p === undefined ? 14 : o.p, x0 = Math.min.apply(null, L.map((q) => q.left)), y0 = Math.min.apply(null, L.map((q) => q.top)), x1 = Math.max.apply(null, L.map((q) => q.right)), y1 = Math.max.apply(null, L.map((q) => q.bottom)); r = [(x0 - b.left) / z - p, (y0 - b.top) / z - p, (x1 - x0) / z + 2 * p, (y1 - y0) / z + 2 * p]; } }
      if (o.pad) r = [r[0] - o.pad, r[1] - o.pad, r[2] + 2 * o.pad, r[3] + 2 * o.pad];
      this._r = r; this._fit(); requestAnimationFrame(() => this.classList.add('ok'));
    }
    // ışık / perde penceresi örneği. Pencere tekildir (LP_POP.cur): örnekteki sırayı bozmasın diye açılınca yerinden alınır
    _pop(card, o) {
      if (!card || (!o.pop && !o.cov)) return;
      setTimeout(() => { if (!card.isConnected || !this._el || this._el.querySelector('.lemur-light-popup, .lemur-cover-popup')) return; const was = LP_POP.cur; LP_POP.cur = null; try { if (o.cov) card._covOpen(card._hass, 'cover.d', o.t[0].sections[0].entities[0]); else card.lhdDemoPop(); } finally { LP_POP.cur = was; } }, 60);
    }
    _fit() {
      if (!this._el || !this._r) return; const w = this.clientWidth, h = this.clientHeight, r = this._r; if (!w || !h) return;
      const z = Math.min(w / r[2], h / r[3]); this._el.style.transform = 'translate(' + ((w - r[2] * z) / 2 - r[0] * z).toFixed(2) + 'px,' + ((h - r[3] * z) / 2 - r[1] * z).toFixed(2) + 'px) scale(' + z.toFixed(4) + ')';
    }
  });
}
function lhdMnHost(el) { let n = el; while (n) { const r = n.getRootNode(); if (!r || !r.host) return null; if (r.host._hass && r.host._settings) return r.host; n = r.host; } return null; }
// örnek besleme kartının hayvanı: kedi, zamanı var / yaklaşıyor / gecikti
function lhdMnPet(o, tr) {
  const h = 36e5, now = Date.now(), T = { soon: [-7.3, .7], late: [-10, -2] }[o.id] || [-3, 5], iso = (x) => new Date(now + x * h).toISOString();
  LP_PET_DEMO['~' + o.id] = [{ name: o.name || (tr ? 'Pamuk' : 'Fluffy'), kind: o.kind || 'cat', mode: 'interval', every_h: 8, soon_min: 60, grace_min: 30 }, { last: iso(T[0]), due: iso(T[1]), log: [] }];
}
