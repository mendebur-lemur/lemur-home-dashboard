// ============================================================================
//  Lemur Home Dashboard - eklenecek şeyin yeri
//  Listeden panoya sürüklenir ya da dokunulup panoda yeri gösterilir. Gideceği
//  yer eklenmeden önce panoda çizgili bir karo olarak görünür.
// ============================================================================
const YER = {
  // sürüklenen satırdan ne ekleneceği: { ad, ikon, kutu (yeni kutu türü) ya da ekle(S), form }
  _yerNe(el) {
    const at = (k) => el.getAttribute(k), ic = (x) => { const i = Array.prototype.filter.call(x.querySelectorAll('.lic, ha-icon, ha-state-icon, svg'), (q) => !q.closest('.ytut, .pl'))[0]; return i ? i.outerHTML : ''; };
    const ad = ((el.querySelector('b') || el).textContent || '').trim(), o = { ad: ad, ikon: ic(el) }; let v;
    if ((v = at('data-pk')) !== null) { o.pk = v; o.want = this._wantOf(v); o.ekle = (S) => this._pickTo(S, [v]); return o; }
    if ((v = at('data-adden')) !== null) { o.want = ['energy', 'energy']; o.ekle = (S) => { S.entities.push({ energy: v }); }; return o; }
    if ((v = at('data-addvirt')) !== null) { o.want = ['energy', 'value']; o.ekle = (S) => { const lk = this._enFit(S), it = { entity: v }; if (lk) it.look = lk; S.entities.push(it); }; return o; }
    if ((v = at('data-newsec')) !== null) { o.kutu = v; return o; }
    if ((v = at('data-cpk')) !== null || el.hasAttribute('data-cpyaml')) { o.want = v === 'custom:lemur-hd-energy-card' ? ['energy', 'card'] : ['free', 'card']; o.form = 'kart'; o.kart = v || ''; return o; }
    v = at('data-a');
    const one = { addsub: () => ({ subtitle: this._t('subItem').toLocaleUpperCase(this._lang === 'tr' ? 'tr' : 'en') }), addph: () => ({ name: this._t('addPh'), icon: 'mdi:lightbulb-outline' }),
      addscph: (S) => ({ name: this._t('addScPh'), icon: 'mdi:gesture-tap', color: LHD_COLORS[S.entities.filter((x) => lhdKind(x) === 'scene').length % LHD_COLORS.length], action: null }),
      addlec: () => ({ name: this._t('lecOpen'), icon: 'mdi:creation', color: '#FF6FAE', action: { service: LP_LEC_DOMAIN + '.open' } }) }[v];
    if (one) { o.want = v === 'addscph' || v === 'addlec' ? ['scenes', 'scene'] : ['lights', 'tile']; o.ekle = (S) => { S.entities.push(one(S)); }; return o; }
    if (v === 'addpet' || v === 'addcard') { o.want = ['free', v === 'addpet' ? 'pet' : 'card']; o.form = v; return o; }
    return null;
  },
  _yerSat(e) { const el = e.target.closest ? e.target.closest('[data-pk]:not(.dis),[data-adden],[data-addvirt],[data-newsec],.ykl [data-cpk],.ykl [data-cpyaml],.ykl [data-a^="add"],.enmenu [data-cpk]') : null; return el && !el.closest('.menu') ? el : null; },
  _yerTab() { return this._curTab(this._work()); },
  _yerC() { return this._pv && this._pv.shadowRoot; },
  _yerSecs() { const t = this._yerTab(); return (t && t.sections) || []; },
  // tür için önerilen yer: seçili kutu, yoksa aynı türün kutusu; sonuna
  _yerOner(o) {
    const S = this._yerSecs().filter((s) => s.id === this._sec)[0] || this._secFor(this._yerTab(), o.want[0], o.want[1]) || (o.form ? this._yerSecs().slice(-1)[0] : null);
    return S ? { sec: S.id, idx: (S.entities || []).length } : null;
  },
  _yerBox(sid) { const C = this._yerC(); return C ? Array.prototype.filter.call(C.querySelectorAll('.box[data-secs]'), (b) => b.getAttribute('data-secs').split(',').indexOf(sid) >= 0)[0] || null : null; },
  // ekrandaki noktanın panodaki yeri
  _yerBul(x, y, o) {
    const C = this._yerC(), pb = this.shadowRoot.querySelector('.pvbox'); if (!C || !pb) return null;
    const r0 = pb.getBoundingClientRect(); if (x < r0.left || x > r0.right || y < r0.top || y > r0.bottom) return null;
    const A = (q, r) => Array.prototype.slice.call((r || C).querySelectorAll(q)), uz = (r) => { const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0, dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; return dx * dx + dy * dy; };
    const yakin = (L) => { let b = null, d = 1e12; L.forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const q = uz(r); if (q < d) { d = q; b = e; } }); return b; };
    const ust = C.elementFromPoint ? C.elementFromPoint(x, y) : null, nav = ust && ust.closest ? ust.closest('[data-nav]') : null; if (nav) return { nav: nav.getAttribute('data-nav') };
    if (ust && ust.closest && ust.closest('.yslot')) return this._yer && this._yer.yer;
    const T = this._yerTab(); if (!T) return null;
    if (o.kutu) {
      if (T.layout === 'grid' || this._phEd()) return { son: true };
      const c = yakin(A('.sub[data-sub]')); if (!c) return { son: true };
      const B = A('.box[data-secs]', c).filter((b) => b.parentNode === c); let once = null; for (let i = 0; i < B.length; i++) { const r = B[i].getBoundingClientRect(); if (y < r.top + r.height / 2) { once = B[i]; break; } }
      return { col: +c.getAttribute('data-col'), sub: +c.getAttribute('data-sub'), before: once ? once.getAttribute('data-secs').split(',')[0] : null };
    }
    const ids = this._yerSecs().map((s) => s.id), bx = yakin(A('.box[data-secs]').filter((b) => !b.classList.contains('oth') && b.getAttribute('data-secs').split(',').some((i) => ids.indexOf(i) >= 0))); if (!bx) return { son: true };
    const S = this._yerSecs(), bs = bx.getAttribute('data-secs').split(','), I = A('[data-idx][data-sec]', bx).filter((e) => bs.indexOf(e.getAttribute('data-sec')) >= 0 && !e.hasAttribute('data-oth'));
    const it = yakin(I); if (!it || this._phEd()) { const s = S.filter((z) => z.id === (it ? it.getAttribute('data-sec') : bs[0]))[0]; return s ? { sec: s.id, idx: (s.entities || []).length } : { son: true }; }
    // son öğenin altındaki boşluk da sonu demektir
    const r = it.getBoundingClientRect(), yan = lpYan(it), son = y > r.bottom && I[I.length - 1] === it, sonra = son || (yan ? x > r.left + r.width / 2 : y > r.top + r.height / 2);
    return { sec: it.getAttribute('data-sec'), idx: +it.getAttribute('data-idx') + (sonra ? 1 : 0) };
  },
  // şu an gösterilecek yer: sürüklenen ya da yeri sorulan, yoksa art arda eklemede sıradaki yer
  _yerCiz() {
    const C = this._yerC(); if (!C) return;
    if (!this._yerMO || this._yerMOc !== C) { if (this._yerMO) this._yerMO.disconnect(); this._yerMOc = C; this._yerMO = new MutationObserver(() => { if ((this._yer || this._yerS || this._yerH) && !C.querySelector('.yslot')) this._yerCiz(); }); this._yerMO.observe(C, { childList: true, subtree: true }); }
    const Y = this._yer, H = this._yerH, p = Y ? Y.yer : this._yerS || (H && H.ad ? { sec: H.sec, idx: H.idx } : null), o = Y ? Y.o : !this._yerS && H, eski = C.querySelector('.yslot');
    const key = p && !p.nav ? JSON.stringify(p) + (o ? 1 : 0) : ''; if (eski && eski.dataset.k === key) return;
    lpSlotSil(C);
    if (!p || p.nav || p.son) return;
    const oz = { ad: o ? (this._yerW && o === this._yerW ? this._y('yerYuk') : o.ad) : this._y('yerSira'), ikon: o && o.ikon ? o.ikon : '' }; let s = null;
    if (p.col !== undefined) {
      const c = C.querySelector('.sub[data-col="' + p.col + '"][data-sub="' + p.sub + '"]'); if (!c) return; s = lpSlotEl(oz, key); s.style.minHeight = '92px';
      const b = p.before && this._yerBox(p.before), B = Array.prototype.filter.call(c.children, (x) => x.hasAttribute('data-secs')); c.insertBefore(s, b || (B.length ? B[B.length - 1].nextSibling : c.firstChild));
    } else {
      const S = this._yerSecs().filter((z) => z.id === p.sec)[0], bw = lpKutuW(this._yerBox(p.sec)), y = S && this._yerOrnek(o, S, bw); oz.it = o ? (typeof y === 'string' ? { entity: y } : y) : null; oz.darT = this._y('yerDar'); oz.doluT = o ? this._y('yerDolu') : ''; oz.karo = S && (y ? lhdSekil(y) === 'karo' : lhdKutuTip(S) === 'karo'); oz.size = y && y.size; s = lpSlotKoy(C, p, oz, key); if (Y) { Y.red = !!(s && s._red); if (this._yerD && this._yerD.gh) this._yerD.gh.classList.toggle('red', Y.red); }
    }
    if (!s) return; const hi = s.querySelector('ha-state-icon'); if (hi) { hi.hass = this._hass; hi.stateObj = this._hass.states[hi.getAttribute('data-eid')]; }
    if (!Y || (!Y.sur && Y.yer === Y.on)) this._yerGor(s);
  },
  // eklenecek öğe bu kutuda hangi şekli alacak
  _yerOrnek(o, S, w) {
    if (!o) return null; if (o.form) return lhdUydur(o.form === 'addpet' ? { pet: 'x' } : { card: { type: o.kart || 'x' } }, S, undefined, w); if (!o.ekle) return null;
    const k = { id: S.id, type: S.type, entities: (S.entities || []).slice() }, n = k.entities.length; try { o.ekle(k); } catch (e) { return null; } return k.entities.length === n + 1 ? lhdUydur(k.entities[n], S, undefined, w) : null;
  },
  // ---- sürükleme ----
  _yerDown(e) {
    if (e.button || this._yerD || this._profLinked()) return; const el = this._yerSat(e); if (!el || (this._modal && this._modal !== 'item')) return;
    const D = this._yerD = { el: el, x: e.clientX, y: e.clientY, id: e.pointerId, tut: !!e.target.closest('.ytut'), fare: e.pointerType === 'mouse' };
    const git = (v) => this._yerMove(v), bit = (v) => this._yerUp(v), esc1 = (v) => { if (v.key === 'Escape') { v.stopPropagation(); this._yerUp({ type: 'pointercancel' }); } };
    D.off = () => { window.removeEventListener('pointermove', git); window.removeEventListener('pointerup', bit); window.removeEventListener('pointercancel', bit); window.removeEventListener('keydown', esc1, true); };
    window.addEventListener('pointermove', git); window.addEventListener('pointerup', bit); window.addEventListener('pointercancel', bit); window.addEventListener('keydown', esc1, true);
  },
  _yerMove(e) {
    const D = this._yerD; if (!D || e.pointerId !== D.id) return;
    if (!D.on) {
      if (Math.abs(e.clientX - D.x) + Math.abs(e.clientY - D.y) < 8) return; const o = this._yerNe(D.el); if (!o) return this._yerUp({ type: 'pointercancel' });
      D.on = true; this._yerS = null; this._yer = { o: o, yer: null, sur: true };
      const g = D.gh = document.createElement('div'); g.className = 'yhay'; g.innerHTML = '<span>' + o.ikon + '</span><b>' + esc(o.ad) + '</b>'; this.shadowRoot.querySelector('.app').appendChild(g); this._yIcons(); this._yerBar();
      try { if (window.getSelection) window.getSelection().removeAllRanges(); } catch (x) {}
    }
    if (e.cancelable) e.preventDefault();
    D.gh.style.transform = 'translate(' + (e.clientX + 14) + 'px,' + (e.clientY + 12) + 'px)'; this._yerGit(e.clientX, e.clientY);
  },
  _yerGit(x, y) {
    const Y = this._yer; if (!Y) return; const p = this._yerBul(x, y, Y.o);
    // sürüklerken oda düğmesinin üstünde beklenirse o oda açılır
    if (p && p.nav) { if (Y.sur && p.nav !== this._tab && Y.nav !== p.nav) { clearTimeout(Y.nt); Y.nav = p.nav; Y.nt = setTimeout(() => { if (this._yer === Y && Y.nav && this._work().some((t) => t.id === Y.nav)) { this._tab = Y.nav; this._sec = null; Y.nav = ''; Y.yer = null; this._yerOda(); } }, 550); } return; }
    clearTimeout(Y.nt); Y.nav = ''; Y.yer = p; const D = this._yerD; if (D && D.gh) D.gh.classList.toggle('yok', !p); this._yerCiz();
  },
  _yerOda() { const g = this._yerD && this._yerD.gh; this._render(); if (g) this.shadowRoot.querySelector('.app').appendChild(g); },
  _yerUp(e) {
    const D = this._yerD; if (!D || (e.pointerId !== undefined && e.pointerId !== D.id)) return; this._yerD = null; D.off(); if (D.gh) D.gh.remove(); if (!D.on) return;
    this._yerTik = Date.now(); const Y = this._yer; clearTimeout(Y && Y.nt); this._yer = null;
    if (e.type === 'pointerup' && Y && Y.yer && !Y.yer.nav) this._yerKoy(Y.o, Y.yer); else { this._yerCiz(); this._yerBar(); }
  },
  // ---- dokunup yer göstermek ----
  _yerSec(o) {
    if (Date.now() - (this._yerEk || 0) < 400) return;   // hızlı çift dokunuş ikinci kez eklemesin
    if (this._yerS && !o.kutu && !o.form && this._yerSecs().some((s) => s.id === this._yerS.sec)) { this._yerKoy(o, this._yerS, true); return; }
    if (this._sec && !o.kutu) { this._yerKoy(o, this._yerOner(o) || { son: true }, true); return; }   // kutu seçiliyse yeri belli: sonuna
    const bos = !this._yerSecs().length; if (bos) { this._yerKoy(o, { son: true }); return; }
    this._yerS = null; const p = o.kutu ? this._yerKutuOner(o.kutu) : this._yerOner(o); this._yer = { o: o, yer: p || { son: true }, on: p }; this._yerCiz(); this._yerBar();
    if (this._narrowNow) { const a = this.shadowRoot.querySelector('.app'); if (a.scrollTo) a.scrollTo({ top: 0, behavior: 'smooth' }); }
  },
  _yerKutuOner(ty) { const T = this._yerTab(); if (!T || T.layout === 'grid' || this._phEd()) return null; return { col: Math.min(LHD_TYPES[ty].col, lpWeights(T).length - 1), sub: 0, before: null }; },
  _yerBirak() { const v = !!(this._yer || this._yerS); if (this._yer) clearTimeout(this._yer.nt); this._yer = null; this._yerS = null; if (v) { this._yerCiz(); this._yerBar(); } return v; },
  // ---- panoya koy ----
  _yerKoy(o, p, sira) {
    if (o.pk && p.sec && this._yerSecs().some((s) => s.id === p.sec && this._cVar({ entities: s.entities || [] })[o.pk])) { if (this._yer) { this._yer = null; this._yerCiz(); this._yerBar(); } return this._toast(this._y('yerVar', { n: o.ad }), false); }   // aynı kutuya ikinci kez konmaz
    if (p.sec && !this._phEd()) {   // dar kutuya büyük kart: konmaz, nedeni söylenir
      const S = this._yerSecs().filter((z) => z.id === p.sec)[0], w = lpKutuW(this._yerBox(p.sec)), y = S && w > 0 && this._yerOrnek(o, S, w);
      if (y && lhdEnAz(typeof y === 'string' ? { entity: y } : y) > w) { if (this._yer && this._yer.sur) this._yer = null; this._yerCiz(); this._yerBar(); return this._toast(this._y('yerRed'), false); }
    }
    this._yer = null; const T0 = this._yerTab(); if (!T0) return; this._yerEk = Date.now();
    if (o.kutu) {
      const s = this._newSec(T0, o.kutu), w = lpWeights(T0); if (p.col !== undefined) { s.col = p.col; if (p.sub) s.sub = p.sub; } if (o.kutu === 'energy') s.entities = [{ energy: 'halo' }];
      if (s.tile_columns) { const sum = w.reduce((a, b) => a + b, 0), sp = lpSplits(T0, w.length)[s.col] || 1; s.tile_columns = Math.max(2, Math.min(5, Math.round(w[s.col] / sum / sp * 9))); }
      this._sec = s.id; this._ts = false; this._yerS = null;
      this._edit((T) => { const x = T.filter((q) => q.id === T0.id)[0]; if (!x) return; const L = x.sections = x.sections || []; let i = p.before ? L.map((z) => z.id).indexOf(p.before) : -1;
        if (i < 0) { i = L.length; if (p.col !== undefined) for (let j = L.length - 1; j >= 0; j--) if ((L[j].col || 0) === p.col && (L[j].sub || 0) === (p.sub || 0)) { i = j + 1; break; } } L.splice(i, 0, s); });
      return;
    }
    if (o.form) {
      this._yerG = !this._sec;   // listeden gelindiyse bitince listeye dönülür
      let sid = p.sec, idx = p.idx; if (!sid) { this._sec = null; this._addTo(o.want, () => {}); sid = (this._yerSecs().slice(-1)[0] || {}).id; idx = 0; }
      this._yerS = null; this._sec = sid; this._yerH = { sec: sid, idx: idx, ad: o.ad, ikon: o.ikon, form: o.form, kart: o.kart };
      if (o.form === 'addpet') this._imOpen(-1, { pet: '' }, true); else if (o.kart) { this._modal = null; this._im = null; this._menu = null; const H = this._yerW = this._yerH; this._render(); this._cpPick(o.kart, H); } else if (o.form === 'kart') { this._modal = null; this._imOpen(-1, { card: { type: 'markdown', content: '' } }, true); } else { this._cpq = ''; this._modal = 'cardpick'; this._menu = null; this._render(); }
      return;
    }
    const f = (S) => { S.entities = S.entities || []; const n = S.entities.length; o.ekle(S); if (S.entities.length === n + 1) { const it = S.entities.pop(); S.entities.push(lhdUydur(it, S, undefined, lpKutuW(this._yerBox(S.id)))); } };
    if (!p.sec) { const r = this._addTo(o.want, f, o.ad); if (sira && r) this._yerS = { sec: r[0], idx: r[1] + 1 }; this._yerCiz(); this._yerBar(); return; }
    this._yerH = { sec: p.sec, idx: p.idx }; this._yerS = sira ? { sec: p.sec, idx: p.idx + 1 } : null;
    this._edit((T) => T.forEach((x) => (x.sections || []).forEach((S) => { if (S.id === p.sec) f(S); })), this._y('added', { n: o.ad })); this._yerH = null;
    { const C = this._yerC(), q = C && (C.querySelector('[data-sec="' + p.sec + '"][data-idx="' + p.idx + '"]') || C.querySelector('[data-sec="' + p.sec + '"] [data-idx="' + p.idx + '"]')); if (q && !this._yerS) this._yerGor(q); }
    // klima ve petek aynı kutuda mevsime göre sırayla görünür: eklenen şu an gizliyse söylenir
    setTimeout(() => { const C = this._yerC(), S = this._yerSecs().filter((z) => z.id === p.sec)[0], q = S && S.entities[p.idx]; if (C && q && lhdKind(q) === 'climate' && this._yerBox(p.sec) && !C.querySelector('[data-sec="' + p.sec + '"][data-idx="' + p.idx + '"]')) this._toast(this._y('yerMevsim')); }, 700);
    this._yHl('[data-sec="' + p.sec + '"][data-idx="' + p.idx + '"],[data-sec="' + p.sec + '"] [data-idx="' + p.idx + '"]', 1800, 350);
  },
  // sona yazılan yeni öğe seçilen yere geçer
  _yerSar(fn) {
    const H = this._yerH; if (!H) return fn;
    return (T) => { const bul = () => { let r = null; T.forEach((x) => (x.sections || []).forEach((s) => { if (s.id === H.sec) r = s; })); return r; }, a = bul(), n = a ? (a.entities || []).length : -1; fn(T); const S = bul();
      if (S && n >= 0 && (S.entities || []).length === n + 1) { const it = S.entities.pop(); S.entities.splice(Math.min(H.idx, n), 0, lhdUydur(it, S, undefined, lpKutuW(this._yerBox(S.id)))); this._yerH = null; } };
  },
  // önizlemenin altındaki satır: neyin yeri soruluyor
  _yerBarH() {
    const Y = this._yer, y = (k, v) => esc(this._y(k, v)), b = (k, l, pri) => '<button class="btn sm' + (pri ? ' pri' : '') + '" data-yerb="' + k + '">' + y(l) + '</button>';
    if (Y) return '<b>' + esc(Y.o.ad) + '</b><span class="n">' + y(Y.sur ? 'yerSur' : 'yerSor') + '</span>' + (Y.sur ? '' : this._yerKoyB(Y) + b('birak', 'yerVaz'));
    if (this._yerS) return '<span class="n">' + y('yerDevam') + '</span>' + b('birak', 'yerBitti', 1); return '';
  },
  // önerilen yer ekranda görünüyorsa çizgili yer, telefonda başka sayfadaysa kutunun adı
  _yerKoyB(Y) {
    const p = Y.on, s = p && p.sec && !this._yerBox(p.sec) ? this._yerSecs().filter((z) => z.id === p.sec)[0] : null;
    return '<button class="btn sm pri" data-yerb="koy">' + esc(s ? this._y('yerKoyK', { n: this._secName(s) }) : this._y(p ? 'yerKoy' : 'yerYeni')) + '</button>';
  },
  // kutu kaydırılıyorsa gösterilecek öğe görünür yere gelsin
  _yerGor(el) {
    let b = el && el.parentNode; while (b && b.nodeType === 1 && !(b.scrollHeight > b.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(b).overflowY))) b = b.parentNode; if (!b || b.nodeType !== 1) return;
    const r = el.getBoundingClientRect(), q = b.getBoundingClientRect(), z = q.height / (b.offsetHeight || 1) || 1; if (r.bottom > q.bottom - 6) b.scrollTop += (r.bottom - q.bottom) / z + 14; else if (r.top < q.top + 6) b.scrollTop -= (q.top - r.top) / z + 14;
  },
  _yerBar() { const a = this.shadowRoot && this.shadowRoot.querySelector('.yalt'); if (!a) return; const h = this._yerBarH(); a.classList.toggle('yer', !!h); a.innerHTML = h || this._altH || ''; const p = this.shadowRoot.querySelector('.pvbox'); if (p) p.classList.toggle('yersec', !!(this._yer && !this._yer.sur)); },
  // ---- köşeden boyutlandırma: yalnız ızgaranın tam gözleri ----
  _bkDown(e) {
    const M = this._im, C = this._yerC(); if (!M || !C || e.button) return; const el = C.querySelector('[data-sec="' + M.sec + '"][data-idx="' + M.idx + '"]'), g = el && el.parentNode; if (!g || !g.classList.contains('grid')) return;
    e.preventDefault(); e.stopPropagation(); const raw = (this._imList(M) || [])[M.idx], goz = el.classList.contains('gcel'), cs = getComputedStyle(g), c = cs.gridTemplateColumns.split(' ').length, z = g.getBoundingClientRect().width / (g.offsetWidth || 1), gp = parseFloat(cs.columnGap) || 8;
    const kw = (g.offsetWidth + gp) / c * z, r = el.getBoundingClientRect(), n0 = lpSpan(raw, c), kh = (r.height + gp * z) / n0[1], ring = this.shadowRoot.querySelector('.yring'), nm = ring.querySelector('.ybn'); let yeni = (raw && raw.size) || '';
    const st0 = [el.style.gridColumn, el.style.gridRow, g.style.gridAutoRows, g.style.gridAutoFlow], ad = { '': 'sz1', '2x1': 'sz2', '1x2': 'sz3', '2x2': 'sz4', '3x2': 'sz6', row: 'sz5' };
    g.style.gridAutoRows = 'minmax(0,1fr)'; g.style.gridAutoFlow = 'row dense'; ring.classList.add('suruyor'); nm.textContent = this._y(ad[yeni] || 'sz1');
    const ciz = () => { const q = el.getBoundingClientRect(), s = this.shadowRoot.querySelector('.pvbox').getBoundingClientRect(); ring.style.left = (q.left - s.left - 4) + 'px'; ring.style.top = (q.top - s.top - 4) + 'px'; ring.style.width = (q.width + 8) + 'px'; ring.style.height = (q.height + 8) + 'px'; };
    const mv = (v) => {
      if (v.pointerId !== e.pointerId) return; const q = el.getBoundingClientRect(), w = Math.max(1, Math.min(c, Math.round((v.clientX - q.left) / kw))), h = Math.max(1, Math.min(2, Math.round((v.clientY - q.top) / kh)));
      let b = w >= 3 && !(goz && h === 2 && w === 3 && c > 3) ? (h === 2 && goz ? '3x2' : 'row') : w === 1 && h === 1 ? '' : w + 'x' + h; if (goz && (b === '' || b === '1x2')) b = b ? '2x2' : '2x1'; if (goz && lhdGozler(raw).indexOf(b) < 0) b = w >= 3 ? 'row' : '2x1';
      if (b === yeni) return; yeni = b; const sp = lpSpan({ size: b }, c); el.style.gridColumn = b === 'row' ? '1/-1' : 'span ' + sp[0]; el.style.gridRow = 'span ' + sp[1]; nm.textContent = this._y(ad[b]); ciz();
    };
    const up = (v) => {
      if (v.pointerId !== e.pointerId) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('keydown', vaz, true); ring.classList.remove('suruyor'); this._yerTik = Date.now();
      if (v.type !== 'pointerup' || yeni === ((raw && raw.size) || '')) { el.style.gridColumn = st0[0]; el.style.gridRow = st0[1]; g.style.gridAutoRows = st0[2]; g.style.gridAutoFlow = st0[3]; this._yMark(); return; }
      const it = typeof raw === 'string' ? { entity: raw } : lhdClone(raw); if (yeni) it.size = yeni; else delete it.size; const son = Object.keys(it).length === 1 && it.entity ? it.entity : it;
      this._edit((T) => T.forEach((x) => (x.sections || []).forEach((S) => { if (S.id === M.sec && S.entities) S.entities[M.idx] = son; })));
    };
    const vaz = (v) => { if (v.key === 'Escape') { v.preventDefault(); v.stopPropagation(); up({ type: 'pointercancel', pointerId: e.pointerId }); } };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('keydown', vaz, true);
  },
  _yerBind(app) {
    const bk = this.shadowRoot.querySelector('[data-ybk]'); if (bk) bk.addEventListener('pointerdown', (e) => this._bkDown(e));
    app.addEventListener('pointerdown', (e) => this._yerDown(e));
    app.addEventListener('dragstart', (e) => { if (this._yerSat(e)) e.preventDefault(); });
    const pb = this.shadowRoot.querySelector('.pvbox'); if (!pb) return;
    const dur = (e) => { if (!this._yer || this._yer.sur) return false; e.stopPropagation(); if (e.cancelable) e.preventDefault(); return true; };
    ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend'].forEach((n) => pb.addEventListener(n, dur, { capture: true, passive: false }));
    pb.addEventListener('pointermove', (e) => { if (this._yer && !this._yer.sur && e.pointerType === 'mouse') this._yerGit(e.clientX, e.clientY); }, true);
    // dokunmada tık olayı engellendiği için yer parmak kalkınca okunur
    const koy = (x, y) => { const Y = this._yer, p = this._yerBul(x, y, Y.o); if (!p) return; if (p.nav) { if (p.nav !== this._tab && this._work().some((t) => t.id === p.nav)) { this._tab = p.nav; Y.yer = Y.on = Y.o.kutu ? this._yerKutuOner(Y.o.kutu) : this._yerOner(Y.o); this._render(); } return; } this._yerTik = Date.now(); this._profContext(() => this._yerKoy(Y.o, p, true)); };
    pb.addEventListener('pointerup', (e) => { if (this._yer && !this._yer.sur) koy(e.clientX, e.clientY); }, true);
    pb.addEventListener('click', (e) => { if ((this._yer && !this._yer.sur) || Date.now() - (this._yerTik || 0) < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
};
Object.keys(YER).forEach((k) => { LemurHomeDashboardYonet.prototype[k] = YER[k]; });
