// Yönetim paneli ayrı dosyada (lemur-home-dashboard-admin.js): tabletler onu hiç indirmez. HA'nın kenar çubuğundan açtığı
// eleman bu küçük kutudur; ilk açılışta yönetim dosyasını yükler, asıl paneli içine koyar ve HA'nın verdiklerini aktarır.
// Yönetim dosyası panonun sürümüyle aynı olmalı: farklıysa bir kez önbelleği atlayarak yeniden istenir, yine farklıysa
// (sayfa açıkken güncelleme kurulmuş) sayfayı yenileme düğmesi çıkar. Sayfa kendiliğinden yenilenmez.
const LHD_ADM = { p: null, n: 0, C: null };
function lhdAdmFetch(url) {
  return new Promise((ok, no) => {
    const s = document.createElement('script');
    if ('noModule' in HTMLScriptElement.prototype) s.type = 'module'; else s.charset = 'utf-8';
    s.src = url; s.async = true;
    const end = (f, x) => { if (s.parentNode) s.parentNode.removeChild(s); f(x); };
    s.onload = () => end(ok); s.onerror = () => end(no, new Error('load'));
    document.head.appendChild(s);
  });
}
// asıl panelin sınıfı; inmezse 1,5 / 3 / 6 sn arayla üç kez daha denenir
function lhdAdmLoad() {
  if (LHD_ADM.p) return LHD_ADM.p;
  const url = '/lemur_home_dashboard/lemur-home-dashboard-admin.js?v=' + PANEL_VERSION;
  const go = (k, diff) => lhdAdmFetch(url + (LHD_ADM.n++ || diff ? '&r=' + Date.now() : '')).then(() => {
    const A = window.__LEMUR_HD_ADMIN;
    if (!A || A.v !== PANEL_VERSION) { if (!diff) return go(k, true); const e = new Error('version'); e.v = (A && A.v) || ''; throw e; }
    const C = A.boot(lpCore());
    LP_DEFS.push(['lemur-hd-admin-ui', C]); lpDefineAll();
    return C;
  }, (e) => { if (k > 2) throw e; return new Promise((r) => setTimeout(r, 1500 * Math.pow(2, k))).then(() => go(k + 1, diff)); });
  LHD_ADM.p = go(0, false).then((C) => (LHD_ADM.C = C));
  LHD_ADM.p.catch(() => { LHD_ADM.p = null; });
  return LHD_ADM.p;
}
class LemurHomeDashboardAdminHost extends HTMLElement {
  constructor() { super(); this._v = {}; this._ui = null; }
  _put(k, v) { this._v[k] = v; if (this._ui) this._ui[k] = v; }
  set hass(v) { this._put('hass', v); }
  get hass() { return this._v.hass; }
  set narrow(v) { this._put('narrow', v); }
  get narrow() { return this._v.narrow; }
  set panel(v) { this._put('panel', v); }
  get panel() { return this._v.panel; }
  set route(v) { this._put('route', v); }
  get route() { return this._v.route; }
  connectedCallback() { if (!this._ui) this._open(); }
  disconnectedCallback() { clearTimeout(this._t); }
  _open() {
    if (this._ui) return;
    if (LHD_ADM.C) return this._show(LHD_ADM.C);
    clearTimeout(this._t); this._t = setTimeout(() => this._say('adm_load'), 700);   // hızlı açılışta yazı görünmez
    const n = this._try = (this._try || 0) + 1;
    lhdAdmLoad().then((C) => { if (n === this._try) this._show(C); }, (e) => { if (n === this._try) this._say(e && e.message === 'version' ? 'newer' : 'adm_fail', e && e.v); });
  }
  _show(C) {
    clearTimeout(this._t);
    let ui; try { ui = new C(); } catch (e) { console.error(e); return this._say('adm_fail'); }
    this.textContent = ''; this.style.display = 'block';
    ['panel', 'narrow', 'route', 'hass'].forEach((k) => { if (this._v[k] !== undefined) ui[k] = this._v[k]; });
    this._ui = ui; this.appendChild(ui);
  }
  _say(k, v) {
    clearTimeout(this._t);
    if (this._ui) return;
    const lang = this._v.hass ? pickLang(this._v.hass) : /^tr/i.test(navigator.language || '') ? 'tr' : 'en';
    this.textContent = ''; this.style.display = 'block';
    const d = document.createElement('div'); d.setAttribute('role', 'status');
    d.setAttribute('style', 'min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;box-sizing:border-box;text-align:center;font:16px/1.5 var(--ha-font-family-body,Roboto),system-ui,sans-serif;color:var(--primary-text-color,#ECEDEF)');
    const p = document.createElement('div'); p.textContent = t(lang, k, { v: v || '' }); d.appendChild(p);
    if (k !== 'adm_load') {
      const b = document.createElement('button'), re = k === 'newer'; b.textContent = t(lang, re ? 'newer_btn' : 'adm_retry');
      b.setAttribute('style', 'border:0;border-radius:12px;padding:12px 20px;background:#5B8DEF;color:#0B1020;font:inherit;font-weight:700;cursor:pointer');
      b.addEventListener('click', () => { if (re) location.reload(); else { this.textContent = ''; this._open(); } });
      d.appendChild(b);
    }
    this.appendChild(d);
  }
}
