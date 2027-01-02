// ============================================================================
//  Lemur Home Dashboard - Yönetim panelinde "Duvar" ekranı (panonun kendisi: src/duvar.js)
//  Üstteki ekran sırasında Duvar seçilince solda duvar ekranının sayfaları, sağda yalnız ona ait üç bölüm: Ekle, Görünüm, Ayarlar.
//  Her duvar ekranı bir pano profilidir (profiles[id].wall); eklenince kendi panosu da oluşur. Her değişiklik hemen kaydedilir.
// ============================================================================
const LHD_DVT = {
  tr: { ekran: 'Duvar ekranı', yeni: 'Duvar ekranı ekle', ip: 'Eklemek için **dokun** ya da ekrana **sürükle**. Ekrandakini çıkarmak için yeniden dokun.', bos: 'Sağdaki listeden bir cihaza dokun\nya da buraya sürükle', sayfa: '{n}. sayfa', ara: 'Cihaz ara', yok: 'Bulunamadı.', odasiz: 'Odası seçilmemiş', senaryo: 'Senaryolar', parca: '{n} parçası daha', ilkT: 'Duvardaki küçük ekranın için', ilk: 'Shelly Wall Display gibi küçük paneller: az sayıda büyük düğme, kaydırınca öbür sayfa. Tabletin ve telefonun değişmez.',
    kac: 'Sayfada kaç düğme', cizim: 'Çizim', canli: 'Canlı', sade: 'Sade', cizimT: 'Ekran yavaş kalırsa Sade\'yi seç.', bosta: 'Dokunulmayınca', kalsin: 'Düğmeler kalsın', saat: 'Saati göster', ad: 'Adı', sekil: 'Ekranın şekli', sq: 'Kare', wide: 'Geniş', tall: 'Dikey', sekilT: 'Yalnız buradaki önizleme için. Duvardaki ekran kendi şekline göre dizilir.',
    kur: 'Duvara kurmak', kurT: 'Duvardaki ekranda Home Assistant\'ı aç ve kenar çubuğundan **{n}** panosunu seç. Adresi:', kurYok: 'Bu ekranın panosu yok.', kurB: 'Panosunu oluştur', kurO: 'Pano oluşturuluyor…', kopya: 'Adresi kopyala', kopyaOk: 'Adres kopyalandı.', menu: 'Home Assistant menüsünü duvar ekranında gizle', menuT: 'Sol kenardan sağa kaydırınca menü açılır.', sil: 'Bu duvar ekranını sil', silS: 'Emin misin? Panosu da silinir', yer: 'Ekrandaki yeri', one: 'Öne al', arka: 'Arkaya al', cikar: 'Ekrandan çıkar', dugad: 'Düğmedeki adı',
    eklendi: 'Duvar ekranı eklendi, panosu kenar çubuğunda.', panoYok: 'Panosu oluşturulamadı: {e}', dene: 'Dokun, basılı tut, kaydır', geri: 'Geri', silindi: 'Duvar ekranı silindi.', sinir: 'En fazla {n} tablet ve duvar ekranı olabilir.' },
  en: { ekran: 'Wall display', yeni: 'Add a wall display', ip: '**Tap** to add, or **drag** it onto the screen. Tap one that is already there to take it off.', bos: 'Tap a device in the list\nor drag it here', sayfa: 'Page {n}', ara: 'Find a device', yok: 'Nothing found.', odasiz: 'No room set', senaryo: 'Scenarios', parca: '{n} more parts', ilkT: 'For the small screen on your wall', ilk: 'Small panels such as the Shelly Wall Display: a few big buttons, swipe for the next page. Your tablet and phone do not change.',
    kac: 'Buttons per page', cizim: 'Drawing', canli: 'Live', sade: 'Plain', cizimT: 'Pick Plain if the screen feels slow.', bosta: 'When nobody touches it', kalsin: 'Keep the buttons', saat: 'Show the clock', ad: 'Name', sekil: 'Shape of the screen', sq: 'Square', wide: 'Wide', tall: 'Tall', sekilT: 'Only for the preview here. The screen on the wall arranges itself by its own shape.',
    kur: 'Put it on the wall', kurT: 'Open Home Assistant on the wall display and pick the **{n}** dashboard in the sidebar. Its address:', kurYok: 'This screen has no dashboard.', kurB: 'Create its dashboard', kurO: 'Creating the dashboard…', kopya: 'Copy the address', kopyaOk: 'Address copied.', menu: 'Hide the Home Assistant menu on the wall display', menuT: 'Swipe right from the left edge to open the menu.', sil: 'Delete this wall display', silS: 'Are you sure? Its dashboard goes too', yer: 'Place on the screen', one: 'Move forward', arka: 'Move back', cikar: 'Take off the screen', dugad: 'Name on the button',
    eklendi: 'Wall display added; its dashboard is in the sidebar.', panoYok: 'Could not create its dashboard: {e}', dene: 'Tap, hold, swipe', geri: 'Back', silindi: 'Wall display deleted.', sinir: 'There can be at most {n} tablets and wall displays.' }
};
const DUVAR = {
  _d(k, v) { const L = LHD_DVT[this._lang] || LHD_DVT.en; let s = L[k] || LHD_DVT.en[k] || k; if (v) Object.keys(v).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); }); return s; },
  _db(k, v) { return esc(this._d(k, v)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); },
  _dv() { return this._screenKey() === 'wall'; },
  _dvIds() { return lpProfIds(STORE.data).filter((id) => lpDvIs(STORE.data, id)); },
  _dvId() {
    const L = this._dvIds(); if (this._dvS === undefined) this._dvS = null; if (this._dvI === undefined) { try { this._dvI = localStorage.getItem('lhd-admin-wall') || ''; } catch (e) { this._dvI = ''; } }
    if (L.indexOf(this._dvI) < 0) { this._dvI = L[0] || ''; this._dvS = null; } return this._dvI;
  },
  _dvSec(id) { this._dvI = id; this._dvS = null; this._dvSor = false; this._dvQ = ''; this._dvTop = true; try { localStorage.setItem('lhd-admin-wall', id); } catch (e) {} },
  _dvW() { const id = this._dvId(); return id ? lpDvCfg(lpProfile(STORE.data, id)) : null; },
  // profili değiştir ve kaydet; f(profil kopyası, öğeler)
  _dvYaz(f, soz) {
    const id = this._dvId(), p0 = lpProfile(STORE.data, id); if (!p0) return Promise.resolve(false); const p = lhdClone(p0); p.wall = Object.assign({}, p.wall);
    if (!Array.isArray(p.tabs) || !p.tabs[0]) p.tabs = [lhdDvTab(p.name)]; const T = p.tabs[0]; if (!Array.isArray(T.sections) || !T.sections[0]) T.sections = lhdDvTab('').sections; const S = T.sections[0]; if (!Array.isArray(S.entities)) S.entities = [];
    f(p, S.entities, S); if (lpProfEqual(p, p0)) { this._render(); return Promise.resolve(true); }
    this._snap(); const pr = this._commit('profiles', Object.assign(Object.create(null), STORE.data.profiles, { [id]: p })); this._render(); this._toast(soz || this._t('saved'), undefined, pr); return pr;
  },
  async _dvYeni() {
    const d = STORE.data, L = lpProfIds(d); if (this._dvBekle) return; if (L.length >= LHD_PROF_MAX) return this._toast(this._d('sinir', { n: LHD_PROF_MAX }), false);
    let ad = this._d('ekran'), n = 2; while (lhdProfDup(d, ad)) ad = this._d('ekran') + ' ' + n++;
    const P = d.profiles || {}, slug = lhdSlug(ad) || 'duvar'; let id = slug; n = 2; while (lpProfHas(P, id) || LHD_PROF_BAD.test(id)) id = slug + '-' + n++;
    this._snap(); this._dvSec(id); this._kat = 'ekle';
    const pr = this._commit('profiles', Object.assign(Object.create(null), P, { [id]: { name: ad, wall: { per: 4, live: 'all', sleep: true, shape: 'sq' }, tabs: [lhdDvTab(ad)], settings: { kiosk: { hide_header: 'touch', hide_sidebar: 'touch' } } } }));
    // eklemek geri al ile dönmez (panosu kenar çubuğunda kalırdı); Ayarlar'dan silinir
    this._undo.pop(); this._render(); if (await pr === false) return; this._dvPano(id, true);
  },
  // ---- bu ekranın Home Assistant panosu ----
  async _dvListe() { const c = this._hass.connection, L = (await c.sendMessagePromise({ type: 'lovelace/dashboards/list' })) || [], C = await Promise.all(L.map((x) => c.sendMessagePromise({ type: 'lovelace/config', url_path: x.url_path }).catch(() => null))); const o = {}; L.forEach((x, i) => { const s = C[i] && C[i].strategy; if (s && s.type === LHD_STRAT && s.profile && !o[s.profile]) o[s.profile] = x; }); o['*'] = L; return o; },
  _dvAra(zorla) { if (!zorla && Date.now() - (this._dvAt || 0) < 15000) return; this._dvAt = Date.now(); this._dvListe().then((o) => { const ilk = JSON.stringify(this._dvPn || 0); this._dvPn = o; if (ilk !== JSON.stringify(o) && this._dv() && !this._winOpen()) this._renderBg(); }).catch(() => { this._dvAt = 0; }); },
  async _dvPano(id, yeni) {
    const p = lpProfile(STORE.data, id); if (!p || this._dvBekle) return; this._dvBekle = true; this._render(); let hata = null;
    try { const o = await this._dvListe(); if (!o[id]) await lhdCreateDash(this._hass, o['*'], 'lemur-' + id, p.name, { strategy: { type: LHD_STRAT, profile: id } }); this._dvPn = await this._dvListe(); } catch (e) { hata = e; }
    this._dvBekle = false; this._render(); this._toast(hata ? this._d('panoYok', { e: hata.message || hata.code || hata }) : yeni ? this._d('eklendi') : this._t('profDashDone'), false);
  },
  _dvAdVer(ad) {
    const id = this._dvId(), p = lpProfile(STORE.data, id); ad = lhdProfName(ad); if (!p || !ad || ad === p.name) return this._render(); if (lhdProfDup(STORE.data, ad, id)) { this._render(); return this._toast(this._t('profNameUsed', { n: ad }), false); }
    const x = (this._dvPn || {})[id], eski = p.name; this._dvYaz((q) => { q.name = ad; if (q.tabs[0]) q.tabs[0].name = ad; });
    if (x && x.id && x.title === eski) this._hass.connection.sendMessagePromise({ type: 'lovelace/dashboards/update', dashboard_id: x.id, title: ad }).then(() => this._dvAra(true)).catch(() => {});
  },
  async _dvSil() {
    const id = this._dvId(), x = (this._dvPn || {})[id]; const N = Object.assign(Object.create(null), STORE.data.profiles); delete N[id]; this._dvSor = false; this._dvS = null; this._snap(); const pr = this._commit('profiles', N); this._render();
    if (await pr === false) return; this._toast(this._d('silindi')); if (x && x.id) try { await this._hass.connection.sendMessagePromise({ type: 'lovelace/dashboards/delete', dashboard_id: x.id }); } catch (e) {} this._dvAra(true);
  },

  // ---- solda: sayfalar yan yana; Dene'de duvardaki gibi tek ekran ----
  _dvUst() {
    const I = this._dvIds(), s = this._dvId(); if (!I.length) return '';
    return '<div class="dvw">' + I.map((id) => '<button data-dw="' + esc(id) + '"' + (id === s ? ' class="on"' : '') + '>' + esc(STORE.data.profiles[id].name) + '</button>').join('') + (this._dn ? '' : '<button data-dw="+" class="ek" title="' + esc(this._d('yeni')) + '" aria-label="' + esc(this._d('yeni')) + '"><ha-icon class="s18" icon="mdi:plus"></ha-icon></button>') + '</div>';
  },
  _dvAlt() { const W = this._dvW(), b = W && LP_DV_BOX[W.shape]; return W ? '<b>' + esc(W.name) + '</b><span>' + (this._dn ? esc(this._d('dene')) : b[0] + ' × ' + b[1]) + '</span>' : ''; },
  _dvTak() {
    const R = this.shadowRoot, kut = R.querySelector('.pvbox'), W = this._dvW(); this._dvP = []; if (!kut) return; kut.textContent = ''; const s = document.createElement('div'); s.className = 'dvs'; kut.appendChild(s);
    if (this._ro) { this._ro.disconnect(); this._ro.observe(kut); } this._dvG = kut.clientWidth + 'x' + kut.clientHeight;
    if (!W) { s.innerHTML = '<div class="kurk"><b>' + this._db('ilkT') + '</b><span>' + this._db('ilk') + '</span><button class="btn pri" data-dw="+">' + this._db('yeni') + '</button></div>'; return; }
    const b = LP_DV_BOX[W.shape], h = this._dn ? this._dnHassEv() : this._hass, it = W.items.filter((x) => this._hass.states[lpDvId(x)]), G = lpDvPages(it, W.per, W.shape), P = G.P.length ? G.P : [[]], n = this._dn ? 1 : P.length, gw = kut.clientWidth - 8, gh = kut.clientHeight - 8;
    let z = 0, kol = 1; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), q = Math.min((gw - (c - 1) * 22) / (c * (b[0] + 54)), (gh - (r - 1) * 22 - (n > 1 ? r * 32 : 0)) / (r * (b[1] + 54)), 1.15); if (q > z) { z = q; kol = c; } }
    if (this._narrowNow && !this._dn) { kol = n; z = Math.min(0.62, gw / (b[0] + 54)); } z = Math.max(z, 0.1); s.style.gridTemplateColumns = 'repeat(' + kol + ',auto)';
    const cer = (i) => { const o = document.createElement('div'); o.className = 'dvp'; o.innerHTML = '<div class="dvb" style="width:' + (b[0] + 52) * z + 'px;height:' + (b[1] + 52) * z + 'px"><div class="dvc" style="transform:scale(' + z + ')"><div class="dve" style="width:' + b[0] + 'px;height:' + b[1] + 'px"></div></div></div>' + (n > 1 ? '<span>' + esc(this._d('sayfa', { n: i + 1 })) + '</span>' : ''); s.appendChild(o); return o.querySelector('.dve'); };
    if (this._dn) {
      const e = cer(0); let V = this._dnv; if (!V) { V = this._dnv = document.createElement('lemur-home-dashboard-wall'); } const K = JSON.stringify([W, this._dvId()]); if (this._dnK !== K) { this._dnK = K; V.setConfig({ profile: this._dvId(), box: b, demo: true }); } e.appendChild(V); V.hass = h; return;
    }
    let j = 0; P.forEach((L, i) => {
      const e = cer(i), j0 = j; j += L.length; e.setAttribute('data-s', j); if (!L.length) { e.innerHTML = '<div class="dvbos"><span>' + this._db('bos') + '</span></div>'; return; }
      this._dvKart(e, L, G, W, i); const o = document.createElement('div'); o.className = 'dvu'; e.appendChild(o); this._dvCiz(e, o, L, j0, z, 0);
    });
  },
  _dvKart(e, L, G, W, i) { const k = document.createElement('lemur-hd-wall-page'); k.setConfig({ type: 'custom:lemur-home-dashboard-card', tab: 'w' + i, phone: true, profile: this._dvId(), wall: { i: i, items: L, c: G.c, r: G.r, live: W.live, name: W.name, real: false } }); e.appendChild(k); k.hass = this._hass; this._dvP.push(k); return k; },
  // karoların üstündeki saydam tutamaklar: seç, sürükle, üstüne bırak
  _dvCiz(e, o, L, j0, z, say) {
    if (!o.isConnected) return; const k = e.querySelector('lemur-hd-wall-page'), T = k && k.shadowRoot ? k.shadowRoot.querySelectorAll('.tile,.clr') : [], B = e.getBoundingClientRect(); if ((T.length < L.length || !B.width) && say < 40) { setTimeout(() => this._dvCiz(e, o, L, j0, z, say + 1), 50); return; }
    o.innerHTML = ''; Array.prototype.forEach.call(T, (t, q) => { const r = t.getBoundingClientRect(), d = document.createElement('div'); if (!L[q]) return; const i = this._dvSira(L[q]); d.setAttribute('data-dvi', i); d.style.cssText = 'left:' + (r.left - B.left) / z + 'px;top:' + (r.top - B.top) / z + 'px;width:' + r.width / z + 'px;height:' + r.height / z + 'px'; if (this._dvS === i) d.className = 'on'; o.appendChild(d); });
  },
  _dvSira(x) { return (this._dvW() || { items: [] }).items.map(lpDvId).indexOf(lpDvId(x)); },   // kayıtlı sıradaki yeri (evde bulunmayan cihazlar da sayılır)

  // ---- sağda ----
  _dvKutu(b, h, alt) { return '<div class="dvk"><b>' + b + '</b>' + h + (alt ? '<p>' + alt + '</p>' : '') + '</div>'; },
  _dvSeg(k, v, L, n) { return '<div class="dvm" style="--n:' + n + '">' + L.map((o) => '<button data-dvs="' + k + '" data-v="' + o[0] + '"' + (String(v) === String(o[0]) ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + (o[2] ? '<div class="dmi" data-mi="' + o[2] + '"></div>' : '') + '<span>' + o[1] + '</span></button>').join('') + '</div>'; },
  _dvKat(k) { const W = this._dvW(); if (!W) return ''; return k === 'gorunum' ? this._dvGor(W) : k === 'ayar' ? this._dvAyar(W) : this._dvEkle(W); },
  _dvGor(W) {
    const d = (k) => this._db(k); return this._dvKutu(d('kac'), this._dvSeg('per', W.per, [1, 2, 4, 6].map((n) => [n, n, 'k' + n]), 4)) + this._dvKutu(d('cizim'), this._dvSeg('live', W.live, [['all', d('canli'), 'ca'], ['off', d('sade'), 'co']], 2), d('cizimT')) +
      this._dvKutu(d('bosta'), this._dvSeg('sleep', W.sleep, [[false, d('kalsin'), 'k' + W.per], [true, d('saat'), 'sa']], 2));
  },
  _dvAyar(W) {
    const d = (k, v) => this._db(k, v), id = this._dvId(), x = (this._dvPn || {})[id], K = ((lpProfile(STORE.data, id).settings || {}).kiosk) || {}, giz = lpKioskDv(K); this._dvAra();
    const adr = x ? location.origin + '/' + x.url_path : '';
    return this._dvKutu(d('ad'), '<input class="inp" data-dvn maxlength="60" value="' + esc(W.name) + '" aria-label="' + d('ad') + '">') +
      this._dvKutu(d('kur'), x ? '<p>' + d('kurT', { n: x.title || W.name }) + '</p><button class="btn dvad" data-dvc="' + esc(adr) + '" title="' + d('kopya') + '"><span>' + esc(adr) + '</span><ha-icon class="s18" icon="mdi:content-copy"></ha-icon></button>' : '<p>' + d(this._dvBekle ? 'kurO' : this._dvPn ? 'kurYok' : 'kurO') + '</p>' + (this._dvPn && !this._dvBekle ? '<button class="btn pri" data-dvb>' + d('kurB') + '</button>' : '')) +
      '<button class="dvk dvtg" data-dvg role="switch" aria-checked="' + giz + '"><span><b>' + d('menu') + '</b><small>' + d('menuT') + '</small></span><i class="tg' + (giz ? ' on' : '') + '"></i></button>' +
      this._dvKutu(d('sekil'), this._dvSeg('shape', W.shape, ['sq', 'wide', 'tall'].map((k) => [k, d(k)]), 3), d('sekilT')) +
      '<button class="btn lg dvsil" data-dvx><ha-icon class="s18" icon="mdi:delete-outline"></ha-icon>' + d(this._dvSor ? 'silS' : 'sil') + '</button>';
  },
  _dvOge(W) {
    const x = W.items[this._dvS], d = (k) => this._db(k); if (!x) return ''; const id = lpDvId(x), ad = (x && x.name) || this._ename(id), n = W.items.length;
    return '<button class="kt dvg" data-dva="geri"><ha-icon class="s18" icon="mdi:arrow-left"></ha-icon><b>' + esc(ad) + '</b></button>' + this._dvKutu(d('dugad'), '<input class="inp" data-dvon maxlength="60" value="' + esc((x && x.name) || '') + '" placeholder="' + esc(this._ename(id)) + '" aria-label="' + d('dugad') + '">') +
      this._dvKutu(d('yer'), '<div class="dvm" style="--n:2"><button data-dva="one"' + (this._dvS ? '' : ' disabled') + '><ha-icon class="s18" icon="mdi:arrow-left"></ha-icon><span>' + d('one') + '</span></button><button data-dva="arka"' + (this._dvS < n - 1 ? '' : ' disabled') + '><ha-icon class="s18" icon="mdi:arrow-right"></ha-icon><span>' + d('arka') + '</span></button></div>') +
      '<button class="btn lg dvsil" data-dva="cikar"><ha-icon class="s18" icon="mdi:delete-outline"></ha-icon>' + d('cikar') + '</button>';
  },
  // cihaz listesi: odalara göre, senaryolar ayrı; çok parçalı cihazın parçaları katlı
  _dvUygun() { return this._cHepsi().filter((x) => LP_DV_DOM.indexOf(x.id.split('.')[0]) >= 0 && ['isik', 'priz', 'perde', 'iklim', 'isi', 'kapi', 'senaryo', 'supurge'].indexOf(x.tur) >= 0 && !x.yok); },
  _dvEkle() { return '<div class="tapk"><ha-icon icon="mdi:gesture-tap"></ha-icon><span>' + this._db('ip') + '</span></div><input class="inp dvq" data-dvq placeholder="' + this._db('ara') + '" aria-label="' + this._db('ara') + '" value="' + esc(this._dvQ || '') + '"><div class="dvl">' + this._dvListeH() + '</div>'; },
  _dvListeH() {
    const H = this._dvUygun(), W = this._dvW() || { items: [], name: '' }, V = {}, q = lhdYFold(this._dvQ || '').trim(); W.items.forEach((x) => { V[lpDvId(x)] = 1; });
    const sat = (x, alt) => '<button class="kt dvi' + (V[x.id] ? ' var' : '') + (alt ? ' alt' : '') + '" data-dve="' + esc(x.id) + '" aria-pressed="' + !!V[x.id] + '"><span class="ki">' + lpIcon(lpEntIcon(this._hass.states[x.id])) + '</span><b>' + esc(x.ad) + (q && x.oda ? '<small>' + esc(this._area(x.oda)) + '</small>' : '') + '</b><ha-icon class="s18 ic" icon="mdi:' + (V[x.id] ? 'check' : 'plus') + '"></ha-icon></button>';
    if (q) { const K = q.split(/\s+/), L = H.filter((x) => { const a = lhdYFold([x.ad, x.id, x.oda ? this._area(x.oda) : '', x.dad, LHD_CT[x.tur][0], LHD_CT[x.tur][1], LHD_CT[x.tur][3]].join(' ')); return K.every((w) => a.indexOf(w) >= 0); }).slice(0, 40); return L.length ? '<div class="yg">' + L.map((x) => sat(x)).join('') + '</div>' : '<p class="yip">' + this._db('yok') + '</p>'; }
    const G = {}, O = []; H.forEach((x) => { const k = x.tur === 'senaryo' ? '~s' : x.oda || '~'; if (!G[k]) O.push(k); (G[k] = G[k] || []).push(x); });
    const ad = (k) => (k === '~s' ? this._d('senaryo') : k === '~' ? this._d('odasiz') : this._area(k)), ben = lhdYFold(W.name || ''), say = (k) => (k === '~' ? 3 : k === '~s' ? 2 : ben && ben.indexOf(lhdYFold(ad(k))) >= 0 ? 0 : 1); O.sort((a, b) => say(a) - say(b) || ad(a).localeCompare(ad(b), this._lang));
    const kisa = H.length <= 24; return O.map((k, i) => {
      const T = this._cTopla(G[k].map((x) => Object.assign({}, x, { m: '' }))), ac = this._cAc('dv:' + k, kisa || i === 0 || G[k].some((x) => V[x.id])); let h = '';
      if (ac) h = T.map((o) => { const A = o.alt || [], on = o.x ? sat(o.x) : ''; if (!A.length) return on; const kk = 'dvp:' + (o.dv || (o.x.dv || o.x.id)), a2 = this._cAc(kk, A.some((x) => V[x.id])); return on + '<button class="cpb' + (a2 ? ' on' : '') + '" data-dvc2="' + esc(kk) + '" data-ac2="' + a2 + '">' + esc((o.grup ? o.grup + ' · ' : '') + this._d('parca', { n: A.length })) + '<ha-icon class="s18 ok" icon="mdi:chevron-down"></ha-icon></button>' + (a2 ? A.map((x) => sat(x, 1)).join('') : ''); }).join('');
      return '<div class="yg"><button class="cgb' + (ac ? ' on' : '') + '" data-dvc2="' + esc('dv:' + k) + '" data-ac2="' + ac + '" aria-expanded="' + ac + '"><b>' + esc(ad(k)) + '</b><i>' + G[k].length + '</i><ha-icon class="s18 ok" icon="mdi:chevron-down"></ha-icon></button>' + h + '</div>';
    }).join('') || '<p class="yip">' + this._db('yok') + '</p>';
  },
  _dvTaze() { const e = this.shadowRoot.querySelector('.dvl'); if (e) e.innerHTML = this._dvListeH(); },
  // seçeneklerin resmi: aynı düğmeler, o seçenekle
  _dvMini() {
    const W = this._dvW(); if (!W) return; const b = LP_DV_BOX[W.shape], it = W.items.filter((x) => this._hass.states[lpDvId(x)]);
    Array.prototype.forEach.call(this.shadowRoot.querySelectorAll('.dmi'), (m, q) => {
      const k = m.getAttribute('data-mi'), z = m.clientWidth / b[0]; m.style.height = b[1] * z + 'px'; if (k === 'sa') { const d = new Date(); m.innerHTML = '<div class="dms" style="font-size:' + Math.round(480 * z * 0.25) + 'px">' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + '</div>'; return; }
      const V = Object.assign({}, W, { per: /^k\d/.test(k) ? +k[1] : W.per, live: k === 'co' ? 'off' : k === 'ca' ? 'all' : W.live }), G = lpDvPages(it, V.per, V.shape), d = document.createElement('div'); d.className = 'dve'; d.style.cssText = 'width:' + b[0] + 'px;height:' + b[1] + 'px;transform:scale(' + z + ');transform-origin:0 0;pointer-events:none'; m.appendChild(d); if (G.P.length) this._dvKart(d, G.P[0], G, V, 90 + q);
    });
  },

  _dvCik() { try { localStorage.setItem('lhd-preview-screen', this._dvOnce && this._dvOnce !== 'wall' ? this._dvOnce : 'tab16'); } catch (e) {} },   // aranan ayar tabletin: önceki ekrana dön
  _dvCanli() { if (this._dv()) { const h = this._hass; (this._dvP || []).forEach((k) => { if (k.isConnected) k.hass = h; }); } },

  // ---- olaylar ----
  _dvTik(e) {
    const g = (s) => e.target.closest && e.target.closest('[' + s + ']'), at = (s) => { const x = g(s); return x ? x.getAttribute(s) : null; }; let v;
    if (Date.now() - (this._dvTk || 0) < 300 && (g('data-dve') || g('data-dvi'))) return true;
    if ((v = at('data-dw')) !== null) { if (v === '+') this._dvYeni(); else if (v !== this._dvId()) { this._dvSec(v); this._dnK = ''; this._render(); } return true; }
    if (g('data-dvi') || g('data-s')) return true;   // seçme ve sürükleme: _dvBas
    if ((v = at('data-dve')) !== null) { const id = v; this._dvYaz((p, L) => { const i = L.map(lpDvId).indexOf(id); if (i >= 0) L.splice(i, 1); else L.push(id); }); return true; }
    if ((v = at('data-dvc2')) !== null) { (this._cO = this._cO || {})[v] = at('data-ac2') !== 'true'; this._dvTaze(); return true; }
    if ((v = at('data-dvs')) !== null) { const x = at('data-v'); this._dvYaz((p) => { p.wall[v] = v === 'per' ? +x : v === 'sleep' ? x === 'true' : x; }); return true; }
    if ((v = at('data-dva')) !== null) {
      const i = this._dvS; if (v === 'geri') { this._dvKay(); this._dvS = null; this._render(); return true; } const y = v === 'one' ? i - 1 : v === 'arka' ? i + 1 : null; this._dvS = y;
      this._dvYaz((p, L) => { const x = L.splice(i, 1)[0]; if (y !== null) L.splice(y, 0, x); }); return true;
    }
    if ((v = at('data-dvc')) !== null) { const ok = () => this._toast(this._d('kopyaOk'), false); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok, () => {}); else { const s = g('data-dvc').querySelector('span'), r = document.createRange(); r.selectNodeContents(s); const c = (this.shadowRoot.getSelection ? this.shadowRoot : window).getSelection(); if (c) { c.removeAllRanges(); c.addRange(r); try { if (document.execCommand('copy')) ok(); } catch (x) {} } } return true; }
    if (g('data-dvb')) { this._dvPano(this._dvId()); return true; }
    if (g('data-dvg')) { this._dvYaz((p) => { const K = Object.assign({}, (p.settings || {}).kiosk), y = lpKioskDv(K) ? false : 'touch'; K.hide_header = K.hide_sidebar = y; p.settings = Object.assign({}, p.settings, { kiosk: K }); }); return true; }
    if (g('data-dvx')) { if (!this._dvSor) { this._dvSor = true; this._render(); } else this._dvSil(); return true; }
    return false;
  },
  _dvKay() { const a = this.shadowRoot && this.shadowRoot.activeElement; if (a && a.hasAttribute && a.hasAttribute('data-dvon')) a.blur(); },
  _dvBag(app) {
    app.addEventListener('pointerdown', (e) => this._dvBas(e));
    app.addEventListener('input', (e) => { const el = e.target; if (el.hasAttribute && el.hasAttribute('data-dvq')) { e.stopPropagation(); this._dvQ = el.value; this._dvTaze(); } });
    app.addEventListener('change', (e) => { const el = e.target; if (!el.hasAttribute) return; if (el.hasAttribute('data-dvn')) { e.stopImmediatePropagation(); this._dvAdVer(el.value); } else if (el.hasAttribute('data-dvon')) { e.stopImmediatePropagation(); const i = this._dvS, v = el.value.trim(); this._dvYaz((p, L) => { const x = L[i], o = typeof x === 'string' ? { entity: x } : Object.assign({}, x); if (!x) return; if (v) o.name = v; else delete o.name; L[i] = Object.keys(o).length === 1 ? o.entity : o; }); } });
    app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.hasAttribute && (e.target.hasAttribute('data-dvn') || e.target.hasAttribute('data-dvon'))) e.target.blur(); });
  },
  _dvHedef(x, y) {
    const R = this.shadowRoot, E = R.elementsFromPoint ? R.elementsFromPoint(x, y) : [], a = E.filter((e) => e.hasAttribute('data-dvi'))[0], b = E.filter((e) => e.classList.contains('dve') && e.hasAttribute('data-s'))[0]; if (a) return { i: +a.getAttribute('data-dvi'), e: a }; if (!b) return null;
    const W = this._dvW(), it = W.items.filter((q) => this._hass.states[lpDvId(q)]), s = it[+b.getAttribute('data-s')]; return { i: s ? this._dvSira(s) : W.items.length, e: b };
  },
  // parmakla listeyi kaydırmak sürükleme sayılmaz: listeden yana doğru çekilen öğe sürüklenir
  _dvBas(e) {
    if (!this._dv() || this._dn || e.button) return; const k = e.target.closest && e.target.closest('[data-dve],[data-dvi]'); if (!k) return; const liste = k.hasAttribute('data-dve'), W = this._dvW(), i0 = liste ? -1 : +k.getAttribute('data-dvi'), id = liste ? k.getAttribute('data-dve') : lpDvId(W.items[i0]), x0 = e.clientX, y0 = e.clientY; let h = null, o = null;
    const git = (ev) => {
      if (!h) { const dx = Math.abs(ev.clientX - x0), dy = Math.abs(ev.clientY - y0); if (dx + dy < 8) return; if (liste && ev.pointerType !== 'mouse' && dy > dx) return bit(); h = document.createElement('div'); h.className = 'dvhy'; h.innerHTML = lpIcon(lpEntIcon(this._hass.states[id])) + '<span>' + esc(this._ename(id)) + '</span>'; this.shadowRoot.querySelector('.app').appendChild(h); this._dragOn = true; if (!liste) k.classList.add('al'); }
      if (ev.cancelable) ev.preventDefault(); h.style.transform = 'translate(' + (ev.clientX - 59) + 'px,' + (ev.clientY - 52) + 'px)'; const t = this._dvHedef(ev.clientX, ev.clientY); if (o && (!t || t.e !== o)) o.classList.remove('hd'); o = t && t.e; if (o) o.classList.add('hd');
    };
    const bit = () => { window.removeEventListener('pointermove', git); window.removeEventListener('pointerup', son); window.removeEventListener('pointercancel', yok); if (h) { h.remove(); this._dvTk = Date.now(); } this._dragOn = false; if (this._bgWait) { this._bgWait = null; setTimeout(() => this._renderBg(), 0); } };
    const yok = () => { const v = h; bit(); if (v) this._render(); };
    const son = (ev) => {
      const v = h, t = v && this._dvHedef(ev.clientX, ev.clientY); bit(); if (!v) { if (!liste) { this._dvKay(); this._dvS = this._dvS === i0 ? null : i0; this._render(); } return; } if (!t) return this._render();
      this._dvS = null; this._dvYaz((p, L) => { const i = L.map(lpDvId).indexOf(id), x = i >= 0 ? L.splice(i, 1)[0] : id; L.splice(Math.min(liste && i >= 0 && i < t.i ? t.i - 1 : t.i, L.length), 0, x); });
    };
    window.addEventListener('pointermove', git, { passive: false }); window.addEventListener('pointerup', son); window.addEventListener('pointercancel', yok);
  }
};
function lhdDvTab(ad) { return { id: 'duvar', name: ad, icon: 'mdi:tablet-dashboard', sections: [{ id: 'duvar', type: 'lights', title: '', col: 0, entities: [] }] }; }
const lpKioskDv = (k) => !!(k.hide_sidebar || k.hide_header);
Object.keys(DUVAR).forEach((k) => { LemurHomeDashboardYonet.prototype[k] = DUVAR[k]; });
