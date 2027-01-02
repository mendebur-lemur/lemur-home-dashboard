// ============================================================================
//  Lemur Home Dashboard - Dene
//  Yönetim panelindeki pano gerçek pano gibi çalışır: oda değişir, ışığa dokunulur, pencereler açılır. Dokunulan cihaz evde
//  gerçekten çalışır. Üstteki anahtar kapatılırsa komutlar yalnız ekranda işlenir. Pano düzeni değişmez, kaydedilen bir şey yoktur.
// ============================================================================
// okuma istekleri; adı yazan bir işle biten hiçbir istek geçmez
const LHD_DNW = /(create|update|delete|save|save_prefs|set|remove|clear|import|dismiss|register|unregister|enable|disable|reload|restore|call_service|execute_script|fire_event|feed|start|stop|assign|add|import_statistics|adjust_sum_statistics)$/;
const LHD_DNR = /(^|\/)(get|get_|list|info|history|statistics|recorder|energy|config\/|camera|image|media_player\/thumb|weather\/subscribe|calendar)|get_prefs|_during_period|statistic|validate|\/list|forecast/;
const lhdDnOku = (m) => { const t = String((m && m.type) || ''); return LHD_DNR.test(t) && !LHD_DNW.test(t); };
const DENE = {
  _dnAc() {
    if (this._im) this._imAuto(); this._yerBirak(); this._im = null; this._modal = null; this._menu = null; this._sec = null; this._ts = false; this._bi = '';
    // telefon genişliğinde küçük bir tablet resmi yerine bu ekranın kendisi denenir
    const scr = this._screenKey(), dar = (this.clientWidth || window.innerWidth) < 600 && !this._scrPh(scr) && scr !== 'wall'; if (dar) try { localStorage.setItem('lhd-preview-screen', 'here'); } catch (e) {}
    this._dn = { g: true, tab: this._tab, h: null, scr: dar ? scr : '' }; this._render();
  },
  _dnKapat() {
    const D = this._dn; if (!D) return; const V = this._dnv, tb = V && V._config && V._config.tab; this._dn = null; [LP_POP.cur, LP_CPOP.cur].forEach((x) => { if (x && !x._closed) try { x.close(); } catch (e) {} }); LP_CPOP.mnt = null;
    if (D.scr && this._screenKey() === 'here') try { localStorage.setItem('lhd-preview-screen', D.scr); } catch (e) {}
    if (V) { V.remove(); this._dnv = null; this._dnK = ''; } if (tb && this._work().some((x) => x.id === tb)) this._tab = tb; this._render();
  },
  // evin şu anki hâlinin kopyası: komutlar burada işlenir
  _dnHassEv() {
    const R = this._hass, D = this._dn; if (D.g) return R;
    if (!D.h) {
      const home = { states: Object.assign({}, R.states), entities: R.entities, areas: R.areas }, S = home.states, H = lhdDemoHass(R, home, () => this._dnYolla()), eski = H.callService;
      const yaz = (id, st, a) => { const o = S[id], n = new Date().toISOString(); if (o) S[id] = Object.assign({}, o, { state: st, attributes: Object.assign({}, o.attributes, a || {}), last_changed: n, last_updated: n }); };
      H.callService = (dom, svc, data, hedef) => {
        const d = Object.assign({}, data, hedef), ids = [].concat(d.entity_id || []), kal = []; if (dom === 'lemur_home_dashboard' && d.action) svc = d.action;
        ids.forEach((id) => {
          const k = id.split('.')[0], o = S[id]; if (!o) return;
          if (/^(scene|script|button|input_button)$/.test(k)) yaz(id, new Date().toISOString());
          else if (k === 'media_player') { if (/play|pause|stop/.test(svc)) yaz(id, svc === 'media_play_pause' ? (o.state === 'playing' ? 'paused' : 'playing') : svc === 'media_play' ? 'playing' : svc === 'media_pause' ? 'paused' : 'idle'); else if (svc === 'volume_set') yaz(id, o.state, { volume_level: d.volume_level }); else if (/^(toggle|turn_o)/.test(svc)) yaz(id, svc === 'turn_on' || (svc === 'toggle' && o.state === 'off') ? 'on' : 'off'); }
          else if (k === 'lock') yaz(id, svc === 'unlock' || svc === 'open' ? 'unlocked' : 'locked');
          else if (k !== 'light' && k !== 'climate' && k !== 'cover' && k !== 'vacuum' && /^(toggle|turn_on|turn_off)$/.test(svc)) yaz(id, svc === 'turn_on' || (svc === 'toggle' && o.state === 'off') ? 'on' : 'off');
          else kal.push(id);
        });
        return eski(dom, svc, Object.assign({}, d, { entity_id: kal }));
      };
      const oku = (m, f) => (lhdDnOku(m) ? f() : Promise.resolve(null)), C = R.connection || {};
      D.b = H; D.h = Object.assign({}, R, { lhdDemo: true, callService: H.callService, callWS: (m) => oku(m, () => R.callWS(m)), callApi: (m, p, x) => (String(m).toUpperCase() === 'GET' && R.callApi ? R.callApi(m, p, x) : Promise.resolve(null)),
        connection: { sendMessagePromise: (m) => oku(m, () => C.sendMessagePromise(m)), subscribeMessage: (f, m, o) => (lhdDnOku(m) && C.subscribeMessage ? C.subscribeMessage(f, m, o) : Promise.resolve(() => {})), subscribeEvents: () => Promise.resolve(() => {}), addEventListener: () => {}, removeEventListener: () => {} } });
    }
    return D.h;
  },
  _dnYolla() { const D = this._dn; if (!D || D.g || !D.h) return; D.h = Object.assign({}, D.h, { states: D.b.states }); if (this._dnv) this._dnv.hass = D.h; },
  _dnCanli() { if (this._dn && this._dn.g && this._dnv) this._dnv.hass = this._hass; },
  _dnTak(tab) {
    const box = this.shadowRoot.querySelector('.pvc'); if (!box) return; const D = this._dn; let V = this._dnv;
    if (!V) { V = this._dnv = document.createElement('lemur-home-dashboard-card'); this._dnK = ''; V.addEventListener('lhd-dene-yok', (e) => this._toast(this._y(e.detail && e.detail.lec ? 'dnLec' : 'dnYok'), false)); }
    const st = this._settings(), T = this._work(), ph = this._scrPh(this._screenKey()), tb = (this._dnv._config && this._dnv._config.tab) || D.tab || tab.id;
    const K = JSON.stringify([T, st, ph, D.g, this._lang, this._prof || '']);
    if (this._dnK !== K) {
      this._dnK = K; box.appendChild(V); const s2 = D.sez ? Object.assign({}, st, { season: D.sez }) : st;
      V.setConfig({ type: 'custom:lemur-home-dashboard-card', admin_preview: true, profile: this._prof || undefined, demo: true, dene: D.g ? 'ev' : 'ekran', demo_tabs: T, demo_settings: s2, demo_mount: box, tab: T.some((x) => x.id === tb) ? tb : T[0].id, phone: ph, sezon: (v) => { D.sez = v; this._dnK = ''; this._dnTak(tab); } });
    } else { V._config.demo_mount = box; box.appendChild(V); }
    // panel yeniden çizilirse açık pencere kaybolmaz
    LP_CPOP.mnt = box; [LP_POP.cur, LP_CPOP.cur].forEach((x) => { if (x && !x._closed && x._mount) { x._mount = box; box.appendChild(x._host); } });
    V.hass = this._dnHassEv();
    const now = T.filter((x) => x.id === V._config.tab)[0]; box.style.background = (!ph && lpTabBg(now)) || lpBgOf(ph ? lpPhoneMerge(st) : st);
    if (this._ro) { this._ro.disconnect(); this._ro.observe(box.parentNode); }
    this._fit();
  },
  // üst sıradaki anahtar: dokunulan cihaz evde de çalışsın mı
  _dnBar() { const y = (k) => esc(this._y(k)), g = this._dn.g; return '<button class="btn ydn ydnt" data-ydn="g" role="switch" aria-checked="' + g + '" title="' + y(g ? 'dnGercek' : 'dnEkran') + '"><i class="tg' + (g ? ' on' : '') + '"></i>' + y('dnT') + '</button>'; }
};
Object.keys(DENE).forEach((k) => { LemurHomeDashboardYonet.prototype[k] = DENE[k]; });
